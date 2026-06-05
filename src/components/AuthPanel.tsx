"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getAuthCallbackUrl } from "@/lib/siteUrl";

export function AuthPanel() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [message, setMessage] = useState("");

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("sending");
    setMessage("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: getAuthCallbackUrl(),
      },
    });

    if (error) {
      setStatus("error");
      setMessage(error.message);
      return;
    }

    setStatus("sent");
    setMessage("Check your email for a sign-in link.");
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
  }

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-sage-600">
        BioStack
      </p>
      <h2 className="font-display mt-2 text-3xl text-stone-900">
        Sign in to your stack
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-stone-500">
        Your compounds sync across devices. We&apos;ll email you a magic link — no
        password needed.
      </p>

      <form onSubmit={handleSignIn} className="mt-8 w-full space-y-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          autoComplete="email"
          className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full rounded-xl bg-sage-700 py-3 text-sm font-medium text-white transition hover:bg-sage-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "sending" ? "Sending link…" : "Email me a sign-in link"}
        </button>
      </form>

      {message && (
        <p
          className={`mt-4 text-sm ${status === "error" ? "text-red-600" : "text-sage-700"}`}
        >
          {message}
        </p>
      )}

      <button
        type="button"
        onClick={handleSignOut}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
      >
        Sign out
      </button>
    </div>
  );
}

interface AuthHeaderProps {
  email: string;
  onSignOut: () => void;
}

export function AuthHeader({ email, onSignOut }: AuthHeaderProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="hidden max-w-[12rem] truncate text-sm text-stone-500 sm:inline">
        {email}
      </span>
      <button
        type="button"
        onClick={onSignOut}
        className="rounded-lg border border-stone-200 px-3 py-1.5 text-sm text-stone-600 transition hover:border-stone-300 hover:bg-stone-50"
      >
        Sign out
      </button>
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
