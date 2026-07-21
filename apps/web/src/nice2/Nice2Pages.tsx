import { useEffect, useState } from "react";
import {
  authorityDimensions,
  founderStory,
  governanceDemo,
  lifeThreads,
  productLanguage,
  publicEvidence,
  publicHypotheses,
  publicIdentityRoot,
  unifiedScenario,
} from "../demo/nice2PublicDemo";
import { buildDemoFeedbackPreview, DEMO_DELEGATION_KEY, DEMO_FEEDBACK_KEY, demoDelegationResult, type FeedbackStatus } from "./nice2DemoState";
import { goToNice2, Nice2PageHero } from "./Nice2Frame";

export function MirrorPage() {
  return <div className="nice2-page-content">
    <Nice2PageHero room="mirror" eyebrow="MIRROR / PUBLIC FOUNDER BASELINE" title="Meet the model behind your digital self." subtext="Facts, behavior, interpretation and hypotheses remain separate, so Nice2 can understand you without quietly deciding who you are." />
    <section className="nice2-identity-root" aria-label="Public identity root">
      <div><p>IDENTITY ROOT</p><h2>{publicIdentityRoot.display_name}</h2><span>One governed identity across eight public Life Threads.</span></div>
      <dl>
        <div><dt>Current view</dt><dd>Current real self</dd></div>
        <div><dt>Snapshot</dt><dd>{publicIdentityRoot.snapshot}</dd></div>
        <div><dt>Review</dt><dd>Founder-approved public profile</dd></div>
      </dl>
    </section>
    <section className="nice2-story-panel">
      <p>{founderStory.short}</p>
      <blockquote>{founderStory.purpose}</blockquote>
    </section>
    <section className="nice2-section-block" aria-labelledby="mirror-layers">
      <header><p>WHAT NICE2 KNOWS</p><h2 id="mirror-layers">Four layers that never collapse into one</h2></header>
      <div className="nice2-layer-grid">
        {[
          ["Confirmed public behavior", "Building Nice2 and BonaVia Compass during OpenAI Build Week.", "Observed behavior"],
          ["Founder self-interpretation", "A multidimensional life should preserve creativity, family and music.", "Self-interpretation"],
          ["Provisional interpretation", "Identity allocation may matter alongside time management.", "Hypothesis · Medium"],
          ["Counterevidence", "Important paths can be stopped when they no longer feel meaningful.", "Boundary evidence"],
        ].map(([title, body, label]) => <article key={title}><small>{label}</small><h3>{title}</h3><p>{body}</p></article>)}
      </div>
    </section>
    <section className="nice2-section-block" aria-labelledby="hypotheses-title">
      <header><p>INTERPRETATION WITH FRICTION</p><h2 id="hypotheses-title">A hypothesis must show how it could be wrong</h2></header>
      <div className="nice2-hypothesis-list">{publicHypotheses.map((item) => <article key={item.id}>
        <div><small>PROVISIONAL · {item.confidence}</small><h3>{item.title}</h3><p>{item.statement}</p></div>
        <dl><div><dt>Counterevidence</dt><dd>{item.counterevidence}</dd></div><div><dt>Alternative</dt><dd>{item.alternative}</dd></div><div><dt>What would weaken it</dt><dd>{item.falsification}</dd></div></dl>
      </article>)}</div>
    </section>
  </div>;
}

