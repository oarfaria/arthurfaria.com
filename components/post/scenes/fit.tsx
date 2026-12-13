"use client";

import { Frame } from "./Frame";
import { at, useCountUp, useStage } from "./hooks";
import { buildFitMark } from "./three/fitMark";
import type { SceneProps } from "./Scene";

// FIT's site: white and pale blue-grey, navy type, the leaf's
// yellow-green-navy gradient, and cyan for interface details.
const NAVY = "#03487C";
const CYAN = "#00AAD5";
const GREEN = "#62B67A";
const PALE = "#E4EAEF";
const GRADIENT = "linear-gradient(160deg, #FFDE0C, #62B67A 50%, #09467F)";
const BG = "linear-gradient(180deg, #ffffff, #F3F6F9)";

function GradientText({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`bg-clip-text text-transparent ${className}`} style={{ backgroundImage: GRADIENT }}>
      {children}
    </span>
  );
}

export function FitCover({ active }: SceneProps) {
  const stage = useStage(buildFitMark, active);
  return (
    <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 50% 34%, #ffffff 0 30%, ${PALE} 100%)`, color: NAVY }}>
      <div ref={stage} className="absolute inset-x-0 top-[4%] h-[62%]" />
      {/* A soft contact shadow under the floating mark. */}
      <div className="absolute left-1/2 top-[62%] h-[4cqmin] w-[34cqmin] -translate-x-1/2 rounded-[50%] bg-[#03487C]/15 blur-[2cqmin]" />
      <div className="absolute inset-x-0 bottom-[8cqmin] flex flex-col items-center gap-[1.8cqmin] px-[8cqmin] text-center">
        <p className="sc-rise text-[3cqmin] font-bold uppercase tracking-[0.3em]" style={{ ...at(0.6), color: "#565F66" }}>
          FIT Energia · Santander Group
        </p>
        <h2 className="sc-rise text-[8.5cqmin] font-black leading-none tracking-tight" style={at(0.75)}>
          Product Engineer
        </h2>
        <p className="sc-rise rounded-full px-[3cqmin] py-[1cqmin] text-[3.2cqmin] font-semibold" style={{ ...at(0.9), background: PALE }}>
          Mar 2025 – Aug 2026
        </p>
      </div>
    </div>
  );
}

const STEPS = [
  { label: "Joined", height: 34 },
  { label: "Promoted", height: 62 },
  { label: "Promoted again", height: 90 },
];

