# Design System & UI Specification — VivaVerify AI (v2.0 Frozen)

- **Phiên bản:** v2.0 *(Đóng băng từ Figma Make + Golden Screen `/student` + `/design-system`)*
- **Trạng thái:** Frozen (Approved on 2027-01-01)
- **Tham chiếu:** `docs/01-prd.md`, `docs/02-tech-spec.md`, `docs/03a-ui-brief-prompt.md`
- **Nguồn thị giác đã chốt:** 9 ảnh chụp màn hình từ Figma Make (`ảnh từ figma make/`) & mã nguồn tham chiếu (`docs/ui-references/figma-make/`)
- **Hệ UI Kit chuẩn khóa cứng:** Radix UI (`@radix-ui/react-dialog`, `@radix-ui/react-select`, `@radix-ui/react-radio-group`, `@radix-ui/react-tabs`, `@radix-ui/react-slot`) + Tailwind CSS + `clsx` + `tailwind-merge` + `lucide-react` + `recharts`

---

## 1. Design Tokens Đã Đóng Băng (`globals.css` & `tailwind.config.ts`)

### Bảng màu Semantic (Warm Organic EdTech — Light Mode)
| Token | Giá trị | Vai trò sử dụng |
| :--- | :--- | :--- |
| `--bg-canvas` | `#EDEBE4` | Nền trang chính (Warm Oatmeal / Parchment) |
| `--bg-paper` / `--bg-surface` | `#FBFBF9` | Bề mặt thẻ nổi, panel, bảng, chứng thư (Alabaster) |
| `--bg-rail` | `#F5F3EC` | Thanh Slim Left Icon Rail nổi cho cổng làm việc |
| `--bg-subtle` | `#F0EEE5` | Nền phụ, ô đệm trạng thái hover |
| `--border-line` | `#E3E0D6` | Đường viền mảnh 1px ấm |
| `--ink-primary` (`ink`) | `#1E2329` | Chữ chính, nút pill chính, icon đang chọn (Warm Deep Charcoal) |
| `--ink-muted` (`muted`) | `#5B5C51` | Chữ mô tả, nhãn phụ (Warm Olive) |
| `--moss` | `#3B5239` | Điểm nhấn thương hiệu, focus ring, icon, thanh Rubric |
| `--mint` / `--mint-ink` | `#E3ECDD` / `#30462E` | Làm chủ thật, Đã duyệt, Hoàn thành, Paid |
| `--apricot` / `--apricot-ink` | `#F8E8D7` / `#694323` | Ngộ nhận tư duy, Đang thi, Chờ duyệt, Bẻ lái giả định |
| `--skywash` / `--skywash-ink` | `#E3EDEE` / `#294C52` | Chế độ Verified, thông tin trung tính dịu |
| `--rosewash` / `--rosewash-ink` | `#F7E4E2` / `#793E3E` | Cảnh báo sao chép AI, Rủi ro cao, Lỗi |

### Typography, Radius & Layout Rhythm
- **UI & Display Font:** `Be Vietnam Pro` (`400`, `500`, `600`, `700`, `800`) — tiêu đề lớn dùng tracking chặt `-0.05em` đến `-0.065em`.
- **Mono & Data Font:** `JetBrains Mono` (`400`, `500`, `600`, `tabular-nums`) — dùng cho điểm số (`8.8/10`), chỉ số KPI, đồng hồ (`07:31`), trích dẫn `[Trang X]` và mã chứng thư (`VV-YYYY-XXXXXX`).
- **Bo góc:** `24px` (`rounded-[24px]`) cho panel/rail chính, `17px` cho thẻ KPI Bento, `12px–16px` cho input/sub-card, `9999px` (`rounded-full`) cho Button, Badge và Tabs.

---

## 2. Hệ Component Chuẩn Đã Cài (`frontend/src/components/ui/` & `layout/`)

