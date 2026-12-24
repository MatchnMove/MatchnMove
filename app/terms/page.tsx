import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileCheck2, ShieldCheck, Scale, Users } from "lucide-react";
import { PageHero } from "@/components/marketing/blocks";
import { MobileSectionJump } from "@/components/mobile-section-jump";
import { SiteShell } from "@/components/site-shell";
import { createPageMetadata } from "@/lib/seo";
import { SITE_EMAILS, toMailto } from "@/lib/site-emails";
import {
  CLEANING_LEAD_PRICING,
  formatCleaningLeadPrice,
} from "@/lib/cleaner-lead-pricing";

export const metadata: Metadata = createPageMetadata({
  title: "Terms and Conditions",
  description:
    "Read the Match 'n Move terms covering moving and cleaning quote requests, provider introductions, lead billing, and marketplace responsibilities.",
  path: "/terms",
});

const principles = [
  {
    icon: ShieldCheck,
    title: "Controlled information sharing",
    copy: "Information submitted through Match 'n Move is shared only with selected service providers relevant to the services the customer requested.",
  },
  {
    icon: Scale,
    title: "Clear marketplace boundaries",
    copy: "Match 'n Move acts as an introduction and lead-distribution platform. Responsibility for services delivered remains with the moving or cleaning company engaged by the customer.",
  },
  {
    icon: FileCheck2,
    title: "Lead protection standards",
    copy: "Listed moving and cleaning businesses must not redistribute, resell, or otherwise misuse leads received through the platform.",
  },
  {
    icon: Users,
    title: "Partner accountability",
    copy: "Relocation partners are expected to respond within a reasonable timeframe and to uphold standards that reflect well on the Match 'n Move network.",
  },
] as const;

const sections = [
  {
    id: "service",
    title: "1. Service scope",
    body: [
      "Match 'n Move introduces furniture removal companies to people and businesses seeking relocation services and, where a customer opts in, cleaning companies to people seeking move-out or move-in cleaning.",
      "A customer can request moving quotes without requesting cleaning. Cleaning quote requests are free for customers and carry no obligation to book.",
    ],
  },
  {
    id: "sharing",
    title: "2. Information handling",
    body: [
      "Information supplied through the website will be forwarded only to selected providers relevant to the services the customer requested.",
      "A cleaning company receives a privacy-limited preview. Customer contact details and the selected cleaning property address are released only when that assigned company opens the cleaning lead. The customer chooses pickup for move-out cleaning or explicitly authorises the destination for move-in cleaning. The other property address, detailed moving inventory, and mover-specific information are not included in the cleaning lead.",
      "Under no circumstances will that information be distributed to any unrelated third party outside the Match 'n Move service network.",
      "Match 'n Move will take reasonable steps to protect the information supplied by users.",
    ],
  },
  {
    id: "lead-use",
    title: "3. Lead use restrictions",
    body: [
      "No moving or cleaning business listed on Match 'n Move may redistribute, resell, transfer, or otherwise disclose any lead received through the website to an unauthorised third party.",
      "If a provider is found to have misused lead information, Match 'n Move may suspend or remove that business from the platform and may recover associated losses, costs, or charges as applicable.",
    ],
  },
  {
    id: "liability",
    title: "4. Liability and third-party services",
    body: [
      "Match 'n Move is an introduction platform and is not the moving or cleaning contractor. The selected provider is responsible for its quote, labour, advice, pricing, materials, and service delivery.",
      "Match 'n Move will not be responsible for loss of or damage to goods, furniture, or property arising from a service provider introduced through the platform, to the extent permitted by law.",
    ],
  },
  {
    id: "partners",
    title: "5. Partner selection and removal",
    body: [
      "Match 'n Move reserves the right to screen, activate, suspend, or remove any relocation partner, moving company, or cleaning company at its discretion.",
      "We may terminate the services of any listed business if its conduct, service quality, or business practices bring the name or reputation of Match 'n Move into disrepute.",
    ],
  },
  {
    id: "responses",
    title: "6. Response expectations",
    body: [
      "Moving companies appointed by Match 'n Move undertake to respond to quote requests within a reasonable period. The recommended response time is 24 hours.",
      "Match 'n Move cannot be held responsible for delayed responses or for a failure by a listed moving company to respond.",
    ],
  },
  {
    id: "feedback",
    title: "7. Customer feedback",
    body: [
      "Clients who experience delays or receive no response are encouraged to inform Match 'n Move so the matter can be reviewed.",
      `Positive feedback is also welcomed and appreciated. Feedback may be sent to ${SITE_EMAILS.feedback}.`,
    ],
  },
  {
    id: "cleaner-billing",
    title: "8. Cleaning lead fees and monthly invoices",
    body: [
      "A cleaning company may inspect an assigned lead preview at no charge. The interface displays the applicable fee before the company confirms that it wants to open the lead.",
      `Opening a cleaning lead creates one fixed ${formatCleaningLeadPrice()} ${CLEANING_LEAD_PRICING.currency} charge for that cleaning company and reveals the protected contact details. The charge applies once per assigned lead even if the page is refreshed or the request is retried, and remains payable whether the resulting job is won or lost.`,
      "Cleaning lead charges are collected into a calendar-month invoice. Invoice totals and any separately itemised tax treatment will follow the invoice issued by Match 'n Move; no additional success fee applies when a cleaning job is won.",
    ],
  },
] as const;

