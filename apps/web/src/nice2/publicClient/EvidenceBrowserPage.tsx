import { useEffect, useMemo, useState } from "react";
import { selectCurrentDecisionEvidence, type EvidenceKind } from "../nice2PublicClientState";
import { usePublicDemoStore } from "../nice2PublicDemoStore";
import { ClientPageHeader, ObjectLink, StatusText } from "./PublicClientFrame";
import { EvidenceDetailPanel } from "./EvidenceDetailPanel";
import { goToPublicRoute } from "./publicNavigation";

const kinds: Array<EvidenceKind | "All"> = ["All", "Fact", "Self-interpretation", "Observed behavior", "Hypothesis", "Counterevidence"];

export function EvidenceBrowserPage() {
  const { state } = usePublicDemoStore();
  const requestedId = new URLSearchParams(window.location.search).get("evidence");
  const requestedExists = requestedId ? state.evidenceObjects.some((item) => item.id === requestedId) : true;
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<EvidenceKind | "All">("All");
  const [threadId, setThreadId] = useState("all");
  const [projectId, setProjectId] = useState("all");
  const [usedOnly, setUsedOnly] = useState(false);
  const [browserOpen, setBrowserOpen] = useState(Boolean(requestedId && requestedExists));
  const [selectedId, setSelectedId] = useState(requestedExists && requestedId ? requestedId : state.evidenceObjects[0].id);

  const filtered = useMemo(() => state.evidenceObjects.filter((item) => {
    const matchesQuery = !query || `${item.title} ${item.content} ${item.source}`.toLowerCase().includes(query.toLowerCase());
    const matchesCurrentDecision = !usedOnly || state.activeScenario.output.evidenceIds.includes(item.id);
    return matchesQuery && matchesCurrentDecision && (kind === "All" || item.kind === kind) && (threadId === "all" || item.lifeThreadIds.includes(threadId)) && (projectId === "all" || item.projectIds.includes(projectId));
  }), [state.evidenceObjects, state.activeScenario.output.evidenceIds, query, kind, threadId, projectId, usedOnly]);
  const selected = state.evidenceObjects.find((item) => item.id === selectedId) ?? filtered[0] ?? state.evidenceObjects[0];

  function selectEvidence(id: string) {
    setSelectedId(id);
    setBrowserOpen(true);
    goToPublicRoute(`/vault?evidence=${encodeURIComponent(id)}`);
  }

  function openWithFilter(next: { kind?: EvidenceKind | "All"; projectId?: string }) {
    if (next.kind) setKind(next.kind);
    if (next.projectId) setProjectId(next.projectId);
    setUsedOnly(false);
    setBrowserOpen(true);
  }

  function showCurrentDecisionEvidence() {
    const ids = selectCurrentDecisionEvidence(state).map((item) => item.id);
    setQuery("");
    setKind("All");
    setThreadId("all");
    setProjectId("all");
    setUsedOnly(true);
    setBrowserOpen(true);
    if (ids[0]) setSelectedId(ids[0]);
  }

  useEffect(() => {
    const syncFromUrl = () => {
      const id = new URLSearchParams(window.location.search).get("evidence");
      if (id && state.evidenceObjects.some((item) => item.id === id)) {
        setSelectedId(id);
        setBrowserOpen(true);
      }
    };
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, [state.evidenceObjects]);

  return <div className="public-client-page">
    <ClientPageHeader room="library" eyebrow="Evidence / Library" title="See what Nice2 is using." description="Begin with the evidence that matters now. Open the full library only when you want to inspect provenance, contradictions or scope." actions={<ObjectLink route="/console-demo">Open governance Console</ObjectLink>} />
    {!requestedExists && <p className="public-invalid-link" role="status">That evidence item is no longer available. Showing the featured public evidence instead.</p>}

    <section className="public-vault-landing" aria-label="Evidence overview">
      <article><small>Featured evidence</small><h2>{state.evidenceObjects[0].title}</h2><p>{state.evidenceObjects[0].content}</p><button onClick={() => selectEvidence(state.evidenceObjects[0].id)}>Open evidence</button></article>
      <article><small>Recently used</small><strong>{state.activeScenario.output.evidenceIds.length} items informed the current decision</strong><button onClick={showCurrentDecisionEvidence}>Show them</button></article>
      <article><small>Contradictions</small><strong>{state.snapshot.contradictions} preserved tensions</strong><button onClick={() => openWithFilter({ kind: "Counterevidence" })}>Inspect contradictions</button></article>
      <article><small>Needs review</small><strong>{state.snapshot.pendingCandidates} candidate understanding</strong><ObjectLink route="/console-demo?room=study">Review in Console</ObjectLink></article>
    </section>

    <div className="public-vault-browser-launch"><div><small>{state.evidenceObjects.length} reviewable objects</small><h2>Need the full evidence library?</h2><p>Search approved public evidence and clearly labeled synthetic fixtures without mixing them together.</p></div><button className="public-primary-action" onClick={() => setBrowserOpen((value) => !value)} aria-expanded={browserOpen}>{browserOpen ? "Close evidence browser" : "Browse all evidence"}</button></div>

    {browserOpen && <section className="public-evidence-browser" aria-label="Public evidence browser">
      <aside className="public-evidence-filters">
        <header><p>Search and filters</p><h2>Evidence Browser</h2></header>
        <label>Search<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search evidence" /></label>
        <label>Type<select value={kind} onChange={(event) => setKind(event.target.value as EvidenceKind | "All")}>{kinds.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Life Thread<select value={threadId} onChange={(event) => setThreadId(event.target.value)}><option value="all">All Life Threads</option>{state.lifeThreads.map((thread) => <option key={thread.id} value={thread.id}>{thread.name}</option>)}</select></label>
        <label>Project<select value={projectId} onChange={(event) => setProjectId(event.target.value)}><option value="all">All Projects</option>{state.projects.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}</select></label>
        <details><summary>How the library is separated</summary><p>Approved public evidence and synthetic demo fixtures keep distinct source and review labels.</p></details>
        <button onClick={() => { setQuery(""); setKind("All"); setThreadId("all"); setProjectId("all"); setUsedOnly(false); }}>Clear filters</button>
      </aside>

      <div className="public-evidence-list" aria-label={`${filtered.length} evidence objects`}>
        <header><strong>{filtered.length} objects</strong><span>{usedOnly ? "Used by the current decision" : "Facts and hypotheses remain separate"}</span></header>
        {filtered.map((item) => <button key={item.id} aria-pressed={item.id === selected.id} className={item.id === selected.id ? "is-active" : ""} onClick={() => selectEvidence(item.id)}><div><small>{item.kind}</small><strong>{item.title}</strong><span>{item.content}</span></div><StatusText value={item.reviewStatus} /></button>)}
        {!filtered.length && <p className="public-empty-state">No evidence matches these filters.</p>}
      </div>

      <EvidenceDetailPanel item={selected} state={state} showActions />
    </section>}
  </div>;
}
