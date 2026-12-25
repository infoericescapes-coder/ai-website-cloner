/**
 * Free preset pack signup, shared by PresetPackFormV2 and SubscribeBar.
 *
 * The MailerLite form has double opt-in ON: the welcome email with the
 * download link only goes out after the person clicks the confirmation email.
 * So the site must send people to their inbox, not straight to Gumroad.
 */
export const MAILERLITE_ACTION =
  "https://assets.mailerlite.com/jsonp/2376297/forms/188824634630604255/subscribe";
export const GUMROAD_PACK_URL = "https://ericescape.gumroad.com/l/jetyik";

const TIMEOUT_MS = 12000;

/**
 * Posts a signup. The response is opaque (no-cors), so `true` only means the
 * request reached MailerLite. `false` means it was blocked, offline or too slow.
 */
export async function sendSignup(fields: { email: string; name?: string }): Promise<boolean> {
  const body = new URLSearchParams();
  if (fields.name !== undefined) body.set("fields[name]", fields.name);
  body.set("fields[email]", fields.email);
  body.set("ml-submit", "1");
  body.set("anticsrf", "true");

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    await fetch(MAILERLITE_ACTION, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      signal: controller.signal,
    });
    return true;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}
