"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Status = "checking" | "ready" | "no-session" | "working" | "done" | "error";

const MIN_PASSWORD_LENGTH = 8;

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      setStatus(session ? "ready" : "no-session");
    });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "working") return;

    if (password.length < MIN_PASSWORD_LENGTH) {
      setStatus("error");
      setMessage(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setStatus("error");
      setMessage("Passwords don't match.");
      return;
    }

    const supabase = createClient();
    setStatus("working");
    setMessage("");

    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setStatus("error");
      setMessage(error.message);
      return;
    }

    setStatus("done");
    setMessage("Password updated. Redirecting…");
    setTimeout(() => router.push("/"), 1200);
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-sage-600">
        BioStack
      </p>
      <h1 className="font-display mt-2 text-3xl text-stone-900">
        Set a new password
      </h1>

      {status === "checking" && (
        <p className="mt-6 text-sm text-stone-500">Checking your session…</p>
      )}

      {status === "no-session" && (
        <>
          <p className="mt-4 text-sm leading-relaxed text-stone-500">
            This link has expired or you&apos;re not signed in. Request a fresh
            reset link from the sign-in screen.
          </p>
          <a
            href="/"
            className="mt-6 rounded-xl bg-sage-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-sage-800"
          >
            Back to sign in
          </a>
        </>
      )}

      {status !== "checking" && status !== "no-session" && (
        <>
          <p className="mt-3 text-sm leading-relaxed text-stone-500">
            Choose a password with at least {MIN_PASSWORD_LENGTH} characters.
          </p>
          <form
            onSubmit={handleSubmit}
            className="mt-8 w-full space-y-3 text-left"
          >
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              autoComplete="new-password"
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200"
            />
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm new password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              autoComplete="new-password"
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200"
            />
            <button
              type="submit"
              disabled={status === "working" || status === "done"}
              className="w-full rounded-xl bg-sage-700 py-3 text-sm font-medium text-white transition hover:bg-sage-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === "working" ? "Saving…" : "Update password"}
            </button>
          </form>
          <a
            href="/"
            className="mt-6 text-sm text-stone-500 transition hover:text-stone-700"
          >
            ← Back to your stack
          </a>
        </>
      )}

      {message && (
        <p
          className={`mt-4 text-sm ${
            status === "error" ? "text-red-600" : "text-sage-700"
          }`}
        >
          {message}
        </p>
      )}
    </main>
  );
}
