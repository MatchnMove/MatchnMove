"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ChevronDown, Mail, MapPin, Phone, Star } from "lucide-react";
import { PageHeader, Panel } from "@/components/partner-dashboard/kit";
import { formatRegionList } from "@/lib/partner-setup";
import { SITE_EMAILS } from "@/lib/site-emails";
import { cx } from "@/lib/utils";

type GuideStep = {
  title: string;
  copy: ReactNode;
  /** The one thing the partner has to do, or that nothing is needed. */
  youDo: ReactNode;
  action?: { label: string; onClick: () => void };
  preview: ReactNode;
  done?: boolean;
};

type Question = { question: string; answer: ReactNode };

function GuidePage({ title, copy, steps, questions }: { title: string; copy: string; steps: GuideStep[]; questions: Question[] }) {
  return (
    <div className="space-y-8">
      <PageHeader title={title} copy={copy} />
      <ol className="relative">
        <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-11 rounded-full bg-ink sm:w-14" />
        <span aria-hidden="true" className="dash-road-line-y absolute bottom-8 left-[21px] top-8 w-[3px] sm:left-[26px]" />
        {steps.map((step, index) => (
          <li key={step.title} className="relative pl-14 [&:not(:first-child)]:pt-5 sm:pl-20">
            <span
              aria-hidden="true"
              className={cx(
                "absolute left-1 mt-5 grid h-9 w-9 place-items-center rounded-full border-[3px] border-white text-base font-extrabold sm:left-1.5 sm:h-11 sm:w-11 sm:text-lg",
                step.done ? "bg-brand-teal text-white" : "bg-brand-orange text-ink",
              )}
            >
              {step.done ? <Check className="h-5 w-5" strokeWidth={3} /> : index + 1}
            </span>
            <div className="dash-panel grid gap-5 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8">
              <div className="min-w-0">
                <h2 className="dash-h2">{step.title}</h2>
                <div className="dash-copy mt-2">{step.copy}</div>
                <p className="mt-4 text-[0.95rem] leading-6 text-ink">
                  <strong className="font-extrabold">What you do: </strong>
                  {step.youDo}
                </p>
                {step.action ? (
                  <button type="button" onClick={step.action.onClick} className="dash-btn dash-btn-quiet mt-4">{step.action.label}</button>
                ) : null}
              </div>
              <figure className="min-w-0">
                <div aria-hidden="true" className="rounded-2xl bg-brand-mist p-3.5">{step.preview}</div>
                <figcaption className="mt-1.5 text-center text-sm text-slate-500">Example</figcaption>
              </figure>
            </div>
          </li>
        ))}
      </ol>

      <Panel title="Common questions">
        <div className="mt-4 divide-y divide-[#e6ecf3] border-t border-[#e6ecf3]">
          {questions.map((item) => (
            <details key={item.question} className="faq-item group">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-3 text-base font-bold text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200">
                {item.question}
                <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-slate-500 transition group-open:rotate-180" />
              </summary>
              <div className="dash-copy max-w-2xl pb-5">{item.answer}</div>
            </details>
          ))}
        </div>
        <p className="dash-copy mt-5">
          Still stuck? Email <a className="dash-link" href={`mailto:${SITE_EMAILS.support}`}>{SITE_EMAILS.support}</a> and a person on our team will help.
        </p>
      </Panel>
    </div>
  );
}

