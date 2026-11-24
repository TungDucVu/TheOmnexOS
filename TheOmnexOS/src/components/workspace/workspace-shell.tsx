"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronsUpDown,
  Circle,
  FileUp,
  Lock,
  LogOut,
  Plus,
  Send,
  Settings,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/brand-logo";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { ExtractTasksOutput, GhostTaskItem } from "@/lib/ai/schemas";
import {
  SANDBOX_SCENARIOS,
  TONE_PRESETS,
  type KnowledgeRecord,
  type TaskRecord,
  type WorkspaceRecord,
} from "@/lib/sample-data";
import { createClient } from "@/lib/supabase/client";

interface WorkspaceShellProps {
  initialWorkspaces: WorkspaceRecord[];
  initialKnowledge: KnowledgeRecord[];
  initialTasks: TaskRecord[];
  initialSelectedId?: string;
  userEmail: string | null;
  supabaseConfigured: boolean;
  geminiConfigured: boolean;
}

export function WorkspaceShell({
  initialWorkspaces,
  initialKnowledge,
  initialTasks,
  initialSelectedId,
  userEmail,
  supabaseConfigured,
  geminiConfigured,
}: WorkspaceShellProps) {
  const router = useRouter();
  const [workspaces, setWorkspaces] = useState<WorkspaceRecord[]>(initialWorkspaces);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>(
    initialSelectedId && initialWorkspaces.some((w) => w.id === initialSelectedId)
      ? initialSelectedId
      : (initialWorkspaces[0]?.id ?? "")
  );
  const [knowledgeItems, setKnowledgeItems] =
    useState<KnowledgeRecord[]>(initialKnowledge);
  const [tasks, setTasks] = useState<TaskRecord[]>(initialTasks);

  // Create Workspace dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [newWsName, setNewWsName] = useState("");
  const [newWsTone, setNewWsTone] = useState<string>(TONE_PRESETS[0]);

  // Ghost Task Detector state
  const [rawEmailText, setRawEmailText] = useState("");
  const [extractedResult, setExtractedResult] =
    useState<ExtractTasksOutput | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);

  // Quick add task
  const [quickTaskTitle, setQuickTaskTitle] = useState("");

  // AI Draft streaming state
  const [draftInstruction, setDraftInstruction] = useState("");
  const [draftOutput, setDraftOutput] = useState("");
  const [isDrafting, setIsDrafting] = useState(false);

  // Brain Vault form
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");

  // Settings form
  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === selectedWorkspaceId) ?? workspaces[0],
    [workspaces, selectedWorkspaceId]
  );

  const [settingsName, setSettingsName] = useState(activeWorkspace?.name ?? "");
  const [settingsTone, setSettingsTone] = useState(
    activeWorkspace?.tone_of_voice ?? TONE_PRESETS[0]
  );

  const [isPending, startTransition] = useTransition();

  // Strictly scope visible items to the active workspace
  const activeKnowledge = useMemo(
    () => knowledgeItems.filter((item) => item.workspace_id === selectedWorkspaceId),
    [knowledgeItems, selectedWorkspaceId]
  );
  const activeTasks = useMemo(
    () => tasks.filter((item) => item.workspace_id === selectedWorkspaceId),
    [tasks, selectedWorkspaceId]
  );

  function handleSelectWorkspace(ws: WorkspaceRecord) {
    setSelectedWorkspaceId(ws.id);
    setSettingsName(ws.name);
    setSettingsTone(ws.tone_of_voice);
    setExtractedResult(null);
    setDraftOutput("");
  }

  function handleCreateWorkspace() {
    if (!newWsName.trim()) return;
    startTransition(async () => {
      if (!supabaseConfigured) {
        const localWs: WorkspaceRecord = {
          id: crypto.randomUUID(),
          user_id: "preview",
          name: newWsName.trim(),
          tone_of_voice: newWsTone.trim(),
          created_at: new Date().toISOString(),
        };
        setWorkspaces((prev) => [...prev, localWs]);
        handleSelectWorkspace(localWs);
        setNewWsName("");
        setCreateOpen(false);
        toast.success(`Đã tạo không gian "${localWs.name}" (chế độ xem thử).`);
        return;
      }

      const res = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newWsName.trim(),
          toneOfVoice: newWsTone.trim(),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error ?? "Không thể tạo không gian mới.");
        return;
      }
      const { workspace } = await res.json();
      setWorkspaces((prev) => [...prev, workspace]);
      handleSelectWorkspace(workspace);
      setNewWsName("");
      setCreateOpen(false);
      toast.success(`Đã tạo không gian "${workspace.name}".`);
    });
  }

  async function handleExtractGhostTasks() {
    if (!activeWorkspace || rawEmailText.trim().length < 10) {
      toast.error("Vui lòng dán nội dung tối thiểu 10 ký tự.");
      return;
    }

    setIsExtracting(true);
    try {
      const res = await fetch("/api/ai/extract-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: activeWorkspace.id,
          rawText: rawEmailText.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Không thể gọi Ghost Task Detector.");
        return;
      }

      setExtractedResult(data);
      toast.success(`Đã trích xuất ${data.tasks?.length ?? 0} đầu việc.`);
    } catch {
      toast.error("Lỗi kết nối tới máy chủ AI.");
    } finally {
      setIsExtracting(false);
    }
  }

  function handleSaveTask(input: {
    title: string;
    dueDate?: string | null;
    priority?: "low" | "medium" | "high";
    sourceSnippet?: string | null;
    isAiSuggested?: boolean;
  }) {
    if (!activeWorkspace || !input.title.trim()) return;
    startTransition(async () => {
      if (!supabaseConfigured) {
        const localTask: TaskRecord = {
          id: crypto.randomUUID(),
          workspace_id: activeWorkspace.id,
          title: input.title.trim(),
          due_date: input.dueDate ?? null,
          priority: input.priority ?? "medium",
          status: "todo",
          source_snippet: input.sourceSnippet ?? null,
          is_ai_suggested: Boolean(input.isAiSuggested),
          created_at: new Date().toISOString(),
        };
        setTasks((prev) => [localTask, ...prev]);
        toast.success("Đã lưu vào danh sách công việc.");
        return;
      }

      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: activeWorkspace.id,
          title: input.title.trim(),
          dueDate: input.dueDate ?? null,
          priority: input.priority ?? "medium",
          sourceSnippet: input.sourceSnippet ?? null,
          isAiSuggested: Boolean(input.isAiSuggested),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error ?? "Không thể lưu công việc.");
        return;
      }
      const { task } = await res.json();
      setTasks((prev) => [task, ...prev]);
      toast.success("Đã lưu vào danh sách công việc.");
    });
  }

  function handleToggleTask(task: TaskRecord) {
    const nextStatus = task.status === "done" ? "todo" : "done";
    setTasks((prev) =>
      prev.map((item) =>
        item.id === task.id ? { ...item, status: nextStatus } : item
      )
    );

    if (!supabaseConfigured) return;

    void fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: task.id, status: nextStatus }),
    });
  }

  function handleDeleteTask(taskId: string) {
    setTasks((prev) => prev.filter((item) => item.id !== taskId));
    if (!supabaseConfigured) return;
    void fetch(`/api/tasks?id=${encodeURIComponent(taskId)}`, {
      method: "DELETE",
    });
  }

  async function handleGenerateDraft() {
    if (!activeWorkspace || draftInstruction.trim().length < 5) {
      toast.error("Nhập yêu cầu soạn thảo tối thiểu 5 ký tự.");
      return;
    }

    setIsDrafting(true);
    setDraftOutput("");
    try {
      const res = await fetch("/api/ai/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: activeWorkspace.id,
          instruction: draftInstruction.trim(),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error ?? "Không thể tạo bản nháp bằng Gemini.");
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) return;
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setDraftOutput((prev) => prev + chunk);
      }
    } catch {
      toast.error("Lỗi kết nối khi stream bản nháp.");
    } finally {
      setIsDrafting(false);
    }
  }

  function handleAddKnowledge(sourceType: "note" | "file" = "note") {
    if (!activeWorkspace || !noteTitle.trim() || !noteContent.trim()) {
      toast.error("Nhập đầy đủ tiêu đề và nội dung tài liệu.");
      return;
    }

    startTransition(async () => {
      if (!supabaseConfigured) {
        const localItem: KnowledgeRecord = {
          id: crypto.randomUUID(),
          workspace_id: activeWorkspace.id,
          title: noteTitle.trim(),
          content: noteContent.trim(),
          source_type: sourceType,
          created_at: new Date().toISOString(),
        };
        setKnowledgeItems((prev) => [localItem, ...prev]);
        setNoteTitle("");
        setNoteContent("");
        toast.success("Đã lưu tài liệu vào Brain Vault.");
        return;
      }

      const res = await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: activeWorkspace.id,
          title: noteTitle.trim(),
          content: noteContent.trim(),
          sourceType,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error ?? "Không thể lưu vào Brain Vault.");
        return;
      }
      const { item } = await res.json();
      setKnowledgeItems((prev) => [item, ...prev]);
      setNoteTitle("");
      setNoteContent("");
      toast.success("Đã lưu tài liệu vào Brain Vault.");
    });
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      setNoteTitle(file.name.replace(/\.(txt|md)$/i, ""));
      setNoteContent(content.slice(0, 18000));
      toast.info(`Đã nạp nội dung từ "${file.name}". Bấm Lưu để thêm vào Brain Vault.`);
    };
    reader.readAsText(file);
  }

  function handleDeleteKnowledge(id: string) {
    setKnowledgeItems((prev) => prev.filter((item) => item.id !== id));
    if (!supabaseConfigured) return;
    void fetch(`/api/knowledge?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  function handleSaveSettings() {
    if (!activeWorkspace || !settingsName.trim()) return;
    startTransition(async () => {
      if (!supabaseConfigured) {
        setWorkspaces((prev) =>
          prev.map((w) =>
            w.id === activeWorkspace.id
              ? {
                  ...w,
                  name: settingsName.trim(),
                  tone_of_voice: settingsTone.trim(),
                }
              : w
          )
        );
        toast.success("Đã lưu cài đặt không gian.");
        return;
      }

      const res = await fetch("/api/workspaces", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeWorkspace.id,
          name: settingsName.trim(),
          toneOfVoice: settingsTone.trim(),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error ?? "Không thể cập nhật cài đặt.");
        return;
      }
      const { workspace } = await res.json();
      setWorkspaces((prev) =>
        prev.map((w) => (w.id === workspace.id ? workspace : w))
      );
      toast.success("Đã lưu cài đặt không gian.");
    });
  }

  async function handleSignOut() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  }

  function saveGhostItem(item: GhostTaskItem) {
    handleSaveTask({
      title: item.title,
      dueDate: item.dueDate,
      priority: item.priority,
      sourceSnippet: item.sourceSnippet,
      isAiSuggested: true,
    });
  }

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col justify-between border-r border-sidebar-border bg-sidebar p-4 md:flex">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between px-1">
            <Link href="/">
              <BrandLogo />
            </Link>
            <Badge variant="outline">MVP</Badge>
          </div>

          <div className="flex flex-col gap-2">
            <span className="px-1 text-xs font-medium text-muted-foreground">
              Không gian làm việc
            </span>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    className="w-full justify-between text-left"
                  />
                }
              >
                <span className="truncate font-medium">
                  {activeWorkspace?.name ?? "Chưa có không gian"}
                </span>
                <ChevronsUpDown data-icon="inline-end" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    Chuyển nhanh không gian (Cô lập dữ liệu)
                  </DropdownMenuLabel>
                  {workspaces.map((ws) => (
                    <DropdownMenuItem
                      key={ws.id}
                      onClick={() => handleSelectWorkspace(ws)}
                    >
                      <span className="flex-1 truncate">{ws.name}</span>
                      {ws.id === activeWorkspace?.id ? <Check /> : null}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => setCreateOpen(true)}>
                    <Plus />
                    Tạo không gian mới
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger
                render={
                  <Button variant="secondary" size="sm" className="w-full" />
                }
              >
                <Plus data-icon="inline-start" />
                Thêm không gian mới
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Tạo không gian làm việc độc lập</DialogTitle>
                  <DialogDescription>
                    Mỗi khách hàng hoặc dự án nên nằm trong một không gian riêng
                    để đảm bảo dữ liệu Brain Vault và giọng văn không bị trộn
                    lẫn.
                  </DialogDescription>
                </DialogHeader>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="dialog-ws-name">
                      Tên không gian
                    </FieldLabel>
                    <Input
                      id="dialog-ws-name"
                      value={newWsName}
                      onChange={(e) => setNewWsName(e.target.value)}
                      placeholder="Ví dụ: Khách hàng Minh Anh..."
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="dialog-ws-tone">
                      Giọng văn riêng
                    </FieldLabel>
                    <Input
                      id="dialog-ws-tone"
                      value={newWsTone}
                      onChange={(e) => setNewWsTone(e.target.value)}
                    />
                  </Field>
                </FieldGroup>
                <DialogFooter>
                  <Button
                    type="button"
                    disabled={isPending || !newWsName.trim()}
                    onClick={handleCreateWorkspace}
                  >
                    {isPending ? <Spinner data-icon="inline-start" /> : null}
                    Tạo không gian
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <Separator />

          <div className="flex flex-col gap-2 rounded-lg border border-sidebar-border bg-card/60 p-3 text-xs">
            <div className="flex items-center gap-2 font-medium text-foreground">
              <Lock className="size-3.5 text-primary" />
              <span>Multi-Workspace Isolation</span>
            </div>
            <p className="leading-relaxed text-muted-foreground">
              Tài liệu và đầu việc đang hiển thị được cô lập hoàn toàn cho{" "}
              <strong className="text-foreground">
                {activeWorkspace?.name}
              </strong>
              .
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-sidebar-border pt-4">
          <div className="flex flex-col gap-0.5 px-1 text-xs">
            <span className="truncate font-medium text-foreground">
              {userEmail ?? "Chế độ xem thử (Local Preview)"}
            </span>
            <span className="text-muted-foreground">
              {supabaseConfigured
                ? "Kết nối Supabase RLS"
                : "Chưa điền key .env.local"}
            </span>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="justify-start"
            onClick={handleSignOut}
          >
            <LogOut data-icon="inline-start" />
            {userEmail ? "Đăng xuất" : "Về trang đăng nhập"}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-background px-6">
          <div className="flex items-center gap-3">
            <h1 className="truncate text-lg font-semibold text-foreground">
              {activeWorkspace?.name ?? "TheOmnexOS Workspace"}
            </h1>
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {activeTasks.filter((t) => t.status === "todo").length} việc đang mở
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={geminiConfigured ? "default" : "outline"}>
              {geminiConfigured ? "Gemini sẵn sàng" : "Thiếu Gemini Key"}
            </Badge>
          </div>
        </header>

        <ScrollArea className="flex-1">
          <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
            {!supabaseConfigured || !geminiConfigured ? (
              <Alert>
                <AlertCircle />
                <AlertTitle>Cấu hình khóa trong .env.local để chạy dữ liệu thật</AlertTitle>
                <AlertDescription>
                  {!supabaseConfigured
                    ? "Thiếu NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY (đang hiển thị dữ liệu mẫu). "
                    : ""}
                  {!geminiConfigured
                    ? "Thiếu GOOGLE_GENERATIVE_AI_API_KEY (lấy miễn phí tại Google AI Studio để kích hoạt Ghost Task Detector & AI Draft)."
                    : ""}
                </AlertDescription>
              </Alert>
            ) : null}

            <Tabs defaultValue="command" className="w-full">
              <TabsList>
                <TabsTrigger value="command">
                  <Sparkles data-icon="inline-start" />
                  Trung tâm điều hành
                </TabsTrigger>
                <TabsTrigger value="vault">
                  <BookOpen data-icon="inline-start" />
                  Kho tri thức ({activeKnowledge.length})
                </TabsTrigger>
                <TabsTrigger value="settings">
                  <Settings data-icon="inline-start" />
                  Cài đặt không gian
                </TabsTrigger>
              </TabsList>

              {/* TAB 1: COMMAND CENTER */}
              <TabsContent
                value="command"
                className="grid grid-cols-1 gap-6 pt-4 lg:grid-cols-12"
              >
                {/* Left: Ghost Task Detector + AI Draft */}
                <div className="flex flex-col gap-6 lg:col-span-7">
                  <Card>
                    <CardHeader className="gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-base">
                          Ghost Task Detector
                        </CardTitle>
                        <Button
                          type="button"
                          size="xs"
                          variant="ghost"
                          onClick={() =>
                            setRawEmailText(SANDBOX_SCENARIOS[0].rawInput)
                          }
                        >
                          Dán email mẫu
                        </Button>
                      </div>
                      <CardDescription>
                        Dán email, tin nhắn khách hàng hoặc biên bản họp để
                        Gemini tự động bóc tách lời hứa và việc cần làm.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                      <Textarea
                        rows={5}
                        value={rawEmailText}
                        onChange={(e) => setRawEmailText(e.target.value)}
                        placeholder="Ví dụ: Thứ Năm này trước 15h em gửi lại báo giá gói Team và phương án tối ưu ngân sách nhé..."
                      />
                      <div className="flex justify-end">
                        <Button
                          type="button"
                          disabled={isExtracting || rawEmailText.trim().length < 10}
                          onClick={handleExtractGhostTasks}
                        >
                          {isExtracting ? (
                            <Spinner data-icon="inline-start" />
                          ) : (
                            <Sparkles data-icon="inline-start" />
                          )}
                          Quét việc bỏ quên
                        </Button>
                      </div>

                      {extractedResult ? (
                        <div className="flex flex-col gap-3 rounded-lg border border-border bg-secondary/40 p-4">
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {extractedResult.summary}
                          </p>
                          <div className="flex flex-col gap-2">
                            {extractedResult.tasks.map((item, idx) => (
                              <div
                                key={`${item.title}-${idx}`}
                                className="flex items-start justify-between gap-3 rounded-md border border-border bg-card p-3"
                              >
                                <div className="flex flex-col gap-1">
                                  <span className="text-sm font-medium text-foreground">
                                    {item.title}
                                  </span>
                                  {item.dueDate ? (
                                    <span className="font-mono text-xs text-muted-foreground">
                                      Hạn: {item.dueDate}
                                    </span>
                                  ) : null}
                                  <span className="text-xs italic text-muted-foreground">
                                    &ldquo;{item.sourceSnippet}&rdquo;
                                  </span>
                                </div>
                                <Button
                                  type="button"
                                  size="xs"
                                  variant="outline"
                                  onClick={() => saveGhostItem(item)}
                                >
                                  Lưu việc
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="gap-1.5">
                      <CardTitle className="text-base">
                        Soạn phản hồi theo giọng văn Workspace
                      </CardTitle>
                      <CardDescription>
                        AI chỉ đọc tài liệu trong Brain Vault của{" "}
                        <strong>{activeWorkspace?.name}</strong> và viết theo
                        giọng văn: {activeWorkspace?.tone_of_voice}.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                      <Textarea
                        rows={3}
                        value={draftInstruction}
                        onChange={(e) => setDraftInstruction(e.target.value)}
                        placeholder="Ví dụ: Viết email xác nhận với khách hàng rằng team sẽ gửi báo cáo tối ưu CPA trước 15h thứ Năm..."
                      />
                      <div className="flex justify-end">
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={isDrafting || draftInstruction.trim().length < 5}
                          onClick={handleGenerateDraft}
                        >
                          {isDrafting ? (
                            <Spinner data-icon="inline-start" />
                          ) : (
                            <Send data-icon="inline-start" />
                          )}
                          Soạn bản nháp
                        </Button>
                      </div>

                      {draftOutput ? (
                        <div className="whitespace-pre-wrap rounded-lg border border-border bg-background p-4 text-sm leading-relaxed text-foreground">
                          {draftOutput}
                        </div>
                      ) : null}
                    </CardContent>
                  </Card>
                </div>

                {/* Right: Active Tasks */}
                <div className="lg:col-span-5">
                  <Card>
                    <CardHeader className="gap-1.5">
                      <CardTitle className="text-base">
                        Danh sách công việc
                      </CardTitle>
                      <CardDescription>
                        Các việc cần xử lý thuộc không gian hiện tại.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                      <form
                        className="flex items-center gap-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!quickTaskTitle.trim()) return;
                          handleSaveTask({ title: quickTaskTitle });
                          setQuickTaskTitle("");
                        }}
                      >
                        <Input
                          value={quickTaskTitle}
                          onChange={(e) => setQuickTaskTitle(e.target.value)}
                          placeholder="Thêm nhanh đầu việc..."
                        />
                        <Button type="submit" size="sm">
                          <Plus data-icon="inline-start" />
                          Thêm
                        </Button>
                      </form>

                      {activeTasks.length === 0 ? (
                        <Empty className="border border-border py-8">
                          <EmptyHeader>
                            <EmptyMedia variant="icon">
                              <CheckCircle2 />
                            </EmptyMedia>
                            <EmptyTitle>Chưa có công việc nào</EmptyTitle>
                            <EmptyDescription>
                              Thêm nhanh công việc ở trên hoặc dán email vào
                              Ghost Task Detector để AI gợi ý tự động.
                            </EmptyDescription>
                          </EmptyHeader>
                        </Empty>
                      ) : (
                        <div className="flex flex-col gap-2">
                          {activeTasks.map((task) => (
                            <div
                              key={task.id}
                              className="flex items-start justify-between gap-2 rounded-lg border border-border bg-secondary/35 p-3"
                            >
                              <button
                                type="button"
                                className="flex flex-1 items-start gap-2.5 text-left"
                                onClick={() => handleToggleTask(task)}
                              >
                                {task.status === "done" ? (
                                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                                ) : (
                                  <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                )}
                                <div className="flex flex-col gap-1">
                                  <span
                                    className={
                                      task.status === "done"
                                        ? "text-sm text-muted-foreground line-through"
                                        : "text-sm font-medium text-foreground"
                                    }
                                  >
                                    {task.title}
                                  </span>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {task.due_date ? (
                                      <Badge variant="outline">
                                        {task.due_date}
                                      </Badge>
                                    ) : null}
                                    {task.is_ai_suggested ? (
                                      <Badge variant="secondary">AI gợi ý</Badge>
                                    ) : null}
                                  </div>
                                </div>
                              </button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                aria-label="Xóa công việc"
                                onClick={() => handleDeleteTask(task.id)}
                              >
                                <Trash2 />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* TAB 2: BRAIN VAULT */}
              <TabsContent value="vault" className="flex flex-col gap-6 pt-4">
                <Card>
                  <CardHeader className="gap-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="text-base">
                        Thêm tài liệu vào Brain Vault
                      </CardTitle>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground hover:bg-secondary/80">
                        <FileUp className="size-3.5" />
                        Nạp file .txt / .md
                        <input
                          type="file"
                          accept=".txt,.md,text/plain,text/markdown"
                          className="hidden"
                          onChange={handleFileUpload}
                        />
                      </label>
                    </div>
                    <CardDescription>
                      Tài liệu lưu tại đây chỉ phục vụ riêng cho không gian{" "}
                      <strong>{activeWorkspace?.name}</strong>.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                    <FieldGroup>
                      <Field>
                        <FieldLabel htmlFor="vault-title">
                          Tiêu đề tài liệu
                        </FieldLabel>
                        <Input
                          id="vault-title"
                          value={noteTitle}
                          onChange={(e) => setNoteTitle(e.target.value)}
                          placeholder="Ví dụ: Brief dự án, Quy định báo giá, Hồ sơ khách hàng..."
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="vault-content">
                          Nội dung chi tiết
                        </FieldLabel>
                        <Textarea
                          id="vault-content"
                          rows={5}
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                          placeholder="Dán nội dung tài liệu hoặc tải file .txt/.md ở góc trên..."
                        />
                      </Field>
                    </FieldGroup>
                  </CardContent>
                  <CardFooter className="justify-end border-t border-border pt-4">
                    <Button
                      type="button"
                      disabled={isPending || !noteTitle.trim() || !noteContent.trim()}
                      onClick={() => handleAddKnowledge("note")}
                    >
                      {isPending ? <Spinner data-icon="inline-start" /> : <Plus data-icon="inline-start" />}
                      Lưu vào Brain Vault
                    </Button>
                  </CardFooter>
                </Card>

                {activeKnowledge.length === 0 ? (
                  <Empty className="border border-border py-10">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <BookOpen />
                      </EmptyMedia>
                      <EmptyTitle>Brain Vault đang trống</EmptyTitle>
                      <EmptyDescription>
                        Thêm ghi chú đầu tiên để trợ lý AI hiểu rõ bối cảnh,
                        bảng giá và quy trình riêng của không gian này.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {activeKnowledge.map((item) => (
                      <Card key={item.id}>
                        <CardHeader className="gap-1">
                          <div className="flex items-start justify-between gap-2">
                            <CardTitle className="text-sm font-semibold">
                              {item.title}
                            </CardTitle>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              aria-label="Xóa tài liệu"
                              onClick={() => handleDeleteKnowledge(item.id)}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                          <CardDescription className="font-mono text-xs">
                            Nguồn: {item.source_type}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="line-clamp-5 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                            {item.content}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* TAB 3: WORKSPACE SETTINGS */}
              <TabsContent value="settings" className="pt-4">
                <Card className="max-w-2xl">
                  <CardHeader className="gap-1">
                    <CardTitle className="text-base">
                      Cấu hình không gian làm việc
                    </CardTitle>
                    <CardDescription>
                      Điều chỉnh tên hiển thị và giọng văn riêng cho trợ lý AI
                      trong không gian này.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-5">
                    <FieldGroup>
                      <Field>
                        <FieldLabel htmlFor="settings-name">
                          Tên không gian
                        </FieldLabel>
                        <Input
                          id="settings-name"
                          value={settingsName}
                          onChange={(e) => setSettingsName(e.target.value)}
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="settings-tone">
                          Giọng văn phản hồi (Tone of Voice)
                        </FieldLabel>
                        <Textarea
                          id="settings-tone"
                          rows={3}
                          value={settingsTone}
                          onChange={(e) => setSettingsTone(e.target.value)}
                        />
                      </Field>
                    </FieldGroup>
                  </CardContent>
                  <CardFooter className="justify-between border-t border-border pt-4">
                    <span className="font-mono text-xs text-muted-foreground">
                      ID: {activeWorkspace?.id}
                    </span>
                    <Button
                      type="button"
                      disabled={isPending || !settingsName.trim()}
                      onClick={handleSaveSettings}
                    >
                      {isPending ? <Spinner data-icon="inline-start" /> : null}
                      Lưu thay đổi
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>
            </Tabs>
          </main>
        </ScrollArea>
      </div>
    </div>
  );
}
