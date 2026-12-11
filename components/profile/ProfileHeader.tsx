import Image from "next/image";
import Link from "next/link";
import { getHighlightSlugs } from "@/content";
import { profile } from "@/content/profile";
import { OpenMessagesButton } from "../messages/MessagesContext";
import { CopyLinkButton, ProfileLinks } from "./ProfileActions";
import { ContactIcon, EducationIcon, ExperienceIcon, ProjectsIcon, VerifiedBadge } from "./ProfileIcons";

const IG_GRADIENT = "linear-gradient(45deg, #f9ce34, #ee2a7b, #6228d7)";

const slugs = getHighlightSlugs();
const HIGHLIGHTS = [
  { href: `/r/${slugs.experience}`, label: "Experience", Icon: ExperienceIcon },
  { href: `/p/${slugs.projects}`, label: "Projects", Icon: ProjectsIcon },
  { href: `/r/${slugs.education}`, label: "Education", Icon: EducationIcon },
];

function HighlightRing({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-white/20 p-[3px]">
      <span className="flex h-[58px] w-[58px] items-center justify-center rounded-full bg-[#121212] text-white transition group-hover:bg-[#1c1c1e] md:h-[77px] md:w-[77px]">
        {children}
      </span>
    </span>
  );
}

function Stats({ projectCount, className = "" }: { projectCount: number; className?: string }) {
  const stats = [
    { value: String(projectCount), label: "projects" },
    { value: profile.yearsOfExperience, label: "yrs exp" },
    { value: profile.degree, label: "degree" },
  ];
  return (
    <ul className={className}>
      {stats.map(({ value, label }) => (
        <li key={label} className="flex flex-col items-center md:flex-row md:gap-1.5">
          <span className="font-semibold text-white">{value}</span>
          <span className="text-white/60 md:text-white">{label}</span>
        </li>
      ))}
    </ul>
  );
}

export function ProfileHeader({ projectCount }: { projectCount: number }) {
  const secondary = profile.resumeUrl
    ? { label: "Resume", href: profile.resumeUrl }
    : { label: "LinkedIn", href: profile.linkedinUrl };

  return (
    <header className="flex flex-col gap-6 md:gap-10">
      <div className="flex items-center gap-6 md:gap-16 md:px-12">
        <div className="shrink-0 rounded-full p-[3px]" style={{ background: IG_GRADIENT }}>
          <div className="rounded-full bg-[#0C1014] p-[3px]">
            <Image
              src="/Profile.jpg"
              alt={profile.name}
              width={150}
              height={150}
              priority
              className="h-[77px] w-[77px] rounded-full object-cover md:h-[150px] md:w-[150px]"
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3 md:gap-5">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-xl font-normal text-white">{profile.username}</h1>
            <VerifiedBadge />
          </div>
          <Stats projectCount={projectCount} className="flex justify-between text-sm md:justify-start md:gap-10 md:text-base" />
          <div className="hidden flex-col gap-1 text-sm md:flex">
            <p className="font-semibold text-white">{profile.name}</p>
            <p className="text-white/60">{profile.headline}</p>
            {profile.bio.map((line) => (
              <p key={line} className="text-white">{line}</p>
            ))}
            <ProfileLinks links={profile.links} />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1 text-sm md:hidden">
        <p className="font-semibold text-white">{profile.name}</p>
        <p className="text-white/60">{profile.headline}</p>
        {profile.bio.map((line) => (
          <p key={line} className="text-white">{line}</p>
        ))}
        <ProfileLinks links={profile.links} />
      </div>

      <div className="grid grid-cols-[1fr_1fr_44px] gap-2 md:px-12">
        <OpenMessagesButton className="flex h-11 items-center justify-center rounded-lg bg-[#0095f6] text-sm font-semibold text-white transition hover:bg-[#1877f2] md:h-9">
          Message
        </OpenMessagesButton>
        <a
          href={secondary.href}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 items-center justify-center rounded-lg bg-[#262629] text-sm font-semibold text-white transition hover:bg-[#363639] md:h-9"
        >
          {secondary.label}
        </a>
        <CopyLinkButton className="h-11 md:h-9" />
      </div>

      <nav aria-label="Highlights" className="flex gap-4 overflow-x-auto pb-1 md:gap-12 md:px-12">
        {HIGHLIGHTS.map(({ href, label, Icon }) => (
          <Link key={href} href={href} className="group flex shrink-0 flex-col items-center gap-2">
            <HighlightRing>
              <Icon />
            </HighlightRing>
            <span className="text-xs font-semibold text-white">{label}</span>
          </Link>
        ))}
        {/* Contact opens the DM panel rather than a page. */}
        <OpenMessagesButton className="group flex shrink-0 flex-col items-center gap-2">
          <HighlightRing>
            <ContactIcon />
          </HighlightRing>
          <span className="text-xs font-semibold text-white">Contact</span>
        </OpenMessagesButton>
      </nav>
    </header>
  );
}