| Component | Nguồn | Quy ước sử dụng |
| :--- | :--- | :--- |
| `Button` | Radix `Slot` | Pill (`rounded-full`): `primary` (Charcoal `#1E2329`), `secondary` (Paper + viền `#E3E0D6`), `mint` (nút giọng nói/hành động mềm), `verified` (Moss), `danger`, `ghost`. |
| `Badge` | Custom token | Pill pastel dịu: `mint`, `peach`, `sky`, `rose`, `neutral`. |
| `Select` | Radix `Select` | Dropdown nền giấy kem, mục hover `bg-mint` — cấm dùng native `<select>` thô. |
| `RadioGroup` / `RadioCardItem` | Radix `RadioGroup` | Thẻ chọn chế độ `Mock` / `Verified` có chấm tròn Moss. |
| `RadixTabs` | Radix `Tabs` | 3 biến thể: `segmented` (`Đang dở \| Tất cả`), `pills` (`Tất cả \| Sinh viên \| Đại học \| HR`), `subtle` (`Tải tệp \| Dán văn bản`). |
| `Modal` | Radix `Dialog` | Hộp thoại bo góc `24px`, khóa tiêu điểm, đóng bằng `Escape`. |
| `StatCard` | Bento KPI | Thẻ chỉ số bo `17px`, ô icon pastel `36px`, số liệu `JetBrains Mono`. |
| `WorkspaceShell` | Layout Shell | Slim Left Icon Rail (`68px` desktop, thanh ngang gọn trên mobile), hỗ trợ `hideRail` cho Focus Exam Mode. |
| `PublicHeader` | Layout Header | Thanh điều hướng nổi bo `25px` trên nền Oatmeal cho trang công khai (`/`, `/login`, `/billing`, `/proof/[code]`). |

---

## 3. Sitemap 7 Màn hình & Trạng thái Đồng bộ (Nhân bản từ Figma Make)

| Mã | Màn hình | Route | Shell | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| `SCR-01` | Landing Page & Tra cứu Chứng thư | `/` | `PublicHeader` nổi | Theo `landing page.png` |
| `SCR-02` | Đăng nhập & Đăng ký Multi-tenant | `/login` | `PublicHeader` + Split Sage/Alabaster | Theo `login.png` |
| `SCR-03` | Cổng Sinh viên & Phòng thi Focus Mode | `/student` | `WorkspaceShell` (ẩn rail khi thi) | Golden Screen đã duyệt (`cổng sinh viên.png`, `phòng thi vấn đáp.png`) |
| `SCR-04` | Cổng Giảng viên / HR & Heatmap | `/lecturer` | `WorkspaceShell` (3 mục: Tổng quan / Học phần / Duyệt phiên) | Theo `Cổng giảng viên.png` + Drawer trượt phải |
| `SCR-05` | Bảng giá & Thanh toán VietQR | `/billing` | `PublicHeader` / `WorkspaceShell` | Theo `Thanh toán.png` + VietQR Modal |
| `SCR-06` | Trung tâm Quản trị Super Admin | `/admin` | `WorkspaceShell` / Warm Pill Tabs | Đồng bộ Warm Organic EdTech 5 tab |
| `SCR-07` | Chứng thư Năng lực Công khai | `/proof/[code]` | Thanh thao tác in ấn nổi | Theo `proof.png` (`@media print` tối ưu) |

---

## 4. Anti-Patterns & Quy chuẩn Copywriting
- Không giữ lại màu xanh dương/slate lạnh cũ, không dùng gradient tím/neon, không dùng emoji thay icon, không hiển thị raw `snake_case` enum cho người dùng.
- Mọi CSS Grid item chứa select/table/chữ dài phải có `min-w-0` để đảm bảo **0 tràn ngang** ở `375px` và `1440px`.
- Dùng tiếng Việt tự nhiên, nhãn nút 2–4 từ (`Tạo phiên & Sinh câu hỏi`, `Duyệt Proof Card`, `Sao chép liên kết`), thông báo lỗi rõ nguyên nhân và hành động tiếp theo.

---

## 5. Motion System & Micro-interactions (Performance-First)

