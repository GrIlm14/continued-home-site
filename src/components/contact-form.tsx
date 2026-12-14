"use client";

import { useState } from "react";
import { submitContact } from "@/app/actions/contact";

export function ContactForm() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setState("loading");
    const result = await submitContact(
      {
        name: String(data.get("name") ?? ""),
        email: String(data.get("email") ?? ""),
        subject: String(data.get("subject") ?? ""),
        message: String(data.get("message") ?? ""),
        website: String(data.get("website") ?? ""),
      },
      "",
    );
    if (result.ok) {
      setState("done");
      setMessage(result.message ?? "Thank you.");
      form.reset();
    } else {
      setState("error");
      setMessage(result.message ?? "Something went wrong.");
    }
  }

  if (state === "done") {
    return (
      <div
        className="border border-retreat/40 bg-muted/50 rounded-sm p-6 text-center"
        role="status"
      >
        <p className="text-sm text-charcoal">{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
            Name
          </label>
          <input
            id="name"
            name="name"
            required
            maxLength={200}
            className="w-full px-4 py-3 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat focus:ring-1 focus:ring-retreat"
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            maxLength={320}
            className="w-full px-4 py-3 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat focus:ring-1 focus:ring-retreat"
          />
        </div>
      </div>
      <div>
        <label htmlFor="subject" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
          Subject
        </label>
        <input
          id="subject"
          name="subject"
          maxLength={300}
          className="w-full px-4 py-3 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat focus:ring-1 focus:ring-retreat"
        />
      </div>
      <div>
        <label htmlFor="message" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          maxLength={5000}
          className="w-full px-4 py-3 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat focus:ring-1 focus:ring-retreat resize-y"
        />
      </div>
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
        aria-hidden="true"
      />
      {state === "error" && message && (
        <p className="text-xs text-destructive" role="alert">
          {message}
        </p>
      )}
      <button
        type="submit"
        disabled={state === "loading"}
        className="self-start px-8 py-3 bg-retreat text-ivory text-xs tracking-[0.16em] uppercase rounded-sm hover:bg-retreat-deep transition-colors disabled:opacity-60"
      >
        {state === "loading" ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}