"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, KeyRound, Mail } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export function AuthForm({ supabaseConfigured }: { supabaseConfigured: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleEmailAuth(mode: "login" | "signup") {
    startTransition(async () => {
      const supabase = createClient();
      if (!supabase) {
        toast.error("Chưa cấu hình Supabase key trong .env.local.");
        return;
      }

      if (!email.trim() || password.length < 6) {
        toast.error("Nhập email hợp lệ và mật khẩu tối thiểu 6 ký tự.");
        return;
      }

      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success("Đăng nhập thành công.");
        router.push("/workspace");
        router.refresh();
      } else {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
          },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success("Đăng ký thành công. Kiểm tra email hoặc tiếp tục thiết lập.");
        router.push("/onboarding");
        router.refresh();
      }
    });
  }

  function handleGoogleLogin() {
    startTransition(async () => {
      const supabase = createClient();
      if (!supabase) {
        toast.error("Chưa cấu hình Supabase key trong .env.local.");
        return;
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      });
      if (error) {
        toast.error(error.message);
      }
    });
  }

  return (
    <Card className="surface-float w-full max-w-md border-white/10 bg-card">
      <CardHeader className="gap-1.5">
        <CardTitle className="text-lg font-medium tracking-[-0.02em]">
          Truy cập TheOmnexOS
        </CardTitle>
        <CardDescription className="text-[13px]">
          Đăng nhập để mở các không gian làm việc được bảo vệ bởi PostgreSQL RLS.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        {!supabaseConfigured ? (
          <Alert>
            <AlertCircle />
            <AlertTitle>Chưa phát hiện cấu hình Supabase</AlertTitle>
            <AlertDescription>
              Điền <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> và{" "}
              <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> vào{" "}
              <code className="font-mono text-xs">.env.local</code> để kích hoạt đăng nhập thật.
            </AlertDescription>
          </Alert>
        ) : null}

        <Button
          type="button"
          variant="outline"
          className="h-9 w-full text-[13px]"
          disabled={isPending || !supabaseConfigured}
          onClick={handleGoogleLogin}
        >
          {isPending ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <KeyRound data-icon="inline-start" />
          )}
          Tiếp tục với Google
        </Button>

        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <Separator className="flex-1" />
          <span>hoặc dùng email</span>
          <Separator className="flex-1" />
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login" className="text-[13px]">
              Đăng nhập
            </TabsTrigger>
            <TabsTrigger value="signup" className="text-[13px]">
              Tạo tài khoản
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="pt-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleEmailAuth("login");
              }}
              className="flex flex-col gap-4"
            >
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="login-email">Email</FieldLabel>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="ban@congty.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="login-password">Mật khẩu</FieldLabel>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="Tối thiểu 6 ký tự"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </Field>
              </FieldGroup>

              <Button
                type="submit"
                className={cn("cta-bone h-9 w-full text-[13px] font-medium")}
                disabled={isPending || !supabaseConfigured}
              >
                {isPending ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <Mail data-icon="inline-start" />
                )}
                Đăng nhập
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup" className="pt-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleEmailAuth("signup");
              }}
              className="flex flex-col gap-4"
            >
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="signup-email">Email</FieldLabel>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="ban@congty.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="signup-password">Mật khẩu</FieldLabel>
                  <Input
                    id="signup-password"
                    type="password"
                    placeholder="Tối thiểu 6 ký tự"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </Field>
              </FieldGroup>

              <Button
                type="submit"
                className={cn("cta-bone h-9 w-full text-[13px] font-medium")}
                disabled={isPending || !supabaseConfigured}
              >
                {isPending ? <Spinner data-icon="inline-start" /> : null}
                Tạo tài khoản mới
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>

      {!supabaseConfigured ? (
        <CardFooter className="border-t border-border pt-4">
          <Link
            href="/workspace"
            className={buttonVariants({
              variant: "secondary",
              className: "w-full text-[13px]",
            })}
          >
            Mở chế độ xem thử Workspace
          </Link>
        </CardFooter>
      ) : null}
    </Card>
  );
}
