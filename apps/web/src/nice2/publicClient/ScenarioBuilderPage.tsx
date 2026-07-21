import type {
  EnergyLevel,
  HardConstraint,
  PublicScenario,
  ScenarioPreset,
  ScenarioTime,
} from "../nice2PublicClientState";
import { committedPlanMatchesScenario } from "../nice2PublicClientState";
import { usePublicDemoStore } from "../nice2PublicDemoStore";
import { ClientPageHeader, ObjectLink, StatusText } from "./PublicClientFrame";
import { goToPublicRoute } from "./publicNavigation";

const taskByProject: Record<string, string> = {
  "project-nice2": "task-submission-checklist",
  "project-bonavia": "task-bonavia-qa",
  "project-novel": "task-novel-continuity",
};

const presets: Array<{
  id: ScenarioPreset;
  label: string;
  note: string;
  patch: Partial<Omit<PublicScenario, "id" | "output">>;
}> = [
  { id: "deadline-conflict", label: "Deadline conflict", note: "A release is urgent and real life still matters.", patch: { projectId: "project-nice2", timeAvailable: "3 hours", energyLevel: "Steady", deadlinePressure: "Critical", familyAvailability: "Tonight", mustNotSacrifice: "Protect final human judgment" } },
  { id: "creative-continuity", label: "Creative continuity", note: "Keep a creative life alive during a crowded week.", patch: { projectId: "project-novel", timeAvailable: "3 hours", energyLevel: "Low", deadlinePressure: "Medium", familyAvailability: "Tomorrow", mustNotSacrifice: "Preserve creative continuity" } },
  { id: "work-family", label: "Work versus family", note: "A consequential work choice competes with presence.", patch: { projectId: "project-bonavia", timeAvailable: "1 hour", energyLevel: "Low", deadlinePressure: "Critical", familyAvailability: "Tonight", mustNotSacrifice: "Protect family presence" } },
  { id: "career-path", label: "High-leverage decision", note: "Make a consequential choice without spending tomorrow’s capacity.", patch: { projectId: "project-bonavia", timeAvailable: "6 hours", energyLevel: "High", deadlinePressure: "Medium", familyAvailability: "Tomorrow", mustNotSacrifice: "Protect recovery" } },
];

const constraints: HardConstraint[] = ["Protect final human judgment", "Protect family presence", "Preserve creative continuity", "Protect recovery"];

function ChoiceGroup<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: T[]; onChange: (value: T) => void }) {
  return <fieldset className="public-segmented"><legend>{label}</legend><div>{options.map((option) => <button type="button" key={option} className={value === option ? "is-active" : ""} aria-pressed={value === option} onClick={() => onChange(option)}>{option}</button>)}</div></fieldset>;
}

