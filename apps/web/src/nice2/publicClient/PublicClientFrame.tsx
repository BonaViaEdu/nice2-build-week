import { type ReactNode, useEffect, useRef, useState } from "react";
import { BookOpen, Hammer, House, Info, Library, RotateCcw, Scale, UserRound, X, type LucideIcon } from "lucide-react";
import livingRoomImage from "../../assets/rooms/living-room-v2.webp";
import { usePublicDemoStore } from "../nice2PublicDemoStore";
import { goToPublicRoute } from "./publicNavigation";

export type PublicRoom = "living-room" | "study" | "workshop" | "journal" | "mirror" | "library" | "archive";

const routes: Array<{ path: string; label: string; room: string; roomId: PublicRoom; icon: LucideIcon }> = [
  { path: "/", label: "Home", room: "Living Room", roomId: "living-room", icon: House },
  { path: "/scenario", label: "Decide", room: "Study", roomId: "study", icon: Scale },
  { path: "/studio", label: "Delegate", room: "Workshop", roomId: "workshop", icon: Hammer },
  { path: "/loop", label: "Reflect", room: "Journal Room", roomId: "journal", icon: BookOpen },
  { path: "/mirror", label: "Self", room: "Mirror Room", roomId: "mirror", icon: UserRound },
  { path: "/vault", label: "Evidence", room: "Library", roomId: "library", icon: Library },
];

function routeIsActive(activePath: string, path: string) {
  if (path === "/") return activePath === "/";
  if (path === "/mirror") return activePath === "/mirror" || activePath === "/life-threads";
  if (path === "/loop") return activePath === "/loop" || activePath === "/feedback";
  return activePath === path;
}

export function PublicClientFrame({ activePath, children }: { activePath: string; children: ReactNode }) {
  const { state, dispatch, toast, dismissToast } = usePublicDemoStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const [showBoundary, setShowBoundary] = useState(false);
  const resetDialogRef = useRef<HTMLElement>(null);
  const boundaryDialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!confirmReset) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    resetDialogRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setConfirmReset(false); };
    document.addEventListener("keydown", closeOnEscape);
    return () => { document.removeEventListener("keydown", closeOnEscape); previousFocus?.focus(); };
  }, [confirmReset]);

  useEffect(() => {
    if (!showBoundary) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    boundaryDialogRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setShowBoundary(false); };
    document.addEventListener("keydown", closeOnEscape);
    return () => { document.removeEventListener("keydown", closeOnEscape); previousFocus?.focus(); };
  }, [showBoundary]);

  return <div className="public-client-shell">
    <a className="public-skip-link" href="#main-content">Skip to content</a>
    <aside className="public-client-rail">
      <a className="public-client-brand" href="/" onClick={(event) => { event.preventDefault(); goToPublicRoute("/"); }}>
        <strong>NICE2</strong><span>ONE YOU. MANY LIVES.</span>
      </a>
      <nav className="public-client-nav" aria-label="Nice2 client navigation">
        {routes.map((route) => {
          const Icon = route.icon;
          const active = routeIsActive(activePath, route.path);
          return <a key={route.path} href={route.path} data-room={route.roomId} className={active ? "is-active" : ""} aria-current={active ? "page" : undefined} onClick={(event) => { event.preventDefault(); goToPublicRoute(route.path); }}>
            <Icon aria-hidden="true" strokeWidth={1.6} /><div><strong>{route.label}</strong><small>{route.room}</small></div>
          </a>;
        })}
      </nav>
    </aside>
    <main className="public-client-main" id="main-content">
      <header className="public-client-topbar">
        <button aria-label="Open Founder Demo information" aria-haspopup="dialog" aria-expanded={showBoundary} onClick={() => setShowBoundary(true)}><Info aria-hidden="true" strokeWidth={1.8} /><span>Founder Demo</span></button>
      </header>
      {children}
    </main>
    {showBoundary && <div className="public-boundary-backdrop" onMouseDown={() => setShowBoundary(false)}><section ref={boundaryDialogRef} className="public-boundary-popover" role="dialog" aria-modal="true" aria-labelledby="boundary-title" tabIndex={-1} onMouseDown={(event) => event.stopPropagation()}>
      <header><div><small>Founder Demo</small><h2 id="boundary-title">What this residence can do</h2></div><button aria-label="Close demo information" onClick={() => setShowBoundary(false)}><X aria-hidden="true" /></button></header>
      <p>This is a stateful public sample built from approved public material and clearly labeled synthetic fixtures.</p>
      <dl><div><dt>Saved</dt><dd>Only in this browser</dd></div><div><dt>Current view</dt><dd>{state.snapshot.version}</dd></div><div><dt>Outside actions</dt><dd>None</dd></div><div><dt>Identity writeback</dt><dd>Blocked</dd></div></dl>
      <p className="public-boundary-note">It demonstrates decisions, bounded preparation, reality check-ins and human review without connecting to private data or a live worker.</p>
      <button className="public-reset-link" onClick={() => { setShowBoundary(false); setConfirmReset(true); }}><RotateCcw aria-hidden="true" /> Reset public demo</button>
    </section></div>}
    {toast && <div className="public-toast" role="status"><span>{toast.message}</span>{toast.canUndo && state.lastUndo && <button onClick={() => dispatch({ type: "demo/undo" })}>Undo</button>}<button aria-label="Dismiss notification" onClick={dismissToast}><X aria-hidden="true" /></button></div>}
    {confirmReset && <div className="public-modal-backdrop" role="presentation" onMouseDown={() => setConfirmReset(false)}><section ref={resetDialogRef} className="public-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="reset-title" tabIndex={-1} onMouseDown={(event) => event.stopPropagation()}><small>Public sample residence</small><h2 id="reset-title">Return this demo to its starting point?</h2><p>This removes only the changes you made in this browser and restores the approved public sample data.</p><div><button onClick={() => setConfirmReset(false)}>Keep my changes</button><button className="public-primary-action" onClick={() => { dispatch({ type: "demo/reset" }); setConfirmReset(false); goToPublicRoute("/"); }}>Reset demo</button></div></section></div>}
  </div>;
}