export function MoverGuide({ email, setupDone, serviceAreas, isFree, basePrice, onFinishSetup, onOpenAlerts, onOpenLeads, onOpenBilling, onOpenProfile }: {
  email: string;
  setupDone: boolean;
  serviceAreas: string[];
  isFree: boolean;
  basePrice: string;
  onFinishSetup: () => void;
  onOpenAlerts: () => void;
  onOpenLeads: () => void;
  onOpenBilling: () => void;
  onOpenProfile: () => void;
}) {
  return (
    <GuidePage
      title="How you get leads"
      copy="A lead is a customer who wants a moving quote. Here is what happens from setting up your account to winning the job."
      steps={[
        {
          title: "Set up your account",
          done: setupDone,
          copy: "Confirm your email, then add a contact name, a phone number and the regions you work in. That is all we need to start sending you leads.",
          youDo: setupDone ? "Nothing more. Your account is ready." : "Finish the steps on your home page. It takes about two minutes.",
          action: setupDone ? undefined : { label: "Finish setting up", onClick: onFinishSetup },
          preview: <ChecklistPreview items={["Email confirmed", "Contact name and phone", "Regions chosen"]} />,
        },
        {
          title: "A customer asks for quotes",
          copy: <>They fill in one form on our website with their pickup address, new address and moving date. We match the job to movers who cover the pickup or the drop-off region.{serviceAreas.length ? <> You cover {formatRegionList(serviceAreas)}.</> : null}</>,
          youDo: "Nothing. We find the match for you.",
          preview: <RoutePreview from="Auckland" to="Hamilton" facts={["3 bedrooms", "Sat 6 March"]} />,
        },
        {
          title: "We email you",
          copy: <>The alert goes to <strong className="[overflow-wrap:anywhere] font-bold text-ink">{email}</strong>. You can also get an alert on your phone.</>,
          youDo: "Check that our emails are not landing in spam. You can send yourself a test.",
          action: { label: "Set up alerts", onClick: onOpenAlerts },
          preview: <EmailPreview subject="New Match 'n Move quote request" line="A new customer request matched with your service area." />,
        },
        {
          title: "Open the lead within 48 hours",
          copy: <>You see the towns, home size, moving date and price before you decide. Opening it shows the customer&apos;s name, phone, email and both addresses. {isFree ? "Opening leads is free during our launch offer." : `Leads start at ${basePrice} and go on one invoice at the end of the month.`}</>,
          youDo: "Open the leads you want before the time runs out. After 48 hours a lead expires and can go to another mover.",
          action: { label: "Go to your leads", onClick: onOpenLeads },
          preview: <LeadPreview title="Auckland to Hamilton" facts="3 bedrooms, Sat 6 March" timer="46 hours left" button={isFree ? "Open lead for free" : `Open lead for ${basePrice}`} />,
        },
        {
          title: "Call the customer",
          copy: "The same customer may hear from other movers, so a quick call gives you the best chance. Ask about stairs, parking and heavy items, then send your quote.",
          youDo: "Ring or email the customer yourself, and agree the price and date with them directly.",
          preview: <ContactPreview />,
        },
        {
          title: "Tell us how it went",
          copy: "Mark the lead as contacted, won or lost. When you mark a job as won, we ask the customer for a review, and approved reviews show on your public profile.",
          youDo: "Update each lead after you talk to the customer.",
          preview: <OutcomePreview withReview />,
        },
      ]}
      questions={[
        {
          question: "Why haven't I had any leads yet?",
          answer: <>We send you a lead when a customer is moving from or to one of your regions. If it has been quiet, check that you have chosen every region you can work in, and look in your spam folder for our emails. <button type="button" onClick={onOpenProfile} className="dash-link">Change your regions</button></>,
        },
        {
          question: "What does a lead cost?",
          answer: isFree
            ? <>Nothing at the moment. Opening leads is free during our launch offer. The normal price starts at {basePrice}, and you always see the price before you open a lead. <button type="button" onClick={onOpenBilling} className="dash-link">See billing</button></>
            : <>Leads start at {basePrice}. Large homes, urgent moves and long distances cost more. You always see the price before you open a lead, and everything goes on one invoice at the end of the month. <Link href="/mover/pricing" className="dash-link">See all prices</Link></>,
        },
        {
          question: "Do I need the verified badge to get leads?",
          answer: "No. You can get and open leads without it. The badge shows customers that we have checked your business number and insurance, which can help you win more jobs.",
        },
        {
          question: "What happens if I miss the 48 hours?",
          answer: "The lead expires and we may offer it to another mover. We email you a reminder when about 24 hours are left. You are not charged for leads you don't open.",
        },
        {
          question: "Can more than one mover get the same customer?",
          answer: "Yes. Customers ask for quotes so they can compare. Calling early and sending a clear quote is the best way to stand out.",
        },
      ]}
    />
  );
}

