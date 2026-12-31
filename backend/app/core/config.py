from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional
import os


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    APP_NAME: str = "VivaVerify AI"
    APP_ENV: str = "development"
    SECRET_KEY: str = "vivaverify-super-secret-jwt-key-change-in-production-2027"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Database: SQLite by default for zero-setup local run; switch to postgresql://... in production
    DATABASE_URL: str = "sqlite:///./vivaverify.db"

    # CORS
    FRONTEND_URL: str = "http://localhost:3000"

    # AI Provider Adapter Configuration: "auto" | "gemini" | "openai" | "vnpt" | "fallback"
    AI_PROVIDER: str = "auto"

    # Gemini API
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_MODEL: str = "gemini-2.5-flash"

    # OpenAI API
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_MODEL: str = "gpt-4o-mini"

    # VNPT AI Sovereign APIs (ready to plug in when credentials are provisioned)
    VNPT_ACCESS_TOKEN: Optional[str] = None
    VNPT_TOKEN_ID: Optional[str] = None
    VNPT_TOKEN_KEY: Optional[str] = None
    VNPT_SMARTREADER_URL: str = "https://api.idg.vnpt.vn/smartreader/v1/extract"
    VNPT_SMARTBOT_URL: str = "https://api.idg.vnpt.vn/smartbot/v1/chat"
    VNPT_SMARTVOICE_URL: str = "https://api.idg.vnpt.vn/smartvoice/v1"
    VNPT_EKYC_URL: str = "https://api.idg.vnpt.vn/face-service/v1"
    VNPT_SMARTVISION_URL: str = "https://api.idg.vnpt.vn/smartvision/v1"

    # VietQR Payment Config (for real bank transfer QR generation)
    VIETQR_BANK_ID: str = "MB"
    VIETQR_ACCOUNT_NO: str = "0388999988"
    VIETQR_ACCOUNT_NAME: str = "CONG TY CO PHAN VIVAVERIFY AI"

    # Upload directory
    UPLOAD_DIR: str = "./uploads"


settings = Settings()
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
