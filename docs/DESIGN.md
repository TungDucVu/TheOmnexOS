# TheOmnexOS Design System & Marketing Playbook (`DESIGN.md`)

> Tài liệu hệ thống thiết kế, quy tắc chống AI-slop (`unslop`) và playbook chuyển đổi landing page của **TheOmnexOS**, tổng hợp từ nghiên cứu trực tiếp qua trình duyệt & `agent-reach` trên các sản phẩm SaaS/AI dẫn đầu thị trường.

---

## 1. Lựa chọn Ngôn ngữ Thiết kế Lõi

Đối chiếu định vị **TheOmnexOS** (*One proactive brain. Zero missed work.* — Dark Mode, logo ngôi sao tím hình học, ứng dụng Workspace cường độ cao cho Freelancer, Agency, B2B Sales, Ops & Founders):

| Hệ thiết kế | Đặc trưng | Mức độ phù hợp |
| :--- | :--- | :--- |
| **Apple** | Tối giản điện ảnh, nền đen tuyệt đối (`#000`), ảnh phần cứng lớn. | Thấp — không tối ưu cho app công việc đa bảng dùng nhiều giờ. |
| **Claude (Anthropic)** | Nền giấy kem ấm (`#F4F1EA`), tiêu đề serif, màu nhấn đất nung (`#D97757`). | Trung bình — hợp công cụ đọc/viết đơn luồng, ngược nhận diện Dark Mode công nghệ của Omnex. |
| **Linear ("Precision Dark") × Raycast (Keyboard-First)** | Nền than chì sâu (`#0C0C0E`), phân lớp bằng 4 nấc bề mặt + viền hairline `1px` mờ, font `Inter` kỷ luật trọng lượng (`400/500/600`), 1 màu nhấn tím duy nhất (`#7C6BF0`), nút chính trắng ngà (`.cta-bone`), cửa sổ sản phẩm thật là tâm điểm. | **Số 1 (9.5/10)** — Khớp tuyệt đối với định vị tốc độ, giảm mỏi mắt và tạo tín hiệu tin cậy cấp doanh nghiệp ngay từ giây đầu. |

---

## 2. Hệ Token "Precision Dark" (Calibrated theo `unslop`)

