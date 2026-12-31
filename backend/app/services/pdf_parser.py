import io
import os
import re
from typing import List, Dict, Any, Tuple
from fastapi import HTTPException
from pypdf import PdfReader

from app.core.config import settings


def validate_upload_file(filename: str, size_bytes: int) -> None:
    """Validate upload extension and size against MAX_UPLOAD_MB."""
    ext = os.path.splitext((filename or "").lower())[1]
    if ext not in settings.ALLOWED_UPLOAD_EXTENSIONS:
        allowed = ", ".join(settings.ALLOWED_UPLOAD_EXTENSIONS)
        raise HTTPException(
            status_code=400,
            detail=f"Định dạng tệp '{ext or 'không rõ'}' chưa được hỗ trợ. Vui lòng dùng: {allowed}.",
        )
    max_bytes = settings.MAX_UPLOAD_MB * 1024 * 1024
    if size_bytes > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"Tệp tải lên vượt quá giới hạn {settings.MAX_UPLOAD_MB}MB. Vui lòng nén tệp PDF hoặc dán trực tiếp văn bản.",
        )


def extract_pages_from_bytes(file_bytes: bytes, filename: str) -> Tuple[str, List[Dict[str, Any]]]:
    """
    Extract text per page from PDF or plain text/markdown/code files.
    Raises HTTPException(400) when no extractable text is found (e.g., scanned image-only PDF).
    """
    lower = (filename or "").lower()
    pages: List[Dict[str, Any]] = []

    if lower.endswith(".pdf"):
        try:
            reader = PdfReader(io.BytesIO(file_bytes))
            for idx, page in enumerate(reader.pages, start=1):
                txt = (page.extract_text() or "").strip()
                if txt:
                    pages.append({"page_num": idx, "text": txt})
        except Exception:
            raise HTTPException(
                status_code=400,
                detail="Không thể đọc tệp PDF này (tệp lỗi hoặc bị mã hóa). Vui lòng kiểm tra lại tệp hoặc dán văn bản.",
            )
    else:
        try:
            decoded = file_bytes.decode("utf-8", errors="ignore").strip()
        except Exception:
            decoded = ""
        if decoded:
            chunk_size = 1500
            for i in range(0, len(decoded), chunk_size):
                pages.append({"page_num": (i // chunk_size) + 1, "text": decoded[i : i + chunk_size]})

    if not pages:
        raise HTTPException(
            status_code=400,
            detail="Không trích xuất được văn bản từ tệp (có thể là PDF dạng ảnh scan hoặc tệp rỗng). Vui lòng tải PDF có lớp chữ hoặc dán nội dung trực tiếp.",
        )

    full_text = "\n\n".join([f"[Trang {p['page_num']}]\n{p['text']}" for p in pages])
    return full_text, pages


def build_local_claim_evidence_graph(pages: List[Dict[str, Any]], max_claims: int = 6) -> List[Dict[str, Any]]:
    """
    Deterministic SmartReader-style local Claim-Evidence Graph extractor.
    Finds sentences containing numbers, metrics, tables, or architectural claims with exact page_num and quote.
    """
    claims: List[Dict[str, Any]] = []
    metric_pattern = re.compile(
        r"(\d+[.,]?\d*\s*(%|ms|s|GB|MB|triệu|tỷ|VNĐ|USD|F1|AUC|Recall|Precision|Accuracy|WACC|ROI|độ trễ|mẫu|người))",
        re.IGNORECASE,
    )

    for page in pages:
        page_num = page["page_num"]
        raw = re.sub(r"\s+", " ", page["text"]).strip()
        sentences = re.split(r"(?<=[.!?])\s+", raw)

        scored = []
        for s in sentences:
            s_clean = s.strip()
            if len(s_clean) < 35 or len(s_clean) > 420:
                continue
            score = 0
            if metric_pattern.search(s_clean):
                score += 5
            for kw in [
                "bảng", "kết quả", "mô hình", "kiến trúc", "giả định", "thuật toán",
                "đề xuất", "phương pháp", "api", "database", "dữ liệu", "chi phí", "hiệu năng",
            ]:
                if kw in s_clean.lower():
                    score += 2
            scored.append((score, s_clean))

        scored.sort(key=lambda x: x[0], reverse=True)
        for _, sent in scored[:2]:
            claims.append({
                "chunk_id": f"C{len(claims) + 1}",
                "page_num": page_num,
                "claim": sent[:220],
                "quote": sent[:280],
                "has_metrics": bool(metric_pattern.search(sent)),
            })
            if len(claims) >= max_claims:
                return claims

    if not claims:
        first_text = pages[0]["text"][:260] if pages else "Nội dung bài nộp của sinh viên."
        claims.append({
            "chunk_id": "C1",
            "page_num": 1,
            "claim": first_text,
            "quote": first_text,
            "has_metrics": False,
        })
    return claims
