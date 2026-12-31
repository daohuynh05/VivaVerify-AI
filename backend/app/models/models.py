import enum
from datetime import datetime, timezone
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    Float,
    DateTime,
    ForeignKey,
    Index,
    UniqueConstraint,
    Enum as SAEnum,
)
from sqlalchemy.orm import relationship
from app.core.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class UserRole(str, enum.Enum):
    super_admin = "super_admin"
    org_admin = "org_admin"
    lecturer = "lecturer"
    hr_recruiter = "hr_recruiter"
    student = "student"


class OrgType(str, enum.Enum):
    edu_university = "edu_university"
    hr_enterprise = "hr_enterprise"
    b2c_public = "b2c_public"


class VivaMode(str, enum.Enum):
    mock = "mock"
    verified = "verified"


class SessionStatus(str, enum.Enum):
    uploaded = "uploaded"
    in_progress = "in_progress"
    completed = "completed"
    reviewed = "reviewed"


class DiagnosisLabel(str, enum.Enum):
    genuine_mastery = "genuine_mastery"
    cognitive_misconception = "cognitive_misconception"
    surface_ai_copy = "surface_ai_copy"


class TransactionStatus(str, enum.Enum):
    pending = "pending"
    paid = "paid"
    rejected = "rejected"


class Organization(Base):
    __tablename__ = "organizations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    slug = Column(String(100), unique=True, index=True, nullable=False)
    org_type = Column(SAEnum(OrgType), default=OrgType.edu_university, nullable=False)
    plan_name = Column(String(100), default="Starter Pilot")
    verified_quota_total = Column(Integer, default=100)
    verified_quota_used = Column(Integer, default=0)
    monthly_fee_vnd = Column(Integer, default=0)
    lti_client_id = Column(String(120), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    users = relationship("User", back_populates="organization")
    assignments = relationship("Assignment", back_populates="organization")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(200), unique=True, index=True, nullable=False)
    full_name = Column(String(200), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(SAEnum(UserRole), default=UserRole.student, nullable=False)
    student_code = Column(String(64), nullable=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=True)

    # B2C / Pay-per-use balances
    credits_vnd = Column(Integer, default=0)
    mock_quota_remaining = Column(Integer, default=5)
    verified_quota_remaining = Column(Integer, default=2)
    is_pro = Column(Boolean, default=False)

    is_active = Column(Boolean, default=True)
    consent_accepted_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    organization = relationship("Organization", back_populates="users")


class PricingPlan(Base):
    __tablename__ = "pricing_plans"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(64), unique=True, index=True, nullable=False)
    name = Column(String(200), nullable=False)
    segment = Column(String(50), nullable=False)  # b2b_edu | b2c_student | b2b_hr
    price_vnd = Column(Integer, nullable=False)
    billing_cycle = Column(String(50), default="one_time")  # monthly | semester | yearly | per_use
    verified_quota_grant = Column(Integer, default=0)
    mock_quota_grant = Column(Integer, default=0)
    features_json = Column(Text, default="[]")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class Transaction(Base):
    __tablename__ = "transactions"
    __table_args__ = (
        Index("ix_transactions_user_created", "user_id", "created_at"),
        Index("ix_transactions_status_created", "status", "created_at"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=True)
    plan_id = Column(Integer, ForeignKey("pricing_plans.id"), nullable=True)
    amount_vnd = Column(Integer, nullable=False)
    payment_method = Column(String(50), default="vietqr")
    transfer_code = Column(String(64), unique=True, index=True, nullable=False)
    status = Column(SAEnum(TransactionStatus), default=TransactionStatus.pending, nullable=False)
    note = Column(Text, nullable=True)
    verified_by_admin_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    paid_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", foreign_keys=[user_id])
    organization = relationship("Organization", foreign_keys=[organization_id])
    plan = relationship("PricingPlan", foreign_keys=[plan_id])


class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    course_code = Column(String(64), nullable=False)
    description = Column(Text, default="")
    assignment_type = Column(String(50), default="academic_project")  # academic_project | group_project | hr_takehome
    rubric_json = Column(Text, default="[]")
    max_questions = Column(Integer, default=4)
    time_limit_minutes = Column(Integer, default=5)
    allow_mock = Column(Boolean, default=True)
    is_group = Column(Boolean, default=False)
    access_code = Column(String(32), unique=True, index=True, nullable=False)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=True)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    organization = relationship("Organization", back_populates="assignments")
    sessions = relationship("VivaSession", back_populates="assignment")


