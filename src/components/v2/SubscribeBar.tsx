"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import Reveal from "@/components/v2/chrome/Reveal";
import { SignupFailed, SignupSent } from "@/components/v2/SignupNotice";
import { sendSignup, VISUAL_DIARY } from "@/lib/preset-signup";

/**
 * Subscribe bar (home-archive.md §7 → shell.md §4). Dark panel with 4 accent
 * corner brackets, left copy block + right email field. Wired to the SAME
 * MailerLite form as PresetPackFormV2 (see lib/preset-signup.ts). On submit the
 * form swaps for a "check your inbox" note, because the list is double opt-in.
 */

const IFRAME_TARGET = "ml-sink-subscribe";

export default function SubscribeBar() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  // Synchronous re-entrancy guard: state updates are async, so a fast second
  // submit (Enter + click) could post twice before `status` flips.
  const submittingRef = useRef(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email || submittingRef.current) return;
    submittingRef.current = true;
    setStatus("sending");
    const sent = await sendSignup(VISUAL_DIARY, { email });
    submittingRef.current = false;
    setStatus(sent ? "sent" : "failed");
  }

  const bracket = { position: "absolute" as const, width: 14, height: 14 };

  return (
    <Reveal
      as="section"
      className="ee-gutter"
      style={{ maxWidth: 1560, margin: "0 auto", paddingBottom: 76 }}
    >
      <div
        className="flex flex-wrap items-center justify-between"
        style={{
          position: "relative",
          background: "var(--ee-panel)",
          border: "1px solid rgba(242,239,230,0.07)",
          padding: "28px 22px",
          gap: 56,
        }}
      >
        {/* 4 corner brackets */}
        <span aria-hidden style={{ ...bracket, top: -1, left: -1, borderTop: "1px solid rgba(242,239,230,0.45)", borderLeft: "1px solid rgba(242,239,230,0.45)" }} />
        <span aria-hidden style={{ ...bracket, top: -1, right: -1, borderTop: "1px solid rgba(242,239,230,0.45)", borderRight: "1px solid rgba(242,239,230,0.45)" }} />
        <span aria-hidden style={{ ...bracket, bottom: -1, left: -1, borderBottom: "1px solid rgba(242,239,230,0.45)", borderLeft: "1px solid rgba(242,239,230,0.45)" }} />
        <span aria-hidden style={{ ...bracket, bottom: -1, right: -1, borderBottom: "1px solid rgba(242,239,230,0.45)", borderRight: "1px solid rgba(242,239,230,0.45)" }} />

        {/* Left copy block */}
        <div className="flex flex-col" style={{ minWidth: "min(300px, 100%)", gap: 13 }}>
          <span
            style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.24em", color: "var(--ee-text)" }}
          >
            JOURNAL UPDATES + FREE PRESET PACK
          </span>
          <span
            style={{ fontSize: 12.5, letterSpacing: "0.06em", lineHeight: 1.75, color: "var(--ee-muted)" }}
          >
            Drop your email, get{" "}
            <Link
              href="/free-1"
              className="ee-social"
              style={{ color: "var(--ee-text)", transition: "color 120ms ease" }}
            >
              the free preset pack
            </Link>
            .
            <br />
            Plus stories from the road. No spam. Just photography.
          </span>
        </div>

        {/* Right — form or subscribed state */}
        {status === "sent" ? (
          <div style={{ flex: 1, minWidth: "min(340px, 100%)" }}>
            <SignupSent pack={VISUAL_DIARY} />
          </div>
        ) : (
          <>
            <iframe name={IFRAME_TARGET} className="hidden" title="MailerLite subscribe target" />
            <form
              action={VISUAL_DIARY.action}
              method="post"
              target={IFRAME_TARGET}
              onSubmit={handleSubmit}
              className="flex items-end"
              style={{ gap: 30, flex: 1, maxWidth: 600, minWidth: "min(340px, 100%)" }}
            >
              <input type="hidden" name="ml-submit" value="1" />
              <input type="hidden" name="anticsrf" value="true" />
              <label htmlFor="subscribe-email" className="sr-only">
                Email address
              </label>
              <input
                id="subscribe-email"
                type="email"
                name="fields[email]"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="ee-sub-input"
                style={{
                  flex: 1,
                  minWidth: 0,
                  background: "transparent",
                  border: "none",
                  borderBottom: "1px solid rgba(242,239,230,0.28)",
                  padding: "9px 2px",
                  fontSize: 12.5,
                  letterSpacing: "0.1em",
                  color: "var(--ee-text)",
                  outline: "none",
                  borderRadius: 0,
                }}
              />
              <button
                type="submit"
                disabled={status === "sending"}
                className="ee-sub-submit flex items-center"
                style={{
                  paddingBottom: 9,
                  gap: 9,
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: "0.22em",
                  color: "var(--ee-accent)",
                  background: "transparent",
                  border: "none",
                  cursor: status === "sending" ? "default" : "pointer",
                  opacity: status === "sending" ? 0.5 : 1,
                  transition: "filter 120ms ease",
                }}
              >
                SUBSCRIBE →
              </button>
            </form>
            {status === "failed" && <SignupFailed pack={VISUAL_DIARY} />}
          </>
        )}
      </div>
    </Reveal>
  );
}
