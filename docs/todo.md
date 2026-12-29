# TheOmnexOS — Product & Engineering TODO Roadmap

> **Last updated:** 2026-12-12
> **Vision:** Phát triển **TheOmnexOS** thành **Private Active 2nd Brain** — *"One proactive brain. Zero missed work."*
> **Reference Studies:** [Obsidian](./competitor-studies/obsidian.md) · [Google NotebookLM](./competitor-studies/notebooklm.md) · [Direct Competitors Overview](./competitor-studies/direct-competitors-overview.md)

---

## 0. Standout / Differentiator Features (Mũi nhọn tạo khác biệt)

> Mục tiêu: Các tính năng **demo được trong 10 giây**, tận dụng trực tiếp hạ tầng Brain Vault Rules + Isolated Workspaces, và khó bị Obsidian / NotebookLM / Fyxer / Superhuman copy nhanh.

- [ ] **#1 Live Policy & Commitment Firewall *(Ưu tiên số 1 — Primary Wedge)***:
  - *"Grammarly cho chính sách & lời hứa"* ngay trong `DraftComposer` khi user (hoặc AI) soạn reply.
  - Tự động soi từng câu đối chiếu với **Approved Brain Vault Rules** của workspace:
    - 🔴 **Policy Violation Alert**: Gạch chân câu vi phạm SOP (vd hứa hoàn tiền khi chưa xác minh Transaction ID / chưa có Finance duyệt) kèm trích dẫn rule gốc + nút **1-click Rewrite đúng chính sách**.
    - 🟡 **Outbound Commitment Capture**: Phát hiện lời hứa mới user vừa gõ (vd *"sẽ gửi báo giá trước Thứ Sáu"*) và gợi ý 1-click thêm vào To-do / Promise Ledger.
- [ ] **#2 Two-Way Promise Ledger ("I Owe Them" vs. "Waiting On Them")**:
  - Tách mọi cam kết trong workspace thành 2 sổ cái sống: việc *mình nợ họ* (kèm đếm ngược SLA) và việc *họ nợ mình* (tự đếm số ngày im lặng + nút **1-click Nudge Draft**).
- [ ] **#3 Cross-Doc Conflict & Contradiction Radar**:
  - Mở rộng engine Conflict Detection hiện tại để quét chéo toàn bộ Brain Vault + Threads + hợp đồng mới: tự chỉ ra điểm đá nhau (vd hợp đồng Net-45 mâu thuẫn Pricing Policy Net-15) và cho chọn **Keep Old / Replace with New / Flag for Escalation**.
- [ ] **#4 Visual Privacy Shield**:
  - Hiển thị trực quan trên UI lớp che thông tin nhạy cảm (`[CLIENT_1]`, `[AMOUNT_1]`, `[SECRET_1]`) trước khi gửi qua AI + công tắc 1-click chuyển workspace sang **Local Ollama**.

---

## 1. Proactive Intelligence (Chủ động hóa hệ thống — giữ nguyên Human-in-the-Loop)

> **Nguyên tắc vàng:** Hệ thống tự làm sẵn 90% ở nền trước khi user mở màn hình, nhưng luôn dừng ở cửa duyệt (1-click Approve) — tuyệt đối không auto-send hay tự thực thi hành động rủi ro.

### P0 — Proactive v1 (Làm ngay, không cần OAuth)
- [ ] **Proactive Briefing Strip**: Thanh/hộp tóm tắt đầu workspace gom 3 thứ cần xử lý ngay:
  - Task đến hạn hôm nay / quá hạn trong 24h tới
  - Ghost Tasks mới chờ Accept + Brain Vault Rules chờ duyệt / đang bị Conflict
  - Thread đang mở quá 3 ngày chưa có phản hồi
- [ ] **Zero-Click Auto-Analyze Brain Vault**: Khi user thêm/upload tài liệu mới vào Brain Vault, tự động chạy `Analyze SOPs` ở nền và hiện badge số rule mới + cảnh báo conflict (vẫn giữ mặc định `is_active = false`).
- [ ] **Zero-Click Pre-Draft**: Ngay khi trích xuất xong Ghost Tasks cho một thread mới, tự động soạn sẵn bản nháp đầu tiên bám sát Approved Brain Vault Rules để user mở ra là có sẵn draft để duyệt.
- [ ] **Follow-Up Nudge Detector**: Theo dõi các thread chưa `Resolved` hoặc task `follow_up` quá 3–5 ngày im lặng → gợi ý 1-click soạn bản nháp nhắc nhẹ.
- [ ] **Draft Placeholder Warnings** *(học từ Superhuman)*: Cảnh báo rõ nếu bản nháp có dữ kiện còn thiếu (vd `[Transaction ID]`, ngày giờ chưa chốt) để AI không tự bịa số liệu.

