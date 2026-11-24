# TheOmnexOS — Company Brain & Proactive AI Operating System

> Hệ điều hành AI chủ động cho công việc cá nhân, đội nhóm và doanh nghiệp B2B — kết nối dữ liệu rời rạc, tri thức nội bộ và quy trình vận hành thành một lớp trí tuệ thống nhất.

---

## 1. Chỉ mục tài liệu dự án (`docs/`)

| Tài liệu | Nội dung chính |
| :--- | :--- |
| [TÍNH NĂNG.md](./docs/T%C3%8DNH%20N%C4%82NG.md) | Định vị sản phẩm, 4 phân hệ cốt lõi, giải pháp theo vai trò/ngành nghề, kiến trúc Marketing Website & Core Web App. |
| [DE_XUAT_TECH_STACK_THEOMNEXOS.md](./docs/DE_XUAT_TECH_STACK_THEOMNEXOS.md) | Đề xuất Tech Stack hiện đại (TypeScript-first) cho MVP Web App, phương án thay thế và nguyên tắc bảo mật Multi-Workspace. |
| [KE_HOACH_TRIEN_KHAI_1_TUAN_THEOMNEXOS.md](./docs/KE_HOACH_TRIEN_KHAI_1_TUAN_THEOMNEXOS.md) | Kế hoạch tinh gọn phạm vi và lộ trình 7 ngày ra mắt bản MVP chạy thật (viết theo ngôn ngữ dễ hiểu cho cả non-tech). |
| [DANH_GIA_MVP_THEOMNEXOS.md](./docs/DANH_GIA_MVP_THEOMNEXOS.md) | Đánh giá ưu/nhược điểm của codebase cũ (`TheOmnexOS_old`) và bài học rút ra trước khi xây mới. |
| [skill-routing.md](./.agents/rules/skill-routing.md) | Quy tắc tự động ánh xạ global skills & chuẩn kiến trúc cho AI coding agent trong repo. |

---

## 2. Tóm tắt Tính năng & Định vị sản phẩm
*(Chi tiết: [docs/TÍNH NĂNG.md](./docs/T%C3%8DNH%20N%C4%82NG.md))*

* **Định vị**: Lớp trí tuệ kết nối bên trên các công cụ làm việc sẵn có, phục vụ cả **Cá nhân / Freelancer / Solopreneur** lẫn **Đội ngũ & Doanh nghiệp B2B** (Agencies, B2B Sales, Local Brands, MMO/Digital, Enterprise).
* **4 Trụ cột kiến trúc**:
  1. **Nexus Enterprise / Personal & Team Brain**: Không gian điều hành trung tâm & **Multi-Workspace Isolation** (tách biệt hoàn toàn dữ liệu, giọng văn theo từng dự án/khách hàng).
  2. **Proactive Co-pilot**: AI chủ động nhắc việc theo ngữ cảnh (*Context-Aware Nudges*) và phát hiện việc bị bỏ quên trong email/tin nhắn (*Ghost Task Detector*).
  3. **OmniFlow Suite**: Tự động hóa quy trình làm việc, cài đặt nhanh 60s (*Zero-Setup*), hướng tới hệ sinh thái *1-Click Playbooks & Micro-Agents*.
  4. **Core Shield & Data Horizon**: Bảo mật phân quyền (RBAC, hướng tới SOC 2 / Private Vault) và phân tích hiệu suất, ROI theo thời gian thực.
* **2 Khu vực ứng dụng**:
  * **Marketing Website (Public)**: `/`, `/product/*`, `/marketplace`, `/solutions/*`, `/pricing`, `/docs`.
  * **Core Web App**: `/onboarding` (cài đặt nhanh 60s) và `/workspace` (*Command Center*, *Workspace Switcher*, *Brain Vault*, *Automations*, *Analytics*).

---

## 3. Đề xuất Tech Stack & Nguyên tắc kiến trúc
*(Chi tiết: [docs/DE_XUAT_TECH_STACK_THEOMNEXOS.md](./docs/DE_XUAT_TECH_STACK_THEOMNEXOS.md))*

Team thống nhất **không tiếp tục dùng codebase cũ** (`/TheOmnexOS_old/`, đã được `.gitignore`), mà xây mới hoàn toàn theo kiến trúc **TypeScript-first** để đi từ Phase 1 (MVP) lên Phase 2 (Product) đơn giản và nhanh nhất:

