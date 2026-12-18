import os
from pathlib import Path
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parents[2]
ENV_PATH = ROOT_DIR / ".env"
if ENV_PATH.exists():
    load_dotenv(dotenv_path=ENV_PATH)
load_dotenv()


class Settings:
    PORT: int = int(os.getenv("PORT", "3001"))
    NODE_ENV: str = os.getenv("NODE_ENV", "development")
    MONGODB_URI: str = os.getenv("MONGODB_URI", "")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "")
    GEMINI_API: str = os.getenv("GEMINI_API", "")
    INDIAN_API_KEY: str = os.getenv("INDIAN_API_KEY", "")
    INDIAN_API_BASE_URL: str = os.getenv("INDIAN_API_BASE_URL", "https://stock.indianapi.in")
    FINNHUB_API_KEY: str = os.getenv("FINNHUB_API_KEY", "")
    ALPHAVANTAGE_API_KEY: str = os.getenv("ALPHAVANTAGE_API_KEY", "")


settings = Settings()
