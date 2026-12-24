"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { ArrowRight, ChevronDown, Search, X } from "lucide-react";
import { PageHero } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";
import { SITE_EMAILS, toMailto } from "@/lib/site-emails";

type FaqItem = {
  id: string;
  question: string;
  answer: string;
  blurb: string;
  tags: string[];
  followUps: Array<{
    id: string;
    label: string;
  }>;
};

const faqItems: FaqItem[] = [
  {
    id: "what-is-matchnmove",
    question: "Who or what is Match 'n Move?",
    blurb:
      "A quick overview of how Match 'n Move helps people compare mover quotes in one place.",
    answer:
      "Match 'n Move is an independent quote-matching platform for people who need furniture removal pricing. Instead of contacting multiple companies one by one, you can send one request and receive quotations from moving companies through a single application. It works like a streamlined broker experience, but without a middleman fee because the service is free to use.",
    tags: ["matchnmove", "about", "broker", "quotes", "how it works"],
    followUps: [
      { id: "where-do-you-operate", label: "Service areas" },
      { id: "what-does-it-cost", label: "What it costs" },
      { id: "are-my-details-secure", label: "Data privacy" },
    ],
  },
  {
    id: "where-do-you-operate",
    question: "In which areas is Match 'n Move operational?",
    blurb:
      "Coverage across New Zealand, including local and long-distance relocations.",
    answer:
      "Match 'n Move operates nationwide across New Zealand, from the North Island to the South Island. The network includes companies that specialise in long-distance removals as well as smaller moving firms focused on local jobs. Once you complete the easy steps, you can compare options that suit your route and move size.",
    tags: [
      "areas",
      "locations",
      "nationwide",
      "new zealand",
      "north island",
      "south island",
    ],
    followUps: [
      { id: "what-does-it-cost", label: "Free service?" },
      { id: "when-will-i-get-quotes", label: "Quote timing" },
      { id: "is-there-a-size-limit", label: "Move size" },
    ],
  },
  {
    id: "what-does-it-cost",
    question: "What does it cost to obtain quotations?",
    blurb:
      "Using Match 'n Move to request moving quotes does not cost customers anything.",
    answer:
      "Nothing. Requesting quotations through Match 'n Move is completely free for customers.",
    tags: ["cost", "price", "free", "fees", "charges"],
    followUps: [
      { id: "how-do-payments-work", label: "How payments work" },
      { id: "when-will-i-get-quotes", label: "When quotes arrive" },
      { id: "what-is-matchnmove", label: "How it works" },
    ],
  },
  {
    id: "how-do-payments-work",
    question: "Once I choose a removal company, who do I pay?",
    blurb:
      "Payments go directly to the moving company you appoint, not to Match 'n Move.",
    answer:
      "Once you select the quotation that best suits your needs, you deal directly with that moving company for payment and next steps. Match 'n Move steps back once the connection is made, although you are always welcome to share feedback or suggestions with the team afterward.",
    tags: ["payment", "pay", "invoice", "removal company", "bookings"],
    followUps: [
      { id: "what-does-it-cost", label: "Service cost" },
      { id: "are-my-details-secure", label: "Privacy" },
      { id: "how-often-can-i-use-it", label: "Use it again?" },
    ],
  },
  {
    id: "are-my-details-secure",
    question: "Will my personal details be secure?",
    blurb:
      "Your details are only shared with relevant moving companies listed on Match 'n Move.",
    answer:
      "Your personal details are only sent to companies listed on Match 'n Move that are relevant to your request. They are not distributed to unrelated companies or individuals. For full detail on how information is handled, you can also review the Terms & Conditions and Privacy Policy.",
    tags: ["privacy", "secure", "security", "details", "personal information"],
    followUps: [
      { id: "what-is-matchnmove", label: "What is Match 'n Move?" },
      { id: "when-will-i-get-quotes", label: "Quote timing" },
      { id: "how-do-payments-work", label: "Payments" },
    ],
  },
  {
    id: "when-will-i-get-quotes",
    question: "How soon can I expect my quotations?",
    blurb: "Responses depend on company availability.",
    answer: `Response times and the number of quotes vary with coverage and availability. Providers contact you directly. If you need help with a request, contact ${SITE_EMAILS.feedback} so they can help follow up.`,
    tags: ["how soon", "24 hours", "48 hours", "quote timing", "response time"],
    followUps: [
      { id: "where-do-you-operate", label: "Coverage" },
      { id: "what-does-it-cost", label: "Any cost?" },
      { id: "are-my-details-secure", label: "Are details safe?" },
    ],
  },
  {
    id: "how-often-can-i-use-it",
    question: "How often can I use this service?",
    blurb: "You can request quotes whenever you need a relocation company.",
    answer:
      "You can use Match 'n Move as often as you need a relocation company. Just keep in mind that quotations may vary from one request to the next because moving companies price based on factors like distance, demand, peak seasons, and preferred booking slots.",
    tags: ["repeat use", "multiple quotes", "how often", "book again"],
    followUps: [
      { id: "how-do-payments-work", label: "Payments" },
      { id: "when-will-i-get-quotes", label: "Quote timing" },
      { id: "is-there-a-size-limit", label: "Move size" },
    ],
  },
  {
    id: "is-there-a-size-limit",
    question: "Is there a limit on the size of my move?",
    blurb:
      "Quotes are available for both small and large household or office moves.",
    answer:
      "There is no strict size limit, as long as the request relates to the removal of household or office furniture and goods. Whether your move is big or small, you can still request a quote through the platform.",
    tags: ["size", "small move", "large move", "office", "household"],
    followUps: [
      { id: "where-do-you-operate", label: "Where available?" },
      { id: "how-often-can-i-use-it", label: "Use it again?" },
      { id: "when-will-i-get-quotes", label: "When quotes arrive" },
    ],
  },
];

