import type { Project, ProjectsPage } from "./types";

export const projects: Project[] = [
  {
    slug: "arthurfaria-com",
    name: "arthurfaria.com",
    description: "Personal portfolio built as a brainrot experience.",
    language: "TypeScript",
    github: "https://github.com/oarfaria/arthurfaria.com",
  },
  {
    slug: "lazycanvas",
    name: "lazycanvas",
    description: "Simple terminal UI for Canvas LMS.",
    language: "Go",
    github: "https://github.com/oarfaria/lazycanvas",
  },
  {
    slug: "rently",
    name: "rently",
    description: "Web system for managing car rentals.",
    language: "HTML",
    github: "https://github.com/oarfaria/rently",
  },
  {
    slug: "ipfas",
    name: "ipfas",
    description: "IP Finder as well as Server Names.",
    language: "Go",
    github: "https://github.com/oarfaria/ipfas",
  },
  {
    slug: "linkai",
    name: "linkai",
    description: "Linktree clone built with Rails 8.",
    language: "Ruby",
    github: "https://github.com/oarfaria/linkai",
  },
  {
    slug: "photon-energia",
    name: "photon-energia",
    description: "Institutional site for Photon Energia, a solar energy company.",
    language: "TypeScript",
    github: "https://github.com/oarfaria/photon-energia",
  },
  {
    slug: "ruby-oop",
    name: "ruby-oop",
    description: "Educational material on OOP in Ruby — classes, modules, namespaces, and mixins.",
    language: "Ruby",
    github: "https://github.com/oarfaria/ruby-oop",
  },
  {
    slug: "smoni",
    name: "smoni",
    description: "Scope monitor for bug bounty programs. Stay aware of any updates on the scopes you hunt.",
    language: "Python",
    github: "https://github.com/oarfaria/smoni",
  },
];

// Projects Pagination (see CONTEXT.md): a handful of projects per reel so
// each fits without internal scrolling.
export const projectPages: ProjectsPage[] = [
  {
    reelId: "projects",
    slug: "projects",
    title: "Projects",
    projectSlugs: ["arthurfaria-com", "lazycanvas", "rently"],
  },
  {
    reelId: "projects-2",
    slug: "more-projects",
    title: "More Projects",
    projectSlugs: ["ipfas", "linkai", "photon-energia"],
  },
  {
    reelId: "projects-3",
    slug: "more-projects-again",
    title: "More Projects again",
    projectSlugs: ["ruby-oop", "smoni"],
  },
];
