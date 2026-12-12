"""The patient medical questionnaire (data/medical_form.json, exported unchanged from the original
screening form). The server both serves it to the browser and validates answers against it."""
import json
from functools import lru_cache
from pathlib import Path

import validators as v

SCHEMA_FILE = Path(__file__).resolve().parent / "data" / "medical_form.json"

# Questions about the person (saved in their profile) vs. about one lesion (asked at each screening).
PROFILE_SECTIONS = ("demographics", "risk")
LESION_SECTIONS = ("lesion", "evolution", "notes")
# These two live on the patient record itself (the doctor portal already shows them there).
TOP_LEVEL = {"age": "age", "biologicalSex": "gender"}


@lru_cache(maxsize=1)
def sections():
    return json.loads(SCHEMA_FILE.read_text(encoding="utf-8"))


def forms():
    by_id = {s["id"]: s for s in sections()}
    return {
        "profile": [by_id[i] for i in PROFILE_SECTIONS if i in by_id],
        "lesion": [by_id[i] for i in LESION_SECTIONS if i in by_id],
    }


def _fields(section_ids):
    return {f["name"]: f for s in sections() if s["id"] in section_ids
            for row in s["rows"] for f in row["fields"]}


def clean(data, section_ids):
    """Validate answers for the given sections. Unknown keys are dropped; bad values raise a 400."""
    fields, out, errors = _fields(section_ids), {}, {}
    for name, field in fields.items():
        raw = data.get(name)
        kind = field["type"]
        allowed = {o["value"] for o in field.get("options", [])}
        if kind == "checkbox":
            values = raw if isinstance(raw, list) else []
            if any(not isinstance(x, str) or x not in allowed for x in values):
                errors[name] = "Choose from the listed options."
            out[name] = [x for x in values if isinstance(x, str) and x in allowed]
        elif kind == "number":
            if raw in (None, ""):
                out[name] = ""
            else:
                try:
                    number = int(str(raw).strip())
                except ValueError:
                    number = None
                if number is None or not field.get("min", 0) <= number <= field.get("max", 10 ** 6):
                    errors[name] = f"Enter a number between {field.get('min', 0)} and {field.get('max')}."
                out[name] = number if number is not None else ""
        elif kind in ("select", "radio"):
            value = raw if isinstance(raw, str) else ""
            if value and value not in allowed:
                errors[name] = "Choose from the listed options."
            out[name] = value if value in allowed else ""
        else:  # textarea
            value = raw.replace("\x00", "").strip() if isinstance(raw, str) else ""
            errors[name] = v.length_error(value, 500)
            out[name] = value
    v.raise_if(errors)
    return out


def labelled(values, section_ids):
    """[{label, value}] for answered questions, for display on the doctor's screen."""
    rows = []
    for name, field in _fields(section_ids).items():
        value = values.get(name)
        if value in (None, "", []):
            continue
        rows.append({"label": field["label"], "value": ", ".join(value) if isinstance(value, list) else str(value)})
    return rows
