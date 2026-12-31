"use client";

import * as React from "react";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  Mic,
  MicOff,
  RefreshCw,
  Send,
  ShieldAlert,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { useAntiCheat } from "@/hooks/useAntiCheat";
import { useVoiceViva } from "@/hooks/useVoiceViva";
import { useWebcam } from "@/hooks/useWebcam";
import { apiFetch, ApiError, formatScore } from "@/lib/api";
import type { VivaSessionDetail } from "@/types";

export interface VivaRoomProps {
  session: VivaSessionDetail;
  onSessionUpdated: (updated: VivaSessionDetail) => void;
  onExit: () => void;
}

const QUESTION_TYPE_LABELS: Record<string, string> = {
  foundation: "Câu hỏi nền tảng",
  counterfactual_mutation: "Bẻ lái giả định (Counterfactual)",
  cross_viva_probe: "Hỏi chéo nhóm (Cross-Viva)",
  deep_reasoning: "Phản biện chuyên sâu",
};

export function VivaRoom({ session, onSessionUpdated, onExit }: VivaRoomProps) {
  const currentTurn = session.turns.find((t) => !t.student_answer) ?? null;
  const answeredTurns = session.turns.filter((t) => Boolean(t.student_answer));
  const lastAnswered = answeredTurns.length > 0 ? answeredTurns[answeredTurns.length - 1] : null;

  const [answerText, setAnswerText] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [rephrasing, setRephrasing] = React.useState(false);
  const [error, setError] = React.useState("");
  const [elapsedSec, setElapsedSec] = React.useState(0);
  const questionShownAtRef = React.useRef<number>(Date.now());

  const { tabSwitches, consumeFlags } = useAntiCheat(session.status === "in_progress");
  const { videoRef, active: camActive, startCamera, stopCamera } = useWebcam();

  const handleVoiceAppend = React.useCallback((chunk: string) => {
    setAnswerText((prev) => (prev ? `${prev} ${chunk}` : chunk));
  }, []);

  const {
    ttsEnabled,
    setTtsEnabled,
    isListening,
    voiceNotice,
    speak,
    stopSpeaking,
    toggleListening,
    stopListening,
  } = useVoiceViva(handleVoiceAppend);

  // Elapsed timer
  React.useEffect(() => {
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Speak new question & record latency baseline
  React.useEffect(() => {
    if (!currentTurn) return;
    questionShownAtRef.current = Date.now();
    speak(currentTurn.question_text);
  }, [currentTurn, speak]);

  const formattedTime = `${String(Math.floor(elapsedSec / 60)).padStart(2, "0")}:${String(
    elapsedSec % 60
  ).padStart(2, "0")}`;

  const handleRephrase = async () => {
    if (!currentTurn || currentTurn.rephrase_used) return;
    setError("");
    setRephrasing(true);
    try {
      const updated = await apiFetch<VivaSessionDetail>(
        `/api/viva/sessions/${session.id}/rephrase/${currentTurn.id}`,
        { method: "POST" }
      );
      onSessionUpdated(updated);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Không thể diễn đạt lại câu hỏi.");
    } finally {
      setRephrasing(false);
    }
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTurn || submitting) return;
    if (!answerText.trim()) {
      setError("Vui lòng nhập hoặc nói câu trả lời trước khi gửi.");
      return;
    }

    stopListening();
    stopSpeaking();
    setError("");
    setSubmitting(true);

    const latencyMs = Math.max(500, Date.now() - questionShownAtRef.current);
    const flags = consumeFlags();

    try {
      const updated = await apiFetch<VivaSessionDetail>(
        `/api/viva/sessions/${session.id}/answer`,
        {
          method: "POST",
          body: JSON.stringify({
            turn_id: currentTurn.id,
            student_answer: answerText.trim(),
            response_latency_ms: latencyMs,
            audio_duration_sec: Math.min(180, Math.round(latencyMs / 1000)),
            anti_cheat_flags: flags,
          }),
        }
      );
      setAnswerText("");
      onSessionUpdated(updated);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        // Resync state cleanly if double-submitted
        try {
          const synced = await apiFetch<VivaSessionDetail>(`/api/viva/sessions/${session.id}`);
          onSessionUpdated(synced);
          setAnswerText("");
        } catch {
          setError(err.detail);
        }
      } else {
        setError(err instanceof ApiError ? err.detail : "Gửi câu trả lời thất bại. Vui lòng thử lại.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleExit = () => {
    stopListening();
    stopSpeaking();
    stopCamera();
    onExit();
  };

  return (
    <div className="min-h-screen bg-canvas">
      {/* Focused Exam Header — No Distracting Nav Links */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <Badge tone={session.mode === "verified" ? "verified" : "brand"}>
              {session.mode === "verified" ? "VERIFIED" : "MOCK"}
            </Badge>
            <h1 className="truncate text-sm font-semibold text-ink-primary sm:text-base">
              {session.assignment_title}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="rounded-lg border border-slate-200 bg-canvas px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-ink-primary">
              Câu {currentTurn?.turn_index ?? session.max_questions} / {session.max_questions}
            </span>
            <span className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-canvas px-2.5 py-1 font-mono text-xs tabular-nums text-ink-secondary sm:inline-flex">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {formattedTime}
            </span>
            <button
              type="button"
              onClick={() => {
                if (ttsEnabled) stopSpeaking();
                setTtsEnabled((v) => !v);
              }}
              aria-label={ttsEnabled ? "Tắt đọc câu hỏi tự động" : "Bật đọc câu hỏi tự động"}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-ink-secondary hover:bg-subtle cursor-pointer"
            >
              {ttsEnabled ? <Volume2 className="h-4 w-4 text-brand" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <Button variant="ghost" size="sm" onClick={handleExit}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Thoát</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Focus Exam 2-Column Layout (Desktop) / Stacked (Mobile) */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Sticky Column: Citation + Proctoring + Progress */}
          <aside className="space-y-4 lg:col-span-4 lg:sticky lg:top-22 lg:self-start">
            {currentTurn && (
              <Card padding="sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Trích dẫn từ bài nộp
                  </span>
                  <span className="rounded bg-blue-50 px-2 py-0.5 font-mono text-xs font-semibold text-brand">
                    Trang {currentTurn.citation_page}
                  </span>
                </div>
                <blockquote className="mt-2.5 rounded-lg border-l-2 border-brand bg-subtle p-3 text-xs leading-relaxed text-ink-secondary">
                  “{currentTurn.citation_quote || "Đang tham chiếu nội dung bài nộp của bạn."}”
                </blockquote>
              </Card>
            )}

            <Card padding="sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Giám sát phiên thi
                </span>
                <Badge tone={tabSwitches > 0 || session.anti_cheat_risk_score >= 40 ? "warning" : "verified"}>
                  Rủi ro: {Math.round(session.anti_cheat_risk_score)}/100
                </Badge>
              </div>
              <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-900 aspect-video flex items-center justify-center">
                {camActive ? (
                  <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
                ) : (
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    Bật preview camera
                  </button>
                )}
              </div>
              <p className="mt-2.5 flex items-center gap-1.5 text-xs text-ink-secondary">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                Số lần rời tab trong lượt: <strong className="font-mono">{tabSwitches}</strong>
              </p>
            </Card>

            <Card padding="sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Tiến độ các lượt hỏi
              </p>
              <div className="mt-3 space-y-2">
                {Array.from({ length: session.max_questions }, (_, idx) => {
                  const turnNum = idx + 1;
                  const t = session.turns.find((x) => x.turn_index === turnNum);
                  const done = Boolean(t?.student_answer);
                  const active = currentTurn?.turn_index === turnNum;
                  return (
                    <div
                      key={turnNum}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs ${
                        active
                          ? "border-brand bg-blue-50/70 font-semibold text-brand"
                          : done
                          ? "border-emerald-200 bg-emerald-50/50 text-emerald-900"
                          : "border-slate-200 bg-canvas text-ink-muted"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {done && <CheckCircle2 className="h-3.5 w-3.5 text-verified" aria-hidden="true" />}
                        Câu {turnNum}
                      </span>
                      <span className="font-mono tabular-nums">
                        {done && t?.turn_score !== null && t?.turn_score !== undefined
                          ? `${formatScore(t.turn_score)}/10`
                          : active
                          ? "Đang hỏi"
                          : "Chờ"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </aside>

          {/* Right Main Column: Active Question + Answer Controls */}
          <section className="space-y-5 lg:col-span-8">
            {currentTurn && (
              <Card padding="lg">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="brand">
                    {QUESTION_TYPE_LABELS[currentTurn.question_type] ?? currentTurn.question_type}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => speak(currentTurn.question_text)}
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      Nghe lại
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={rephrasing}
                      disabled={currentTurn.rephrase_used}
                      onClick={() => void handleRephrase()}
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      {currentTurn.rephrase_used ? "Đã dùng quyền hỏi lại" : "Xin hỏi cách khác (1/1)"}
                    </Button>
                  </div>
                </div>

                <h2 className="mt-4 text-lg font-semibold leading-relaxed text-ink-primary sm:text-xl">
                  {currentTurn.question_text}
                </h2>

                {error && (
                  <Alert tone="error" className="mt-4">
                    {error}
                  </Alert>
                )}

                {voiceNotice && (
                  <Alert tone="warning" className="mt-4">
                    {voiceNotice}
                  </Alert>
                )}

                <form onSubmit={(e) => void handleSubmitAnswer(e)} className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="studentAnswer" className="sr-only">
                      Câu trả lời của bạn
                    </label>
                    <textarea
                      id="studentAnswer"
                      rows={6}
                      value={answerText}
                      onChange={(e) => setAnswerText(e.target.value)}
                      disabled={submitting}
                      placeholder="Bấm nút Micro để nói tiếng Việt hoặc gõ trực tiếp lập luận nhân quả của bạn tại đây..."
                      className="w-full rounded-xl border border-slate-300 bg-surface p-4 text-sm leading-relaxed text-ink-primary focus:border-brand focus:outline-none disabled:bg-subtle"
                    />
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                      type="button"
                      variant={isListening ? "danger" : "secondary"}
                      size="lg"
                      onClick={toggleListening}
                    >
                      {isListening ? (
                        <>
                          <MicOff className="h-4 w-4" aria-hidden="true" />
                          Đang ghi giọng nói — Bấm để dừng
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4" aria-hidden="true" />
                          Bắt đầu nói (vi-VN)
                        </>
                      )}
                    </Button>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      loading={submitting}
                      disabled={!answerText.trim() || submitting}
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      {submitting ? "Đang chấm điểm..." : "Gửi câu trả lời"}
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {/* Immediate Socratic Feedback from Previous Turn */}
            {lastAnswered && (
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-ink-primary">
                    Phản hồi lượt trước (Câu {lastAnswered.turn_index})
                  </h3>
                  <span className="font-mono text-sm font-semibold tabular-nums text-brand">
                    {formatScore(lastAnswered.turn_score)} / 10
                  </span>
                </div>
                {lastAnswered.ai_feedback && (
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {lastAnswered.ai_feedback}
                  </p>
                )}
                {lastAnswered.socratic_counterexample && (
                  <Alert tone="warning" title="Phản ví dụ Socratic gợi mở" className="mt-3">
                    {lastAnswered.socratic_counterexample}
                  </Alert>
                )}
              </Card>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
