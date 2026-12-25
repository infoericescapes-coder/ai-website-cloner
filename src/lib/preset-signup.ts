import { trackSignup } from "@/lib/analytics";

/**
 * Free preset signups, shared by PresetPackFormV2 and SubscribeBar.
 *
 * Each pack has its own MailerLite form, and both have double opt-in ON:
 * nothing is delivered until the person clicks the confirmation email. So the
 * site must send people to their inbox, not straight to a download.
 */
export type SignupPack = {
  /** Short name used to count signups in Google Analytics. */
  id: string;
  /** MailerLite form endpoint. The form decides the group and confirmation email. */
  action: string;
  /** Where to send people if the signup can't be sent. */
  gumroadUrl: string;
  gumroadLabel: string;
  button: string;
  /** Finishes "I've sent you an email, so click the link in it and ...". */
  promise: string;
};

export const VISUAL_DIARY: SignupPack = {
  id: "visual-diary",
  action: "https://assets.mailerlite.com/jsonp/2376297/forms/188824634630604255/subscribe",
  gumroadUrl: "https://ericescape.gumroad.com/l/jetyik",
  gumroadLabel: "get the presets on Gumroad",
  button: "Get the presets →",
  promise: "your presets will follow",
};

/** Confirming lands on /sydneychrome/download (set on the MailerLite form). */
export const SYDNEY_CHROME: SignupPack = {
  id: "sydney-chrome",
  action: "https://assets.mailerlite.com/jsonp/2376297/forms/207806142840047185/subscribe",
  gumroadUrl: "https://ericescape.gumroad.com/l/oilgyg",
  gumroadLabel: "get it on Gumroad",
  button: "Get Sydney Chrome →",
  promise: "Sydney Chrome is yours",
};

const TIMEOUT_MS = 12000;

/**
 * Posts a signup. The response is opaque (no-cors), so `true` only means the
 * request reached MailerLite. `false` means it was blocked, offline or too slow.
 */
export async function sendSignup(
  pack: SignupPack,
  fields: { email: string; name?: string },
): Promise<boolean> {
  const body = new URLSearchParams();
  if (fields.name !== undefined) body.set("fields[name]", fields.name);
  body.set("fields[email]", fields.email);
  body.set("ml-submit", "1");
  body.set("anticsrf", "true");

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    await fetch(pack.action, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      signal: controller.signal,
    });
    trackSignup(pack.id);
    return true;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}
