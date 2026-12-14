"use client";

import { useState } from "react";
import { subscribe } from "@/app/actions/subscribers";

/**
 * Newsletter signup. Stores the subscriber in the database with recorded
 * consent. No confirmation email, no email platform — by design.
 */
export function NewsletterSignup({
  source = "site",
  theme = "light",
}: {
  source?: string;
  theme?: "light" | "retreat";
}) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    // Honeypot: bots fill hidden fields; silently accept and drop.
    if (data.get("website")) return;
    setState("loading");
    const result = await subscribe({
      email: String(data.get("email") ?? ""),
      source,
    });
    if (result.ok) {
      setState("done");
      setMessage(result.message ?? "Thank you for subscribing.");
      form.reset();
    } else {
      setState("error");
      setMessage(result.message ?? "Something went wrong. Please try again.");
    }
  }

  const dark = theme === "retreat";

  if (state === "done") {
    return (
      <p
        className={`text-sm tracking-wide ${
          dark ? "text-ivory" : "text-retreat-deep"
        }`}
        role="status"
      >
        {message}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md mx-auto">
      <div className="flex gap-2">
        <label className="sr-only" htmlFor={`email-${source}`}>
          Email address
        </label>
        <input
          id={`email-${source}`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          className={`flex-1 px-4 py-3 text-sm rounded-sm border bg-transparent outline-none focus:ring-2 focus:ring-retreat ${
            dark
              ? "border-ivory/40 text-ivory placeholder:text-ivory/60"
              : "border-border text-charcoal placeholder:text-muted-foreground"
          }`}
        />
        {/* Honeypot — hidden from humans */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
          aria-hidden="true"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className={`px-5 py-3 text-xs tracking-[0.14em] uppercase rounded-sm transition-colors disabled:opacity-60 ${
            dark
              ? "bg-ivory text-retreat-deep hover:bg-white"
              : "bg-retreat text-ivory hover:bg-retreat-deep"
          }`}
        >
          {state === "loading" ? "…" : "Subscribe"}
        </button>
      </div>
      <p
        className={`mt-2 text-[0.7rem] leading-relaxed ${
          dark ? "text-ivory/70" : "text-muted-foreground"
        }`}
      >
        Sign up for future inspiration and updates from Continued Home. We
        respect your inbox — unsubscribe anytime.
      </p>
      {state === "error" && message && (
        <p className="mt-2 text-xs text-destructive" role="alert">
          {message}
        </p>
      )}
    </form>
  );
}