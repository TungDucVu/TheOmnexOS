"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export type AuthScreenMode = "login" | "signup";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.62H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.09C6.23 6.87 8.88 4.76 12 4.76Z"
      />
    </svg>
  );
}

export function AuthForm({
  supabaseConfigured,
  mode = "login",
}: {
  supabaseConfigured: boolean;
  mode?: AuthScreenMode;
}) {
  const searchParams = useSearchParams();
  const callbackError = searchParams.get("error");
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [isPending, startTransition] = useTransition();
  const isSignUp = mode === "signup";

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSec]);

  function buildCallbackUrl() {
    const requestedNext = searchParams.get("next");
    const safeNext =
      requestedNext &&
      requestedNext.startsWith("/") &&
      !requestedNext.startsWith("//")
        ? requestedNext
        : "";

    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("intent", mode);
    if (safeNext && mode === "login") {
      callbackUrl.searchParams.set("next", safeNext);
    }
    return callbackUrl.toString();
  }

  function handleGoogleAuth() {
    startTransition(async () => {
      const supabase = createClient();
      if (!supabase) {
        toast.error("Supabase keys missing in .env.local");
        return;
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: buildCallbackUrl(),
          queryParams: {
            prompt: "select_account",
          },
        },
      });
      if (error) {
        toast.error(error.message);
      }
    });
  }

  function handleEmailAuth() {
    if (cooldownSec > 0) return;
    const trimmed = email.trim();
    if (!trimmed) {
      toast.error("Enter a valid email address");
      return;
    }

    startTransition(async () => {
      const supabase = createClient();
      if (!supabase) {
        toast.error("Supabase keys missing in .env.local");
        return;
      }

      const { error } = await supabase.auth.signInWithOtp({
        email: trimmed,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: buildCallbackUrl(),
        },
      });

      if (error) {
        const isRateLimit = /rate limit/i.test(error.message);
        toast.error(
          isRateLimit
            ? "Email sending limit reached. Try Google sign-in or wait a moment."
            : error.message
        );
        return;
      }

      setEmailSent(true);
      setCooldownSec(60);
      toast.success("Check your email for your sign-in link");
    });
  }

  return (
    <div className="flex w-full max-w-[332px] flex-col items-center gap-6 text-center">
      {/* Omnex Mark */}
      <Link
        href="/"
        aria-label="Back to TheOmnexOS home"
        className="flex size-12 items-center justify-center rounded-xl border border-white/[0.1] bg-[#13141a] transition-colors duration-150 hover:border-primary/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
      >
        <Image
          src="/brand/theomnex-mark.png"
          alt="TheOmnexOS"
          width={24}
          height={24}
          className="size-6 object-contain"
        />
      </Link>

      {/* Heading */}
      <div className="flex flex-col gap-1.5">
        <h1 className="text-xl font-medium tracking-[-0.02em] text-foreground">
          {isSignUp ? "Create your Omnex account" : "Log in to TheOmnexOS"}
        </h1>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {isSignUp
            ? "Start with your own private workspace."
            : "Continue to your isolated workspaces."}
        </p>
      </div>

      {/* Callback Error Notice */}
      {callbackError ? (
        <div
          role="alert"
          className="flex w-full items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-left text-xs text-destructive"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
          <span>
            {callbackError === "auth_callback_failed"
              ? "Sign-in could not be completed. Please try again."
              : callbackError}
          </span>
        </div>
      ) : null}

      {/* Actions */}
      <div className="flex w-full flex-col gap-2.5">
        <Button
          type="button"
          className="cta-bone h-10 w-full gap-2.5 rounded-lg text-sm font-medium"
          disabled={isPending || !supabaseConfigured}
          onClick={handleGoogleAuth}
        >
          {isPending && !emailOpen ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <GoogleMark />
          )}
          <span>
            {isSignUp ? "Sign up with Google" : "Continue with Google"}
          </span>
        </Button>

        {!emailOpen ? (
          <Button
            type="button"
            variant="outline"
            disabled={isPending || !supabaseConfigured}
            onClick={() => setEmailOpen(true)}
            className="press-tactile h-10 w-full gap-2 rounded-lg border-white/[0.1] bg-[#13141a] text-sm font-medium text-foreground hover:bg-[#1a1b23]"
          >
            <Mail className="size-4 text-muted-foreground" strokeWidth={1.6} />
            <span>
              {isSignUp ? "Sign up with email" : "Continue with email"}
            </span>
          </Button>
        ) : emailSent ? (
          <div className="animate-pane-enter flex flex-col items-center gap-2 rounded-lg border border-[#4cc38a]/35 bg-[#4cc38a]/10 p-3.5 text-center">
            <CheckCircle2
              className="size-4 text-[#4cc38a]"
              strokeWidth={1.75}
            />
            <span className="text-xs font-medium text-foreground">
              Check your inbox
            </span>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              We sent a magic link to{" "}
              <span className="text-foreground">{email.trim()}</span>.
            </p>
            <button
              type="button"
              onClick={() => {
                setEmailSent(false);
                setEmail("");
              }}
              className="cursor-pointer font-mono text-[10px] text-muted-foreground transition-colors hover:text-foreground"
            >
              Use another email
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleEmailAuth();
            }}
            className="animate-pane-enter flex w-full flex-col gap-2"
          >
            <Input
              type="email"
              autoFocus
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 rounded-lg border-white/[0.12] bg-[#13141a] text-xs"
              required
            />
            <Button
              type="submit"
              variant="outline"
              disabled={isPending || !email.trim() || cooldownSec > 0}
              className="press-tactile h-10 w-full gap-2 rounded-lg border-white/[0.12] bg-[#181922] text-xs font-medium text-foreground hover:bg-[#1f202b]"
            >
              {isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Mail className="size-3.5" strokeWidth={1.6} />
              )}
              <span>
                {cooldownSec > 0
                  ? `Wait ${cooldownSec}s before resending`
                  : isSignUp
                    ? "Send sign-up link"
                    : "Send sign-in link"}
              </span>
            </Button>
          </form>
        )}

        {!supabaseConfigured ? (
          <Link
            href="/workspace"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "h-9 w-full rounded-lg text-xs text-muted-foreground hover:text-foreground"
            )}
          >
            Open workspace preview
          </Link>
        ) : null}
      </div>

      {/* Mode Switch Reminder */}
      <p className="text-xs text-muted-foreground">
        {isSignUp ? (
          <>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-foreground underline-offset-4 transition-colors duration-150 hover:text-primary hover:underline"
            >
              Log in
            </Link>
          </>
        ) : (
          <>
            Don&rsquo;t have an account?{" "}
            <Link
              href="/signup"
              className="font-medium text-foreground underline-offset-4 transition-colors duration-150 hover:text-primary hover:underline"
            >
              Sign up
            </Link>
          </>
        )}
      </p>

      {/* Quiet Omnex Footer */}
      <div className="flex items-center gap-4 pt-2 text-[11px] text-muted-foreground/80">
        <Link
          href="/"
          className="inline-flex items-center gap-1 transition-colors duration-150 hover:text-foreground"
        >
          <ArrowLeft className="size-3" strokeWidth={1.6} />
          <span>Back</span>
        </Link>
        <span className="text-border">·</span>
        <span className="inline-flex items-center gap-1 font-mono text-[10px]">
          <Lock className="size-2.5 text-[#4cc38a]" strokeWidth={1.7} />
          <span>Private by default</span>
        </span>
      </div>
    </div>
  );
}
