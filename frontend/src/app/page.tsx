import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BadgeCheck,
  BookOpen,
  BriefcaseBusiness,
  Check,
  FileText,
  Flag,
  GraduationCap,
  Lightbulb,
  LockKeyhole,
  Play,
  Plug,
  ShieldCheck,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { InteractiveProductPreview } from "@/components/landing/InteractiveProductPreview";
import { ProofLookupBar } from "@/components/landing/ProofLookupBar";
import {
  AmbientMarquee,
  OrganicUnderline,
  RevealInView,
  SpotlightCard,
} from "@/components/motion";
import { Badge, BrandMark, Button } from "@/components/ui";

const MARQUEE_ITEMS = [
  { label: "Bẻ lái giả định theo số trang", tag: "[Trang 4]", tone: "peach" as const },
  { label: "Chống rò rỉ dữ liệu SMOTE / Leakage", tag: "ML", tone: "mint" as const },
  { label: "Hỏi chéo đồ án nhóm Cross-Viva", tag: "Team", tone: "sky" as const },
  { label: "Bản đồ Ngộ nhận Tập thể", tag: "Heatmap", tone: "peach" as const },
  { label: "Chứng thư công khai Proof Card", tag: "VV-2026", tone: "mint" as const },
  { label: "Duyệt 1-Click trong 45 giây", tag: "45s", tone: "sky" as const },
  { label: "Bảo vệ dữ liệu NĐ 13/2023/NĐ-CP", tag: "30 ngày", tone: "neutral" as const },
  { label: "Đa nhà cung cấp AI Adapter", tag: "Gemini · VNPT", tone: "mint" as const },
];

const STEPS = [
  {
    icon: FileText,
    tint: "bg-skywash text-skywash-ink",
    spot: "sky" as const,
    title: "Nộp PDF",
    description:
      "Bóc tách luận điểm từ báo cáo PDF, Markdown hoặc mã nguồn. Số trang đi cùng câu hỏi để dễ đối chiếu.",
  },
  {
    icon: AudioLines,
    tint: "bg-mint text-moss",
    spot: "mint" as const,
    title: "Hỏi bẻ lái giả định",
    description:
      "Nếu điều kiện hoặc số liệu thay đổi, bạn giữ hay đổi cách làm? Bảo vệ bằng chính lập luận của mình.",
  },
  {
    icon: Lightbulb,
    tint: "bg-apricot text-apricot-ink",
    spot: "apricot" as const,
    title: "Chẩn đoán 3 trạng thái",
    description:
      "Phân tách rõ phần đã làm chủ, điểm còn ngộ nhận (kèm phản ví dụ Socratic) và dấu hiệu cần xem lại.",
  },
  {
    icon: BadgeCheck,
    tint: "bg-rosewash text-rosewash-ink",
    spot: "rose" as const,
    title: "Duyệt Proof Card",
    description:
      "Giảng viên hoặc HR chốt điểm và duyệt bằng một nút. Chứng thư công khai đi kèm mã tra cứu.",
  },
];

const DIAGNOSES = [
  {
    icon: Check,
    tone: "mint" as const,
    spot: "mint" as const,
    tint: "bg-mint text-moss",
    label: "Làm chủ thật",
    description:
      "Giải thích được vì sao chọn cách làm và biết khi nào cần thay đổi khi điều kiện biên dịch chuyển.",
    example:
      "“Em chỉ dùng SMOTE trên tập huấn luyện để tránh rò rỉ dữ liệu sang tập kiểm thử.”",
  },
  {
    icon: Lightbulb,
    tone: "peach" as const,
    spot: "apricot" as const,
    tint: "bg-apricot text-apricot-ink",
    label: "Ngộ nhận tư duy",
    description:
      "Tự làm bài nhưng áp dụng nhầm nguyên lý biên. Hệ thống cấp phản ví dụ và tổng hợp vào Heatmap.",
    example:
      "Ví dụ: nhầm đánh đổi giữa Precision và Recall khi tỷ lệ lớp dương giảm xuống 1%.",
  },
  {
    icon: Flag,
    tone: "rose" as const,
    spot: "rose" as const,
    tint: "bg-rosewash text-rosewash-ink",
    label: "Cảnh báo sao chép AI",
    description:
      "Câu trả lời chung chung tách rời số liệu bài nộp hoặc có cờ rủi ro cao cần đối chiếu trực tiếp.",
    example:
      "Đây là tín hiệu ưu tiên để giảng viên hậu kiểm, không quy kết cảm tính.",
  },
];

