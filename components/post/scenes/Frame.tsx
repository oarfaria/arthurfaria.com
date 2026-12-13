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

// A cover: the 3D stage with the words right under it, centred together so
// the gap between them stays the same however long the tagline is.
export function CoverLayout({
  stage,
  background,
  color,
  backdrop,
  underStage,
  children,
}: {
  stage: React.Ref<HTMLDivElement>;
  background: string;
  color: string;
  // Drawn behind everything (a grid, a texture).
  backdrop?: React.ReactNode;
  // Drawn under the 3D object, inside its area (a contact shadow).
  underStage?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center pb-[4cqmin]" style={{ background, color }}>
      {backdrop}
      <div className="relative h-[56%] w-full shrink-0">
        {underStage}
        <div ref={stage} className="absolute inset-0" />
      </div>
      <div className="relative flex flex-col items-center gap-[2cqmin] px-[9cqmin] text-center">{children}</div>
    </div>
  );
}
