import io
import re
from typing import List, Dict, Any, Tuple
from pypdf import PdfReader


def extract_pages_from_bytes(file_bytes: bytes, filename: str) -> Tuple[str, List[Dict[str, Any]]]:
    """
    Extract text per page from PDF or plain text/markdown/code files.
    Returns (full_text, pages_list=[{page_num, text}]).
    """
    lower = (filename or "").lower()
    pages: List[Dict[str, Any]] = []

    if lower.endswith(".pdf"):
        reader = PdfReader(io.BytesIO(file_bytes))
        for idx, page in enumerate(reader.pages, start=1):
            txt = (page.extract_text() or "").strip()
            if txt:
                pages.append({"page_num": idx, "text": txt})
    else:
        try:
            decoded = file_bytes.decode("utf-8", errors="ignore").strip()
        except Exception:
            decoded = ""
        if decoded:
            # Split into virtual pages of ~1500 chars for citation grounding
            chunk_size = 1500
            for i in range(0, len(decoded), chunk_size):
                pages.append({"page_num": (i // chunk_size) + 1, "text": decoded[i : i + chunk_size]})

    if not pages:
        pages = [{"page_num": 1, "text": "Tài liệu chưa có văn bản bóc tách được."}]

    full_text = "\n\n".join([f"[Trang {p['page_num']}]\n{p['text']}" for p in pages])
    return full_text, pages


def build_local_claim_evidence_graph(pages: List[Dict[str, Any]], max_claims: int = 6) -> List[Dict[str, Any]]:
    """
    Deterministic SmartReader-style local Claim-Evidence Graph extractor.
    Finds sentences containing numbers, metrics, tables, or architectural claims with exact page_num and quote.
    """
    claims: List[Dict[str, Any]] = []
    metric_pattern = re.compile(r"(\d+[.,]?\d*\s*(%|ms|s|GB|MB|triệu|tỷ|VNĐ|USD|F1|AUC|Recall|Precision|Accuracy|WACC|ROI|độ trễ|mẫu|người))", re.IGNORECASE)

    for page in pages:
        page_num = page["page_num"]
        raw = re.sub(r"\s+", " ", page["text"]).strip()
        sentences = re.split(r"(?<=[.!?])\s+", raw)

        # Prefer sentences with quantitative metrics or key technical terms
        scored = []
        for s in sentences:
            s_clean = s.strip()
            if len(s_clean) < 35 or len(s_clean) > 420:
                continue
            score = 0
            if metric_pattern.search(s_clean):
                score += 5
            for kw in ["bảng", "kết quả", "mô hình", "kiến trúc", "giả định", "thuật toán", "đề xuất", "phương pháp", "api", "database", "dữ liệu", "chi phí", "hiệu năng"]:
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

    # Guarantee at least 2 claims even for very short submissions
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
