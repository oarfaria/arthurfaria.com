"use client";

import dynamic from "next/dynamic";
import { Fragment, useState } from "react";
import type { Project, SceneId } from "@/content/types";
import "./scenes.css";

export type SceneProps = { active: boolean; project: Project };

// Each company's scenes load with the post that shows them (three.js too),
// in the browser only: WebGL and the animations have nothing to render on
// the server.
const load = <K extends string>(loader: () => Promise<Record<K, React.ComponentType<SceneProps>>>, name: K) =>
  dynamic(() => loader().then((m) => m[name]), { ssr: false });
const fit = () => import("./fit");
const pingback = () => import("./pingback");
const freelance = () => import("./freelance");
const projects = () => import("./projects");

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
  "arthurfaria-cover": load(projects, "ArthurfariaCover"),
  "briques-cover": load(projects, "BriquesCover"),
  "lazycanvas-cover": load(projects, "LazycanvasCover"),
  "rently-cover": load(projects, "RentlyCover"),
  "ipfas-cover": load(projects, "IpfasCover"),
  "iceibank-cover": load(projects, "IceibankCover"),
  "photon-cover": load(projects, "PhotonCover"),
  "smoni-cover": load(projects, "SmoniCover"),
};

// Plays its children's animations (scenes.css) from the start each time the
// slide comes into view (a new key remounts them), and holds them still while
// it's off screen.
export function Replay({ active, children }: { active: boolean; children: React.ReactNode }) {
  // Counted while rendering (React's pattern for state that follows a prop).
  const [run, setRun] = useState(0);
  const [wasActive, setWasActive] = useState(false);
  if (active !== wasActive) {
    setWasActive(active);
    if (active) setRun(run + 1);
  }
  return (
    <div className="scene [container-type:size] relative h-full w-full overflow-hidden" data-active={active || undefined}>
      <Fragment key={run}>{children}</Fragment>
    </div>
  );
}

// An animated slide drawn in code.
export function Scene({ id, active, project }: { id: SceneId; active: boolean; project: Project }) {
  const Body = SCENES[id];
  return (
    <Replay active={active}>
      <Body active={active} project={project} />
    </Replay>
  );
}
