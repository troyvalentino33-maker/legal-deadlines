/**
 * Sends email through Resend (https://resend.com) using a plain fetch call,
 * so there's no extra dependency to install.
 *
 * If RESEND_API_KEY is not set we don't fail — we log what *would* be sent.
 * That lets the whole reminder pipeline be built and tested before you have
 * an account, which is exactly what the dry-run path is for.
 */

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

export type SendResult = {
  ok: boolean;
  dryRun?: boolean;
  error?: string;
};

export async function sendEmail(msg: EmailMessage): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.REMINDER_FROM ?? "Deadline Tracker <onboarding@resend.dev>";

  if (!apiKey) {
    console.log(
      `[email dry-run] to=${msg.to} subject="${msg.subject}" (set RESEND_API_KEY to send for real)`,
    );
    return { ok: true, dryRun: true };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: msg.to,
        subject: msg.subject,
        text: msg.text,
        html: msg.html,
      }),
    });

    if (!res.ok) {
      return { ok: false, error: `Resend responded ${res.status}: ${await res.text()}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