export function CleanerGuide({ email, setupDone, approved, serviceAreas, price, onFinishSetup, onOpenLeads, onOpenBilling, onOpenAccount }: {
  email: string;
  setupDone: boolean;
  approved: boolean;
  serviceAreas: string[];
  price: string;
  onFinishSetup: () => void;
  onOpenLeads: () => void;
  onOpenBilling: () => void;
  onOpenAccount: () => void;
}) {
  return (
    <GuidePage
      title="How you get leads"
      copy="A lead is a customer who wants a cleaning quote. Here is what happens from setting up your account to winning the job."
      steps={[
        {
          title: "Set up your account",
          done: setupDone,
          copy: "Confirm your email, then check your contact details and choose the regions you clean in.",
          youDo: setupDone ? "Nothing more. Your details are saved." : "Finish the steps on your home page. It takes about two minutes.",
          action: setupDone ? undefined : { label: "Finish setting up", onClick: onFinishSetup },
          preview: <ChecklistPreview items={["Email confirmed", "Contact name and phone", "Regions chosen"]} />,
        },
        {
          title: "We check your account",
          done: approved,
          copy: "Someone on our team looks over every new cleaning company before it can get leads.",
          youDo: approved ? "Nothing more. You are approved." : "Nothing. Log in again later to see if this step is ticked.",
          preview: <ChecklistPreview items={["Company details", "Regions chosen", "Approved by our team"]} />,
        },
        {
          title: "A customer asks for cleaning",
          copy: <>They tick cleaning when they ask for moving quotes on our website. We match the job by the region of the home being cleaned.{serviceAreas.length ? <> You cover {formatRegionList(serviceAreas)}.</> : null}</>,
          youDo: "Nothing. We find the match for you.",
          preview: <RoutePreview from="Auckland" facts={["Move-out clean", "3 bedrooms"]} />,
        },
        {
          title: "We email you",
          copy: <>The alert goes to <strong className="[overflow-wrap:anywhere] font-bold text-ink">{email}</strong> with the area, home size and preferred date.</>,
          youDo: "Check that our emails are not landing in spam, and add us to your contacts.",
          preview: <EmailPreview subject="New cleaning request in Auckland" line="This move-out cleaning request matches your active service area." />,
        },
        {
          title: "Open the leads you want",
          copy: <>Looking is free. Opening a lead costs {price} and shows the customer&apos;s name, phone, email and the address to clean. You pay once for each lead, on one monthly invoice.</>,
          youDo: "Look at the details first, then open the jobs that suit your team.",
          action: { label: "Go to your leads", onClick: onOpenLeads },
          preview: <LeadPreview title="Auckland" facts="Move-out clean, 3 bedrooms" button={`Open lead for ${price}`} />,
        },
        {
          title: "Call the customer and tell us how it went",
          copy: "Ring or email the customer to agree on the price and date. Then mark the lead as contacted, won or lost so you can see how you are doing.",
          youDo: "Call soon after opening. The customer may be talking to other cleaners too.",
          preview: <ContactPreview />,
        },
      ]}
      questions={[
        {
          question: "Why haven't I had any leads yet?",
          answer: <>First check that every step on your home page is ticked. After that, we send you a lead when a customer needs cleaning in one of your regions, so choosing every region you can work in helps. <button type="button" onClick={onOpenAccount} className="dash-link">Change your regions</button></>,
        },
        {
          question: "What does a lead cost?",
          answer: <>{price} for each lead you open. Looking at a lead is free, and you are never charged twice for the same one. <button type="button" onClick={onOpenBilling} className="dash-link">See billing</button></>,
        },
        {
          question: "Do I still pay if I don't win the job?",
          answer: `Yes. The ${price} is for the customer's contact details, so it stays on your invoice even if you mark the lead as lost or archived.`,
        },
        {
          question: "When do I pay?",
          answer: "We add up the leads you opened and send one invoice after the month ends. You can see the running total any time in Billing.",
        },
      ]}
    />
  );
}

