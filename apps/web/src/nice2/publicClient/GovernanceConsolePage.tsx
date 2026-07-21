import { useEffect, useMemo, useState } from "react";
import { authorityDimensions, governanceDemo } from "../../demo/nice2PublicDemo";
import { evidenceGovernanceGroup, type EvidenceGovernanceGroup, type EvidenceKind } from "../nice2PublicClientState";
import { usePublicDemoStore } from "../nice2PublicDemoStore";
import { EvidenceDetailPanel } from "./EvidenceDetailPanel";
import { ObjectLink, StatusText } from "./PublicClientFrame";
import { goToPublicRoute } from "./publicNavigation";

type ConsoleRoom = "foyer" | "library" | "study" | "portrait" | "archive" | "security";
const roomLabels: Array<{ id: ConsoleRoom; label: string; purpose: string }> = [
  { id: "foyer", label: "Foyer", purpose: "Dashboard" },
  { id: "library", label: "Library", purpose: "Sources and evidence" },
  { id: "study", label: "Study", purpose: "Candidate review" },
  { id: "portrait", label: "Portrait Hall", purpose: "Confirmed records" },
  { id: "archive", label: "Archive", purpose: "History and rollback" },
  { id: "security", label: "Security Desk", purpose: "Authority and audit" },
];
const evidenceGroups: EvidenceGovernanceGroup[] = ["Approved public", "Provisional hypotheses", "Counterevidence", "Synthetic demo fixtures", "Reality outcomes"];
const evidenceKinds: Array<EvidenceKind | "All types"> = ["All types", "Fact", "Self-interpretation", "Observed behavior", "Hypothesis", "Counterevidence"];

function initialRoom(): ConsoleRoom {
  const room = new URLSearchParams(window.location.search).get("room");
  return roomLabels.some((item) => item.id === room) ? room as ConsoleRoom : "foyer";
}

