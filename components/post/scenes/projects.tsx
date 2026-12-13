"use client";

import { at, useStage, type StageBuild } from "./hooks";
import { buildCarTile, buildPriceTag, buildRingMark, buildTerminalScreen } from "./three/logoMarks";
import { buildAgencies, buildGlobe, buildRadar, buildSolarField } from "./three/worlds";
import type { SceneProps } from "./Scene";

// The projects' covers: a 3D object of the project's own on top, its name
// and what it does below, in the post's colours.
function Cover3D({ active, project, build, glow, background, color, name, mono = false }: SceneProps & {
  build: StageBuild;
  glow: string;
  background: string;
  color: string;
  // When the name on the cover isn't the post's (a logo spelled differently).
  name?: string;
  mono?: boolean;
}) {
  const stage = useStage(build, active);
  const tagline = "tagline" in project.cover ? project.cover.tagline : project.description;
  return (
    <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 50% 32%, ${glow}, ${background} 72%)`, color }}>
      <div ref={stage} className="absolute inset-x-0 top-[4%] h-[60%]" />
      <div className="absolute inset-x-0 bottom-[8cqmin] flex flex-col items-center gap-[2cqmin] px-[9cqmin] text-center">
        <h2 className={`sc-rise text-[9cqmin] font-black leading-none tracking-tight ${mono ? "font-mono" : ""}`} style={at(0.6)}>
          {name ?? project.name}
        </h2>
        <p className="sc-rise max-w-[76cqmin] text-[3.8cqmin] leading-snug opacity-80" style={at(0.75)}>
          {tagline}
        </p>
      </div>
    </div>
  );
}

export const ArthurfariaCover = (props: SceneProps) => (
  <Cover3D {...props} build={buildRingMark} glow="#251a3d" background="#0C1014" color="#ffffff" />
);

export const BriquesCover = (props: SceneProps) => (
  <Cover3D
    {...props}
    build={buildPriceTag}
    glow="#fafaf9"
    background="#c9c5c2"
    color="#171717"
  />
);

export const LazycanvasCover = (props: SceneProps) => (
  <Cover3D {...props} build={buildTerminalScreen} glow="#2a2f4a" background="#1a1b26" color="#c0caf5" mono />
);

export const RentlyCover = (props: SceneProps) => (
  <Cover3D {...props} build={buildCarTile} glow="#26361a" background="#12140f" color="#f7faf3" />
);

export const IpfasCover = (props: SceneProps) => (
  <Cover3D {...props} build={buildGlobe} glow="#0f5a43" background="#06261c" color="#b6f5d8" mono />
);

export const IceibankCover = (props: SceneProps) => (
  <Cover3D
    {...props}
    build={buildAgencies}
    glow="#16304f"
    background="#0d1117"
    color="#e6edf3"
    name="ICEIBank"
  />
);

export const PhotonCover = (props: SceneProps) => (
  <Cover3D {...props} build={buildSolarField} glow="#0d5296" background="#062a4d" color="#ffffff" name="Photon Energia" />
);

export const SmoniCover = (props: SceneProps) => (
  <Cover3D {...props} build={buildRadar} glow="#3a0d0d" background="#0a0a0a" color="#fca5a5" />
);
