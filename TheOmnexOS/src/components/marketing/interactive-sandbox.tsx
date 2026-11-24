"use client";

import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  FolderLock,
  Lock,
  RotateCw,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SANDBOX_SCENARIOS } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

export function InteractiveSandbox() {
  const [selectedId, setSelectedId] = useState<string>(SANDBOX_SCENARIOS[0].id);
  const [completedTitles, setCompletedTitles] = useState<string[]>([]);
  const [scanNonce, setScanNonce] = useState<number>(1);

  const scenario =
    SANDBOX_SCENARIOS.find((item) => item.id === selectedId) ??
    SANDBOX_SCENARIOS[0];

  function selectScenario(id: string) {
    setSelectedId(id);
    setScanNonce((n) => n + 1);
  }

  function toggleTask(title: string) {
    setCompletedTitles((prev) =>
      prev.includes(title)
        ? prev.filter((item) => item !== title)
        : [...prev, title]
    );
  }

  return (
    <div className="surface-float relative overflow-hidden rounded-xl border border-white/10 bg-card">
      {/* Linear signature quiet specular light beam traveling along the top 1px edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px overflow-hidden"
      >
        <div className="animate-specular-beam h-full w-1/3 bg-gradient-to-r from-transparent via-primary/90 to-transparent" />
      </div>

      {/* Window chrome bar */}
      <div className="flex h-11 items-center justify-between border-b border-border bg-sidebar px-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
          </div>
          <Separator orientation="vertical" className="h-4" />
          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium text-foreground">
              {scenario.workspaceName}
            </span>
            <span className="text-muted-foreground">/</span>
            <span className="text-muted-foreground">Command Center</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="xs"
            variant="ghost"
            className="hidden text-[11px] text-muted-foreground hover:text-foreground sm:inline-flex"
            onClick={() => setScanNonce((n) => n + 1)}
          >
            <RotateCw data-icon="inline-start" />
            Quét lại
          </Button>
          <Badge
            variant="outline"
            className="hidden font-mono text-[11px] sm:inline-flex"
          >
            <Lock data-icon="inline-start" />
            RLS Isolated
          </Badge>
          <div className="flex items-center gap-1 md:hidden">
            {SANDBOX_SCENARIOS.map((item) => (
              <Button
                key={item.id}
                type="button"
                size="xs"
                variant={item.id === scenario.id ? "secondary" : "ghost"}
                onClick={() => selectScenario(item.id)}
              >
                {item.id === "agency" ? "Agency" : "Sales"}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Split app preview */}
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Mini Workspace Sidebar */}
        <div className="hidden flex-col justify-between border-r border-border bg-sidebar/70 p-3.5 md:col-span-4 md:flex">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <span className="px-2 pb-1 text-[11px] font-medium text-muted-foreground">
                Không gian tách biệt
              </span>
              {SANDBOX_SCENARIOS.map((item) => {
                const active = item.id === scenario.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectScenario(item.id)}
                    className={cn(
                      "flex items-center justify-between rounded-md px-2.5 py-2 text-left text-[13px] transition-colors",
                      active
                        ? "bg-white/[0.07] font-medium text-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]"
                        : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground"
                    )}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <FolderLock
                        className={cn(
                          "size-3.5 shrink-0",
                          active ? "text-primary" : "text-muted-foreground"
                        )}
                      />
                      <span className="truncate">{item.workspaceName}</span>
                    </span>
                    {active ? (
                      <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <Separator />

            <div className="flex flex-col gap-1.5 px-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <BookOpen className="size-3.5 text-primary" />
                Giọng văn Brain Vault
              </span>
              <p className="leading-relaxed text-muted-foreground">
                {scenario.tone}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-md border border-border bg-background/60 p-2.5 font-mono text-[11px] text-muted-foreground">
            Dữ liệu chỉ truy vấn trong phạm vi workspace hiện tại.
          </div>
        </div>

        {/* Live Command Center Preview */}
        <div className="flex flex-col gap-4 bg-background/40 p-5 md:col-span-8">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-foreground">
                Nội dung đầu vào ({scenario.label})
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                Input · Email / Ghi chú
              </span>
            </div>

            {/* Scanned text box with laser hairline sweep on scenario change */}
            <div className="surface-rim relative overflow-hidden rounded-lg border border-border bg-secondary/45 p-3.5 text-[13px] leading-relaxed text-muted-foreground">
              <div
                key={`scan-${scanNonce}`}
                aria-hidden="true"
                className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-primary/20 to-transparent"
              />
              {scenario.rawInput}
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                <Sparkles className="size-3.5 text-primary" />
                Ghost Task Detector — Bóc tách tức thì
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {scenario.extractedTasks.length} đầu việc được phát hiện
              </span>
            </div>

            <p className="text-[13px] leading-relaxed text-muted-foreground">
              {scenario.summary}
            </p>

            <div className="overflow-hidden rounded-lg border border-border bg-card">
              {scenario.extractedTasks.map((task, idx) => {
                const isDone = completedTitles.includes(task.title);
                return (
                  <button
                    key={`${scanNonce}-${task.title}`}
                    type="button"
                    style={{ animationDelay: `${idx * 65}ms` }}
                    onClick={() => toggleTask(task.title)}
                    className={cn(
                      "animate-row-enter flex w-full items-start justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-white/[0.03]",
                      idx > 0 && "border-t border-border"
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      {isDone ? (
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                      ) : (
                        <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      )}
                      <div className="flex flex-col gap-0.5">
                        <span
                          className={cn(
                            "text-[13px] font-medium",
                            isDone
                              ? "text-muted-foreground line-through"
                              : "text-foreground"
                          )}
                        >
                          {task.title}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          Hạn: {task.dueDate}
                        </span>
                      </div>
                    </div>

                    <Badge
                      variant={
                        task.priority === "high" ? "default" : "secondary"
                      }
                      className="shrink-0 text-[11px]"
                    >
                      {task.priority === "high" ? "Cao" : "Trung bình"}
                    </Badge>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
