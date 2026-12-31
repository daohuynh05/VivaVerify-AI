"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { apiFetch } from "@/lib/api";
import {
  ShieldCheck,
  Award,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Clock,
  BookOpen,
} from "lucide-react";

export default function PublicProofCardPage() {
  const params = useParams();
  const code = String(params?.code || "");
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!code) return;
    apiFetch(`/api/viva/proof/${code}`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [code]);

  const diagMap: Record<string, { label: string; cls: string }> = {
    genuine_mastery: {
      label: "Làm chủ Kiến thức Thật (Genuine Mastery)",
      cls: "bg-emerald-100 text-emerald-800 border-emerald-200",
    },
    cognitive_misconception: {
      label: "Tự làm nhưng có Ngộ nhận Tư duy",
      cls: "bg-amber-100 text-amber-800 border-amber-200",
    },
    surface_ai_copy: {
      label: "Cảnh báo Sao chép AI Rỗng",
      cls: "bg-rose-100 text-rose-800 border-rose-200",
    },
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
            Đang xác thực Chứng thư Năng lực trên máy chủ...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-rose-700">
            <AlertTriangle className="mx-auto h-10 w-10 mb-2" />
            <h2 className="text-lg font-bold">Không tìm thấy Chứng thư</h2>
            <p className="text-sm mt-1">{error}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Certificate Header */}
            <div className="rounded-2xl bg-gradient-to-br from-vnpt-800 to-vnpt-600 p-6 sm:p-8 text-white shadow-lg">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-200">
                    <ShieldCheck className="h-4 w-4" />
                    CHỨNG THƯ XÁC THỰC NĂNG LỰC • COMPETENCY PROOF CARD
                  </div>
                  <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold">
                    {data.student_name}{" "}
                    {data.student_code && (
                      <span className="text-lg font-normal text-sky-200">
                        ({data.student_code})
                      </span>
                    )}
                  </h1>
                  <p className="mt-1 text-sm text-sky-100">
                    {data.course_code} — {data.assignment_title}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/15 px-5 py-3 text-center backdrop-blur">
                  <p className="text-[11px] uppercase tracking-wider text-sky-200">
                    Điểm Xác thực
                  </p>
                  <p className="text-3xl font-extrabold">
                    {data.lecturer_final_score ?? data.overall_score ?? "—"}
                    <span className="text-base font-normal">/10</span>
                  </p>
                  <p className="text-[11px] text-emerald-300 font-semibold mt-0.5">
                    {data.lecturer_approved
                      ? "✓ Giảng viên / HR đã duyệt"
                      : "Điểm đề xuất AI"}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-lg bg-slate-950/30 px-3 py-1.5 font-mono">
                  Mã: {data.proof_card_code}
                </span>
                <span className="rounded-lg bg-slate-950/30 px-3 py-1.5">
                  eKYC Liveness:{" "}
                  {data.ekyc_verified
                    ? `Đạt (${Math.round((data.ekyc_score || 0.97) * 100)}%)`
                    : "Chưa xác thực"}
                </span>
                <span className="rounded-lg bg-slate-950/30 px-3 py-1.5">
                  Rủi ro gian lận: {Math.round(data.anti_cheat_risk_score)}/100
                </span>
                <span className="rounded-lg bg-slate-950/30 px-3 py-1.5">
                  Tài liệu: {data.document_filename}
                </span>
              </div>
            </div>

            {/* Diagnosis & Summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Award className="h-5 w-5 text-vnpt-600" />
                  Kết luận Chẩn đoán Socratic
                </h2>
                {data.diagnosis_label && diagMap[data.diagnosis_label] && (
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${
                      diagMap[data.diagnosis_label].cls
                    }`}
                  >
                    {diagMap[data.diagnosis_label].label}
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {data.summary_text}
              </p>
              {data.lecturer_comment && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900">
                  <strong>Nhận xét từ Giảng viên / Hội đồng:</strong>{" "}
                  {data.lecturer_comment}
                </div>
              )}
            </div>

            {/* Rubric Breakdown */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                Bảng điểm chi tiết theo Rubric Dẫn chứng
              </h2>
              <div className="space-y-3">
                {(data.rubric_scores || []).map((r: any, idx: number) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-800">
                        {r.criterion}
                      </span>
                      <span className="rounded-lg bg-vnpt-600 px-2.5 py-1 text-xs font-bold text-white">
                        {r.score}/10
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">{r.evidence}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Q&A Evidence Transcript */}
            {data.turns?.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-vnpt-600" />
                  Bằng chứng Hỏi xoáy Bẻ lái Giả định ({data.turns.length} lượt)
                </h2>
                <div className="space-y-4">
                  {data.turns.map((t: any) => (
                    <div
                      key={t.id}
                      className="rounded-xl border border-slate-200 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-vnpt-700">
                          Câu {t.turn_index} • {t.question_type} (Trang{" "}
                          {t.citation_page})
                        </span>
                        <span className="flex items-center gap-2 text-slate-500">
                          <Clock className="h-3.5 w-3.5" /> Phản xạ:{" "}
                          {(t.response_latency_ms / 1000).toFixed(1)}s • Điểm:{" "}
                          <strong className="text-slate-900">
                            {t.turn_score ?? "—"}/10
                          </strong>
                        </span>
                      </div>
                      <p className="text-xs italic text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100 flex items-start gap-1.5">
                        <FileText className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        Trích dẫn gốc: &ldquo;{t.citation_quote}&rdquo;
                      </p>
                      <p className="text-sm font-semibold text-slate-900">
                        AI hỏi: {t.question_text}
                      </p>
                      <p className="text-sm text-slate-700 bg-blue-50/60 p-3 rounded-lg">
                        <strong>Trả lời:</strong> {t.student_answer}
                      </p>
                      {t.ai_feedback && (
                        <p className="text-xs text-slate-600">
                          <strong>Đánh giá:</strong> {t.ai_feedback}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
