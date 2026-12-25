import { NextResponse } from "next/server";
import { requireAuthenticatedCleaner, sendCleanerAccountVerification } from "@/lib/cleaner-auth";
import { rateLimit } from "@/lib/rate-limit";

const privateNoStoreHeaders = { "Cache-Control": "private, no-store" };

/** Sends the signed-in cleaner a fresh verification link. The address always
 * comes from their session, never from the request. */
export async function POST() {
  const cleaner = await requireAuthenticatedCleaner();
  if (!cleaner) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateNoStoreHeaders });
  }
  if (cleaner.user.emailVerifiedAt) {
    return NextResponse.json({ ok: true, alreadyVerified: true }, { headers: privateNoStoreHeaders });
  }
  if (!rateLimit(`cleaner-resend-verification:${cleaner.id}`, 5, 15 * 60_000).allowed) {
    return NextResponse.json(
      { error: "You've asked for several emails already. Wait 15 minutes, then try again." },
      { status: 429, headers: privateNoStoreHeaders },
    );
  }

  const result = await sendCleanerAccountVerification(cleaner.user).catch(() => null);
  if (!result || (!result.sent && !result.queued)) {
    return NextResponse.json(
      { error: "The email could not be sent. Try again in a few minutes." },
      { status: 503, headers: privateNoStoreHeaders },
    );
  }
  return NextResponse.json({ ok: true }, { headers: privateNoStoreHeaders });
}
