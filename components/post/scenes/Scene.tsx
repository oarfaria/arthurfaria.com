"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { SceneId } from "@/content/types";
import "./scenes.css";

export type SceneProps = { active: boolean };

// Each company's scenes load with the post that shows them (three.js too),
// in the browser only: WebGL and the animations have nothing to render on
// the server.
const load = <K extends string>(loader: () => Promise<Record<K, React.ComponentType<SceneProps>>>, name: K) =>
  dynamic(() => loader().then((m) => m[name]), { ssr: false });
const fit = () => import("./fit");
const pingback = () => import("./pingback");
const freelance = () => import("./freelance");

const SCENES: Record<SceneId, React.ComponentType<SceneProps>> = {
  "fit-cover": load(fit, "FitCover"),
  "fit-promoted": load(fit, "FitPromoted"),
  "fit-referrals": load(fit, "FitReferrals"),
  "fit-memory": load(fit, "FitMemory"),
  "fit-idor": load(fit, "FitIdor"),
  "fit-invoices": load(fit, "FitInvoices"),
  "fit-also": load(fit, "FitAlso"),
  "pingback-cover": load(pingback, "PingbackCover"),
  "pingback-analytics": load(pingback, "PingbackAnalytics"),
  "pingback-leads": load(pingback, "PingbackLeads"),
  "freelance-cover": load(freelance, "FreelanceCover"),
  "freelance-landing": load(freelance, "FreelanceLanding"),
  "freelance-real-estate": load(freelance, "FreelanceRealEstate"),
};

// An animated slide. It starts over each time it comes into view (a new key
// remounts it) and holds still while it's off screen.
export function Scene({ id, active }: { id: SceneId; active: boolean }) {
  // Counted while rendering (React's pattern for state that follows a prop).
  const [run, setRun] = useState(0);
  const [wasActive, setWasActive] = useState(false);
  if (active !== wasActive) {
    setWasActive(active);
    if (active) setRun(run + 1);
  }
  const Body = SCENES[id];
  return (
    <div className="scene [container-type:size] relative h-full w-full overflow-hidden" data-active={active || undefined}>
      <Body key={run} active={active} />
    </div>
  );
}
