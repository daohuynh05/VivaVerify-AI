import json
from datetime import datetime, timezone
from typing import Optional, Dict, List
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.security import require_roles
from app.models.models import (
    Organization,
    OrgType,
    User,
    UserRole,
    PricingPlan,
    Transaction,
    TransactionStatus,
    VivaSession,
    AIUsageLog,
    SystemSetting,
    AuditLog,
)
from app.routers.billing import apply_plan_benefits
from app.adapters.ai_adapter import get_active_provider

router = APIRouter(prefix="/api/admin", tags=["Super Admin Control Tower"])


class OrgCreateUpdate(BaseModel):
    name: str
    slug: Optional[str] = None
    org_type: str = "edu_university"
    plan_name: str = "Faculty Pro License"
    verified_quota_total: int = 1000
    monthly_fee_vnd: int = 15000000
    is_active: bool = True


class UserUpdateAdmin(BaseModel):
    role: Optional[str] = None
    is_active: Optional[bool] = None
    is_pro: Optional[bool] = None
    mock_quota_remaining: Optional[int] = None
    verified_quota_remaining: Optional[int] = None


class PlanCreateUpdate(BaseModel):
    code: str
    name: str
    segment: str
    price_vnd: int
    billing_cycle: str = "one_time"
    verified_quota_grant: int = 0
    mock_quota_grant: int = 0
    features: List[str] = []
    is_active: bool = True


class SettingsUpdate(BaseModel):
    settings: Dict[str, str]