class VivaSession(Base):
    __tablename__ = "viva_sessions"
    __table_args__ = (
        Index("ix_viva_sessions_asg_created", "assignment_id", "created_at"),
        Index("ix_viva_sessions_stu_created", "student_id", "created_at"),
    )

    id = Column(Integer, primary_key=True, index=True)
    assignment_id = Column(Integer, ForeignKey("assignments.id"), nullable=False)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=True)
    mode = Column(SAEnum(VivaMode), default=VivaMode.verified, nullable=False)
    status = Column(SAEnum(SessionStatus), default=SessionStatus.uploaded, nullable=False)

    # Uploaded submission & SmartReader Claim-Evidence Graph
    document_filename = Column(String(255), nullable=True)
    document_text = Column(Text, default="")
    claim_evidence_json = Column(Text, default="[]")
    group_role_description = Column(Text, nullable=True)
    partner_claims_summary = Column(Text, nullable=True)

    # Privacy & Proctoring (V1: Camera + ND 13 Consent; V2 ready: Face Tracking & Face Recognition)
    consent_signed = Column(Boolean, default=False)
    ekyc_verified = Column(Boolean, default=False)
    ekyc_score = Column(Float, default=0.0)
    proctoring_metadata_json = Column(Text, default="{}")
    anti_cheat_risk_score = Column(Float, default=0.0)
    anti_cheat_flags_json = Column(Text, default="[]")

    # Scoring & Socratic Diagnosis
    ai_provider_used = Column(String(50), default="fallback")
    overall_score = Column(Float, nullable=True)
    rubric_scores_json = Column(Text, default="[]")
    diagnosis_label = Column(SAEnum(DiagnosisLabel), nullable=True)
    misconceptions_json = Column(Text, default="[]")
    summary_text = Column(Text, default="")
    proof_card_code = Column(String(64), unique=True, index=True, nullable=True)

    # Human-in-the-loop Lecturer / HR Approval
    lecturer_approved = Column(Boolean, default=False)
    lecturer_final_score = Column(Float, nullable=True)
    lecturer_comment = Column(Text, nullable=True)

    retention_delete_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    completed_at = Column(DateTime(timezone=True), nullable=True)

    assignment = relationship("Assignment", back_populates="sessions")
    student = relationship("User", foreign_keys=[student_id])
    organization = relationship("Organization", foreign_keys=[organization_id])
    turns = relationship("VivaTurn", back_populates="session", order_by="VivaTurn.turn_index")


class VivaTurn(Base):
    __tablename__ = "viva_turns"
    __table_args__ = (
        UniqueConstraint("session_id", "turn_index", name="uq_viva_turn_session_idx"),
    )

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("viva_sessions.id"), nullable=False)
    turn_index = Column(Integer, nullable=False)
    question_type = Column(String(50), default="foundation")
    question_text = Column(Text, nullable=False)
    citation_page = Column(Integer, default=1)
    citation_quote = Column(Text, default="")
    student_answer = Column(Text, nullable=True)
    response_latency_ms = Column(Integer, default=0)
    rephrase_used = Column(Boolean, default=False)
    turn_score = Column(Float, nullable=True)
    diagnosis_tag = Column(String(64), nullable=True)
    misconception_concept = Column(String(200), nullable=True)
    socratic_counterexample = Column(Text, nullable=True)
    ai_feedback = Column(Text, nullable=True)
    audio_duration_sec = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    session = relationship("VivaSession", back_populates="turns")


class AIUsageLog(Base):
    __tablename__ = "ai_usage_logs"

    id = Column(Integer, primary_key=True, index=True)
    provider = Column(String(50), nullable=False)
    operation = Column(String(64), nullable=False)
    session_id = Column(Integer, ForeignKey("viva_sessions.id"), nullable=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=True)
    input_tokens = Column(Integer, default=0)
    output_tokens = Column(Integer, default=0)
    latency_ms = Column(Integer, default=0)
    estimated_cost_vnd = Column(Float, default=0.0)
    citation_valid = Column(Boolean, default=True)
    success = Column(Boolean, default=True)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class SystemSetting(Base):
    __tablename__ = "system_settings"

    key = Column(String(100), primary_key=True)
    value = Column(Text, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    actor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(120), nullable=False)
    target_type = Column(String(64), nullable=False)
    target_id = Column(String(64), nullable=True)
    details_json = Column(Text, default="{}")
    created_at = Column(DateTime(timezone=True), default=utcnow)
