import Link from "../site/Link";
import Image from "../site/Img";
import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { gsap, useGSAP } from "../../lib/gsap";
import { Logo, LogoMark } from "../brand/Logo";
import {
  companyMenu,
  primaryNav,
  resourcesMenu,
  serviceNav,
  site,
  type NavItem,
  type PrimaryNavItem,
} from "../../content/site";
import { img } from "../../content/images";
import clsx from "../../lib/clsx";
import type Lenis from "lenis";

const lenis = () =>
  typeof window !== "undefined" ? (window as unknown as { __lenis?: Lenis }).__lenis : undefined;

type MenuId = NonNullable<PrimaryNavItem["menu"]>;

const dropdownItems: Record<Exclude<MenuId, "services">, NavItem[]> = {
  resources: resourcesMenu,
  company: companyMenu,
};

export function Nav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<MenuId | null>(null);
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuTimer = useRef<number>(0);

  // The header stays pinned at all times; scrolling only deepens its backdrop and shadow.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMenu(null);
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onNav = () => {
      setMenu(null);
      setOpen(false);
    };
    document.addEventListener("chm:navigate", onNav);
    return () => document.removeEventListener("chm:navigate", onNav);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(null);
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close a desktop dropdown when clicking anywhere outside the header.
  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (header.current && !header.current.contains(e.target as Node)) setMenu(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menu]);

  useEffect(() => {
    if (open) {
      lenis()?.stop();
      document.body.style.overflow = "hidden";
    } else {
      if (document.documentElement.dataset["intro"] !== "play") lenis()?.start();
      document.body.style.overflow = "";
    }
  }, [open]);

  // Entrance after intro. The failsafe guarantees the nav can never stay hidden,
  // even if the intro is interrupted before it signals that it finished.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = header.current!.querySelectorAll("[data-nav-item]");
        let played = false;
        const play = () => {
          if (played) return;
          played = true;
          gsap.fromTo(
            items,
            { y: -30, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, stagger: 0.06, duration: 1, ease: "expo.out", delay: 0.1 },
          );
        };
        if (document.documentElement.dataset["intro"] === "play") {
          gsap.set(items, { autoAlpha: 0 });
          document.addEventListener("chm:intro-done", play, { once: true });
          const failsafe = window.setTimeout(play, 12000);
          return () => {
            document.removeEventListener("chm:intro-done", play);
            window.clearTimeout(failsafe);
          };
        }
        return undefined;
      });
      return () => mm.revert();
    },
    { scope: header },
  );

  // If the visitor leaves the homepage mid-intro, show the nav right away.
  useEffect(() => {
    if (pathname !== "/" && document.documentElement.dataset["intro"] !== "play") {
      const items = header.current?.querySelectorAll("[data-nav-item]");
      if (items) gsap.set(items, { autoAlpha: 1, y: 0 });
    }
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
  const menuActive = (id: MenuId) => {
    if (id === "services")
      return serviceNav.some((s) => isActive(s.href)) || isActive("/what-we-do");
    return dropdownItems[id].some((s) => isActive(s.href));
  };

  // How the open menu was opened: a click on a menu that hovering just opened should
  // keep it open (not toggle it shut); a second click then closes it.
  const openedBy = useRef<"hover" | "click">("click");
  const openMenu = (id: MenuId) => {
    window.clearTimeout(menuTimer.current);
    if (menu !== id) openedBy.current = "hover";
    setMenu(id);
  };
  const closeMenu = () => {
    menuTimer.current = window.setTimeout(() => setMenu(null), 160);
  };
  const toggleMenu = (id: MenuId) => {
    window.clearTimeout(menuTimer.current);
    if (menu === id && openedBy.current === "hover") {
      openedBy.current = "click";
      return;
    }
    openedBy.current = "click";
    setMenu(menu === id ? null : id);
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-10001 focus:rounded-full focus:bg-copper-300 focus:px-5 focus:py-3 focus:text-ink"
      >
        Skip to content
      </a>
      <header ref={header} className="fixed inset-x-0 top-0 z-900">
        <div className="shell pt-3 md:pt-4">
          <nav
            aria-label="Primary"
            className={clsx(
              "relative flex h-[68px] items-center justify-between rounded-full pl-4 pr-2 transition-all duration-500 md:h-[76px] md:pl-6",
              // Always a dark, blurred backdrop so the cream logo and links stay legible
              // over light pages, light sections and busy photography alike.
              open
                ? "bg-ink"
                : clsx(
                    "ring-1 ring-bone/10 backdrop-blur-xl backdrop-saturate-150",
                    scrolled || menu
                      ? "bg-ink/90 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.6)]"
                      : "bg-ink/80",
                  ),
            )}
          >
            <Link
              href="/"
              data-nav-item
              aria-label="CleverHouse Media — home"
              className="relative z-10 block w-[190px] shrink-0 sm:w-[220px] xl:w-[244px]"
            >
              <Logo variant="light" priority />
            </Link>

            <ul className="hidden items-center gap-0.5 lg:flex">
              {primaryNav.map((item) =>
                item.menu ? (
                  <li
                    key={item.label}
                    data-nav-item
                    onMouseEnter={() => openMenu(item.menu!)}
                    onMouseLeave={closeMenu}
                    className="relative"
                  >
                    <button
                      type="button"
                      aria-expanded={menu === item.menu}
                      aria-controls={`menu-${item.menu}`}
                      onClick={() => toggleMenu(item.menu!)}
                      className={clsx(
                        "group flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[0.9rem] transition-colors xl:px-3.5",
                        menuActive(item.menu) ? "text-copper-300" : "text-bone/80 hover:text-bone",
                      )}
                    >
                      {item.label}
                      <Plus
                        size={14}
                        className={clsx(
                          "transition-transform duration-500",
                          menu === item.menu && "rotate-45",
                        )}
                        aria-hidden="true"
                      />
                    </button>
                    {item.menu !== "services" && (
                      <Dropdown
                        id={`menu-${item.menu}`}
                        items={dropdownItems[item.menu]}
                        open={menu === item.menu}
                        isActive={isActive}
                        alignRight={item.menu === "company"}
                      />
                    )}
                  </li>
                ) : (
                  <li
                    key={item.href}
                    data-nav-item
                    className={item.wideOnly ? "hidden xl:block" : undefined}
                  >
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={clsx(
                        "relative whitespace-nowrap rounded-full px-3 py-2 text-[0.9rem] transition-colors xl:px-3.5",
                        isActive(item.href) ? "text-copper-300" : "text-bone/80 hover:text-bone",
                      )}
                    >
                      {item.label}
                      {isActive(item.href) && (
                        <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-copper-400" />
                      )}
                    </Link>
                  </li>
                ),
              )}
            </ul>

            <div className="flex items-center gap-2" data-nav-item>
              <Link
                href="/contact"
                className="btn btn-copper hidden whitespace-nowrap px-5! py-3! text-[0.9rem]! sm:inline-flex"
              >
                <span className="relative">Let’s Talk</span>
              </Link>
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "Close menu" : "Open menu"}
                className="relative z-1001 grid h-12 w-12 place-items-center rounded-full bg-bone/10 ring-1 ring-bone/15 transition-colors hover:bg-bone/20 lg:hidden"
              >
                <span className="relative block h-3 w-5">
                  <span
                    className={clsx(
                      "absolute left-0 h-[1.5px] w-5 bg-bone transition-all duration-500 ease-out-expo",
                      open ? "top-1.5 rotate-45" : "top-0",
                    )}
                  />
                  <span
                    className={clsx(
                      "absolute left-0 h-[1.5px] bg-bone transition-all duration-500 ease-out-expo",
                      open ? "top-1.5 w-5 -rotate-45" : "top-3 w-3",
                    )}
                  />
                </span>
              </button>
            </div>

            {/* Services mega menu */}
            <div
              id="menu-services"
              onMouseEnter={() => openMenu("services")}
              onMouseLeave={closeMenu}
              className={clsx(
                "absolute inset-x-0 top-[calc(100%+10px)] hidden overflow-hidden rounded-[28px] bg-ink-850/95 ring-1 ring-bone/10 backdrop-blur-xl transition-all duration-500 ease-out-expo lg:block",
                menu === "services"
                  ? "visible translate-y-0 opacity-100"
                  : "invisible -translate-y-3 opacity-0",
              )}
            >
              <div className="grid grid-cols-12 gap-6 p-6">
                <div className="col-span-4 flex flex-col justify-between rounded-2xl bg-ink p-6 ring-1 ring-bone/5">
                  <div>
                    <p className="label text-copper-300">What we do</p>
                    <p className="mt-4 font-display text-3xl leading-[1.05] tracking-tight">
                      Creative thinking, <span className="serif-accent text-copper-300">built</span>{" "}
                      into every channel.
                    </p>
                  </div>
                  <Link
                    href="/what-we-do"
                    className="mt-8 inline-flex items-center gap-2 text-sm text-copper-200 link-line w-fit"
                    tabIndex={menu === "services" ? 0 : -1}
                  >
                    Explore all services <ArrowUpRight size={14} />
                  </Link>
                </div>
                <ul className="col-span-5 grid grid-cols-1 gap-1">
                  {serviceNav.map((s) => (
                    <li key={s.href}>
                      <Link
                        href={s.href}
                        tabIndex={menu === "services" ? 0 : -1}
                        className={clsx(
                          "group flex items-baseline justify-between gap-4 rounded-xl px-4 py-2.5 transition-colors hover:bg-bone/5",
                          isActive(s.href) && "bg-bone/5",
                        )}
                      >
                        <span className="font-display text-[1.05rem] tracking-tight group-hover:text-copper-200">
                          {s.label}
                        </span>
                        <span className="text-right text-xs text-bone/45">{s.description}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="col-span-3 flex flex-col gap-3">
                  <div className="relative min-h-[150px] flex-1 overflow-hidden rounded-2xl">
                    <Image
                      src={img.thinkerGlasses}
                      alt=""
                      fill
                      sizes="300px"
                      className="object-cover duotone"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/30 to-transparent" />
                    <div className="absolute bottom-0 p-4">
                      <p className="label text-copper-200">Free evaluations</p>
                    </div>
                  </div>
                  {resourcesMenu.slice(2, 4).map((r) => (
                    <Link
                      key={r.href}
                      href={r.href}
                      tabIndex={menu === "services" ? 0 : -1}
                      className="flex items-center justify-between rounded-xl bg-bone/5 px-4 py-3 text-sm hover:bg-bone/10"
                    >
                      {r.label} <ArrowUpRight size={14} className="text-copper-300" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </nav>
        </div>
      </header>

      <MobileMenu open={open} isActive={isActive} />
    </>
  );
}

/** Compact dropdown used by "Resources" and "We Are CHM". */
function Dropdown({
  id,
  items,
  open,
  isActive,
  alignRight,
}: {
  id: string;
  items: NavItem[];
  open: boolean;
  isActive: (h: string) => boolean;
  alignRight: boolean;
}) {
  return (
    <div
      id={id}
      className={clsx(
        "absolute top-full w-[320px] pt-4 transition-all duration-500 ease-out-expo",
        alignRight ? "right-0" : "left-1/2 -translate-x-1/2",
        open ? "visible opacity-100" : "invisible opacity-0",
      )}
    >
      <ul
        className={clsx(
          "rounded-[24px] bg-ink-850/95 p-2 ring-1 ring-bone/10 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] backdrop-blur-xl transition-transform duration-500 ease-out-expo",
          open ? "translate-y-0" : "-translate-y-2",
        )}
      >
        {items.map((it) => (
          <li key={it.href}>
            <Link
              href={it.href}
              tabIndex={open ? 0 : -1}
              aria-current={isActive(it.href) ? "page" : undefined}
              className={clsx(
                "group flex items-center justify-between gap-4 rounded-2xl px-4 py-3 transition-colors hover:bg-bone/6",
                isActive(it.href) && "bg-bone/6",
              )}
            >
              <span>
                <span className="block font-display text-[1.02rem] tracking-tight text-bone group-hover:text-copper-200">
                  {it.label}
                </span>
                {it.description && (
                  <span className="mt-0.5 block text-xs text-bone/50">{it.description}</span>
                )}
              </span>
              <ArrowUpRight
                size={15}
                className="shrink-0 text-copper-300 opacity-0 transition-all duration-300 group-hover:opacity-100"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MobileMenu({ open, isActive }: { open: boolean; isActive: (h: string) => boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const el = root.current!;
      tl.current = gsap
        .timeline({ paused: true })
        .set(el, { visibility: "visible" })
        .fromTo(
          el,
          { clipPath: "circle(0% at calc(100% - 44px) 44px)" },
          { clipPath: "circle(150% at calc(100% - 44px) 44px)", duration: 0.9, ease: "expo.inOut" },
        )
        .from(
          el.querySelectorAll("[data-m-link]"),
          { yPercent: 110, duration: 0.9, stagger: 0.05, ease: "expo.out" },
          "-=0.45",
        )
        .from(
          el.querySelectorAll("[data-m-fade]"),
          { autoAlpha: 0, y: 20, stagger: 0.05, duration: 0.6 },
          "-=0.6",
        )
        .from(
          el.querySelector("[data-m-mark]"),
          { autoAlpha: 0, rotate: -12, scale: 0.8, duration: 1.2 },
          "-=1",
        );
    },
    { scope: root },
  );

  useEffect(() => {
    if (!tl.current) return;
    if (open) {
      tl.current.timeScale(1).play();
      window.setTimeout(() => root.current?.querySelector<HTMLElement>("a")?.focus(), 400);
    } else tl.current.timeScale(1.6).reverse();
  }, [open]);

  const links = [
    { label: "Home", href: "/" },
    ...primaryNav
      .filter((l) => l.menu !== "resources" && l.menu !== "company")
      .map((l) => ({ label: l.label, href: l.href })),
  ];

  const groups: { title: string; items: NavItem[] }[] = [
    { title: "Resources", items: resourcesMenu },
    { title: "We Are CHM", items: companyMenu },
    { title: "Services", items: serviceNav },
  ];

  return (
    <div
      ref={root}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      aria-hidden={!open}
      inert={!open}
      className="invisible fixed inset-0 z-880 overflow-y-auto bg-ink lg:hidden"
    >
      <div className="absolute inset-0 grid-lines opacity-50" />
      <div
        data-m-mark
        className="pointer-events-none absolute -bottom-16 -right-20 w-[85vw] max-w-[520px] opacity-[0.08]"
      >
        <LogoMark />
      </div>
      <div className="shell relative flex min-h-full flex-col pb-10 pt-32">
        <ul className="space-y-1">
          {links.map((l, i) => (
            <li key={l.href} className="overflow-hidden">
              <Link
                data-m-link
                href={l.href}
                className={clsx(
                  "flex items-baseline gap-4 py-1 font-display text-[clamp(2.2rem,10vw,4.2rem)] font-medium leading-none tracking-[-0.04em]",
                  isActive(l.href) ? "text-copper-300" : "text-bone",
                )}
              >
                <span className="font-mono text-xs tracking-[0.2em] text-copper-400">0{i + 1}</span>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        {groups.map((g) => (
          <div key={g.title} data-m-fade className="mt-9">
            <p className="label text-bone/50">{g.title}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {g.items.map((s) => (
                <li key={s.href + s.label}>
                  <Link
                    href={s.href}
                    className={clsx(
                      "chip text-sm",
                      isActive(s.href) ? "text-copper-200" : "text-bone/85",
                    )}
                  >
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div data-m-fade className="mt-auto flex flex-col gap-4 pt-12">
          <Link href="/contact" className="btn btn-copper w-full">
            <span className="relative">Let’s Talk</span>
          </Link>
          <a href={`mailto:${site.email}`} className="text-center text-bone/70">
            {site.email}
          </a>
        </div>
      </div>
    </div>
  );
}
