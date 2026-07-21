import { useState } from "react";
import { publicHypotheses } from "../../demo/nice2PublicDemo";
import { usePublicDemoStore } from "../nice2PublicDemoStore";
import { ClientPageHeader, ObjectLink, StatusText } from "./PublicClientFrame";

const roadmap = ["ChatGPT Live Interview", "Raw Transcript", "Corrected Transcript", "25-Part Dossier", "Evidence Mapping", "Human Review", "Snapshot"];

export function SelfPage() {
  const { state, dispatch } = usePublicDemoStore();
  const [selectedLensId, setSelectedLensId] = useState(state.identityRoot.dossierLenses[0].id);
  const [showAllLenses, setShowAllLenses] = useState(false);
  const [roadmapStep, setRoadmapStep] = useState(0);
  const lens = state.identityRoot.dossierLenses.find((item) => item.id === selectedLensId) ?? state.identityRoot.dossierLenses[0];
  const support = state.evidenceObjects.filter((item) => lens.supportingEvidenceIds.includes(item.id));

  return <div className="public-client-page">
    <ClientPageHeader room="mirror" eyebrow="Self / Mirror Room" title="See the person behind the plans." description="Start with six core lenses. Evidence, uncertainty and all 25 views remain available when you want them." actions={<ObjectLink route="/life-threads">Open Life Threads</ObjectLink>} />

    <section className="public-self-summary" aria-label="Identity understanding overview">
      <article><small>What Nice2 knows</small><strong>One governed identity root</strong><p>Approved public behavior and founder self-report remain traceable to evidence.</p></article>
      <article><small>What Nice2 infers</small><strong>{publicHypotheses.length} provisional hypotheses</strong><p>Identity allocation and agency through system-building remain falsifiable.</p></article>
      <article><small>What Nice2 does not know</small><strong>Private and future context</strong><p>No private transcript, hidden motivation or future behavior is assumed.</p></article>
      <article><small>What changed recently</small><strong>{state.auditEvents.at(-1)?.action.replaceAll("_", " ")}</strong><p>{state.auditEvents.at(-1)?.detail}</p></article>
    </section>

    <section className="public-object-section public-roadmap" aria-labelledby="identity-built-title">
      <header><div><p>Baseline roadmap</p><h2 id="identity-built-title">How this identity was built</h2></div><StatusText value={state.snapshot.version} /></header>
      <ol>{roadmap.map((step, index) => <li key={step}><button className={roadmapStep === index ? "is-active" : ""} onClick={() => setRoadmapStep(index)}><span>{String(index + 1).padStart(2, "0")}</span><strong>{step}</strong></button>{index < roadmap.length - 1 && <b aria-hidden="true">→</b>}</li>)}</ol>
      <p className="public-roadmap-detail"><strong>{roadmap[roadmapStep]}</strong> — {roadmapStep < 3 ? "Source material stays distinct from interpretation and remains traceable." : roadmapStep < 6 ? "Evidence and human review determine what can enter the governed public view." : "The current reviewed view is packaged as a versioned Snapshot."}</p>
    </section>

    <section className="public-object-section public-dossier" aria-labelledby="dossier-title">
      <header><div><p>Core lenses</p><h2 id="dossier-title">Choose how to look</h2></div><button className="public-text-button" onClick={() => setShowAllLenses((value) => !value)}>{showAllLenses ? "Show six core lenses" : "View all 25 lenses"}</button></header>
      <div className="public-dossier-layout">
        <div className="public-lens-map" role="list" aria-label="Dossier lenses">
          {state.identityRoot.dossierLenses.slice(0, showAllLenses ? 25 : 6).map((item) => <button key={item.id} className={item.id === lens.id ? "is-active" : ""} onClick={() => setSelectedLensId(item.id)} aria-pressed={item.id === lens.id}>{item.label}</button>)}
        </div>
        <article className="public-lens-detail" aria-live="polite">
          <header><div><small>{lens.truthLayer}</small><h3>{lens.label}</h3></div><StatusText value={lens.confidence} /></header>
          <p className="public-lens-understanding">{lens.understanding}</p>
          <details className="public-system-details public-lens-lineage"><summary>See evidence, alternatives and limits</summary><div className="public-lineage"><article><small>CLAIM</small><p>{lens.understanding}</p></article><article><small>EVIDENCE</small><p>{support.map((item) => item.title).join("; ")}</p></article><article><small>COUNTEREVIDENCE</small><p>{lens.counterevidence}</p></article><article><small>HUMAN REVIEW</small><p>{lens.reviewStatus} · {lens.lastConfirmed}</p></article></div><dl>
            <div><dt>Alternative explanation</dt><dd>{lens.alternativeExplanation}</dd></div>
            <div><dt>What would change this</dt><dd>{lens.weakeningCondition}</dd></div>
            <div><dt>Scope</dt><dd>{lens.scope}</dd></div>
            <div><dt>Confidence</dt><dd>{lens.confidence}</dd></div>
          </dl></details>
          <div className="public-choice-row" aria-label="Review this understanding">
            {(["accurate", "partly_true", "changed", "wrong", "ask_me"] as const).map((review) => <button key={review} className={lens.userReview === review ? "is-active" : ""} onClick={() => dispatch({ type: "identity/lensReview", lensId: lens.id, review })}>{{ accurate: "Accurate", partly_true: "Partly true", changed: "This changed", wrong: "Not right", ask_me: "Ask me" }[review]}</button>)}
          </div>
          <footer>No changes made to your canonical identity. This review exists only in the browser-local demo.</footer>
        </article>
      </div>
    </section>
  </div>;
}
