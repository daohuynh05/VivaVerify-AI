"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import {
  ShieldCheck,
  Mic,
  BrainCircuit,
  Users,
  CheckCircle2,
  ArrowRight,
  Search,
  Building2,
  GraduationCap,
  Briefcase,
  Lock,
} from "lucide-react";

export default function LandingPage() {
  const router = useRouter();
  const [proofCode, setProofCode] = useState("VV-2026-PTIT-8841");

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (proofCode.trim()) {
      router.push(`/proof/${proofCode.trim().toUpperCase()}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-vnpt-800 via-vnpt-700 to-sky-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/15 px-3.5 py-1 text-xs font-semibold text-sky-200">
                <ShieldCheck className="h-4 w-4" />
                Sovereign Socratic AI • Tuân thủ Nghị định 13/2023/NĐ-CP
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl leading-tight">
                Không cấm dùng AI —{" "}
                <span className="text-sky-300">
                  Xác thực năng lực làm chủ thật chỉ trong 5 phút
                </span>
              </h1>
              <p className="max-w-2xl text-base sm:text-lg text-slate-200 leading-relaxed">
                VivaVerify AI đọc sâu báo cáo/đồ án PDF, hỏi xoáy{" "}
                <strong className="text-white">Bẻ lái Giả định Tức thì</strong>{" "}
                bằng giọng nói tiếng Việt, chống thi hộ đa tầng (eKYC + Webcam +
                Độ trễ âm học) và xuất{" "}
                <strong className="text-white">Chứng thư Năng lực</strong> giúp
                giảng viên giảm 92% thời gian chấm bài.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-vnpt-700 shadow-lg hover:bg-sky-50 transition"
                >
                  Trải nghiệm Trọn bộ Sản phẩm
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/billing"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition"
                >
                  Xem Bảng giá B2B / B2C / HR
                </Link>
              </div>

              {/* Public Proof Card Lookup */}
              <form
                onSubmit={handleLookup}
                className="mt-6 flex max-w-md items-center gap-2 rounded-xl bg-white/10 p-1.5 backdrop-blur border border-white/20"
              >
                <Search className="ml-2.5 h-4 w-4 text-sky-200 shrink-0" />
                <input
                  type="text"
                  value={proofCode}
                  onChange={(e) => setProofCode(e.target.value)}
                  placeholder="Nhập mã Chứng thư (vd: VV-2026-PTIT-8841)"
                  className="w-full bg-transparent px-2 py-1.5 text-sm text-white placeholder:text-sky-200/70 focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-sky-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300 transition"
                >
                  Tra cứu
                </button>
              </form>
            </div>

            {/* Live KPI Showcase Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md shadow-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                      Hiệu quả Thực nghiệm
                    </p>
                    <h3 className="text-lg font-bold">
                      4 Đột phá Công nghệ Độc quyền
                    </h3>
                  </div>
                  <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-bold text-emerald-300">
                    Biên gộp ~72%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-950/35 p-4">
                    <p className="text-2xl font-extrabold text-sky-300">-92%</p>
                    <p className="mt-1 text-xs text-slate-200">
                      Thời gian kiểm chứng của giảng viên (15p → 45s)
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-950/35 p-4">
                    <p className="text-2xl font-extrabold text-emerald-300">
                      &ge; 98.5%
                    </p>
                    <p className="mt-1 text-xs text-slate-200">
                      Citation Faithfulness — Zero Hallucination Guard
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-950/35 p-4">
                    <p className="text-2xl font-extrabold text-amber-300">
                      3 Lớp
                    </p>
                    <p className="mt-1 text-xs text-slate-200">
                      Chống thi hộ: eKYC + SmartVision + Độ trễ âm học
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-950/35 p-4">
                    <p className="text-2xl font-extrabold text-purple-300">
                      Cross-Viva
                    </p>
                    <p className="mt-1 text-xs text-slate-200">
                      Hỏi chéo đồ án nhóm, triệt tiêu &ldquo;gánh team&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Breakthroughs */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900">
            Kiến trúc Giải quyết Triệt để Khủng hoảng Khảo thí Kỷ nguyên AI
          </h2>
          <p className="mt-3 text-slate-600">
            Khác biệt hoàn toàn với AI Detector (hay báo oan) — VivaVerify AI
            xác thực tư duy thật và chữa ngộ nhận khái niệm.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: BrainCircuit,
              title: "Bẻ lái Giả định Tức thì",
              desc: "Trích xuất Claim-Evidence Graph có số trang từ PDF, đảo ngược con số/điều kiện biên ngay giữa câu hỏi khiến màn hình ChatGPT phụ không kịp cứu.",
              color: "bg-blue-50 text-vnpt-600",
            },
            {
              icon: Mic,
              title: "Chống Thi hộ Đa tầng",
              desc: "Kết hợp xác thực eKYC đầu phiên, giám sát webcam phát hiện người thứ 2, chuyển tab và đo độ trễ im lặng âm học bất thường.",
              color: "bg-emerald-50 text-emerald-700",
            },
            {
              icon: Users,
              title: "Cross-Viva Đồ án Nhóm",
              desc: "Tự động đặt câu hỏi giao diện chéo giữa phần việc của thành viên A và B để bóc tách tỷ lệ đóng góp thật, chống ăn theo.",
              color: "bg-amber-50 text-amber-700",
            },
            {
              icon: Lock,
              title: "Chữa Ngộ nhận & Heatmap",
              desc: "Tách bạch 'Sao chép AI rỗng' với 'Tự làm nhưng Ngộ nhận', đưa Phản ví dụ Socratic 60 giây và gom Bản đồ Ngộ nhận cho giảng viên.",
              color: "bg-purple-50 text-purple-700",
            },
          ].map((f, idx) => {
            const Icon = f.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition"
              >
                <div
                  className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${f.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3 Monetization Models */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="rounded-full bg-vnpt-50 px-3 py-1 text-xs font-bold text-vnpt-600">
              Mô hình Kinh doanh Đa tầng — Thanh toán VietQR Tự động
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
              Sẵn sàng Thương mại hóa trên 3 Phân khúc
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                  <GraduationCap className="h-5 w-5" /> B2C Sinh viên & Ứng viên
                </div>
                <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                  Sinh viên Pro
                </h3>
                <p className="mt-2 text-3xl font-extrabold text-vnpt-700">
                  99.000₫{" "}
                  <span className="text-sm font-medium text-slate-500">
                    / tháng
                  </span>
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                    Không giới hạn luyện Mock Viva giọng nói Socratic
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                    Phản ví dụ 60s chữa tận gốc lỗ hổng kiến thức
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                    Tặng 2 lượt Verified Viva xuất Proof Card gắn CV
                  </li>
                </ul>
              </div>
              <Link
                href="/billing"
                className="mt-6 block w-full rounded-xl bg-slate-900 py-3 text-center text-sm font-semibold text-white hover:bg-slate-800 transition"
              >
                Nâng cấp qua VietQR
              </Link>
            </div>

            <div className="rounded-2xl border-2 border-vnpt-600 bg-white p-6 shadow-lg flex flex-col justify-between relative">
              <span className="absolute -top-3 right-6 rounded-full bg-vnpt-600 px-3 py-1 text-xs font-bold text-white">
                Core ARR • Trường Đại học
              </span>
              <div>
                <div className="flex items-center gap-2 text-vnpt-600 font-bold text-sm">
                  <Building2 className="h-5 w-5" /> B2B Đại học / Khoa
                </div>
                <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                  Campus & Faculty License
                </h3>
                <p className="mt-2 text-3xl font-extrabold text-vnpt-700">
                  45.000₫{" "}
                  <span className="text-sm font-medium text-slate-500">
                    / SV / học kỳ
                  </span>
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-vnpt-600 mt-0.5 shrink-0" />
                    Quản trị đa tenant, phân bổ hạn mức lượt thi theo Khoa
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-vnpt-600 mt-0.5 shrink-0" />
                    Bản đồ Ngộ nhận Tập thể & Cross-Viva Đồ án Nhóm
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-vnpt-600 mt-0.5 shrink-0" />
                    Tích hợp LTI 1.3 (Moodle/Canvas/vnEdu) & Sovereign Cloud
                  </li>
                </ul>
              </div>
              <Link
                href="/billing"
                className="mt-6 block w-full rounded-xl bg-vnpt-600 py-3 text-center text-sm font-semibold text-white hover:bg-vnpt-700 transition"
              >
                Đăng ký Gói Trường / Khoa
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-amber-700 font-bold text-sm">
                  <Briefcase className="h-5 w-5" /> B2B HR Tech Doanh nghiệp
                </div>
                <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                  Sàng lọc Ứng viên Pay-Per-Use
                </h3>
                <p className="mt-2 text-3xl font-extrabold text-vnpt-700">
                  25.000₫{" "}
                  <span className="text-sm font-medium text-slate-500">
                    / lượt xác thực
                  </span>
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                    Xác thực nhanh Take-home Assignment / Portfolio trước phỏng vấn
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                    Loại bỏ ứng viên dùng ChatGPT làm bài test hộ
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                    Chứng thư Proof Card chia sẻ thẳng cho Hiring Manager
                  </li>
                </ul>
              </div>
              <Link
                href="/billing"
                className="mt-6 block w-full rounded-xl bg-slate-900 py-3 text-center text-sm font-semibold text-white hover:bg-slate-800 transition"
              >
                Mua Gói 100 Lượt HR
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-900 py-8 text-center text-xs text-slate-400">
        <p className="font-semibold text-slate-200">
          VivaVerify AI — Team AetherVN • Hệ thống Xác thực Năng lực Thật &amp; Chẩn đoán Ngộ nhận Tư duy
        </p>
        <p className="mt-1">
          Kiến trúc Microservices Next.js + FastAPI • AI Adapter (Gemini / OpenAI / VNPT AI) • Tuân thủ Nghị định 13/2023/NĐ-CP
        </p>
      </footer>
    </div>
  );
}
