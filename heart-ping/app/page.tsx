"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";

type PingState = "idle" | "sending" | "success" | "error";

function HomePageContent() {
  const [state, setState] = useState<PingState>("idle");
  const [message, setMessage] = useState(
    "Kayla can tap the heart any time she wants Muzzi's attention."
  );
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  const [accessKey, setAccessKey] = useState("");

  useEffect(() => {
    if (!cooldownUntil) {
      return;
    }

    const interval = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, [cooldownUntil]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setAccessKey(params.get("k") ?? "");
  }, []);

  const cooldownSeconds =
    cooldownUntil && cooldownUntil > currentTime
      ? Math.ceil((cooldownUntil - currentTime) / 1000)
      : 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (cooldownSeconds > 0) {
      return;
    }

    setState("sending");
    setMessage("Sending a little love ping to Muzzi...");

    try {
      const response = await fetch("/api/attention", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          accessKey
        })
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        cooldownMs?: number;
      };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.message ?? "The ping did not go through.");
      }

      const cooldownMs = payload.cooldownMs ?? 30000;
      setCooldownUntil(Date.now() + cooldownMs);
      setState("success");
      setMessage(payload.message ?? "Muzzi has been notified.");
    } catch (error) {
      setState("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while sending the ping."
      );
    }
  }

  return (
    <main className="page-shell">
      <div className="background-hearts" aria-hidden="true">
        <span className="heart heart-1">❤</span>
        <span className="heart heart-2">❤</span>
        <span className="heart heart-3">❤</span>
        <span className="heart heart-4">❤</span>
        <span className="heart heart-5">❤</span>
        <span className="sparkle sparkle-1">✦</span>
        <span className="sparkle sparkle-2">✦</span>
      </div>

      <section className="card">
        <p className="eyebrow">Kayla + Muzzi</p>
        <h1>Tap when Kayla misses Muzzi</h1>
        <p className="lede">
          A soft pink heart button for sending a quick little love ping.
        </p>

        <form onSubmit={handleSubmit} className="ping-form">
          <button
            className={`ping-button ${state === "sending" ? "is-sending" : ""}`}
            type="submit"
            disabled={state === "sending" || cooldownSeconds > 0}
          >
            <span className="ping-button-heart">❤</span>
            <span className="ping-button-text">
              {state === "sending"
                ? "Sending..."
                : cooldownSeconds > 0
                  ? `Sent! Retry in ${cooldownSeconds}s`
                  : "Tap to Ping"}
            </span>
          </button>
        </form>

        <p
          className={`status status-${state}`}
          role="status"
          aria-live="polite"
        >
          {message}
        </p>

        <div className="micro-copy">
          <span>Pink hearts</span>
          <span>Kayla + Muzzi</span>
          <span>Quick little ping</span>
        </div>
      </section>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <HomePageContent />
    </Suspense>
  );
}
