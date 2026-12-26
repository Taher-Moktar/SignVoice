"""Configuration centralisée, lue depuis les variables d'environnement (.env)."""
import os
from pathlib import Path

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env")


def _require(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"Variable d'environnement manquante : {name} (voir .env.example)")
    return value


class Settings:
    DEBUG = os.getenv("FLASK_DEBUG", "0") == "1"
    HOST = os.getenv("HOST", "127.0.0.1")  # 0.0.0.0 dans Docker
    PREDICT_PORT = int(os.getenv("PREDICT_PORT", "5000"))
    AUTH_PORT = int(os.getenv("AUTH_PORT", "5001"))
    CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")]

    MODELS_DIR = Path(os.getenv("MODELS_DIR", ROOT_DIR / "models"))

    DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///signvoice.db")
    JWT_SECRET_KEY = _require("JWT_SECRET_KEY")
    ADMIN_EMAILS = {e.strip().lower() for e in os.getenv("ADMIN_EMAILS", "").split(",") if e.strip()}

    MAIL_SERVER = os.getenv("MAIL_SERVER", "smtp.gmail.com")
    MAIL_PORT = int(os.getenv("MAIL_PORT", "587"))
    MAIL_USERNAME = os.getenv("MAIL_USERNAME", "")
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD", "")


settings = Settings()
