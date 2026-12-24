import Link from "next/link";
import { PageHero } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";
import { SavedInventory } from "@/components/saved-inventory";
import { createPageMetadata } from "@/lib/seo";
export const metadata = createPageMetadata({
  title: "Moving Inventory Builder NZ | Plan Your Move",
  description:
    "Build and save a room-by-room moving inventory, with quantities, custom items and notes. Reuse it in your free moving quote request.",
  path: "/moving-inventory",
});
export default function Inventory() {
  return (
    <SiteShell>
      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Moving inventory", href: "/moving-inventory" },
        ]}
        eyebrow="Planning tools"
        title="A clearer picture of what is moving."
        copy="Work through each room and keep the list together. No account required."
      />
      <section className="bg-white py-12 sm:py-16">
        <div className="marketing-shell">
          <div className="max-w-4xl">
            <SavedInventory />
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
              <Link className="text-link py-2" href="/resources/moving-cost-calculator">
                Estimate moving costs
              </Link>
              <Link className="text-link py-2" href="/resources/moving-house-checklist">
                Plan your moving checklist
              </Link>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
