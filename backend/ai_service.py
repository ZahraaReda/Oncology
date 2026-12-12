"""Skin-lesion image classifier.

Loads the trained HAM10000 EfficientNetB0 from models/ham10000_efficientnetb0.keras and runs it on uploaded
photos. Every number returned is the model's own softmax output.

The .keras file holds only the network, so the class order, readable names and image size sit beside it in
ham10000_efficientnetb0.json.

Pre-processing = what the model expects: RGB, 300x300, float32 in 0-255. The network starts with its own
Rescaling(1/255) + Normalization layers, so the pixels must NOT be divided by 255 or mean-subtracted here.
"""
import hashlib
import io
import json
import logging
import os
import pickle
import threading
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps, UnidentifiedImageError

log = logging.getLogger(__name__)

# HAM10000 classes that are cancer or pre-cancer. The rest (bkl, df, nv, vasc) are benign.
CONCERNING_CLASSES = ("akiec", "bcc", "mel")
MAX_PIXELS = 40_000_000  # refuse decompression bombs


class ModelNotAvailable(RuntimeError):
    """The model file or TensorFlow/Keras is missing, so no prediction can be made."""


class ImageRejected(ValueError):
    """The upload is not a usable JPG/PNG photo."""


def image_extension(content):
    """Trust the file's first bytes, not its name."""
    if content.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if content.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    return None


def risk_level(concerning_probability, top_class, high, medium):
    """Triage label derived from the model's real probabilities (thresholds are configurable, unvalidated).

    High    the top class is cancer / pre-cancer, or their combined probability >= high
    Medium  combined cancer / pre-cancer probability >= medium
    Low     otherwise
    """
    if top_class in CONCERNING_CLASSES or concerning_probability >= high:
        return "High"
    if concerning_probability >= medium:
        return "Medium"
    return "Low"


def preprocess(content, size):
    """JPG/PNG bytes -> float32 array (1, size, size, 3) with values 0-255."""
    if not image_extension(content):
        raise ImageRejected("Choose a JPG or PNG image.")
    try:
        image = Image.open(io.BytesIO(content))
        if image.width * image.height > MAX_PIXELS:
            raise ImageRejected("This image is too large. Choose a smaller photo.")
        image.load()
    except ImageRejected:
        raise
    except (UnidentifiedImageError, OSError, SyntaxError, ValueError, Image.DecompressionBombError):
        raise ImageRejected("This file could not be read as an image.")
    image = ImageOps.exif_transpose(image)  # phone photos carry their rotation in EXIF
    if image.mode in ("RGBA", "LA", "P"):
        image = image.convert("RGBA")
        flat = Image.new("RGB", image.size, (255, 255, 255))
        flat.paste(image, mask=image.getchannel("A"))
        image = flat
    else:
        image = image.convert("RGB")
    image = image.resize((size, size), Image.BILINEAR)
    return np.asarray(image, dtype="float32")[None, ...]


