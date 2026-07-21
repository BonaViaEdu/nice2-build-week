import { useState } from "react";
import archiveRoomImage from "../assets/rooms/archive-room-v2.webp";
import { authorityDimensions, governanceDemo, publicEvidence, publicHypotheses } from "../demo/nice2PublicDemo";
import { goToNice2 } from "./Nice2Frame";

type ReviewState = "pending" | "approved" | "edited" | "rejected" | "deferred";

export function ConsoleDemo() {
  const [review, setReview] = useState<ReviewState>("pending");
  const [rolledBack, setRolledBack] = useState(false);
  return <main className="nice2-console-demo">
    <header className="nice2-console-header">
      <a href="/vault" onClick={(event) => { event.preventDefault(); goToNice2("/vault"); }}>← Back to Nice2</a>
      <div><p>Powered by the Alina Console reference architecture</p><h1>Nice2 Identity Vault</h1></div>
      <span>PUBLIC SANITIZED DEMO<br />READ-ONLY / EPHEMERAL</span>
    </header>

    <section className="nice2-console-intro">
      <img src={archiveRoomImage} alt="" aria-hidden="true" loading="eager" />
      <span className="nice2-console-intro-shade" aria-hidden="true" />
      <div><p>GOVERNANCE PROOF LAYER</p><h2>Every answer has a visible lineage.</h2><span>Public and synthetic fixtures only. No private database, transcript or approval credential is connected.</span></div>
    </section>

    <section className="nice2-console-view" aria-labelledby="knows-title">
      <header><small>VIEW A</small><h2 id="knows-title">How Nice2 knows</h2><p>Source → Evidence → Candidate → Human Review → Confirmed Record → Snapshot → Nice2 Answer</p></header>
      <div className="nice2-console-pipeline">{governanceDemo.pipeline.map((item, index) => <article key={item.step}><span>0{index + 1}</span><small>{item.step}</small><h3>{item.title}</h3><p>{item.detail}</p></article>)}</div>
      <details><summary>Advanced public fixture details</summary><pre>{JSON.stringify({ evidence_ids: publicEvidence.map((item) => item.id), snapshot: governanceDemo.snapshot.version }, null, 2)}</pre></details>
    </section>

    <section className="nice2-console-review" aria-labelledby="review-title">
      <div><small>EPHEMERAL REVIEW SIMULATION</small><h2 id="review-title">Nothing becomes part of the digital self without human review.</h2><p>This browser-only interaction resets on demand and never touches a database.</p></div>
      <article>
        <small>CANDIDATE · PROVISIONAL HYPOTHESIS</small>
        <h3>{publicHypotheses[0].title}</h3><p>{publicHypotheses[0].statement}</p>
        <dl><div><dt>Counterevidence</dt><dd>{publicHypotheses[0].counterevidence}</dd></div><div><dt>What would weaken it</dt><dd>{publicHypotheses[0].falsification}</dd></div></dl>
        <div className="nice2-review-actions"><button onClick={() => setReview("approved")}>Approve demo</button><button onClick={() => setReview("edited")}>Edit demo</button><button onClick={() => setReview("rejected")}>Reject demo</button><button onClick={() => setReview("deferred")}>Defer demo</button></div>
        <footer><strong>Simulation state: {review}</strong>{review !== "pending" && <button onClick={() => setReview("pending")}>Reset review</button>}</footer>
      </article>
    </section>

    <section className="nice2-console-view" aria-labelledby="history-title">
      <header><small>VIEW B</small><h2 id="history-title">How Nice2 changes without rewriting history</h2><p>Current record, historical version, new evidence, contradiction, diff and rollback remain distinct.</p></header>
      <div className="nice2-history-columns"><article><small>HISTORICAL VERSION · v0.9</small><p>{governanceDemo.history.previous}</p></article><article><small>CURRENT RECORD · v1.0</small><p>{rolledBack ? governanceDemo.history.previous : governanceDemo.history.current}</p></article></div>
      <div className="nice2-history-evidence"><div><strong>New evidence</strong><p>{governanceDemo.history.newEvidence}</p></div><div><strong>Preserved contradiction</strong><p>{governanceDemo.history.contradiction}</p></div></div>
      <div className="nice2-version-diff"><small>VERSION DIFF</small>{governanceDemo.history.diff.map((line) => <code key={line}>{line}</code>)}</div>
      <button className="nice2-secondary-button" onClick={() => setRolledBack((value) => !value)}>{rolledBack ? "Restore current demo version" : "Preview rollback to v0.9"}</button>
    </section>

    <section className="nice2-console-view" aria-labelledby="bounds-title">
      <header><small>VIEW C</small><h2 id="bounds-title">How Nice2 stays in bounds</h2><p>Understanding is not authority.</p></header>
      <div className="nice2-console-authority">{authorityDimensions.map((item) => <article key={item.dimension}><strong>{item.dimension}</strong><span data-state={item.state}>{item.state}</span><p>{item.detail}</p></article>)}</div>
    </section>
    <footer className="nice2-console-footer"><strong>No canonical writeback</strong><span>Public fixtures / Ephemeral review / Visible versions / Human-controlled authority</span><button onClick={() => goToNice2("/scenario")}>Return to the scenario</button></footer>
  </main>;
}
