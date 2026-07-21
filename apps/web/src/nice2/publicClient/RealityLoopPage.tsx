import { useEffect, useState } from "react";
import type { Outcome } from "../nice2PublicClientState";
import { usePublicDemoStore } from "../nice2PublicDemoStore";
import { ClientPageHeader, ObjectLink, StatusText } from "./PublicClientFrame";

export function RealityLoopPage() {
  const { state, dispatch } = usePublicDemoStore();
  const available = state.outcomes.filter((item) => item.status === "awaiting_check_in");
  const requestedId = new URLSearchParams(window.location.search).get("outcome");
  const requestedExists = requestedId ? state.outcomes.some((item) => item.id === requestedId) : true;
  const [selectedId, setSelectedId] = useState(requestedExists && requestedId ? requestedId : available[0]?.id ?? state.outcomes[0]?.id ?? "");
  const outcome = state.outcomes.find((item) => item.id === selectedId) ?? state.outcomes[0];
  const [form, setForm] = useState(() => ({
    resultStatus: outcome?.resultStatus ?? "PARTIAL" as Outcome["resultStatus"], whatHappened: outcome?.whatHappened ?? "",
    differenceCause: outcome?.differenceCause ?? "", surprise: outcome?.surprise ?? "", chooseAgain: outcome?.chooseAgain ?? "Undecided",
  }));
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!outcome) return;
    setForm({ resultStatus: outcome.resultStatus, whatHappened: outcome.whatHappened, differenceCause: outcome.differenceCause, surprise: outcome.surprise, chooseAgain: outcome.chooseAgain });
  }, [outcome?.id]);

  if (!outcome) return <div className="public-client-page"><ClientPageHeader room="journal" eyebrow="Journal Room / Loop" title="Review what happened." description="Completed work will appear here for a reality check-in." /><p className="public-empty-state">No outcomes are available yet. Send a completed Studio result to Loop.</p></div>;

  const project = state.projects.find((item) => item.id === outcome.projectId);
  const delegation = state.delegations.find((item) => item.id === outcome.delegationId);
  const plan = state.committedPlan?.id === outcome.planId || outcome.scenarioId === state.activeScenario.id ? state.committedPlan : null;
  const supported = form.resultStatus === "DONE" ? ["Bounded preparation supported project continuity."] : form.resultStatus === "PARTIAL" ? ["Separating human judgment from preparation reduced coordination load."] : [];
  const weakened = form.resultStatus === "NOT_DONE" ? ["The plan overestimated available capacity."] : form.resultStatus === "CHANGED_DIRECTION" ? ["The original project path was no longer the best fit."] : [];
  const stillUnknown = ["Whether the same pattern holds across several real situations."];
  const candidate = state.candidateReviews.find((item) => item.id === `candidate-${outcome.id}`);
  const outcomeEvidence = state.evidenceObjects.find((item) => item.id === `evidence-outcome-${outcome.id}`);
  const nextPending = available.find((item) => item.id !== outcome.id);

  function save(identityUse: "undecided" | "candidate" | "excluded") {
    if (identityUse === "candidate" && !form.whatHappened.trim()) return;
    dispatch({
      type: "outcome/save", outcomeId: outcome.id, identityUse,
      patch: { ...form, supported, weakened, stillUnknown, nextExperiment: "Repeat the bounded workflow once and compare completion, stress and regret." },
    });
    setMessage(identityUse === "candidate"
      ? "Reality was recorded. A candidate is waiting for your review; nothing changed who you are."
      : identityUse === "excluded"
        ? "Reality was recorded and excluded from identity use. Nothing changed who you are."
        : "Reality was recorded. Nothing changed who you are without your review.");
  }
  function selectOutcome(id: string) {
    setSelectedId(id);
    window.history.replaceState({}, "", `/loop?outcome=${encodeURIComponent(id)}`);
  }

  if (outcome.status === "saved") {
    const identityChoice = outcome.identityUse === "candidate" ? "Sent as a candidate for human review" : outcome.identityUse === "excluded" ? "Excluded from identity use" : "Saved as project evidence only";
    return <div className="public-client-page">
      <ClientPageHeader room="journal" eyebrow="Reflect / Journal Room" title="Reality recorded." description="This outcome updated the project and activity history. Nothing changed who you are without your review." />
      {!requestedExists && <p className="public-invalid-link" role="status">That outcome is no longer in this demo. Showing the latest available check-in instead.</p>}
      <section className="public-loop-complete" aria-labelledby="loop-complete-title">
        <header><div><p>Check-in complete</p><h2 id="loop-complete-title">The plan now has a real outcome.</h2></div><StatusText value="saved" /></header>
        <dl>
          <div><dt>Result</dt><dd>{outcome.resultStatus.replaceAll("_", " ").toLowerCase()}</dd></div>
          <div><dt>What changed</dt><dd>{outcome.whatHappened || "No change was recorded."}</dd></div>
          <div><dt>What surprised you</dt><dd>{outcome.surprise || "No surprise was recorded."}</dd></div>
          <div><dt>Identity choice</dt><dd>{identityChoice}</dd></div>
          <div><dt>Project</dt><dd>{project?.title ?? "Linked project"}</dd></div>
          <div><dt>Candidate</dt><dd>{candidate ? `${candidate.title} · ${candidate.status.replaceAll("_", " ")}` : "No identity candidate was created."}</dd></div>
        </dl>
        <div className="public-loop-complete-actions">
          <ObjectLink route="/">Return home</ObjectLink>
          {candidate && <ObjectLink route={`/console-demo?room=study&candidate=${candidate.id}`}>Review candidate</ObjectLink>}
          {outcomeEvidence && <ObjectLink route={`/vault?evidence=${outcomeEvidence.id}`}>Open Outcome Evidence</ObjectLink>}
          {nextPending && <button onClick={() => selectOutcome(nextPending.id)}>Open another check-in</button>}
        </div>
        <details className="public-system-details"><summary>View the recorded learning</summary><dl><div><dt>Supported</dt><dd>{outcome.supported.join(" ") || "Nothing was promoted to a stable identity claim."}</dd></div><div><dt>Weakened</dt><dd>{outcome.weakened.join(" ") || "No current hypothesis was clearly weakened."}</dd></div><div><dt>Still unknown</dt><dd>{outcome.stillUnknown.join(" ")}</dd></div><div><dt>Next experiment</dt><dd>{outcome.nextExperiment}</dd></div></dl></details>
      </section>
    </div>;
  }

  return <div className="public-client-page">
    <ClientPageHeader room="journal" eyebrow="Reflect / Journal Room" title="Compare the plan with reality." description="Three questions are enough to begin. Nice2 keeps the connected plan and task behind them." />
    {!requestedExists && <p className="public-invalid-link" role="status">That outcome is no longer in this demo. Showing the latest available check-in instead.</p>}

    <section className="public-loop-source" aria-label="Source objects for this reality check-in">
      <header><div><p>Connected work</p><h2>{project?.title}</h2></div><div className="public-loop-selector"><label htmlFor="loop-outcome">Check-in</label><select id="loop-outcome" value={outcome.id} onChange={(event) => selectOutcome(event.target.value)}>{available.map((item) => <option key={item.id} value={item.id}>{state.projects.find((projectItem) => projectItem.id === item.projectId)?.title} / {state.delegations.find((task) => task.id === item.delegationId)?.title ?? "Scenario plan"}</option>)}</select><StatusText value={outcome.status} /></div></header>
      <details><summary>View the connected decision, plan and task</summary><div>
        <article><small>Scenario</small><strong>{state.activeScenario.decisionNeeded}</strong><ObjectLink route="/scenario">Open</ObjectLink></article>
        <article><small>Committed plan</small><strong>{plan ? plan.expectedResult : "No plan committed yet"}</strong><ObjectLink route="/scenario">Open</ObjectLink></article>
        <article><small>Human commitment</small><strong>{plan?.humanCommitment ?? state.activeScenario.output.humanOnly[0]}</strong></article>
        <article><small>Delegated task</small><strong>{delegation?.title ?? "No delegated task linked"}</strong>{delegation && <ObjectLink route="/studio">Open</ObjectLink>}</article>
        <article><small>Expected result</small><strong>{delegation?.result ?? plan?.expectedResult ?? "Awaiting evidence"}</strong></article>
      </div></details>
    </section>

    <div className="public-loop-layout">
      <section className="public-loop-form" aria-labelledby="loop-form-title">
        <header><p>Reality Check-in</p><h2 id="loop-form-title">What did reality say?</h2></header>
        <fieldset><legend>Did it happen?</legend><div className="public-choice-row">{(["DONE", "PARTIAL", "NOT_DONE", "CHANGED_DIRECTION"] as Outcome["resultStatus"][]).map((status) => <button type="button" key={status} className={form.resultStatus === status ? "is-active" : ""} onClick={() => setForm({ ...form, resultStatus: status })}>{status === "DONE" ? "Yes" : status === "PARTIAL" ? "Partly" : status === "NOT_DONE" ? "No" : "The direction changed"}</button>)}</div></fieldset>
        <label htmlFor="reality-what-changed">What changed?</label><textarea id="reality-what-changed" aria-describedby="what-changed-requirement" aria-invalid={!form.whatHappened.trim()} value={form.whatHappened} onChange={(event) => setForm({ ...form, whatHappened: event.target.value })} />
        {!form.whatHappened.trim()
          ? <p id="what-changed-requirement" className="public-input-error" role="alert">Describe what changed before sending an identity Candidate for review.</p>
          : <p id="what-changed-requirement" className="public-input-guidance">This recorded change will remain browser-local until you choose how it may be used.</p>}
        <label>What surprised you?<textarea value={form.surprise} onChange={(event) => setForm({ ...form, surprise: event.target.value })} /></label>
        <details className="public-context-drawer"><summary>Add learning context</summary><div className="public-builder-advanced"><label>What caused the difference?<textarea value={form.differenceCause} onChange={(event) => setForm({ ...form, differenceCause: event.target.value })} /></label><label>Would you choose the same plan again?<input value={form.chooseAgain} onChange={(event) => setForm({ ...form, chooseAgain: event.target.value })} /></label></div></details>
      </section>

      <section className="public-loop-learning" aria-live="polite">
        <header><p>What Nice2 can learn</p><h2>A provisional update, not a new identity</h2></header>
        <dl><div><dt>Project update</dt><dd>{project?.title}: {form.resultStatus.replaceAll("_", " ").toLowerCase()}.</dd></div><div><dt>Still unknown</dt><dd>{stillUnknown.join(" ")}</dd></div></dl>
        <details className="public-system-details"><summary>See the full learning layer</summary><dl><div><dt>Supported</dt><dd>{supported.length ? supported.join(" ") : "Nothing is supported strongly enough yet."}</dd></div><div><dt>Weakened</dt><dd>{weakened.length ? weakened.join(" ") : "No current hypothesis is clearly weakened."}</dd></div><div><dt>Possible identity candidate</dt><dd>A repeated pattern may warrant human review, but this outcome alone cannot rewrite identity.</dd></div><div><dt>Next experiment</dt><dd>Repeat the bounded workflow once and compare completion, stress and regret.</dd></div></dl></details>
        <div className="public-loop-actions"><button className="public-primary-action" onClick={() => save("undecided")}>Save as outcome</button><button disabled={!form.whatHappened.trim()} aria-describedby="what-changed-requirement" onClick={() => save("candidate")}>Send candidate for review</button><button onClick={() => save("excluded")}>Do not use for identity</button></div>
        {message && <p className="public-action-feedback" role="status">{message}</p>}
        <footer>Browser-local only. Scenario and feedback never update confirmed identity automatically.</footer>
      </section>
    </div>
  </div>;
}
