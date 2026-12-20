import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ROUTE_PAGES } from "@/lib/seo-locations";

export function HeroBelow() {
  const promises = [
    { title: "Free to compare", copy: "No fee to request quotes. Movers pay us, you don't." },
    { title: "No obligation", copy: "Book one of them, or none at all." },
    { title: "Only relevant movers", copy: "Your details go to companies covering your route." },
  ];
  const routes = ROUTE_PAGES.slice(0, 8);
  return (
    <div>
      <ol className="divide-y divide-slate-200 border-y border-slate-200">
        {promises.map((item, index) => (
          <li key={item.title} className="grid grid-cols-[2.5rem_1fr] gap-3 py-4 sm:grid-cols-[3rem_14rem_1fr] sm:items-baseline">
            <span className="font-mono text-sm font-bold text-brand-orangeDeep">0{index + 1}</span>
            <span className="text-lg font-extrabold leading-tight text-ink">{item.title}</span>
            <span className="col-start-2 text-[0.95rem] leading-6 text-slate-600 sm:col-start-3">{item.copy}</span>
          </li>
        ))}
      </ol>
      <div className="mt-6">
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.2em] text-slate-400">Popular routes</p>
        <div className="relative -mx-5 mt-3 overflow-hidden sm:mx-0 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
          <ul className="flex w-max gap-2 px-5 motion-safe:animate-[mm-marquee_38s_linear_infinite] hover:[animation-play-state:paused]">
            {[...routes, ...routes].map((route, i) => (
              <li key={`${route.slug}-${i}`} aria-hidden={i >= routes.length ? true : undefined}>
                <Link
                  href={`/moving-routes/${route.slug}`}
                  tabIndex={i >= routes.length ? -1 : undefined}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2.5 text-sm font-bold text-ink ring-1 ring-slate-200 transition hover:ring-brand-teal"
                >
                  {route.from}
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-brand-orange" strokeWidth={3} />
                  {route.to}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Link
        href="/quote?cleaning=1"
        className="mt-6 inline-flex items-center gap-1.5 text-[0.95rem] font-bold text-ink underline decoration-brand-orange decoration-[3px] underline-offset-[6px]"
      >
        Moving out of a rental? Add an end-of-tenancy clean
        <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Link>
    </div>
  );
}