export function GovernanceConsolePage() {
  const { state, dispatch, toast, dismissToast } = usePublicDemoStore();
  const params = new URLSearchParams(window.location.search);
  const requestedCandidate = params.get("candidate");
  const requestedEvidence = params.get("evidence");
  const requestedEvidenceExists = requestedEvidence ? state.evidenceObjects.some((item) => item.id === requestedEvidence) : true;
  const [room, setRoom] = useState<ConsoleRoom>(initialRoom);
  const [rollbackPreview, setRollbackPreview] = useState(false);
  const [message, setMessage] = useState("");
  const [candidateDrafts, setCandidateDrafts] = useState<Record<string, string>>(() => Object.fromEntries(state.candidateReviews.map((candidate) => [candidate.id, candidate.statement])));
  const [evidenceQuery, setEvidenceQuery] = useState("");
  const [evidenceGroup, setEvidenceGroup] = useState<EvidenceGovernanceGroup | "All groups">("All groups");
  const [evidenceKind, setEvidenceKind] = useState<EvidenceKind | "All types">("All types");
  const [evidenceReview, setEvidenceReview] = useState("All review states");
  const [selectedEvidenceId, setSelectedEvidenceId] = useState(requestedEvidenceExists && requestedEvidence ? requestedEvidence : state.evidenceObjects[0].id);

  useEffect(() => {
    setCandidateDrafts((previous) => {
      const next = { ...previous };
      state.candidateReviews.forEach((candidate) => { if (!(candidate.id in next)) next[candidate.id] = candidate.statement; });
      return next;
    });
  }, [state.candidateReviews]);

  useEffect(() => {
    const syncFromUrl = () => {
      const nextParams = new URLSearchParams(window.location.search);
      setRoom(initialRoom());
      const evidenceId = nextParams.get("evidence");
      if (evidenceId && state.evidenceObjects.some((item) => item.id === evidenceId)) setSelectedEvidenceId(evidenceId);
    };
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, [state.evidenceObjects]);

  const reviewStates = useMemo(() => ["All review states", ...new Set(state.evidenceObjects.map((item) => item.reviewStatus))], [state.evidenceObjects]);
  const filteredEvidence = useMemo(() => state.evidenceObjects.filter((item) => {
    const queryMatch = !evidenceQuery.trim() || `${item.title} ${item.content} ${item.source} ${item.truthLayer}`.toLowerCase().includes(evidenceQuery.trim().toLowerCase());
    return queryMatch
      && (evidenceGroup === "All groups" || evidenceGovernanceGroup(item) === evidenceGroup)
      && (evidenceKind === "All types" || item.kind === evidenceKind)
      && (evidenceReview === "All review states" || item.reviewStatus === evidenceReview);
  }), [state.evidenceObjects, evidenceQuery, evidenceGroup, evidenceKind, evidenceReview]);
  const selectedEvidence = state.evidenceObjects.find((item) => item.id === selectedEvidenceId) ?? filteredEvidence[0] ?? state.evidenceObjects[0];

  function openRoom(next: ConsoleRoom) {
    setRoom(next);
    goToPublicRoute(`/console-demo?room=${next}`);
  }

  function openEvidence(id: string) {
    setSelectedEvidenceId(id);
    setRoom("library");
    goToPublicRoute(`/console-demo?room=library&evidence=${encodeURIComponent(id)}`);
  }

  function review(candidateId: string, decision: "approve" | "edit" | "reject" | "defer") {
    const editedStatement = candidateDrafts[candidateId]?.trim();
    if (decision === "edit" && !editedStatement) {
      setMessage("An edited version cannot be empty. The original candidate is unchanged.");
      return;
    }
    dispatch({ type: "candidate/review", candidateId, decision, editedStatement: decision === "edit" ? editedStatement : undefined });
    setMessage(decision === "defer" ? "Candidate deferred. It remains in Needs review and can be reopened at any time." : "Review recorded. Snapshot, Portrait Hall and Audit now reflect the human decision.");
  }

  function resetDemo() {
    if (!window.confirm("Reset all public demo changes in this browser?")) return;
    dispatch({ type: "demo/reset" });
    setMessage("Governance demo reset to the approved public baseline.");
  }

  return <div className="public-console-shell">
    <a className="public-skip-link" href="#console-main">Skip to Console content</a>
    <aside className="public-console-rail">
      <button className="public-console-back" onClick={() => goToPublicRoute("/vault")}>← Nice2 Evidence</button>
      <div className="public-console-brand"><strong>ALINA</strong><span>CONSOLE</span><small>SANITIZED PUBLIC CLIENT</small></div>
      <nav aria-label="Governance Console rooms">{roomLabels.map((item) => <button key={item.id} className={room === item.id ? "is-active" : ""} onClick={() => openRoom(item.id)}><strong>{item.label}</strong><small>{item.purpose}</small></button>)}</nav>
      <div className="public-console-boundary"><strong>Ephemeral governance simulation</strong><span>Browser-local state</span><span>Effective authority: 0</span><button onClick={resetDemo}>Reset governance demo</button></div>
    </aside>

    <main className="public-console-main" id="console-main">
      <header className="public-console-topbar">
        <div><small>{roomLabels.find((item) => item.id === room)?.purpose}</small><h1>{roomLabels.find((item) => item.id === room)?.label}</h1></div>
        <div><span>Snapshot</span><strong>{state.snapshot.version}</strong></div>
        <button className="public-console-reset-mobile" aria-label="Reset governance demo" onClick={resetDemo}>Reset</button>
      </header>
      {message && <p className="public-console-message" role="status">{message}</p>}

      {room === "foyer" && <section className="public-console-view">
        <header><p>Foyer</p><h2>What needs governance attention</h2><span>Four states are enough to understand what is pending, current and permitted.</span></header>
        <div className="public-console-metrics">{["Needs review", "Current Snapshot", "Recent change", "Effective authority"].map((label) => { const value = label === "Needs review" ? state.snapshot.pendingCandidates : label === "Current Snapshot" ? state.snapshot.version : label === "Recent change" ? state.auditEvents.at(-1)?.action.replaceAll("_", " ") : state.snapshot.effectiveAuthority; return <article key={label}><small>{label}</small><strong>{value}</strong></article>; })}</div>
        <details className="public-console-system-details"><summary>Open system details and recent activity</summary><section className="public-console-activity"><header><h3>Recent audit activity</h3><button onClick={() => openRoom("security")}>Open full audit</button></header>{state.auditEvents.slice(-5).reverse().map((event) => <article key={event.id}><span>{event.at}</span><div><strong>{event.action.replaceAll("_", " ")}</strong><p>{event.detail}</p></div></article>)}</section></details>
      </section>}

      {room === "library" && <section className="public-console-view public-console-library-view">
        <header><p>Library</p><h2>Governed evidence</h2><span>Find an item in the index, then inspect its meaning, challenge and permitted use in one stable reading pane.</span></header>
        {!requestedEvidenceExists && <p className="public-invalid-link" role="status">That evidence link is no longer available. The first safe public item is selected instead.</p>}
        <div className="public-console-library-toolbar" aria-label="Evidence filters">
          <label>Search<input type="search" value={evidenceQuery} onChange={(event) => setEvidenceQuery(event.target.value)} placeholder="Search title, source or meaning" /></label>
          <label>Group<select value={evidenceGroup} onChange={(event) => setEvidenceGroup(event.target.value as EvidenceGovernanceGroup | "All groups")}><option>All groups</option>{evidenceGroups.map((group) => <option key={group}>{group}</option>)}</select></label>
          <label>Type<select value={evidenceKind} onChange={(event) => setEvidenceKind(event.target.value as EvidenceKind | "All types")}>{evidenceKinds.map((kind) => <option key={kind}>{kind}</option>)}</select></label>
          <label>Review<select value={evidenceReview} onChange={(event) => setEvidenceReview(event.target.value)}>{reviewStates.map((review) => <option key={review}>{review}</option>)}</select></label>
        </div>
        <div className="public-console-library-layout">
          <aside className="public-console-evidence-index" aria-label={`${filteredEvidence.length} evidence objects`}>
            <header><strong>{filteredEvidence.length} objects</strong><button onClick={() => { setEvidenceQuery(""); setEvidenceGroup("All groups"); setEvidenceKind("All types"); setEvidenceReview("All review states"); }}>Clear</button></header>
            {evidenceGroups.map((group) => { const items = filteredEvidence.filter((item) => evidenceGovernanceGroup(item) === group); return <section key={group}><h3>{group}<span>{items.length}</span></h3>{items.map((item) => <button key={item.id} aria-pressed={item.id === selectedEvidence.id} className={item.id === selectedEvidence.id ? "is-active" : ""} onClick={() => openEvidence(item.id)}><small>{item.kind}</small><strong>{item.title}</strong><span>{item.source}</span></button>)}{items.length === 0 && group === "Reality outcomes" && <p className="public-evidence-group-empty">No browser-local outcomes recorded.</p>}</section>; })}
            {!filteredEvidence.length && <p className="public-empty-state">No evidence matches these filters.</p>}
          </aside>
          <EvidenceDetailPanel item={selectedEvidence} state={state} />
        </div>
      </section>}

      {room === "study" && <section className="public-console-view">
        <header><p>Study</p><h2>Candidate review</h2><span>Human review is required before any browser-local demo record or Snapshot changes.</span></header>
        {requestedCandidate && !state.candidateReviews.some((candidate) => candidate.id === requestedCandidate) && <p className="public-invalid-link" role="status">That candidate is no longer available. Showing the current review queue.</p>}
        <div className="public-candidate-list">{state.candidateReviews.map((candidate) => { const actionable = candidate.status === "pending" || candidate.status === "deferred"; const draft = candidateDrafts[candidate.id] ?? candidate.statement; return <article key={candidate.id} className={requestedCandidate === candidate.id ? "is-deep-linked" : ""}><header><div><small>Candidate identity record</small><h3>{candidate.title}</h3></div><StatusText value={candidate.status} /></header><p>{candidate.editedStatement ?? candidate.statement}</p><dl><div><dt>Evidence</dt><dd>{candidate.evidenceIds.length ? candidate.evidenceIds.map((id) => { const evidence = state.evidenceObjects.find((item) => item.id === id); return evidence ? <ObjectLink key={id} route={`/console-demo?room=library&evidence=${encodeURIComponent(id)}`}>{evidence.title}</ObjectLink> : <span key={id}>{id}</span>; }) : "No linked Evidence"}</dd></div><div><dt>Counterevidence</dt><dd>{candidate.counterevidence}</dd></div></dl>{candidate.status === "deferred" && <p className="public-deferred-note">Deferred {candidate.deferredAt ?? "earlier"}. It remains actionable and included in Needs review.</p>}{actionable && <><label>Edit before approval<textarea value={draft} onChange={(event) => setCandidateDrafts({ ...candidateDrafts, [candidate.id]: event.target.value })} /></label><div className="public-choice-row public-candidate-actions"><button onClick={() => review(candidate.id, "approve")}>Approve original</button><button disabled={!draft.trim()} onClick={() => review(candidate.id, "edit")}>Approve edited version</button><button onClick={() => setCandidateDrafts({ ...candidateDrafts, [candidate.id]: candidate.statement })}>Cancel edits</button><button onClick={() => review(candidate.id, "reject")}>Reject</button><button disabled={candidate.status === "deferred"} onClick={() => review(candidate.id, "defer")}>{candidate.status === "deferred" ? "Deferred" : "Defer"}</button></div></>}</article>; })}</div>
      </section>}

      {room === "portrait" && <section className="public-console-view">
        <header><p>Portrait Hall</p><h2>Confirmed records and versions</h2><span>Confirmed public records remain versioned and separate from provisional Candidates.</span></header>
        <div className="public-record-list">{state.confirmedRecords.map((record, index) => <article key={record.id}><small>Confirmed record {String(index + 1).padStart(2, "0")}</small><h3>{record.title}</h3><p>{record.statement}</p><dl><div><dt>Snapshot</dt><dd>{record.snapshotVersion}</dd></div><div><dt>Review action</dt><dd>{record.reviewAction}</dd></div><div><dt>Confirmed</dt><dd>{record.confirmedAt}</dd></div></dl></article>)}</div>
      </section>}

      {room === "archive" && <section className="public-console-view">
        <header><p>Archive</p><h2>History, diff and rollback</h2><span>Preview a prior view without erasing current history.</span></header>
        <div className="public-archive-versions"><article><small>Historical version · v0.9</small><p>{governanceDemo.history.previous}</p></article><article><small>Current demo record · {state.snapshot.version}</small><p>{rollbackPreview ? governanceDemo.history.previous : governanceDemo.history.current}</p></article></div>
        <div className="public-version-diff"><small>Version diff</small>{governanceDemo.history.diff.map((line) => <code key={line}>{line}</code>)}</div>
        <button onClick={() => setRollbackPreview((value) => !value)}>{rollbackPreview ? "Restore current preview" : "Preview rollback to v0.9"}</button><p>No record is deleted. Rollback remains a view-only demonstration.</p>
      </section>}

      {room === "security" && <section className="public-console-view">
        <header><p>Security Desk</p><h2>Understanding is not authority</h2><span>Permissions remain separate, explicit and visible.</span></header>
        <div className="public-authority-grid">{authorityDimensions.map((item) => <article key={item.dimension}><header><strong>{item.dimension}</strong><StatusText value={item.state} /></header><p>{item.detail}</p></article>)}</div>
        <section className="public-console-audit"><h3>Audit events</h3>{state.auditEvents.slice().reverse().map((event) => <article key={event.id}><span>{event.at}</span><div><strong>{event.action}</strong><p>{event.objectType}: {event.detail}</p></div></article>)}</section>
      </section>}
    </main>
    {toast && <div className="public-toast" role="status"><span>{toast.message}</span>{toast.canUndo && state.lastUndo && <button onClick={() => dispatch({ type: "demo/undo" })}>Undo</button>}<button aria-label="Dismiss notification" onClick={dismissToast}>×</button></div>}
  </div>;
}