class SkinModel:
    def __init__(self, model_path, results_path=None, high=0.50, medium=0.20):
        self.model_path, self.results_path = Path(model_path), results_path
        self.info_path = self.model_path.with_suffix(".json")
        self.high, self.medium = high, medium
        self._model = None
        self._lock = threading.Lock()
        self.info = {}

    # ------------------------------------------------------------------ loading
    def available(self):
        return self.model_path.is_file() and self.info_path.is_file()

    def _load(self):
        if self._model is not None:
            return
        with self._lock:
            if self._model is not None:
                return
            for path in (self.model_path, self.info_path):
                if not path.is_file():
                    raise ModelNotAvailable(f"Model file not found: {path}")
            os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")
            try:
                import keras  # noqa: PLC0415  (heavy import, only when the first prediction is made)
            except ImportError as error:
                raise ModelNotAvailable("TensorFlow/Keras is not installed (pip install -r requirements.txt).") from error

            try:
                meta = json.loads(self.info_path.read_text(encoding="utf-8"))
                classes, size = list(meta["classes"]), int(meta["img_size"])
                names = dict(meta["class_names"])
                digest = hashlib.sha256(self.model_path.read_bytes()).hexdigest()
                model = keras.saving.load_model(str(self.model_path), compile=False)
            except (OSError, KeyError, TypeError, ValueError) as error:
                raise ModelNotAvailable(f"The model could not be loaded: {error}") from error
            if model.output_shape[-1] != len(classes) or tuple(model.input_shape[1:]) != (size, size, 3):
                raise ModelNotAvailable("The model's shape does not match its class list / image size.")

            self.info = {
                "name": "EfficientNetB0 (HAM10000)",
                "version": digest[:12],
                "classes": classes,
                "classNames": names,
                "imgSize": size,
                "testAccuracy": meta.get("test_accuracy"),
                "trainedWith": f"TensorFlow {meta.get('tensorflow_version', '?')}",
                "usesTta": bool(meta.get("use_tta")),
            }
            self._check_class_order(classes)
            self._model = model
            log.info("Skin model loaded: %s", self.info["version"])

    def _check_class_order(self, classes):
        """The training notebook's LabelEncoder must agree with the model's own class order."""
        if not (self.results_path and Path(self.results_path).is_file()):
            return
        try:
            with open(self.results_path, "rb") as handle:
                encoder = pickle.load(handle)["label_encoder"]  # noqa: S301  your own training output
            if list(encoder.classes_) != classes:
                log.warning("Class order differs: model %s vs label encoder %s", classes, list(encoder.classes_))
                self.info["classOrderWarning"] = "Label encoder and model class order differ."
        except Exception:  # sklearn missing / different version: the model's own list is still used
            log.warning("Could not verify class order against %s", self.results_path, exc_info=True)

    # --------------------------------------------------------------- prediction
    def predict(self, content):
        self._load()
        batch = preprocess(content, self.info["imgSize"])
        with self._lock:  # Keras predict is not guaranteed thread safe
            probabilities = np.asarray(self._model.predict(batch, verbose=0))[0].astype("float64")
        if probabilities.shape != (len(self.info["classes"]),) or not np.isfinite(probabilities).all():
            raise ModelNotAvailable("The model returned an invalid output.")

        classes = self.info["classes"]
        by_class = {c: float(p) for c, p in zip(classes, probabilities)}
        top = max(by_class, key=by_class.get)
        concerning = float(sum(by_class[c] for c in CONCERNING_CLASSES if c in by_class))
        names = self.info["classNames"]
        return {
            "predicted_class": top,
            "predicted_label": names[top],
            "confidence": by_class[top],
            "probabilities": by_class,
            "concerning_probability": concerning,
            "risk_level": risk_level(concerning, top, self.high, self.medium),
            "model": {k: self.info[k] for k in ("name", "version", "testAccuracy", "trainedWith", "imgSize")},
            "clinical_model_used": False,
        }

    def findings_text(self, result):
        names = self.info["classNames"]
        ranked = sorted(result["probabilities"].items(), key=lambda kv: kv[1], reverse=True)
        others = ", ".join(f"{names[c]} {p * 100:.1f}%" for c, p in ranked[1:3])
        concerning = ", ".join(names[c] for c in CONCERNING_CLASSES)
        return (
            f"AI top prediction: {result['predicted_label']} ({result['confidence'] * 100:.1f}% model confidence). "
            f"Next most likely: {others}. "
            f"Combined probability of a cancer or pre-cancer class ({concerning}): "
            f"{result['concerning_probability'] * 100:.1f}%. "
            "This is a screening aid trained on dermoscopic images, not a diagnosis; "
            "photos taken with a phone can give less reliable results."
        )

    def status(self):
        return {
            "imageModel": {"available": self.available(), "loaded": self._model is not None, **self.info},
            "clinicalModel": {
                "available": False,
                "reason": "No trained clinical model file was provided. skin_lesion_results.pkl holds training "
                          "results (metrics, label encoder), not a predictor. Clinical answers are saved and shown "
                          "to doctors but do not change the AI prediction.",
            },
        }


def get_model(app):
    """One shared model per Flask app (loaded lazily on the first prediction)."""
    if "skin_model" not in app.extensions:
        c = app.config
        app.extensions["skin_model"] = SkinModel(
            c["MODEL_PATH"], c.get("RESULTS_PKL_PATH"),
            c["RISK_HIGH_THRESHOLD"], c["RISK_MEDIUM_THRESHOLD"])
    return app.extensions["skin_model"]