const COMPARISONS = [
  [
    "Căn cứ đánh giá",
    "Đoán xác suất câu chữ trong văn bản, dễ báo nhầm tiếng Việt học thuật.",
    "Câu trả lời mở, gắn trực tiếp với trích đoạn và số trang trong bài nộp.",
  ],
  [
    "Câu hỏi chính",
    "Văn bản này giống nội dung do AI viết đến bao nhiêu phần trăm?",
    "Người nộp có giải thích được lựa chọn khi giả định thực nghiệm thay đổi?",
  ],
  [
    "Kết quả sử dụng",
    "Con số nghi ngờ mơ hồ, không chỉ ra lỗ hổng kiến thức cụ thể.",
    "Lập luận từng lượt, bản đồ ngộ nhận và Chứng thư công khai có xác nhận.",
  ],
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="mx-auto max-w-[1352px] px-4 pt-3 sm:px-7 sm:pt-5 lg:px-10">
        <PublicHeader floating />

        <main>
          {/* Section 1: Asymmetric Hero + Proof Lookup + Dotted Product Preview */}
          <section className="grid items-center gap-x-8 gap-y-6 pt-8 pb-4 sm:pt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:pt-12 xl:gap-x-12">
            <div className="min-w-0">
              <Badge tone="mint">
                <span className="vv-radar-dot h-1.5 w-1.5 rounded-full bg-[#55754e] text-[#55754e]" />
                VẤN ĐÁP SOCRATIC · TIẾNG VIỆT
              </Badge>
              <h1 className="mt-4 max-w-[710px] text-[clamp(2.05rem,4.5vw,4.1rem)] font-bold leading-[1.12] tracking-[-0.06em] text-ink">
                Xác thực năng lực thật qua vấn đáp Socratic từ{" "}
                <OrganicUnderline>chính bài nộp.</OrganicUnderline>
              </h1>
              <p className="mt-4 max-w-[540px] text-base leading-relaxed text-ink-muted">
                Câu hỏi bám sát trích đoạn và số trang. Sinh viên giải thích cách mình làm;
                giảng viên và nhà tuyển dụng có minh chứng rõ ràng để đánh giá.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Button variant="primary" size="lg" asChild className="vv-sheen group">
                  <Link href="/login?mode=register">
                    Bắt đầu dùng thử miễn phí
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </Button>
                <Button variant="secondary" size="lg" asChild className="group">
                  <Link href="/login">
                    <Play
                      className="h-4 w-4 transition-transform duration-200 group-hover:scale-110"
                      aria-hidden="true"
                    />
                    Trải nghiệm tài khoản mẫu
                  </Link>
                </Button>
              </div>
              <p className="mt-3 flex items-center gap-2 text-sm text-ink-muted">
                <Check className="h-4 w-4 shrink-0 text-moss" aria-hidden="true" />
                Sinh viên nhận 5 lượt Mock + 2 lượt Verified; Giảng viên &amp; HR nhận 20 lượt dùng thử.
              </p>
            </div>

            <div className="row-start-3 min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <InteractiveProductPreview />
            </div>

            <div className="row-start-2 mt-1 min-w-0">
              <ProofLookupBar />
            </div>
          </section>

          {/* Ambient Living Marquee Strip */}
          <AmbientMarquee items={MARQUEE_ITEMS} className="mt-7 sm:mt-9" />

          {/* Section 2: Comparison Table */}
          <RevealInView>
            <section
              aria-labelledby="comparison-title"
              className="mt-8 overflow-hidden rounded-[24px] border border-line bg-paper sm:mt-11"
            >
            <div className="px-4 pt-5 pb-4 sm:px-7 sm:pt-7">
              <p className="text-xs font-bold tracking-[0.08em] text-moss uppercase">
                Điểm khác biệt
              </p>
              <h2
                id="comparison-title"
                className="mt-1.5 text-[clamp(1.6rem,3vw,2.45rem)] font-bold leading-tight tracking-[-0.05em] text-ink"
              >
                Đánh giá cách người nộp lập luận
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] table-fixed border-collapse text-left text-sm">
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="w-[24%] bg-[#f2f0e8] px-4 py-3.5 align-top font-semibold text-ink sm:px-7"
                    >
                      Tiêu chí
                    </th>
                    <th
                      scope="col"
                      className="bg-[#f2f0e8] px-4 py-3.5 align-top font-semibold text-ink sm:px-5"
                    >
                      Máy dò văn bản AI truyền thống
                    </th>
                    <th
                      scope="col"
                      className="bg-mint px-4 py-3.5 align-top font-semibold text-moss sm:px-5"
                    >
                      VivaVerify AI
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {COMPARISONS.map(([name, conventional, viva]) => (
                    <tr key={name}>
                      <th
                        scope="row"
                        className="px-4 py-3.5 align-top font-semibold text-ink sm:px-7 sm:py-4"
                      >
                        {name}
                      </th>
                      <td className="px-4 py-3.5 align-top text-ink-muted sm:px-5 sm:py-4">
                        {conventional}
                      </td>
                      <td className="bg-[#f2f5ee] px-4 py-3.5 align-top font-medium text-moss sm:px-5 sm:py-4">
                        {viva}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </section>
          </RevealInView>

          {/* Section 3: 4-Step Pipeline */}
          <section id="cach-hoat-dong" className="mt-12 scroll-mt-6 sm:mt-16">
            <RevealInView>
              <p className="text-xs font-bold tracking-[0.08em] text-moss uppercase">
                Cách hoạt động
              </p>
              <h2 className="mt-1.5 text-[clamp(1.6rem,3vw,2.45rem)] font-bold leading-tight tracking-[-0.05em] text-ink">
                Từ bài nộp đến chứng thư qua 4 bước
              </h2>
            </RevealInView>

            <div className="relative mt-5">
              {/* Desktop animated flow line running 01 -> 04 */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-10 right-12 left-12 z-0 hidden h-[2px] overflow-hidden border-t border-dashed border-[#cfd5c6] lg:block"
              >
                <span className="vv-flow-dot block h-[3px] w-16 -translate-y-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#55754e] to-transparent" />
              </div>

              <ol className="relative z-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {STEPS.map(({ icon: Icon, tint, spot, title, description }, index) => (
                  <li key={title} className="min-w-0">
                    <RevealInView delay={index * 0.055} className="h-full">
                      <SpotlightCard
                        tone={spot}
                        className="h-full rounded-[24px] border border-line bg-paper p-5"
                      >
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span
                            className={`grid h-10 w-10 place-items-center rounded-xl transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110 ${tint}`}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="font-mono text-sm text-ink-muted transition-colors group-hover:text-moss">
                            0{index + 1}
                          </span>
                        </div>
                        <h3 className="text-base font-bold tracking-tight text-ink">
                          {title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                          {description}
                        </p>
                      </SpotlightCard>
                    </RevealInView>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Section 4: Three Diagnostic Outcomes */}
          <section className="mt-12 sm:mt-16" aria-labelledby="diagnosis">
            <RevealInView>
              <p className="text-xs font-bold tracking-[0.08em] text-moss uppercase">
                Đọc kết quả
              </p>
              <h2
                id="diagnosis"
                className="mt-1.5 text-[clamp(1.6rem,3vw,2.45rem)] font-bold leading-tight tracking-[-0.05em] text-ink"
              >
                Ba nhãn chẩn đoán, ba cách phản hồi
              </h2>
            </RevealInView>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {DIAGNOSES.map(
                (
                  { icon: Icon, tone, spot, tint, label, description, example },
                  index
                ) => (
                  <RevealInView key={label} delay={index * 0.06} className="h-full">
                    <SpotlightCard
                      tone={spot}
                      className="h-full rounded-[24px] border border-line bg-paper p-5"
                    >
                      <article className="flex h-full flex-col justify-between">
                        <div>
                          <h3>
                            <Badge tone={tone}>
                              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                              {label}
                            </Badge>
                          </h3>
                          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                            {description}
                          </p>
                        </div>
                        <p
                          className={`mt-4 rounded-xl px-3.5 py-2.5 text-sm leading-relaxed transition-transform duration-200 group-hover:translate-x-0.5 ${tint}`}
                        >
                          {example}
                        </p>
                      </article>
                    </SpotlightCard>
                  </RevealInView>
                )
              )}
            </div>
          </section>

          {/* Section 5: Universities & HR Tech */}
          <RevealInView>
            <section
              id="cho-truong-va-hr"
              className="mt-12 grid gap-3 sm:mt-16 md:grid-cols-2"
              aria-label="Giải pháp theo nhu cầu"
            >
              <SpotlightCard
                tone="mint"
                className="rounded-[24px] border border-line bg-paper p-6 sm:p-7"
              >
                <article className="flex min-w-0 flex-col items-start">
                  <span className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-mint text-moss transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="text-[22px] font-bold tracking-tight text-ink">
                    Đại học &amp; Giảng viên
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    Xem lớp đang vướng khái niệm nào qua Bản đồ Ngộ nhận, đối chiếu từng lượt trả lời với bài nộp và duyệt chứng thư 1-click ngay tại bảng.
                  </p>
                  <p className="mt-3 rounded-xl bg-mint px-3.5 py-2 text-sm font-medium text-moss">
                    <strong>20 lượt Verified dùng thử</strong> · tự động khởi tạo tổ chức độc lập và cách ly dữ liệu theo trường.
                  </p>
                  <Button variant="secondary" asChild className="mt-5">
                    <Link href="/login?mode=register&role=lecturer">
                      Tạo tài khoản giảng viên
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </article>
              </SpotlightCard>

              <SpotlightCard
                tone="sky"
                className="rounded-[24px] border border-line bg-paper p-6 sm:p-7"
              >
                <article className="flex min-w-0 flex-col items-start">
                  <span className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-skywash text-skywash-ink transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                    <BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="text-[22px] font-bold tracking-tight text-ink">
                    Doanh nghiệp &amp; tuyển dụng kỹ thuật
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    Sàng lọc bài take-home trước khi vào vòng phỏng vấn kỹ sư. Đối chiếu cách ứng viên lập luận kiến trúc thay vì chỉ xem mã nguồn nộp.
                  </p>
                  <p className="mt-3 rounded-xl bg-skywash px-3.5 py-2 text-sm font-medium text-skywash-ink">
                    <strong>20 lượt Verified dùng thử</strong> · chia sẻ Chứng thư công khai liền mạch giữa HR và Hiring Manager.
                  </p>
                  <Button variant="secondary" asChild className="mt-5">
                    <Link href="/login?mode=register&role=hr_recruiter">
                      Tạo tài khoản tuyển dụng
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </article>
              </SpotlightCard>
            </section>
          </RevealInView>

          {/* Section 6: ND 13 & AI Adapter */}
          <RevealInView>
            <section
              id="bao-ve-du-lieu"
              className="mt-8 grid scroll-mt-6 gap-5 rounded-[24px] border border-line bg-paper/60 px-5 py-5 sm:px-7 md:grid-cols-2"
              aria-label="Bảo vệ dữ liệu và kiến trúc"
            >
            <div className="flex gap-3">
              <LockKeyhole
                className="mt-0.5 h-5 w-5 shrink-0 text-moss"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-base font-bold text-ink">
                  Bảo vệ dữ liệu cá nhân (NĐ 13/2023/NĐ-CP)
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                  Bài nộp chỉ dành cho người có quyền trong tổ chức. Văn bản thô được lên lịch hủy tự động sau 30 ngày, còn Chứng thư công khai chỉ hiển thị kết quả xác thực tối thiểu.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Plug
                className="mt-0.5 h-5 w-5 shrink-0 text-moss"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-base font-bold text-ink">
                  Kiến trúc AI Adapter &amp; Proctoring mở rộng
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                  Chuyển đổi linh hoạt giữa Gemini, OpenAI, VNPT AI hoặc chế độ Fallback nội bộ ngay trên bảng quản trị, sẵn sàng nâng cấp nhận diện khuôn mặt ở V2.
                </p>
              </div>
            </div>
            </section>
          </RevealInView>

          {/* Section 7: Charcoal Closing CTA Banner */}
          <RevealInView>
            <SpotlightCard
              tone="dark"
              lift={false}
              className="mt-9 rounded-[28px] bg-ink p-6 text-paper sm:mt-11 sm:p-8"
            >
              <section className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-[clamp(1.6rem,3vw,2.35rem)] font-bold leading-tight tracking-[-0.05em]">
                    Thử một lượt vấn đáp
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#e1e5dc]">
                    Chọn gói theo nhu cầu hoặc đăng nhập để bắt đầu kiểm chứng từ chính bài nộp.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <Button variant="secondary" asChild className="vv-sheen">
                    <Link href="/billing">
                      Xem bảng giá
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    variant="primary"
                    asChild
                    className="border border-[#78827c] hover:bg-white/10"
                  >
                    <Link href="/login">
                      Đăng nhập
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </section>
            </SpotlightCard>
          </RevealInView>
        </main>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line py-5 text-sm text-ink-muted">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-bold tracking-[-0.04em] text-ink"
          >
            <BrandMark tone="dark" className="h-8 w-8 rounded-[10px]" />
            <span>
              VivaVerify{" "}
              <span className="text-xs font-semibold text-moss">AI</span>
            </span>
          </Link>
          <nav
            aria-label="Liên kết cuối trang"
            className="flex flex-wrap gap-x-5"
          >
            <Link
              className="inline-flex min-h-[40px] items-center gap-1.5 hover:text-ink hover:underline"
              href="#tra-cuu"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Tra cứu chứng thư
            </Link>
            <Link
              className="inline-flex min-h-[40px] items-center gap-1.5 hover:text-ink hover:underline"
              href="#bao-ve-du-lieu"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Bảo vệ dữ liệu
            </Link>
          </nav>
        </footer>
      </div>
    </div>
  );
}
