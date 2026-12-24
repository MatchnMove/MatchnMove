import { AnalyticsChoice } from "@/components/analytics-choice";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";
import { createPageMetadata } from "@/lib/seo";
import { SITE_EMAILS, toMailto } from "@/lib/site-emails";

export const metadata: Metadata = createPageMetadata({
  title: "Privacy Policy",
  description:
    "How Match 'n Move collects, uses, protects, and shares information submitted with moving and optional cleaning quote requests.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <SiteShell>
      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Privacy", href: "/privacy" },
        ]}
        eyebrow="Privacy"
        title={<>Data consent &amp; privacy</>}
        copy={
          <>
            Match &apos;n Move uses the information you submit to connect you with relevant moving
            companies and, only when you deliberately request it, suitable cleaning companies. We
            minimise what each provider can see and keep cleaning requests separate from mover-only
            information.
          </>
        }
      />
      <section className="bg-white py-14 sm:py-20">
        <div className="marketing-shell">
          <div className="max-w-4xl">
            <section className="panel-muted">
              <h2 className="panel-title">
                Saved plans and private request access
              </h2>
              <p className="mt-3 leading-7 text-slate-600">
                Optional quote and inventory drafts are encrypted on the server
                and expire after 7 days. Your browser holds an HTTP-only access
                cookie, rather than storing contact details in local storage.
                Clear a saved draft in the quote form. The basic checklist saves
                only a moving date and completed task IDs in browser local
                storage for 90 days after a change, with a clear control.
                Submitted requests have separate private access for 30 days.
                Keep return links private: anyone with the link can view that
                request.
              </p>
              <h2 className="panel-title mt-8">Optional analytics</h2>
              <p className="mt-3 leading-7 text-slate-600">
                We count bounded activity events such as form steps and tool
                use. These events contain no customer names, emails, phone
                numbers, full addresses, free-form notes or full URLs. Owner
                reports use actual request records for submissions. Optional
                analytics respects Do Not Track and your preference below.
                Google Analytics and Microsoft Clarity are excluded from quote,
                contact, private request, inventory and account workspaces.
                IP-based abuse limits are separate from analytics records.
              </p>
              <AnalyticsChoice />
            </section>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="panel sm:p-7">
                <h2 className="panel-title">
                  What we collect
                </h2>
                <p className="mt-2 leading-7 text-slate-600">
                  Contact details, move dates, origin and destination
                  information, home size, and notes that help providers prepare
                  an accurate quote. We also remember a chosen interface
                  language for convenience.
                </p>
              </div>
              <div className="panel sm:p-7">
                <h2 className="panel-title">
                  How it is used
                </h2>
                <p className="mt-2 leading-7 text-slate-600">
                  Moving information is shared with relevant moving partners. If
                  you opt in to cleaning quotes, a cleaning request is matched
                  using the property you select: pickup for move-out cleaning,
                  or destination for move-in cleaning after your explicit
                  permission. Only that property is included, without the other
                  address or detailed moving inventory. Free-form cleaning notes
                  are released only after the assigned cleaner unlocks the lead.
                </p>
              </div>
              <div className="panel sm:p-7">
                <h2 className="panel-title">
                  Your choices
                </h2>
                <p className="mt-2 leading-7 text-slate-600">
                  You can contact us to update or remove your information, or to
                  ask how your quote request data has been handled.
                </p>
              </div>
              <div className="panel sm:p-7">
                <h2 className="panel-title">
                  Need help?
                </h2>
                <p className="mt-2 leading-7 text-slate-600">
                  For privacy questions, reach out to{" "}
                  <Link
                    href={toMailto(SITE_EMAILS.privacy)}
                    className="text-link break-words"
                  >
                    {SITE_EMAILS.privacy}
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-3xl bg-brand-sky p-6 sm:p-8">
              <h2 className="panel-title">
                Optional moving opportunity emails
              </h2>
              <p className="mt-3 leading-7 text-slate-600">
                If you separately opt in when requesting quotes, our recruitment
                team may email relevant prospective moving partners your name,
                email, phone number, pickup and destination addresses, moving
                date, property type and bedroom count. These companies can
                contact you directly to discuss your move and provide a quote.
                This optional choice does not affect your quote request.
                Contact us to withdraw permission and we will stop sharing your
                moving request in future opportunity emails.
              </p>
            </div>
            <div className="mt-4 rounded-3xl bg-brand-sky p-6 sm:p-8">
              <h2 className="panel-title">
                How cleaning lead privacy works
              </h2>
              <div className="mt-3 space-y-3 leading-7 text-slate-600">
                <p>
                  Before a cleaning company opens a matched lead, it sees only a
                  general location, region, property type, bedroom count,
                  preferred date, flexibility, and when the request arrived.
                  Free-form notes stay locked because they can include contact
                  details.
                </p>
                <p>
                  Your name, email, phone number, selected cleaning property
                  street address, and postcode stay locked until that assigned
                  cleaning company actively opens the lead. Cleaning companies
                  cannot access leads assigned to another company.
                </p>
                <p>
                  Cleaner lead purchase and invoice records are retained as
                  business transaction and audit records. Customers request
                  cleaning quotes for free; any lead fee is charged to the
                  cleaning company, not the customer.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