| Tầng (Layer) | Công nghệ lựa chọn | Vai trò trong TheOmnexOS |
| :--- | :--- | :--- |
| **Framework (FE + BE)** | **Next.js (App Router) + TypeScript** | Gộp chung Marketing Website (SSR chuẩn SEO) và Core Web App (`/onboarding`, `/workspace`) trong 1 repo duy nhất. |
| **UI & Styling** | **Tailwind CSS + shadcn/ui** | Giao diện **Dark Mode + Purple/Violet** hiện đại, tái sử dụng component chuẩn (Sidebar, Workspace Switcher, Command Palette). |
| **Database + Vector + Auth** | **Supabase (PostgreSQL + `pgvector` + RLS + Auth + Storage)** | All-in-one: Auth 1-click (Google/Microsoft), **Row Level Security (RLS)** cô lập dữ liệu Multi-Workspace, `pgvector` cho Brain Vault (RAG), Storage lưu file. |
| **ORM & Migration** | **Drizzle ORM** | Quản lý schema (`workspaces`, `knowledge_items`, `tasks`, `flows`) type-safe 100% và migration an toàn. |
| **AI Layer** | **Vercel AI SDK** | Streaming UI, Tool Calling, và **Structured Output (Zod)** cho Ghost Task Detector & Personal Brand Engine (dễ đổi model Gemini / OpenAI / Claude). |
| **Background Jobs (Phase 2)** | **Inngest** hoặc **Trigger.dev** | Xử lý tác vụ chạy ngầm/định kỳ cho Proactive Co-pilot & OmniFlow. |
| **Testing** | **Vitest + Playwright** | Test cô lập dữ liệu Workspace (unit/integration) và luồng E2E trên trình duyệt. |

### Nguyên tắc bảo mật sống còn
1. **Cô lập Multi-Workspace ở tầng Database, KHÔNG dựa vào Prompt AI**: Mọi truy vấn dữ liệu và tìm kiếm `pgvector` phải khóa cứng theo `workspace_id` bằng **PostgreSQL RLS** và JWT đã xác thực ở server.
2. **Bảo vệ `service_role` key**: Không dùng `service_role` key cho request người dùng thông thường (vì sẽ bỏ qua RLS); luôn chuyển tiếp session/token của user để RLS có hiệu lực.

---

## 4. Kế hoạch triển khai MVP tối giản trong 1 tuần
*(Chi tiết: [docs/KE_HOACH_TRIEN_KHAI_1_TUAN_THEOMNEXOS.md](./docs/KE_HOACH_TRIEN_KHAI_1_TUAN_THEOMNEXOS.md))*

* **Phạm vi giữ lại (chạy thật end-to-end)**:
  * Trang giới thiệu & Đăng nhập/Đăng ký $\rightarrow$ Luồng **Onboarding 60s** tạo Workspace đầu tiên.
  * **Multi-Workspace Isolation**: Tạo và chuyển đổi nhiều không gian dự án/khách hàng tách biệt dữ liệu.
  * **Brain Vault (tối giản)**: Dán ghi chú / tải file `.txt`, `.md` và thiết lập giọng văn riêng cho từng Workspace.
  * **Command Center & Ghost Task Detector**: Bảng đầu việc + khung dán email/tin nhắn/ghi chú họp để AI tự bóc tách việc bị bỏ quên thành Task và soạn nháp phản hồi đúng giọng văn.
* **Tạm dời sang Phase 2**: OAuth đồng bộ thật với Google/Slack/Jira/Asana, Voice-first Mobile, Local-First/iCloud sync, Marketplace thanh toán thật và biểu đồ dự báo ML phức tạp.
* **Lộ trình 7 ngày tóm tắt**:
  * **Ngày 1**: Khởi tạo khung Next.js + shadcn/ui + Supabase Auth & thiết lập bảo mật nền tảng.
  * **Ngày 2**: Thiết kế 3 bảng dữ liệu cốt lõi (`workspaces`, `knowledge_items`, `tasks`) + bật PostgreSQL RLS cô lập từng user/workspace.
  * **Ngày 3**: Xây luồng `/onboarding` 60s (tạo Workspace đầu tiên + chọn giọng văn + dữ liệu mẫu).
  * **Ngày 4**: Tích hợp Vercel AI SDK cho **Ghost Task Detector** (trích xuất task JSON) và **AI Draft** theo ngữ cảnh Workspace.
  * **Ngày 5 – 6**: Hoàn thiện giao diện `/workspace` (Workspace Switcher, Command Center, Brain Vault, Workspace Settings).
  * **Ngày 7**: Kiểm thử toàn bộ hành trình (đăng ký $\rightarrow$ onboarding $\rightarrow$ chuyển workspace $\rightarrow$ test cô lập dữ liệu $\rightarrow$ gọi AI) và deploy bản live.

