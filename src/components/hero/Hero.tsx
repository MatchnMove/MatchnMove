import Image from "next/image";
import { HeroQuoteCard } from "@/src/components/hero/HeroQuoteCard";
import heroImage from "@/public/HeroImg.webp";
import { HeroBelow } from "@/src/components/hero/HeroBelow";

export function Hero() {
  return (
    <section
      data-analytics-section="homepage_hero"
      aria-labelledby="home-title"
      className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#fff8ec_0%,#ffffff_42%,#eaf3fb_100%)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-24 -z-10 h-[28rem] w-[28rem] rounded-full bg-brand-orange/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 -z-10 h-[30rem] w-[30rem] rounded-full bg-brand-teal/15 blur-3xl"
      />

      <div className="marketing-shell grid items-center gap-10 pb-10 pt-8 sm:pt-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:pb-14 lg:pt-16">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-teal/20 bg-white/80 px-3.5 py-1.5 text-sm font-semibold text-brand-tealDeep shadow-sm">
            <span className="h-2 w-2 rounded-full bg-brand-teal shadow-[0_0_0_4px_rgba(31,158,143,0.18)]" />
            Free moving quotes across Aotearoa
          </p>

          <h1 id="home-title" className="display-1 mt-5 lg:!text-[3.2rem] xl:!text-[4.3rem]">
            Compare NZ moving quotes.{" "}
            <span className="relative whitespace-nowrap text-brand-blue">
              Less moving stress.
              <svg
                aria-hidden="true"
                viewBox="0 0 320 18"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-3 w-full text-brand-orange"
              >
                <path d="M3 13 C 80 3, 200 3, 317 10" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p className="lede mt-6 max-w-xl">
            Tell us about your move once. Moving companies that cover your route send you their
            price, and you choose who to book. No ring-around, no obligation.
          </p>

          <HeroQuoteCard
            inline
            source="homepage_hero"
            eyebrow=""
            title=""
            description=""
            className="mt-7 max-w-2xl"
          />
        </div>

        <div className="relative -mx-5 min-w-0 sm:mx-0">
          <div className="overflow-hidden ring-1 ring-ink/5 sm:rounded-[36px] sm:shadow-lift">
            <Image
              src={heroImage}
              alt="A moving truck driving through a sunny Auckland suburb with the Sky Tower behind"
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="aspect-[4/3.2] w-full object-cover object-[38%_50%] lg:aspect-[4/4.4]"
            />
          </div>
        </div>
      </div>

      <div className="marketing-shell pb-12 pt-6 sm:pb-16 sm:pt-4">
        <HeroBelow />
      </div>
    </section>
  );
}
