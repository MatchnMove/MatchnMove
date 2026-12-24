import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Page not found"
        title="This page has moved on."
        copy="The link may be out of date, or the address may have a typo. Here are some good places to pick things up again."
        actions={
          <>
            <Link href="/quote" className="btn-primary">
              Get my free quotes
            </Link>
            <Link href="/" className="btn-ghost">
              Back to home
            </Link>
          </>
        }
      >
        <ul className="mt-10 flex flex-wrap gap-2">
          {[
            ["/moving-companies", "Movers by city"],
            ["/movers", "Movers directory"],
            ["/resources", "Moving guides"],
            ["/faq", "FAQ"],
            ["/contact", "Contact us"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="chip-link">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </PageHero>
    </SiteShell>
  );
}
