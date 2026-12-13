import { at } from "./hooks";

// The layout every animated slide shares: a small label and a title at the
// top, the animation in the middle, one sentence at the bottom. Padding keeps
// clear of the carousel's arrows.
export function Frame({
  background,
  color,
  eyebrow,
  title,
  caption,
  children,
}: {
  background: string;
  color: string;
  eyebrow: string;
  title: React.ReactNode;
  caption: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="absolute inset-0 flex flex-col px-[max(7cqmin,3.5rem)] pb-[7cqmin] pt-[8cqmin]" style={{ background, color }}>
      <p className="sc-rise text-[2.8cqmin] font-bold uppercase tracking-[0.25em] opacity-60">{eyebrow}</p>
      <h3 className="sc-rise mt-[1.5cqmin] text-[6.4cqmin] font-black leading-[1.05] tracking-tight" style={at(0.1)}>
        {title}
      </h3>
      <div className="relative flex min-h-0 flex-1 items-center justify-center py-[4cqmin]">{children}</div>
      <p className="sc-rise text-[3.4cqmin] leading-snug opacity-75" style={at(0.3)}>
        {caption}
      </p>
    </div>
  );
}
