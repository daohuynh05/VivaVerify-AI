"use client";

import * as React from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  Check,
  Clock3,
  CornerDownRight,
  FileText,
  ListChecks,
  LogOut,
  Mic,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Square,
  Video,
  VideoOff,
  Volume2,
} from "lucide-react";
import { Alert, Badge, BrandMark, Button, Card, Modal } from "@/components/ui";
import { PromptComposer, TextShimmer, WARM_EASE } from "@/components/motion";
import { useAntiCheat } from "@/hooks/useAntiCheat";
import { useVoiceViva } from "@/hooks/useVoiceViva";
import { useWebcam } from "@/hooks/useWebcam";
import { apiFetch, ApiError, formatScore } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { VivaSessionDetail } from "@/types";

export interface VivaRoomProps {
  session: VivaSessionDetail;
  onSessionUpdated: (updated: VivaSessionDetail) => void;
  onExit: () => void;
}

const WAVEFORM_BARS = [
  6, 10, 18, 12, 24, 15, 29, 18, 10, 23, 30, 18, 12, 20, 28, 14, 22, 32, 24,
  13, 19, 30, 19, 13, 9, 20, 27, 14, 21, 15, 9, 16, 27, 18, 11, 24, 30, 17, 12,
  22, 27, 18, 10, 17, 12, 6,
];

const QUESTION_TYPE_LABELS: Record<string, { label: string; tone: "peach" | "mint" | "sky" }> = {
  foundation: { label: "Bảo vệ lựa chọn", tone: "mint" },
  counterfactual_mutation: { label: "Bẻ lái giả định", tone: "peach" },
  cross_viva_probe: { label: "Hỏi chéo nhóm", tone: "sky" },
  deep_reasoning: { label: "Đối chiếu minh chứng", tone: "mint" },
};

