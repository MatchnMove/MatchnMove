import Image from "next/image";
import { ArrowRight, MapPin, Sparkles, Truck } from "lucide-react";
import { HeroQuoteCard } from "@/src/components/hero/HeroQuoteCard";
import { TrustStrip } from "@/components/marketing/blocks";
import heroImage from "@/public/HeroImg.webp";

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

        <div className="relative min-w-0">
          <div className="relative overflow-hidden rounded-[28px] shadow-lift ring-1 ring-ink/5 sm:rounded-[36px]">
            <Image
              src={heroImage}
              alt="A moving truck driving through a sunny Auckland suburb with the Sky Tower behind"
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="aspect-[16/11] w-full object-cover object-[38%_50%] lg:aspect-[4/4.4]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/55 to-transparent"
            />
          </div>

          <div className="absolute -left-3 top-5 hidden w-[17.5rem] rounded-2xl bg-white/95 p-4 shadow-lift ring-1 ring-ink/5 backdrop-blur sm:block lg:-left-4 lg:top-10 xl:-left-10">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-slate-400">Example request</p>
            <p className="mt-2 flex items-center gap-2 text-base font-extrabold text-ink">
              <MapPin aria-hidden="true" className="h-4 w-4 text-brand-teal" />
              Auckland
              <ArrowRight aria-hidden="true" className="h-4 w-4 text-slate-400" />
              Wellington
            </p>
            <p className="mt-1 text-sm text-slate-600">3-bedroom house · flexible date</p>
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-brand-sky px-3 py-2 text-sm font-semibold text-brand-blue">
              <Truck aria-hidden="true" className="h-4 w-4" />
              Sent to movers on this route
            </div>
          </div>

          <div className="absolute -bottom-4 right-4 flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-lift ring-1 ring-ink/5 backdrop-blur sm:right-6 lg:-right-4 lg:bottom-10">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-cream text-brand-orangeDeep">
              <Sparkles aria-hidden="true" className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-extrabold text-ink">Moving out of a rental?</span>
              <span className="block text-sm text-slate-600">Add an end-of-tenancy clean too</span>
            </span>
          </div>
        </div>
      </div>

      <div className="marketing-shell pb-12 sm:pb-16">
        <TrustStrip />
      </div>
    </section>
  );
}
