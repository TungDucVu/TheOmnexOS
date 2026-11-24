# KẾ HOẠCH TRIỂN KHAI TỐI GIẢN TRONG 1 TUẦN (THEOMNEXOS)

*Tài liệu này trình bày phương án tinh gọn nhất để đưa ý tưởng sản phẩm **Company Brain / Personal & Team AI OS** (từ bản mô tả tính năng) thành một phiên bản chạy thật trong vòng **7 ngày**, tận dụng tối đa những gì hệ thống hiện tại đã làm xong.*

---

## 1. Bối cảnh & Nguyên tắc cốt lõi khi chỉ có 1 tuần

Bản mô tả tính năng đầy đủ vẽ ra một hệ sinh thái rất lớn: trợ lý AI chủ động nhắc việc, phát hiện việc bị bỏ quên trong email, tách biệt nhiều không gian làm việc, chợ chia sẻ quy trình (Marketplace), đồng bộ trực tiếp với Google/Microsoft/Notion/Slack/Jira, ứng dụng giọng nói trên điện thoại, lưu trữ riêng tư trên máy cá nhân và báo cáo phân tích chuyên sâu.

Để ra mắt được sản phẩm **chạy thật, dùng được ngay** trong 7 ngày mà không bị vỡ tiến độ, nguyên tắc bắt buộc là:
1. **Không đập đi xây lại từ đầu**: Giữ nguyên bộ khung web, hệ thống đăng nhập và 13 trang giới thiệu sản phẩm đã có sẵn; chỉ tập trung hoàn thiện phần **Không gian làm việc bên trong sản phẩm**.
2. **Làm sâu 1 luồng giá trị cốt lõi thay vì làm dàn trải**: Chọn đúng những tính năng tạo ra trải nghiệm "AI thực sự giúp ích cho công việc" ngay khi người dùng đăng nhập.
3. **Cắt bỏ các kết nối phức tạp ở tuần đầu**: Những tính năng đòi hỏi xin cấp quyền từ các bên thứ 3 (như Google, Slack, Jira) hay xử lý thanh toán, ứng dụng di động sẽ được dời sang Giai đoạn 2.

---

## 2. Chốt phạm vi: Tuần 1 làm gì và cắt gì?

### 2.1. Những tính năng GIỮ LẠI (Chạy thật trong Tuần 1)
1. **Trang giới thiệu & Đăng ký / Đăng nhập (Đã có sẵn)**:
   - Tận dụng 13 trang web giới thiệu hiện tại, chỉ gắn nút bấm để dẫn khách hàng vào thẳng trang đăng ký dùng thử.
2. **Không gian làm việc tách biệt theo từng dự án / khách hàng (Multi-Workspace)**:
   - Một người dùng (ví dụ: Freelancer hoặc Quản lý) có thể tạo nhiều không gian riêng (ví dụ: *Khách hàng A*, *Dự án B*, *Cá nhân*).
   - Dữ liệu của không gian nào nằm riêng ở không gian đó, đảm bảo không bị trộn lẫn thông tin giữa các khách hàng.
3. **Kho tri thức & Giọng văn riêng (Brain Vault tối giản)**:
   - Cho phép người dùng dán ghi chú, tài liệu mô tả dự án hoặc tải lên file văn bản (`.txt`, `.md`) vào từng không gian.
   - Cho phép chọn/cài đặt **phong cách viết (giọng văn)** riêng cho từng không gian (ví dụ: trang trọng với khách hàng doanh nghiệp, thân thiện với đối tác).
4. **Trung tâm điều hành & AI phát hiện việc bỏ quên (Command Center & Ghost Task Detector)**:
   - Hiển thị danh sách công việc cần làm của không gian đang chọn.
   - Có một khung để người dùng **dán nội dung email, tin nhắn hoặc ghi chú cuộc họp**: AI sẽ tự đọc, tóm tắt và **nhặt ra các lời hứa / việc cần làm có nguy cơ bị quên** (ví dụ: *"Mai mình gửi báo giá nhé"*). Người dùng chỉ cần bấm 1 nút để lưu thành đầu việc, hoặc bấm nút để **AI soạn sẵn thư/tin nhắn phản hồi** theo đúng giọng văn và tài liệu đã lưu trong không gian đó.

### 2.2. Những tính năng TẠM CẮT KHỎI TUẦN 1 (Dời sang Giai đoạn 2)
- **Kết nối tự động 1 chạm với Google, Microsoft, Notion, Slack, Jira, Asana**: Thay bằng cách cho người dùng **dán trực tiếp nội dung** hoặc **chọn kịch bản mẫu có sẵn** khi mới vào hệ thống để trải nghiệm ngay trong 60 giây.
- **Trợ lý giọng nói trên điện thoại (Voice-first Mobile)** và **lưu trữ cục bộ trên máy cá nhân / iCloud**.
- **Chợ mua bán quy trình (Marketplace)**, hệ thống **thanh toán tự động** và **biểu đồ dự báo doanh thu phức tạp**.