export function FitPromoted() {
  return (
    <Frame background={BG} color={NAVY} eyebrow="Career" title={<>Promoted <GradientText>twice</GradientText> in one year</>} caption="Product Engineer at FIT, from March 2025 to August 2026.">
      <div className="flex h-full max-h-[64cqmin] w-full max-w-[76cqmin] items-end gap-[3cqmin]">
        {STEPS.map((step, i) => (
          <div key={step.label} className="flex h-full flex-1 flex-col items-center justify-end gap-[2cqmin]">
            {/* The marker lands on each step in turn and stays on the last. */}
            <span className={i < STEPS.length - 1 ? "opacity-30" : ""}>
              <span className="sc-pop block h-[6cqmin] w-[6cqmin] rounded-full shadow-[0_1cqmin_2cqmin_rgba(3,72,124,0.35)]" style={{ ...at(0.9 + i * 0.55), backgroundImage: GRADIENT }} />
            </span>
            <div
              className="sc-grow-y w-full rounded-t-[2cqmin]"
              style={{ ...at(0.4 + i * 0.55), height: `${step.height}%`, background: i === 2 ? GRADIENT : i === 1 ? "#9cc9b0" : PALE }}
            />
            <span className="sc-fade text-center text-[3cqmin] font-bold" style={at(0.6 + i * 0.55)}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </Frame>
  );
}

// Me in the middle; people I referred, then the people they referred.
const RING_1 = [0, 120, 240].map((a) => ({ a, r: 24 }));
const RING_2 = [-30, 30, 90, 150, 210, 270].map((a) => ({ a, r: 42 }));
const point = ({ a, r }: { a: number; r: number }) => ({ x: 50 + r * Math.cos((a * Math.PI) / 180), y: 50 + r * Math.sin((a * Math.PI) / 180) });

export function FitReferrals() {
  const value = useCountUp(30, { delay: 0.6, duration: 2.2 });
  return (
    <Frame background={BG} color={NAVY} eyebrow="Growth" title={<><GradientText>+{value}%</GradientText> new users</>} caption="A reward-referral system on the backend: users who bring friends get rewarded.">
      <svg viewBox="0 0 100 100" className="h-full max-h-[68cqmin] w-auto overflow-visible">
        {RING_1.map((p, i) => {
          const q = point(p);
          return <line key={i} x1={50} y1={50} x2={q.x} y2={q.y} pathLength={1} className="sc-draw" stroke={CYAN} strokeWidth={0.8} style={at(0.5 + i * 0.15)} />;
        })}
        {RING_2.map((p, i) => {
          const from = point(RING_1[Math.floor(i / 2)]);
          const q = point(p);
          return <line key={i} x1={from.x} y1={from.y} x2={q.x} y2={q.y} pathLength={1} className="sc-draw" stroke={GREEN} strokeWidth={0.6} style={at(1.3 + i * 0.12)} />;
        })}
        <circle cx={50} cy={50} r={9} fill={CYAN} className="sc-pulse" style={{ transformOrigin: "50px 50px" }} />
        <circle cx={50} cy={50} r={8} fill={NAVY} className="sc-pop" style={{ transformOrigin: "50px 50px" }} />
        {RING_1.map((p, i) => {
          const q = point(p);
          return <circle key={i} cx={q.x} cy={q.y} r={5.5} fill="#1f7a9e" className="sc-pop" style={{ ...at(0.9 + i * 0.15), transformOrigin: `${q.x}px ${q.y}px` }} />;
        })}
        {RING_2.map((p, i) => {
          const q = point(p);
          return <circle key={i} cx={q.x} cy={q.y} r={4} fill={GREEN} className="sc-pop" style={{ ...at(1.7 + i * 0.12), transformOrigin: `${q.x}px ${q.y}px` }} />;
        })}
      </svg>
    </Frame>
  );
}

// Before: memory piling up with every burst of jobs. After: flat and low.
const BEFORE = "M0,62 L6,48 L10,55 L15,30 L19,44 L24,22 L28,35 L33,14 L37,28 L42,10 L46,24 L52,8";
const AFTER = "M52,8 C56,40 58,66 62,70 L68,68 L74,71 L80,68 L86,70 L92,69 L100,70";

export function FitMemory() {
  const value = useCountUp(70, { delay: 1.4, duration: 1.6 });
  return (
    <Frame background={BG} color={NAVY} eyebrow="Performance" title={<><GradientText>−{value}%</GradientText> RAM in background jobs</>} caption="Rate limiting and concurrency in the Sidekiq jobs.">
      <div className="flex h-full max-h-[62cqmin] w-full flex-col rounded-[3cqmin] bg-white p-[4cqmin] shadow-[0_2cqmin_6cqmin_rgba(3,72,124,0.12)]">
        <p className="text-[2.6cqmin] font-bold uppercase tracking-widest opacity-50">Memory</p>
        <div className="relative mt-[5cqmin] min-h-0 flex-1">
          <svg viewBox="0 0 100 80" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            {[20, 40, 60].map((y) => (
              <line key={y} x1={0} x2={100} y1={y} y2={y} stroke={PALE} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            ))}
            <line x1={52} x2={52} y1={0} y2={80} stroke={CYAN} strokeDasharray="4 4" strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="sc-fade" style={at(1.2)} />
          </svg>
          {[
            { d: BEFORE, color: "#d9534f", delay: 0.3 },
            { d: AFTER, color: GREEN, delay: 1.3 },
          ].map((line) => (
            <svg key={line.color} viewBox="0 0 100 80" preserveAspectRatio="none" className="sc-wipe absolute inset-0 h-full w-full overflow-visible" style={at(line.delay)}>
              <path d={line.d} fill="none" stroke={line.color} strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
          ))}
          <span className="sc-pop absolute left-[52%] top-0 -translate-x-1/2 -translate-y-[130%] whitespace-nowrap rounded-full px-[2cqmin] py-[0.6cqmin] text-[2.4cqmin] font-bold text-white" style={{ ...at(1.2), background: CYAN }}>
            rate limit + concurrency
          </span>
        </div>
      </div>
    </Frame>
  );
}

export function FitIdor() {
  return (
    <Frame
      background={BG}
      color={NAVY}
      eyebrow="Security"
      title="A critical IDOR, closed"
      caption="Changing an id in the request let a user edit someone else's financial data. I patched it. (Illustration.)"
    >
      <div className="flex w-full flex-col gap-[3.5cqmin] font-mono text-[3.1cqmin]">
        {[
          { status: "200 OK", note: "someone else's account, changed", color: "#d9534f", delay: 0.4, fixed: false },
          { status: "403 Forbidden", note: "not your account", color: "#2e9e5b", delay: 2.2, fixed: true },
        ].map((r) => (
          <div key={r.status} className="sc-rise rounded-[2.5cqmin] bg-white p-[3.5cqmin] shadow-[0_1.5cqmin_5cqmin_rgba(3,72,124,0.12)]" style={at(r.delay)}>
            <p className="opacity-50">{r.fixed ? "after the fix" : "before"} · as user 4410</p>
            <p className="sc-type mt-[1cqmin] font-bold" style={at(r.delay + 0.3)}>
              PATCH /accounts/<span style={{ color: CYAN }}>8121</span>/bank_details
            </p>
            <div className="mt-[2cqmin] flex items-center gap-[2cqmin]">
              <span className={`sc-pop rounded-[1.2cqmin] px-[2cqmin] py-[0.8cqmin] font-bold text-white ${r.fixed ? "" : "sc-shake"}`} style={{ ...at(r.delay + 1.3), background: r.color }}>
                {r.fixed ? "🔒 " : ""}
                {r.status}
              </span>
              <span className="sc-fade font-sans text-[2.8cqmin] font-semibold" style={{ ...at(r.delay + 1.5), color: r.color }}>
                {r.note}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

const FIELDS = [
  { key: "kwh", value: "342", label: "Consumption", text: "342 kWh", top: 38 },
  { key: "total", value: "287.40", label: "Total", text: "R$ 287,40", top: 58 },
  { key: "due", value: '"2025-09-10"', label: "Due date", text: "10/09/2025", top: 78 },
];

export function FitInvoices() {
  return (
    <Frame
      background={BG}
      color={NAVY}
      eyebrow="Billing data"
      title="Reading invoices with OCR"
      caption="Map where each field sits once, on screen (Hotwire and Stimulus); OCR reads every bill after that. Sample bill."
    >
      <div className="flex w-full flex-col gap-[2.5cqmin]">
        <div className="sc-rise relative overflow-hidden rounded-[2cqmin] bg-white px-[4cqmin] py-[3cqmin] shadow-[0_1.5cqmin_5cqmin_rgba(3,72,124,0.14)]" style={at(0.3)}>
          <div className="flex items-center justify-between">
            <span className="text-[3cqmin] font-black">Energy bill</span>
            <span className="h-[1.6cqmin] w-[30%] rounded-full" style={{ background: PALE }} />
          </div>
          <div className="mt-[2cqmin] flex flex-col gap-[2cqmin]">
            {FIELDS.map((f, i) => (
              <div key={f.key} className="flex items-center justify-between text-[3cqmin]">
                <span className="opacity-55">{f.label}</span>
                <span className="relative font-bold">
                  {f.text}
                  {/* The box I drew around it in the mapping screen. */}
                  <span className="sc-pop absolute -inset-x-[1.2cqmin] -inset-y-[0.7cqmin] rounded-[0.8cqmin] border-2 border-dashed" style={{ ...at(0.9 + i * 0.35), borderColor: CYAN }} />
                </span>
              </div>
            ))}
          </div>
          <div className="sc-scan absolute inset-x-0 h-[0.8cqmin] shadow-[0_0_3cqmin_1cqmin_rgba(0,170,213,0.6)]" style={{ ...at(2.1), background: CYAN }} />
        </div>
        <div className="sc-rise rounded-[2cqmin] bg-[#0b2b47] px-[4cqmin] py-[2.5cqmin] font-mono text-[2.8cqmin] leading-[1.7] text-[#cfe8f5]" style={at(3.4)}>
          {FIELDS.map((f, i) => (
            <p key={f.key} className="sc-type" style={at(3.7 + i * 0.4)}>
              <span style={{ color: "#7fd4ef" }}>{f.key}</span>: <span style={{ color: "#bfe6a5" }}>{f.value}</span>
            </p>
          ))}
        </div>
      </div>
    </Frame>
  );
}

export function FitAlso() {
  return (
    <Frame
      background={BG}
      color={NAVY}
      eyebrow="Also at FIT"
      title="Talks, refactors and the stack"
      caption={
        <a href="https://fitenergia.com.br" target="_blank" rel="noopener noreferrer" className="font-bold underline decoration-2 underline-offset-4" style={{ color: CYAN }}>
          fitenergia.com.br
        </a>
      }
    >
      <div className="flex w-full flex-col gap-[2.5cqmin]">
        {[
          { title: "Talks I gave", body: "Object-oriented design · Sidekiq Enterprise · Clean Code" },
          { title: "Legacy code, refactored", body: "Into plain Ruby objects, easier to test and to keep" },
        ].map((card, i) => (
          <div key={card.title} className="sc-rise rounded-[2.5cqmin] bg-white p-[3.5cqmin] shadow-[0_1.5cqmin_5cqmin_rgba(3,72,124,0.1)]" style={at(0.4 + i * 0.2)}>
            <p className="text-[3.8cqmin] font-black">{card.title}</p>
            <p className="mt-[0.8cqmin] text-[3.1cqmin] opacity-70">{card.body}</p>
          </div>
        ))}
        <div className="flex flex-wrap gap-[1.6cqmin] pt-[1cqmin]">
          {["Ruby on Rails", "Hotwire", "ERB", "Sidekiq"].map((tech, i) => (
            <span key={tech} className="sc-pop rounded-full px-[3cqmin] py-[1.2cqmin] text-[3cqmin] font-bold text-white" style={{ ...at(1 + i * 0.12), backgroundImage: GRADIENT }}>
              {tech}
            </span>
          ))}
        </div>
      </div>
    </Frame>
  );
}
