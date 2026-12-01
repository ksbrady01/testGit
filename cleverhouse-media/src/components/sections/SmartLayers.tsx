import { useRef, useState } from "react";
import { Bot, Search, Target, type LucideIcon } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "../../lib/gsap";
import { SplitHeading } from "../motion/Motion";
import clsx from "../../lib/clsx";

type Layer = {
  n: string;
  label: string;
  title: string;
  body: string;
  points: string[];
  icon: LucideIcon;
  tone: "copper" | "verdigris" | "bone";
};

const layers: Layer[] = [
  {
    n: "01",
    label: "AI Powered",
    title: "Intelligence built in, not bolted on.",
    body: "Your website works while you sleep. AI answers questions, qualifies interest, and keeps every conversation moving, so no visitor leaves without a next step.",
    points: [
      "AI chat assistant trained on your business",
      "Smart forms that qualify and route inquiries",
      "Automated follow-up and booking flows",
    ],
    icon: Bot,
    tone: "verdigris",
  },
  {
    n: "02",
    label: "SEO Driven",
    title: "Built to be found from day one.",
    body: "Search is designed into the structure, speed, and content of every page, not added after launch, so the right people can find you when they are looking.",
    points: [
      "Technical SEO and fast load times",
      "Clean structure, metadata, and schema",
      "Content mapped to what customers actually search",
    ],
    icon: Search,
    tone: "copper",
  },
  {
    n: "03",
    label: "Lead Generation",
    title: "Every page designed to convert.",
    body: "Clear paths, persuasive calls to action, and lead capture connected to your CRM turn attention into real conversations with real customers.",
    points: [
      "A clear call to action on every page",
      "Lead capture connected to your CRM",
      "Analytics that show what is working",
    ],
    icon: Target,
    tone: "bone",
  },
];

const toneRing: Record<Layer["tone"], string> = {
  copper: "from-copper-300/45 via-copper-500/20 to-transparent",
  verdigris: "from-verdigris-300/45 via-verdigris-500/20 to-transparent",
  bone: "from-bone/40 via-bone/10 to-transparent",
};
const toneText: Record<Layer["tone"], string> = {
  copper: "text-copper-300",
  verdigris: "text-verdigris-300",
  bone: "text-bone",
};

/**
 * "We build smart websites": the three layers of a CleverHouse website, shown as an
 * isometric stack that lifts the layer you're reading about.
 */