---

## 5. Lộ trình phát triển Infrastructure riêng (3 nấc)

Nhờ stack **Next.js + Drizzle + PostgreSQL/`pgvector` + Vercel AI SDK** hoàn toàn mở và ít vendor lock-in, dự án có thể chủ động chuyển sang hạ tầng riêng theo **3 nấc** tương ứng với quy mô khách hàng:

### Nấc 1: Tự chủ hạ tầng gọn nhẹ & tiết kiệm nhất (VPS + Docker + PaaS mã nguồn mở)
*Phù hợp khi bắt đầu có người dùng thật, cần tối ưu chi phí cloud hoặc đặt server tại Việt Nam/Singapore để kiểm soát dữ liệu.*
* **Quản trị deploy**: Thuê VPS mạnh (Hetzner, DigitalOcean, hoặc VPS VN) và cài **Coolify** hoặc **Dokploy** (giữ trải nghiệm `git push` tự deploy như Vercel).
* **Đóng gói Docker**:
  * **App**: Next.js build chế độ `output: 'standalone'`.
  * **Database & Vector**: Self-hosted Supabase (Docker) hoặc PostgreSQL + `pgvector` thuần (chỉ cần đổi `DATABASE_URL`).
  * **Storage & Queue**: **MinIO** (thay S3) + **Redis / BullMQ** (thay Inngest/Trigger.dev cho OmniFlow).
  * **AI Gateway**: **LiteLLM Proxy** (quản lý quota theo Workspace, tự fallback model, dễ cắm thêm model AI tự host qua **vLLM / Ollama**).

### Nấc 2: Hạ tầng Cloud riêng chuẩn B2B Enterprise (AWS / GCP + Terraform)
*Phù hợp khi bán gói Team/Enterprise cần cam kết SLA cao, tuân thủ **Core Shield / SOC 2** và tách mạng riêng.*
* **Compute**: Chạy container trên **AWS ECS Fargate** hoặc **Google Cloud Run** (tự scale theo tải, ít gánh nặng vận hành hơn Kubernetes).
* **Database**: **AWS RDS** hoặc **Cloud SQL (PostgreSQL + `pgvector`)** có backup tự động, mã hóa ổ đĩa và Data Residency theo khu vực.
* **Bảo mật & Mạng**: Cloudflare WAF ở lớp ngoài, toàn bộ DB và AI Worker nằm trong **Private VPC**, quản lý khóa mã hóa qua KMS.
* **IaC**: Dùng **Terraform** quản lý toàn bộ hạ tầng bằng code để dễ nhân bản Staging/Production.

### Nấc 3: Triển khai riêng cho tập đoàn (BYOC / On-Premise)
*Chỉ triển khai khi có hợp đồng Enterprise lớn yêu cầu dữ liệu không rời khỏi hạ tầng nội bộ của khách hàng:*
* Đóng gói toàn bộ hệ thống (Next.js + Worker + PostgreSQL/`pgvector` + LiteLLM/vLLM) thành **Helm Chart (Kubernetes)** hoặc **Docker bundle** để cài đặt trực tiếp vào VPC riêng của khách hàng.

> **Nguyên tắc chống Vendor Lock-in từ Phase 1**: Viết toàn bộ truy vấn DB qua **Drizzle ORM + SQL chuẩn** và gọi AI qua **Vercel AI SDK** (open-source), hạn chế phụ thuộc sâu vào các tính năng độc quyền của Vercel hay Supabase Edge Functions để sẵn sàng đóng gói Docker chuyển hạ tầng bất cứ lúc nào.
