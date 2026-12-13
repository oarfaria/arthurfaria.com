"use client";

import { Frame } from "./Frame";
import { at, useCountUp, useStage } from "./hooks";
import { buildPingbackMark } from "./three/pingbackMark";
import type { SceneProps } from "./Scene";

// Pingback's identity: black and white, with grey for the mark's trails.
const BG = "radial-gradient(circle at 50% 30%, #1b1b1b, #050505 75%)";
const CARD = "rounded-[2.5cqmin] border border-white/10 bg-[#121212]";

// The construction grid from the logotype, faint, behind the cover.
const GRID = "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)";

export function PingbackCover({ active }: SceneProps) {
  const stage = useStage(buildPingbackMark, active);
  return (
    <div className="absolute inset-0 text-white" style={{ background: BG }}>
      <div className="absolute inset-0" style={{ backgroundImage: GRID, backgroundSize: "8cqmin 8cqmin", maskImage: "radial-gradient(circle at 50% 40%, black, transparent 70%)" }} />
      <div ref={stage} className="absolute inset-x-0 top-[6%] h-[58%]" />
      <div className="absolute inset-x-0 bottom-[9cqmin] flex flex-col items-center gap-[3cqmin] px-[8cqmin] text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/projects/pingback/wordmark.svg" alt="Pingback" className="sc-rise w-[52cqmin]" style={at(1.2)} />
        <p className="sc-rise text-[3.6cqmin] font-semibold opacity-80" style={at(1.4)}>
          Software Engineer · Oct 2023 – Jul 2024
        </p>
      </div>
    </div>
  );
}

// A newsletter's last 30 days, drawn as the chart grows. Sample data.
const OPENS = "M0,70 C8,66 12,58 20,60 S32,44 40,46 S52,30 60,34 S72,18 80,22 S92,10 100,8";

export function PingbackAnalytics() {
  const opens = useCountUp(48.2, { delay: 0.6, decimals: 1 });
  const clicks = useCountUp(6.9, { delay: 0.75, decimals: 1 });
  const subscribers = useCountUp(12480, { delay: 0.9 });
  return (
    <Frame
      background={BG}
      color="#ffffff"
      eyebrow="Analytics engine"
      title="Raw metrics in, insights out"
      caption="Node.js on AWS: newsletter metrics turned into insights, so creators stopped building reports by hand. Sample data."
    >
      <div className={`sc-rise flex h-full max-h-[62cqmin] w-full flex-col gap-[3cqmin] p-[3.5cqmin] ${CARD}`} style={at(0.3)}>
        <p className="text-[2.6cqmin] font-semibold opacity-50">Your newsletter · last 30 days</p>
        <div className="grid grid-cols-3 gap-[2cqmin]">
          {[
            { label: "Opens", value: `${opens}%` },
            { label: "Clicks", value: `${clicks}%` },
            { label: "Subscribers", value: Number(subscribers).toLocaleString("en-US") },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-[1.5cqmin] bg-white/[0.04] p-[2cqmin]">
              <p className="text-[2.3cqmin] opacity-50">{kpi.label}</p>
              <p className="text-[4.4cqmin] font-black tabular-nums">{kpi.value}</p>
            </div>
          ))}
        </div>
        <div className="relative min-h-0 flex-1">
          <svg viewBox="0 0 100 80" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            <defs>
              <linearGradient id="pb-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0.25" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${OPENS} L100,80 L0,80 Z`} fill="url(#pb-area)" className="sc-fade" style={at(1.6)} />
          </svg>
          <svg viewBox="0 0 100 80" preserveAspectRatio="none" className="sc-wipe absolute inset-0 h-full w-full overflow-visible" style={at(0.6)}>
            <path d={OPENS} fill="none" stroke="#ffffff" strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          </svg>
        </div>
        <p className="sc-pop self-start rounded-full bg-white px-[2.5cqmin] py-[1cqmin] text-[2.6cqmin] font-bold text-black" style={at(2.1)}>
          Insight: Tuesday mornings get the most opens
        </p>
      </div>
    </Frame>
  );
}

export function PingbackLeads() {
  return (
    <Frame
      background={BG}
      color="#ffffff"
      eyebrow="Lead generation"
      title="Subscribe to keep reading"
      caption="A page with gated content: readers subscribe to unlock it, and the newsletter grows."
    >
      <div className={`sc-rise relative h-full max-h-[62cqmin] w-full overflow-hidden p-[4cqmin] ${CARD}`} style={at(0.3)}>
        <div className="h-[3.6cqmin] w-[75%] rounded-full bg-white" />
        <div className="mt-[2.5cqmin] flex flex-col gap-[1.6cqmin]">
          {[92, 84, 88].map((w, i) => (
            <div key={i} className="h-[1.8cqmin] rounded-full bg-white/40" style={{ width: `${w}%` }} />
          ))}
        </div>
        {/* The rest of the article, blurred until the reader subscribes. */}
        <div className="sc-unblur mt-[1.6cqmin] flex flex-col gap-[1.6cqmin]" style={at(3.6)}>
          {[90, 78, 94, 70, 86, 60, 82, 74].map((w, i) => (
            <div key={i} className="h-[1.8cqmin] rounded-full bg-white/40" style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="sc-out absolute inset-x-[4cqmin] bottom-[4cqmin] rounded-[2cqmin] bg-white p-[3.5cqmin] text-black shadow-[0_-2cqmin_6cqmin_rgba(0,0,0,0.6)]" style={at(3.4)}>
          <p className="text-[3.6cqmin] font-black">Keep reading</p>
          <p className="text-[2.6cqmin] opacity-60">Subscribe to unlock the rest.</p>
          <div className="mt-[2cqmin] flex gap-[1.5cqmin]">
            <span className="flex flex-1 items-center rounded-[1.2cqmin] border border-black/15 px-[2cqmin] py-[1.4cqmin] text-[2.8cqmin]">
              <span className="sc-type" style={at(1)}>reader@email.com</span>
              <span className="sc-caret ml-[0.3cqmin] h-[3cqmin] w-[0.4cqmin] bg-black" />
            </span>
            <span className="sc-click rounded-[1.2cqmin] bg-black px-[2.5cqmin] py-[1.4cqmin] text-[2.8cqmin] font-bold text-white" style={at(2.6)}>
              Subscribe
            </span>
          </div>
        </div>
        <p className="sc-pop absolute bottom-[4cqmin] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-[2.5cqmin] py-[1cqmin] text-[2.8cqmin] font-black text-black" style={at(3.9)}>
          +1 subscriber
        </p>
      </div>
    </Frame>
  );
}