> Đồng bộ trực tiếp với [globals.css](file:///d:/Future%20Career/theomnex/TheOmnexOS/src/app/globals.css).

### 2.1. Màu sắc & Phân tầng Bề mặt
| Token | Giá trị | Vai trò |
| :--- | :--- | :--- |
| `--background` | `#0C0C0E` | Nền chính toàn trang và khung làm việc. |
| `--sidebar` | `#09090B` | Thanh điều hướng trái (Workspace Switcher & Menu). |
| `--card` | `#131316` | Panel, thẻ nội dung, khung cửa sổ ứng dụng. |
| `--secondary` | `#1B1B20` | Lớp nổi bậc 2, hàng active, chip, nút phụ. |
| `--border` | `rgba(242, 242, 245, 0.08)` | Đường kẻ `1px` hairline tách lớp thay cho bóng nặng. |
| `--foreground` | `#F2F2F5` | Chữ chính (trắng dịu, tránh chói OLED). |
| `--muted-foreground` | `#9496A1` | Mô tả, nội dung phụ. |
| `--primary` | `#7C6BF0` | Màu nhấn duy nhất: điểm active, tín hiệu AI, focus ring. |
| `.cta-bone` | `#EDEDF0` → `#FFFFFF` | Nút hành động chính (Primary CTA) trên nền tối, chữ `#0C0C0E` độ tương phản cao. |
| Semantic Success | `#4CC38A` | Trạng thái riêng tư/hoạt động (dùng tiết chế). |

### 2.2. Chiều sâu, Typography & Chuyển động
- **Ánh sáng & Chiều sâu**: Dùng bước bề mặt + hairline + cạnh sáng trên tinh tế (`.surface-rim`: `inset 0 1px 0 0 rgba(255,255,255,0.06)`) và thanh kính mờ (`.glass-chrome`: `rgba(12,12,14,0.92)` + `blur(16px)`). **Tuyệt đối không dùng** radial glow tím, blob phát sáng, gradient chữ hay bóng màu.
- **Typography**: `Inter` (`400 / 500 / 600`, không dùng `700–900`, không in nghiêng nhấn mạnh) + `JetBrains Mono` (`tabular-nums`) cho micro-metadata (thời gian, số lượng, phím tắt). Sentence case toàn bộ, không dùng chữ in hoa giãn chữ (`UPPERCASE TRACKING`) cho nhãn.
- **Spacing & Radius**: Mọi khoảng cách theo lưới `4px`. Bo góc lồng nhau hợp lý (`6–8px` control, `12px` card, `16px` khung cửa sổ).
- **Motion**: Một đường cong duy nhất `cubic-bezier(0.22, 1, 0.36, 1)`, chỉ chuyển động khi phản hồi thao tác người dùng (`150ms` hover, `280ms` row enter). Không `animate-pulse` vô nghĩa, không `transition-all`.

---

## 3. Kho Bài Học Marketing & UX Từ 9 Nguồn Hàng Đầu

Bảng tổng hợp các điểm đã nghiên cứu trực tiếp (qua trình duyệt & `agent-reach`), lý do chúng tạo chuyển đổi cao ("điểm ăn tiền") và nơi đã áp dụng vào TheOmnexOS:

| Nguồn | Học được gì | Tại sao là điểm ăn tiền | Đã áp dụng ở TheOmnexOS |
| :--- | :--- | :--- | :--- |
| **Linear** (`https://linear.app/`) | **Cửa sổ app 3-pane tương tác thật ngay tại Hero** (Sidebar · Feed · Detail + Triage Intelligence + ô nhập reply). | **Zero-friction immersion:** Khách hàng *cảm nhận* tốc độ và giá trị sản phẩm thật trước khi phải đăng ký, giảm mạnh tỷ lệ thoát ở màn hình đầu. | [interactive-sandbox.tsx](file:///d:/Future%20Career/theomnex/TheOmnexOS/src/components/marketing/interactive-sandbox.tsx) |
| **Linear** (`https://linear.app/`) | **3 cột Core Philosophy kèm sơ đồ SVG Isometric nét mảnh (`FIG 0.1` – `FIG 0.3`)** + **nút mở rộng `+`** dưới mỗi chương. | Tạo cảm giác kỹ nghệ tinh xảo mà không rối mắt; nút `+` giữ trang ngắn gọn cho người đọc lướt nhưng vẫn đủ chiều sâu cho người muốn tìm hiểu kỹ. | [philosophy-figures.tsx](file:///d:/Future%20Career/theomnex/TheOmnexOS/src/components/marketing/philosophy-figures.tsx), `BeforeAfterChapter` trong [marketing-chapters.tsx](file:///d:/Future%20Career/theomnex/TheOmnexOS/src/components/marketing/marketing-chapters.tsx) |
| **Raycast** (`https://www.raycast.com/`) | **1-over-2 AI Bento Grid** (1 thẻ lớn phía trên + 2 thẻ 50/50 phía dưới) + **phím tắt keycap (`⌘K`, `↵`)**. | Phá vỡ sự nhàm chán của lưới 3 cột bằng nhau, dẫn mắt tự nhiên vào tính năng chủ lực nhất (Ghost Task Detector) rồi bổ trợ 2 tính năng đi kèm (Brain Vault & AI Draft). | `AiCommandBento` & [command-palette.tsx](file:///d:/Future%20Career/theomnex/TheOmnexOS/src/components/command-palette.tsx) |
| **Raycast** (`https://www.raycast.com/`) | **Interactive Capability Explorer** — danh sách các câu hành động ngắn bấm được để đổi preview trực tiếp. | Tăng thời gian tương tác trên trang và giúp từng nhóm khách hàng tự click đúng bài toán của mình thay vì đọc đoạn văn dài. | `RoleUseCasesExplorer` trong [marketing-chapters.tsx](file:///d:/Future%20Career/theomnex/TheOmnexOS/src/components/marketing/marketing-chapters.tsx) |
| **Granola** (`https://www.granola.ai/`) | **Tương phản Before / After tức thì** (ghi chú lộn xộn → hành động gọn gàng) + **3 lời hứa đời thường** (*"Private by default"*, không dùng thuật ngữ kỹ thuật). | Khách hàng phổ thông quyết định trong 5 giây đầu dựa trên *nỗi đau được giải quyết*, không phải kiến trúc cơ sở dữ liệu. | `BeforeAfterChapter` & Section 3 trong [page.tsx](file:///d:/Future%20Career/theomnex/TheOmnexOS/src/app/page.tsx) |
| **Shortwave** (`https://www.shortwave.com/`) | **Đặt tên block theo kết quả công việc** (*Assign next steps*, *Share templates*) thay vì tên kỹ thuật; bảo mật gói gọn thành lời cam kết ngắn dễ hiểu. | Người dùng B2B/Agency/Sales hiểu ngay quy trình hằng ngày của họ sẽ nhẹ đi thế nào mà không cần biết đằng sau chạy model hay schema gì. | Section `#workflows` & `#privacy` trong [page.tsx](file:///d:/Future%20Career/theomnex/TheOmnexOS/src/app/page.tsx) |
| **Lindy** (`https://www.lindy.ai/`) & **Notion AI** (`https://www.notion.com/product/ai`) | **Định vị đối lập với chatbot thụ động** — nhấn mạnh AI *chủ động* chạy trước công việc và tránh hỗn loạn buổi sáng. | Phân biệt rõ TheOmnexOS với việc "mở ChatGPT rồi copy-paste lại ngữ cảnh mỗi ngày". | Hero copy (`One proactive brain. Zero missed work.`) + `BeforeAfterChapter` |
| **Glean** (`https://www.glean.com/`) & **Superhuman** (`https://superhuman.com/`) | **Human Trust Translation + Progressive Disclosure cho IT/CTO:** Cam kết quyền riêng tư bằng tiếng Anh đời thường cho người mua chính, gom thông số kỹ thuật sâu vào khu vực riêng cho bộ phận IT. | Giải quyết nỗi sợ lớn nhất khi dùng AI cho khách hàng (rò rỉ dữ liệu & bị đem đi train model) mà không làm nặng trang chủ bằng code SQL/Docker. | `PrivacyTrustSection` (3 thẻ cam kết + thanh thu gọn **`For IT & Security teams`**) trong [marketing-chapters.tsx](file:///d:/Future%20Career/theomnex/TheOmnexOS/src/components/marketing/marketing-chapters.tsx) |
| **Unslop** (`https://heydamir.design/unslop`) | **Kỷ luật 9 bước chống AI-slop:** Chrome tĩnh lặng, dồn điểm nhấn vào 1–2 khoảnh khắc sản phẩm thật, bỏ emoji/sparkle/từ sáo rỗng, bỏ dấu chấm cuối ở tiêu đề/nhãn ngắn. | Loại bỏ cảm giác "web do AI tạo ra hàng loạt", tạo cá tính riêng và độ tin cậy cao hơn hẳn các template SaaS thông thường. | Toàn bộ `src/app/` và `src/components/` |

---

## 4. Quy tắc Dịch Ngôn ngữ Kỹ thuật → Giá trị Khách hàng (Buyer-First Copy)

Nguyên tắc cốt lõi rút ra cho mọi trang marketing của TheOmnexOS: **Bán một ngày làm việc bình tĩnh và không sót việc, không bán tên thư viện.**

| Thuật ngữ kỹ thuật *(chỉ để trong mục IT / Docs)* | Ngôn ngữ khách hàng *(dùng trên Landing Page)* |
| :--- | :--- |
| `PostgreSQL Row Level Security (auth.uid())` | **Strict workspace separation — client data never crosses over** |
| `Zod-validated structured JSON` | **Next steps ready to save** |
| `Gemini streaming API` | **Drafts that sound like you** |
| `output: "standalone" Docker VPS` | **Yours to own — move to your own cloud anytime** |
| `ws_1111 · RLS locked` | **Private workspace · Isolated** |

---

## 5. Flow chuẩn 8 phần của Landing Page TheOmnexOS

1. **Sticky Glass Navbar**: Logo · `Why Omnex` · `Workflows` · `Use cases` · `Privacy` · `Search ⌘K` · `Log in` · `Get started`.
2. **Hero + Live 3-Pane Interactive Window**: `One proactive brain. Zero missed work.` + dùng thử trực tiếp 3 workspace.
3. **3-Column Core Value Wireframes (`FIG 0.1` – `FIG 0.3`)**: `Private per workspace` · `Catches what slips` · `Yours to own`.
4. **Before vs. After (`#why`)**: So sánh `Without TheOmnexOS` ↔ `With TheOmnexOS` + 4 nút `+` giải thích nhanh.
5. **Daily Workflows 1-over-2 Bento (`#workflows`)**: Ghost Task Detector (trên) + Brain Vault & Voice-matched Drafts (dưới).
6. **Role-Based Use Cases Explorer (`#use-cases`)**: 4 vai trò thực tế (`Freelancers`, `Agencies`, `B2B Sales`, `Founders & Ops`).
7. **Plain-English Privacy & Trust (`#privacy`)**: 3 cam kết bảo mật đời thường + thanh mở rộng **`For IT & Security teams`** (mặc định đóng).
8. **Closing Dual CTA + Structured Footer**: `Start free — 60s setup` + `Open workspace`.

---

## 6. Nguồn tham khảo đầy đủ
1. **Linear** — Live product & landing page architecture: https://linear.app/
2. **Raycast** — Keyboard-first command & Bento landing page: https://www.raycast.com/
3. **Granola** — Minimalist AI notepad Before/After conversion: https://www.granola.ai/
4. **Shortwave** — Outcome-led AI email workflows: https://www.shortwave.com/
5. **Lindy** — Proactive AI workspace positioning: https://www.lindy.ai/
6. **Notion AI** — Autonomous AI workspace narrative: https://www.notion.com/product/ai
7. **Glean** — Enterprise AI Trust & Governance framing: https://www.glean.com/
8. **Superhuman** — Precision dark speed & luxury productivity UX: https://superhuman.com/
9. **Unslop by Damir Sokolovsky** — 9-pass anti-AI-slop design discipline: https://heydamir.design/unslop
10. **Hoverstate Design (2026)** — *12 Best Dark Mode Website Designs*: https://www.hoverstate.design/best-dark-mode-websites
11. **PageProofer** — *Precision Dark Style Guide*: https://pageproofer.com/inspiration/precision-dark/
12. **Design Extractor** — *Linear Design System Teardown*: https://www.design-extractor.com/pl/gallery/linear
13. **Akash Manjunath (2026)** — *Linear: the system is the site*: https://akash-m.com/blogs/2026-10-linear
14. **DJ Petersen (2025)** — *The Three-Variable Theme (Linear LCH)*: https://www.thedjpetersen.com/llm-thoughts/linear-theme/
15. **DesignMD (2025)** — *The Dark Minimal Stack*: https://www.designmd.co/blog/dark-minimal-stack