export function LifeThreadsPage() {
  return <div className="nice2-page-content">
    <Nice2PageHero room="life-threads" eyebrow="LIFE THREADS" title="One identity. Many ongoing lives." subtext="Nice2 does not split you into artificial personalities. It tracks the goals, responsibilities and unfinished stories that contribute to one integrated judgment." />
    <div className="nice2-thread-intro"><strong>One Identity Root</strong><span>Every thread contributes context. None issues its own final recommendation.</span></div>
    <section className="nice2-thread-grid" aria-label="Eight public Life Threads">{lifeThreads.map((thread, index) => <article key={thread.id}>
      <header><span>0{index + 1}</span><small>{thread.activation}</small><h2>{thread.name}</h2></header>
      <p>{thread.currentChapter}</p>
      <dl>
        <div><dt>Long-term meaning</dt><dd>{thread.longTermMeaning}</dd></div>
        <div><dt>Recent evidence</dt><dd>{thread.recentEvidence}</dd></div>
        <div><dt>Current tension</dt><dd>{thread.currentTension}</dd></div>
        <div><dt>Next continuity need</dt><dd>{thread.continuityNeed}</dd></div>
      </dl>
      <footer><div><small>HUMAN-ONLY</small><span>{thread.humanOnly}</span></div><div><small>DELEGABLE</small><span>{thread.delegable}</span></div></footer>
    </article>)}</section>
  </div>;
}

async function liveDelegateScenarioTask() {
  const latestResponse = await fetch("/api/agent/sessions/latest");
  if (!latestResponse.ok) throw new Error("The local Studio session is unavailable.");
  let { session_id: sessionId } = await latestResponse.json() as { session_id: string | null };
  if (!sessionId) {
    const created = await fetch("/api/agent/sessions", { method: "POST" });
    if (!created.ok) throw new Error("A local Studio session could not be created.");
    sessionId = (await created.json() as { session_id: string }).session_id;
  }
  const response = await fetch("/api/agent/project-continuity-brief", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ request: "DELEGABLE_NOW: Run the final Nice2 submission checklist. Internal preparation only; no external actions and no identity writeback.", session_id: sessionId }),
  });
  if (!response.ok) throw new Error("The bounded task could not be placed in Studio.");
  return response.json();
}