export function SmartLayers() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-layer-card]");
      const triggers = cards.map((card, i) =>
        ScrollTrigger.create({
          trigger: card,
          start: "top 60%",
          end: "bottom 60%",
          onToggle: (self) => {
            if (self.isActive) setActive(i);
          },
        }),
      );
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-plate]", {
          y: 60,
          autoAlpha: 0,
          stagger: 0.15,
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 70%", once: true },
        });
      });
      return () => {
        triggers.forEach((t) => t.kill());
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative overflow-clip bg-ink py-24 md:py-36"
      aria-labelledby="smart-layers-title"
    >
      <div className="absolute inset-0 grid-lines opacity-40" aria-hidden="true" />
      <div
        className="pointer-events-none absolute left-1/4 top-1/3 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-copper-500/10 blur-[120px]"
        aria-hidden="true"
      />
      <div className="shell relative">
        <p className="label label-dot text-copper-300">Smart web design</p>
        <SplitHeading
          as="h2"
          id="smart-layers-title"
          className="mt-6 max-w-[16ch] font-display text-huge font-medium"
        >
          We build <span className="serif-accent text-copper-300">smart</span> websites.
        </SplitHeading>
        <p className="mt-6 max-w-[56ch] text-lead text-bone/70">
          A smart website is more than a beautiful design. Every site we build is made of three
          layers working together, so it does not just look good. It gets found, starts
          conversations, and grows your business.
        </p>

        <div className="mt-16 grid gap-14 lg:mt-24 lg:grid-cols-12 lg:gap-10">
          {/* Isometric layer stack */}
          <div className="lg:col-span-6">
            <div
              className="relative mx-auto aspect-square w-full max-w-[520px] lg:sticky lg:top-28"
              aria-hidden="true"
            >
              <div className="absolute inset-0 [perspective:1600px]">
                {layers.map((l, i) => {
                  const Icon = l.icon;
                  const isOn = i === active;
                  // Layer 01 sits on top; the stack lifts and separates the active layer.
                  const z = (layers.length - 1 - i) * 1;
                  return (
                    <div
                      key={l.n}
                      data-plate
                      className="absolute inset-x-[8%] top-1/2 h-[46%] transition-transform duration-[900ms] ease-out-expo"
                      style={{
                        transform: `translateY(calc(-50% + ${(i - 1) * 26}%)) rotateX(58deg) rotateZ(-38deg) translateZ(${
                          isOn ? 70 : 0
                        }px)`,
                        zIndex: 10 + z,
                      }}
                    >
                      <div
                        className={clsx(
                          "relative h-full w-full rounded-[34px] p-px transition-all duration-700",
                          "bg-linear-to-br",
                          toneRing[l.tone],
                          isOn ? "opacity-100" : "opacity-70",
                        )}
                      >
                        <div
                          className={clsx(
                            "relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[33px] p-7 transition-colors duration-700",
                            isOn ? "bg-ink-800/95" : "bg-ink-850/90",
                          )}
                          style={{
                            boxShadow: isOn
                              ? "0 60px 80px -40px rgba(0,0,0,0.9), inset 0 1px 0 rgba(244,237,228,0.08)"
                              : "0 30px 50px -30px rgba(0,0,0,0.8)",
                          }}
                        >
                          <div className="absolute inset-0 grid-lines opacity-30" />
                          <div className="relative flex items-center justify-between">
                            <span
                              className={clsx(
                                "font-mono text-sm tracking-[0.2em]",
                                toneText[l.tone],
                              )}
                            >
                              {l.n}
                            </span>
                            <span
                              className={clsx(
                                "grid h-12 w-12 place-items-center rounded-2xl ring-1 ring-bone/10 transition-colors duration-700",
                                isOn ? "bg-bone/10" : "bg-bone/5",
                              )}
                            >
                              <Icon size={22} className={toneText[l.tone]} />
                            </span>
                          </div>
                          <p
                            className={clsx(
                              "relative font-display text-[clamp(1.6rem,3vw,2.4rem)] font-medium tracking-tight transition-colors duration-700",
                              isOn ? "text-bone" : "text-bone/60",
                            )}
                          >
                            {l.label}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {/* Ground glow */}
              <div className="absolute inset-x-[18%] bottom-[6%] h-10 rounded-[50%] bg-copper-500/25 blur-3xl" />
            </div>
          </div>

          {/* Layer details */}
          <ol className="space-y-6 lg:col-span-6 lg:space-y-[18vh] lg:py-[8vh]">
            {layers.map((l, i) => {
              const Icon = l.icon;
              const isOn = i === active;
              return (
                <li
                  key={l.n}
                  data-layer-card
                  className={clsx(
                    "rounded-[28px] p-7 ring-1 transition-all duration-700 md:p-9",
                    isOn ? "bg-ink-850 ring-copper-300/30" : "bg-ink-850/50 ring-bone/10",
                  )}
                >
                  <div className="flex items-center gap-4">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-bone/5 ring-1 ring-bone/10">
                      <Icon size={20} className={toneText[l.tone]} aria-hidden="true" />
                    </span>
                    <p className={clsx("label", toneText[l.tone])}>
                      Layer {l.n} · {l.label}
                    </p>
                  </div>
                  <h3 className="mt-6 font-display text-large font-medium">{l.title}</h3>
                  <p className="mt-4 text-bone/70">{l.body}</p>
                  <ul className="mt-6 space-y-3">
                    {l.points.map((p) => (
                      <li key={p} className="flex items-start gap-3 text-bone/85">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-copper-400" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