---

## 3. Cách hệ thống vận hành sau khi tinh gọn

Để người dùng và đội ngũ vận hành dễ hình dung, toàn bộ hệ thống trong Tuần 1 sẽ hoạt động theo 3 lớp đơn giản:

1. **Cổng vào (Trang giới thiệu & Cài đặt nhanh 60 giây)**:
   - Khách truy cập xem trang giới thiệu -> bấm **Bắt đầu miễn phí** -> tạo tài khoản -> chọn vai trò/lĩnh vực -> tạo Không gian làm việc đầu tiên (hoặc chọn 1 mẫu có sẵn) -> vào thẳng màn hình làm việc.
2. **Kho lưu trữ thông minh (3 nhóm dữ liệu mới)**:
   - Hệ thống chỉ cần quản lý thêm 3 nhóm thông tin gọn nhẹ: **Danh sách Không gian làm việc**, **Tài liệu & Giọng văn của từng không gian**, và **Danh sách Công việc** của không gian đó.
3. **Bộ não AI trung tâm**:
   - Kết nối trực tiếp với **1 dịch vụ AI duy nhất** (như Gemini hoặc ChatGPT) để thực hiện 2 nhiệm vụ ăn tiền nhất:
     - *Đọc hiểu & nhặt việc*: Biến một đoạn email/tin nhắn dài thành danh sách việc cần làm cụ thể.
     - *Viết thay theo ngữ cảnh*: Dựa vào tài liệu và giọng văn đã lưu trong Không gian để viết email/báo cáo giúp người dùng.

---

## 4. Lộ trình triển khai chi tiết trong 7 ngày

| Thời gian | Mục tiêu công việc | Kết quả nhìn thấy được |
| :--- | :--- | :--- |
| **Ngày 1** | **Dọn dẹp & Vá lỗi an toàn nền tảng cũ** | Khóa quyền xem danh sách người dùng (chỉ Admin mới xem được); sửa lỗi đăng nhập để không hiển thị nhầm dữ liệu lưu tạm trên trình duyệt; gộp 2 trang dashboard bị trùng thành 1 bản chuẩn. |
| **Ngày 2** | **Xây khung dữ liệu cho Không gian làm việc** | Hệ thống cho phép tạo, xem, đổi tên và chuyển đổi qua lại giữa các Không gian làm việc khác nhau; dữ liệu của mỗi người dùng được tách biệt hoàn toàn. |
| **Ngày 3** | **Làm luồng làm quen nhanh trong 60 giây** | Người dùng mới đăng ký xong sẽ đi qua màn hình hướng dẫn 2 bước đơn giản: Tạo Không gian đầu tiên -> Dán 1 ghi chú mẫu (hoặc chọn mẫu sẵn) để trải nghiệm ngay. |
| **Ngày 4** | **Kết nối bộ não AI** | Hoàn thiện tính năng AI đọc đoạn chat/email để tự động gợi ý đầu việc bị bỏ quên, và tính năng AI viết nháp nội dung dựa trên tài liệu đã lưu. |
| **Ngày 5 – 6** | **Hoàn thiện giao diện Không gian làm việc** | Hoàn chỉnh màn hình chính gồm 3 khu vực rõ ràng: **Bảng việc & Trợ lý AI** \| **Kho tài liệu** \| **Cài đặt Không gian & Giọng văn**, kèm nút chuyển nhanh giữa các dự án. |
| **Ngày 7** | **Kiểm tra thực tế & Đưa lên mạng** | Chạy thử toàn bộ hành trình từ lúc khách mới vào web đến khi tạo không gian và dùng AI; tắt các tài khoản mẫu mặc định để đảm bảo an toàn, sau đó đưa hệ thống lên tên miền chính thức. |

---

## 5. Kết quả đạt được sau 1 tuần
* Có ngay một **sản phẩm chạy thật trên tên miền chính thức** (không chỉ là giao diện tĩnh).
* Giải quyết được đúng **2 nỗi đau lớn nhất** trong bản mô tả tính năng: *sợ lẫn lộn dữ liệu giữa các dự án/khách hàng* và *bị sót việc từ email/tin nhắn hằng ngày*.
* Chi phí và rủi ro kỹ thuật ở mức thấp nhất, sẵn sàng mang đi thử nghiệm với khách hàng thật hoặc gọi vốn/demo ngay lập tức.
