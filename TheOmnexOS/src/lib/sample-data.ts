export interface WorkspaceRecord {
  id: string;
  user_id: string;
  name: string;
  tone_of_voice: string;
  created_at: string;
  updated_at?: string;
}

export interface KnowledgeRecord {
  id: string;
  workspace_id: string;
  title: string;
  content: string;
  source_type: "note" | "file" | "email";
  created_at: string;
}

export interface TaskRecord {
  id: string;
  workspace_id: string;
  title: string;
  due_date: string | null;
  priority: "low" | "medium" | "high";
  status: "todo" | "done";
  source_snippet: string | null;
  is_ai_suggested: boolean;
  created_at: string;
}

export const TONE_PRESETS = [
  "Chuyên nghiệp, súc tích và đi thẳng vào giải pháp",
  "Thân thiện, gần gũi như đồng nghiệp lâu năm",
  "Sắc bén, thuyết phục theo số liệu cho B2B Sales",
  "Tỉ mỉ, rõ ràng theo từng đầu mục cho khách hàng Agency",
] as const;

export const SANDBOX_SCENARIOS = [
  {
    id: "agency",
    label: "Email khách hàng Agency",
    workspaceName: "Agency — Chiến dịch Q4",
    tone: "Tỉ mỉ, rõ ràng theo từng đầu mục",
    rawInput:
      "Chào team, hôm qua bên anh xem lại báo cáo Ads tháng 10 thấy CPA tăng nhẹ ở nhóm remarketing. Thứ Năm này trước 15h em gửi lại phương án tối ưu ngân sách giúp anh nhé. Ngoài ra tiện thể kiểm tra lại file thiết kế banner mới xem đã cập nhật đúng logo bản mới chưa, tuần sau bên anh chạy landing page.",
    summary:
      "Khách hàng cần phương án tối ưu CPA remarketing trước 15h Thứ Năm và xác nhận logo mới trên bộ banner trước khi chạy landing page tuần sau.",
    extractedTasks: [
      {
        title: "Gửi phương án tối ưu ngân sách nhóm remarketing (giảm CPA)",
        dueDate: "Thứ Năm, trước 15:00",
        priority: "high" as const,
        sourceSnippet:
          "Thứ Năm này trước 15h em gửi lại phương án tối ưu ngân sách giúp anh nhé.",
      },
      {
        title: "Kiểm tra và xác nhận logo phiên bản mới trên bộ banner landing page",
        dueDate: "Trước tuần sau",
        priority: "medium" as const,
        sourceSnippet:
          "kiểm tra lại file thiết kế banner mới xem đã cập nhật đúng logo bản mới chưa",
      },
    ],
  },
  {
    id: "sales",
    label: "Ghi chú họp B2B Sales",
    workspaceName: "B2B Sales — Khách hàng Minh Phát",
    tone: "Sắc bén, thuyết phục theo số liệu",
    rawInput:
      "Cuộc họp demo sáng nay chị Lan (Ops Manager) rất ưng phần tách biệt dữ liệu theo phòng ban. Chị hẹn chiều mai gửi lại bảng báo giá gói Team cho 25 user kèm điều khoản bảo mật dữ liệu. Anh Hùng CTO cũng nhờ gửi thêm tài liệu kiến trúc RLS để team kỹ thuật review trước thứ Hai.",
    summary:
      "Khách hàng Minh Phát quan tâm gói Team 25 user, cần báo giá kèm điều khoản bảo mật vào chiều mai và tài liệu kiến trúc RLS trước thứ Hai.",
    extractedTasks: [
      {
        title: "Gửi báo giá gói Team (25 user) kèm phụ lục bảo mật cho chị Lan",
        dueDate: "Chiều mai",
        priority: "high" as const,
        sourceSnippet:
          "Chị hẹn chiều mai gửi lại bảng báo giá gói Team cho 25 user kèm điều khoản bảo mật dữ liệu.",
      },
      {
        title: "Gửi tài liệu kiến trúc PostgreSQL RLS cho anh Hùng (CTO)",
        dueDate: "Trước Thứ Hai",
        priority: "high" as const,
        sourceSnippet:
          "Anh Hùng CTO cũng nhờ gửi thêm tài liệu kiến trúc RLS để team kỹ thuật review trước thứ Hai.",
      },
    ],
  },
] as const;

export const PREVIEW_WORKSPACES: WorkspaceRecord[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    user_id: "00000000-0000-4000-8000-000000000001",
    name: "Agency — Khách hàng Nova",
    tone_of_voice: "Tỉ mỉ, rõ ràng theo từng đầu mục cho khách hàng Agency",
    created_at: new Date().toISOString(),
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    user_id: "00000000-0000-4000-8000-000000000001",
    name: "B2B Sales — Pipeline Q4",
    tone_of_voice: "Sắc bén, thuyết phục theo số liệu cho B2B Sales",
    created_at: new Date().toISOString(),
  },
];

export const PREVIEW_KNOWLEDGE: KnowledgeRecord[] = [
  {
    id: "aaaa1111-1111-4111-8111-111111111111",
    workspace_id: "11111111-1111-4111-8111-111111111111",
    title: "Brief chiến dịch Q4 — Nova Retail",
    content:
      "Mục tiêu Q4: tăng 35% đơn hàng trực tuyến với CPA mục tiêu dưới 85.000đ. Bộ nhận diện mới dùng logo bản v2.4 (nền tối). Báo cáo hiệu suất gửi cố định 15h thứ Năm hằng tuần.",
    source_type: "note",
    created_at: new Date().toISOString(),
  },
  {
    id: "aaaa2222-2222-4222-8222-222222222222",
    workspace_id: "22222222-2222-4222-8222-222222222222",
    title: "Bảng giá & Chính sách gói Team",
    content:
      "Gói Team hỗ trợ 25 thành viên trở lên, bao gồm Multi-Workspace Isolation ở tầng PostgreSQL RLS, cam kết không dùng dữ liệu khách hàng để huấn luyện mô hình chung.",
    source_type: "note",
    created_at: new Date().toISOString(),
  },
];

export const PREVIEW_TASKS: TaskRecord[] = [
  {
    id: "bbbb1111-1111-4111-8111-111111111111",
    workspace_id: "11111111-1111-4111-8111-111111111111",
    title: "Gửi phương án tối ưu ngân sách remarketing cho Nova Retail",
    due_date: "Thứ Năm, 15:00",
    priority: "high",
    status: "todo",
    source_snippet: "Thứ Năm này trước 15h em gửi lại phương án tối ưu ngân sách",
    is_ai_suggested: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "bbbb2222-2222-4222-8222-222222222222",
    workspace_id: "22222222-2222-4222-8222-222222222222",
    title: "Gửi báo giá gói Team (25 user) kèm tài liệu kiến trúc RLS",
    due_date: "Chiều mai",
    priority: "high",
    status: "todo",
    source_snippet: "Chị hẹn chiều mai gửi lại bảng báo giá gói Team cho 25 user",
    is_ai_suggested: true,
    created_at: new Date().toISOString(),
  },
];