### P1 — Proactive 24/7 (Live Capture & Cross-Thread Intelligence)
- [ ] **Gmail / Outlook OAuth Integration**: Chỉ xin quyền `read` + `create draft` (không auto-send); webhook/cron tự động hút thread mới → chạy Ghost Task Detector + Pre-draft.
- [ ] **Google Calendar / Outlook Calendar Sync**: Đồng bộ deadline task đã Accept & kiểm tra trùng lịch trước khi chốt hẹn trong draft.
- [ ] **Morning Briefing Digest**: Cron chạy theo timezone của user (vd 8:00 AM) tổng hợp việc cần ưu tiên trong ngày.
- [ ] **SLA & Deadline Escalation Radar**: Kết hợp rule `sla_deadline` và `escalation_rule` trong Brain Vault với `tasks` để cảnh báo sớm trước khi vỡ SLA và gợi ý chuyển đúng `defaultOwner`.
- [ ] **Cross-Thread Memory Alert**: Khi có email mới từ cùng 1 khách hàng/dự án trong workspace, tự hiện nhắc nhở các cam kết/task cũ còn mở.
- [ ] **Self-Learning Rules**: Phát hiện các chỉnh sửa lặp lại của user trên Draft/Task và chủ động đề xuất lưu thành Brain Vault Rule (user bấm Approve để kích hoạt).

---

## 2. Active 2nd Brain — Ingestion & Retrieval (Vượt Obsidian & NotebookLM)

- [ ] **Frictionless Multi-Format Ingestion**: Hỗ trợ upload trực tiếp **PDF, Markdown (`.md` từ Obsidian), Word (`.docx`), URL, Google Docs** vào Brain Vault (không chỉ paste text tay).
- [ ] **Markdown Export (Zero Lock-in)**: Cho phép export toàn bộ Brain Vault docs & rules ra `.md` để tạo niềm tin tuyệt đối như Obsidian.
- [ ] **Workspace Brain Search (`Cmd+K` Ask Vault)**: Cho phép hỏi-đáp trực tiếp trên toàn bộ Brain Vault + Threads + To-do trong cùng workspace, trả lời kèm **trích dẫn bấm nhảy thẳng tới câu gốc** *(học chuẩn UX từ NotebookLM)*.

---

## 3. Privacy-First RAG & Sovereign AI (Không lộ dữ liệu cho Closed-Source Models)

### Lớp 1 — Database & Vector Isolation
- [ ] **Supabase `pgvector` + PostgreSQL RLS**: Lưu toàn bộ vector embeddings ngay trong Postgres nội bộ khóa theo `workspace_id` (không đẩy dữ liệu sang vector DB bên thứ 3).
- [ ] **Context Minimization**: Chỉ trích đúng 3–5 chunk liên quan + Approved Rules thay vì gửi toàn bộ file dài sang LLM.
- [ ] **Open-Source Embeddings**: Hỗ trợ embedding model mã nguồn mở (vd `BGE-M3` / `Nomic Embed`) để ngay cả bước tạo vector cũng không cần gọi API closed-source.

### Lớp 2 — Bảo vệ dữ liệu trước khi rời server
- [ ] **PII & Secret Redaction / Re-hydration**: Tự động ẩn danh thông tin nhạy cảm (`[CLIENT_1]`, `[EMAIL_1]`, `[AMOUNT_1]`, `[SECRET_1]`) trước khi gửi sang LLM và tự khôi phục lại trên server sau khi nhận kết quả.
- [ ] **Document-Level AI Scope Flag**: Cho phép gắn quyền AI trên từng tài liệu Brain Vault:
  - `Allow Cloud AI`
  - `Private / Local AI only`
  - `Reference only (No AI)`

### Lớp 3 — Open-Weight & Local Model Routing (Privacy Modes theo Workspace)
- [ ] **Chuyển khỏi Gemini Free Tier khi có khách trả phí**: Nâng cấp default cloud lên **Paid Zero-Data-Retention (ZDR) API** (cam kết pháp lý không dùng dữ liệu để train model).
- [ ] **BYO Local / Open-Weight Endpoint (Ollama / vLLM / LM Studio)**: Thêm cấu hình trong Workspace Settings cho phép user cắm trực tiếp model mã nguồn mở chạy local (`localhost:11434`) hoặc endpoint OpenAI-compatible riêng.
- [ ] **Private Open-Weight Cloud (Gói Team / Enterprise)**: Self-host **Qwen / Llama / Mistral** trên GPU/VPC riêng biệt — 0% dữ liệu đi qua OpenAI, Google, hay Anthropic.
