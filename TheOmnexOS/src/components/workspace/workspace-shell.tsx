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
  Copy,
  FileUp,
  FolderLock,
  Lock,
  LogOut,
  Plus,
  Search,
  Send,
  Settings,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/brand-logo";
import {
  CommandPalette,
  type CommandAction,
} from "@/components/command-palette";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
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
import { cn } from "@/lib/utils";

interface WorkspaceShellProps {
  initialWorkspaces: WorkspaceRecord[];
  initialKnowledge: KnowledgeRecord[];
  initialTasks: TaskRecord[];
  initialSelectedId?: string;
  userEmail: string | null;
  supabaseConfigured: boolean;
  geminiConfigured: boolean;
}

type WorkspaceSection = "command" | "vault" | "settings";

const SECTION_LABELS: Record<WorkspaceSection, string> = {
  command: "Trung tâm điều hành",
  vault: "Kho tri thức",
  settings: "Cài đặt không gian",
};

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
  const [activeTab, setActiveTab] = useState<WorkspaceSection>("command");
  const [workspaces, setWorkspaces] =
    useState<WorkspaceRecord[]>(initialWorkspaces);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>(
    initialSelectedId && initialWorkspaces.some((w) => w.id === initialSelectedId)
      ? initialSelectedId
      : (initialWorkspaces[0]?.id ?? "")
  );
  const [knowledgeItems, setKnowledgeItems] =
    useState<KnowledgeRecord[]>(initialKnowledge);
  const [tasks, setTasks] = useState<TaskRecord[]>(initialTasks);

  // Create Workspace dialog & Raycast Command Palette
  const [createOpen, setCreateOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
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
    () =>
      knowledgeItems.filter((item) => item.workspace_id === selectedWorkspaceId),
    [knowledgeItems, selectedWorkspaceId]
  );
  const activeTasks = useMemo(
    () => tasks.filter((item) => item.workspace_id === selectedWorkspaceId),
    [tasks, selectedWorkspaceId]
  );
  const openTaskCount = useMemo(
    () => activeTasks.filter((t) => t.status === "todo").length,
    [activeTasks]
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

  async function handleCopyDraft() {
    if (!draftOutput) return;
    await navigator.clipboard.writeText(draftOutput);
    toast.success("Đã sao chép bản nháp.");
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

  const commandActions = useMemo<CommandAction[]>(() => {
    const workspaceSwitchers: CommandAction[] = workspaces.map((ws) => ({
      id: `ws-${ws.id}`,
      group: "Chuyển không gian (RLS)",
      label: ws.name,
      hint: ws.id === activeWorkspace?.id ? "Đang mở" : "Chuyển sang",
      icon: FolderLock,
      onSelect: () => {
        setSelectedWorkspaceId(ws.id);
        setSettingsName(ws.name);
        setSettingsTone(ws.tone_of_voice);
        setExtractedResult(null);
        setDraftOutput("");
        toast.info(`Đã chuyển sang không gian "${ws.name}".`);
      },
    }));

    return [
      {
        id: "nav-command",
        group: "Điều hướng nhanh",
        label: "Trung tâm điều hành (Command Center)",
        hint: `${openTaskCount} việc`,
        icon: Sparkles,
        onSelect: () => setActiveTab("command"),
      },
      {
        id: "nav-vault",
        group: "Điều hướng nhanh",
        label: "Kho tri thức (Brain Vault)",
        hint: `${activeKnowledge.length} tài liệu`,
        icon: BookOpen,
        onSelect: () => setActiveTab("vault"),
      },
      {
        id: "nav-settings",
        group: "Điều hướng nhanh",
        label: "Cài đặt không gian & Giọng văn",
        icon: Settings,
        onSelect: () => setActiveTab("settings"),
      },
      {
        id: "act-new-ws",
        group: "Thao tác nhanh",
        label: "Tạo không gian làm việc mới",
        hint: "New",
        icon: Plus,
        onSelect: () => setCreateOpen(true),
      },
      {
        id: "act-sample-email",
        group: "Thao tác nhanh",
        label: "Dán email mẫu vào Ghost Task Detector",
        hint: "AI",
        icon: Sparkles,
        onSelect: () => {
          setActiveTab("command");
          setRawEmailText(SANDBOX_SCENARIOS[0].rawInput);
          toast.info("Đã nạp email mẫu. Bấm Quét việc bỏ quên để chạy Gemini.");
        },
      },
      ...workspaceSwitchers,
    ];
  }, [workspaces, activeWorkspace?.id, openTaskCount, activeKnowledge.length]);

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        actions={commandActions}
        placeholder="Chuyển không gian, mở Brain Vault hoặc chạy thao tác nhanh..."
      />
      {/* Precision Dark Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-sidebar-border bg-sidebar p-3.5 md:flex">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between px-1 pt-0.5">
            <Link href="/">
              <BrandLogo />
            </Link>
          </div>

          {/* Workspace Switcher + New Dialog */}
          <div className="flex items-center gap-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 flex-1 justify-between bg-card/70 text-left text-[13px]"
                  />
                }
              >
                <span className="truncate font-medium">
                  {activeWorkspace?.name ?? "Chưa có không gian"}
                </span>
                <ChevronsUpDown data-icon="inline-end" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-60">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Không gian độc lập (RLS)</DropdownMenuLabel>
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
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className="size-8 shrink-0 bg-card/70"
                    aria-label="Thêm không gian mới"
                  />
                }
              >
                <Plus />
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Tạo không gian làm việc độc lập</DialogTitle>
                  <DialogDescription>
                    Dữ liệu Brain Vault, công việc và giọng văn sẽ được cô lập
                    hoàn toàn cho không gian này.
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
                    size="sm"
                    className="cta-bone font-medium"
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

          {/* Primary Workspace Navigation */}
          <nav className="flex flex-col gap-1" aria-label="Điều hướng không gian">
            <button
              type="button"
              onClick={() => setActiveTab("command")}
              className={cn(
                "flex h-8 items-center justify-between rounded-md px-2.5 text-[13px] transition-colors",
                activeTab === "command"
                  ? "bg-white/[0.07] font-medium text-foreground"
                  : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground"
              )}
            >
              <span className="flex items-center gap-2">
                <Sparkles
                  className={cn(
                    "size-3.5",
                    activeTab === "command" ? "text-primary" : "text-muted-foreground"
                  )}
                />
                <span>Trung tâm điều hành</span>
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {openTaskCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("vault")}
              className={cn(
                "flex h-8 items-center justify-between rounded-md px-2.5 text-[13px] transition-colors",
                activeTab === "vault"
                  ? "bg-white/[0.07] font-medium text-foreground"
                  : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground"
              )}
            >
              <span className="flex items-center gap-2">
                <BookOpen
                  className={cn(
                    "size-3.5",
                    activeTab === "vault" ? "text-primary" : "text-muted-foreground"
                  )}
                />
                <span>Kho tri thức</span>
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {activeKnowledge.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={cn(
                "flex h-8 items-center justify-between rounded-md px-2.5 text-[13px] transition-colors",
                activeTab === "settings"
                  ? "bg-white/[0.07] font-medium text-foreground"
                  : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground"
              )}
            >
              <span className="flex items-center gap-2">
                <Settings
                  className={cn(
                    "size-3.5",
                    activeTab === "settings" ? "text-primary" : "text-muted-foreground"
                  )}
                />
                <span>Cài đặt không gian</span>
              </span>
            </button>
          </nav>

          <Separator />

          {/* Isolation status indicator */}
          <div className="flex flex-col gap-1.5 rounded-lg border border-sidebar-border bg-card/50 p-3 text-xs">
            <div className="flex items-center gap-1.5 font-medium text-foreground">
              <Lock className="size-3 text-primary" />
              <span>Cô lập dữ liệu RLS</span>
            </div>
            <p className="leading-relaxed text-muted-foreground">
              Ngữ cảnh AI bị khóa cứng trong phạm vi{" "}
              <span className="text-foreground">{activeWorkspace?.name}</span>.
            </p>
          </div>
        </div>

        {/* Account footer */}
        <div className="flex flex-col gap-2 border-t border-sidebar-border pt-3">
          <div className="flex flex-col gap-0.5 px-1.5 text-xs">
            <span className="truncate font-medium text-foreground">
              {userEmail ?? "Chế độ xem thử"}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {supabaseConfigured ? "Supabase RLS Active" : "Local Preview"}
            </span>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 justify-start text-[13px] text-muted-foreground hover:text-foreground"
            onClick={handleSignOut}
          >
            <LogOut data-icon="inline-start" />
            {userEmail ? "Đăng xuất" : "Về trang đăng nhập"}
          </Button>
        </div>
      </aside>

      {/* Main Precision Dark Workbench */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass-chrome sticky top-0 z-30 flex h-12 shrink-0 items-center justify-between border-b border-border px-5">
          <div className="flex items-center gap-2 text-[13px]">
            <span className="truncate font-medium text-foreground">
              {activeWorkspace?.name ?? "TheOmnexOS"}
            </span>
            <span className="text-muted-foreground">/</span>
            <span className="text-muted-foreground">
              {SECTION_LABELS[activeTab]}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden h-7 items-center gap-2 rounded-md border border-border bg-white/[0.03] px-2 text-xs text-muted-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06] hover:text-foreground sm:inline-flex"
              aria-label="Mở bảng lệnh nhanh"
            >
              <Search className="size-3.5" />
              <span className="pr-1">Lệnh nhanh</span>
              <span className="flex items-center gap-0.5">
                <Kbd>⌘</Kbd>
                <Kbd>K</Kbd>
              </span>
            </button>
            <Badge variant="outline" className="font-mono text-[11px]">
              <span
                className={cn(
                  "mr-1.5 inline-block size-1.5 rounded-full",
                  geminiConfigured ? "bg-emerald-400" : "bg-amber-400"
                )}
              />
              {geminiConfigured ? "Gemini Ready" : "Thiếu Gemini Key"}
            </Badge>
          </div>
        </header>

        <ScrollArea className="flex-1">
          <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-6">
            {!supabaseConfigured || !geminiConfigured ? (
              <Alert>
                <AlertCircle />
                <AlertTitle>Thiếu biến môi trường trong .env.local</AlertTitle>
                <AlertDescription>
                  {!supabaseConfigured
                    ? "Thiếu khóa Supabase (đang chạy chế độ xem thử). "
                    : ""}
                  {!geminiConfigured
                    ? "Thiếu GOOGLE_GENERATIVE_AI_API_KEY để chạy Ghost Task Detector & AI Draft."
                    : ""}
                </AlertDescription>
              </Alert>
            ) : null}

            <Tabs
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as WorkspaceSection)}
              className="w-full"
            >
              {/* Mobile-only tab bar (desktop uses left sidebar) */}
              <TabsList className="md:hidden">
                <TabsTrigger value="command">Điều hành</TabsTrigger>
                <TabsTrigger value="vault">
                  Brain Vault ({activeKnowledge.length})
                </TabsTrigger>
                <TabsTrigger value="settings">Cài đặt</TabsTrigger>
              </TabsList>

              {/* TAB 1: COMMAND CENTER */}
              <TabsContent
                value="command"
                className="grid grid-cols-1 gap-5 lg:grid-cols-12"
              >
                <div className="flex flex-col gap-5 lg:col-span-7">
                  {/* Ghost Task Detector */}
                  <Card className="surface-rim relative overflow-hidden bg-card">
                    {isExtracting ? (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px overflow-hidden"
                      >
                        <div className="animate-specular-beam h-full w-1/2 bg-gradient-to-r from-transparent via-primary to-transparent" />
                      </div>
                    ) : null}
                    <CardHeader className="gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-[15px] font-medium">
                          Ghost Task Detector
                        </CardTitle>
                        <Button
                          type="button"
                          size="xs"
                          variant="ghost"
                          className="text-muted-foreground"
                          onClick={() =>
                            setRawEmailText(SANDBOX_SCENARIOS[0].rawInput)
                          }
                        >
                          Dán email mẫu
                        </Button>
                      </div>
                      <CardDescription className="text-[13px]">
                        Dán email, tin nhắn hoặc biên bản họp để tự động nhặt ra
                        lời hứa và đầu việc có nguy cơ bị quên.
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-3.5">
                      <Textarea
                        rows={5}
                        className="bg-background/70 text-[13px] leading-relaxed"
                        value={rawEmailText}
                        onChange={(e) => setRawEmailText(e.target.value)}
                        placeholder="Ví dụ: Thứ Năm này trước 15h em gửi lại báo giá gói Team và phương án tối ưu ngân sách nhé..."
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-muted-foreground">
                          Structured JSON Output · Zod
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          className="cta-bone font-medium"
                          disabled={
                            isExtracting || rawEmailText.trim().length < 10
                          }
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
                        <div className="flex flex-col gap-3 rounded-lg border border-border bg-background/60 p-3.5">
                          <p className="text-[13px] leading-relaxed text-muted-foreground">
                            {extractedResult.summary}
                          </p>
                          <div className="overflow-hidden rounded-md border border-border bg-card">
                            {extractedResult.tasks.map((item, idx) => (
                              <div
                                key={`${item.title}-${idx}`}
                                className={cn(
                                  "flex items-start justify-between gap-3 p-3",
                                  idx > 0 && "border-t border-border"
                                )}
                              >
                                <div className="flex flex-col gap-1">
                                  <span className="text-[13px] font-medium text-foreground">
                                    {item.title}
                                  </span>
                                  {item.dueDate ? (
                                    <span className="font-mono text-[11px] text-muted-foreground">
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

                  {/* AI Draft */}
                  <Card className="surface-rim bg-card">
                    <CardHeader className="gap-1">
                      <CardTitle className="text-[15px] font-medium">
                        Soạn phản hồi theo giọng văn Workspace
                      </CardTitle>
                      <CardDescription className="text-[13px]">
                        Giọng văn áp dụng:{" "}
                        <span className="text-foreground">
                          {activeWorkspace?.tone_of_voice}
                        </span>
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-3.5">
                      <Textarea
                        rows={3}
                        className="bg-background/70 text-[13px] leading-relaxed"
                        value={draftInstruction}
                        onChange={(e) => setDraftInstruction(e.target.value)}
                        placeholder="Ví dụ: Viết email xác nhận với khách hàng rằng team sẽ gửi phương án tối ưu CPA trước 15h thứ Năm..."
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-muted-foreground">
                          Nguồn: {activeKnowledge.length} tài liệu Brain Vault
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled={
                            isDrafting || draftInstruction.trim().length < 5
                          }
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
                        <div className="flex flex-col gap-2 rounded-lg border border-border bg-background p-4">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] text-muted-foreground">
                              Bản nháp tạo bởi Gemini
                            </span>
                            <Button
                              type="button"
                              size="xs"
                              variant="ghost"
                              onClick={handleCopyDraft}
                            >
                              <Copy data-icon="inline-start" />
                              Sao chép
                            </Button>
                          </div>
                          <Separator />
                          <div className="whitespace-pre-wrap text-[13px] leading-[1.65] text-foreground">
                            {draftOutput}
                          </div>
                        </div>
                      ) : null}
                    </CardContent>
                  </Card>
                </div>

                {/* Right: Linear-style Dense Task List */}
                <div className="lg:col-span-5">
                  <Card className="surface-rim bg-card">
                    <CardHeader className="gap-1">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-[15px] font-medium">
                          Danh sách công việc
                        </CardTitle>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {openTaskCount} đang mở
                        </span>
                      </div>
                      <CardDescription className="text-[13px]">
                        Đầu việc thuộc riêng không gian hiện tại.
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-3.5">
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
                          className="h-8 bg-background/70 text-[13px]"
                          value={quickTaskTitle}
                          onChange={(e) => setQuickTaskTitle(e.target.value)}
                          placeholder="Thêm nhanh đầu việc..."
                        />
                        <Button type="submit" size="sm" variant="secondary">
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
                              Thêm đầu việc ở trên hoặc dùng Ghost Task Detector
                              để trích xuất tự động từ email.
                            </EmptyDescription>
                          </EmptyHeader>
                        </Empty>
                      ) : (
                        <div className="overflow-hidden rounded-lg border border-border bg-background/50">
                          {activeTasks.map((task, idx) => (
                            <div
                              key={task.id}
                              className={cn(
                                "flex items-start justify-between gap-2 px-3 py-2.5 transition-colors hover:bg-white/[0.025]",
                                idx > 0 && "border-t border-border"
                              )}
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
                                    className={cn(
                                      "text-[13px] leading-snug",
                                      task.status === "done"
                                        ? "text-muted-foreground line-through"
                                        : "font-medium text-foreground"
                                    )}
                                  >
                                    {task.title}
                                  </span>
                                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
                                    {task.due_date ? (
                                      <span>{task.due_date}</span>
                                    ) : null}
                                    {task.is_ai_suggested ? (
                                      <span className="text-primary">
                                        AI trích xuất
                                      </span>
                                    ) : null}
                                  </div>
                                </div>
                              </button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                aria-label="Xóa công việc"
                                className="text-muted-foreground hover:text-destructive"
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
              <TabsContent value="vault" className="flex flex-col gap-5">
                <Card className="surface-rim bg-card">
                  <CardHeader className="gap-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="text-[15px] font-medium">
                        Thêm tài liệu vào Brain Vault
                      </CardTitle>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:bg-secondary/80">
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
                    <CardDescription className="text-[13px]">
                      Tri thức lưu tại đây bị cô lập hoàn toàn trong{" "}
                      <span className="text-foreground">
                        {activeWorkspace?.name}
                      </span>
                      .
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
                          className="bg-background/70 text-[13px]"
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
                          className="bg-background/70 text-[13px] leading-relaxed"
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                          placeholder="Dán nội dung tài liệu hoặc nạp file .txt/.md ở góc trên..."
                        />
                      </Field>
                    </FieldGroup>
                  </CardContent>
                  <CardFooter className="justify-end border-t border-border pt-4">
                    <Button
                      type="button"
                      size="sm"
                      className="cta-bone font-medium"
                      disabled={
                        isPending || !noteTitle.trim() || !noteContent.trim()
                      }
                      onClick={() => handleAddKnowledge("note")}
                    >
                      {isPending ? (
                        <Spinner data-icon="inline-start" />
                      ) : (
                        <Plus data-icon="inline-start" />
                      )}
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
                        Thêm ghi chú đầu tiên để AI hiểu rõ bối cảnh, bảng giá
                        và quy trình của riêng không gian này.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {activeKnowledge.map((item) => (
                      <Card key={item.id} className="surface-rim bg-card">
                        <CardHeader className="gap-1">
                          <div className="flex items-start justify-between gap-2">
                            <CardTitle className="text-[14px] font-medium">
                              {item.title}
                            </CardTitle>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              aria-label="Xóa tài liệu"
                              className="text-muted-foreground hover:text-destructive"
                              onClick={() => handleDeleteKnowledge(item.id)}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                          <CardDescription className="font-mono text-[11px]">
                            Nguồn: {item.source_type}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="line-clamp-5 whitespace-pre-wrap text-[13px] leading-relaxed text-muted-foreground">
                            {item.content}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* TAB 3: WORKSPACE SETTINGS */}
              <TabsContent value="settings">
                <Card className="surface-rim max-w-2xl bg-card">
                  <CardHeader className="gap-1">
                    <CardTitle className="text-[15px] font-medium">
                      Cấu hình không gian làm việc
                    </CardTitle>
                    <CardDescription className="text-[13px]">
                      Cập nhật tên hiển thị và giọng văn riêng cho trợ lý AI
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
                          className="bg-background/70 text-[13px]"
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
                          className="bg-background/70 text-[13px]"
                          value={settingsTone}
                          onChange={(e) => setSettingsTone(e.target.value)}
                        />
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {TONE_PRESETS.map((preset) => (
                            <Button
                              key={preset}
                              type="button"
                              size="xs"
                              variant={
                                settingsTone === preset ? "default" : "secondary"
                              }
                              onClick={() => setSettingsTone(preset)}
                            >
                              {preset}
                            </Button>
                          ))}
                        </div>
                      </Field>
                    </FieldGroup>
                  </CardContent>
                  <CardFooter className="justify-between border-t border-border pt-4">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      Workspace ID: {activeWorkspace?.id}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      className="cta-bone font-medium"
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