export default function TermsPage() {
  return (
    <SiteShell>
      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Terms", href: "/terms" },
        ]}
        eyebrow="Terms of use"
        title="Disclaimer and conditions of service."
        copy={
          <>
            These terms explain how Match &apos;n Move handles introductions between customers and
            moving or cleaning companies, how submitted information is shared, and where responsibility
            sits once a provider is engaged.
          </>
        }
      >
        <p className="mt-6 max-w-2xl text-sm leading-6 text-slate-600">
          <span className="font-bold text-ink">Last updated: September 8, 2026.</span> This page applies
          to users submitting quote requests or interacting with Match &apos;n Move through the website.
        </p>
      </PageHero>

      <section className="relative bg-white py-14 sm:py-20">
        <div className="marketing-shell">
          <h2 className="sr-only">Key principles</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {principles.map(({ icon: Icon, title, copy }) => (
              <li key={title} className="panel flex gap-4 sm:p-6">
                <span className="icon-tile">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-ink">{title}</h3>
                  <p className="mt-1.5 leading-7 text-slate-600">{copy}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-14 grid gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-16">
            <nav
              id="terms-on-this-page"
              aria-label="On this page"
              className="panel-muted scroll-mt-24 lg:sticky lg:top-24 lg:p-6"
            >
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-slate-500">On this page</p>
              <ol className="mt-4 space-y-1">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="block py-1.5 font-semibold leading-6 text-slate-700 transition hover:text-brand-tealDeep"
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="min-w-0">
              <div className="divide-y divide-slate-200">
                {sections.map((section) => (
                  <article key={section.id} id={section.id} className="scroll-mt-20 py-8 first:pt-0">
                    <h2 className="panel-title">{section.title}</h2>
                    <div className="mt-3 max-w-3xl space-y-4">
                      {section.body.map((paragraph) => (
                        <p key={paragraph} className="leading-8 text-slate-600">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </article>
                ))}
              </div>

              <div className="panel-muted mt-6">
                <h2 className="panel-title">Need to report a delay or concern?</h2>
                <p className="mt-3 leading-7 text-slate-600">
                  Send feedback to{" "}
                  <Link href={toMailto(SITE_EMAILS.feedback)} className="text-link break-words">
                    {SITE_EMAILS.feedback}
                  </Link>
                  .
                </p>
                <Link href={toMailto(SITE_EMAILS.feedback)} className="btn-dark mt-5">
                  Email feedback
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <MobileSectionJump
          targetId="terms-on-this-page"
          label="Back to On this page"
        />
      </section>
    </SiteShell>
  );
}
