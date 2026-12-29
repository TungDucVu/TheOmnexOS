
# Roadmap: TheOmnexOS — Active 2nd Brain

> **Định vị cốt lõi:** Không làm "Obsidian thứ 2" (kho ghi chú thụ động) hay "NotebookLM thứ 2" (phòng đọc tách rời vận hành).  
> **TheOmnexOS = Active 2nd Brain:** `Nhớ (Vault) → Hiểu luật (Rules) → Bắt việc (Ghost Tasks) → Hành động (To-do & Drafts)`.

---

## Nguyên tắc build xuyên suốt (Guardrails)

1. **Human-in-the-loop mặc định:** Rule mới rút ra luôn ở trạng thái `is_active = false` chờ user duyệt; Ghost Task chỉ hiện dạng `Accept / Dismiss`; Draft không bao giờ auto-send.
2. **Mọi khẳng định đều có trích dẫn:** Bắt buộc gắn **verbatim highlight** bấm nhảy tới đúng câu gốc trong tài liệu hoặc email.
3. **Cách ly cứng theo workspace:** Sử dụng **PostgreSQL RLS** để tách biệt hoàn toàn bộ nhớ, giọng văn, SOP và lịch sử của từng công ty/khách hàng.
4. **Chống ảo giác trước khi mở rộng:** Luôn gắn cờ **Conflict** (mâu thuẫn giữa 2 nguồn) và **Stale** (tri thức lỗi thời) thay vì để AI tự chọn bừa.

---

## NOW — Mốc 1: Khóa vòng khép kín (Memory-to-Execution MVP)

**Mục tiêu:** Chứng minh 1 luồng giá trị sắc nét nhất trên dữ liệu thật của design partners/khách hàng trả tiền đầu tiên — nạp tài liệu, rút SOP, bắt việc có trích dẫn, chống mâu thuẫn.

### Tính năng ưu tiên (P0)

- **Frictionless Ingestion (Nạp tri thức không ma sát):**
    - Hỗ trợ upload PDF, Word, Markdown (`.md` từ Obsidian), Google Docs, URL vào **Brain Vault**
    - Tự động phân tích và đề xuất danh sách SOP/luật vận hành ngay trong vòng ~10 giây.
- **Brain Vault Rule Engine:**
    - Chuyển tài liệu thành rule vận hành sống, mặc định `is_active = false` cho đến khi user bấm duyệt.
    - Áp dụng trực tiếp các rule đã duyệt vào quy trình tạo bản nháp và kiểm duyệt công việc.
- **Cross-doc Conflict Detection & Stale Badge:**
    - Tự động phát hiện và cảnh báo khi 2 tài liệu đá nhau (ví dụ: chính sách hoàn tiền 14 ngày vs. 30 ngày).
    - Gắn nhãn **Stale Badge** khi tài liệu gốc bị chỉnh sửa hoặc có phiên bản mới.
- **Ghost Tasks → To-do → Draft Reply:**
    - Rút trích **Ghost Tasks** (việc ngầm) kèm trích dẫn gốc + owner → user bấm **Accept / Dismiss** → chuyển thẳng thành **To-do**.
    - Tạo **Draft reply** bám sát chính sách đã duyệt trong Brain Vault.
- **Multi-Workspace Isolation:**
    - Triển khai **PostgreSQL RLS** tách cứng dữ liệu, SOP và giọng văn giữa các workspace.

### Tiêu chí hoàn thành (DoD)

- Nạp 1 tài liệu vào Vault và xuất hiện rule đề xuất trong ≤ 10 giây.
- Phát hiện chính xác các ca mâu thuẫn cơ bản trên bộ test nội bộ (golden dataset).
- 100% Ghost Task và Rule đều có verbatim highlight bấm về đúng nguồn.
- Không xảy ra rò rỉ context chéo giữa 2 workspace.

---

## NEXT — Mốc 2: Đưa vào dòng chảy công việc thật (Live Capture & Cross-Thread Memory)

**Mục tiêu:** Biến TheOmnexOS thành công cụ mở mỗi ngày, loại bỏ hoàn toàn thao tác copy-paste thủ công và tích lũy lợi thế dữ liệu theo thời gian.

### Tính năng ưu tiên (P1)

- **Live Capture (Gmail / Outlook & Calendar):**
    - Tích hợp **Gmail / Outlook OAuth**: tự động đọc luồng thư, bắt Ghost Tasks và lưu **Draft** trực tiếp (tuyệt đối không auto-send).
    - Đồng bộ **Calendar** để gắn deadline/cuộc họp vào đúng workspace và luồng công việc.
- **Cross-Thread Memory (Bộ nhớ sống xuyên suốt):**
    - Liên kết toàn bộ lịch sử trao đổi của cùng 1 khách hàng/dự án trong workspace (nhớ tuần trước đã hứa gì, gửi báo giá nào, điều khoản nào đã chốt).
    - Bổ sung **cảnh báo placeholder** trước khi gửi draft (kiểu Superhuman) để chặn đứng việc AI tự bịa ngày tháng hoặc số tiền.
