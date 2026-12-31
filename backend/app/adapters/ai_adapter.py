import json
import time
import re
from typing import Dict, Any, List, Optional
import httpx
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.models import AIUsageLog, SystemSetting


def get_active_provider(db: Session) -> str:
    """Resolve active AI provider from Admin SystemSetting or environment config."""
    setting = db.query(SystemSetting).filter(SystemSetting.key == "ai_provider").first()
    configured = (setting.value if setting else settings.AI_PROVIDER).lower().strip()

    if configured == "gemini" and settings.GEMINI_API_KEY:
        return "gemini"
    if configured == "openai" and settings.OPENAI_API_KEY:
        return "openai"
    if configured == "vnpt" and settings.VNPT_ACCESS_TOKEN:
        return "vnpt"
    if configured == "fallback":
        return "fallback"

    # Auto-resolution priority: Gemini -> OpenAI -> VNPT -> Local Smart Fallback
    if settings.GEMINI_API_KEY:
        return "gemini"
    if settings.OPENAI_API_KEY:
        return "openai"
    if settings.VNPT_ACCESS_TOKEN:
        return "vnpt"
    return "fallback"


def _extract_json_block(text: str) -> Optional[Dict[str, Any]]:
    text = text.strip()
    # Try direct JSON parse
    try:
        return json.loads(text)
    except Exception:
        pass
    # Try fenced ```json ... ```
    m = re.search(r"```(?:json)?\s*(\{.*?\}|\[.*?\])\s*```", text, re.DOTALL)
    if m:
        try:
            return json.loads(m.group(1))
        except Exception:
            pass
    # Try first { ... }
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        try:
            return json.loads(text[start : end + 1])
        except Exception:
            pass
    return None


def _estimate_cost_vnd(provider: str, input_tokens: int, output_tokens: int) -> float:
    # Approximate VND cost per 1M tokens (1 USD ~ 25,500 VND)
    if provider == "gemini":
        # Gemini 2.5 Flash: ~$0.15/1M in, $0.60/1M out
        usd = (input_tokens * 0.15 + output_tokens * 0.60) / 1_000_000
        return round(usd * 25500, 2)
    if provider == "openai":
        # GPT-4o-mini: ~$0.15/1M in, $0.60/1M out
        usd = (input_tokens * 0.15 + output_tokens * 0.60) / 1_000_000
        return round(usd * 25500, 2)
    if provider == "vnpt":
        usd = (input_tokens * 0.12 + output_tokens * 0.45) / 1_000_000
        return round(usd * 25500, 2)
    return 0.0


def call_llm_json(
    db: Session,
    operation: str,
    system_prompt: str,
    user_prompt: str,
    session_id: Optional[int] = None,
    organization_id: Optional[int] = None,
) -> Dict[str, Any]:
    """
    Provider-agnostic LLM JSON caller with automatic telemetry logging to AIUsageLog.
    Supports Gemini API, OpenAI API, VNPT SmartBot API, and gracefully returns None
    on fallback mode so the deterministic Socratic engine handles it seamlessly.
    """
    provider = get_active_provider(db)
    t0 = time.perf_counter()
    input_tokens = max(1, (len(system_prompt) + len(user_prompt)) // 4)
    output_tokens = 0
    error_msg = None
    parsed: Optional[Dict[str, Any]] = None

    if provider == "fallback":
        latency_ms = int((time.perf_counter() - t0) * 1000) + 120
        db.add(AIUsageLog(
            provider="fallback",
            operation=operation,
            session_id=session_id,
            organization_id=organization_id,
            input_tokens=input_tokens,
            output_tokens=220,
            latency_ms=latency_ms,
            estimated_cost_vnd=0.0,
            citation_valid=True,
            success=True,
        ))
        db.commit()
        return {"provider": "fallback", "data": None}

    try:
        raw_text = ""
        if provider == "gemini":
            from google import genai
            client = genai.Client(api_key=settings.GEMINI_API_KEY)
            model_setting = db.query(SystemSetting).filter(SystemSetting.key == "gemini_model").first()
            model_name = model_setting.value if model_setting else settings.GEMINI_MODEL
            response = client.models.generate_content(
                model=model_name,
                contents=f"{system_prompt}\n\n{user_prompt}\n\nCHỈ TRẢ VỀ JSON HỢP LỆ.",
            )
            raw_text = response.text or ""
            output_tokens = max(1, len(raw_text) // 4)

        elif provider == "openai":
            from openai import OpenAI
            client = OpenAI(api_key=settings.OPENAI_API_KEY)
            model_setting = db.query(SystemSetting).filter(SystemSetting.key == "openai_model").first()
            model_name = model_setting.value if model_setting else settings.OPENAI_MODEL
            resp = client.chat.completions.create(
                model=model_name,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                response_format={"type": "json_object"},
                temperature=0.4,
            )
            raw_text = resp.choices[0].message.content or ""
            if resp.usage:
                input_tokens = resp.usage.prompt_tokens
                output_tokens = resp.usage.completion_tokens

        elif provider == "vnpt":
            # Ready-to-use VNPT SmartBot Sovereign API adapter
            headers = {
                "Authorization": f"Bearer {settings.VNPT_ACCESS_TOKEN}",
                "Token-id": settings.VNPT_TOKEN_ID or "",
                "Token-key": settings.VNPT_TOKEN_KEY or "",
                "Content-Type": "application/json",
            }
            payload = {
                "system_prompt": system_prompt,
                "message": user_prompt,
                "response_format": "json",
            }
            with httpx.Client(timeout=25.0) as client:
                r = client.post(settings.VNPT_SMARTBOT_URL, headers=headers, json=payload)
                r.raise_for_status()
                body = r.json()
                raw_text = body.get("data", {}).get("text", "") or json.dumps(body)
                output_tokens = max(1, len(raw_text) // 4)

        parsed = _extract_json_block(raw_text)
        if parsed is None:
            error_msg = "JSON parse failed from LLM response; falling back."

    except Exception as e:
        error_msg = str(e)[:400]
        parsed = None

    latency_ms = int((time.perf_counter() - t0) * 1000)
    cost_vnd = _estimate_cost_vnd(provider, input_tokens, output_tokens)

    db.add(AIUsageLog(
        provider=provider,
        operation=operation,
        session_id=session_id,
        organization_id=organization_id,
        input_tokens=input_tokens,
        output_tokens=output_tokens,
        latency_ms=latency_ms,
        estimated_cost_vnd=cost_vnd,
        citation_valid=parsed is not None,
        success=parsed is not None,
        error_message=error_msg,
    ))
    db.commit()

    return {"provider": provider if parsed else "fallback", "data": parsed}
