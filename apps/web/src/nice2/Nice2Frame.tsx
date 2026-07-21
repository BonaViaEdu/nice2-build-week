import type { ReactNode } from "react";
import archiveRoomImage from "../assets/rooms/archive-room-v2.webp";
import bedroomImage from "../assets/rooms/bedroom-v2.webp";
import kitchenImage from "../assets/rooms/kitchen-v2.webp";
import livingRoomImage from "../assets/rooms/living-room-v2.webp";
import studioImage from "../assets/rooms/study-v2.webp";

export type Nice2Room = "mirror" | "life-threads" | "scenario" | "studio" | "loop" | "vault";

const NICE2_ROOM_VISUALS: Record<Nice2Room, string> = {
  mirror: livingRoomImage,
  "life-threads": bedroomImage,
  scenario: studioImage,
  studio: studioImage,
  loop: kitchenImage,
  vault: archiveRoomImage,
};

export const NICE2_ROUTES = [
  { path: "/mirror", label: "Mirror", note: "Identity model" },
  { path: "/life-threads", label: "Life Threads", note: "Ongoing lives" },
  { path: "/scenario", label: "Scenario", note: "Integrated judgment" },
  { path: "/studio", label: "Studio", note: "Bounded work" },
  { path: "/loop", label: "Loop", note: "Reality feedback" },
  { path: "/vault", label: "Vault", note: "Evidence & authority" },
] as const;

export function goToNice2(path: string) {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({ top: 0, behavior: "instant" });
}

export function Nice2Navigation({ activePath }: { activePath: string }) {
  return <nav className="nice2-primary-nav" aria-label="Nice2 primary navigation">
    {NICE2_ROUTES.map((item, index) => <a
      key={item.path}
      href={item.path}
      className={activePath === item.path ? "is-active" : ""}
      aria-current={activePath === item.path ? "page" : undefined}
      onClick={(event) => { event.preventDefault(); goToNice2(item.path); }}
    >
      <span aria-hidden="true">0{index + 1}</span>
      <div><strong>{item.label}</strong><small>{item.note}</small></div>
    </a>)}
  </nav>;
}

export function Nice2Frame({ activePath, demoMode, children }: { activePath: string; demoMode: boolean; children: ReactNode }) {
  return <div className="nice2-app-shell">
    <aside className="nice2-app-rail">
      <a className="nice2-app-brand" href="/mirror" onClick={(event) => { event.preventDefault(); goToNice2("/mirror"); }}>
        <strong>NICE2</strong>
        <span>ONE YOU. MANY LIVES.</span>
        <small>PRIVATE RESIDENCE / STUDIO</small>
      </a>
      <Nice2Navigation activePath={activePath} />
      <div className="nice2-app-mode" data-mode={demoMode ? "demo" : "live"}>
        <strong>{demoMode ? "PUBLIC DEMO MODE" : "LIVE FOUNDER MODE"}</strong>
        <span>{demoMode ? "Approved public and synthetic data only" : "Private local runtime · governed delegation"}</span>
        {!demoMode && <a href="http://127.0.0.1:5173/">Open governance console</a>}
      </div>
    </aside>
    <main className="nice2-app-main" id="main-content">
      <header className="nice2-app-topbar">
        <a href="/mirror" onClick={(event) => { event.preventDefault(); goToNice2("/mirror"); }}>One identity root</a>
        <span>One integrated judgment · Many bounded hands</span>
      </header>
      {children}
    </main>
  </div>;
}

export function Nice2PageHero({ eyebrow, title, subtext, labels = [], room }: { eyebrow: string; title: string; subtext: string; labels?: string[]; room: Nice2Room }) {
  const visual = NICE2_ROOM_VISUALS[room];
  return <header className="nice2-page-hero" data-room={room}>
    <img src={visual} alt="" aria-hidden="true" loading="eager" />
    <span className="nice2-page-hero-shade" aria-hidden="true" />
    <div className="nice2-page-hero-copy">
      <p>{eyebrow}</p>
      <h1>{title}</h1>
      <span>{subtext}</span>
      {labels.length > 0 && <div className="nice2-label-row">{labels.map((label) => <small key={label}>{label}</small>)}</div>}
    </div>
  </header>;
}
