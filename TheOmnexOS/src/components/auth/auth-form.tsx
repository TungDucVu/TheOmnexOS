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
        toast.error("Supabase keys missing in .env.local");
        return;
      }

      if (!email.trim() || password.length < 6) {
        toast.error("Enter a valid email and 6+ character password");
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
        toast.success("Signed in");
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
        toast.success("Account created. Check email or continue setup.");
        router.push("/onboarding");
        router.refresh();
      }
    });
  }

  function handleGoogleLogin() {
    startTransition(async () => {
      const supabase = createClient();
      if (!supabase) {
        toast.error("Supabase keys missing in .env.local");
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
          Sign in to TheOmnexOS
        </CardTitle>
        <CardDescription className="text-[13px]">
          Open your RLS-isolated workspaces
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        {!supabaseConfigured ? (
          <Alert>
            <AlertCircle />
            <AlertTitle>Supabase not configured</AlertTitle>
            <AlertDescription>
              Add <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
              <code className="font-mono text-xs">.env.local</code> to enable auth.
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
          Continue with Google
        </Button>

        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <Separator className="flex-1" />
          <span>or email</span>
          <Separator className="flex-1" />
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login" className="text-[13px]">
              Sign in
            </TabsTrigger>
            <TabsTrigger value="signup" className="text-[13px]">
              Sign up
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
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="login-password">Password</FieldLabel>
                  <Input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Min. 6 characters"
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
                Sign in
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
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="signup-password">Password</FieldLabel>
                  <Input
                    id="signup-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Min. 6 characters"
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
                Create account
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
            Open workspace preview
          </Link>
        </CardFooter>
      ) : null}
    </Card>
  );
}