export function VivaRoom({ session, onSessionUpdated, onExit }: VivaRoomProps) {
  const currentTurn = session.turns.find((t) => !t.student_answer) ?? null;
  const answeredTurns = session.turns.filter((t) => Boolean(t.student_answer));
  const lastAnswered =
    answeredTurns.length > 0 ? answeredTurns[answeredTurns.length - 1] : null;

  const [answerText, setAnswerText] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [rephrasing, setRephrasing] = React.useState(false);
  const [error, setError] = React.useState("");
  const [elapsedSec, setElapsedSec] = React.useState(0);
  const [exitOpen, setExitOpen] = React.useState(false);
  const [speechState, setSpeechState] = React.useState<"ready" | "playing" | "paused">("ready");
  const [speechProgress, setSpeechProgress] = React.useState(0);
  const questionShownAtRef = React.useRef<number>(Date.now());

  const { tabSwitches, consumeFlags } = useAntiCheat(session.status === "in_progress");
  const { videoRef, active: camActive, startCamera, stopCamera } = useWebcam();

  const handleVoiceAppend = React.useCallback((chunk: string) => {
    setAnswerText((prev) => (prev ? `${prev} ${chunk}` : chunk));
  }, []);

  const { isListening, voiceNotice, stopSpeaking, toggleListening, stopListening } =
    useVoiceViva(handleVoiceAppend);

  React.useEffect(() => {
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  React.useEffect(() => {
    if (!currentTurn) return;
    questionShownAtRef.current = Date.now();
    setSpeechState("ready");
    setSpeechProgress(0);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [currentTurn]);

  const formattedTime = `${String(Math.floor(elapsedSec / 60)).padStart(2, "0")}:${String(
    elapsedSec % 60
  ).padStart(2, "0")}`;

  const handleListenQuestion = () => {
    if (!currentTurn || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    const synth = window.speechSynthesis;
    if (speechState === "playing") {
      synth.pause();
      setSpeechState("paused");
      return;
    }
    if (speechState === "paused") {
      synth.resume();
      setSpeechState("playing");
      return;
    }
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(currentTurn.question_text);
    const viVoice = synth
      .getVoices()
      .find((v) => v.lang.toLowerCase().startsWith("vi"));
    if (viVoice) utter.voice = viVoice;
    utter.lang = "vi-VN";
    utter.rate = 0.94;
    utter.onboundary = (e) => {
      if (currentTurn.question_text.length > 0) {
        setSpeechProgress(Math.min(1, e.charIndex / currentTurn.question_text.length));
      }
    };
    utter.onend = () => {
      setSpeechState("ready");
      setSpeechProgress(1);
    };
    utter.onerror = () => {
      setSpeechState("ready");
    };
    setSpeechState("playing");
    setSpeechProgress(0.08);
    synth.speak(utter);
  };

  const handleRephrase = async () => {
    if (!currentTurn || currentTurn.rephrase_used) return;
    setError("");
    setRephrasing(true);
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setSpeechState("ready");
      const updated = await apiFetch<VivaSessionDetail>(
        `/api/viva/sessions/${session.id}/rephrase/${currentTurn.id}`,
        { method: "POST" }
      );
      onSessionUpdated(updated);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Không thể diễn đạt lại câu hỏi."
      );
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
    setSpeechState("ready");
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
        try {
          const synced = await apiFetch<VivaSessionDetail>(
            `/api/viva/sessions/${session.id}`
          );
          onSessionUpdated(synced);
          setAnswerText("");
        } catch {
          setError(err.detail);
        }
      } else {
        setError(
          err instanceof ApiError
            ? err.detail
            : "Gửi câu trả lời thất bại. Vui lòng thử lại."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const confirmExit = () => {
    stopListening();
    stopSpeaking();
    stopCamera();
    setExitOpen(false);
    onExit();
  };

  const questionMeta = currentTurn
    ? QUESTION_TYPE_LABELS[currentTurn.question_type] ?? {
        label: currentTurn.question_type,
        tone: "peach" as const,
      }
    : null;

  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-[1280px] px-3 py-4 sm:px-5 sm:py-5">
        {/* Warm Focus Mode Header matching phòng thi vấn đáp.png 1:1 */}
        <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-b border-[#dedbd0] pb-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark tone="sage" />
            <div>
              <p className="text-sm font-bold tracking-tight text-ink">
                VivaVerify AI
              </p>
              <p className="text-xs text-ink-muted">Chế độ tập trung</p>
            </div>
          </div>

          <div className="flex shrink-0 flex-nowrap items-center gap-2">
            <div
              aria-label={`Thời gian phiên: ${formattedTime}`}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-[#dfdccf] bg-[#f7f5ee] px-3.5 font-mono text-sm font-semibold tabular-nums text-ink"
            >
              <Clock3 className="h-4 w-4 shrink-0 text-moss" aria-hidden="true" />
              {formattedTime}
            </div>
            <Button
              variant="secondary"
              disabled={submitting}
              onClick={() => setExitOpen(true)}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Thoát
            </Button>
          </div>
        </header>

        {/* Subheader: Mode Badge + Assignment Title + Turn Counter */}
        <div className="flex flex-wrap items-end justify-between gap-3 py-5">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge tone={session.mode === "verified" ? "sky" : "neutral"}>
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {session.mode === "verified" ? "VERIFIED" : "MOCK"}
              </Badge>
            </div>
            <p className="max-w-[920px] break-words text-[clamp(1.1rem,2.2vw,1.5rem)] font-bold leading-snug tracking-[-0.045em] text-ink">
              {session.assignment_title}
            </p>
          </div>
          <p className="font-mono text-sm font-semibold tabular-nums text-moss">
            Câu {currentTurn?.turn_index ?? session.max_questions} /{" "}
            {session.max_questions}
          </p>
        </div>

        {/* Main 2-Column Focus Stage */}
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_316px] xl:grid-cols-[minmax(0,1fr)_336px]">
          {/* Left Primary Stage: Question + Waveform Audio Player + Answer Composer */}
          <div className="min-w-0 space-y-3">
            {currentTurn && (
              <Card variant="default" padding="none" className="overflow-hidden">
                <div className="relative isolate border-b border-line bg-[#f8f7f1] px-5 py-6 sm:px-7 sm:py-7 lg:px-8">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 right-5 -z-10 hidden h-12 w-12 -rotate-12 place-items-center rounded-full border border-dashed border-[#d6dfce] bg-[#edf0e6] lg:grid"
                  >
                    <AudioLines
                      className="h-6 w-6 text-[#9eaf97]"
                      strokeWidth={1.2}
                    />
                  </span>

                  <AnimatePresence mode="wait" initial={false}>
                    <m.div
                      key={`${currentTurn.id}-${currentTurn.rephrase_used ? "r" : "o"}`}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={{ duration: 0.2, ease: WARM_EASE }}
                    >
                      {questionMeta && (
                        <Badge tone={questionMeta.tone}>
                          <CornerDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                          {questionMeta.label}
                          {currentTurn.rephrase_used ? " · Đã diễn đạt lại" : ""}
                        </Badge>
                      )}

                      <h1 className="mt-4 max-w-[820px] break-words text-[clamp(1.3rem,2.4vw,1.95rem)] font-semibold leading-[1.45] tracking-[-0.04em] text-ink">
                        {currentTurn.question_text}
                      </h1>
                    </m.div>
                  </AnimatePresence>

                  {/* Signature Waveform Audio Player + Rephrase Pill */}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <div className="flex min-h-[52px] min-w-[200px] flex-1 items-center gap-2.5 rounded-full border border-[#e1e1d6] bg-[#eeeee5] py-1 pr-4 pl-1">
                      <button
                        type="button"
                        aria-label={
                          speechState === "playing"
                            ? "Tạm dừng đọc câu hỏi"
                            : "Nghe câu hỏi"
                        }
                        onClick={handleListenQuestion}
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-white transition-colors hover:bg-[#383d37] cursor-pointer"
                      >
                        {speechState === "playing" ? (
                          <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                        ) : (
                          <Play
                            className="ml-0.5 h-4 w-4 fill-current"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                      <span className="text-sm font-semibold whitespace-nowrap text-ink">
                        {speechState === "playing"
                          ? "Đang phát"
                          : speechState === "paused"
                          ? "Tạm dừng"
                          : "Nghe câu hỏi"}
                      </span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 184 34"
                        preserveAspectRatio="xMidYMid meet"
                        className="h-7 min-w-0 flex-1"
                      >
                        {WAVEFORM_BARS.map((height, i) => {
                          const isWaveLive =
                            speechState === "playing" || isListening;
                          return (
                            <rect
                              key={i}
                              x={i * 4}
                              y={(34 - height) / 2}
                              width="2"
                              height={height}
                              rx="1"
                              className={
                                isWaveLive
                                  ? "vv-wave-bar-active"
                                  : "vv-wave-bar-idle"
                              }
                              style={{
                                animationDelay: `${(i % 10) * 85}ms`,
                              }}
                              fill={
                                isListening ||
                                i / WAVEFORM_BARS.length < speechProgress
                                  ? "#3b5239"
                                  : "#9aa793"
                              }
                            />
                          );
                        })}
                      </svg>
                      <Volume2
                        aria-hidden="true"
                        className="hidden h-4 w-4 shrink-0 text-moss sm:block"
                      />
                    </div>

                    <Button
                      variant="secondary"
                      loading={rephrasing}
                      disabled={currentTurn.rephrase_used}
                      onClick={() => void handleRephrase()}
                      className="min-h-[52px]"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      Xin hỏi cách khác ({currentTurn.rephrase_used ? "0/1" : "1/1"})
                    </Button>
                  </div>
                </div>

                {/* Answer Composer */}
                <form
                  onSubmit={(e) => void handleSubmitAnswer(e)}
                  className="px-5 py-5 sm:px-7 sm:py-6 lg:px-8"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="studentAnswer"
                      className="flex items-center gap-2 text-base font-bold tracking-tight text-ink"
                    >
                      <FileText
                        className="h-[18px] w-[18px] text-moss"
                        strokeWidth={1.65}
                        aria-hidden="true"
                      />
                      Lập luận của bạn
                    </label>
                    <span className="text-xs text-ink-muted">
                      Nói hoặc gõ câu trả lời
                    </span>
                  </div>

                  <PromptComposer
                    id="studentAnswer"
                    value={answerText}
                    onChange={setAnswerText}
                    disabled={submitting}
                    placeholder="Nêu kết luận của bạn, rồi giải thích bằng lập luận và minh chứng từ bài nộp..."
                    statusBanner={
                      submitting ? (
                        <TextShimmer>
                          AI đang đối chiếu lập luận với [Trang {currentTurn.citation_page}] và chấm điểm Rubric...
                        </TextShimmer>
                      ) : rephrasing ? (
                        <TextShimmer>
                          Đang diễn đạt lại câu hỏi giữ nguyên trọng tâm luận điểm...
                        </TextShimmer>
                      ) : undefined
                    }
                    footerLeft={
                      <Button
                        variant={isListening ? "secondary" : "mint"}
                        size="md"
                        onClick={toggleListening}
                        className={cn(
                          isListening &&
                            "border-[#e6ccbf] bg-apricot text-apricot-ink hover:bg-[#f2dbc3]"
                        )}
                      >
                        {isListening ? (
                          <>
                            <span
                              aria-hidden="true"
                              className="vv-radar-dot h-2 w-2 rounded-full bg-[#b04b3b] text-[#b04b3b]"
                            />
                            <Square className="h-3.5 w-3.5" aria-hidden="true" />
                            Dừng nói
                          </>
                        ) : (
                          <>
                            <Mic className="h-4 w-4" aria-hidden="true" />
                            Bắt đầu nói (vi-VN)
                          </>
                        )}
                      </Button>
                    }
                    footerRight={
                      <Button
                        type="submit"
                        variant="primary"
                        size="md"
                        loading={submitting}
                        disabled={!answerText.trim() || submitting}
                      >
                        {submitting ? "Đang chấm điểm..." : "Gửi câu trả lời"}
                        {!submitting && (
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        )}
                      </Button>
                    }
                  />

                  <p className="mt-2.5 text-xs text-ink-muted">
                    Nhận dạng giọng nói do trình duyệt xử lý. Chỉ văn bản đã kiểm tra được gửi.
                  </p>

                  {voiceNotice && (
                    <Alert tone="warning" className="mt-3">
                      {voiceNotice}
                    </Alert>
                  )}

                  {error && (
                    <Alert tone="error" className="mt-3">
                      {error}
                    </Alert>
                  )}
                </form>
              </Card>
            )}

            {/* Collapsible Previous Turn Socratic Feedback */}
            {lastAnswered && (
              <details
                open={Boolean(lastAnswered.socratic_counterexample)}
                className="rounded-2xl border border-line bg-[#f7f5ee] px-5"
              >
                <summary className="flex min-h-[48px] cursor-pointer list-none flex-wrap items-center justify-between gap-2 py-2 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2">
                    <CornerDownRight
                      className="h-4 w-4 text-moss"
                      aria-hidden="true"
                    />
                    Phản hồi lượt trước (Câu {lastAnswered.turn_index})
                  </span>
                  <Badge tone="mint">
                    {formatScore(lastAnswered.turn_score)} / 10
                  </Badge>
                </summary>
                <div className="space-y-3 border-t border-line py-3.5 text-sm leading-relaxed text-ink-muted">
                  {lastAnswered.ai_feedback && <p>{lastAnswered.ai_feedback}</p>}
                  {lastAnswered.socratic_counterexample && (
                    <Alert tone="warning" title="Phản ví dụ Socratic gợi mở">
                      {lastAnswered.socratic_counterexample}
                    </Alert>
                  )}
                </div>
              </details>
            )}
          </div>

          {/* Right Support Stack: Citation + 4-Tile Progress + Camera Integrity */}
          <aside className="grid min-w-0 gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
            {currentTurn && (
              <Card padding="sm" className="min-w-0">
                <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                  <BookOpen
                    className="h-4 w-4 text-moss"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  Trích dẫn từ bài nộp
                </h2>
                <figure className="mt-3 rounded-xl border border-[#d6dfce] bg-[#f0f3eb] px-3.5 py-3">
                  <figcaption className="mb-1.5 font-mono text-xs font-semibold text-moss">
                    [Trang {currentTurn.citation_page}]
                  </figcaption>
                  <blockquote className="break-words text-sm leading-relaxed text-[#484b40]">
                    “
                    {currentTurn.citation_quote ||
                      "Đang tham chiếu nội dung bài nộp của bạn."}
                    ”
                  </blockquote>
                </figure>
              </Card>
            )}

            <Card padding="sm" className="min-w-0">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                <ListChecks
                  className="h-[18px] w-[18px] text-moss"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                Tiến độ vấn đáp
                <span className="ml-auto font-mono text-xs font-medium tabular-nums text-ink-muted">
                  {currentTurn?.turn_index ?? session.max_questions}/
                  {session.max_questions}
                </span>
              </h2>
              <ol
                className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4"
                aria-label="Tiến độ từng câu"
              >
                {Array.from({ length: session.max_questions }, (_, idx) => {
                  const turnNum = idx + 1;
                  const t = session.turns.find((x) => x.turn_index === turnNum);
                  const done = Boolean(t?.student_answer);
                  const active = currentTurn?.turn_index === turnNum;
                  return (
                    <li
                      key={turnNum}
                      aria-current={active ? "step" : undefined}
                      className={cn(
                        "flex min-h-[64px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl border px-1 text-center",
                        active
                          ? "border-[#c7d1bf] bg-[#e8eee2] text-moss"
                          : done
                          ? "border-transparent bg-[#f0f3eb] text-moss"
                          : "border-transparent bg-[#f2f0e9] text-ink-muted"
                      )}
                    >
                      <span className="text-xs font-semibold whitespace-nowrap">
                        Câu {turnNum}
                      </span>
                      {done &&
                      t?.turn_score !== null &&
                      t?.turn_score !== undefined ? (
                        <m.span
                          initial={{ scale: 0.75, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold tabular-nums"
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                          {formatScore(t.turn_score)}
                        </m.span>
                      ) : (
                        <span className="text-[11px] whitespace-nowrap">
                          {active ? "Đang hỏi" : "Chờ"}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </Card>

            <Card padding="sm" className="min-w-0 sm:col-span-2 lg:col-span-1">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                <ShieldCheck
                  className="h-4 w-4 text-moss"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                Tín hiệu liêm chính
              </h2>

              <div className="relative mt-3 grid min-h-[112px] place-items-center overflow-hidden rounded-[15px] border border-[#d8dfd1] bg-[#e9eee4]">
                {camActive ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full -scale-x-100 object-cover"
                  />
                ) : (
                  <div className="grid justify-items-center gap-1.5 p-3 text-moss">
                    <VideoOff className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                    <span className="text-xs font-medium">Camera chưa bật</span>
                  </div>
                )}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-xl border border-[#aebca7]/55"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <Badge
                  tone={
                    tabSwitches > 0 || session.anti_cheat_risk_score >= 40
                      ? "peach"
                      : "mint"
                  }
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      tabSwitches > 0 || session.anti_cheat_risk_score >= 40
                        ? "bg-[#976037]"
                        : "bg-moss"
                    )}
                    aria-hidden="true"
                  />
                  {tabSwitches > 0 || session.anti_cheat_risk_score >= 40
                    ? `Rủi ro: ${Math.round(session.anti_cheat_risk_score)}/100`
                    : "Rủi ro: Thấp"}
                </Badge>
                <span className="text-xs text-ink-muted">
                  Rời tab:{" "}
                  <strong className="font-mono tabular-nums text-ink">
                    {tabSwitches}
                  </strong>
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                Chỉ phản ánh lượt rời tab. Camera xem tại chỗ, không ghi hình.
              </p>

              <button
                type="button"
                onClick={() => (camActive ? stopCamera() : void startCamera())}
                className="mt-1 inline-flex min-h-[40px] items-center gap-2 rounded-lg text-xs font-semibold text-moss hover:underline cursor-pointer"
              >
                <Video className="h-4 w-4" aria-hidden="true" />
                {camActive ? "Tắt camera" : "Bật camera"}
              </button>
            </Card>
          </aside>
        </div>
      </div>

      <Modal
        open={exitOpen}
        onClose={() => setExitOpen(false)}
        title="Thoát phòng thi?"
        description="Tiến độ các câu đã nộp được giữ nguyên trên hệ thống. Bạn có thể bấm Tiếp tục phiên thi bất cứ lúc nào."
      >
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={() => setExitOpen(false)}>
            Ở lại phòng thi
          </Button>
          <Button variant="primary" onClick={confirmExit}>
            Thoát phòng thi
          </Button>
        </div>
      </Modal>
    </div>
  );
}
