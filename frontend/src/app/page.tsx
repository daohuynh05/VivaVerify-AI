import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  FileSearch,
  GraduationCap,
  Lock,
  MessageSquareQuote,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { ProofLookupBar } from "@/components/landing/ProofLookupBar";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink-primary">
      <PublicHeader />

      {/* Section 1: Asymmetric Editorial Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/90 bg-surface">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-24">
          <div className="lg:col-span-7">
            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-ink-primary sm:text-[52px]">
              Xác thực năng lực thật qua vấn đáp Socratic từ chính bài nộp.
            </h1>
            <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-ink-secondary sm:text-[17px]">
              VivaVerify AI đọc báo cáo PDF hoặc mã nguồn, đặt câu hỏi bẻ lái giả định
              bám sát từng số trang và phân tách rạch ròi ngộ nhận tư duy với sao chép AI.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/login?mode=register"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white shadow-[0_1px_2px_rgba(11,25,44,0.16),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all duration-150 hover:bg-brand-hover active:scale-[0.99]"
              >
                Bắt đầu dùng thử miễn phí
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-slate-300 bg-surface px-5 py-2.5 text-sm font-medium text-ink-primary shadow-card transition-colors hover:border-slate-400 hover:bg-subtle"
              >
                Trải nghiệm tài khoản mẫu
              </Link>
            </div>

            <ProofLookupBar />
          </div>

          {/* Archival Proof Certificate Folio (Single surface, hairline ledger, zero nested cards) */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-surface shadow-elevated">
              <div className="flex items-center justify-between gap-3 bg-navy px-6 py-4 text-white">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span className="font-mono text-xs tracking-wide text-slate-200">
                    VV-2027-DEMO
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Mẫu minh họa
                </span>
              </div>

              <div className="divide-y divide-slate-200/80">
                <div className="flex items-baseline justify-between gap-4 px-6 py-5">
                  <div>
                    <p className="text-xs text-ink-muted">Đề tài xác thực</p>
                    <p className="mt-1 font-display text-lg font-semibold leading-snug text-ink-primary">
                      Dự báo Rời bỏ Khách hàng (XGBoost + SMOTE)
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-3xl font-semibold tabular-nums tracking-tight text-verified">
                      8.6
                    </p>
                    <p className="font-mono text-[11px] text-ink-muted">trên 10.0</p>
                  </div>
                </div>

                <div className="bg-canvas/70 px-6 py-4">
                  <p className="font-mono text-xs font-medium text-brand">
                    Trích dẫn [Trang 4] · Bẻ lái giả định
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    “Bảng 2 ghi nhận Precision 0.87 và Recall 0.91 trên tỷ lệ rời bỏ 6.2%. Nếu tỷ lệ rời bỏ giảm xuống 1%, chỉ số nào suy giảm mạnh nhất và vì sao?”
                  </p>
                </div>

                <div className="grid grid-cols-2 divide-x divide-slate-200/80 text-xs">
                  <div className="px-6 py-3.5">
                    <p className="text-ink-muted">Kết luận chẩn đoán</p>
                    <p className="mt-1 font-semibold text-verified">
                      Làm chủ kiến thức thật
                    </p>
                  </div>
                  <div className="px-6 py-3.5">
                    <p className="text-ink-muted">Liêm chính phiên thi</p>
                    <p className="mt-1 font-medium text-ink-primary">
                      Rủi ro thấp · 4 lượt hỏi
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Problem Contrast (AI Text Detector vs Socratic Verification) */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink-primary sm:text-[34px] sm:leading-tight">
            Vì sao máy dò chữ AI không thể thay thế vấn đáp trực tiếp?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            Sinh viên tự làm bài nhưng dùng AI sửa ngữ pháp thường bị báo nhầm gian lận,
            trong khi người chép trọn lời giải lại dễ dàng vượt qua bằng công cụ diễn đạt lại.
          </p>
        </div>

        <div className="mt-9 overflow-x-auto rounded-2xl border border-slate-200/90 bg-surface shadow-card">
          <table className="w-full min-w-[620px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-navy text-xs font-semibold tracking-wide text-slate-200">
                <th className="px-6 py-4">Tiêu chí kiểm định</th>
                <th className="px-6 py-4 text-slate-300">Công cụ dò văn bản AI truyền thống</th>
                <th className="px-6 py-4 text-blue-200">VivaVerify AI (Vấn đáp Socratic)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              <tr className="transition-colors hover:bg-canvas/60">
                <td className="px-6 py-4 font-semibold text-ink-primary">Cơ sở kết luận</td>
                <td className="px-6 py-4 text-ink-secondary">
                  Đoán xác suất câu chữ, dễ báo nhầm tiếng Việt học thuật.
                </td>
                <td className="px-6 py-4 font-medium text-ink-primary">
                  Kiểm chứng lập luận nhân quả trực tiếp từ số liệu trong bài nộp.
                </td>
              </tr>
              <tr className="transition-colors hover:bg-canvas/60">
                <td className="px-6 py-4 font-semibold text-ink-primary">Giá trị sư phạm</td>
                <td className="px-6 py-4 text-ink-secondary">
                  Chỉ dán nhãn phần trăm nghi ngờ, không chỉ ra lỗ hổng kiến thức.
                </td>
                <td className="px-6 py-4 font-medium text-ink-primary">
                  Phát hiện chính xác khái niệm ngộ nhận và cấp phản ví dụ gợi mở.
                </td>
              </tr>
              <tr className="transition-colors hover:bg-canvas/60">
                <td className="px-6 py-4 font-semibold text-ink-primary">
                  Bằng chứng cho Hội đồng &amp; HR
                </td>
                <td className="px-6 py-4 text-ink-secondary">
                  Điểm nghi ngờ mơ hồ, khó làm căn cứ chấm điểm công bằng.
                </td>
                <td className="px-6 py-4 font-medium text-ink-primary">
                  Chứng thư công khai kèm trích dẫn trang, rubric và xác nhận giảng viên.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 3: How it works (Single Hairline Editorial Pipeline Strip — no repeated floating boxes) */}
      <section id="cach-hoat-dong" className="border-y border-slate-200/90 bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink-primary sm:text-[34px] sm:leading-tight">
              Quy trình khép kín trong 5 phút mỗi lượt vấn đáp
            </h2>
            <p className="max-w-sm text-sm text-ink-secondary">
              Mỗi câu hỏi bám đúng số liệu trích xuất từ bài nộp, giảm tối đa độ lệch khi đánh giá.
            </p>
          </div>

          <ol className="mt-10 grid divide-y divide-slate-200/80 border-y border-slate-200/80 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            <li className="py-6 lg:px-6 lg:first:pl-0 lg:last:pr-0">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-brand">Bước 1</span>
                <FileSearch className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-ink-primary">
                Bóc tách trích dẫn thực
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Đọc tệp PDF, Markdown hoặc mã nguồn, rút ra tối đa 6 luận điểm kèm số trang chính xác.
              </p>
            </li>
            <li className="py-6 lg:px-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-brand">Bước 2</span>
                <MessageSquareQuote className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-ink-primary">
                Hỏi bẻ lái giả định
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Đảo ngược điều kiện biên hoặc số liệu thực nghiệm; cho phép xin diễn đạt lại 1 lần không trừ điểm.
              </p>
            </li>
            <li className="py-6 lg:px-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-brand">Bước 3</span>
                <BookOpen className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-ink-primary">
                Chẩn đoán 3 trạng thái
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Tách biệt Hiểu thật, Ngộ nhận tư duy (kèm phản ví dụ Socratic) và Sao chép AI rỗng.
              </p>
            </li>
            <li className="py-6 lg:px-6 lg:last:pr-0">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-verified">Bước 4</span>
                <ShieldCheck className="h-4 w-4 text-verified" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-ink-primary">
                Duyệt Proof Card 1-Click
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Giảng viên hoặc HR xem bản đồ ngộ nhận cả lớp, chốt điểm cuối và cấp Chứng thư công khai.
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* Section 4: Three Diagnostic Outcomes (Unified Clinical Ledger — zero raw enum kickers) */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink-primary sm:text-[34px] sm:leading-tight">
            Phân loại rõ 3 trạng thái năng lực thay vì kết tội cảm tính
          </h2>
          <p className="mt-3 text-base text-ink-secondary">
            Mỗi phiên vấn đáp trả về chẩn đoán sư phạm rõ ràng cùng bằng chứng hội thoại từng lượt.
          </p>
        </div>

        <div className="mt-9 grid divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200/90 bg-surface shadow-card lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          <div className="flex flex-col justify-between p-6 sm:p-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <span className="h-1.5 w-1.5 rounded-full bg-verified" aria-hidden="true" />
                Làm chủ thật
              </span>
              <h3 className="mt-4 text-lg font-semibold text-ink-primary">
                Hiểu sâu bản chất và điều kiện biên
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Lập luận nhân quả nhất quán, giải thích được đánh đổi thiết kế khi số liệu hoặc tải hệ thống thay đổi đột ngột.
              </p>
            </div>
            <p className="mt-5 border-t border-slate-200/80 pt-4 text-xs text-ink-muted">
              Kết quả: Đề xuất cấp Chứng thư Năng lực công khai.
            </p>
          </div>

          <div className="flex flex-col justify-between bg-amber-50/25 p-6 sm:p-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                <span className="h-1.5 w-1.5 rounded-full bg-warning" aria-hidden="true" />
                Ngộ nhận tư duy
              </span>
              <h3 className="mt-4 text-lg font-semibold text-ink-primary">
                Tự làm nhưng còn lỗ hổng khái niệm
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Nắm bối cảnh bài làm nhưng nhầm nguyên lý biên. Hệ thống cấp phản ví dụ Socratic và gom vào Bản đồ Ngộ nhận cho giảng viên.
              </p>
            </div>
            <p className="mt-5 border-t border-slate-200/80 pt-4 text-xs text-ink-muted">
              Kết quả: Trả phản ví dụ gợi mở, không quy kết gian lận.
            </p>
          </div>

          <div className="flex flex-col justify-between bg-rose-50/25 p-6 sm:p-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800">
                <span className="h-1.5 w-1.5 rounded-full bg-danger" aria-hidden="true" />
                Cảnh báo sao chép AI
              </span>
              <h3 className="mt-4 text-lg font-semibold text-ink-primary">
                Trả lời rỗng, tách rời bài nộp
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Không giải thích được số liệu mình nộp hoặc phát sinh cờ liêm chính cao trong lúc vấn đáp.
              </p>
            </div>
            <p className="mt-5 border-t border-slate-200/80 pt-4 text-xs text-ink-muted">
              Kết quả: Gắn cờ ưu tiên để giảng viên hoặc HR hậu kiểm trực tiếp.
            </p>
          </div>
        </div>
      </section>

      {/* Section 5: Scroll Peak — Asymmetric High-Contrast Universities & HR Split */}
      <section id="cho-truong-va-hr" className="border-y border-slate-200/90 bg-surface">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="flex flex-col justify-between rounded-2xl bg-navy p-7 text-white shadow-elevated sm:p-9 lg:col-span-7">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-blue-300 ring-1 ring-inset ring-white/15">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Dành cho Đại học &amp; Giảng viên
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
                Triển khai nhanh cho môn đồ án, tiểu luận và bảo vệ thực tập với dữ liệu cách ly chặt theo từng trường.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>Tự đăng ký tạo tổ chức dùng thử với 20 lượt Verified Viva miễn phí.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>Cách ly dữ liệu chặt theo từng trường và học phần (Multi-tenant).</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>Bản đồ Ngộ nhận Tập thể chỉ ra lỗ hổng kiến thức chung của cả lớp.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>Hỗ trợ hỏi chéo thành viên trong đồ án nhóm (Cross-Viva).</span>
                </li>
              </ul>
            </div>
            <div className="mt-8">
              <Link
                href="/login?mode=register&role=lecturer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-ink-primary transition-colors hover:bg-slate-100"
              >
                Tạo tài khoản Giảng viên
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-canvas p-7 shadow-card sm:p-9 lg:col-span-5">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-surface text-brand shadow-sm">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight text-ink-primary sm:text-3xl">
                Dành cho Doanh nghiệp &amp; HR Tech
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Kiểm chứng bài take-home trước khi đưa ứng viên vào vòng phỏng vấn kỹ sư.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-ink-secondary">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  <span>Kiểm tra ứng viên có thật sự hiểu kiến trúc và mã nguồn đã nộp.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  <span>Hồ sơ Chứng thư công khai dùng chung giữa HR và Hiring Manager.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  <span>Tặng sẵn 20 lượt dùng thử và nâng gói linh hoạt qua VietQR.</span>
                </li>
              </ul>
            </div>
            <div className="mt-8">
              <Link
                href="/login?mode=register&role=hr_recruiter"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-surface px-4 py-2 text-sm font-semibold text-ink-primary shadow-sm transition-colors hover:border-slate-400 hover:bg-subtle"
              >
                Tạo tài khoản HR Tech
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Privacy (ND 13) & Sovereign AI Adapter (Clean Architectural Band) */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid divide-y divide-slate-200/80 border-b border-slate-200/80 pb-12 md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="pb-6 md:pb-0 md:pr-8">
            <div className="flex items-center gap-2.5">
              <Lock className="h-4 w-4 text-verified" aria-hidden="true" />
              <h3 className="text-base font-semibold text-ink-primary">
                Tuân thủ bảo vệ dữ liệu cá nhân (NĐ 13/2023/NĐ-CP)
              </h3>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
              Sinh viên ký đồng thuận rõ ràng trước khi vào phiên Verified. Dữ liệu bài nộp thô được
              lên lịch hủy tự động sau thời hạn lưu trữ, trong khi Chứng thư công khai chỉ hiển thị thông tin xác thực tối thiểu.
            </p>
          </div>
          <div className="pt-6 md:pl-8 md:pt-0">
            <div className="flex items-center gap-2.5">
              <Sliders className="h-4 w-4 text-brand" aria-hidden="true" />
              <h3 className="text-base font-semibold text-ink-primary">
                Kiến trúc AI Adapter &amp; Proctoring mở rộng
              </h3>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
              Chuyển đổi linh hoạt giữa Gemini, OpenAI, VNPT AI hoặc chế độ Fallback nội bộ ngay trên
              bảng quản trị, kèm cổng Proctoring sẵn sàng nâng cấp nhận diện khuôn mặt.
            </p>
          </div>
        </div>

        {/* Section 7: Pricing Summary CTA */}
        <div className="flex flex-col items-start justify-between gap-6 pt-12 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink-primary sm:text-[28px]">
              Sẵn sàng kiểm chứng bằng câu hỏi từ chính bài nộp?
            </h2>
            <p className="mt-1.5 text-sm text-ink-secondary">
              Sinh viên nhận 5 lượt Mock + 2 lượt Verified miễn phí; Giảng viên &amp; HR nhận 20 lượt Verified dùng thử.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/billing"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-ink-primary shadow-card transition-colors hover:bg-subtle"
            >
              Xem bảng giá chi tiết
            </Link>
            <Link
              href="/login?mode=register"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand px-5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-hover"
            >
              Tạo tài khoản ngay
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/90 bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-4 py-7 text-xs text-ink-muted sm:flex-row sm:items-center sm:px-6">
          <p>© 2027 VivaVerify AI — Nền tảng Vấn đáp Socratic Tiếng Việt &amp; Xác thực Năng lực Thật.</p>
          <p>Mẫu Chứng thư ở phần đầu trang là dữ liệu minh họa giao diện.</p>
        </div>
      </footer>
    </div>
  );
}
