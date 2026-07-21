import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { selectCanContinueWithoutYou, selectHomeNextMove, selectNeedsYou } from "../nice2PublicClientState";
import { usePublicDemoStore } from "../nice2PublicDemoStore";
import { ClientPageHeader, ObjectLink, StatusText } from "./PublicClientFrame";
import { goToPublicRoute } from "./publicNavigation";

export function LivingRoomPage() {
  const { state, dispatch } = usePublicDemoStore();
  const needsYou = selectNeedsYou(state);
  const canContinue = selectCanContinueWithoutYou(state);
  const nextMove = selectHomeNextMove(state);
  const checkIns = state.outcomes.filter((outcome) => outcome.status === "awaiting_check_in");
  const warmThread = state.lifeThreads.find((thread) => thread.status === "needs_continuity");
  const preparedWork = state.delegations.find((task) => task.status === "ready_for_review" || task.status === "completed");
  const latestActivity = state.auditEvents.at(-1);
  const [competingAttention, setCompetingAttention] = useState("");

  function thinkItThrough() {
    const happening = competingAttention.trim();
    if (!happening) return;
    dispatch({ type: "scenario/update", patch: { happening } });
    goToPublicRoute("/scenario");
  }

  const attentionEntry = <div className="public-hero-attention">
    <label htmlFor="competing-attention">What is competing for your attention today?</label>
    <div><input id="competing-attention" value={competingAttention} onChange={(event) => setCompetingAttention(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") thinkItThrough(); }} placeholder="A deadline, family time, a project I do not want to lose…" /><button className="public-primary-action" disabled={!competingAttention.trim()} onClick={thinkItThrough}>Open the decision room</button></div>
    <small>Your note is saved for context. You choose the validated decision path in the Study.</small>
  </div>;

  return <div className="public-client-page public-home-page">
    <ClientPageHeader room="living-room" eyebrow="Living Room" title="Welcome home, Alina." description="See what needs your judgment, what is already being prepared and what changed while you were away." actions={attentionEntry} />

    <section className="public-next-move" aria-labelledby="next-move-title">
      <div><p>Your next move</p><span>{nextMove?.supportingLabel ?? "Nothing urgent needs you right now"}</span></div>
      <h2 id="next-move-title">{nextMove?.title ?? "Choose what deserves your attention next."}</h2>
      <p>{nextMove?.supportingCopy ?? "The rest of the house remains available when you are ready."}</p>
      {nextMove && <ObjectLink route={nextMove.route}>{nextMove.ctaLabel}<ArrowRight aria-hidden="true" /></ObjectLink>}
    </section>

    <div className="public-home-focus-grid">
      <section className="public-object-section public-needs-you" aria-labelledby="needs-you-title">
        <header><div><p>Needs You</p><h2 id="needs-you-title">Waiting for your judgment</h2></div><span>{needsYou.length} items</span></header>
        <div className="public-attention-list">
          {needsYou.slice(1, 4).map((item) => <ObjectLink key={`${item.kind}-${item.id}`} route={item.route}><article><div><strong>{item.title}</strong><small>{item.supportingLabel}</small></div><ArrowRight aria-hidden="true" /></article></ObjectLink>)}
          {needsYou.length <= 1 && <p className="public-empty-state">Your next move is the only item waiting for you.</p>}
        </div>
      </section>

      <section className="public-object-section public-can-continue" aria-labelledby="continue-title">
        <header><div><p>Nice2 is handling</p><h2 id="continue-title">Prepared work in motion</h2></div><ObjectLink route="/studio">Open Workshop</ObjectLink></header>
        <div className="public-work-list">
          {canContinue.slice(0, 3).map((task) => <ObjectLink key={task.id} route={`/studio?task=${task.id}`}><article><div><strong>{task.title}</strong><small>{state.projects.find((project) => project.id === task.projectId)?.title}</small></div><StatusText value={task.status} /></article></ObjectLink>)}
          {!canContinue.length && <p className="public-empty-state">No bounded preparation is active.</p>}
        </div>
      </section>
    </div>

    <details className="public-around-house">
      <summary><div><p>Around the house</p><h2>Projects, threads and recent changes</h2></div><span>Open the quieter parts of your residence</span></summary>
      <div className="public-around-house-content">
        <section className="public-house-kept-warm" aria-labelledby="kept-warm-title"><header><p>The house kept warm</p><h2 id="kept-warm-title">While you were away</h2></header><div>
          <article><small>Preparation ready</small><strong>{preparedWork?.title ?? "No new preparation"}</strong><span>{preparedWork ? "Waiting for your review" : "The Workshop is quiet"}</span></article>
          <article><small>Decision waiting</small><strong>{nextMove?.title ?? "Nothing urgent"}</strong><span>{nextMove?.supportingLabel ?? "You are caught up"}</span></article>
          <article><small>Thread needing continuity</small><strong>{warmThread?.name ?? "All active threads are held"}</strong><span>{warmThread?.continuityActions.at(-1) ?? "No continuity repair is needed"}</span></article>
        </div></section>

        <section className="public-object-section public-projects" aria-labelledby="projects-title">
          <header><div><p>Active Projects</p><h2 id="projects-title">Work that is alive now</h2></div><span>Life Threads provide context; projects hold the work.</span></header>
          <div className="public-project-list">{state.projects.map((project) => <article key={project.id}>
            <header><div><small>{project.linkedLifeThreadIds.map((id) => state.lifeThreads.find((thread) => thread.id === id)?.name).filter(Boolean).slice(0, 2).join(" · ")}</small><h3>{project.title}</h3></div><StatusText value={project.status} /></header>
            <p>{project.currentGoal}</p><dl><div><dt>Only you</dt><dd>{project.nextHumanAction}</dd></div><div><dt>Can be prepared</dt><dd>{project.nextDelegableAction}</dd></div></dl>
            <footer><span>{project.recentActivity}</span><ObjectLink route="/scenario" onBeforeNavigate={() => dispatch({ type: "scenario/update", patch: { projectId: project.id } })}>Decide next step</ObjectLink></footer>
          </article>)}</div>
        </section>

        <div className="public-home-lower-grid">
          <section className="public-object-section"><header><div><p>Life Threads</p><h2>What to hold this season</h2></div><ObjectLink route="/life-threads">Open Life Threads</ObjectLink></header><div className="public-compact-list">{state.lifeThreads.filter((thread) => thread.status !== "archived").slice(0, 4).map((thread) => <ObjectLink route={`/life-threads?thread=${thread.id}`} key={thread.id}><article><strong>{thread.name}</strong><StatusText value={thread.status} /></article></ObjectLink>)}</div></section>
          <section className="public-object-section"><header><div><p>Reality Check-ins</p><h2>What happened after the plan?</h2></div><ObjectLink route="/loop">Open Journal Room</ObjectLink></header>{checkIns.length ? <div className="public-compact-list">{checkIns.slice(0, 3).map((outcome) => <ObjectLink route={`/loop?outcome=${outcome.id}`} key={outcome.id}><article><div><strong>{state.projects.find((project) => project.id === outcome.projectId)?.title}</strong><small>{outcome.whatHappened}</small></div><ArrowRight aria-hidden="true" /></article></ObjectLink>)}</div> : <p className="public-empty-state">No check-ins are waiting.</p>}</section>
        </div>
        <section className="public-recent-change"><div><small>Most recent change</small><strong>{latestActivity?.detail ?? "Public baseline loaded."}</strong></div><span>{latestActivity?.at ?? state.demoMetadata.lastActivity}</span></section>
        <section className="public-trust-strip is-quiet" aria-label="Trust and authority"><div><small>Current understanding</small><strong>{state.snapshot.version}</strong></div><div><small>Waiting for your review</small><strong>{state.snapshot.pendingCandidates}</strong></div><div><small>Outside actions allowed</small><strong>{state.snapshot.effectiveAuthority}</strong></div><div><small>Changes saved</small><strong>{state.auditEvents.length} in this demo</strong></div></section>
      </div>
    </details>
  </div>;
}
