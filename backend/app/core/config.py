from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional, Tuple
import os

DEFAULT_DEV_SECRET_KEY = "vivaverify-super-secret-jwt-key-change-in-production-2027"
DEFAULT_DEV_WEBHOOK_SECRET = "vivaverify-dev-webhook-secret-2027"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    APP_NAME: str = "VivaVerify AI"
    APP_ENV: str = "development"
    SECRET_KEY: str = DEFAULT_DEV_SECRET_KEY
    WEBHOOK_SECRET: str = DEFAULT_DEV_WEBHOOK_SECRET
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Database: SQLite by default for zero-setup local run; switch to postgresql://... in production
    DATABASE_URL: str = "sqlite:///./vivaverify.db"

    # CORS
    FRONTEND_URL: str = "http://localhost:3000"

    # Upload limits
    MAX_UPLOAD_MB: int = 10
    ALLOWED_UPLOAD_EXTENSIONS: Tuple[str, ...] = (
        ".pdf", ".txt", ".md", ".py", ".ts", ".tsx", ".js", ".jsx", ".json", ".csv"
    )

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

    def validate_production_secrets(self) -> None:
        if self.APP_ENV.lower() == "production":
            if self.SECRET_KEY == DEFAULT_DEV_SECRET_KEY or len(self.SECRET_KEY) < 24:
                raise RuntimeError("SECRET_KEY phải được cấu hình mạnh riêng biệt khi chạy production.")
            if self.WEBHOOK_SECRET == DEFAULT_DEV_WEBHOOK_SECRET or len(self.WEBHOOK_SECRET) < 16:
                raise RuntimeError("WEBHOOK_SECRET phải được cấu hình riêng biệt khi chạy production.")


settings = Settings()
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
