"use client";

import { Frame } from "./Frame";
import { at, useCountUp, useStage } from "./hooks";
import { buildFreelanceHouse } from "./three/freelanceHouse";
import type { SceneProps } from "./Scene";

// No company of its own: the site's colours, and the gradient of my avatar's ring.
const BG = "radial-gradient(circle at 50% 25%, #1d1530, #0C1014 70%)";
const GRADIENT = "linear-gradient(45deg, #f9ce34, #ee2a7b, #6228d7)";
const CARD = "rounded-[2.5cqmin] border border-white/10 bg-white/[0.04]";

function GradientText({ children }: { children: React.ReactNode }) {
  return (
    <span className="bg-clip-text text-transparent" style={{ backgroundImage: GRADIENT }}>
      {children}
    </span>
  );
}

export function FreelanceCover({ active }: SceneProps) {
  const stage = useStage(buildFreelanceHouse, active);
  return (
    <div className="absolute inset-0 text-white" style={{ background: BG }}>
      <div ref={stage} className="absolute inset-x-0 top-[3%] h-[60%]" />
      <div className="absolute inset-x-0 bottom-[8cqmin] flex flex-col items-center gap-[2cqmin] px-[8cqmin] text-center">
        <h2 className="sc-rise text-[10cqmin] font-black leading-none tracking-tight" style={at(0.6)}>
          <GradientText>Freelancing</GradientText>
        </h2>
        <p className="sc-rise text-[3.4cqmin] font-semibold" style={at(0.75)}>
          Fullstack Software Engineer · Jul 2024 – Mar 2025
        </p>
        <div className="sc-rise flex gap-[1.5cqmin]" style={at(0.9)}>
          {["Solar energy", "Real estate"].map((client) => (
            <span key={client} className="rounded-full border border-white/20 px-[2.5cqmin] py-[0.8cqmin] text-[3cqmin] font-semibold text-white/80">
              {client}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FreelanceLanding() {
  const value = useCountUp(60, { delay: 1.6, duration: 1.4 });
  return (
    <Frame background={BG} color="#ffffff" eyebrow="Solar energy" title={<><GradientText>+{value}%</GradientText> click-through</>} caption="On the landing page of a solar energy company.">
      <div className="grid h-full max-h-[58cqmin] w-full grid-cols-[1.25fr_1fr] items-stretch gap-[4cqmin]">
        <div className={`sc-rise relative flex flex-col overflow-hidden ${CARD}`} style={at(0.3)}>
          <div className="flex h-[42%] items-end p-[3cqmin]" style={{ background: "linear-gradient(160deg, #f9ce34, #ee7a2b)" }}>
            <div className="flex w-full flex-col gap-[1.2cqmin]">
              <div className="h-[2.6cqmin] w-[80%] rounded-full bg-white" />
              <div className="h-[2.6cqmin] w-[55%] rounded-full bg-white/80" />
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-[1.4cqmin] p-[3cqmin]">
            {[88, 72, 80].map((w, i) => (
              <div key={i} className="h-[1.5cqmin] rounded-full bg-white/25" style={{ width: `${w}%` }} />
            ))}
            <span className="relative mt-auto self-start">
              <span className="sc-click block rounded-[1.4cqmin] px-[3cqmin] py-[1.4cqmin] text-[2.8cqmin] font-bold" style={{ ...at(1.3), backgroundImage: GRADIENT }}>
                Get a quote
              </span>
              {/* The pointer comes in and clicks. */}
              <svg viewBox="0 0 24 24" className="sc-rise absolute -bottom-[3cqmin] right-[-2cqmin] h-[5cqmin] w-[5cqmin] drop-shadow" style={at(0.9)}>
                <path d="M4 2l15 9-6.5 1.5L16 20l-2.6 1.3-3.4-7.4L4 18z" fill="#fff" stroke="#000" strokeWidth={1.2} strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </div>
        <div className="flex items-end justify-center gap-[3cqmin]">
          {[
            { label: "Before", height: 100 / 1.6, background: "rgba(255,255,255,0.22)", delay: 0.6 },
            { label: "After", height: 100, background: GRADIENT, delay: 1.6 },
          ].map((bar) => (
            <div key={bar.label} className="flex h-full flex-1 flex-col items-center justify-end gap-[1.5cqmin]">
              <div className="sc-grow-y w-full rounded-t-[1.6cqmin]" style={{ ...at(bar.delay), height: `${bar.height * 0.85}%`, background: bar.background }} />
              <span className="text-[2.8cqmin] font-bold opacity-70">{bar.label}</span>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

const HOMES = [
  { name: "Garden house", info: "3 bd · 140 m²", from: "R$ 640k", to: "R$ 655k", hue: "#ee2a7b" },
  { name: "City flat", info: "2 bd · 72 m²", from: "R$ 410k", to: "R$ 402k", hue: "#6228d7" },
  { name: "Loft", info: "1 bd · 55 m²", from: "R$ 330k", to: "R$ 338k", hue: "#f9ce34" },
];

export function FreelanceRealEstate() {
  return (
    <Frame
      background={BG}
      color="#ffffff"
      eyebrow="Real estate"
      title="Every property, in sync"
      caption="Next.js and MongoDB: one catalog, with listings and prices kept up to date through third-party APIs. Sample listings."
    >
      <div className="flex w-full flex-col items-center gap-[2.5cqmin]">
        <div className="sc-pop relative rounded-full px-[3cqmin] py-[1.2cqmin] text-[2.8cqmin] font-bold text-black" style={{ ...at(0.3), backgroundImage: GRADIENT }}>
          <span className="relative">Third-party APIs</span>
        </div>
        <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="h-[5cqmin] w-full overflow-visible">
          {[16.7, 50, 83.3].map((x, i) => (
            <line key={x} x1={50} y1={0} x2={x} y2={10} stroke="#ffffff" strokeOpacity={0.4} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="sc-fade" style={at(0.8 + i * 0.1)} />
          ))}
        </svg>
        <div className="grid w-full grid-cols-3 gap-[2.5cqmin]">
          {HOMES.map((home, i) => (
            <div key={home.name} className={`sc-rise overflow-hidden ${CARD}`} style={at(1 + i * 0.15)}>
              <div className="flex aspect-[4/3] items-center justify-center" style={{ background: `linear-gradient(150deg, ${home.hue}, #1a1f27)` }}>
                <svg viewBox="0 0 24 24" className="h-[8cqmin] w-[8cqmin]" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinejoin="round">
                  <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
                </svg>
              </div>
              <div className="flex flex-col gap-[0.6cqmin] p-[2cqmin]">
                <p className="truncate text-[2.8cqmin] font-bold">{home.name}</p>
                <p className="text-[2.3cqmin] opacity-60">{home.info}</p>
                {/* The price flips when the sync lands. */}
                <p className="sc-flash relative -mx-[1cqmin] h-[4cqmin] overflow-hidden rounded-[1cqmin] px-[1cqmin] text-[2.9cqmin] font-black" style={at(2 + i * 0.25)}>
                  <span className="sc-out absolute" style={at(2 + i * 0.25)}>{home.from}</span>
                  <span className="sc-fade absolute" style={at(2.2 + i * 0.25)}>{home.to}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}