const helpfulTips = [
  {
    title: "Be specific in your request",
    copy: "Accurate inventory details, access notes, and dates help movers return more reliable quotes faster.",
  },
  {
    title: "Compare more than price",
    copy: "Response speed, service area fit, and communication quality can matter just as much as the number on the quote.",
  },
  {
    title: "Book early for busy periods",
    copy: "Peak seasons and popular moving dates can affect availability and pricing, so earlier requests usually create better options.",
  },
] as const;

function searchableText(item: FaqItem) {
  return `${item.question} ${item.answer} ${item.blurb} ${item.tags.join(" ")}`.toLowerCase();
}

export default function FAQPage() {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(faqItems[0]?.id ?? null);
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const filteredFaqs = useMemo(
    () =>
      deferredQuery
        ? faqItems.filter((item) => searchableText(item).includes(deferredQuery))
        : faqItems,
    [deferredQuery],
  );

  const updateQuery = (nextQuery: string) => {
    setQuery(nextQuery);
    const normalizedQuery = nextQuery.trim().toLowerCase();
    if (normalizedQuery.length < 3) return;
    const firstMatch = faqItems.find((item) => searchableText(item).includes(normalizedQuery));
    if (firstMatch) setOpenId(firstMatch.id);
  };

  const showQuestion = (id: string) => {
    setQuery("");
    setOpenId(id);
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "smooth" });
    }, 0);
  };

  return (
    <SiteShell>
      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "FAQ", href: "/faq" },
        ]}
        eyebrow="Helpful tips and answers"
        title="Questions people ask before they move."
        copy={
          <>
            Answers about quotes, timing, privacy and how Match &apos;n Move works. Search for a topic,
            or browse the full list below.
          </>
        }
      >
        <div className="relative mt-8 max-w-2xl">
          <label htmlFor="faq-search" className="sr-only">
            Search FAQ answers
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-teal"
          />
          <input
            id="faq-search"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            placeholder='Try "quote timing" or "cost"'
            autoComplete="off"
            className="field min-h-[60px] bg-white pl-[3.25rem] pr-14 shadow-soft"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-ink"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          ) : null}
        </div>
      </PageHero>

      <section className="bg-white py-12 sm:py-16" aria-labelledby="faq-list-title">
        <div className="marketing-shell grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-14">
          <div className="min-w-0">
            <h2 id="faq-list-title" className="panel-title" role="status">
              {deferredQuery
                ? `${filteredFaqs.length} ${filteredFaqs.length === 1 ? "answer" : "answers"} for \u201c${query.trim()}\u201d`
                : "All questions"}
            </h2>

            {filteredFaqs.length ? (
              <div className="mt-5 divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white">
                {filteredFaqs.map((item) => {
                  const isOpen = openId === item.id;
                  return (
                    <div key={item.id} id={item.id} className="scroll-mt-24 px-5 sm:px-7">
                      <h3>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`${item.id}-answer`}
                          onClick={() => setOpenId(isOpen ? null : item.id)}
                          className="flex min-h-[64px] w-full items-center justify-between gap-4 py-4 text-left text-base font-bold text-ink sm:text-lg"
                        >
                          {item.question}
                          <ChevronDown
                            aria-hidden="true"
                            className={`h-5 w-5 shrink-0 text-slate-400 transition ${isOpen ? "rotate-180" : ""}`}
                          />
                        </button>
                      </h3>
                      <div id={`${item.id}-answer`} hidden={!isOpen} className="pb-6">
                        <p className="leading-7 text-slate-600">{item.answer}</p>
                        <p className="mt-5 text-sm font-semibold text-slate-500">Related</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {item.followUps.map((followUp) => (
                            <button
                              key={followUp.id}
                              type="button"
                              onClick={() => showQuestion(followUp.id)}
                              className="chip-link"
                            >
                              {followUp.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="panel-muted mt-5">
                <p className="leading-7 text-slate-600">
                  No direct matches. Try a broader term like &quot;cost&quot;, &quot;areas&quot;,
                  &quot;secure&quot;, or &quot;quotes&quot;.
                </p>
                <button type="button" onClick={() => setQuery("")} className="btn-ghost mt-4">
                  Clear search
                </button>
              </div>
            )}
          </div>

          <aside className="panel-muted sm:p-7 lg:sticky lg:top-24">
            <h2 className="panel-title">Still need help?</h2>
            <p className="mt-3 leading-7 text-slate-600">
              Request quotes when you&apos;re ready, or contact the team about partnerships or an
              existing request.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link href="/quote" className="btn-primary">
                Get my free quotes
                <ArrowRight aria-hidden="true" className="h-5 w-5" />
              </Link>
              <Link href="/contact" className="btn-ghost">
                Contact us
              </Link>
            </div>
            <p className="mt-6 text-sm leading-6 text-slate-600">
              For feedback, follow-ups, and quote delays beyond 24 to 48 hours, email{" "}
              <a href={toMailto(SITE_EMAILS.feedback)} className="text-link break-words">
                {SITE_EMAILS.feedback}
              </a>
              .
            </p>
          </aside>
        </div>
      </section>

      <section className="bg-brand-mist py-14 sm:py-20" aria-labelledby="faq-tips-title">
        <div className="marketing-shell">
          <h2 id="faq-tips-title" className="display-2">
            Get better quotes
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {helpfulTips.map((tip) => (
              <li key={tip.title} className="panel sm:p-6">
                <h3 className="text-lg font-extrabold text-ink">{tip.title}</h3>
                <p className="mt-2 leading-7 text-slate-600">{tip.copy}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </SiteShell>
  );
}