- **Thư viện lõi duy nhất:** `motion` (`motion/react` + `motion/react-m`), bọc toàn app bằng `<MotionProvider>` sử dụng `LazyMotion` (nạp bất đồng bộ `domMax` sau hydration để giữ initial bundle ~`5 KB` gzip) + `MotionConfig reducedMotion="user"`.
- **Bộ primitive tự sở hữu (`frontend/src/components/motion/`):** Lấy cảm hứng từ **Motion-Primitives**, **prompt-kit** và **Magic UI**, tinh chỉnh đúng token Warm Organic (`#EDEBE4`, `#FBFBF9`, `#3B5239`, `#1E2329`):
  - `MotionProvider` — `LazyMotion` async `domMax` + `MotionConfig reducedMotion="user"`.
  - `RevealInView` — Xuất hiện mượt dưới fold (`viewport={{ once: true, amount: 0.15 }}`), chỉ dùng `opacity` + `translateY(14px)`.
  - `SpotlightCard` — Quầng sáng màu ngữ nghĩa theo vị trí chuột qua biến CSS `--mx`/`--my` (`0` React re-render), hỗ trợ tùy chọn viền sáng Moss chạy chậm (`BorderBeam`).
  - `AmbientMarquee` — Dải thẻ chủ đề Socratic tự chạy ngang mượt (`36s/vòng`, tự dừng khi hover, mờ 2 mép).
  - `OrganicUnderline` — Nét gạch chân cong hữu cơ tự vẽ bằng SVG `pathLength` dưới từ khóa Hero.
  - `HoldToConfirmButton` — Nút nhấn giữ `1.2s` có thanh tiến trình chạy đầy chống bấm nhầm thao tác nhạy cảm (hủy dữ liệu NĐ 13).
  - `TextShimmer` — Hiệu ứng ánh sáng lướt 100% CSS cho trạng thái AI đang phân tích/chấm điểm.
  - `AnimatedNumber` — Chạy số mượt 1 lần cho `StatCard` (khóa `tabular-nums`).
  - `PromptComposer` — Khung nhập lập luận tự giãn chiều cao gọn trong `VivaRoom`.
- **Hiệu ứng sống động & Ambient 60fps (Không giật lag):**
  - Landing Page: `InteractiveProductPreview` nghiêng 3D nhẹ (`±3.5°`) theo chuột, thẻ Chứng thư mẫu bồng bềnh nhẹ (`vv-float-slow`), vòng nền xoay cực chậm, viền sáng Moss mảnh + thanh tiến trình `5.5s` tự luân chuyển câu hỏi; `AmbientMarquee` tự chạy ngang; đường nối `STEPS` có hạt sáng chạy qua `01 → 04`.
  - App Portals: `Button` nhấc nhẹ khi hover & lún `scale(0.97)` khi nhấn + mũi tên trượt theo hướng; `VivaRoom` sóng âm nhấp nhô khi phát TTS/thu Mic; `WorkspaceShell` hiện Floating Pill Tooltip Charcoal trượt mượt khi hover icon rail; `Proof Card` có ánh giấy mỹ thuật (`paper sheen`) theo chuột & con dấu đóng dấu nhẹ (tự tắt khi in).
- **Nhịp & Easing chuẩn (Warm Organic — êm, không nảy gắt):**
  - Easing tiêu chuẩn: `cubic-bezier(0.22, 1, 0.36, 1)`.
  - Thời lượng: Micro-interaction `160–220ms`, Chuyển câu/Drawer/Modal `200–280ms`, Reveal khi cuộn `320–420ms`.
  - Spring mượt cho Drawer / Tab Pill / Rail Active: `{ type: "spring", stiffness: 380, damping: 34, mass: 0.9 }`.
- **Luật bảo vệ 60fps & Core Web Vitals:**
  1. **Bảo vệ LCP & SSR:** Giữ Landing Page (`/`) là **Server Component**; không ẩn `<h1>` Hero bằng `opacity: 0` chờ JS mới hiện.
  2. **Chỉ animate GPU-composited (`transform`, `opacity`, CSS vars `--mx/--my`):** Không gây React re-render khi di chuột, không dùng `filter: blur()` động trên văn bản.
  3. **Tôn trọng `prefers-reduced-motion` & màn hình cảm ứng:** Tự tắt hover spotlight/tilt trên touch (`@media (hover: hover)`), tự tắt mọi ambient loop khi bật chế độ giảm chuyển động trên OS và khi in (`@media print`).
