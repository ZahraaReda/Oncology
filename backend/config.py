"""All settings in one place. Values come from environment variables / .env."""
import os
import secrets
from datetime import timedelta
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
INSTANCE_DIR = BASE_DIR / "instance"   # uploads, secret key (not in git)

load_dotenv(BASE_DIR / ".env")


def _secret_key():
    if os.getenv("SECRET_KEY"):
        return os.environ["SECRET_KEY"]
    INSTANCE_DIR.mkdir(exist_ok=True)
    path = INSTANCE_DIR / "secret_key"
    if not path.exists():
        path.write_text(secrets.token_hex(32))
    return path.read_text().strip()


def load_config():
    env = os.getenv
    return {
        "SECRET_KEY": _secret_key(),
        "MONGO_URI": env("MONGO_URI") or "mongodb://localhost:27017",
        "MONGO_DB": env("MONGO_DB") or "oncology_ai",
        "UPLOAD_DIR": str(INSTANCE_DIR / "uploads"),
        "FRONTEND_URL": (env("FRONTEND_URL") or "http://localhost:5173").rstrip("/"),
        "MAX_CONTENT_LENGTH": 10 * 1024 * 1024,  # largest request body: 10 MB (skin photos)
        "SCAN_MAX_BYTES": 8 * 1024 * 1024,       # largest accepted skin photo
        # AI model files (see ai_service.py). Override with env vars if you store them elsewhere.
        "MODEL_PATH": env("MODEL_PATH") or str(BASE_DIR / "models" / "ham10000_efficientnetb0.keras"),
        "RESULTS_PKL_PATH": env("RESULTS_PKL_PATH") or str(BASE_DIR / "models" / "skin_lesion_results.pkl"),
        # Triage thresholds applied to the model's real probabilities (see ai_service.risk_level).
        "RISK_HIGH_THRESHOLD": float(env("RISK_HIGH_THRESHOLD") or 0.50),
        "RISK_MEDIUM_THRESHOLD": float(env("RISK_MEDIUM_THRESHOLD") or 0.20),
        "SESSION_COOKIE_HTTPONLY": True,
        "SESSION_COOKIE_SAMESITE": "Lax",
        "SESSION_COOKIE_SECURE": env("SESSION_COOKIE_SECURE") == "1",
        "PERMANENT_SESSION_LIFETIME": timedelta(days=30),  # "Remember Me"
        "SMTP_HOST": env("SMTP_HOST", ""),
        "SMTP_PORT": int(env("SMTP_PORT") or 587),
        "SMTP_USER": env("SMTP_USER", ""),
        "SMTP_PASSWORD": env("SMTP_PASSWORD", ""),
        "MAIL_FROM": env("MAIL_FROM", ""),
        "GOOGLE_CLIENT_ID": env("GOOGLE_CLIENT_ID", ""),
        "GOOGLE_CLIENT_SECRET": env("GOOGLE_CLIENT_SECRET", ""),
        "APPLE_CLIENT_ID": env("APPLE_CLIENT_ID", ""),
        "APPLE_CLIENT_SECRET": env("APPLE_CLIENT_SECRET", ""),
    }
