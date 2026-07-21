import { useEffect, useMemo, useRef, useState } from "react";
import type { DelegationStatus } from "../nice2PublicClientState";
import { usePublicDemoStore } from "../nice2PublicDemoStore";
import { ClientPageHeader, ObjectLink, StatusText } from "./PublicClientFrame";
import { goToPublicRoute } from "./publicNavigation";

const columns: Array<{ value: DelegationStatus; label: string }> = [
  { value: "inbox", label: "Inbox" }, { value: "queued", label: "Queued" }, { value: "in_progress", label: "In progress" },
  { value: "ready_for_review", label: "Ready for review" }, { value: "completed", label: "Completed" },
];

export function StudioWorkbenchPage() {
  const { state, dispatch } = usePublicDemoStore();
  const requestedId = new URLSearchParams(window.location.search).get("task");
  const requestedExists = requestedId ? state.delegations.some((item) => item.id === requestedId) : true;
  const [selectedId, setSelectedId] = useState(requestedExists && requestedId ? requestedId : state.delegations.find((item) => item.status === "inbox")?.id ?? state.delegations.find((item) => item.status === "ready_for_review")?.id ?? state.delegations[0].id);
  const [filter, setFilter] = useState<DelegationStatus | "all">("all");
  const [replayStage, setReplayStage] = useState<"idle" | "checking" | "preparing" | "ready">("idle");
  const [createOpen, setCreateOpen] = useState(false);
  const createDialogRef = useRef<HTMLElement>(null);
  const [draft, setDraft] = useState({ title: "", requestedOutcome: "", projectId: state.projects[0].id });
  const selected = state.delegations.find((item) => item.id === selectedId) ?? state.delegations[0];
  const project = state.projects.find((item) => item.id === selected.projectId)!;
  const visibleTasks = useMemo(() => filter === "all" ? state.delegations.filter((item) => item.status !== "archived") : state.delegations.filter((item) => item.status === filter), [filter, state.delegations]);

  useEffect(() => {
    if (!createOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    createDialogRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setCreateOpen(false); };
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      previousFocus?.focus();
    };
  }, [createOpen]);

  useEffect(() => {
    const syncFromUrl = () => {
      const id = new URLSearchParams(window.location.search).get("task");
      if (id && state.delegations.some((item) => item.id === id)) setSelectedId(id);
    };
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, [state.delegations]);

  async function runReplay() {
    setReplayStage("checking");
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    setReplayStage("preparing");
    await new Promise((resolve) => window.setTimeout(resolve, 650));
    dispatch({ type: "delegation/runReplay", taskId: selected.id });
    setReplayStage("ready");
  }
  function selectTask(id: string) {
    setSelectedId(id);
    setReplayStage("idle");
    goToPublicRoute(`/studio?task=${encodeURIComponent(id)}`);
  }

  function reflectOnOutcome() {
    const outcomeId = state.outcomes.find((item) => item.delegationId === selected.id)?.id ?? `outcome-${selected.id}`;
    dispatch({ type: "delegation/sendToLoop", taskId: selected.id });
    goToPublicRoute(`/loop?outcome=${encodeURIComponent(outcomeId)}`);
  }

  function createTask() {
    if (!draft.title.trim() || !draft.requestedOutcome.trim()) return;
    const nextId = `task-local-${String(state.delegations.filter((item) => item.id.startsWith("task-local-")).length + 1).padStart(3, "0")}`;
    dispatch({ type: "delegation/create", task: { ...draft, title: draft.title.trim(), requestedOutcome: draft.requestedOutcome.trim(), contextUsed: ["Public demo project context"], permission: "Draft preparation only" } });
    setSelectedId(nextId);
    setCreateOpen(false);
    setDraft({ title: "", requestedOutcome: "", projectId: state.projects[0].id });
  }

  return <div className="public-client-page">
    <ClientPageHeader room="workshop" eyebrow="Delegate / Workshop" title="Prepare work. Keep the judgment." description="Every task has a visible boundary, a reviewable artifact and a human decision." actions={<button className="public-header-button" onClick={() => setCreateOpen(true)}>Create a bounded task</button>} />
    {!requestedExists && <p className="public-invalid-link" role="status">That task is no longer in this demo. Showing the most relevant available task instead.</p>}

    <section className="public-studio-board" aria-labelledby="studio-board-title">
      <header><div><p>Digital work</p><h2 id="studio-board-title">From request to your review</h2></div><div className="public-replay-key"><strong>Validated replay</strong><span>Fixed sample path · No outside action</span></div></header>
      <div className="public-studio-tabs" role="tablist" aria-label="Filter digital work"><button role="tab" aria-selected={filter === "all"} className={filter === "all" ? "is-active" : ""} onClick={() => setFilter("all")}>All <span>{state.delegations.filter((item) => item.status !== "archived").length}</span></button>{columns.map((column) => <button role="tab" aria-selected={filter === column.value} key={column.value} className={filter === column.value ? "is-active" : ""} onClick={() => setFilter(column.value)}>{column.label} <span>{state.delegations.filter((item) => item.status === column.value).length}</span></button>)}</div>
      <div className="public-studio-layout">
        <div className="public-task-list" aria-label="Digital work items">{visibleTasks.map((task) => <button key={task.id} aria-pressed={task.id === selected.id} className={task.id === selected.id ? "is-active" : ""} onClick={() => selectTask(task.id)}><div><small>{state.projects.find((item) => item.id === task.projectId)?.title}</small><strong>{task.title}</strong><span>{task.requestedOutcome}</span></div><StatusText value={task.status} /></button>)}{!visibleTasks.length && <p className="public-empty-state">No work is in this stage.</p>}</div>

        <article className="public-task-detail" aria-live="polite">
          <header><div><small>{selected.replayLabel}</small><h3>{selected.title}</h3><p>{project.title}</p></div><StatusText value={selected.status} /></header>
          <p className="public-task-outcome">{selected.requestedOutcome}</p>
          {(selected.status === "inbox" || selected.status === "queued" || selected.status === "in_progress") && <section className="public-replay-runner"><div className="public-replay-progress" data-stage={replayStage}><span>Check scope</span><span>Prepare sample</span><span>Ready for review</span></div><button className="public-primary-action" disabled={replayStage === "checking" || replayStage === "preparing"} onClick={runReplay}>{replayStage === "checking" ? "Checking the boundary…" : replayStage === "preparing" ? "Preparing the validated result…" : "Run validated replay"}</button><small>This follows a fixed sample path. It does not call a live model or take an outside action.</small></section>}
          {(selected.status === "ready_for_review" || selected.status === "completed" || replayStage === "ready") && <section className="public-prepared-artifact" aria-labelledby="artifact-title"><header><div><small>Prepared artifact</small><h4 id="artifact-title">{selected.artifact.title}</h4></div><StatusText value="ready_for_review" /></header><p>{selected.artifact.summary}</p><ol>{selected.artifact.items.map((item) => <li key={item.label}><div><span>{item.severity ?? item.owner}</span><strong>{item.label}</strong></div><p>{item.detail}</p><footer><small>Owner</small><span>{item.owner}</span><small>Evidence</small><span>{item.evidence}</span></footer></li>)}</ol></section>}
          <details className="public-system-details"><summary>Scope and safeguards</summary><dl><div><dt>Context used</dt><dd>{selected.contextUsed.join("; ")}</dd></div><div><dt>Permission</dt><dd>{selected.permission}</dd></div><div><dt>Prepared result</dt><dd>{selected.result}</dd></div><div><dt>Outside action</dt><dd>None</dd></div><div><dt>Identity change</dt><dd>Requires a separate human review</dd></div></dl></details>
          <div className="public-task-actions">{selected.status === "ready_for_review" && <><button className="public-primary-action" onClick={() => dispatch({ type: "delegation/review", taskId: selected.id, decision: "approve" })}>Approve result</button><button onClick={() => dispatch({ type: "delegation/review", taskId: selected.id, decision: "revision" })}>Ask for revision</button></>}{selected.status === "completed" && <><button className="public-primary-action" onClick={reflectOnOutcome}>Reflect on the outcome</button><button onClick={() => dispatch({ type: "delegation/archive", taskId: selected.id })}>Archive</button></>}<ObjectLink route="/scenario" onBeforeNavigate={() => dispatch({ type: "scenario/update", patch: { projectId: selected.projectId } })}>Return to decision</ObjectLink></div>
        </article>
      </div>
    </section>

    {createOpen && <div className="public-modal-backdrop" role="presentation" onMouseDown={() => setCreateOpen(false)}><section ref={createDialogRef} className="public-confirm-dialog public-task-dialog" role="dialog" aria-modal="true" aria-labelledby="create-task-title" tabIndex={-1} onMouseDown={(event) => event.stopPropagation()}><small>Browser-local task</small><h2 id="create-task-title">Create a bounded task</h2><label>Project<select value={draft.projectId} onChange={(event) => setDraft({ ...draft, projectId: event.target.value })}>{state.projects.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label><label>Task name<input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label><label>What should be prepared?<textarea value={draft.requestedOutcome} onChange={(event) => setDraft({ ...draft, requestedOutcome: event.target.value })} /></label><p>No email, publication, identity change or other external action is permitted.</p><div><button onClick={() => setCreateOpen(false)}>Cancel</button><button className="public-primary-action" disabled={!draft.title.trim() || !draft.requestedOutcome.trim()} onClick={createTask}>Create task</button></div></section></div>}
  </div>;
}
