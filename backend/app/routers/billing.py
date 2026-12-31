import hmac
import json
import uuid
from datetime import datetime, timezone
from urllib.parse import quote
from typing import Optional
from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.models import (
    PricingPlan,
    Transaction,
    TransactionStatus,
    User,
    Organization,
    SystemSetting,
    AuditLog,
)

router = APIRouter(prefix="/api/billing", tags=["Billing & Monetization"])


class CheckoutRequest(BaseModel):
    plan_id: int
    payment_method: str = "vietqr"
    note: Optional[str] = ""


class WebhookPayload(BaseModel):
    transfer_code: str
    amount_vnd: int
    secret_token: Optional[str] = None


def _get_vietqr_info(db: Session):
    rows = db.query(SystemSetting).filter(
        SystemSetting.key.in_(["vietqr_bank_id", "vietqr_account_no", "vietqr_account_name"])
    ).all()
    kv = {r.key: r.value for r in rows}
    return (
        kv.get("vietqr_bank_id", settings.VIETQR_BANK_ID),
        kv.get("vietqr_account_no", settings.VIETQR_ACCOUNT_NO),
        kv.get("vietqr_account_name", settings.VIETQR_ACCOUNT_NAME),
    )


def apply_plan_benefits(db: Session, tx: Transaction):
    """Grant quotas / Pro status immediately when a transaction is marked PAID."""
    user = db.query(User).filter(User.id == tx.user_id).first()
    plan = db.query(PricingPlan).filter(PricingPlan.id == tx.plan_id).first()
    if not plan or not user:
        return

    if plan.segment == "b2c_student":
        user.mock_quota_remaining += plan.mock_quota_grant
        user.verified_quota_remaining += plan.verified_quota_grant
        if plan.billing_cycle == "monthly":
            user.is_pro = True
    else:
        org = db.query(Organization).filter(Organization.id == (tx.organization_id or user.organization_id)).first()
        if org:
            org.verified_quota_total += plan.verified_quota_grant
            org.plan_name = plan.name
            org.is_active = True
        else:
            user.verified_quota_remaining += plan.verified_quota_grant
            user.mock_quota_remaining += plan.mock_quota_grant


@router.get("/plans")
def list_plans(db: Session = Depends(get_db)):
    plans = db.query(PricingPlan).filter(PricingPlan.is_active == True).order_by(PricingPlan.price_vnd.asc()).all()
    return [
        {
            "id": p.id,
            "code": p.code,
            "name": p.name,
            "segment": p.segment,
            "price_vnd": p.price_vnd,
            "billing_cycle": p.billing_cycle,
            "verified_quota_grant": p.verified_quota_grant,
            "mock_quota_grant": p.mock_quota_grant,
            "features": json.loads(p.features_json or "[]"),
        }
        for p in plans
    ]


@router.post("/checkout")
def create_checkout(
    payload: CheckoutRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = db.query(PricingPlan).filter(PricingPlan.id == payload.plan_id, PricingPlan.is_active == True).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Gói cước không tồn tại.")

    transfer_code = f"VIVA{uuid.uuid4().hex[:6].upper()}"
    tx = Transaction(
        user_id=current_user.id,
        organization_id=current_user.organization_id,
        plan_id=plan.id,
        amount_vnd=plan.price_vnd,
        payment_method=payload.payment_method,
        transfer_code=transfer_code,
        status=TransactionStatus.pending,
        note=payload.note or f"Thanh toán gói {plan.name}",
    )
    db.add(tx)
    db.commit()
    db.refresh(tx)

    bank_id, acc_no, acc_name = _get_vietqr_info(db)
    qr_url = (
        f"https://img.vietqr.io/image/{bank_id}-{acc_no}-compact2.png"
        f"?amount={plan.price_vnd}&addInfo={quote(transfer_code)}&accountName={quote(acc_name)}"
    )

    return {
        "transaction_id": tx.id,
        "transfer_code": transfer_code,
        "amount_vnd": tx.amount_vnd,
        "status": tx.status.value,
        "plan_name": plan.name,
        "bank_id": bank_id,
        "account_no": acc_no,
        "account_name": acc_name,
        "vietqr_url": qr_url,
    }


@router.get("/my-transactions")
def my_transactions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    txs = (
        db.query(Transaction)
        .options(joinedload(Transaction.plan))
        .filter(Transaction.user_id == current_user.id)
        .order_by(Transaction.created_at.desc())
        .all()
    )
    bank_id, acc_no, acc_name = _get_vietqr_info(db)
    return [
        {
            "id": t.id,
            "plan_name": t.plan.name if t.plan else "Gói cước",
            "amount_vnd": t.amount_vnd,
            "payment_method": t.payment_method,
            "transfer_code": t.transfer_code,
            "status": t.status.value,
            "note": t.note,
            "created_at": t.created_at.isoformat() if t.created_at else None,
            "paid_at": t.paid_at.isoformat() if t.paid_at else None,
            "bank_id": bank_id,
            "account_no": acc_no,
            "account_name": acc_name,
            "vietqr_url": (
                f"https://img.vietqr.io/image/{bank_id}-{acc_no}-compact2.png"
                f"?amount={t.amount_vnd}&addInfo={quote(t.transfer_code)}&accountName={quote(acc_name)}"
            ),
        }
        for t in txs
    ]


@router.post("/webhook/sepay")
def payment_webhook(
    payload: WebhookPayload,
    x_webhook_secret: Optional[str] = Header(default=None, alias="X-Webhook-Secret"),
    authorization: Optional[str] = Header(default=None, alias="Authorization"),
    db: Session = Depends(get_db),
):
    """Automated bank-transfer webhook endpoint secured with WEBHOOK_SECRET."""
    provided_secret = x_webhook_secret or payload.secret_token or ""
    if not provided_secret and authorization:
        # Support 'Apikey <secret>' or 'Bearer <secret>' conventions used by SePay/Casso
        parts = authorization.strip().split(" ", 1)
        provided_secret = parts[1].strip() if len(parts) == 2 else authorization.strip()

    if not provided_secret or not hmac.compare_digest(provided_secret, settings.WEBHOOK_SECRET):
        raise HTTPException(status_code=401, detail="Xác thực webhook không hợp lệ.")

    tx = db.query(Transaction).filter(Transaction.transfer_code == payload.transfer_code.strip().upper()).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Không khớp mã giao dịch.")
    if tx.status == TransactionStatus.paid:
        return {"status": "already_paid", "transaction_id": tx.id}
    if tx.status == TransactionStatus.rejected:
        raise HTTPException(status_code=400, detail="Giao dịch này đã bị từ chối trước đó.")
    if payload.amount_vnd < tx.amount_vnd:
        raise HTTPException(status_code=400, detail="Số tiền chuyển khoản chưa đủ.")

    tx.status = TransactionStatus.paid
    tx.paid_at = datetime.now(timezone.utc)
    apply_plan_benefits(db, tx)
    db.add(AuditLog(
        action="WEBHOOK_PAYMENT_CONFIRMED",
        target_type="transaction",
        target_id=str(tx.id),
        details_json=json.dumps({"transfer_code": tx.transfer_code, "amount_vnd": tx.amount_vnd}),
    ))
    db.commit()
    return {"status": "paid", "transaction_id": tx.id}
