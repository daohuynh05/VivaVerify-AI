from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import hash_password, verify_password, create_access_token, get_current_user
from app.models.models import User, UserRole, Organization, OrgType, AuditLog

router = APIRouter(prefix="/api/auth", tags=["Auth"])


class RegisterRequest(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=2, max_length=200)
    password: str = Field(..., min_length=6, max_length=128)
    role: str = "student"  # student | lecturer | hr_recruiter
    student_code: Optional[str] = None
    organization_name: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


def serialize_user(user: User, db: Session) -> dict:
    org = user.organization or (
        db.query(Organization).filter(Organization.id == user.organization_id).first()
        if user.organization_id
        else None
    )
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role.value,
        "student_code": user.student_code,
        "organization_id": user.organization_id,
        "organization_name": org.name if org else None,
        "organization_plan": org.plan_name if org else None,
        "org_verified_quota_total": org.verified_quota_total if org else 0,
        "org_verified_quota_used": org.verified_quota_used if org else 0,
        "credits_vnd": user.credits_vnd,
        "mock_quota_remaining": user.mock_quota_remaining,
        "verified_quota_remaining": user.verified_quota_remaining,
        "is_pro": user.is_pro,
        "is_active": user.is_active,
    }


@router.post("/register")
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email đã được đăng ký trên hệ thống.")

    allowed_roles = {
        "student": UserRole.student,
        "lecturer": UserRole.lecturer,
        "hr_recruiter": UserRole.hr_recruiter,
    }
    if payload.role not in allowed_roles:
        raise HTTPException(status_code=400, detail="Vai trò đăng ký không hợp lệ.")
    role_enum = allowed_roles[payload.role]

    # Attach to B2C public org by default, or create new org if lecturer/hr provided org name
    org = db.query(Organization).filter(Organization.slug == "b2c-public").first()
    if role_enum in (UserRole.lecturer, UserRole.hr_recruiter):
        org_name = (payload.organization_name or f"Tổ chức của {payload.full_name.strip()}").strip()
        slug = f"org-{int(datetime.now(timezone.utc).timestamp())}-{abs(hash(org_name)) % 10000}"
        org = Organization(
            name=org_name,
            slug=slug,
            org_type=OrgType.hr_enterprise if role_enum == UserRole.hr_recruiter else OrgType.edu_university,
            plan_name="Free Trial (20 Verified)",
            verified_quota_total=20,
            verified_quota_used=0,
        )
        db.add(org)
        db.flush()

    user = User(
        email=payload.email.lower(),
        full_name=payload.full_name.strip(),
        hashed_password=hash_password(payload.password),
        role=role_enum,
        student_code=payload.student_code.strip() if payload.student_code else None,
        organization_id=org.id if org else None,
        mock_quota_remaining=5,
        verified_quota_remaining=2,
    )
    db.add(user)
    db.flush()
    db.add(AuditLog(actor_id=user.id, action="USER_REGISTERED", target_type="user", target_id=str(user.id)))
    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": str(user.id), "role": user.role.value})
    return {"access_token": token, "token_type": "bearer", "user": serialize_user(user, db)}


@router.post("/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Sai email hoặc mật khẩu.")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Tài khoản đã bị tạm khóa.")

    token = create_access_token({"sub": str(user.id), "role": user.role.value})
    return {"access_token": token, "token_type": "bearer", "user": serialize_user(user, db)}


@router.get("/me")
def me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return serialize_user(current_user, db)
