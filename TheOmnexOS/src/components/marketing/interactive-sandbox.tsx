"use client";

import { useState } from "react";
import { CheckCircle2, Lock, Sparkles } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import { SANDBOX_SCENARIOS } from "@/lib/sample-data";

export function InteractiveSandbox() {
  const [selectedId, setSelectedId] = useState<string>(SANDBOX_SCENARIOS[0].id);
  const [revealed, setRevealed] = useState<boolean>(true);

  const scenario =
    SANDBOX_SCENARIOS.find((item) => item.id === selectedId) ??
    SANDBOX_SCENARIOS[0];

  function handleSwitch(id: string) {
    setSelectedId(id);
    setRevealed(true);
  }

  return (
    <Card className="border-border bg-card shadow-lg">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{scenario.workspaceName}</Badge>
            <Badge variant="outline">
              <Lock data-icon="inline-start" />
              Cô lập RLS
            </Badge>
          </div>
          <div className="flex items-center gap-1.5">
            {SANDBOX_SCENARIOS.map((item) => (
              <Button
                key={item.id}
                type="button"
                size="xs"
                variant={item.id === scenario.id ? "default" : "ghost"}
                onClick={() => handleSwitch(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <CardTitle className="text-base">
            Trải nghiệm Ghost Task Detector trực tiếp
          </CardTitle>
          <CardDescription>
            Giọng văn không gian: {scenario.tone}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="rounded-lg border border-border bg-background/70 p-3.5 text-sm leading-relaxed text-muted-foreground">
          {scenario.rawInput}
        </div>

        <Separator />

        {revealed ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                <Sparkles className="size-3.5 text-primary" />
                Việc có nguy cơ bị bỏ quên AI vừa nhặt ra
              </span>
              <Badge variant="secondary">
                {scenario.extractedTasks.length} đầu việc
              </Badge>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              {scenario.summary}
            </p>

            <div className="flex flex-col gap-2">
              {scenario.extractedTasks.map((task) => (
                <div
                  key={task.title}
                  className="flex items-start justify-between gap-3 rounded-lg border border-border bg-secondary/50 p-3"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-medium text-foreground">
                        {task.title}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">
                        Hạn: {task.dueDate}
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant={
                      task.priority === "high" ? "default" : "secondary"
                    }
                  >
                    {task.priority === "high" ? "Ưu tiên cao" : "Trung bình"}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </CardContent>

      <CardFooter className="justify-between border-t border-border pt-4 text-xs text-muted-foreground">
        <span>Chạy thật với Gemini Free Tier qua Vercel AI SDK</span>
        <Button
          type="button"
          size="xs"
          variant="outline"
          onClick={() => setRevealed((prev) => !prev)}
        >
          {revealed ? "Thu gọn kết quả" : "Xem AI bóc tách"}
        </Button>
      </CardFooter>
    </Card>
  );
}
