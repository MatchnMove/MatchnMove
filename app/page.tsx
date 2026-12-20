import { SiteShell } from "@/components/site-shell";
import { CtaBand, FaqSection } from "@/components/marketing/blocks";
import { Hero } from "@/src/components/hero/Hero";
import {
  CitiesAndRoutes,
  CostSnapshot,
  HowItWorks,
  PartnerBand,
  ServicesGrid,
} from "@/src/components/home/HomeSections";
import { MoverReviewsShowcase } from "@/src/components/home/MoverReviewsShowcase";
import { MobileQuoteCta } from "@/src/components/home/MobileQuoteCta";
import { ResourceHighlights } from "@/src/components/home/ResourceHighlights";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Compare Movers NZ | Free Moving Quotes | Match 'n Move",
  description:
    "Compare free quotes from NZ moving companies with one short form. Local, long-distance and inter-island moves, plus optional end-of-tenancy cleaning.",
  path: "/",
});

const homeFaqs = [
  {
    q: "Is Match 'n Move really free?",
    a: "Yes. Requesting and comparing moving quotes is free for customers. Moving companies pay to access enquiries, so there is no fee or markup for you.",
  },
  {
    q: "How many quotes will I get?",
    a: "It depends on how many moving companies cover your route and whether they are available on your dates. Companies contact you directly with their quote.",
  },
  {
    q: "Do I have to book one of the movers?",
    a: "No. There is no obligation. Compare the quotes you receive and only book if one suits you. You arrange the booking and payment directly with the company you choose.",
  },
  {
    q: "Who can see my details?",
    a: "Your details are only shared with relevant moving companies listed on Match 'n Move, based on your route and move.",
  },
  {
    q: "Which parts of New Zealand do you cover?",
    a: "Requests can be made anywhere in New Zealand, for local moves, long-distance moves on the same island and inter-island moves across Cook Strait.",
  },
  {
    q: "Can I get a cleaner at the same time?",
    a: "Yes. You can add an optional move-out or move-in clean to your moving request and compare cleaning quotes too.",
  },
];

export default function Home() {
  return (
    <SiteShell>
      <Hero />
      <HowItWorks />
      <ServicesGrid />
      <CitiesAndRoutes />
      <CostSnapshot />
      <MoverReviewsShowcase />
      <ResourceHighlights />
      <FaqSection faqs={homeFaqs} title="Questions people ask before they move" />
      <CtaBand />
      <PartnerBand />
      <MobileQuoteCta />
    </SiteShell>
  );
}