- **Workspace Brain Search / Ask Vault (`Cmd+K`):**
    - Cho phép hỏi-đáp trực tiếp trên toàn bộ lịch sử threads + Brain Vault + To-do của workspace hiện tại.
    - Trả về câu trả lời kèm trích dẫn bấm nhảy tới nguồn gốc (same as NotebookLM vào ngay trong workspace vận hành).
- **Customized or Template workflow: (Nếu làm được)
    - Cho phép chọn theo workflow và ML học hỏi theo các quy trình.
- **Feedback Flywheel cơ bản:**
    - Ghi nhận hành động `Approve / Edit / Dismiss` của user trên Rule, Ghost Task và Draft để tinh chỉnh độ ưu tiên và giọng văn riêng cho từng workspace.
- **Workflow and Document Linking:**
	- Dựa trên tài liệu đã tải lên kèm với workflow đang dở cùng những yêu cầu thêm để có thể tạo ra những thứ theo task một cách chủ động theo ý muốn.

### Tiêu chí hoàn thành (DoD)

- Đồng bộ ổn định Gmail/Outlook + Calendar theo đúng phân quyền workspace.
- Draft không tự điền bừa số liệu khi thiếu nguồn (bật cảnh báo placeholder).

---

## LATER — Mốc 3: Mở rộng quy mô, Quản trị & Moat sâu (Scale & Enterprise Readiness)

**Mục tiêu:** Nâng cấp từ công cụ cho founder/đội nhỏ thành hạ tầng tri thức đáng tin cậy cho doanh nghiệp lớn (mở đường cho gói ACV cao và định hướng hạ tầng riêng).

### Tính năng ưu tiên (P2)

- **Đồng bộ đa kênh sâu hơn:**
    - Kết nối mở rộng hai chiều với các công cụ vận hành (Slack, Notion, CRM, Drive) kèm bảo toàn phân quyền truy cập.
- **Conflict Resolution Workflow (Quy trình duyệt xung đột):**
- **Phòng thủ & Tối ưu chi phí suy luận:**
    - Tối ưu routing theo từng loại tác vụ (lọc/rút rule/gắn thẻ dùng model nhẹ; suy luận chéo nhiều thread dùng model mạnh) để giữ biên lợi nhuận cao.
- **Chuẩn hóa cho triển khai riêng tư (Private Brain / On-prem ready):**
    - Đóng gói kiến trúc sẵn sàng cho tùy chọn dữ liệu cô lập hoàn toàn hoặc chạy trên hạ tầng riêng cho khách hàng yêu cầu bảo mật cao.

---

## Tóm tắt nhanh thứ tự ưu tiên build

| Giai đoạn | Trọng tâm                                                               | Giá trị mang lại cho User                                                            |
| :-------- | :---------------------------------------------------------------------- | :----------------------------------------------------------------------------------- |
| **NOW**   | Vault → Rules (`is_active=false`) → Conflict/Stale → Ghost Tasks → RLS  | Chấm dứt "nghĩa địa ghi chú", có trích dẫn kiểm chứng, không trộn bối cảnh dự án.    |
| **NEXT**  | Gmail/Outlook OAuth, Calendar, Cross-Thread Memory, `Cmd+K` Ask Vault   | Thoát copy-paste, AI nhớ lịch sử hứa hẹn và không bao giờ bịa ngày/tiền trong draft. |
| **LATER** | Multi-tool Sync, Approval Audit, Inference Optimization, Private Deploy | Khóa chặt quy trình, học hỏi thêm quy trình.                                         |
Host _Kevin Stratvert_ demonstrates how to build an **AI second brain** using _Genspark_ so information across apps and conversations is automatically organized and actionable ([0:00](https://www.youtube.com/watch?t=0s)-[1:10](https://www.youtube.com/watch?t=70s), [5:52](https://www.youtube.com/watch?t=352s)-[6:24](https://www.youtube.com/watch?t=384s)).

- **Connect & Upload Data:** Link apps like _Gmail_, _Outlook_, _Notion_, and _Microsoft Teams_ under **Feed Brain**, upload files, or create documents to build context over time ([1:11](https://www.youtube.com/watch?t=71s)-[1:45](https://www.youtube.com/watch?t=105s)).
- **Ask Across Your Data:** Query your connected information—such as preparing for a meeting with coworker _Elizabeth_—without digging through individual apps 
- **Capture Meetings Hardware:** Use the credit-card-sized _Genspark SecondBrain Note_ (up to **35 hours** of battery life, **64 GB** storage, four-microphone array with bone conduction, and MagSafe wallet attachment) to record, bookmark highlights, and sync notes automatically 
- **Search & Turn Notes Into Work:** Ask about action items and due dates, then generate follow-up emails, spreadsheets, and slide decks directly from meeting context 