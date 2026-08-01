"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getAuthCallbackUrl, getSiteUrl } from "@/lib/siteUrl";

type Mode = "signin" | "signup" | "forgot";
type Status = "idle" | "working" | "sent" | "error";

const MIN_PASSWORD_LENGTH = 8;

export function AuthPanel() {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const working = status === "working";

  function resetFeedback() {
    setStatus("idle");
    setMessage("");
  }

  function switchMode(next: Mode) {
    setMode(next);
    resetFeedback();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (working) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    const supabase = createClient();
    setStatus("working");
    setMessage("");

    if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${getSiteUrl()}/auth/callback?next=/auth/update-password`,
      });
      if (error) return fail(error.message);
      return sent("Check your email for a link to reset your password.");
    }

    if (mode === "signup") {
      if (password.length < MIN_PASSWORD_LENGTH) {
        return fail(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      }
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: { emailRedirectTo: getAuthCallbackUrl() },
      });
      if (error) return fail(error.message);
      // With email confirmation on, there's no session until the link is clicked.
      if (!data.session) {
        return sent("Almost there — check your email to confirm your account.");
      }
      // Confirmation disabled: the auth state change will swap this panel out.
      return;
    }

    // mode === "signin"
    const { error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });
    if (error) return fail(error.message);
    // Success: onAuthStateChange in useStack takes over and unmounts this panel.
  }

  function fail(msg: string) {
    setStatus("error");
    setMessage(msg);
  }

  function sent(msg: string) {
    setStatus("sent");
    setMessage(msg);
  }

  const heading =
    mode === "signup"
      ? "Create your account"
      : mode === "forgot"
        ? "Reset your password"
        : "Sign in to your stack";

  const subtitle =
    mode === "signup"
      ? "Your compounds sync across every device you sign in on."
      : mode === "forgot"
        ? "We'll email you a link to set a new password."
        : "Welcome back. Enter your email and password to continue.";

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-sage-600">
        BioStack
      </p>
      <h2 className="font-display mt-2 text-3xl text-stone-900">{heading}</h2>
      <p className="mt-3 text-sm leading-relaxed text-stone-500">{subtitle}</p>

      <form onSubmit={handleSubmit} className="mt-8 w-full space-y-3 text-left">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          autoComplete="email"
          className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200"
        />

        {mode !== "forgot" && (
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              minLength={mode === "signup" ? MIN_PASSWORD_LENGTH : undefined}
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 pr-16 text-sm text-stone-900 outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute inset-y-0 right-0 px-4 text-xs font-medium text-stone-400 transition hover:text-stone-600"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={working}
          className="w-full rounded-xl bg-sage-700 py-3 text-sm font-medium text-white transition hover:bg-sage-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {working
            ? "Working…"
            : mode === "signup"
              ? "Create account"
              : mode === "forgot"
                ? "Send reset link"
                : "Sign in"}
        </button>
      </form>

      {message && (
        <p
          className={`mt-4 text-sm ${
            status === "error" ? "text-red-600" : "text-sage-700"
          }`}
        >
          {message}
        </p>
      )}

      {mode === "signin" && (
        <>
          <button
            type="button"
            onClick={() => switchMode("forgot")}
            className="mt-4 text-sm text-stone-500 underline-offset-2 transition hover:text-stone-700 hover:underline"
          >
            Forgot password?
          </button>

          <p className="mt-6 text-sm text-stone-500">
            New here?{" "}
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className="font-medium text-sage-700 transition hover:text-sage-800"
            >
              Create an account
            </button>
          </p>
        </>
      )}

      {mode === "signup" && (
        <p className="mt-6 text-sm text-stone-500">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => switchMode("signin")}
            className="font-medium text-sage-700 transition hover:text-sage-800"
          >
            Sign in
          </button>
        </p>
      )}

      {mode === "forgot" && (
        <button
          type="button"
          onClick={() => switchMode("signin")}
          className="mt-6 text-sm text-stone-500 transition hover:text-stone-700"
        >
          ← Back to sign in
        </button>
      )}
    </div>
  );
}

interface AuthHeaderProps {
  email: string;
  onSignOut: () => void;
}

export function AuthHeader({ email, onSignOut }: AuthHeaderProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-1.5 text-sm text-stone-600 transition hover:border-stone-300 hover:bg-stone-50"
      >
        <span className="hidden max-w-[12rem] truncate sm:inline">{email}</span>
        <span className="sm:hidden">Account</span>
        <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden>
          <path
            d="M6 8l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 shadow-lg"
        >
          <p className="truncate border-b border-stone-100 px-4 py-2 text-xs text-stone-400">
            {email}
          </p>
          <a
            href="/auth/update-password"
            role="menuitem"
            className="block px-4 py-2 text-left text-sm text-stone-700 transition hover:bg-stone-50"
          >
            Change password
          </a>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
            className="block w-full px-4 py-2 text-left text-sm text-stone-700 transition hover:bg-stone-50"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export function useAuthActions() {
  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
  }

  return { signOut };
}
