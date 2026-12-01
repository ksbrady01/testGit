export const site = {
  name: "CleverHouse Media",
  legalName: "CleverHouse Media, LLC",
  shortName: "CHM",
  url: (import.meta.env.VITE_SITE_URL || "https://www.wearechmedia.com").replace(/\/$/, ""),
  email: "hello@chmedia.com",
  location: "Texas, United States",
  region: "TX",
  country: "US",
  headline: "We build digital experiences that drive growth.",
  description:
    "A Texas-based digital agency specializing in smart web design, comprehensive SEO, and data-driven marketing campaigns that connect you with your ideal audience.",
  philosophy: "We build digital stories that make a difference.",
  // Add real profile URLs here when ready. Empty entries are hidden automatically.
  social: [
    { label: "Instagram", href: "" },
    { label: "LinkedIn", href: "" },
    { label: "Facebook", href: "" },
    { label: "YouTube", href: "" },
  ] as { label: string; href: string }[],
};

export type NavItem = { label: string; href: string; description?: string };

/** Top-bar items. `menu` items open a dropdown instead of navigating. */
export type PrimaryNavItem = NavItem & {
  menu?: "services" | "resources" | "company";
  /** Hidden on narrower desktop widths (lg) to keep the bar on one line. */
  wideOnly?: boolean;
};

export const primaryNav: PrimaryNavItem[] = [
  { label: "Work", href: "/work" },
  { label: "What We Do", href: "/what-we-do", menu: "services" },
  { label: "SEO", href: "/seo", wideOnly: true },
  { label: "Digital Marketing", href: "/digital-marketing", wideOnly: true },
  { label: "Resources", href: "/insights", menu: "resources" },
  { label: "Pricing", href: "/pricing" },
  { label: "We Are CHM", href: "/about", menu: "company" },
];

/** "Resources" dropdown. */
export const resourcesMenu: NavItem[] = [
  {
    label: "Live Concepts",
    href: "/live-concepts",
    description: "Livestreams, launches & virtual events",
  },
  {
    label: "Beyond the Click",
    href: "/insights",
    description: "Our blog: field notes on digital growth",
  },
  {
    label: "Website Evaluation",
    href: "/website-evaluation",
    description: "A free, honest review of your site",
  },
  {
    label: "SEO Evaluation",
    href: "/seo-evaluation",
    description: "See how visible your business really is",
  },
];

/** "We Are CHM" dropdown. */
export const companyMenu: NavItem[] = [
  { label: "Our Story", href: "/about", description: "Who we are and how we think" },
  { label: "Contact", href: "/contact", description: "Start a conversation with us" },
  { label: "Support", href: "/support", description: "Help for current clients" },
];

export const serviceNav: NavItem[] = [
  {
    label: "Smart Web Design & Development",
    href: "/services/web-design-development",
    description: "AI-powered, SEO-driven, built for leads",
  },
  { label: "SEO & Search Visibility", href: "/seo", description: "Help the right people find you" },
  {
    label: "Digital Marketing",
    href: "/digital-marketing",
    description: "Campaigns that connect and convert",
  },
  {
    label: "Branding & Creative",
    href: "/services/branding-creative",
    description: "Identity, content, and storytelling",
  },
  {
    label: "Social Media Strategy",
    href: "/services/social-media",
    description: "Presence with a point of view",
  },
  {
    label: "Digital Ecosystems",
    href: "/services/digital-ecosystems",
    description: "Platforms that work as one",
  },
  {
    label: "AI & Automation",
    href: "/services/ai-automation",
    description: "Smarter workflows, faster follow-up",
  },
  {
    label: "Live Concepts",
    href: "/live-concepts",
    description: "Livestreams, launches, virtual events",
  },
];

export const resourceNav: NavItem[] = [
  { label: "Case Studies", href: "/case-studies" },
  { label: "Website Evaluation", href: "/website-evaluation" },
  { label: "SEO Evaluation", href: "/seo-evaluation" },
  { label: "Our Process", href: "/process" },
  { label: "Beyond the Click (Blog)", href: "/insights" },
  { label: "Live Concepts", href: "/live-concepts" },
];

export const companyNav: NavItem[] = [
  { label: "Our Story", href: "/about" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
  { label: "Our Process", href: "/process" },
  { label: "Hosting & Security", href: "/hosting-security" },
  { label: "Support", href: "/support" },
  { label: "Careers", href: "/careers" },
];

export const serviceInterestOptions = [
  "Smart web design & development",
  "SEO & search visibility",
  "Digital marketing",
  "Branding & creative",
  "Social media",
  "Digital ecosystems & automation",
  "Live concepts & virtual events",
  "Not sure yet",
] as const;

export const budgetOptions = [
  "Under $5k",
  "$5k – $15k",
  "$15k – $40k",
  "$40k+",
  "Monthly retainer",
  "Not sure yet",
] as const;

export const timelineOptions = [
  "As soon as possible",
  "1–3 months",
  "3–6 months",
  "Just exploring",
] as const;
