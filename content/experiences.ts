import type { Experience } from "./types";

// Logos live next to the projects' media, in public/projects/<slug>/.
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
    theme: { background: "#ffffff", foreground: "#03487C", accent: "linear-gradient(160deg, #FFDE0C, #62B67A 50%, #09467F)" },
    cover: {
      layout: "logo",
      logo: { src: media("fit-energia", "logo.svg"), alt: "FIT Economia de Energia, a Santander company" },
      tagline: "Product Engineer · Mar 2025 – Aug 2026",
    },
    slides: [
      { kind: "stat", value: "2x", label: "Promoted twice in one year", detail: "Product Engineer at FIT, the energy-savings company of the Santander Group." },
      { kind: "stat", value: "+30%", label: "New users, from referrals", detail: "A reward-referral system, built on the backend." },
      { kind: "stat", value: "−70%", label: "RAM in background jobs", detail: "Rate limiting and concurrency in the Sidekiq jobs." },
      { kind: "stat", value: "IDOR", label: "A critical hole, closed", detail: "Users could change other users' financial data. I patched it." },
      {
        kind: "flow",
        title: "Reading invoices",
        steps: ["Map where each field sits on the invoice, on screen (Hotwire and Stimulus)", "OCR reads those fields", "Structured billing data, nobody typing it"],
      },
      {
        kind: "list",
        title: "Also",
        items: [
          "Legacy code refactored into plain Ruby objects, easier to test",
          "Talks on object-oriented design, Sidekiq Enterprise and Clean Code",
          "Ruby on Rails, Hotwire, ERB and Sidekiq",
        ],
      },
      { kind: "link", label: "fitenergia.com.br", href: "https://fitenergia.com.br" },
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
    // No company of its own: my own mark and the ring of my avatar.
    theme: { background: "#0C1014", foreground: "#ffffff", accent: "linear-gradient(45deg, #f9ce34, #ee2a7b, #6228d7)" },
    cover: {
      layout: "logo",
      logo: { src: media("freelancing", "logo.svg"), alt: "Arthur Faria" },
      title: "Freelancing",
      tagline: "Fullstack Software Engineer · Jul 2024 – Mar 2025",
    },
    slides: [
      { kind: "stat", value: "+60%", label: "Click-through on a landing page", detail: "For a solar energy company." },
      {
        kind: "flow",
        title: "A real estate platform",
        steps: ["Every property in one catalog, built with Next.js", "Third-party APIs sync the listings on their own", "Prices update automatically"],
      },
      { kind: "list", title: "Stack", items: ["Next.js", "TypeScript and JavaScript", "MongoDB"] },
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
    slides: [
      {
        kind: "flow",
        title: "Analytics for newsletters",
        steps: ["Raw newsletter metrics", "An analytics engine, in Node.js on AWS", "Insights creators can act on, without building reports by hand"],
      },
      {
        kind: "flow",
        title: "Growing the list",
        steps: ["A lead-generation page", "Content unlocked by subscribing", "More newsletter subscribers"],
      },
      { kind: "list", title: "Stack", items: ["Node.js", "AWS"] },
    ],
  },
];
