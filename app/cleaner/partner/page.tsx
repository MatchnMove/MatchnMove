import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";
import { formatCleaningLeadPrice } from "@/lib/cleaner-lead-pricing";
import { createPageMetadata } from "@/lib/seo";
export const metadata = createPageMetadata({
  title: "Cleaning Company Partners NZ | Enquiries & Pricing",
  description:
    "How cleaning companies register, receive relevant move-out and move-in enquiries, unlock customer details and pay monthly lead invoices.",
  path: "/cleaner/partner",
});
export default function Partner() {
  return (
    <SiteShell>
      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "For cleaning companies", href: "/cleaner/partner" },
        ]}
        eyebrow="For cleaning companies"
        title="Cleaning enquiries from people planning a move."
        copy="Create a free cleaner account, confirm your email and complete your company details and service regions. Accounts require activation before receiving enquiries."
        actions={
          <>
            <Link href="/cleaner/register" className="btn-primary">
              Register as a cleaner
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Link>
            <Link href="/cleaner/login" className="btn-ghost">
              Cleaner login
            </Link>
          </>
        }
      />
      <section className="bg-white py-14 sm:py-20">
        <div className="marketing-shell">
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            [
              "Relevant enquiries",
              "Active cleaners are matched to the selected cleaning property's service area. Customers may request end-of-tenancy, move-out, move-in or specialist cleaning. Confirm which services your business offers.",
            ],
            [
              "Preview before unlocking",
              "See a general location, property information, selected services and scheduling preferences. Exact addresses, contact details and private notes are withheld until you choose to unlock.",
            ],
            [
              "Clear lead price",
              formatCleaningLeadPrice() +
                " NZD per unlocked cleaning lead. The dashboard shows the price before purchase. Opening an enquiry does not guarantee a booking.",
            ],
            [
              "Monthly billing",
              "Unlocked leads are recorded once and grouped into monthly invoices. Registration has no ongoing membership fee. Review invoices in your cleaner dashboard and contact support about an unsuitable or invalid enquiry.",
            ],
          ].map(([title, text]) => (
            <section
              className="panel"
              key={title}
            >
              <h2 className="panel-title">{title}</h2>
              <p className="mt-3 leading-7 text-slate-600">{text}</p>
            </section>
          ))}
        </div>
        <div className="panel-muted mt-4 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-3xl leading-7 text-slate-600">
            Lead volume depends on customer demand and your coverage. Manage
            coverage in your profile, and agree your own service quotes, scope and
            booking terms directly with customers.
          </p>
          <Link href="/contact" className="btn-ghost shrink-0">
            Partner support
          </Link>
        </div>
        </div>
      </section>
    </SiteShell>
  );
}
