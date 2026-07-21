import { lazy, Suspense, useEffect, useState } from "react";
import { PublicDemoStoreProvider } from "./nice2PublicDemoStore";
import { LivingRoomPage } from "./publicClient/LivingRoomPage";
import { PublicClientFrame } from "./publicClient/PublicClientFrame";
import { PUBLIC_NAVIGATION_EVENT } from "./publicClient/publicNavigation";

const ScenarioBuilderPage = lazy(() => import("./publicClient/ScenarioBuilderPage").then((module) => ({ default: module.ScenarioBuilderPage })));
const StudioWorkbenchPage = lazy(() => import("./publicClient/StudioWorkbenchPage").then((module) => ({ default: module.StudioWorkbenchPage })));
const RealityLoopPage = lazy(() => import("./publicClient/RealityLoopPage").then((module) => ({ default: module.RealityLoopPage })));
const SelfPage = lazy(() => import("./publicClient/SelfPage").then((module) => ({ default: module.SelfPage })));
const LifeThreadsPage = lazy(() => import("./publicClient/LifeThreadsPage").then((module) => ({ default: module.LifeThreadsPage })));
const EvidenceBrowserPage = lazy(() => import("./publicClient/EvidenceBrowserPage").then((module) => ({ default: module.EvidenceBrowserPage })));
const GovernanceConsolePage = lazy(() => import("./publicClient/GovernanceConsolePage").then((module) => ({ default: module.GovernanceConsolePage })));

function normalizedPath(pathname: string) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return ["/", "/scenario", "/studio", "/loop", "/feedback", "/mirror", "/life-threads", "/vault", "/console-demo"].includes(clean) ? clean : "/";
}

function RouteLoading() {
  return <div className="public-route-loading" role="status"><span />Opening the room…</div>;
}

function PublicClientRouter({ path }: { path: string }) {
  if (path === "/console-demo") return <Suspense fallback={<RouteLoading />}><GovernanceConsolePage /></Suspense>;
  const page = path === "/scenario" ? <ScenarioBuilderPage />
    : path === "/studio" ? <StudioWorkbenchPage />
      : path === "/loop" || path === "/feedback" ? <RealityLoopPage />
        : path === "/mirror" ? <SelfPage />
          : path === "/life-threads" ? <LifeThreadsPage />
            : path === "/vault" ? <EvidenceBrowserPage />
              : <LivingRoomPage />;
  return <PublicClientFrame activePath={path}><Suspense fallback={<RouteLoading />}>{page}</Suspense></PublicClientFrame>;
}

export function PublicClientApp() {
  const [path, setPath] = useState(() => normalizedPath(window.location.pathname));
  useEffect(() => {
    const sync = () => setPath(normalizedPath(window.location.pathname));
    window.addEventListener("popstate", sync);
    window.addEventListener(PUBLIC_NAVIGATION_EVENT, sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener(PUBLIC_NAVIGATION_EVENT, sync);
    };
  }, []);
  return <PublicDemoStoreProvider><PublicClientRouter path={path} /></PublicDemoStoreProvider>;
}
