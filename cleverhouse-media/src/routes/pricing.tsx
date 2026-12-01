import { createFileRoute } from "@tanstack/react-router";
import { Check, Sparkles } from "lucide-react";
import { seo } from "../lib/seo";
import { PageHero } from "../components/sections/PageHero";
import { CtaBand, Faq, JsonLd, faqJsonLd } from "../components/sections/Blocks";
import { Reveal } from "../components/motion/Motion";
import Link from "../components/site/Link";
import clsx from "../lib/clsx";
import { site } from "../content/site";

const metadata = {
  title: "Pricing — Eco Plans",
  description:
    "Simple monthly plans from CleverHouse Media: Eco Foundation, Eco Pro, and Eco Max. No setup fee, and every plan includes a free website.",
  alternates: { canonical: "/pricing" },
};

type Plan = {
  id: string;
  name: string;
  tagline: string;
  price: number;
  /** Regular price when a limited-time offer is running. */
  regular?: number;
  featured?: boolean;
};

const plans: Plan[] = [
  {
    id: "eco-foundation",
    name: "Eco Foundation",
    tagline: "The essentials to get your business established online.",
    price: 95,
    regular: 129,
  },
  {
    id: "eco-pro",
    name: "Eco Pro",
    tagline: "More reach and more momentum for a growing business.",
    price: 249,
    featured: true,
  },
  {
    id: "eco-max",
    name: "Eco Max",
    tagline: "Our most complete plan for businesses ready to scale.",
    price: 369,
  },
];

const included = ["No setup fee", "Free website"];

const faqs = [
  {
    q: "Is there a setup fee?",
    a: "No. There is no setup fee on any Eco plan.",
  },
  {
    q: "Is the website really free?",
    a: "Yes. Every Eco plan includes a free website.",
  },
  {
    q: "How long is the Eco Foundation price available?",
    a: "The $95 per month Eco Foundation price is a limited-time offer (regularly $129 per month). Contact us to lock it in while it lasts.",
  },
  {
    q: "Which plan is right for me?",
    a: "Tell us about your business and goals, and we will recommend the plan that fits. There is no pressure and no obligation.",
  },
];

function PriceCard({ plan, index }: { plan: Plan; index: number }) {
  const offer = plan.regular !== undefined;
  return (
    <Reveal
      kind="up"
      delay={0.1 * index}
      className={clsx(
        "relative flex h-full flex-col rounded-[32px] p-px",
        plan.featured
          ? "bg-linear-to-b from-copper-200 via-copper-500/60 to-copper-700/30"
          : "bg-linear-to-b from-bone/20 to-bone/5",
      )}
    >
      <div
        className={clsx(
          "relative flex h-full flex-col overflow-hidden rounded-[31px] p-8 md:p-10",
          plan.featured ? "bg-ink-800" : "bg-ink-850",
        )}
      >
        {plan.featured && (
          <div
            className="pointer-events-none absolute -top-24 left-1/2 h-48 w-64 -translate-x-1/2 rounded-full bg-copper-400/25 blur-3xl"
            aria-hidden="true"
          />
        )}
        <div className="relative flex items-center justify-between gap-4">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-copper-300">
            0{index + 1}
          </p>
          {offer && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-verdigris-400/15 px-3 py-1.5 text-xs font-medium text-verdigris-300 ring-1 ring-verdigris-400/40">
              <Sparkles size={13} aria-hidden="true" /> Limited-time price
            </span>
          )}
        </div>
        <h2 className="relative mt-6 font-display text-large font-medium">{plan.name}</h2>
        <p className="relative mt-3 min-h-[3em] text-bone/65">{plan.tagline}</p>

        <div className="relative mt-8 flex items-end gap-3">
          {offer && (
            <span className="mb-2 font-display text-2xl text-bone/40 line-through decoration-copper-400/80 decoration-2">
              <span className="sr-only">Regularly </span>${plan.regular}
            </span>
          )}
          <span className="font-display text-[clamp(3.2rem,5vw,4.4rem)] font-medium leading-none tracking-[-0.04em]">
            <span className="sr-only">{offer ? "Now " : ""}</span>${plan.price}
          </span>
          <span className="mb-2 text-bone/55">/month</span>
        </div>
        {offer && (
          <p className="relative mt-3 text-sm text-verdigris-300">
            Limited time: ${plan.price}/mo, regularly ${plan.regular}/mo
          </p>
        )}

        <ul className="relative mt-8 space-y-3 border-t border-bone/10 pt-8">
          {included.map((item) => (
            <li key={item} className="flex items-center gap-3 text-bone/90">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-copper-300/15 ring-1 ring-copper-300/40">
                <Check size={14} className="text-copper-200" aria-hidden="true" />
              </span>
              {item}
            </li>
          ))}
        </ul>

        <div className="relative mt-auto pt-10">
          <Link
            href="/contact"
            className={clsx("btn w-full", plan.featured ? "btn-copper" : "btn-ghost")}
            aria-label={`Get started with ${plan.name}`}
          >
            <span className="relative">Get Started</span>
          </Link>
        </div>
      </div>
    </Reveal>
  );
}

function PricingPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "OfferCatalog",
          name: "CleverHouse Media Eco Plans",
          url: `${site.url}/pricing`,
          itemListElement: plans.map((p) => ({
            "@type": "Offer",
            name: p.name,
            price: p.price,
            priceCurrency: "USD",
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: p.price,
              priceCurrency: "USD",
              unitText: "MONTH",
            },
          })),
        }}
      />
      <PageHero
        variant="type"
        eyebrow="Pricing"
        title={
          <>
            Simple monthly plans.{" "}
            <span className="serif-accent text-copper-300">No setup fee.</span>
          </>
        }
        intro="Every Eco plan comes with a free website and no setup fee, so you can start growing without a big upfront cost."
      />

      <section className="relative bg-ink pb-24 md:pb-32">
        <div className="absolute inset-0 grid-lines opacity-40" aria-hidden="true" />
        <div className="shell relative">
          <div className="grid gap-6 lg:grid-cols-3 lg:items-stretch">
            {plans.map((p, i) => (
              <PriceCard key={p.id} plan={p} index={i} />
            ))}
          </div>
          <p className="mt-10 text-center text-sm text-bone/50">
            All prices in USD per month. The Eco Foundation price of $95/month is a limited-time
            offer; the regular price is $129/month. Not sure which plan fits?{" "}
            <Link href="/contact" className="text-copper-200 link-line">
              Let’s talk
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="surface-paper relative py-24 md:py-32">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="label label-dot text-copper-700">Questions</p>
            <h2 className="mt-6 font-display text-big font-medium text-ink">
              Pricing, <span className="serif-accent text-copper-600">answered.</span>
            </h2>
          </div>
          <div className="lg:col-span-8">
            <Faq items={faqs} light />
          </div>
        </div>
      </section>

      <CtaBand
        title={
          <>
            Ready to pick a plan? <span className="serif-accent text-copper-300">Let’s talk.</span>
          </>
        }
        body="Tell us about your business and we’ll help you choose the plan that fits."
        primary={{ label: "Let’s Talk", href: "/contact" }}
        secondary={{ label: "Free website evaluation", href: "/website-evaluation" }}
      />
    </>
  );
}

export const Route = createFileRoute("/pricing")({
  head: () => seo(metadata, "/pricing"),
  component: PricingPage,
});
