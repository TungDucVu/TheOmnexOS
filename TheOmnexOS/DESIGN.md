# TheOmnexOS Design System (`DESIGN.md`)

> Bóc tách theo cấu trúc tài liệu Design System của **OpenMotion Design Studio** (`DESIGN.md` + `tokens.css`), tổng hợp từ nghiên cứu các ngôn ngữ thiết kế doanh nghiệp hàng đầu qua **`agent-reach`**.

---

## 1. Lựa chọn Ngôn ngữ Thiết kế phù hợp nhất

Đối chiếu yêu cầu sản phẩm **TheOmnexOS** (*Company Brain & Proactive AI OS — Dark Mode, logo ngôi sao tím hình học, ứng dụng Workspace cường độ cao cho Freelancer/Agency/B2B*) với các hệ ngôn ngữ thiết kế nổi tiếng:

| Doanh nghiệp | Đặc trưng ngôn ngữ thiết kế | Mức độ phù hợp với TheOmnexOS |
| :--- | :--- | :--- |
| **Apple** | Tối giản điện ảnh, xen kẽ nền đen tuyệt đối (`#000`) & xám sáng, ảnh phần cứng lớn, SF Pro + Apple Blue. | Thấp — thiên về trưng bày sản phẩm tiêu dùng/phần cứng, không tối ưu cho Workspace dữ liệu dày đặc dùng nhiều giờ mỗi ngày. |
| **Claude (Anthropic)** | Nền giấy kem ấm (`#F4F1EA`), tiêu đề serif (`Fraunces`), màu nhấn đất nung (`#D97757`). | Trung bình — hợp công cụ đọc/viết hội thoại, nhưng đi ngược định vị Dark Mode công nghệ & bộ nhận diện tím hình học của TheOmnexOS. |
| **Meta** | Sáng, phẳng, màu xanh dương đại chúng, tối ưu nguồn cấp mạng xã hội. | Thấp — thiếu cảm giác chính xác kỹ thuật và độ tin cậy cấp độ B2B Enterprise. |
| **Linear ("Precision Dark")** *(Kết hợp mật độ thao tác của **Raycast**)* | Nền gần-đen sâu (`#08090A`), phân lớp bằng độ trong suốt & đường viền `1px` mờ (`rgba(255,255,255,0.08)`), ánh sáng viền trên tinh tế, chữ `Inter` tối giản trọng lượng (`400/500/600`), 1 màu nhấn tím-chàm duy nhất, sản phẩm thật làm tâm điểm thị giác. | **Phù hợp số 1 (9.5/10)** — Khớp tuyệt đối với định vị AI OS tốc độ cao, hài hòa tự nhiên với logo ngôi sao tím của The Omnex, giảm mỏi mắt khi làm việc nhiều giờ và tạo tín hiệu tin cậy cấp doanh nghiệp ngay từ cái nhìn đầu tiên. |

---

## 2. Bóc tách Ngôn ngữ Thiết kế "Precision Dark" (Linear × TheOmnexOS)

### 2.1. Hệ màu & Phân tầng Bề mặt (Không dùng `#000000` gắt)
Linear không dùng đen tuyệt đối và không lạm dụng đổ bóng nặng. Chiều sâu được tạo ra từ **4 nấc bề mặt** cùng viền mảnh trong suốt:

| Token | Giá trị | Vai trò |
| :--- | :--- | :--- |
| `--background` (Void Canvas) | `#08090A` | Nền chính toàn trang, không gian làm việc và footer. |
| `--sidebar` (Deep Graphite) | `#0C0D10` | Thanh điều hướng trái (Workspace Switcher & Menu). |
| `--card` (Graphite Surface) | `#101115` | Panel, khối nội dung chính, khung cửa sổ ứng dụng. |
| `--secondary` (Raised Graphite) | `#181920` | Lớp nổi bậc 2 bên trong panel, hàng danh sách, chip. |
| `--border` (Hairline) | `rgba(255, 255, 255, 0.08)` | Đường kẻ `1px` tách lớp thay cho bóng đổ nặng. |
| `--border-strong` | `rgba(255, 255, 255, 0.14)` | Viền khi hover, khung cửa sổ nổi, phân vùng quan trọng. |
| `--foreground` (Primary Ink) | `#F7F8F8` | Tiêu đề và nội dung chính (trắng dịu, không chói OLED). |
| `--muted-foreground` (Secondary Ink) | `#8A8F98` | Mô tả, nội dung phụ (~60% độ sáng). |
| `--ink-tertiary` | `#62666D` | Timestamp, phím tắt, metadata phụ (~40% độ sáng). |
| `--primary` (Omnex Violet — LCH balanced) | `#7B68EE` | Màu nhấn duy nhất cho trạng thái active, tín hiệu AI, focus ring. |
| `--cta-bone` (Bone Light CTA) | `#E6E7EB` $\rightarrow$ `#FFFFFF` | Nút hành động chính (Primary CTA) trên nền tối theo chuẩn Linear: chữ `#08090A` tương phản sắc nét. |

