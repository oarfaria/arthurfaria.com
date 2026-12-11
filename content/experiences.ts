import type { Experience } from "./types";

export const experiences: Experience[] = [
  {
    reelId: "experience-fit",
    slug: "fit-energia",
    label: "FIT Energia",
    role: "Product Engineer",
    company: "FIT Energia (Santander Group)",
    period: "Mar 2025 – Present",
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
  },
];
