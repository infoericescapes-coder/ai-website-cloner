import LedDot from "@/components/v2/chrome/LedDot";
import { type SignupPack } from "@/lib/preset-signup";

/** Shown in place of the form once a signup has been sent. */
export function SignupSent({ pack }: { pack: SignupPack }) {
  return (
    <div role="status">
      <div className="flex items-center" style={{ gap: 12 }}>
        <LedDot size={5} />
        <span className="eg-m" style={{ color: "var(--ee-text)" }}>
          Check your inbox
        </span>
      </div>
      <p className="eg-read" style={{ margin: "12px 0 0", maxWidth: "46ch", color: "var(--ee-text)" }}>
        One more step. I&apos;ve sent you an email, so click the link in it and{" "}
        {pack.promise}. Nothing there? Check your spam.
      </p>
    </div>
  );
}

/** Shown under the form when the signup could not be sent. */
export function SignupFailed({ pack }: { pack: SignupPack }) {
  return (
    <p role="alert" className="eg-read" style={{ margin: 0, maxWidth: "46ch", color: "var(--ee-text)" }}>
      That didn&apos;t go through. Try again, or{" "}
      <a href={pack.gumroadUrl} className="eg-link">
        {pack.gumroadLabel}
      </a>
      .
    </p>
  );
}