export function ClientPageHeader({ room, eyebrow, title, description, actions }: { room: PublicRoom; eyebrow: string; title: string; description: string; actions?: ReactNode }) {
  const [roomImage, setRoomImage] = useState(room === "living-room" ? livingRoomImage : "");
  useEffect(() => {
    if (room === "living-room") return;
    let current = true;
    const load = room === "study" || room === "workshop" ? import("../../assets/rooms/study-v2.webp")
      : room === "journal" ? import("../../assets/rooms/kitchen-v2.webp")
        : room === "mirror" ? import("../../assets/rooms/bedroom-v2.webp")
          : import("../../assets/rooms/archive-room-v2.webp");
    load.then((module) => { if (current) setRoomImage(module.default); });
    return () => { current = false; };
  }, [room]);
  return <header className={`public-room-header ${room === "living-room" ? "is-living-room" : "is-compact"}`} data-room={room}>
    <div className="public-room-copy"><p>{room === "living-room" && <span className="public-presence-dot" aria-hidden="true" />}{eyebrow}</p><h1>{title}</h1><span>{description}</span>{actions && <div className="public-room-actions">{actions}</div>}</div>
    <figure>{roomImage ? (<img src={roomImage} alt="" loading={room === "living-room" ? "eager" : "lazy"} />) : (<span className="public-image-placeholder" />)}</figure>
  </header>;
}

export function StatusText({ value }: { value: string }) {
  const labels: Record<string, string> = {
    active: "In focus", needs_continuity: "Keep warm", paused: "Resting", human_only: "Yours only", archived: "Hidden",
    needs_decision: "Needs a decision", continuity: "Kept alive", inbox: "Inbox", queued: "Queued", in_progress: "In progress",
    ready_for_review: "Ready for review", completed: "Completed", pending: "Needs review", awaiting_check_in: "Ready to reflect",
    saved: "Saved", approved: "Approved", "assumption-dependent": "Changes with your inputs",
  };
  return <span className="public-status" data-status={value}>{labels[value] ?? value.replaceAll("_", " ")}</span>;
}

export function ObjectLink({ route, children, onBeforeNavigate }: { route: string; children: ReactNode; onBeforeNavigate?: () => void }) {
  return <a href={route} onClick={(event) => { event.preventDefault(); onBeforeNavigate?.(); goToPublicRoute(route); }}>{children}</a>;
}
