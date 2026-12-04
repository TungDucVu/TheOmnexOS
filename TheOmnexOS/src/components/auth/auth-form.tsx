"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { getMarketingOrigin } from "@/lib/domains";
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
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackError = searchParams.get("error");
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [isPending, startTransition] = useTransition();
  const isSignUp = mode === "signup";
  const siteHomeHref =
    process.env.NODE_ENV === "production" ? getMarketingOrigin() : "/";

  // Detect when user clicks verification link (same browser tab signal or Supabase session check)
  useEffect(() => {
    if (!emailSent || emailVerified || !supabaseConfigured) return;

    const supabase = createClient();

    function markVerified() {
      setEmailVerified(true);
    }

    function onStorage(e: StorageEvent) {
      if (e.key === "omnex_email_verified" && e.newValue) {
        markVerified();
      }
    }

    window.addEventListener("storage", onStorage);

    const authSub = supabase?.auth.onAuthStateChange((event, session) => {
      if (
        (event === "SIGNED_IN" || event === "USER_UPDATED") &&
        session?.user?.email_confirmed_at
      ) {
        markVerified();
      }
    });

    const pollTimer = window.setInterval(async () => {
      if (!supabase) return;
      const { data } = await supabase.auth.getUser();
      if (data.user?.email_confirmed_at) {
        markVerified();
      }
    }, 3000);

    return () => {
      window.removeEventListener("storage", onStorage);
      authSub?.data.subscription.unsubscribe();
      window.clearInterval(pollTimer);
    };
  }, [emailSent, emailVerified, supabaseConfigured]);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSec]);

  function getSafeNext() {
    const requestedNext = searchParams.get("next");
    return requestedNext &&
      requestedNext.startsWith("/") &&
      !requestedNext.startsWith("//")
      ? requestedNext
      : "";
  }

  function buildCallbackUrl() {
    const safeNext = getSafeNext();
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

  function handleEmailPasswordAuth() {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      toast.error("Enter a valid email address");
      return;
    }
    if (isSignUp && password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (!isSignUp && !password) {
      toast.error("Enter your password");
      return;
    }

    startTransition(async () => {
      const supabase = createClient();
      if (!supabase) {
        toast.error("Supabase keys missing in .env.local");
        return;
      }

      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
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

        // Supabase returns empty identities when an account with this email already exists
        if (data.user && data.user.identities?.length === 0) {
          toast.error("An account with this email already exists. Log in instead.");
          return;
        }

        // If email confirmation is disabled and a session is immediately active
        if (data.session) {
          router.push("/onboarding");
          router.refresh();
          return;
        }

        setEmailSent(true);
        setCooldownSec(60);
        toast.success("Verification email sent. Check your inbox.");
        return;
      }

      // Sign in with Email + Password (instant, no email sent)
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        if (/email not confirmed/i.test(error.message)) {
          toast.error("Please verify your email first before logging in.");
        } else {
          toast.error(error.message);
        }
        return;
      }

      const safeNext = getSafeNext();
      router.push(safeNext || "/workspace");
      router.refresh();
    });
  }

  function handleResendVerification() {
    if (cooldownSec > 0) return;
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    startTransition(async () => {
      const supabase = createClient();
      if (!supabase) return;

      const { error } = await supabase.auth.resend({
        type: "signup",
        email: trimmedEmail,
        options: {
          emailRedirectTo: buildCallbackUrl(),
        },
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      setCooldownSec(60);
      toast.success("Verification email resent");
    });
  }

  return (
    <div className="flex w-full max-w-[332px] flex-col items-center gap-6 text-center">
      {/* Omnex Mark */}
      <Link
        href={siteHomeHref}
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
        ) : emailVerified ? (
          <div className="animate-pane-enter flex flex-col items-center gap-3 rounded-lg border border-[#4cc38a]/45 bg-[#4cc38a]/12 p-4 text-center">
            <CheckCircle2
              className="size-5 text-[#4cc38a]"
              strokeWidth={1.8}
            />
            <span className="text-sm font-medium text-foreground">
              You are verified
            </span>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              <span className="text-foreground">{email.trim()}</span> is
              confirmed. Continue to set up your private workspace.
            </p>
            <Button
              type="button"
              onClick={() => {
                router.push("/onboarding");
                router.refresh();
              }}
              className="cta-bone mt-1 h-9 w-full rounded-lg text-xs font-medium"
            >
              Continue to onboarding
            </Button>
          </div>
        ) : emailSent ? (
          <div className="animate-pane-enter flex flex-col items-center gap-2.5 rounded-lg border border-[#4cc38a]/35 bg-[#4cc38a]/10 p-4 text-center">
            <CheckCircle2
              className="size-4 text-[#4cc38a]"
              strokeWidth={1.75}
            />
            <span className="text-xs font-medium text-foreground">
              Verify your email
            </span>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              We sent a confirmation link to{" "}
              <span className="text-foreground">{email.trim()}</span>. Click it
              to verify your account and continue to onboarding.
            </p>
            <div className="flex items-center gap-3 pt-1 font-mono text-[10px]">
              <button
                type="button"
                disabled={isPending || cooldownSec > 0}
                onClick={handleResendVerification}
                className="cursor-pointer text-foreground/85 transition-colors hover:text-primary disabled:cursor-not-allowed disabled:text-muted-foreground"
              >
                {cooldownSec > 0 ? `Resend in ${cooldownSec}s` : "Resend email"}
              </button>
              <span className="text-border">·</span>
              <button
                type="button"
                onClick={() => {
                  setEmailSent(false);
                  setEmail("");
                  setPassword("");
                }}
                className="cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
              >
                Use another email
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleEmailPasswordAuth();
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
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                autoComplete={isSignUp ? "new-password" : "current-password"}
                placeholder={
                  isSignUp ? "Password (min 8 characters)" : "Password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={isSignUp ? 8 : undefined}
                className="h-10 rounded-lg border-white/[0.12] bg-[#13141a] pr-9 text-xs"
                required
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-3.5" strokeWidth={1.6} />
                ) : (
                  <Eye className="size-3.5" strokeWidth={1.6} />
                )}
              </button>
            </div>
            <Button
              type="submit"
              variant="outline"
              disabled={isPending || !email.trim() || !password}
              className="press-tactile h-10 w-full gap-2 rounded-lg border-white/[0.12] bg-[#181922] text-xs font-medium text-foreground hover:bg-[#1f202b]"
            >
              {isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Mail className="size-3.5" strokeWidth={1.6} />
              )}
              <span>{isSignUp ? "Create account" : "Log in"}</span>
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
          href={siteHomeHref}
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
