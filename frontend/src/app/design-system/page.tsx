"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BadgeCheck,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Alert,
  Badge,
  BrandMark,
  Button,
  Card,
  EmptyState,
  Modal,
  RadioCardItem,
  RadioGroup,
  RadixTabs,
  RadixTabsContent,
  RadixTabsList,
  RadixTabsTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  StatCard,
} from "@/components/ui";

const SWATCHES = [
  { name: "Canvas (Oatmeal)", token: "--bg-canvas", hex: "#EDEBE4", darkText: true },
  { name: "Paper (Alabaster)", token: "--bg-paper", hex: "#FBFBF9", darkText: true },
  { name: "Rail Surface", token: "--bg-rail", hex: "#F5F3EC", darkText: true },
  { name: "Line Hairline", token: "--border-line", hex: "#E3E0D6", darkText: true },
  { name: "Ink (Charcoal)", token: "--ink-primary", hex: "#1E2329", darkText: false },
  { name: "Muted (Olive)", token: "--ink-muted", hex: "#5B5C51", darkText: false },
  { name: "Moss Accent", token: "--moss", hex: "#3B5239", darkText: false },
  { name: "Mint Wash", token: "--mint", hex: "#E3ECDD", darkText: true },
  { name: "Apricot Wash", token: "--apricot", hex: "#F8E8D7", darkText: true },
  { name: "Sky Wash", token: "--skywash", hex: "#E3EDEE", darkText: true },
  { name: "Rose Wash", token: "--rosewash", hex: "#F7E4E2", darkText: true },
];

const SAMPLE_CHART = [
  { name: "Hiểu thật", count: 16 },
  { name: "Ngộ nhận", count: 10 },
  { name: "Cảnh báo AI", count: 2 },
];