### 2.2. Ánh sáng & Chiều sâu (Depth Without Heavy Shadows)
1. **Top-Edge Specular Rim (`.surface-rim`)**: Mỗi panel/card chính có đường sáng mảnh `inset 0 1px 0 0 rgba(255, 255, 255, 0.06)` ở cạnh trên, mô phỏng ánh sáng môi trường chiếu từ phía trên xuống.
2. **Glassmorphic Chrome (`.glass-chrome`)**: Header cố định và menu nổi dùng `rgba(8, 9, 10, 0.78)` + `backdrop-filter: blur(20px)`.
3. **1 nguồn sáng duy nhất cho trang chủ**: Một dải sáng nền tím rất nhẹ (`radial-gradient` độ mờ thấp) đặt đúng phía sau khung cửa sổ ứng dụng mẫu (Hero App Showcase) — tuyệt đối không rải gradient khắp các section.

### 2.3. Hệ Typography (Kỷ luật 3 mức độ đậm)
* **Font chính**: `Inter` (Variable, hỗ trợ đầy đủ dấu tiếng Việt) cho toàn bộ tiêu đề và giao diện.
* **Font kỹ thuật**: `JetBrains Mono` chỉ dùng cho micro-metadata (hạn chót task, mã workspace, trạng thái RLS, phím tắt).
* **Quy tắc độ đậm**: Chỉ dùng `400` (Regular), `500` (Medium — thay cho bold trên tiêu đề lớn) và `600` (Semibold — cho tiêu đề phụ/nhãn nhấn). **Không dùng `700/800` nặng nề.**
* **Tracking (giãn chữ) siết chặt theo cỡ chữ**:
  * Hero H1 (`48px–60px`): `font-medium`, `leading-[1.06]`, `tracking-[-0.035em]`.
  * Section H2 (`28px–36px`): `font-medium`, `leading-[1.15]`, `tracking-[-0.025em]`.
  * Body (`15px`): `font-normal`, `leading-[1.6]`.
  * UI Nav / Button / Label (`13px`): `font-medium`, gọn và sắc nét.

### 2.4. Ngữ pháp Bo góc, Mật độ & Chuyển động
* **Bo góc vừa phải (Architectural Radius)**: `6px` cho nút/input/mục danh sách, `8px` cho card bên trong, `12px` cho khung cửa sổ ứng dụng. Tránh bo tròn quá mức (`rounded-3xl`) kiểu app tiêu dùng.
* **Product-as-Hero**: Không dùng ảnh minh họa trang trí chung chung; chính cửa sổ giao diện **TheOmnexOS Workspace** tương tác trực tiếp là hình ảnh trung tâm của trang chủ.
* **Chuyển động tiết chế**: Chỉ phản hồi trực tiếp theo tương tác người dùng (hover `150ms`, chuyển tab/workspace mượt, không hiệu ứng trượt bay rườm rà ở mọi section).

---

## 3. Nguồn tham khảo (Thu thập qua `agent-reach`)
1. **Hoverstate Design (2026)** — *12 Best Dark Mode Website Designs (Linear, Vercel, Raycast)*: https://www.hoverstate.design/best-dark-mode-websites
2. **PageProofer** — *Precision Dark Style Guide (Linear, Raycast, Resend)*: https://pageproofer.com/inspiration/precision-dark/
3. **Design Extractor** — *Linear Design System Teardown (Surfaces, Hairlines, Inter Variable Type Scale)*: https://www.design-extractor.com/pl/gallery/linear
4. **Akash Manjunath (2026)** — *Linear: the system is the site (Depth without shadows, 8% translucent borders, 20px blur)*: https://akash-m.com/blogs/2026-10-linear
5. **DJ Petersen (2025)** — *The Three-Variable Theme: Deconstructing Linear's LCH System*: https://www.thedjpetersen.com/llm-thoughts/linear-theme/
6. **DesignMD (2025)** — *The Dark Minimal Stack: Why AI Products All Look Like Linear*: https://www.designmd.co/blog/dark-minimal-stack
