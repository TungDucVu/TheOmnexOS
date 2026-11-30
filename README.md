# TheOmnexOS — Company Brain & Proactive AI Operating System

> Hệ điều hành AI chủ động cho công việc cá nhân, đội nhóm và doanh nghiệp B2B — kết nối dữ liệu rời rạc, tri thức nội bộ và quy trình vận hành thành một lớp trí tuệ thống nhất.

**Last updated:** November 30, 2026 — 18:24 (UTC+5:30)

---

## 1. Trạng thái triển khai hiện tại (MVP v1)

Ứng dụng chính nằm trong thư mục [`TheOmnexOS/`](./TheOmnexOS) (Next.js 16.4.6 App Router + TypeScript + Tailwind CSS v4 + shadcn/ui + Supabase RLS + Drizzle ORM + Vercel AI SDK + Vitest).

### Đã hoàn thiện & kiểm chứng
- **Public Marketing & Legal**: Trang chủ `/`, `/contact`, `/investors`, `/pricing`, `/about`, `/docs`, `/terms` (bản Terms of Service chuẩn Google OAuth & MVP AI notice), `sitemap.ts` (19 routes), `robots.ts`, Microsoft Clarity.
- **Authentication & Onboarding 60s**: Email + Password & Google OAuth (`/login`, `/signup` với tự động cập nhật trạng thái xác thực email cross-tab), `/onboarding` hỗ trợ tạo Workspace, chọn giọng văn, tải file cục bộ (`.md`, `.txt`, `.csv`, `.json`) và chọn 3 starter guidelines lưu riêng vào Brain Vault.
- **Core Workspace (`/[slug]/[section]`)**: Multi-Workspace Isolation, Incoming Threads + Manual Capture, Brain Vault, To-do & Month Calendar, AI Reply Drafting theo ngữ cảnh Workspace.
- **Ghost Task Scanner v1 (P0–P3 Production-Hardened)**:
  - **Bảo mật & Evidence Integrity**: Bọc input trong `<untrusted_source_content>` chống prompt injection, lọc injection artifact, đối chiếu verbatim `sourceSnippet` phía server (hạ `confidence → needs_review` nếu không khớp), rate limiter phân tán trên Postgres có chế độ **fail-closed** ở production (`public.api_rate_limits` + `check_api_rate_limit`).
  - **Extraction Intelligence**: Phân loại `itemType` (`task | follow_up | event | commitment`), bảo toàn điều kiện (`isConditional`, `conditionTrigger`), nhận diện deadline tương đối & theo sự kiện (`rawDeadlineText`, `normalizedDueIso`, `deadlineCertainty`), và `confidenceBreakdown`.
  - **Persistent Reconciliation & Smart Deduplication**: Tách riêng `public.ghost_task_candidates` khỏi `public.tasks`, giữ bất biến `original_title`/`original_snippet`, không gộp các đầu việc khác hành động hoặc khác người nhận (`Review` vs `Send`, `Alice` vs `Bob`), không hồi sinh task đã Dismiss khi quét lại, và **Accept / Unaccept nguyên tử, idempotent** qua Postgres RPC (`accept_ghost_candidate`, `unaccept_ghost_candidate`).
- **Database & Migrations (đã áp dụng live trên Supabase)**:
  - `0000_init_rls.sql`: `workspaces`, `knowledge_items`, `tasks` + RLS.
  - `0001_ghost_task_candidates_rls.sql`: `ghost_task_candidates` + RLS.
  - `0002_ghost_tasks_hardening_rls.sql`: partial unique indexes, atomic Accept/Unaccept RPCs (`SECURITY INVOKER`), và Postgres rate limiting.
- **Kiểm thử & Đánh giá**:
  - **Deterministic Tests (`npm test`)**: **7/7 test files, 29/29 tests pass** (cô lập workspace, mocked-Gemini API route, fail-closed rate limit, schema, dedup & reconciliation regression).
  - **Live Gemini Evaluation (50/50 email cố định, Free Tier `gemini-flash-lite-latest`)**: **100.0% precision**, **100.0% recall**, **97.9% owner accuracy**, **100.0% deadline/conditional/verbatim snippet validity**, **7/7 negative FYI clean**, **7/7 prompt injection blocked** (lưu tại `TheOmnexOS/scripts/eval-results.json`).

### Lệnh phát triển nhanh (`TheOmnexOS/`)
```bash
cd TheOmnexOS
npm run dev                                              # Chạy dev server (localhost:3000)
npm test                                                 # Chạy 29 deterministic unit/regression tests
npx tsc --noEmit && npm run lint && npm run build        # Kiểm tra type, lint và build production
npx tsx scripts/eval-ghost-tasks.ts --delay-ms=5500      # Chạy / resume bộ eval live 50 email
```

---

## 2. Tech Stack & Nguyên tắc kiến trúc

Team **không tiếp tục dùng codebase cũ** (`/TheOmnexOS_old/`, đã được `.gitignore`), mà xây mới hoàn toàn theo kiến trúc **TypeScript-first**:

