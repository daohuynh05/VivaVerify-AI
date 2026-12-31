import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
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
      <section className="border-b border-slate-200 bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-brand">
              Vấn đáp Socratic Tiếng Việt · Xác thực Năng lực Thật
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-ink-primary sm:text-5xl">
              Xác thực năng lực thật qua vấn đáp Socratic từ chính bài nộp.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              VivaVerify AI đọc báo cáo PDF hoặc mã nguồn, đặt câu hỏi bẻ lái giả định
              bám sát từng số trang và phân tách rạch ròi ngộ nhận tư duy với sao chép AI.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/login?mode=register"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-hover transition-colors"
              >
                Bắt đầu dùng thử miễn phí
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-slate-300 bg-surface px-5 py-2.5 text-sm font-medium text-ink-primary hover:bg-subtle transition-colors"
              >
                Trải nghiệm tài khoản mẫu
              </Link>
            </div>

            <ProofLookupBar />
          </div>

          {/* Concrete Proof Card Artifact Preview (Clearly labeled sample) */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-canvas p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <span className="text-xs font-medium text-ink-muted">
                  Mẫu Chứng thư minh họa
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Làm chủ thật
                </span>
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs text-ink-muted">Học phần / Đề tài</p>
                  <p className="mt-0.5 text-sm font-semibold text-ink-primary">
                    Dự báo Rời bỏ Khách hàng (XGBoost + SMOTE)
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-2xl font-semibold tabular-nums text-verified">
                    8.6<span className="text-sm text-ink-muted">/10</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-slate-200 bg-surface p-3.5">
                <p className="font-mono text-xs font-medium text-brand">
                  [Trang 4 · Câu hỏi bẻ lái giả định]
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  “Bảng 2 ghi nhận Precision 0.87 và Recall 0.91 trên tỷ lệ rời bỏ 6.2%. Nếu tỷ lệ rời bỏ giảm xuống 1%, chỉ số nào suy giảm mạnh nhất và vì sao?”
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-slate-200 bg-surface p-3">
                  <p className="text-ink-muted">Trạng thái liêm chính</p>
                  <p className="mt-1 font-medium text-ink-primary">
                    Rủi ro thấp · 4 lượt trích dẫn
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-surface p-3">
                  <p className="text-ink-muted">Mã chứng thư</p>
                  <p className="mt-1 font-mono font-medium text-ink-primary">
                    VV-2027-DEMO
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Problem Contrast (AI Text Detector vs Socratic Verification) */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            Vì sao máy dò chữ AI không thể thay thế vấn đáp trực tiếp?
          </h2>
          <p className="mt-3 text-base text-ink-secondary">
            Sinh viên tự làm bài nhưng dùng AI sửa ngữ pháp thường bị báo nhầm gian lận,
            trong khi người chép trọn lời giải lại dễ dàng vượt qua bằng công cụ diễn đạt lại.
          </p>
        </div>

        <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200 bg-surface">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-subtle text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                <th className="px-5 py-3.5">Tiêu chí kiểm định</th>
                <th className="px-5 py-3.5">Công cụ dò văn bản AI truyền thống</th>
                <th className="px-5 py-3.5 text-brand">VivaVerify AI (Vấn đáp Socratic)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="px-5 py-4 font-medium text-ink-primary">Cơ sở kết luận</td>
                <td className="px-5 py-4 text-ink-secondary">Đoán xác suất câu chữ, dễ báo nhầm tiếng Việt học thuật.</td>
                <td className="px-5 py-4 text-ink-primary">Kiểm chứng lập luận nhân quả trực tiếp từ số liệu trong bài nộp.</td>
              </tr>
              <tr>
                <td className="px-5 py-4 font-medium text-ink-primary">Giá trị sư phạm</td>
                <td className="px-5 py-4 text-ink-secondary">Chỉ dán nhãn phần trăm nghi ngờ, không chỉ ra lỗ hổng kiến thức.</td>
                <td className="px-5 py-4 text-ink-primary">Phát hiện chính xác khái niệm ngộ nhận và cấp phản ví dụ gợi mở.</td>
              </tr>
              <tr>
                <td className="px-5 py-4 font-medium text-ink-primary">Bằng chứng cho Hội đồng & HR</td>
                <td className="px-5 py-4 text-ink-secondary">Điểm nghi ngờ mơ hồ, khó làm căn cứ chấm điểm công bằng.</td>
                <td className="px-5 py-4 text-ink-primary">Chứng thư công khai kèm trích dẫn trang, rubric và xác nhận giảng viên.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 3: How it works (4-step linear pipeline) */}
      <section id="cach-hoat-dong" className="border-y border-slate-200 bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            Quy trình khép kín trong 5 phút mỗi lượt vấn đáp
          </h2>

          <ol className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <li className="rounded-xl border border-slate-200 bg-canvas p-5">
              <FileSearch className="h-5 w-5 text-brand" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-ink-primary">
                Bóc tách trích dẫn thực
              </h3>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Đọc tệp PDF, Markdown hoặc mã nguồn, rút ra tối đa 6 luận điểm kèm số trang chính xác.
              </p>
            </li>
            <li className="rounded-xl border border-slate-200 bg-canvas p-5">
              <MessageSquareQuote className="h-5 w-5 text-brand" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-ink-primary">
                Hỏi bẻ lái giả định
              </h3>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Đảo ngược điều kiện biên hoặc số liệu thực nghiệm; cho phép xin diễn đạt lại 1 lần không trừ điểm.
              </p>
            </li>
            <li className="rounded-xl border border-slate-200 bg-canvas p-5">
              <BookOpen className="h-5 w-5 text-brand" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-ink-primary">
                Chẩn đoán 3 trạng thái
              </h3>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Tách biệt Hiểu thật, Ngộ nhận tư duy (kèm phản ví dụ Socratic) và Sao chép AI rỗng.
              </p>
            </li>
            <li className="rounded-xl border border-slate-200 bg-canvas p-5">
              <ShieldCheck className="h-5 w-5 text-verified" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-ink-primary">
                Duyệt Proof Card 1-Click
              </h3>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Giảng viên hoặc HR xem bản đồ ngộ nhận cả lớp, chốt điểm cuối và cấp Chứng thư công khai.
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* Section 4: Three Diagnostic Outcomes */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
          Phân loại rõ 3 trạng thái năng lực thay vì kết tội cảm tính
        </h2>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-6">
            <p className="font-mono text-xs font-semibold uppercase text-emerald-800">
              genuine_mastery
            </p>
            <h3 className="mt-2 text-lg font-semibold text-ink-primary">
              Làm chủ kiến thức thật
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Lập luận nhân quả nhất quán, giải thích được đánh đổi thiết kế khi số liệu hoặc tải hệ thống thay đổi đột ngột.
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-6">
            <p className="font-mono text-xs font-semibold uppercase text-amber-800">
              cognitive_misconception
            </p>
            <h3 className="mt-2 text-lg font-semibold text-ink-primary">
              Tự làm nhưng có ngộ nhận tư duy
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Nắm bối cảnh bài làm nhưng nhầm khái niệm biên. Hệ thống cấp phản ví dụ Socratic và tổng hợp vào Heatmap để giảng viên củng cố.
            </p>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-6">
            <p className="font-mono text-xs font-semibold uppercase text-rose-800">
              surface_ai_copy
            </p>
            <h3 className="mt-2 text-lg font-semibold text-ink-primary">
              Cảnh báo sao chép AI rỗng
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Trả lời chung chung tách rời số liệu bài nộp hoặc phát sinh rủi ro liêm chính cao — đề xuất giảng viên hậu kiểm trực tiếp.
            </p>
          </div>
        </div>
      </section>

      {/* Section 5: Universities & HR Tech */}
      <section id="cho-truong-va-hr" className="border-y border-slate-200 bg-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-canvas p-6 sm:p-8">
            <GraduationCap className="h-6 w-6 text-brand" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-bold text-ink-primary">
              Dành cho Đại học & Giảng viên
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li>• Tự đăng ký tạo tổ chức dùng thử với 20 lượt Verified Viva miễn phí.</li>
              <li>• Cách ly dữ liệu chặt theo từng trường và học phần (Multi-tenant).</li>
              <li>• Bản đồ Ngộ nhận Tập thể chỉ ra lỗ hổng kiến thức chung của cả lớp.</li>
              <li>• Hỗ trợ hỏi chéo thành viên trong đồ án nhóm (Cross-Viva).</li>
            </ul>
            <Link
              href="/login?mode=register&role=lecturer"
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-brand hover:underline"
            >
              Tạo tài khoản Giảng viên
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="rounded-xl border border-slate-200 bg-canvas p-6 sm:p-8">
            <Building2 className="h-6 w-6 text-brand" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-bold text-ink-primary">
              Dành cho Doanh nghiệp & Tuyển dụng kỹ thuật
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li>• Sàng lọc bài kiểm tra take-home trước khi đưa vào vòng phỏng vấn kỹ sư.</li>
              <li>• Kiểm tra nhanh ứng viên có thật sự viết và hiểu kiến trúc bài nộp không.</li>
              <li>• Lưu hồ sơ Chứng thư công khai dùng chung giữa HR và Hiring Manager.</li>
              <li>• Thanh toán linh hoạt theo gói VietQR minh bạch.</li>
            </ul>
            <Link
              href="/login?mode=register&role=hr_recruiter"
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-brand hover:underline"
            >
              Tạo tài khoản HR Tech
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 6: Privacy (ND 13) & Sovereign AI Adapter */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-surface p-6">
            <Lock className="h-5 w-5 text-verified" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-ink-primary">
              Tuân thủ bảo vệ dữ liệu cá nhân (NĐ 13/2023/NĐ-CP)
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Sinh viên ký đồng thuận rõ ràng trước khi vào phiên Verified. Dữ liệu bài nộp thô được
              lên lịch hủy tự động sau thời hạn lưu trữ, trong khi Chứng thư công khai chỉ hiển thị thông tin xác thực tối thiểu.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-surface p-6">
            <Sliders className="h-5 w-5 text-brand" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-ink-primary">
              Kiến trúc AI Adapter & Proctoring mở rộng
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Chuyển đổi linh hoạt giữa Gemini, OpenAI, VNPT AI hoặc chế độ Fallback nội bộ ngay trên
              bảng quản trị, kèm cổng Proctoring sẵn sàng nâng cấp nhận diện khuôn mặt.
            </p>
          </div>
        </div>
      </section>

      {/* Section 7: Pricing Summary CTA */}
      <section className="border-t border-slate-200 bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-xl font-bold text-ink-primary sm:text-2xl">
              Sẵn sàng kiểm chứng bằng câu hỏi từ chính bài nộp?
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Sinh viên nhận 5 lượt Mock + 2 lượt Verified miễn phí; Giảng viên & HR nhận 20 lượt Verified dùng thử.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/billing"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-ink-primary hover:bg-subtle"
            >
              Xem bảng giá chi tiết
            </Link>
            <Link
              href="/login?mode=register"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-brand px-5 py-2 text-sm font-medium text-white hover:bg-brand-hover"
            >
              Tạo tài khoản ngay
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-canvas">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-4 py-8 text-xs text-ink-muted sm:flex-row sm:items-center sm:px-6">
          <p>© 2027 VivaVerify AI — Nền tảng Vấn đáp Socratic Tiếng Việt & Xác thực Năng lực Thật.</p>
          <p>Mẫu Chứng thư ở phần đầu trang là dữ liệu minh họa giao diện.</p>
        </div>
      </footer>
    </div>
  );
}
