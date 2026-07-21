import type { EvidenceObject, PublicDemoState } from "../nice2PublicClientState";
import { ObjectLink, StatusText } from "./PublicClientFrame";

export function EvidenceDetailPanel({ item, state, showActions = false }: { item: EvidenceObject; state: PublicDemoState; showActions?: boolean }) {
  const scenarioUse = item.usedByScenarioIds.length
    ? item.usedByScenarioIds.map((id) => id === state.activeScenario.id ? "Current integrated decision" : id).join("; ")
    : "Not used by the current decision";
  const connectedRecords = item.connectedRecordIds.length
    ? item.connectedRecordIds.map((id) => state.confirmedRecords.find((record) => record.id === id)?.title ?? id).join("; ")
    : "No confirmed record is directly linked";

  return <article className="public-evidence-detail" aria-live="polite">
    <header><div><small>{item.kind}</small><h2>{item.title}</h2></div><StatusText value={item.reviewStatus} /></header>
    <div className="public-evidence-governance-strip">
      <span><small>Source</small><strong>{item.source}</strong></span>
      <span><small>Review</small><strong>{item.reviewStatus}</strong></span>
      <span><small>Truth layer</small><strong>{item.truthLayer}</strong></span>
    </div>
    <section><h3>What it says</h3><blockquote>{item.content}</blockquote></section>
    <section><h3>Why it matters</h3><p>{item.supports.join("; ") || "This item marks a scope boundary instead of supporting a claim."}</p></section>
    <section><h3>What challenges it</h3><p>{item.contradicts.join("; ") || "No recorded contradiction yet."}</p></section>
    <section><h3>How it may be used</h3><dl><div><dt>Used by Scenario</dt><dd>{scenarioUse}</dd></div><div><dt>Connected records</dt><dd>{connectedRecords}</dd></div></dl></section>
    <section><h3>Source and governance</h3><dl><div><dt>Date</dt><dd>{item.date}</dd></div><div><dt>Disclosure scope</dt><dd>{item.disclosureScope}</dd></div><div><dt>Identity effect</dt><dd>None without a separate human review</dd></div><div><dt>Evidence ID</dt><dd>{item.id}</dd></div></dl></section>
    {showActions && <div className="public-evidence-actions"><ObjectLink route="/scenario">Open connected Scenario</ObjectLink>{item.lifeThreadIds.length > 0 && <ObjectLink route="/life-threads">Open connected Life Thread</ObjectLink>}<ObjectLink route={`/console-demo?room=library&evidence=${encodeURIComponent(item.id)}`}>Open in governance Console</ObjectLink></div>}
  </article>;
}
