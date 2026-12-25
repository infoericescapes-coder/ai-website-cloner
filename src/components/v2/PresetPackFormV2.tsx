"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { SignupFailed, SignupSent } from "@/components/v2/SignupNotice";
import { sendSignup, VISUAL_DIARY, type SignupPack } from "@/lib/preset-signup";

/**
 * Preset-pack signup, v2 dark skin. Posts name + required email to
 * the pack's MailerLite form (see lib/preset-signup.ts), then swaps for a "check your
 * inbox" note, because the list is double opt-in.
 */

const IFRAME_TARGET = "ml-sink-preset";

export default function PresetPackFormV2({ pack = VISUAL_DIARY }: { pack?: SignupPack }) {
  const [name, setName] = useState("");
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
    const sent = await sendSignup(pack, { email, name });
    submittingRef.current = false;
    setStatus(sent ? "sent" : "failed");
  }

  if (status === "sent") return <SignupSent pack={pack} />;

  return (
    <>
      <iframe name={IFRAME_TARGET} className="hidden" title="MailerLite subscribe target" />
      <form
        action={pack.action}
        method="post"
        target={IFRAME_TARGET}
        onSubmit={handleSubmit}
        className="flex w-full flex-col"
        style={{ gap: 22 }}
      >
        <input type="hidden" name="ml-submit" value="1" />
        <input type="hidden" name="anticsrf" value="true" />

        <label htmlFor="preset-name" className="sr-only">
          Name (optional)
        </label>
        <input
          id="preset-name"
          type="text"
          name="fields[name]"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name (optional)"
          className="ee-sub-input"
          style={{
            background: "transparent",
            border: "none",
            borderBottom: "1px solid rgba(242,239,230,0.28)",
            padding: "9px 2px",
            fontSize: 13,
            letterSpacing: "0.08em",
            color: "var(--ee-text)",
            outline: "none",
            borderRadius: 0,
          }}
        />

        <label htmlFor="preset-email" className="sr-only">
          Email address
        </label>
        <input
          id="preset-email"
          type="email"
          name="fields[email]"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="ee-sub-input"
          style={{
            background: "transparent",
            border: "none",
            borderBottom: "1px solid rgba(242,239,230,0.28)",
            padding: "9px 2px",
            fontSize: 13,
            letterSpacing: "0.08em",
            color: "var(--ee-text)",
            outline: "none",
            borderRadius: 0,
          }}
        />

        <button
          type="submit"
          disabled={status === "sending"}
          className="ee-sub-submit flex items-center self-start"
          style={{
            marginTop: 6,
            gap: 9,
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: "0.02em",
            color: "var(--ee-accent)",
            background: "transparent",
            border: "none",
            cursor: status === "sending" ? "default" : "pointer",
            opacity: status === "sending" ? 0.5 : 1,
            transition: "filter 120ms ease",
          }}
        >
          {pack.button}
        </button>
        <p className="eg-m" style={{ margin: 0, textTransform: "none", letterSpacing: "0.04em", lineHeight: 1.7 }}>
          {pack.after}{" "}
          <Link href="/privacy" className="ee-social" style={{ display: "inline-block", padding: "10px 0", textDecoration: "underline", textUnderlineOffset: 3 }}>
            Privacy
          </Link>
        </p>
        {status === "failed" && <SignupFailed pack={pack} />}
      </form>
    </>
  );
}
