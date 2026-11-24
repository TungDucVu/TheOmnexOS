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
    <Card className="w-full max-w-md border-border bg-card">
      <CardHeader className="gap-1.5">
        <CardTitle className="text-xl">Truy cập TheOmnexOS</CardTitle>
        <CardDescription>
          Đăng nhập để đồng bộ không gian làm việc tách biệt theo tài khoản của
          bạn.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        {!supabaseConfigured ? (
          <Alert>
            <AlertCircle />
            <AlertTitle>Chế độ chưa điền khóa Supabase</AlertTitle>
            <AlertDescription>
              Bạn chưa điền <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> và{" "}
              <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> vào{" "}
              <code className="font-mono text-xs">.env.local</code>. Bạn vẫn có thể mở
              trước giao diện ở chế độ xem thử bên dưới.
            </AlertDescription>
          </Alert>
        ) : null}

        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={isPending || !supabaseConfigured}
          onClick={handleGoogleLogin}
        >
          {isPending ? <Spinner data-icon="inline-start" /> : <KeyRound data-icon="inline-start" />}
          Tiếp tục với Google (1-Click)
        </Button>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <Separator className="flex-1" />
          <span>hoặc dùng email</span>
          <Separator className="flex-1" />
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Đăng nhập</TabsTrigger>
            <TabsTrigger value="signup">Tạo tài khoản</TabsTrigger>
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
                className="w-full"
                disabled={isPending || !supabaseConfigured}
              >
                {isPending ? <Spinner data-icon="inline-start" /> : <Mail data-icon="inline-start" />}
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
                className="w-full"
                disabled={isPending || !supabaseConfigured}
              >
                {isPending ? <Spinner data-icon="inline-start" /> : null}
                Tạo tài khoản mới
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>

      <CardFooter className="flex flex-col gap-2 border-t border-border pt-4">
        <Link
          href="/workspace"
          className={buttonVariants({
            variant: "secondary",
            className: "w-full",
          })}
        >
          Mở trước giao diện Workspace (Chế độ xem thử)
        </Link>
      </CardFooter>
    </Card>
  );
}