export default function DesignSystemShowcasePage() {
  const [course, setCourse] = React.useState("INT440");
  const [mode, setMode] = React.useState("mock");
  const [tab, setTab] = React.useState("all");
  const [modalOpen, setModalOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-line/90 bg-canvas/95">
        <div className="mx-auto flex min-h-[72px] max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-bold tracking-[-0.04em] text-ink"
          >
            <BrandMark tone="dark" />
            <span className="text-lg">
              VivaVerify <span className="text-sm font-semibold text-moss">Design System</span>
            </span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" asChild>
              <Link href="/student">
                Mở Golden Screen (/student)
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <div>
          <h1 className="text-3xl font-bold tracking-[-0.055em] text-ink sm:text-4xl">
            Hệ thống thiết kế VivaVerify AI (Bước B — Preview)
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Trình diễn trực tiếp Design Tokens (Warm Oatmeal &amp; Alabaster), Typography tiếng Việt
            và bộ component chuẩn dựa trên Radix UI + Recharts trước khi đóng băng vào{" "}
            <code className="font-mono text-xs text-moss">docs/03-design-system.md</code>.
          </p>
        </div>

        {/* 1. Color Palette */}
        <Card padding="lg">
          <h2 className="text-lg font-bold tracking-tight text-ink">
            1. Bảng màu Semantic (Warm Organic EdTech)
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {SWATCHES.map((s) => (
              <div
                key={s.token}
                className="overflow-hidden rounded-2xl border border-line bg-white"
              >
                <div
                  className="flex h-16 items-end justify-between px-3 py-2"
                  style={{ backgroundColor: s.hex }}
                >
                  <span
                    className={`font-mono text-xs font-semibold ${
                      s.darkText ? "text-ink" : "text-white"
                    }`}
                  >
                    {s.hex}
                  </span>
                </div>
                <div className="px-3 py-2.5">
                  <p className="text-xs font-semibold text-ink">{s.name}</p>
                  <p className="font-mono text-[11px] text-ink-muted">{s.token}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* 2. Typography & KPI Stat Cards */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card padding="lg" className="min-w-0 lg:col-span-5">
            <h2 className="text-lg font-bold tracking-tight text-ink">2. Typography</h2>
            <div className="mt-4 space-y-3 divide-y divide-line">
              <div className="pt-1">
                <p className="text-xs text-ink-muted">Display Heading · Be Vietnam Pro Bold</p>
                <p className="mt-1 text-3xl font-bold tracking-[-0.06em] text-ink">
                  Chào Minh Anh!
                </p>
              </div>
              <div className="pt-3">
                <p className="text-xs text-ink-muted">Section Title · Be Vietnam Pro Bold</p>
                <p className="mt-1 text-xl font-bold tracking-[-0.04em] text-ink">
                  Bắt đầu phiên vấn đáp mới
                </p>
              </div>
              <div className="pt-3">
                <p className="text-xs text-ink-muted">Body Copy · 14px / 1.55</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                  Bắt đầu từ bài làm của bạn, tự tin bảo vệ cách mình tư duy với trích dẫn chính xác từng trang.
                </p>
              </div>
              <div className="pt-3">
                <p className="text-xs text-ink-muted">Data &amp; Code · JetBrains Mono (tabular-nums)</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-moss">
                  VV-2027-PTIT88 · 8.8 / 10 · [Trang 4]
                </p>
              </div>
            </div>
          </Card>

          <Card padding="lg" className="min-w-0 lg:col-span-7">
            <h2 className="text-lg font-bold tracking-tight text-ink">
              3. Bento KPI Cards &amp; Biểu đồ Recharts
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <StatCard
                title="Lượt Mock còn lại"
                value={14}
                unit="lượt"
                icon={<AudioLines className="h-[17px] w-[17px]" />}
                iconTintClass="bg-skywash text-[#315a5b]"
              />
              <StatCard
                title="Lượt Verified còn lại"
                value={3}
                unit="lượt"
                icon={<ShieldCheck className="h-[17px] w-[17px]" />}
                iconTintClass="bg-mint text-moss"
              />
              <StatCard
                title="Điểm trung bình"
                value="8.6"
                unit="/ 10"
                icon={<GraduationCap className="h-[17px] w-[17px]" />}
                iconTintClass="bg-apricot text-[#795131]"
              />
              <StatCard
                title="Phiên hoàn thành"
                value={4}
                unit="phiên"
                icon={<BadgeCheck className="h-[17px] w-[17px]" />}
                iconTintClass="bg-[#eeebe2] text-[#5a574b]"
              />
            </div>

            <div className="mt-5 h-44 w-full rounded-2xl border border-line bg-[#f7f6f0] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SAMPLE_CHART} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e3e0d6" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#5b5c51" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#5b5c51" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fbfbf9",
                      borderColor: "#e3e0d6",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" fill="#5e7a5a" radius={[8, 8, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* 4. Interactive Radix Components */}
        <Card padding="lg" className="space-y-6">
          <h2 className="text-lg font-bold tracking-tight text-ink">
            4. Hệ Component Chuẩn (Radix UI Primitives)
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="primary">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Tạo phiên &amp; Sinh câu hỏi
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary">Chọn tệp</Button>
            <Button variant="mint">Bắt đầu nói (vi-VN)</Button>
            <Button variant="verified">Duyệt Proof Card</Button>
            <Button variant="ghost" onClick={() => setModalOpen(true)}>
              Mở Radix Dialog
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="mint">Làm chủ thật</Badge>
            <Badge tone="peach">Ngộ nhận tư duy</Badge>
            <Badge tone="sky">Verified</Badge>
            <Badge tone="rose">Cảnh báo chép AI</Badge>
            <Badge tone="neutral">Mock · 4 câu</Badge>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div>
                <p className="mb-1.5 text-sm font-bold text-ink">Radix Select (thay native &lt;select&gt;)</p>
                <Select value={course} onValueChange={setCourse}>
                  <SelectTrigger aria-label="Chọn học phần mẫu">
                    <span className="flex min-w-0 items-center gap-2.5">
                      <BookOpen className="h-4 w-4 shrink-0 text-moss" aria-hidden="true" />
                      <SelectValue />
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INT440">[INT440] Đồ án Học máy Ứng dụng</SelectItem>
                    <SelectItem value="INT321">[INT321] Hệ thống Phân tán Microservices</SelectItem>
                    <SelectItem value="INT499">[INT499] Đồ án nhóm (Cross-Viva)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <p className="mb-1.5 text-sm font-bold text-ink">Radix Segmented Tabs</p>
                <RadixTabs value={tab} onValueChange={setTab}>
                  <RadixTabsList className="grid-cols-2">
                    <RadixTabsTrigger value="unfinished">Đang dở</RadixTabsTrigger>
                    <RadixTabsTrigger value="all">Tất cả</RadixTabsTrigger>
                  </RadixTabsList>
                  <RadixTabsContent value={tab} className="mt-2 text-xs text-ink-muted">
                    Đang hiển thị tab: <strong className="text-ink">{tab}</strong>
                  </RadixTabsContent>
                </RadixTabs>
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-sm font-bold text-ink">Radix Radio Card Group</p>
              <RadioGroup value={mode} onValueChange={setMode} className="sm:grid-cols-2">
                <RadioCardItem value="mock">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-skywash text-moss">
                    <AudioLines className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">Luyện tập (Mock)</span>
                    <span className="block text-xs text-ink-muted">Tự rèn lập luận</span>
                  </span>
                </RadioCardItem>
                <RadioCardItem value="verified">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-mint text-moss">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">Thi xác thực</span>
                    <span className="block text-xs text-ink-muted">Cấp chứng thư</span>
                  </span>
                </RadioCardItem>
              </RadioGroup>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Alert tone="success" title="Đã duyệt Chứng thư">
              Kết quả vấn đáp đã được Giảng viên xác nhận và cấp mã công khai.
            </Alert>
            <Alert tone="warning" title="Phản ví dụ Socratic">
              Nếu tỷ lệ rời bỏ giảm xuống 1%, Precision sẽ thay đổi ra sao?
            </Alert>
          </div>

          <EmptyState
            icon={<BookOpen className="h-5 w-5" />}
            title="Chưa có phiên vấn đáp nào"
            description="Chọn học phần và tải báo cáo lên để bắt đầu lượt luyện tập đầu tiên."
          />
        </Card>
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Hộp thoại Radix Dialog chuẩn"
        description="Hỗ trợ phím Escape, khóa tiêu điểm (focus trap) và giữ đúng bo góc 24px nền Alabaster."
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>
            Đóng
          </Button>
          <Button variant="primary" onClick={() => setModalOpen(false)}>
            Xác nhận
          </Button>
        </div>
      </Modal>
    </div>
  );
}
