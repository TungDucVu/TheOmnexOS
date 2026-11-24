# ĐỀ XUẤT TECH STACK CHO THEOMNEXOS (MVP WEB APP)

*Tổng hợp và đối chiếu từ tài liệu dự án (`TÍNH NĂNG.md`) & các kiến trúc AI SaaS hiện đại (2026) qua `agent-reach`.*

---

## 1. Stack khuyến nghị số 1 cho MVP Web App (TypeScript-first — Tối ưu tốc độ & độ mới)

Đây là stack tiêu chuẩn thực chiến cho AI SaaS MVP hiện nay: **1 ngôn ngữ duy nhất (TypeScript)** từ giao diện đến API, gộp chung **Marketing Website + Core Web App** trong 1 repo, giải quyết triệt để mọi nhược điểm của codebase Flask/HTML cũ.

| Tầng (Layer) | Công nghệ khuyến nghị | Khớp với tính năng nào trong `TÍNH NĂNG.md`? |
| :--- | :--- | :--- |
| **Framework (FE + BE)** | **Next.js (App Router) + TypeScript** | Vừa chạy SSR chuẩn SEO cho 13+ trang **Marketing** (`/`, `/product`, `/pricing`, `/solutions`), vừa chạy mượt **Core Web App** (`/onboarding`, `/workspace`) trong cùng 1 dự án. |
| **UI & Styling** | **Tailwind CSS + shadcn/ui** | Dựng giao diện **Dark Mode + Purple/Violet** cao cấp, có sẵn component chuẩn (Sidebar, Workspace Switcher, Command Palette, Tabs, Dialog) — không còn copy-paste HTML như bản cũ. |
| **Database + Vector + Auth** | **Supabase (PostgreSQL + `pgvector` + Auth + Storage)** | **All-in-one:**<br>• **Auth:** Đăng nhập Google/Microsoft 1-click cho `/onboarding` 60s.<br>• **PostgreSQL + RLS (Row Level Security):** Cô lập dữ liệu từng dự án/khách hàng (**Multi-Workspace Isolation** & **Core Shield RBAC**) ngay ở tầng database.<br>• **`pgvector`:** Lưu embedding cho **Brain Vault** (RAG) ngay trong cùng 1 DB, không cần vận hành Vector DB riêng.<br>• **Storage:** Lưu file tài liệu người dùng upload. |
| **ORM & Migration** | **Drizzle ORM** (hoặc Prisma) | Quản lý schema (`workspaces`, `knowledge_items`, `tasks`, `flows`) có migration chặt chẽ, type-safe 100% — khắc phục hoàn toàn việc thiếu migration ở bản cũ. |
| **AI Layer** | **Vercel AI SDK** (kết nối Gemini / OpenAI / Claude) | Hỗ trợ sẵn **Streaming UI**, **Tool Calling**, và **Structured Output (Zod)** — cực hợp để làm **Ghost Task Detector** (bóc tách email/ghi chú thành JSON task chuẩn xác) và **Personal Brand Engine** (soạn thảo theo giọng văn). |
| **Background Jobs (Phase 2)** | **Inngest** hoặc **Trigger.dev** | Dùng khi lên **Proactive Co-pilot** (quét lịch/email định kỳ, Context-Aware Nudges) và **OmniFlow Automation** mà không cần tự quản lý server queue. |
| **Deploy & Hosting** | **Vercel** (hoặc Cloudflare/Railway) | `git push` là tự deploy, có preview link cho từng PR — bỏ hoàn toàn quy trình nén zip upload tay lên cPanel/Passenger. |
| **Testing** | **Vitest + Playwright** | Test tự động phân quyền/cô lập dữ liệu giữa các Workspace và luồng E2E trên trình duyệt. |

### Tại sao chọn TypeScript-first cho MVP thay vì tách Backend Python ngay?
* Theo phân tích của NomadX & Modern AI Guide (2026): *"Add Python only when you need it."*
* Với giai đoạn MVP (Chat, RAG văn bản, bóc tách Ghost Tasks, quản lý Workspace), TypeScript + Vercel AI SDK đã xử lý trọn vẹn. Dùng 1 ngôn ngữ giảm 50% độ phức tạp cấu hình, tránh lỗi lệch API contract giữa FE và BE, giúp team ship nhanh gấp đôi (phù hợp mục tiêu ra mắt nhanh trong 1–2 tuần).

---

## 2. Phương án thay thế (Nếu team mạnh Python hơn TypeScript)

Nếu team bạn có thế mạnh về Python hoặc muốn làm sớm các luồng AI agent phức tạp (nhiều bước, chạy lâu quá timeout của serverless, parse PDF nặng, phân tích dữ liệu *Data Horizon*):
* **Frontend:** Next.js (App Router) + Tailwind + shadcn/ui
* **Backend & AI Service:** FastAPI (Python 3.12) + Pydantic + SQLAlchemy/Alembic (+ LangGraph ở Phase 2 cho OmniFlow)
* **Database & Auth:** Vẫn dùng Supabase (PostgreSQL + `pgvector` + Auth)
* **Deploy:** Frontend trên Vercel, Backend FastAPI trên Railway / Render / Modal.

*(Lưu ý: Bạn hoàn toàn có thể bắt đầu bằng **Phương án 1** cho MVP, rồi đến Phase 2 mới tách thêm FastAPI làm AI Worker đọc chung PostgreSQL Supabase khi thực sự cần — không phải đập đi xây lại.)*

---

## 3. Hai nguyên tắc kiến trúc sống còn cho riêng TheOmnexOS

1. **Cô lập Multi-Workspace ở tầng Database, KHÔNG dựa vào Prompt AI (Prodinit, 2026):**
   * Tuyệt đối không chỉ nhắc AI trong system prompt kiểu *"chỉ dùng tài liệu của Workspace A"*. Mọi truy vấn dữ liệu và tìm kiếm `pgvector` phải bị khóa cứng theo `workspace_id` bằng **PostgreSQL Row Level Security (RLS)** và lấy danh tính user từ JWT ở server.
2. **Cẩn thận bẫy `service_role` key của Supabase (Verel Systems, 2026):**
   * Không dùng `service_role` key cho các request thông thường của người dùng vì nó sẽ bỏ qua RLS. Hãy truyền access token của user để RLS tự động bảo vệ dữ liệu từng Workspace, và viết sẵn test âm (đăng nhập Workspace A, thử truy vấn dữ liệu Workspace B → phải trả về rỗng).

---

## 4. Nguồn tham khảo (thu thập qua `agent-reach`)
1. **NomadX (08/10/2026)** — *Best Tech Stack for an AI SaaS MVP in 2026*: https://nomadx.ae/blog/best-tech-stack-ai-saas-mvp-2026/
2. **Verel Systems (30/09/2026)** — *Next.js, FastAPI, Supabase and LangGraph: An AI SaaS Stack and 8-Week Build Plan*: https://verelsystems.com/en/blog/ai-saas-tech-stack-2026
3. **Prodinit (02/11/2026)** — *Multi-Tenant AI Architecture for SaaS Products*: https://prodinit.com/blog/multi-tenant-saas-ai-architecture
4. **Modern AI Guide** — *Stack Selection (TypeScript-first vs Python-first)*: https://modernaiguide.dev/docs/solo/solo-stack-selection
