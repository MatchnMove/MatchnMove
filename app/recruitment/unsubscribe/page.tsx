import { prisma } from "@/lib/db";
import { tokenHash } from "@/lib/recruitment-policy";
import { locked, suppressContact, cancelFollowUps, activity } from "@/lib/recruitment";

export const dynamic = "force-dynamic";
export const metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const token = (await searchParams).token || "";
  const exists =
    /^[a-zA-Z0-9_-]{43}$/.test(token) &&
    (await prisma.outreachMessage.findUnique({
      where: { unsubscribeHash: tokenHash(token) },
      select: { id: true },
    }));
  async function unsubscribe() {
    "use server";
    await locked(async (tx) => {
      const message = await tx.outreachMessage.findUnique({
        where: { unsubscribeHash: tokenHash(token) },
        include: { prospect: true },
      });
      if (message?.prospect.email)
        await suppressContact(
          tx,
          message.prospect.email,
          "Unsubscribed by recipient",
          "unsubscribe",
        );
      else if (message) {
        await tx.moverProspect.update({ where: { id: message.prospectId }, data: { status: "DO_NOT_CONTACT", nextFollowUpAt: null, version: { increment: 1 } } });
        await cancelFollowUps(tx, message.prospectId);
        await activity(tx, message.prospectId, null, "contact_suppressed", { source: "unsubscribe", reason: "No email currently recorded" });
      }
    });
    const { redirect } = await import("next/navigation");
    redirect("/recruitment/unsubscribe?done=1");
  }
  const done = ((await searchParams) as { done?: string }).done;
  return (
    <main className="hero-wash flex min-h-screen items-center justify-center p-6 leading-7 text-slate-600">
      <section className="panel max-w-lg shadow-lift">
        <p className="eyebrow">Match &apos;n Move</p>
        <h1 className="panel-title my-4">
          Recruitment email preferences
        </h1>
        {done ? (
          <p>You have been unsubscribed from recruitment outreach.</p>
        ) : exists ? (
          <form action={unsubscribe}>
            <p className="mb-6">
              Stop future recruitment invitations to this email address. No
              sign-in is required.
            </p>
            <button className="btn-dark">
              Unsubscribe
            </button>
          </form>
        ) : (
          <p>
            This link is unavailable. Reply to the invitation to request
            removal.
          </p>
        )}
      </section>
    </main>
  );
}
