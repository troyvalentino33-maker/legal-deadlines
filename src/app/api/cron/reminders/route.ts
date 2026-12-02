import type { NextRequest } from "next/server";
import { sendDueReminders } from "@/lib/reminders";

/**
 * Daily reminder trigger.
 *
 * Point a scheduler at GET /api/cron/reminders once a day. If CRON_SECRET is
 * set, the request must carry it (Vercel Cron sends it as a Bearer token).
 *
 * Test it locally with:
 *   curl http://localhost:3000/api/cron/reminders
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const header = req.headers.get("authorization");
    const query = req.nextUrl.searchParams.get("secret");
    if (header !== `Bearer ${secret}` && query !== secret) {
      return Response.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  const results = await sendDueReminders();
  return Response.json({ ranAt: new Date().toISOString(), results });
}