| Tầng (Layer) | Công nghệ lựa chọn | Vai trò trong TheOmnexOS |
| :--- | :--- | :--- |
| **Framework (FE + BE)** | **Next.js 16 (App Router) + TypeScript** | Gộp chung Marketing Website (SSR chuẩn SEO) và Core Web App (`/onboarding`, `/[slug]/[section]`) trong 1 repo duy nhất. |
| **UI & Styling** | **Tailwind CSS v4 + shadcn/ui** | Giao diện **Dark Mode + Purple/Violet** hiện đại, tái sử dụng component chuẩn (Sidebar, Workspace Switcher, Command Palette). |
| **Database + Vector + Auth** | **Supabase (PostgreSQL + `pgvector` + RLS + Auth)** | Auth (Email/Google OAuth), **Row Level Security (RLS)** cô lập dữ liệu Multi-Workspace, atomic RPCs, Postgres rate limiting, `pgvector` cho RAG Phase 2. |
| **ORM & Migration** | **Drizzle ORM + SQL Migrations** | Quản lý schema (`workspaces`, `knowledge_items`, `tasks`, `ghost_task_candidates`, `api_rate_limits`) type-safe và migration idempotent. |
| **AI Layer** | **Vercel AI SDK + Google Gemini (`@ai-sdk/google`)** | Streaming UI và **Structured Output (Zod)** cho Ghost Task Detector & Reply Drafting (dễ đổi model qua biến `GEMINI_MODEL`). |
| **Testing & Evals** | **Vitest + Resumable 50-Email Eval Harness** | Test cô lập dữ liệu, mocked-Gemini API routes, reconciliation regression và eval live có lưu tiến độ. |

### Nguyên tắc bảo mật sống còn
1. **Cô lập Multi-Workspace ở tầng Database, KHÔNG dựa vào Prompt AI**: Mọi truy vấn dữ liệu, RPC (`SECURITY INVOKER`) và tìm kiếm phải khóa cứng theo `workspace_id` bằng **PostgreSQL RLS** và JWT đã xác thực ở server.
2. **Bảo vệ `service_role` key**: Không dùng `service_role` key cho request người dùng thông thường (vì sẽ bỏ qua RLS); luôn chuyển tiếp session/token của user để RLS có hiệu lực.

---

## 3. Lộ trình phát triển Infrastructure riêng (3 nấc)

Nhờ stack **Next.js + Drizzle + PostgreSQL/`pgvector` + Vercel AI SDK** hoàn toàn mở và ít vendor lock-in, dự án có thể chủ động chuyển sang hạ tầng riêng theo **3 nấc** tương ứng với quy mô khách hàng:

### Nấc 1: Tự chủ hạ tầng gọn nhẹ & tiết kiệm nhất (VPS + Docker + PaaS mã nguồn mở)
*Phù hợp khi bắt đầu có người dùng thật, cần tối ưu chi phí cloud hoặc đặt server tại Việt Nam/Singapore để kiểm soát dữ liệu.*
* **Quản trị deploy**: Thuê VPS mạnh (Hetzner, DigitalOcean, hoặc VPS VN) và cài **Coolify** hoặc **Dokploy** (giữ trải nghiệm `git push` tự deploy như Vercel).
* **Đóng gói Docker**:
  * **App**: Next.js build chế độ `output: 'standalone'`.
  * **Database & Vector**: Self-hosted Supabase (Docker) hoặc PostgreSQL + `pgvector` thuần (chỉ cần đổi `DATABASE_URL`).
  * **Storage & Queue**: **MinIO** (thay S3) + **Redis / BullMQ** (cho OmniFlow background jobs).
  * **AI Gateway**: **LiteLLM Proxy** (quản lý quota theo Workspace, tự fallback model, dễ cắm thêm model AI tự host qua **vLLM / Ollama**).

### Nấc 2: Hạ tầng Cloud riêng chuẩn B2B Enterprise (AWS / GCP + Terraform)
*Phù hợp khi bán gói Team/Enterprise cần cam kết SLA cao, tuân thủ **Core Shield / SOC 2** và tách mạng riêng.*
* **Compute**: Chạy container trên **AWS ECS Fargate** hoặc **Google Cloud Run**.
* **Database**: **AWS RDS** hoặc **Cloud SQL (PostgreSQL + `pgvector`)** có backup tự động, mã hóa ổ đĩa và Data Residency theo khu vực.
* **Bảo mật & Mạng**: Cloudflare WAF ở lớp ngoài, toàn bộ DB và AI Worker nằm trong **Private VPC**, quản lý khóa mã hóa qua KMS.
* **IaC**: Dùng **Terraform** quản lý toàn bộ hạ tầng bằng code để dễ nhân bản Staging/Production.

### Nấc 3: Triển khai riêng cho tập đoàn (BYOC / On-Premise)
*Chỉ triển khai khi có hợp đồng Enterprise lớn yêu cầu dữ liệu không rời khỏi hạ tầng nội bộ của khách hàng:*
* Đóng gói toàn bộ hệ thống (Next.js + Worker + PostgreSQL/`pgvector` + LiteLLM/vLLM) thành **Helm Chart (Kubernetes)** hoặc **Docker bundle** để cài đặt trực tiếp vào VPC riêng của khách hàng.

> **Nguyên tắc chống Vendor Lock-in từ Phase 1**: Viết toàn bộ truy vấn DB qua **Drizzle ORM + SQL chuẩn** và gọi AI qua **Vercel AI SDK** (open-source), hạn chế phụ thuộc sâu vào các tính năng độc quyền của Vercel hay Supabase Edge Functions để sẵn sàng đóng gói Docker chuyển hạ tầng bất cứ lúc nào.
