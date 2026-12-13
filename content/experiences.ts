import type { Experience } from "./types";

// Logos live next to the projects' media, in public/projects/<slug>/. The
// slides are animated scenes, in components/post/scenes.
const media = (slug: string, file: string) => `/projects/${slug}/${file}`;

export const experiences: Experience[] = [
  {
    reelId: "experience-fit",
    slug: "fit-energia",
    label: "FIT Energia",
    role: "Product Engineer",
    company: "FIT Energia (Santander Group)",
    period: "Mar 2025 – Aug 2026",
    highlights: [
      "Promoted 2x in a single year",
      "Patched a critical IDOR vulnerability, preventing unauthorized modification of user financial data",
      "Increased user acquisition by 30% via a backend reward-referral system",
      "Reduced RAM usage by 70% using rate-limiting and concurrency in background jobs",
      "Built a Hotwire and Stimulus interface for visually mapping invoice fields, enabling OCR-based extraction of structured billing data",
      "Refactored legacy code into Ruby POROs, improving testability and long-term maintainability",
      "Led technical talks on OOD, Sidekiq Enterprise, and Clean Code",
    ],
    stack: ["Ruby on Rails", "Hotwire", "Erb", "Sidekiq"],
    website: "https://fitenergia.com.br",
    // FIT's site: white, navy type, and the yellow-to-navy gradient of its leaf.
    theme: { background: "#ffffff", foreground: "#03487C" },
    cover: {
      layout: "logo",
      logo: { src: media("fit-energia", "logo.svg"), alt: "FIT Economia de Energia, a Santander company" },
      tagline: "Product Engineer · Mar 2025 – Aug 2026",
    },
    coverScene: "fit-cover",
    slides: [
      { kind: "scene", scene: "fit-promoted" },
      { kind: "scene", scene: "fit-referrals" },
      { kind: "scene", scene: "fit-memory" },
      { kind: "scene", scene: "fit-idor" },
      { kind: "scene", scene: "fit-invoices" },
      { kind: "scene", scene: "fit-also" },
    ],
  },
  {
    reelId: "experience-freelance",
    slug: "freelancing",
    label: "Freelancing",
    role: "Fullstack Software Engineer",
    company: "Freelancing",
    period: "Jul 2024 – Mar 2025",
    highlights: [
      "Increased CTR by 60% on a solar energy landing page",
      "Built a real estate management platform with Next.js for centralized cataloging and automated price updates",
      "Implemented automated property sync via third-party APIs, reducing manual overhead",
    ],
    stack: ["MongoDB", "Next.js", "JavaScript", "TypeScript"],
    // No company of its own: the site's colours. The two clients, solar
    // energy and real estate, are the icon: a house with a solar panel.
    theme: { background: "#0C1014", foreground: "#ffffff" },
    cover: {
      layout: "logo",
      logo: { src: media("freelancing", "logo.svg"), alt: "A house with a solar panel" },
      title: "Freelancing",
      tagline: "Fullstack Software Engineer · Jul 2024 – Mar 2025",
    },
    coverScene: "freelance-cover",
    slides: [
      { kind: "scene", scene: "freelance-landing" },
      { kind: "scene", scene: "freelance-real-estate" },
    ],
  },
  {
    reelId: "experience-pingback",
    slug: "pingback",
    label: "Pingback",
    role: "Software Engineer",
    company: "Pingback",
    period: "Oct 2023 – Jul 2024",
    highlights: [
      "Built an analytics engine that transformed raw newsletter metrics into actionable insights, reducing manual reporting time for creators",
      "Developed a lead-generation page with gated content delivery to drive newsletter subscription growth",
    ],
    stack: ["Node.js", "AWS"],
    // Pingback's identity was black and white.
    theme: { background: "#0a0a0a", foreground: "#ffffff" },
    cover: {
      layout: "logo",
      logo: { src: media("pingback", "logo.svg"), alt: "Pingback" },
      tagline: "Software Engineer · Oct 2023 – Jul 2024",
    },
    coverScene: "pingback-cover",
    slides: [
      { kind: "scene", scene: "pingback-analytics" },
      { kind: "scene", scene: "pingback-leads" },
    ],
  },
];
