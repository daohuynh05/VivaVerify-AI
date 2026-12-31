"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { apiFetch, getStoredUser } from "@/lib/api";
import {
  Plus,
  Flame,
  ShieldAlert,
  CheckCircle2,
  ExternalLink,
  Award,
  BookOpen,
  Users,
} from "lucide-react";

export default function LecturerPortalPage() {
  const router = useRouter();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [finalScore, setFinalScore] = useState<string>("");
  const [comment, setComment] = useState<string>("");
  const [savingReview, setSavingReview] = useState(false);
  const [toast, setToast] = useState("");

  // Create Assignment Modal State
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newType, setNewType] = useState("academic_project");
  const [newIsGroup, setNewIsGroup] = useState(false);

  const loadAssignments = async () => {
    try {
      const list = await apiFetch<any[]>("/api/assignments");
      setAssignments(list);
      if (list.length > 0 && !selectedId) {
        const withSessions = list.find((a) => a.total_sessions > 0);
        setSelectedId((withSessions || list[0]).id);
      }
    } catch {
      router.push("/login");
    }
  };

  const loadAnalytics = async (id: number) => {
    try {
      const data = await apiFetch(`/api/assignments/${id}/analytics`);
      setAnalytics(data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const u = getStoredUser();
    if (!u) {
      router.push("/login");
      return;
    }
    loadAssignments();
  }, []);

  useEffect(() => {
    if (selectedId) loadAnalytics(selectedId);
  }, [selectedId]);

  const openSessionReview = async (sessionId: number) => {
    const detail = await apiFetch(`/api/viva/sessions/${sessionId}`);
    setSelectedSession(detail);
    setFinalScore(String(detail.lecturer_final_score ?? detail.overall_score ?? 8.0));
    setComment(detail.lecturer_comment || "");
  };

  const handleApproveReview = async () => {
    if (!selectedSession) return;
    setSavingReview(true);
    try {
      const updated = await apiFetch(`/api/viva/sessions/${selectedSession.id}/review`, {
        method: "POST",
        body: JSON.stringify({
          lecturer_final_score: Number(finalScore),
          lecturer_comment: comment,
          lecturer_approved: true,
        }),
      });
      setSelectedSession(updated);
      setToast(`✓ Đã phê duyệt Chứng thư ${updated.proof_card_code} với điểm chốt ${updated.lecturer_final_score}/10!`);
      setTimeout(() => setToast(""), 4000);
      if (selectedId) await loadAnalytics(selectedId);
    } finally {
      setSavingReview(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch("/api/assignments", {
      method: "POST",
      body: JSON.stringify({
        title: newTitle,
        course_code: newCode,
        description: newDesc,
        assignment_type: newType,
        is_group: newIsGroup,
        max_questions: 4,
        time_limit_minutes: 5,
      }),
    });
    setShowCreate(false);
    setNewTitle("");
    setNewCode("");
    setNewDesc("");
    await loadAssignments();
    setSelectedId(created.id);
  };

  const diagBadge = (label?: string) => {
    if (label === "genuine_mastery")
      return <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">Hiểu thật</span>;
    if (label === "cognitive_misconception")
      return <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">Ngộ nhận tư duy</span>;
    if (label === "surface_ai_copy")
      return <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800">Cảnh báo AI Copy</span>;
    return <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">Đang thi</span>;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-vnpt-700">
              Cổng Giảng viên &amp; HR — Duyệt Proof Card 45s &amp; Bản đồ Ngộ nhận
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Human-in-the-Loop: Xem nhanh bằng chứng bẻ lái giả định, cảnh báo gian lận và phê duyệt điểm 1-click.
            </p>
          </div>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="inline-flex items-center gap-2 rounded-xl bg-vnpt-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-vnpt-700"
          >
            <Plus className="h-4 w-4" /> Tạo Học phần / Bài test HR
          </button>
        </div>

        {toast && (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 shadow-sm">
            {toast}
          </div>
        )}

        {/* Create Assignment Form */}
        {showCreate && (
          <form
            onSubmit={handleCreateAssignment}
            className="rounded-2xl border border-vnpt-200 bg-white p-6 shadow-md grid gap-4 md:grid-cols-2"
          >
            <div className="md:col-span-2 flex justify-between items-center">
              <h2 className="text-base font-bold text-vnpt-700">
                Thiết lập Đợt Vấn đáp Socratic Mới (2 phút)
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="text-xs text-slate-500 hover:text-slate-800"
              >
                Đóng
              </button>
            </div>
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Tên Đồ án / Học phần / Vị trí tuyển dụng"
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder="Mã học phần (vd: INT1450 hoặc HR-BE-01)"
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
            >
              <option value="academic_project">Đồ án / Tiểu luận cá nhân</option>
              <option value="group_project">Đồ án Nhóm (Bật Cross-Viva)</option>
              <option value="hr_takehome">HR Tech Screening (Take-home / Portfolio)</option>
            </select>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={newIsGroup}
                onChange={(e) => setNewIsGroup(e.target.checked)}
              />
              Bật hỏi chéo Cross-Viva phát hiện &ldquo;gánh team&rdquo;
            </label>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Mô tả yêu cầu nộp báo cáo PDF & trọng tâm Rubric..."
              className="md:col-span-2 rounded-xl border border-slate-300 p-3 text-sm"
            />
            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                Tạo &amp; Cấp Mã Tham gia
              </button>
            </div>
          </form>
        )}

        {/* Assignment Selector Strip */}
        <div className="flex gap-3 overflow-x-auto pb-2">
          {assignments.map((a) => (
            <button
              key={a.id}
              onClick={() => {
                setSelectedId(a.id);
                setSelectedSession(null);
              }}
              className={`shrink-0 rounded-xl border px-4 py-3 text-left transition min-w-[260px] ${
                selectedId === a.id
                  ? "border-vnpt-600 bg-vnpt-600 text-white shadow-md"
                  : "border-slate-200 bg-white text-slate-800 hover:border-vnpt-400"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] opacity-85">
                <span className="font-mono font-bold">{a.course_code}</span>
                <span>Mã: {a.access_code}</span>
              </div>
              <p className="mt-1 text-sm font-bold line-clamp-1">{a.title}</p>
              <p className="mt-1 text-[11px] opacity-85">
                {a.total_sessions} bài nộp • TB: {a.avg_score}/10 • {a.flagged_count} cảnh báo
              </p>
            </button>
          ))}
        </div>

        {/* Analytics Overview & Class Misconception Heatmap */}
        {analytics && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Misconception Heatmap */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Flame className="h-5 w-5 text-amber-500" />
                  Bản đồ Ngộ nhận Tập thể (Class Heatmap)
                </h2>
              </div>

              {/* 3-Class Breakdown */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-emerald-50 p-3">
                  <p className="text-xl font-extrabold text-emerald-700">
                    {analytics.diagnosis_breakdown.genuine_mastery}
                  </p>
                  <p className="text-[11px] text-emerald-800 font-semibold">Hiểu thật</p>
                </div>
                <div className="rounded-xl bg-amber-50 p-3">
                  <p className="text-xl font-extrabold text-amber-700">
                    {analytics.diagnosis_breakdown.cognitive_misconception}
                  </p>
                  <p className="text-[11px] text-amber-800 font-semibold">Ngộ nhận</p>
                </div>
                <div className="rounded-xl bg-rose-50 p-3">
                  <p className="text-xl font-extrabold text-rose-700">
                    {analytics.diagnosis_breakdown.surface_ai_copy}
                  </p>
                  <p className="text-[11px] text-rose-800 font-semibold">AI Copy</p>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                {analytics.misconception_heatmap.length === 0 ? (
                  <p className="text-xs text-slate-500">Chưa ghi nhận ngộ nhận nổi bật nào.</p>
                ) : (
                  analytics.misconception_heatmap.map((item: any, idx: number) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800">{item.concept}</span>
                        <span className="font-semibold text-amber-700">
                          {item.count} SV mắc phải
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            item.severity === "high" ? "bg-rose-500" : "bg-amber-500"
                          }`}
                          style={{ width: `${Math.min(100, item.count * 35)}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-500">{item.sample_note}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Submissions Table */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="h-5 w-5 text-vnpt-600" />
                Danh sách Chứng thư Năng lực ({analytics.sessions.length})
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2.5 pr-3">Sinh viên / Ứng viên</th>
                      <th className="py-2.5 px-2">Chẩn đoán</th>
                      <th className="py-2.5 px-2">Rủi ro</th>
                      <th className="py-2.5 px-2">Điểm</th>
                      <th className="py-2.5 pl-2 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analytics.sessions.map((s: any) => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="py-3 pr-3">
                          <p className="font-bold text-slate-900">{s.student_name}</p>
                          <p className="text-[11px] text-slate-500">
                            {s.student_code || s.student_email} • {s.document_filename}
                          </p>
                        </td>
                        <td className="py-3 px-2">{diagBadge(s.diagnosis_label)}</td>
                        <td className="py-3 px-2">
                          <span
                            className={`font-bold ${
                              s.anti_cheat_risk_score >= 50
                                ? "text-rose-600"
                                : "text-emerald-600"
                            }`}
                          >
                            {Math.round(s.anti_cheat_risk_score)}/100
                          </span>
                        </td>
                        <td className="py-3 px-2 font-extrabold text-vnpt-700">
                          {s.lecturer_final_score ?? s.overall_score ?? "—"}
                          {s.lecturer_approved && (
                            <CheckCircle2 className="inline ml-1 h-3.5 w-3.5 text-emerald-600" />
                          )}
                        </td>
                        <td className="py-3 pl-2 text-right">
                          <button
                            onClick={() => openSessionReview(s.id)}
                            className="rounded-lg bg-vnpt-50 px-3 py-1.5 font-bold text-vnpt-700 hover:bg-vnpt-100"
                          >
                            Duyệt 45s
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 45-Second Human-in-the-Loop Proof Card Review Panel */}
        {selectedSession && (
          <div className="rounded-2xl border-2 border-vnpt-600 bg-white p-6 shadow-xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-bold uppercase text-vnpt-600">
                  Hậu kiểm 45 Giây • Proof Card {selectedSession.proof_card_code}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {selectedSession.student_name} — {selectedSession.document_filename}
                </h3>
              </div>
              <div className="flex items-center gap-3">
                {selectedSession.proof_card_code && (
                  <Link
                    href={`/proof/${selectedSession.proof_card_code}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Mở Chứng thư Công khai <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
                <button
                  onClick={() => setSelectedSession(null)}
                  className="text-xs text-slate-500 hover:text-slate-900"
                >
                  Đóng
                </button>
              </div>
            </div>

            {/* Anti-cheat alerts if any */}
            {selectedSession.anti_cheat_flags?.length > 0 && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 space-y-1.5">
                <p className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4" />
                  Cảnh báo Gian lận Đa tầng (Risk {Math.round(selectedSession.anti_cheat_risk_score)}/100):
                </p>
                {selectedSession.anti_cheat_flags.map((f: any, idx: number) => (
                  <p key={idx} className="text-xs text-rose-700">
                    • <strong>[{f.type}]</strong> {f.detail}
                  </p>
                ))}
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Q&A Evidence */}
              <div className="lg:col-span-7 space-y-3">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-vnpt-600" />
                  Trích đoạn Vấn đáp &amp; Phản xạ ({selectedSession.turns?.length || 0} lượt)
                </h4>
                {(selectedSession.turns || []).map((t: any) => (
                  <div key={t.id} className="rounded-xl border border-slate-200 p-4 text-xs space-y-1.5">
                    <div className="flex justify-between font-bold text-vnpt-700">
                      <span>Câu {t.turn_index} ({t.question_type}) — Trang {t.citation_page}</span>
                      <span>Điểm: {t.turn_score}/10 • Trễ {(t.response_latency_ms / 1000).toFixed(1)}s</span>
                    </div>
                    <p className="text-slate-800 font-semibold">{t.question_text}</p>
                    <p className="bg-blue-50 p-2.5 rounded-lg text-slate-700">
                      <strong>SV trả lời:</strong> {t.student_answer}
                    </p>
                    <p className="text-slate-500"><strong>AI phân tích:</strong> {t.ai_feedback}</p>
                  </div>
                ))}
              </div>

              {/* 1-Click Approval Box */}
              <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4 h-fit">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-emerald-600" />
                  Chốt điểm Chính thức (Human-in-the-Loop)
                </h4>
                <p className="text-xs text-slate-600">{selectedSession.summary_text}</p>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Điểm cuối cùng (Thang 10 — AI gợi ý {selectedSession.overall_score})
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={finalScore}
                    onChange={(e) => setFinalScore(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nhận xét của Giảng viên / HR
                  </label>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Nhập nhận xét hoặc ghi chú phúc khảo..."
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs"
                  />
                </div>

                <button
                  type="button"
                  disabled={savingReview}
                  onClick={handleApproveReview}
                  className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
                >
                  {savingReview ? "Đang lưu..." : "✓ Phê duyệt Chứng thư 1-Click"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