export function ScenarioPage({ demoMode }: { demoMode: boolean }) {
  const [status, setStatus] = useState<string>("");
  const [busy, setBusy] = useState(false);

  async function delegate() {
    setBusy(true);
    setStatus("");
    try {
      if (demoMode) {
        sessionStorage.setItem(DEMO_DELEGATION_KEY, JSON.stringify(demoDelegationResult));
        setStatus("Prepared result loaded. No worker or external service was called.");
      } else {
        await liveDelegateScenarioTask();
        setStatus("Bounded internal task placed in the local Studio queue.");
      }
      window.setTimeout(() => goToNice2("/studio"), 350);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Delegation could not be prepared.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="nice2-page-content">
    <Nice2PageHero room="scenario" eyebrow="UNIFIED IDENTITY SCENARIO" title="See how the same you may respond when the situation changes." subtext="One person faces a conflict between visible urgency, long-term identity continuity and non-replaceable human presence." labels={["ASSUMPTION-DEPENDENT", "NOT A GUARANTEED PREDICTION", "NO AUTOMATIC IDENTITY WRITEBACK"]} />
    <section className="nice2-scenario-question"><small>THREE HOURS · TONIGHT</small><p>{unifiedScenario.prompt}</p></section>
    <section className="nice2-activation-map" aria-label="Activated Life Threads">
      <header><p>ACTIVATED THREADS</p><h2>Different contributions. One deliberation.</h2></header>
      <div>{lifeThreads.map((thread) => <span key={thread.id} data-level={thread.activation}><strong>{thread.name}</strong><small>{thread.activation}</small></span>)}</div>
    </section>
    <section className="nice2-integrated-judgment">
      <p>ONE INTEGRATED JUDGMENT</p><h2>{unifiedScenario.integratedJudgment}</h2><span>{unifiedScenario.integratedRationale}</span>
    </section>
    <section className="nice2-plan-grid">
      {[
        ["Human-only", unifiedScenario.humanOnly],
        ["Delegable now", unifiedScenario.delegableNow],
        ["Minimal continuity", unifiedScenario.minimalContinuity],
        ["Defer", unifiedScenario.defer],
      ].map(([title, actions]) => <article key={title as string}><h3>{title as string}</h3><ul>{(actions as string[]).map((action) => <li key={action}>{action}</li>)}</ul></article>)}
    </section>
    <section className="nice2-alternative-paths">
      <header><p>CONDITIONAL PATHS</p><h2>The judgment changes only when the conditions change</h2></header>
      {unifiedScenario.alternativePaths.map((path) => <article key={path.condition}><strong>{path.condition}</strong><p>{path.judgment}</p><small>Switch when: {path.switchConditions.join(" · ")}</small></article>)}
    </section>
    <section className="nice2-delegation-callout">
      <div><small>DELEGABLE_NOW</small><h2>Run the final Nice2 submission checklist</h2><p>{demoMode ? "This public path loads a clearly labeled pre-generated result." : "This local founder path uses the existing Policy Gate, session binding, hashes and citation validation."}</p></div>
      <button onClick={() => void delegate()} disabled={busy}>{busy ? "Preparing…" : demoMode ? "Preview bounded delegation" : "Delegate to local Studio"}</button>
      {status && <p role="status">{status}</p>}
    </section>
  </div>;
}

export function DemoStudioPage() {
  const [result, setResult] = useState<typeof demoDelegationResult | null>(null);
  useEffect(() => {
    const stored = sessionStorage.getItem(DEMO_DELEGATION_KEY);
    setResult(stored ? JSON.parse(stored) : demoDelegationResult);
  }, []);
  return <div className="nice2-page-content">
    <Nice2PageHero room="studio" eyebrow="STUDIO / PUBLIC DEMONSTRATION" title="Keep the work moving while your attention is elsewhere." subtext="This judge-safe Studio uses a deterministic prepared result. It calls no model, private backend or external service." labels={["PRE-GENERATED RESULT", "NO API KEY", "NO EXTERNAL ACTION"]} />
    <section className="nice2-demo-studio-hero"><div><small>BOUNDED HAND</small><h2>{result?.task}</h2><p>Execution workers prepare scoped work. They do not become separate identities or expand authority.</p></div></section>
    {result && <section className="nice2-demo-result">
      <header><div><small>{result.mode}</small><h2>Prepared for human review</h2></div><span>{result.status}</span></header>
      <p>{result.summary}</p>
      <dl><div><dt>Policy</dt><dd>Internal preparation allowed</dd></div><div><dt>Worker called</dt><dd>No, demonstration fixture</dd></div><div><dt>External action</dt><dd>None</dd></div><div><dt>Identity writeback</dt><dd>Blocked</dd></div></dl>
      <footer><button onClick={() => goToNice2("/loop")}>Bring an outcome into the Loop</button></footer>
    </section>}
  </div>;
}

export function LoopPage({ demoMode }: { demoMode: boolean }) {
  const [status, setStatus] = useState<FeedbackStatus>("PARTIAL");
  const [happened, setHappened] = useState("Nice2 submission and time with parents were completed. BonaVia QA returned. A novel continuity note was captured. Music was deferred with a specific next practice target.");
  const [preview, setPreview] = useState<ReturnType<typeof buildDemoFeedbackPreview> | null>(null);
  const [message, setMessage] = useState("");

  async function submitFeedback() {
    setMessage("");
    if (demoMode) {
      const next = buildDemoFeedbackPreview(status);
      sessionStorage.setItem(DEMO_FEEDBACK_KEY, JSON.stringify({ status, happened, preview: next }));
      setPreview(next);
      return;
    }
    try {
      const latest = await fetch("/api/agent/sessions/latest");
      let { session_id: sessionId } = await latest.json() as { session_id: string | null };
      if (!sessionId) sessionId = (await (await fetch("/api/agent/sessions", { method: "POST" })).json() as { session_id: string }).session_id;
      const response = await fetch("/api/nice2/reality-feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ session_id: sessionId, status, what_happened: happened, what_was_completed: [], what_was_not_completed: [], friction: "", surprise: "", user_interpretation: "" }) });
      if (!response.ok) throw new Error("The local runtime could not store this preview.");
      const body = await response.json() as { preview: ReturnType<typeof buildDemoFeedbackPreview> };
      setPreview(body.preview);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Feedback could not be recorded."); }
  }

  return <div className="nice2-page-content">
    <Nice2PageHero room="loop" eyebrow="REALITY FEEDBACK LOOP" title="Bring reality back into the model." subtext="A suggestion becomes useful only when Nice2 can compare it with what actually happened." labels={["PROVISIONAL", "RUNTIME-ONLY", "NO AUTOMATIC WRITEBACK"]} />
    <section className="nice2-feedback-form">
      <header><p>OUTCOME STATUS</p><h2>What actually happened?</h2></header>
      <div className="nice2-status-picker">{(["DONE", "PARTIAL", "NOT_DONE", "CHANGED_DIRECTION"] as FeedbackStatus[]).map((item) => <button key={item} className={status === item ? "is-active" : ""} onClick={() => setStatus(item)}>{item.replaceAll("_", " ")}</button>)}</div>
      <label htmlFor="reality-outcome">Outcome in your words</label>
      <textarea id="reality-outcome" value={happened} onChange={(event) => setHappened(event.target.value)} />
      <button className="nice2-primary-button" onClick={() => void submitFeedback()}>Generate provisional learning preview</button>
      {message && <p role="alert">{message}</p>}
    </section>
    {preview && <section className="nice2-learning-preview">
      <header><small>{preview.labels.join(" · ")}</small><h2>{preview.possibleLearning}</h2></header>
      <dl><div><dt>What changed</dt><dd>{preview.whatChanged}</dd></div><div><dt>Still uncertain</dt><dd>{preview.remainsUncertain}</dd></div><div><dt>Project implication</dt><dd>{preview.projectImplication}</dd></div><div><dt>Identity-model implication</dt><dd>{preview.identityModelImplication}</dd></div><div><dt>Next experiment</dt><dd>{preview.nextExperiment}</dd></div></dl>
      <footer><strong>Not a confirmed identity fact</strong><span>No Candidate or Confirmed Record was created.</span></footer>
    </section>}
  </div>;
}

export function VaultPage() {
  return <div className="nice2-page-content">
    <Nice2PageHero room="vault" eyebrow="IDENTITY VAULT" title="Understanding is not authority." subtext="Nice2 separately governs what the model may understand, simulate, disclose, represent and do." />
    <section className="nice2-vault-snapshot"><div><small>CURRENT PUBLIC SNAPSHOT</small><h2>{governanceDemo.snapshot.version}</h2><p>{governanceDemo.snapshot.status}</p></div><div><strong>Facts stay separate from hypotheses.</strong><span>Contradictions, counterevidence, versions and rollback remain visible.</span></div></section>
    <section id="how-nice2-knows" className="nice2-proof-path"><header><p>SEE HOW NICE2 KNOWS</p><h2>Evidence must survive the whole path</h2></header><div>{governanceDemo.pipeline.map((item, index) => <article key={item.step}><span>0{index + 1}</span><small>{item.step}</small><strong>{item.title}</strong></article>)}</div></section>
    <section className="nice2-authority-preview"><header><p>SEPARATE AUTHORITY DIMENSIONS</p><h2>A model can understand without receiving permission to act</h2></header><div>{authorityDimensions.map((item) => <article key={item.dimension}><strong>{item.dimension}</strong><span>{item.state}</span><p>{item.detail}</p></article>)}</div></section>
    <section className="nice2-vault-actions"><a href="#how-nice2-knows">See how Nice2 knows</a><a href="/console-demo" onClick={(event) => { event.preventDefault(); goToNice2("/console-demo"); }}>Open full governance demo</a></section>
  </div>;
}

export { productLanguage, publicEvidence, publicHypotheses };