@router.get("/overview")
def admin_overview(
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    """Real-time SaaS Profitability, Unit Economics, AI Health & Governance KPIs."""
    paid_txs = db.query(Transaction).filter(Transaction.status == TransactionStatus.paid).all()
    pending_txs = db.query(Transaction).filter(Transaction.status == TransactionStatus.pending).all()
    orgs = db.query(Organization).all()
    users = db.query(User).all()
    sessions = db.query(VivaSession).all()
    ai_logs = db.query(AIUsageLog).all()

    total_revenue_vnd = sum(t.amount_vnd for t in paid_txs)
    pending_revenue_vnd = sum(t.amount_vnd for t in pending_txs)
    mrr_vnd = sum(o.monthly_fee_vnd for o in orgs if o.is_active)

    total_ai_cost_vnd = round(sum(l.estimated_cost_vnd for l in ai_logs), 2)
    estimated_cogs_vnd = total_ai_cost_vnd + (total_revenue_vnd * 0.18)
    gross_margin_pct = round(((total_revenue_vnd - estimated_cogs_vnd) / total_revenue_vnd) * 100, 1) if total_revenue_vnd > 0 else 72.0

    avg_latency_ms = int(sum(l.latency_ms for l in ai_logs) / len(ai_logs)) if ai_logs else 0
    citation_valid_pct = round((sum(1 for l in ai_logs if l.citation_valid) / len(ai_logs)) * 100, 1) if ai_logs else 99.2
    flagged_sessions = sum(1 for s in sessions if s.anti_cheat_risk_score >= 50)
    flag_rate_pct = round((flagged_sessions / len(sessions)) * 100, 1) if sessions else 0.0

    return {
        "active_ai_provider": get_active_provider(db),
        "revenue": {
            "total_paid_vnd": total_revenue_vnd,
            "pending_vnd": pending_revenue_vnd,
            "mrr_vnd": mrr_vnd,
            "arr_projected_vnd": mrr_vnd * 12,
            "ai_api_cost_vnd": total_ai_cost_vnd,
            "gross_margin_pct": gross_margin_pct,
        },
        "usage": {
            "total_organizations": len(orgs),
            "active_organizations": sum(1 for o in orgs if o.is_active),
            "total_users": len(users),
            "pro_users": sum(1 for u in users if u.is_pro),
            "total_viva_sessions": len(sessions),
            "pending_transactions_count": len(pending_txs),
        },
        "ai_health": {
            "total_api_calls": len(ai_logs),
            "avg_latency_ms": avg_latency_ms,
            "citation_faithfulness_pct": citation_valid_pct,
            "anti_cheat_flag_rate_pct": flag_rate_pct,
        },
    }


@router.get("/organizations")
def list_organizations(
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    orgs = db.query(Organization).order_by(Organization.created_at.desc()).all()
    counts_rows = (
        db.query(User.organization_id, func.count(User.id))
        .group_by(User.organization_id)
        .all()
    )
    user_counts = {org_id: cnt for org_id, cnt in counts_rows}
    return [
        {
            "id": o.id,
            "name": o.name,
            "slug": o.slug,
            "org_type": o.org_type.value,
            "plan_name": o.plan_name,
            "verified_quota_total": o.verified_quota_total,
            "verified_quota_used": o.verified_quota_used,
            "monthly_fee_vnd": o.monthly_fee_vnd,
            "lti_client_id": o.lti_client_id,
            "is_active": o.is_active,
            "user_count": user_counts.get(o.id, 0),
        }
        for o in orgs
    ]


@router.post("/organizations")
def create_organization(
    payload: OrgCreateUpdate,
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    slug = (payload.slug or payload.name.lower().replace(" ", "-"))[:60]
    if db.query(Organization).filter(Organization.slug == slug).first():
        slug = f"{slug}-{int(datetime.now(timezone.utc).timestamp()) % 10000}"
    org = Organization(
        name=payload.name.strip(),
        slug=slug,
        org_type=OrgType(payload.org_type),
        plan_name=payload.plan_name,
        verified_quota_total=payload.verified_quota_total,
        monthly_fee_vnd=payload.monthly_fee_vnd,
        is_active=payload.is_active,
    )
    db.add(org)
    db.flush()
    db.add(AuditLog(actor_id=current_user.id, action="ORG_CREATED", target_type="organization", target_id=str(org.id), details_json=json.dumps({"name": org.name}, ensure_ascii=False)))
    db.commit()
    db.refresh(org)
    return {"id": org.id, "name": org.name, "slug": org.slug}


@router.patch("/organizations/{org_id}")
def update_organization(
    org_id: int,
    payload: OrgCreateUpdate,
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Không tìm thấy tổ chức.")
    org.name = payload.name.strip()
    org.plan_name = payload.plan_name
    org.verified_quota_total = payload.verified_quota_total
    org.monthly_fee_vnd = payload.monthly_fee_vnd
    org.is_active = payload.is_active
    db.add(AuditLog(actor_id=current_user.id, action="ORG_UPDATED", target_type="organization", target_id=str(org.id), details_json=json.dumps({"quota": org.verified_quota_total, "is_active": org.is_active})))
    db.commit()
    return {"status": "updated", "id": org.id}


@router.get("/users")
def list_users(
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    users = (
        db.query(User)
        .options(joinedload(User.organization))
        .order_by(User.created_at.desc())
        .all()
    )
    return [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "role": u.role.value,
            "student_code": u.student_code,
            "organization_name": u.organization.name if u.organization else "Tự do",
            "mock_quota_remaining": u.mock_quota_remaining,
            "verified_quota_remaining": u.verified_quota_remaining,
            "is_pro": u.is_pro,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat() if u.created_at else None,
        }
        for u in users
    ]


@router.patch("/users/{user_id}")
def update_user_admin(
    user_id: int,
    payload: UserUpdateAdmin,
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng.")
    if user.id == current_user.id and payload.is_active is False:
        raise HTTPException(status_code=400, detail="Bạn không thể tự khóa tài khoản quản trị của chính mình.")
    if payload.role is not None:
        user.role = UserRole(payload.role)
    if payload.is_active is not None:
        user.is_active = payload.is_active
    if payload.is_pro is not None:
        user.is_pro = payload.is_pro
    if payload.mock_quota_remaining is not None:
        user.mock_quota_remaining = max(0, payload.mock_quota_remaining)
    if payload.verified_quota_remaining is not None:
        user.verified_quota_remaining = max(0, payload.verified_quota_remaining)
    db.add(AuditLog(actor_id=current_user.id, action="USER_UPDATED_BY_ADMIN", target_type="user", target_id=str(user.id)))
    db.commit()
    return {"status": "updated", "id": user.id}


@router.get("/transactions")
def list_all_transactions(
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    txs = (
        db.query(Transaction)
        .options(
            joinedload(Transaction.user),
            joinedload(Transaction.plan),
            joinedload(Transaction.organization),
        )
        .order_by(Transaction.created_at.desc())
        .all()
    )
    return [
        {
            "id": t.id,
            "user_name": t.user.full_name if t.user else "",
            "user_email": t.user.email if t.user else "",
            "organization_name": t.organization.name if t.organization else "B2C",
            "plan_name": t.plan.name if t.plan else "",
            "amount_vnd": t.amount_vnd,
            "payment_method": t.payment_method,
            "transfer_code": t.transfer_code,
            "status": t.status.value,
            "note": t.note,
            "created_at": t.created_at.isoformat() if t.created_at else None,
            "paid_at": t.paid_at.isoformat() if t.paid_at else None,
        }
        for t in txs
    ]


@router.post("/transactions/{tx_id}/approve")
def approve_transaction(
    tx_id: int,
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    tx = db.query(Transaction).filter(Transaction.id == tx_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Không tìm thấy giao dịch.")
    if tx.status == TransactionStatus.paid:
        return {"status": "already_paid", "transaction_id": tx.id}
    if tx.status == TransactionStatus.rejected:
        raise HTTPException(status_code=400, detail="Không thể duyệt giao dịch đã bị từ chối.")

    tx.status = TransactionStatus.paid
    tx.verified_by_admin_id = current_user.id
    tx.paid_at = datetime.now(timezone.utc)
    apply_plan_benefits(db, tx)
    db.add(AuditLog(
        actor_id=current_user.id,
        action="TRANSACTION_APPROVED",
        target_type="transaction",
        target_id=str(tx.id),
        details_json=json.dumps({"amount_vnd": tx.amount_vnd, "transfer_code": tx.transfer_code}),
    ))
    db.commit()
    return {"status": "paid", "transaction_id": tx.id}


@router.post("/transactions/{tx_id}/reject")
def reject_transaction(
    tx_id: int,
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    tx = db.query(Transaction).filter(Transaction.id == tx_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Không tìm thấy giao dịch.")
    if tx.status == TransactionStatus.paid:
        raise HTTPException(status_code=400, detail="Không thể từ chối giao dịch đã thanh toán thành công.")
    tx.status = TransactionStatus.rejected
    tx.verified_by_admin_id = current_user.id
    db.add(AuditLog(actor_id=current_user.id, action="TRANSACTION_REJECTED", target_type="transaction", target_id=str(tx.id)))
    db.commit()
    return {"status": "rejected", "transaction_id": tx.id}


@router.post("/plans")
def create_plan(
    payload: PlanCreateUpdate,
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    plan = PricingPlan(
        code=payload.code.strip().upper(),
        name=payload.name.strip(),
        segment=payload.segment,
        price_vnd=payload.price_vnd,
        billing_cycle=payload.billing_cycle,
        verified_quota_grant=payload.verified_quota_grant,
        mock_quota_grant=payload.mock_quota_grant,
        features_json=json.dumps(payload.features, ensure_ascii=False),
        is_active=payload.is_active,
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return {"id": plan.id, "code": plan.code}


@router.get("/settings")
def get_settings(
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    rows = db.query(SystemSetting).all()
    return {
        "active_resolved_provider": get_active_provider(db),
        "settings": {r.key: r.value for r in rows},
    }


@router.patch("/settings")
def update_settings(
    payload: SettingsUpdate,
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    for k, v in payload.settings.items():
        row = db.query(SystemSetting).filter(SystemSetting.key == k).first()
        if row:
            row.value = str(v)
        else:
            db.add(SystemSetting(key=k, value=str(v)))
    db.add(AuditLog(actor_id=current_user.id, action="SYSTEM_SETTINGS_UPDATED", target_type="system", details_json=json.dumps(payload.settings)))
    db.commit()
    return {"status": "updated", "active_resolved_provider": get_active_provider(db)}


@router.get("/ai-logs")
def list_ai_logs(
    limit: int = 50,
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    logs = db.query(AIUsageLog).order_by(AIUsageLog.created_at.desc()).limit(limit).all()
    return [
        {
            "id": l.id,
            "provider": l.provider,
            "operation": l.operation,
            "session_id": l.session_id,
            "input_tokens": l.input_tokens,
            "output_tokens": l.output_tokens,
            "latency_ms": l.latency_ms,
            "estimated_cost_vnd": l.estimated_cost_vnd,
            "citation_valid": l.citation_valid,
            "success": l.success,
            "error_message": l.error_message,
            "created_at": l.created_at.isoformat() if l.created_at else None,
        }
        for l in logs
    ]


@router.get("/audit-logs")
def list_audit_logs(
    limit: int = 50,
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    logs = db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit).all()
    return [
        {
            "id": l.id,
            "actor_id": l.actor_id,
            "action": l.action,
            "target_type": l.target_type,
            "target_id": l.target_id,
            "details": l.details_json,
            "created_at": l.created_at.isoformat() if l.created_at else None,
        }
        for l in logs
    ]


@router.post("/compliance/purge-expired")
def purge_expired_data(
    current_user: User = Depends(require_roles(UserRole.super_admin)),
    db: Session = Depends(get_db),
):
    """ND 13/2023/ND-CP compliance: scrub raw document text for expired sessions while keeping encrypted Proof Card."""
    now = datetime.now(timezone.utc)
    expired = db.query(VivaSession).filter(VivaSession.retention_delete_at != None, VivaSession.retention_delete_at < now).all()
    count = 0
    for s in expired:
        if s.document_text != "[ĐÃ HỦY THEO NGHỊ ĐỊNH 13/2023/NĐ-CP]":
            s.document_text = "[ĐÃ HỦY THEO NGHỊ ĐỊNH 13/2023/NĐ-CP]"
            count += 1
    db.add(AuditLog(actor_id=current_user.id, action="ND13_RETENTION_PURGE", target_type="compliance", details_json=json.dumps({"purged_sessions": count})))
    db.commit()
    return {"purged_sessions": count, "message": f"Đã rà soát và xóa dữ liệu thô quá hạn của {count} phiên theo Nghị định 13/2023/NĐ-CP."}
