"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { TONE_PRESETS } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

const STARTER_TEMPLATES = [
  {
    id: "agency",
    title: "Agency — Quản lý khách hàng",
    workspaceName: "Agency — Khách hàng đầu tiên",
    tone: TONE_PRESETS[3],
    noteTitle: "Quy chuẩn báo cáo & phối hợp dự án",
    noteContent:
      "Mọi báo cáo hiệu suất gửi vào 15h thứ Năm hằng tuần. Luôn kèm 3 mục: Kết quả chính, Điểm nghẽn cần xử lý và Kế hoạch tuần tới.",
  },
  {
    id: "sales",
    title: "B2B Sales — Pipeline",
    workspaceName: "B2B Sales — Khách hàng trọng điểm",
    tone: TONE_PRESETS[2],
    noteTitle: "Bảng giá & cam kết bảo mật",
    noteContent:
      "Gói Team hỗ trợ từ 25 người dùng, cô lập dữ liệu từng phòng ban ở tầng PostgreSQL RLS và không dùng dữ liệu nội bộ để huấn luyện AI chung.",
  },
  {
    id: "solo",
    title: "Cá nhân / Freelancer",
    workspaceName: "Dự án tư vấn độc lập",
    tone: TONE_PRESETS[0],
    noteTitle: "Nguyên tắc giao tiếp & bàn giao",
    noteContent:
      "Phản hồi email trong vòng 4 giờ làm việc. Mọi yêu cầu phát sinh ngoài phạm vi hợp đồng đều được xác nhận lại bằng đầu việc rõ ràng.",
  },
] as const;

export function OnboardingFlow({
  supabaseConfigured,
}: {
  supabaseConfigured: boolean;
}) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [workspaceName, setWorkspaceName] = useState("Không gian dự án đầu tiên");
  const [toneOfVoice, setToneOfVoice] = useState<string>(TONE_PRESETS[0]);
  const [noteTitle, setNoteTitle] = useState("Ghi chú ngữ cảnh ban đầu");
  const [noteContent, setNoteContent] = useState("");
  const [isPending, startTransition] = useTransition();

  function applyTemplate(templateId: string) {
    const found = STARTER_TEMPLATES.find((t) => t.id === templateId);
    if (!found) return;
    setWorkspaceName(found.workspaceName);
    setToneOfVoice(found.tone);
    setNoteTitle(found.noteTitle);
    setNoteContent(found.noteContent);
  }

  function handleComplete() {
    startTransition(async () => {
      if (!supabaseConfigured) {
        toast.success("Đã tạo cấu hình xem trước. Đang mở Workspace.");
        router.push("/workspace");
        return;
      }

      const wsRes = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: workspaceName.trim(),
          toneOfVoice: toneOfVoice.trim(),
        }),
      });

      if (!wsRes.ok) {
        const err = await wsRes.json().catch(() => ({}));
        toast.error(err.error ?? "Không thể tạo không gian làm việc.");
        return;
      }

      const { workspace } = await wsRes.json();

      if (noteContent.trim()) {
        await fetch("/api/knowledge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspaceId: workspace.id,
            title: noteTitle.trim() || "Ghi chú ban đầu",
            content: noteContent.trim(),
            sourceType: "note",
          }),
        });
      }

      toast.success("Khởi tạo không gian thành công.");
      router.push(`/workspace?id=${workspace.id}`);
      router.refresh();
    });
  }

  return (
    <Card className="surface-float w-full max-w-xl border-white/10 bg-card">
      <CardHeader className="gap-3">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              step >= 1 ? "bg-primary" : "bg-secondary"
            )}
          />
          <span
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              step >= 2 ? "bg-primary" : "bg-secondary"
            )}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono">Bước {step} / 2</span>
          <span>Thiết lập nhanh 60 giây</span>
        </div>

        <div className="flex flex-col gap-1">
          <CardTitle className="text-lg font-medium tracking-[-0.02em]">
            {step === 1
              ? "Tạo không gian làm việc độc lập đầu tiên"
              : "Nạp tri thức ban đầu vào Brain Vault"}
          </CardTitle>
          <CardDescription className="text-[13px]">
            {step === 1
              ? "Mỗi dự án hoặc khách hàng có không gian riêng để AI không trộn lẫn ngữ cảnh."
              : "Chọn nhanh kịch bản mẫu hoặc dán quy trình cốt lõi để trợ lý AI hiểu bối cảnh ngay."}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        {step === 1 ? (
          <>
            <div className="flex flex-col gap-2">
              <span className="text-xs text-muted-foreground">
                Điền nhanh từ mẫu có sẵn
              </span>
              <div className="flex flex-wrap gap-1.5">
                {STARTER_TEMPLATES.map((tpl) => (
                  <Button
                    key={tpl.id}
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => applyTemplate(tpl.id)}
                  >
                    <Sparkles data-icon="inline-start" />
                    {tpl.title}
                  </Button>
                ))}
              </div>
            </div>

            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="ws-name">Tên không gian làm việc</FieldLabel>
                <Input
                  id="ws-name"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="Ví dụ: Khách hàng Nova, Dự án Q4..."
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="ws-tone">
                  Giọng văn phản hồi của không gian này
                </FieldLabel>
                <Input
                  id="ws-tone"
                  value={toneOfVoice}
                  onChange={(e) => setToneOfVoice(e.target.value)}
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {TONE_PRESETS.map((preset) => (
                    <Button
                      key={preset}
                      type="button"
                      size="xs"
                      variant={toneOfVoice === preset ? "default" : "secondary"}
                      onClick={() => setToneOfVoice(preset)}
                    >
                      {preset}
                    </Button>
                  ))}
                </div>
              </Field>
            </FieldGroup>
          </>
        ) : (
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="note-title">Tiêu đề tài liệu / ghi chú</FieldLabel>
              <Input
                id="note-title"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Ví dụ: Brief dự án, Bảng giá, Quy trình làm việc..."
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="note-content">
                Nội dung ngữ cảnh (có thể bổ sung sau)
              </FieldLabel>
              <Textarea
                id="note-content"
                rows={6}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Dán thông tin khách hàng, mục tiêu dự án hoặc các nguyên tắc làm việc quan trọng..."
              />
            </Field>
          </FieldGroup>
        )}
      </CardContent>

      <CardFooter className="justify-between border-t border-border pt-4">
        {step === 2 ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => setStep(1)}>
            Quay lại
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">
            Tạo thêm không gian bất cứ lúc nào
          </span>
        )}

        {step === 1 ? (
          <Button
            type="button"
            size="sm"
            className="cta-bone font-medium"
            disabled={!workspaceName.trim()}
            onClick={() => setStep(2)}
          >
            Tiếp tục
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            className="cta-bone font-medium"
            disabled={isPending}
            onClick={handleComplete}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Check data-icon="inline-start" />
            )}
            Hoàn tất và mở Workspace
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