function ChecklistPreview({ items }: { items: string[] }) {
  return (
    <div className="space-y-2.5 rounded-xl bg-white p-4">
      {items.map((item) => (
        <p key={item} className="flex items-center gap-2.5 text-sm font-bold text-ink">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-teal text-white"><Check className="h-3 w-3" strokeWidth={4} /></span>
          {item}
        </p>
      ))}
    </div>
  );
}

function RoutePreview({ from, to, facts }: { from: string; to?: string; facts: string[] }) {
  return (
    <div className="rounded-xl bg-white p-4 text-sm">
      <p className="flex items-center gap-2.5 font-bold text-ink"><MapPin className="h-4 w-4 text-brand-orangeDeep" />{from}</p>
      {to ? (
        <>
          <span className="my-1 ml-[7px] block h-4 border-l-2 border-dashed border-slate-300" />
          <p className="flex items-center gap-2.5 font-bold text-ink"><MapPin className="h-4 w-4 text-brand-teal" />{to}</p>
        </>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {facts.map((fact) => <span key={fact} className="rounded-lg bg-brand-mist px-2.5 py-1 font-semibold text-slate-600">{fact}</span>)}
      </div>
    </div>
  );
}

function EmailPreview({ subject, line }: { subject: string; line: string }) {
  return (
    <div className="flex gap-3 rounded-xl bg-white p-4 text-sm">
      <Image src="/logo-mark.png" alt="" width={36} height={36} className="h-9 w-9 shrink-0 object-contain" />
      <div className="min-w-0">
        <p className="font-semibold text-slate-500">Match &apos;n Move Leads</p>
        <p className="mt-0.5 font-bold leading-5 text-ink">{subject}</p>
        <p className="mt-1 leading-5 text-slate-600">{line}</p>
      </div>
    </div>
  );
}

function LeadPreview({ title, facts, timer, button }: { title: string; facts: string; timer?: string; button: string }) {
  return (
    <div className="rounded-xl bg-white p-4 text-sm">
      <p className="text-base font-extrabold text-ink">{title}</p>
      <p className="mt-0.5 text-slate-600">{facts}</p>
      {timer ? <p className="mt-2 font-bold text-[#8a4f00]">{timer}</p> : null}
      <span className="mt-3 block rounded-xl bg-brand-orange px-3 py-2.5 text-center font-bold text-ink">{button}</span>
    </div>
  );
}

function ContactPreview() {
  return (
    <div className="rounded-xl bg-white p-4 text-sm">
      <p className="text-base font-extrabold text-ink">Alex Smith</p>
      <p className="mt-2 flex items-center gap-2.5 rounded-xl bg-ink px-3 py-2.5 font-bold text-white"><Phone className="h-4 w-4" />Call 021 555 0123</p>
      <p className="mt-2 flex items-center gap-2.5 rounded-xl border border-[#c9d4e2] px-3 py-2.5 font-bold text-ink"><Mail className="h-4 w-4" />alex@example.com</p>
    </div>
  );
}

function OutcomePreview({ withReview }: { withReview?: boolean }) {
  return (
    <div className="rounded-xl bg-white p-4 text-sm">
      <div className="flex flex-wrap gap-2 font-bold">
        <span className="rounded-lg border border-[#c9d4e2] px-3 py-1.5 text-slate-600">Contacted</span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-teal px-3 py-1.5 text-white"><Check className="h-3.5 w-3.5" strokeWidth={3} />Won</span>
        <span className="rounded-lg border border-[#c9d4e2] px-3 py-1.5 text-slate-600">Lost</span>
      </div>
      {withReview ? (
        <div className="mt-3 border-t border-[#e6ecf3] pt-3">
          <span className="flex gap-0.5">{Array.from({ length: 5 }, (_, index) => <Star key={index} className="h-4 w-4 fill-brand-orange text-brand-orange" />)}</span>
          <p className="mt-1.5 leading-5 text-slate-600">On time and careful with everything.</p>
        </div>
      ) : null}
    </div>
  );
}
