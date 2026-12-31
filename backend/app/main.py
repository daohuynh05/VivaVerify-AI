from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import Base, engine, SessionLocal
from app.core.seed import seed_database
from app.routers import auth, assignments, viva, billing, admin


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB tables & seed initial SaaS data
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="VivaVerify AI — Sovereign Socratic Viva & SaaS API",
    version="1.0.0",
    description="Hệ thống Xác thực Năng lực Thật & Chẩn đoán Ngộ nhận Tư duy qua Vấn đáp Socratic Tiếng Việt",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(assignments.router)
app.include_router(viva.router)
app.include_router(billing.router)
app.include_router(admin.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "VivaVerify AI Backend", "version": "1.0.0"}