export function ScenarioBuilderPage() {
  const { state, dispatch } = usePublicDemoStore();
  const scenario = state.activeScenario;
  const taskId = taskByProject[scenario.projectId] ?? "task-submission-checklist";
  const planMatchesScenario = committedPlanMatchesScenario(state.committedPlan, scenario);
  const planChanged = Boolean(state.committedPlan && !planMatchesScenario);

  function update(patch: Partial<Omit<PublicScenario, "id" | "output">>) {
    dispatch({ type: "scenario/update", patch });
  }

  function applyPreset(id: ScenarioPreset) {
    const preset = presets.find((item) => item.id === id);
    if (preset) update({ ...preset.patch, presetId: id });
  }

  function openBoundedWork() {
    if (!planMatchesScenario) dispatch({ type: "scenario/commit" });
    dispatch({ type: "delegation/queue", taskId });
    goToPublicRoute(`/studio?task=${encodeURIComponent(taskId)}`);
  }

  return <div className="public-client-page">
    <ClientPageHeader room="study" eyebrow="Decide / Study" title="Make one decision." description="Choose a proven situation, adjust the conditions that matter, then keep judgment separate from preparation." />

    <section className="public-preset-strip" aria-labelledby="preset-title">
      <header><p>Starting situation</p><h2 id="preset-title">Choose a validated path</h2><span>Every path is deterministic and reviewable.</span></header>
      <div>{presets.map((preset) => <button key={preset.id} className={scenario.presetId === preset.id ? "is-active" : ""} aria-pressed={scenario.presetId === preset.id} onClick={() => applyPreset(preset.id)}><strong>{preset.label}</strong><span>{preset.note}</span></button>)}</div>
    </section>

    <div className="public-scenario-layout">
      <section className="public-scenario-builder" aria-labelledby="scenario-builder-title">
        <header><div><p>What is true now?</p><h2 id="scenario-builder-title">Set the conditions</h2></div><StatusText value="assumption-dependent" /></header>
        <label>Project<select value={scenario.projectId} onChange={(event) => update({ projectId: event.target.value })}>{state.projects.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
        <div className="public-builder-controls is-essential">
          <ChoiceGroup<ScenarioTime> label="Time available" value={scenario.timeAvailable} options={["1 hour", "3 hours", "6 hours"]} onChange={(timeAvailable) => update({ timeAvailable })} />
          <ChoiceGroup<EnergyLevel> label="Energy" value={scenario.energyLevel} options={["Low", "Steady", "High"]} onChange={(energyLevel) => update({ energyLevel })} />
          <ChoiceGroup label="Deadline pressure" value={scenario.deadlinePressure} options={["Light", "Medium", "Critical"]} onChange={(deadlinePressure) => update({ deadlinePressure })} />
          <ChoiceGroup label="Family availability" value={scenario.familyAvailability} options={["Tonight", "Tomorrow", "Not available"]} onChange={(familyAvailability) => update({ familyAvailability })} />
        </div>
        <label>Hard constraint<select value={scenario.mustNotSacrifice} onChange={(event) => update({ mustNotSacrifice: event.target.value as HardConstraint })}>{constraints.map((constraint) => <option key={constraint}>{constraint}</option>)}</select></label>
        <details className="public-context-drawer"><summary>Context note</summary><div className="public-builder-advanced"><label>Saved with this scenario<textarea value={scenario.happening} onChange={(event) => update({ happening: event.target.value })} /></label><p>This note helps you remember the situation. It does not generate or change the validated result.</p></div></details>
      </section>

      <section className="public-scenario-output" aria-live="polite">
        <header><div><small>Integrated decision</small><h2>{scenario.output.headline}</h2><p className="public-decision-support">{scenario.output.supportLine}</p></div></header>
        {planMatchesScenario && <p className="public-plan-saved" role="status"><strong>Plan saved.</strong> Home, Workshop and Journal Room now share this decision.</p>}
        {planChanged && <p className="public-plan-changed" role="status"><strong>Plan changed.</strong> The visible conditions no longer match the saved plan. Update it before continuing.</p>}
        <div className="public-scenario-actions">
          {!planMatchesScenario && <button className="public-primary-action" onClick={() => dispatch({ type: "scenario/commit" })}>{planChanged ? "Update this plan" : "Commit this plan"}</button>}
          <button className={planMatchesScenario ? "public-primary-action" : ""} onClick={openBoundedWork}>{planMatchesScenario ? "Open the bounded work" : "Prepare the bounded work"}</button>
        </div>
        <div className="public-decision-split">
          <article><small>YOU</small><h3>Keep the judgment</h3><ul>{scenario.output.humanOnly.map((item) => <li key={item}>{item}</li>)}</ul></article>
          <article><small>NICE2</small><h3>Prepare within bounds</h3><ul>{scenario.output.delegableNow.map((item) => <li key={item}>{item}</li>)}</ul></article>
        </div>
        <section className="public-time-plan" aria-labelledby="time-plan-title"><header><small>TIME-BLOCK PLAN</small><h3 id="time-plan-title">A realistic order for {scenario.timeAvailable}</h3></header><ol>{scenario.output.timeBlocks.map((block) => <li key={`${block.time}-${block.owner}`}><time>{block.time}</time><div><small>{block.owner}</small><strong>{block.label}</strong><p>{block.detail}</p></div></li>)}</ol></section>
        <div className="public-plan-columns is-secondary">
          <article><small>KEEP WARM</small><ul>{scenario.output.minimalContinuity.map((item) => <li key={item}>{item}</li>)}</ul></article>
          <article><small>NOT NOW</small><ul>{scenario.output.defer.map((item) => <li key={item}>{item}</li>)}</ul></article>
        </div>
        <details className="public-why-drawer"><summary>See why</summary><div><p>{scenario.output.rationale}</p><div className="public-lineage"><article><small>CLAIM</small><p>{scenario.output.headline}</p></article><article><small>EVIDENCE</small><p>{scenario.output.evidenceIds.map((id) => state.evidenceObjects.find((item) => item.id === id)?.title).filter(Boolean).join("; ")}</p></article><article><small>COUNTEREVIDENCE</small><p>{scenario.output.counterevidence}</p></article><article><small>HUMAN REVIEW</small><p>{scenario.output.humanReview}</p></article></div><dl className="public-scenario-reasoning"><div><dt>Trade-off</dt><dd>{scenario.output.tradeoff}</dd></div><div><dt>Uncertainty</dt><dd>{scenario.output.uncertainty}</dd></div><div><dt>What changes this</dt><dd>{scenario.output.changeConditions.join(" ")}</dd></div></dl><div className="public-evidence-links"><span>Open evidence</span>{scenario.output.evidenceIds.map((id) => <ObjectLink key={id} route={`/vault?evidence=${id}`}>{state.evidenceObjects.find((item) => item.id === id)?.title}</ObjectLink>)}</div></div></details>
      </section>
    </div>
  </div>;
}
