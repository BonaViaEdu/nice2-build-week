import { useEffect, useState } from "react";
import { Nice2Operator } from "../Nice2Operator";
import { ConsoleDemo } from "./ConsoleDemo";
import { Nice2Frame } from "./Nice2Frame";
import { DemoStudioPage, LifeThreadsPage, LoopPage, MirrorPage, ScenarioPage, VaultPage } from "./Nice2Pages";
import { PublicDemoStoreProvider } from "./nice2PublicDemoStore";
import { EvidenceBrowserPage } from "./publicClient/EvidenceBrowserPage";
import { GovernanceConsolePage } from "./publicClient/GovernanceConsolePage";
import { LifeThreadsPage as PublicLifeThreadsPage } from "./publicClient/LifeThreadsPage";
import { LivingRoomPage } from "./publicClient/LivingRoomPage";
import { PublicClientFrame } from "./publicClient/PublicClientFrame";
import { RealityLoopPage } from "./publicClient/RealityLoopPage";
import { ScenarioBuilderPage } from "./publicClient/ScenarioBuilderPage";
import { SelfPage } from "./publicClient/SelfPage";
import { StudioWorkbenchPage } from "./publicClient/StudioWorkbenchPage";
import "./publicClient/publicClient.css";

const DEMO_MODE = import.meta.env.VITE_NICE2_DEMO_MODE === "1";

if (!DEMO_MODE) {
  document.documentElement.lang = "zh-CN";
  document.title = "阿丽娜控制台";
  document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.setAttribute(
    "href",
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%23271f1a'/%3E%3Ctext x='32' y='43' text-anchor='middle' font-size='34' fill='%23f5ead9'%3E%E5%AE%B6%3C/text%3E%3C/svg%3E",
  );
  document.querySelectorAll('meta[name="description"], meta[property^="og:"], meta[name="twitter:card"]').forEach((element) => element.remove());
}

function normalizedPath(pathname: string) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/") return DEMO_MODE ? "/" : "/studio";
  return clean;
}

function PublicClientRouter({ path }: { path: string }) {
  if (path === "/console-demo") return <GovernanceConsolePage />;
  const page = path === "/scenario" ? <ScenarioBuilderPage />
    : path === "/studio" ? <StudioWorkbenchPage />
      : path === "/loop" || path === "/feedback" ? <RealityLoopPage />
        : path === "/mirror" ? <SelfPage />
          : path === "/life-threads" ? <PublicLifeThreadsPage />
            : path === "/vault" ? <EvidenceBrowserPage />
              : <LivingRoomPage />;
  return <PublicClientFrame activePath={path}>{page}</PublicClientFrame>;
}

export function Nice2App() {
  const [path, setPath] = useState(() => normalizedPath(window.location.pathname));
  useEffect(() => {
    const sync = () => setPath(normalizedPath(window.location.pathname));
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  if (DEMO_MODE) return <PublicDemoStoreProvider><PublicClientRouter path={path} /></PublicDemoStoreProvider>;

  if (path === "/console-demo") return <ConsoleDemo />;
  if (path === "/studio" && !DEMO_MODE) return <Nice2Operator />;

  const page = path === "/life-threads" ? <LifeThreadsPage />
    : path === "/scenario" ? <ScenarioPage demoMode={DEMO_MODE} />
      : path === "/studio" ? <DemoStudioPage />
        : path === "/loop" || path === "/feedback" ? <LoopPage demoMode={DEMO_MODE} />
          : path === "/vault" ? <VaultPage />
            : <MirrorPage />;

  return <Nice2Frame activePath={path} demoMode={DEMO_MODE}>{page}</Nice2Frame>;
}
