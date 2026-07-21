import { lifeThreads, publicEvidence, publicHypotheses, publicIdentityRoot } from "../demo/nice2PublicDemo.ts";

export const PUBLIC_DEMO_STORAGE_KEY = "nice2:public-client:v1";
export const PUBLIC_DEMO_STATE_VERSION = 5;
export const PUBLIC_DEMO_MIGRATION_VERSION = 5;
const INITIAL_SAVED_AT = "2026-07-21T08:34:00.000Z";
const ACTION_SAVED_AT = "2026-07-21T09:00:00.000Z";

export type ThreadStatus = "active" | "needs_continuity" | "paused" | "human_only" | "archived";
export type ProjectStatus = "active" | "needs_decision" | "continuity" | "paused";
export type DelegationStatus = "inbox" | "queued" | "in_progress" | "ready_for_review" | "completed" | "archived";
export type OutcomeStatus = "awaiting_check_in" | "saved";
export type CandidateStatus = "pending" | "approved" | "edited" | "rejected" | "deferred";
export type EvidenceKind = "Fact" | "Self-interpretation" | "Observed behavior" | "Hypothesis" | "Counterevidence";
export type ScenarioTime = "1 hour" | "3 hours" | "6 hours";
export type FamilyAvailability = "Tonight" | "Tomorrow" | "Not available";
export type DeadlinePressure = "Light" | "Medium" | "Critical";
export type EnergyLevel = "Low" | "Steady" | "High";
export type ScenarioPreset = "deadline-conflict" | "creative-continuity" | "work-family" | "career-path";
export type HardConstraint = "Protect final human judgment" | "Protect family presence" | "Preserve creative continuity" | "Protect recovery";

export type DossierLens = {
  id: string;
  label: string;
  understanding: string;
  truthLayer: string;
  supportingEvidenceIds: string[];
  counterevidence: string;
  alternativeExplanation: string;
  scope: string;
  confidence: string;
  weakeningCondition: string;
  reviewStatus: string;
  lastConfirmed: string;
  userReview?: "accurate" | "partly_true" | "changed" | "wrong" | "ask_me";
};

export type PublicLifeThread = (typeof lifeThreads)[number] & {
  status: ThreadStatus;
  linkedProjectIds: string[];
  continuityActions: string[];
};

export type PublicProject = {
  id: string;
  title: string;
  linkedLifeThreadIds: string[];
  status: ProjectStatus;
  currentGoal: string;
  nextHumanAction: string;
  nextDelegableAction: string;
  recentActivity: string;
  openCommitments: string[];
  delegationIds: string[];
  outcomeIds: string[];
};

export type ScenarioOutput = {
  headline: string;
  supportLine: string;
  integratedJudgment: string;
  rationale: string;
  humanOnly: string[];
  delegableNow: string[];
  minimalContinuity: string[];
  defer: string[];
  tradeoff: string;
  uncertainty: string;
  changeConditions: string[];
  evidenceIds: string[];
  counterevidence: string;
  humanReview: string;
  timeBlocks: Array<{ time: string; owner: "YOU" | "NICE2" | "KEEP WARM"; label: string; detail: string }>;
};

export type PublicScenario = {
  id: string;
  presetId: ScenarioPreset;
  projectId: string;
  happening: string;
  decisionNeeded: string;
  timeAvailable: ScenarioTime;
  energyLevel: EnergyLevel;
  deadlinePressure: DeadlinePressure;
  familyAvailability: FamilyAvailability;
  peopleInvolved: string;
  knownConstraints: string;
  mustNotSacrifice: HardConstraint;
  scenarioDate: string;
  output: ScenarioOutput;
};

export type CommittedPlan = {
  id: string;
  scenarioId: string;
  projectId: string;
  assumptions: ScenarioDecisionAssumptions;
  humanCommitment: string;
  delegatedTaskIds: string[];
  expectedResult: string;
  committedAt: string;
};

export type ScenarioDecisionAssumptions = Pick<PublicScenario,
  "presetId" | "timeAvailable" | "energyLevel" | "deadlinePressure" | "familyAvailability" | "mustNotSacrifice"
>;

export function getScenarioDecisionFingerprint(scenario: PublicScenario): string {
  return JSON.stringify({
    scenarioId: scenario.id,
    presetId: scenario.presetId,
    projectId: scenario.projectId,
    timeAvailable: scenario.timeAvailable,
    energyLevel: scenario.energyLevel,
    deadlinePressure: scenario.deadlinePressure,
    familyAvailability: scenario.familyAvailability,
    mustNotSacrifice: scenario.mustNotSacrifice,
  });
}

function getCommittedPlanFingerprint(plan: CommittedPlan): string {
  return JSON.stringify({
    scenarioId: plan.scenarioId,
    presetId: plan.assumptions.presetId,
    projectId: plan.projectId,
    timeAvailable: plan.assumptions.timeAvailable,
    energyLevel: plan.assumptions.energyLevel,
    deadlinePressure: plan.assumptions.deadlinePressure,
    familyAvailability: plan.assumptions.familyAvailability,
    mustNotSacrifice: plan.assumptions.mustNotSacrifice,
  });
}

export function committedPlanMatchesScenario(plan: CommittedPlan | null, scenario: PublicScenario): boolean {
  return Boolean(plan && getCommittedPlanFingerprint(plan) === getScenarioDecisionFingerprint(scenario));
}

export type Delegation = {
  id: string;
  projectId: string;
  title: string;
  requestedOutcome: string;
  contextUsed: string[];
  permission: string;
  status: DelegationStatus;
  replayLabel: "Validated replay";
  result: string;
  artifact: {
    title: string;
    summary: string;
    items: Array<{ label: string; detail: string; owner: string; evidence: string; severity?: "High" | "Medium" | "Low" }>;
  };
  citationEvidenceIds: string[];
  externalAction: false;
  identityWriteback: false;
  reviewDecision?: "approve" | "revision";
  updatedAt: string;
};

export type Outcome = {
  id: string;
  projectId: string;
  scenarioId?: string;
  planId?: string;
  delegationId?: string;
  status: OutcomeStatus;
  resultStatus: "DONE" | "PARTIAL" | "NOT_DONE" | "CHANGED_DIRECTION";
  whatHappened: string;
  differenceCause: string;
  surprise: string;
  chooseAgain: string;
  supported: string[];
  weakened: string[];
  stillUnknown: string[];
  nextExperiment: string;
  identityUse: "undecided" | "candidate" | "excluded";
};

export type EvidenceObject = {
  id: string;
  kind: EvidenceKind;
  title: string;
  content: string;
  source: string;
  date: string;
  truthLayer: string;
  supports: string[];
  contradicts: string[];
  usedByScenarioIds: string[];
  connectedRecordIds: string[];
  projectIds: string[];
  lifeThreadIds: string[];
  reviewStatus: string;
  disclosureScope: string;
};

export type EvidenceGovernanceGroup = "Approved public" | "Provisional hypotheses" | "Counterevidence" | "Synthetic demo fixtures" | "Reality outcomes";

export function evidenceGovernanceGroup(item: EvidenceObject): EvidenceGovernanceGroup {
  if (item.reviewStatus === "Browser-local outcome") return "Reality outcomes";
  if (item.reviewStatus === "Synthetic demo fixture") return "Synthetic demo fixtures";
  if (item.kind === "Counterevidence") return "Counterevidence";
  if (item.kind === "Hypothesis") return "Provisional hypotheses";
  return "Approved public";
}

export type CandidateReview = {
  id: string;
  title: string;
  statement: string;
  evidenceIds: string[];
  counterevidence: string;
  status: CandidateStatus;
  editedStatement?: string;
  deferredAt?: string;
};

export type ConfirmedRecord = {
  id: string;
  candidateId?: string;
  evidenceIds?: string[];
  title: string;
  statement: string;
  snapshotVersion: string;
  reviewAction: "Baseline approved" | "Approved as written" | "Approved after edit";
  confirmedAt: string;
};

export type AuditEvent = {
  id: string;
  action: string;
  objectType: string;
  objectId: string;
  detail: string;
  at: string;
};

export type PublicDemoState = {
  version: number;
  demoStateVersion: number;
  migrationVersion: number;
  lastSavedAt: string;
  lastUndo: { label: string; snapshot: string } | null;
  identityRoot: typeof publicIdentityRoot & { dossierLenses: DossierLens[] };
  lifeThreads: PublicLifeThread[];
  projects: PublicProject[];
  activeScenario: PublicScenario;
  committedPlan: CommittedPlan | null;
  delegations: Delegation[];
  outcomes: Outcome[];
  evidenceObjects: EvidenceObject[];
  candidateReviews: CandidateReview[];
  confirmedRecords: ConfirmedRecord[];
  snapshot: {
    version: string;
    publicSources: number;
    evidenceSpans: number;
    pendingCandidates: number;
    confirmedRecords: number;
    contradictions: number;
    auditEvents: number;
    effectiveAuthority: 0;
    canonicalWriteback: false;
  };
  auditEvents: AuditEvent[];
  demoMetadata: {
    mode: "public-founder-demo";
    dataClass: "approved-public-and-synthetic";
    storageScope: "browser-local";
    lastActivity: string;
    resetAvailable: true;
  };
};

export type PublicDemoAction =
  | { type: "scenario/update"; patch: Partial<Omit<PublicScenario, "id" | "output">> }
  | { type: "scenario/commit" }
  | { type: "delegation/queue"; taskId: string }
  | { type: "delegation/startReplay"; taskId: string }
  | { type: "delegation/finishReplay"; taskId: string }
  | { type: "delegation/runReplay"; taskId: string }
  | { type: "delegation/create"; task: Pick<Delegation, "projectId" | "title" | "requestedOutcome" | "contextUsed" | "permission"> }
  | { type: "delegation/review"; taskId: string; decision: "approve" | "revision" }
  | { type: "delegation/sendToLoop"; taskId: string }
  | { type: "delegation/archive"; taskId: string }
  | { type: "outcome/save"; outcomeId: string; patch: Partial<Outcome>; identityUse: "undecided" | "candidate" | "excluded" }
  | { type: "candidate/review"; candidateId: string; decision: "approve" | "edit" | "reject" | "defer"; editedStatement?: string }
  | { type: "identity/lensReview"; lensId: string; review: NonNullable<DossierLens["userReview"]> }
  | { type: "lifeThread/setStatus"; threadId: string; status: ThreadStatus }
  | { type: "lifeThread/addContinuity"; threadId: string; action: string }
  | { type: "demo/undo" }
  | { type: "demo/reset" };

type LensBlueprint = {
  label: string;
  understanding: string;
  support: string[];
  counterevidence: string;
  alternative: string;
  changes: string;
  truthLayer?: string;
};

const lensBlueprints: LensBlueprint[] = [
  { label: "Narrative Identity", understanding: "A multidimensional life is experienced as one evolving person, not as separate profiles.", support: ["PUBLIC-EVIDENCE-001"], counterevidence: "A smaller set of roles may explain the same choices during a deadline.", alternative: "This may be ordinary overcommitment rather than identity allocation.", changes: "Repeated relief after permanently choosing a single track would weaken this view.", truthLayer: "Founder self-interpretation" },
  { label: "Decision Architecture", understanding: "Consequential choices work best when non-replaceable human judgment is separated from bounded preparation.", support: ["PUBLIC-SYNTHETIC-DECISION-001", "PUBLIC-EVIDENCE-002"], counterevidence: "Some low-stakes choices may not benefit from an explicit boundary.", alternative: "The separation may reflect deadline caution rather than a stable decision pattern.", changes: "Several calm decisions made well without this separation would narrow the claim.", truthLayer: "Observed public behavior" },
  { label: "Values", understanding: "Agency, meaningful creation and real presence with people matter more than maximizing visible output.", support: ["PUBLIC-SYNTHETIC-FAMILY-001", "PUBLIC-EVIDENCE-003"], counterevidence: "Urgent work has repeatedly displaced quieter valued activities.", alternative: "Stated values may describe an ideal rather than current allocation.", changes: "A sustained pattern of choosing output while reporting no regret would change the ordering.", truthLayer: "Founder self-interpretation" },
  { label: "Agency", understanding: "When a constraint blocks progress, system-building is often used to restore practical agency.", support: ["PUBLIC-HYPOTHESIS-B", "PUBLIC-SYNTHETIC-LEARNING-001"], counterevidence: "Stopping or simplifying can restore agency more effectively than building.", alternative: "Systems may simply be the most available tool during Build Week.", changes: "Repeated acceptance of constraints without reorganizing around them would weaken this pattern.", truthLayer: "Provisional interpretation" },
  { label: "Memory", understanding: "Continuity notes are used to preserve a restart point without pretending the creative work itself was completed.", support: ["PUBLIC-SYNTHETIC-MEMORY-001", "PUBLIC-SYNTHETIC-CREATIVE-001"], counterevidence: "A note can become a substitute for returning to the work.", alternative: "The habit may be practical project management rather than identity continuity.", changes: "If notes repeatedly fail to improve re-entry, their role should be downgraded.", truthLayer: "Observed public behavior" },
  { label: "Contradictions", understanding: "Multiple active paths can preserve identity optionality and fragment attention at the same time.", support: ["PUBLIC-HYPOTHESIS-C", "PUBLIC-COUNTEREVIDENCE-001"], counterevidence: "The portfolio may become mutually reinforcing when coordination improves.", alternative: "The tension may be temporary workload, not a durable contradiction.", changes: "Sustained multi-track progress without unfinished-work cost would resolve part of the tension.", truthLayer: "Preserved tension" },
  { label: "Current Self", understanding: "The current public baseline shows a founder, builder and creative person operating under unusually compressed deadlines.", support: ["PUBLIC-EVIDENCE-002", "PUBLIC-SYNTHETIC-WORK-001"], counterevidence: "A deadline week is not representative of ordinary capacity.", alternative: "The observed intensity may be a temporary sprint state.", changes: "A lower-pressure month would provide a better current-self baseline." },
  { label: "Ideal Self", understanding: "The desired life leaves room for ambitious work, creative depth and family presence without treating any one as residue.", support: ["PUBLIC-SYNTHETIC-REAL-IDEAL-001"], counterevidence: "Current allocation still privileges deadline-visible work.", alternative: "The ideal may be aspirational language rather than an operational target.", changes: "Repeated choices that reject this balance without regret would weaken it." },
  { label: "Motivation", understanding: "Ownership and increased possibility appear to motivate more strongly than status alone.", support: ["PUBLIC-EVIDENCE-003", "PUBLIC-HYPOTHESIS-B"], counterevidence: "Public deadlines and external recognition still shape effort.", alternative: "Fast feedback, not ownership, may be the actual motivator.", changes: "Low motivation on self-owned work with strong feedback would challenge this view." },
  { label: "Risk", understanding: "Reversible, bounded experiments are preferred when identity, public claims or external actions are at stake.", support: ["PUBLIC-SYNTHETIC-RISK-001"], counterevidence: "Build Week itself involves a willingness to ship under uncertainty.", alternative: "The caution may be specific to privacy and governance.", changes: "Consistent irreversible decisions made without review would broaden the risk profile." },
  { label: "Emotion", understanding: "Fragmentation pressure is treated as a coordination signal, not proof that a meaningful path should disappear.", support: ["PUBLIC-HYPOTHESIS-C"], counterevidence: "Some pressure may correctly signal that a path should end.", alternative: "The response may avoid the discomfort of choosing.", changes: "Relief and stronger focus after deliberate closure would require revision." },
  { label: "Social Roles", understanding: "Founder, daughter and creator roles share one identity root but carry different obligations and time horizons.", support: ["PUBLIC-EVIDENCE-001", "PUBLIC-SYNTHETIC-FAMILY-001"], counterevidence: "Role labels can exaggerate distinctions inside one ordinary week.", alternative: "These may be contexts rather than stable roles.", changes: "If a role stops shaping choices across contexts, it should recede from the active view." },
  { label: "Relationships", understanding: "Presence and care are treated as human-only; preparation may support a relationship but cannot perform it.", support: ["PUBLIC-SYNTHETIC-FAMILY-001"], counterevidence: "Scheduling and reminders can materially improve relational follow-through.", alternative: "The boundary may be philosophical rather than behaviorally tested.", changes: "Evidence that mediated support consistently feels equivalent would narrow the distinction." },
  { label: "Power", understanding: "Effective authority is deliberately kept below understanding: Nice2 can prepare, but cannot represent or act by default.", support: ["PUBLIC-SYNTHETIC-DECISION-001", "PUBLIC-SYNTHETIC-RISK-001"], counterevidence: "Tighter delegation could sometimes create more useful leverage.", alternative: "The boundary may reflect the public demo rather than the long-term product.", changes: "Explicit item-level authority in a future governed context would change this lens." },
  { label: "Money", understanding: "The public baseline does not contain enough evidence to infer a stable money orientation.", support: ["PUBLIC-SYNTHETIC-EPISTEMIC-001"], counterevidence: "Founder and career decisions necessarily have financial consequences.", alternative: "Financial motives may be present but intentionally absent from public fixtures.", changes: "Reviewed evidence about trade-offs, security and investment would be required." },
  { label: "Creativity", understanding: "Creative continuity is preserved through honest restart points, while final prose, performance and taste remain human work.", support: ["PUBLIC-SYNTHETIC-CREATIVE-001", "PUBLIC-SYNTHETIC-MEMORY-001"], counterevidence: "Preparation can consume the time needed for actual making.", alternative: "Continuity artifacts may optimize comfort rather than creation.", changes: "If artifact use reduces completed creative work, the workflow should contract." },
  { label: "Language", understanding: "Precise boundary language is used to prevent preparation, prediction and authority from being confused.", support: ["PUBLIC-EVIDENCE-002", "PUBLIC-SYNTHETIC-DECISION-001"], counterevidence: "Technical precision can make an everyday product harder to understand.", alternative: "The language may reflect governance work more than ordinary communication style.", changes: "User testing that finds simpler language equally safe would justify simplification." },
  { label: "Evidence Quality", understanding: "Approved public excerpts and synthetic fixtures are kept visibly separate and used for different claims.", support: ["PUBLIC-EVIDENCE-001", "PUBLIC-SYNTHETIC-EPISTEMIC-001"], counterevidence: "The public evidence set is small and curated.", alternative: "Traceability may create confidence without representativeness.", changes: "Broader reviewed evidence or discovered provenance gaps would change confidence." },
  { label: "Counterevidence", understanding: "Stopping, simplifying and choosing fewer paths remain live alternatives to building more coordination.", support: ["PUBLIC-COUNTEREVIDENCE-001"], counterevidence: "Existing projects may reinforce one another when bounded well.", alternative: "The counterevidence may describe rare exceptions.", changes: "Repeated successful simplification would make this a primary pattern, not a boundary." },
  { label: "Epistemic Limits", understanding: "The public demo cannot know private motives, ordinary-week behavior or future choices.", support: ["PUBLIC-SYNTHETIC-EPISTEMIC-001"], counterevidence: "Several public patterns are consistent across the available sample.", alternative: "The limit may be data access rather than true uncertainty.", changes: "Only reviewed, representative evidence can expand this scope." },
  { label: "Work", understanding: "Work is meaningful when it increases agency and turns ideas into usable systems, but urgency can crowd out other lives.", support: ["PUBLIC-SYNTHETIC-WORK-001", "PUBLIC-HYPOTHESIS-B"], counterevidence: "Some work may be driven mainly by external deadlines.", alternative: "The systems focus may be a career-stage necessity.", changes: "A sustained preference for maintenance over building would change the chapter." },
  { label: "Family", understanding: "Family time is treated as non-replaceable presence even when it lacks the visible deadline of work.", support: ["PUBLIC-SYNTHETIC-FAMILY-001"], counterevidence: "Work has still displaced family time under pressure.", alternative: "The stated priority may exceed its current behavioral weight.", changes: "Repeated unforced choices away from family would require direct review." },
  { label: "Learning", understanding: "Technical capability is expanded by building real products, testing them and correcting visible failures.", support: ["PUBLIC-SYNTHETIC-LEARNING-001"], counterevidence: "Shipping pressure can narrow learning to immediate fixes.", alternative: "The pattern may be deadline adaptation rather than a preferred learning style.", changes: "Evidence of stronger retention through formal study would rebalance this lens." },
  { label: "Embodiment", understanding: "Music, presence and rest cannot be replaced by plans about practice, relationships or recovery.", support: ["PUBLIC-SYNTHETIC-CREATIVE-001", "PUBLIC-SYNTHETIC-FAMILY-001"], counterevidence: "Planning can make embodied follow-through more likely.", alternative: "The distinction may be less sharp for routine practice.", changes: "Outcomes should show whether preparation increases real embodied action." },
  { label: "Identity Continuity", understanding: "A thread can rest without being deleted; continuity is preserved through a truthful next entry point.", support: ["PUBLIC-SYNTHETIC-MEMORY-001", "PUBLIC-EVIDENCE-001"], counterevidence: "Keeping every thread visible can sustain fragmentation.", alternative: "Archiving may sometimes protect identity better than keeping warm.", changes: "Repeated cost without meaningful return would justify letting a thread close." },
];

function buildLenses(): DossierLens[] {
  return lensBlueprints.map((lens, index) => ({
    id: `lens-${String(index + 1).padStart(2, "0")}`,
    label: lens.label,
    understanding: lens.understanding,
    truthLayer: lens.truthLayer ?? (index % 2 ? "Provisional interpretation" : "Reviewed public pattern"),
    supportingEvidenceIds: lens.support,
    counterevidence: lens.counterevidence,
    alternativeExplanation: lens.alternative,
    scope: "Approved public founder baseline and labeled synthetic fixtures",
    confidence: index < 6 ? "Medium" : index % 4 === 0 ? "Limited" : "Provisional",
    weakeningCondition: lens.changes,
    reviewStatus: "Human review required for any identity change",
    lastConfirmed: "July 2026",
  }));
}

function scenarioOutput(scenario: Omit<PublicScenario, "output">): ScenarioOutput {
  const projectPath = {
    "project-nice2": { work: "the Nice2 release", headline: "Protect the release decision and delegate only the review checklist.", human: "Make the final product and release judgment.", delegated: "Prepare the submission checklist with privacy, route and judge-flow checks.", evidence: ["PUBLIC-EVIDENCE-002", "PUBLIC-SYNTHETIC-DECISION-001", "PUBLIC-SYNTHETIC-RISK-001"] },
    "project-bonavia": { work: "the BonaVia quality decision", headline: "Choose one report-quality correction and let Nice2 prepare the comparison.", human: "Choose the highest-value BonaVia correction.", delegated: "Prepare three prioritized QA findings with evidence and recommendations.", evidence: ["PUBLIC-EVIDENCE-003", "PUBLIC-SYNTHETIC-LEARNING-001", "PUBLIC-SYNTHETIC-REAL-IDEAL-001"] },
    "project-novel": { work: "the novel's next entry point", headline: "Choose the scene direction and preserve one honest restart point.", human: "Choose the scene direction and final prose.", delegated: "Prepare a continuity artifact with scene state, tension and open questions.", evidence: ["PUBLIC-EVIDENCE-001", "PUBLIC-SYNTHETIC-CREATIVE-001", "PUBLIC-SYNTHETIC-MEMORY-001"] },
  }[scenario.projectId] ?? { work: "the selected project", headline: "Keep the consequential judgment and delegate one bounded preparation step.", human: "Keep the final judgment.", delegated: "Prepare one bounded review artifact.", evidence: ["PUBLIC-EVIDENCE-002"] };
  const energyShape = scenario.energyLevel === "Low" ? "Use one short focus block and protect recovery" : scenario.energyLevel === "High" ? "Use the strongest focus window for the hardest human judgment" : "Use one steady focus block without extending the evening";
  const pressureShape = scenario.deadlinePressure === "Critical" ? "treat only release-blocking work as urgent" : scenario.deadlinePressure === "Medium" ? "finish one consequential step and leave margin" : "prioritize continuity over forced completion";
  const familyShape = scenario.familyAvailability === "Tonight" ? "protect a real family block tonight" : scenario.familyAvailability === "Tomorrow" ? "reserve family time tomorrow without borrowing from it now" : "do not manufacture a family block; keep the next point of contact visible";
  const constraintShape: Record<HardConstraint, string> = {
    "Protect final human judgment": "No prepared artifact can make or publish the final decision.",
    "Protect family presence": "Family presence is scheduled before optional polish.",
    "Preserve creative continuity": "A truthful creative restart point must survive the work block.",
    "Protect recovery": "The plan ends on time and does not spend tomorrow's energy.",
  };
  const presetHeadline: Record<ScenarioPreset, string> = {
    "deadline-conflict": projectPath.headline,
    "creative-continuity": scenario.projectId === "project-novel" ? projectPath.headline : "Protect one creative restart point before returning to deadline work.",
    "work-family": "Choose the work move that still leaves room for real presence.",
    "career-path": "Make a consequential choice without spending tomorrow's capacity.",
  };
  const energySupport = scenario.energyLevel === "Low" ? "Use a short block and stop on time." : scenario.energyLevel === "High" ? "Give the hardest human choice your strongest attention." : "Use one steady focus block.";
  const pressureSupport = scenario.deadlinePressure === "Critical" ? "Only release-blocking work is urgent." : scenario.deadlinePressure === "Medium" ? "Finish one consequential step and leave margin." : "Protect continuity instead of forcing completion.";
  const familySupport = scenario.familyAvailability === "Tonight" ? "Protect family time tonight." : scenario.familyAvailability === "Tomorrow" ? "Reserve family time tomorrow." : "Keep the next point of contact visible.";
  const headline = presetHeadline[scenario.presetId];
  const supportLine = `${energySupport} ${pressureSupport} ${familySupport}`;
  const scheduleByTime: Record<ScenarioTime, ScenarioOutput["timeBlocks"]> = {
    "1 hour": [
      { time: "0:00–0:35", owner: "YOU", label: "Decide", detail: `${projectPath.human} ${energyShape}.` },
      { time: "0:35–0:55", owner: "NICE2", label: "Prepare", detail: projectPath.delegated },
      { time: "0:55–1:00", owner: "KEEP WARM", label: "Leave an entry point", detail: "Capture one honest next step; do not expand the scope." },
    ],
    "3 hours": [
      { time: "0:00–0:30", owner: "YOU", label: "Be present", detail: familyShape },
      { time: "0:30–2:10", owner: "YOU", label: "Focused judgment", detail: `${projectPath.human} ${energyShape}.` },
      { time: "Alongside", owner: "NICE2", label: "Bounded preparation", detail: projectPath.delegated },
      { time: "2:10–3:00", owner: "KEEP WARM", label: "Close cleanly", detail: "Review the prepared artifact and preserve one continuity note." },
    ],
    "6 hours": [
      { time: "0:00–0:45", owner: "YOU", label: "Protect presence", detail: familyShape },
      { time: "0:45–3:15", owner: "YOU", label: "Deep decision block", detail: `${projectPath.human} ${energyShape}.` },
      { time: "Alongside", owner: "NICE2", label: "Prepare the review object", detail: projectPath.delegated },
      { time: "3:15–5:15", owner: "YOU", label: "Review and integrate", detail: `Review the artifact, then ${pressureShape}.` },
      { time: "5:15–6:00", owner: "KEEP WARM", label: "Leave continuity", detail: "Record the next entry point and stop at the planned boundary." },
    ],
  };
  const evidenceIds = [...projectPath.evidence];
  if (scenario.familyAvailability === "Tonight" || scenario.mustNotSacrifice === "Protect family presence") evidenceIds.push("PUBLIC-SYNTHETIC-FAMILY-001");
  if (scenario.mustNotSacrifice === "Preserve creative continuity") evidenceIds.push("PUBLIC-SYNTHETIC-CREATIVE-001");
  if (scenario.mustNotSacrifice === "Protect recovery") evidenceIds.push("PUBLIC-SYNTHETIC-REAL-IDEAL-001");
  return {
    headline,
    supportLine,
    integratedJudgment: headline,
    rationale: `Preset ${scenario.presetId.replaceAll("-", " ")} combines one identity root with the selected project, ${scenario.timeAvailable}, ${scenario.energyLevel.toLowerCase()} energy, ${scenario.deadlinePressure.toLowerCase()} deadline pressure and family availability ${scenario.familyAvailability.toLowerCase()}. Life Threads contribute context; they do not decide independently.`,
    humanOnly: [projectPath.human, constraintShape[scenario.mustNotSacrifice], familyShape[0].toUpperCase() + familyShape.slice(1) + "."],
    delegableNow: [projectPath.delegated, "Organize evidence and open questions for human review; take no outside action."],
    minimalContinuity: [scenario.projectId === "project-novel" ? "Leave the next scene hinge and unresolved question." : "Capture one paragraph for the novel's next entry point.", "Name the next embodied practice or relationship action without pretending the plan completes it."],
    defer: [scenario.deadlinePressure === "Critical" ? "Non-release-blocking polish." : "Work that does not change the selected decision.", scenario.energyLevel === "Low" ? "Any work that extends beyond the planned stop." : "New architecture and new project scope."],
    tradeoff: `The plan protects ${scenario.mustNotSacrifice.toLowerCase()}, but leaves lower-priority work intentionally unfinished.`,
    uncertainty: "This is a prevalidated deterministic branch. The context note is saved for continuity but does not generate or alter the result.",
    changeConditions: ["Choose a different project or preset.", "Change time, energy, deadline pressure or family availability.", "Select a different hard constraint."],
    evidenceIds: [...new Set(evidenceIds)],
    counterevidence: scenario.projectId === "project-novel" ? "Continuity preparation can become a substitute for returning to the actual creative work." : "Stopping or simplifying may restore agency more effectively than adding another workflow.",
    humanReview: "You must confirm the time blocks and final judgment before anything is treated as committed.",
    timeBlocks: scheduleByTime[scenario.timeAvailable],
  };
}

function buildEvidence(): EvidenceObject[] {
  const base = publicEvidence.map((item, index): EvidenceObject => ({
    id: item.id,
    kind: index === 1 ? "Observed behavior" : index === 2 ? "Self-interpretation" : "Fact",
    title: item.title,
    content: item.quote,
    source: item.source,
    date: "July 2026",
    truthLayer: item.truthLayer,
    supports: index === 0 ? ["PUBLIC-HYPOTHESIS-A"] : ["PUBLIC-HYPOTHESIS-B"],
    contradicts: index === 0 ? [] : ["A single-track productivity explanation"],
    usedByScenarioIds: ["scenario-deadline-night"],
    connectedRecordIds: [`record-public-${index + 1}`],
    projectIds: index === 2 ? ["project-nice2", "project-bonavia"] : ["project-nice2"],
    lifeThreadIds: index === 0 ? ["founder", "novel-writer", "family-daughter"] : ["founder", "product-builder"],
    reviewStatus: "Approved public evidence",
    disclosureScope: "Public demo",
  }));
  return [
    ...base,
    ...publicHypotheses.map((item, index): EvidenceObject => ({
      id: item.id,
      kind: "Hypothesis",
      title: item.title,
      content: item.statement,
      source: "Approved public baseline",
      date: "July 2026",
      truthLayer: `Provisional hypothesis · ${item.confidence}`,
      supports: item.support ? [item.support] : [],
      contradicts: [item.counterevidence],
      usedByScenarioIds: ["scenario-deadline-night"],
      connectedRecordIds: [],
      projectIds: index === 2 ? ["project-novel"] : ["project-nice2"],
      lifeThreadIds: index === 2 ? ["novel-writer", "founder"] : ["founder", "product-builder"],
      reviewStatus: item.review,
      disclosureScope: "Public demo",
    })),
    {
      id: "PUBLIC-COUNTEREVIDENCE-001",
      kind: "Counterevidence",
      title: "Stopping can also preserve agency",
      content: "Alina can stop or defer paths that no longer feel meaningful.",
      source: "Approved public hypothesis boundary",
      date: "July 2026",
      truthLayer: "Counterevidence",
      supports: ["Epistemic limits"],
      contradicts: ["PUBLIC-HYPOTHESIS-A"],
      usedByScenarioIds: ["scenario-deadline-night"],
      connectedRecordIds: [],
      projectIds: ["project-nice2"],
      lifeThreadIds: ["founder"],
      reviewStatus: "Preserved",
      disclosureScope: "Public demo",
    },
    {
      id: "PUBLIC-SYNTHETIC-DECISION-001", kind: "Fact", title: "Final judgment remains human", content: "Preparation may be delegated; final product, identity and publication judgments remain with Alina.", source: "Labeled synthetic demo fixture", date: "July 2026", truthLayer: "Synthetic decision constraint", supports: ["Decision Architecture", "Power"], contradicts: ["Automatic executor authority"], usedByScenarioIds: ["scenario-deadline-night"], connectedRecordIds: [], projectIds: ["project-nice2", "project-bonavia", "project-novel"], lifeThreadIds: ["founder", "product-builder"], reviewStatus: "Synthetic demo fixture", disclosureScope: "Public demo only",
    },
    {
      id: "PUBLIC-SYNTHETIC-FAMILY-001", kind: "Self-interpretation", title: "Presence cannot be delegated", content: "Time with family is valuable because Alina is present; preparation can protect the time but cannot perform the relationship.", source: "Labeled synthetic demo fixture", date: "July 2026", truthLayer: "Synthetic values fixture", supports: ["Values", "Family", "Relationships"], contradicts: ["All valuable work is delegable"], usedByScenarioIds: ["scenario-deadline-night"], connectedRecordIds: [], projectIds: ["project-nice2", "project-bonavia"], lifeThreadIds: ["family-daughter", "founder"], reviewStatus: "Synthetic demo fixture", disclosureScope: "Public demo only",
    },
    {
      id: "PUBLIC-SYNTHETIC-CREATIVE-001", kind: "Observed behavior", title: "Creative continuity needs an honest restart point", content: "A scene hinge or practice target can preserve continuity, but it does not count as writing the scene or doing the practice.", source: "Labeled synthetic demo fixture", date: "July 2026", truthLayer: "Synthetic continuity fixture", supports: ["Creativity", "Embodiment"], contradicts: ["Planning equals practice"], usedByScenarioIds: ["scenario-deadline-night"], connectedRecordIds: [], projectIds: ["project-novel"], lifeThreadIds: ["novel-writer", "singer-musician"], reviewStatus: "Synthetic demo fixture", disclosureScope: "Public demo only",
    },
    {
      id: "PUBLIC-SYNTHETIC-MEMORY-001", kind: "Observed behavior", title: "A continuity note lowers re-entry cost", content: "Capturing current scene state, unresolved tension and the next question makes a later creative return easier to start.", source: "Labeled synthetic demo fixture", date: "July 2026", truthLayer: "Synthetic memory fixture", supports: ["Memory", "Identity Continuity"], contradicts: ["Every pause erases continuity"], usedByScenarioIds: ["scenario-deadline-night"], connectedRecordIds: [], projectIds: ["project-novel"], lifeThreadIds: ["novel-writer"], reviewStatus: "Synthetic demo fixture", disclosureScope: "Public demo only",
    },
    {
      id: "PUBLIC-SYNTHETIC-LEARNING-001", kind: "Observed behavior", title: "Learning happens through tested product work", content: "Building, checking and correcting a working product is the current public example of how technical capability grows.", source: "Labeled synthetic demo fixture", date: "July 2026", truthLayer: "Synthetic learning fixture", supports: ["Learning", "Agency"], contradicts: ["Credentials are required before building"], usedByScenarioIds: ["scenario-deadline-night"], connectedRecordIds: [], projectIds: ["project-nice2", "project-bonavia"], lifeThreadIds: ["product-builder", "founder"], reviewStatus: "Synthetic demo fixture", disclosureScope: "Public demo only",
    },
    {
      id: "PUBLIC-SYNTHETIC-RISK-001", kind: "Fact", title: "Reversible preview before production", content: "Public client changes are reviewed in an isolated Preview before the verified version can replace Production.", source: "Labeled synthetic demo fixture", date: "July 2026", truthLayer: "Synthetic risk-control fixture", supports: ["Risk", "Power"], contradicts: ["Ship irreversible changes without review"], usedByScenarioIds: ["scenario-deadline-night"], connectedRecordIds: [], projectIds: ["project-nice2"], lifeThreadIds: ["founder", "product-builder"], reviewStatus: "Synthetic demo fixture", disclosureScope: "Public demo only",
    },
    {
      id: "PUBLIC-SYNTHETIC-WORK-001", kind: "Self-interpretation", title: "Work should expand agency", content: "The strongest work pattern in the public baseline is turning constrained ideas into usable systems that increase choice.", source: "Labeled synthetic demo fixture", date: "July 2026", truthLayer: "Synthetic work fixture", supports: ["Work", "Current Self"], contradicts: ["Visible output is the only measure of useful work"], usedByScenarioIds: [], connectedRecordIds: [], projectIds: ["project-nice2", "project-bonavia"], lifeThreadIds: ["founder", "product-builder"], reviewStatus: "Synthetic demo fixture", disclosureScope: "Public demo only",
    },
    {
      id: "PUBLIC-SYNTHETIC-REAL-IDEAL-001", kind: "Counterevidence", title: "Current allocation does not yet match the ideal", content: "Deadline-visible work still receives more time than creative practice, family presence and recovery.", source: "Labeled synthetic demo fixture", date: "July 2026", truthLayer: "Synthetic real-versus-ideal tension", supports: ["Ideal Self", "Values"], contradicts: ["Current behavior already reflects the desired balance"], usedByScenarioIds: ["scenario-deadline-night"], connectedRecordIds: [], projectIds: ["project-nice2", "project-bonavia"], lifeThreadIds: ["founder", "family-daughter", "novel-writer"], reviewStatus: "Synthetic demo fixture", disclosureScope: "Public demo only",
    },
    {
      id: "PUBLIC-SYNTHETIC-EPISTEMIC-001", kind: "Fact", title: "The public baseline is deliberately incomplete", content: "Private motives, private records and future behavior are outside this public demo and cannot be inferred from its fixtures.", source: "Labeled synthetic demo fixture", date: "July 2026", truthLayer: "Synthetic scope boundary", supports: ["Epistemic Limits", "Evidence Quality"], contradicts: ["The demo represents a complete person"], usedByScenarioIds: [], connectedRecordIds: [], projectIds: [], lifeThreadIds: ["founder"], reviewStatus: "Synthetic demo fixture", disclosureScope: "Public demo only",
    },
  ];
}

function artifactForTask(taskId: string, title: string): Delegation["artifact"] {
  if (taskId === "task-submission-checklist") return {
    title: "Release readiness checklist",
    summary: "Three review objects turn a broad submission request into a bounded, judge-ready artifact.",
    items: [
      { label: "Privacy", detail: "Scan the public bundle for secrets, private paths and unapproved personal data.", owner: "Nice2 prepares · Alina verifies", evidence: "Public build and privacy scan" },
      { label: "Route coverage", detail: "Check every public room, deep link, reset path and browser-local state transition.", owner: "Nice2 prepares · Alina verifies", evidence: "Deterministic route matrix" },
      { label: "Judge flow", detail: "Confirm the default path reaches a decision, bounded task, reality check and governed review.", owner: "Alina decides", evidence: "Founder demo scenario" },
    ],
  };
  if (taskId === "task-bonavia-qa") return {
    title: "BonaVia quality findings",
    summary: "A bounded QA replay with severity, recommendation, owner and visible evidence.",
    items: [
      { label: "Reading hierarchy", detail: "Make the parent-facing conclusion visible before supporting detail.", owner: "Alina approves", evidence: "Public report-quality fixture", severity: "High" },
      { label: "Evidence density", detail: "Keep the strongest evidence near the claim and move secondary detail lower.", owner: "Nice2 prepares", evidence: "Approved public product boundary", severity: "Medium" },
      { label: "Next action", detail: "End each section with one concrete action a family can understand and use.", owner: "Alina approves", evidence: "BonaVia project goal", severity: "Medium" },
    ],
  };
  if (taskId === "task-novel-continuity") return {
    title: "Novel continuity artifact",
    summary: "Enough narrative state to restart cleanly, without drafting final prose or inventing canon.",
    items: [
      { label: "Scene state", detail: "The active scene remains unresolved at the point of choice.", owner: "Nice2 preserves", evidence: "Existing public continuity fixture" },
      { label: "Tension", detail: "The character wants forward motion while the relationship requires restraint.", owner: "Alina interprets", evidence: "Novel Life Thread" },
      { label: "Open question", detail: "What changes if the character chooses presence over momentum?", owner: "Alina decides", evidence: "Unresolved continuity question" },
      { label: "Next entry point", detail: "Return at the first physical action after the withheld decision.", owner: "Nice2 prepares", evidence: "Continuity method fixture" },
    ],
  };
  return {
    title: `${title} · review artifact`,
    summary: "A deterministic, browser-local preparation object with no external action or identity writeback.",
    items: [
      { label: "Scope", detail: "Use only the selected public project context and requested outcome.", owner: "Nice2 prepares", evidence: "Browser-local task boundary" },
      { label: "Prepared result", detail: "Organize the request into a concise draft for human review.", owner: "Nice2 prepares", evidence: "Validated deterministic replay" },
      { label: "Review gate", detail: "Nothing is approved, published or acted on until Alina decides.", owner: "Alina decides", evidence: "Effective authority remains zero" },
    ],
  };
}

function buildInitialState(): PublicDemoState {
  const threads: PublicLifeThread[] = lifeThreads.map((thread) => ({
    ...thread,
    status: thread.id === "founder" || thread.id === "product-builder" ? "active"
      : thread.id === "novel-writer" || thread.id === "singer-musician" ? "needs_continuity"
        : thread.id === "family-daughter" ? "human_only" : "paused",
    linkedProjectIds: thread.id === "founder" || thread.id === "product-builder" ? ["project-nice2", "project-bonavia"]
      : thread.id === "novel-writer" ? ["project-novel"]
        : thread.id === "marketing-leader" ? ["project-bonavia"] : [],
    continuityActions: [thread.continuityNeed],
  }));
  const scenarioBase: Omit<PublicScenario, "output"> = {
    id: "scenario-deadline-night",
    presetId: "deadline-conflict",
    projectId: "project-nice2",
    happening: "A product submission is due tomorrow while several meaningful projects and family time still need attention.",
    decisionNeeded: "Choose what only Alina should do now and what her digital self can continue safely.",
    timeAvailable: "3 hours",
    energyLevel: "Steady",
    deadlinePressure: "Critical",
    familyAvailability: "Tonight",
    peopleInvolved: "Alina, her parents, and the Build Week review team",
    knownConstraints: "No external action, no identity writeback, and no private data.",
    mustNotSacrifice: "Protect final human judgment",
    scenarioDate: "July 2026 public founder scenario",
  };
  const auditEvents: AuditEvent[] = [
    { id: "audit-001", action: "PUBLIC_BASELINE_LOADED", objectType: "snapshot", objectId: "PUBLIC-DEMO-v1.0", detail: "Approved public and synthetic fixtures loaded.", at: "Baseline · 08:30" },
    { id: "audit-002", action: "SCENARIO_VARIANT_VALIDATED", objectType: "scenario", objectId: scenarioBase.id, detail: "Deterministic deadline-night scenario is ready.", at: "Baseline · 08:32" },
    { id: "audit-003", action: "REPLAY_RESULT_AVAILABLE", objectType: "delegation", objectId: "task-novel-continuity", detail: "Validated continuity replay is ready for review.", at: "Baseline · 08:34" },
  ];
  return {
    version: PUBLIC_DEMO_STATE_VERSION,
    demoStateVersion: PUBLIC_DEMO_STATE_VERSION,
    migrationVersion: PUBLIC_DEMO_MIGRATION_VERSION,
    lastSavedAt: INITIAL_SAVED_AT,
    lastUndo: null,
    identityRoot: { ...publicIdentityRoot, dossierLenses: buildLenses() },
    lifeThreads: threads,
    projects: [
      {
        id: "project-nice2", title: "Nice2 Build Week", linkedLifeThreadIds: ["founder", "product-builder", "marketing-leader"], status: "needs_decision",
        currentGoal: "Turn the public demo into a coherent, trusted product client.", nextHumanAction: "Commit the next focused work block.", nextDelegableAction: "Run the submission checklist.", recentActivity: "Baseline scenario variant prepared.",
        openCommitments: ["Final product judgment", "Judge-ready client flow"], delegationIds: ["task-submission-checklist"], outcomeIds: ["outcome-deadline-night"],
      },
      {
        id: "project-bonavia", title: "BonaVia Compass", linkedLifeThreadIds: ["founder", "marketing-leader", "product-builder"], status: "active",
        currentGoal: "Protect report quality while preparing the next product iteration.", nextHumanAction: "Confirm the highest-value correction.", nextDelegableAction: "Prepare a bounded report-quality QA.", recentActivity: "Baseline QA scope prepared.",
        openCommitments: ["Review QA result"], delegationIds: ["task-bonavia-qa"], outcomeIds: [],
      },
      {
        id: "project-novel", title: "The Novel", linkedLifeThreadIds: ["novel-writer"], status: "continuity",
        currentGoal: "Keep narrative continuity intact during product deadlines.", nextHumanAction: "Choose the next scene when writing time returns.", nextDelegableAction: "Prepare a continuity note from existing public fixture material.", recentActivity: "Baseline continuity replay completed.",
        openCommitments: ["Capture the next scene hinge"], delegationIds: ["task-novel-continuity"], outcomeIds: [],
      },
    ],
    activeScenario: { ...scenarioBase, output: scenarioOutput(scenarioBase) },
    committedPlan: null,
    delegations: [
      {
        id: "task-submission-checklist", projectId: "project-nice2", title: "Submission checklist", requestedOutcome: "Organize the final technical, privacy, responsive and judge-flow checks.",
        contextUsed: ["Committed scenario", "Nice2 public client scope", "Approved public baseline"], permission: "Internal draft preparation only", status: "inbox", replayLabel: "Validated replay",
        result: "Checklist grouped into product coherence, privacy, responsive UI, deployment readiness and final judge-flow checks.", citationEvidenceIds: ["PUBLIC-EVIDENCE-002"], externalAction: false, identityWriteback: false, updatedAt: "Baseline · 08:31",
        artifact: artifactForTask("task-submission-checklist", "Submission checklist"),
      },
      {
        id: "task-bonavia-qa", projectId: "project-bonavia", title: "BonaVia QA", requestedOutcome: "Prepare a bounded report-quality review without changing production.",
        contextUsed: ["BonaVia project goal", "Public product-quality boundaries"], permission: "Draft findings only", status: "in_progress", replayLabel: "Validated replay",
        result: "A concise QA brief identifies readability, evidence hierarchy and next review priorities.", citationEvidenceIds: ["PUBLIC-EVIDENCE-003"], externalAction: false, identityWriteback: false, updatedAt: "Baseline · 08:33",
        artifact: artifactForTask("task-bonavia-qa", "BonaVia QA"),
      },
      {
        id: "task-novel-continuity", projectId: "project-novel", title: "Novel continuity note", requestedOutcome: "Preserve enough narrative state for the next writing session to restart cleanly.",
        contextUsed: ["Novel Life Thread", "Existing public continuity fixture"], permission: "Continuity draft only", status: "ready_for_review", replayLabel: "Validated replay",
        result: "The note preserves the active scene hinge, character tension and unresolved continuity questions without drafting final prose.", citationEvidenceIds: ["PUBLIC-EVIDENCE-001"], externalAction: false, identityWriteback: false, updatedAt: "Baseline · 08:34",
        artifact: artifactForTask("task-novel-continuity", "Novel continuity note"),
      },
    ],
    outcomes: [
      {
        id: "outcome-deadline-night", projectId: "project-nice2", scenarioId: scenarioBase.id, status: "awaiting_check_in", resultStatus: "PARTIAL",
        whatHappened: "The deadline work moved forward, but the result still needs a reality check-in.", differenceCause: "Competing commitments remained visible.", surprise: "A small continuity action preserved momentum.", chooseAgain: "Undecided",
        supported: [], weakened: [], stillUnknown: ["Whether the plan reduces longer-term fragmentation."], nextExperiment: "Compare three high-pressure evenings.", identityUse: "undecided",
      },
    ],
    evidenceObjects: buildEvidence(),
    candidateReviews: [
      {
        id: "candidate-identity-allocation", title: publicHypotheses[0].title, statement: publicHypotheses[0].statement,
        evidenceIds: ["PUBLIC-EVIDENCE-001", "PUBLIC-EVIDENCE-002"], counterevidence: publicHypotheses[0].counterevidence, status: "pending",
      },
    ],
    confirmedRecords: [
      { id: "record-public-1", title: "One governed identity root", statement: "One identity root connects every active Life Thread.", snapshotVersion: "PUBLIC-DEMO-v1.0", reviewAction: "Baseline approved", confirmedAt: "Approved public baseline" },
      { id: "record-public-2", title: "Multidimensional public identity", statement: "Multiple meaningful lives remain visible without becoming separate decision-makers.", snapshotVersion: "PUBLIC-DEMO-v1.0", reviewAction: "Baseline approved", confirmedAt: "Approved public baseline" },
      { id: "record-public-3", title: "Human-controlled authority", statement: "Understanding may expand while effective authority remains zero by default.", snapshotVersion: "PUBLIC-DEMO-v1.0", reviewAction: "Baseline approved", confirmedAt: "Approved public baseline" },
    ],
    snapshot: {
      version: "PUBLIC-DEMO-v1.0", publicSources: 3, evidenceSpans: 16, pendingCandidates: 1, confirmedRecords: 3,
      contradictions: 2, auditEvents: auditEvents.length, effectiveAuthority: 0, canonicalWriteback: false,
    },
    auditEvents,
    demoMetadata: {
      mode: "public-founder-demo", dataClass: "approved-public-and-synthetic", storageScope: "browser-local",
      lastActivity: "Baseline loaded · 08:34", resetAvailable: true,
    },
  };
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function createInitialPublicDemoState(): PublicDemoState {
  return clone(buildInitialState());
}

function appendAudit(state: PublicDemoState, action: string, objectType: string, objectId: string, detail: string): PublicDemoState {
  const event: AuditEvent = { id: `audit-${state.auditEvents.length + 1}`, action, objectType, objectId, detail, at: "Just now" };
  const auditEvents = [...state.auditEvents, event];
  return {
    ...state,
    auditEvents,
    snapshot: { ...state.snapshot, auditEvents: auditEvents.length },
    demoMetadata: { ...state.demoMetadata, lastActivity: "Just now" },
  };
}

function updateDelegation(state: PublicDemoState, taskId: string, patch: Partial<Delegation>) {
  return { ...state, delegations: state.delegations.map((task) => task.id === taskId ? { ...task, ...patch, updatedAt: "Just now" } : task) };
}

function outcomeEvidenceId(outcomeId: string) {
  return `evidence-outcome-${outcomeId}`;
}

function outcomeCandidateStatement() {
  return "In this recorded outcome, a bounded preparation step appeared to preserve project continuity under deadline pressure.";
}

function buildOutcomeEvidence(state: PublicDemoState, outcome: Outcome, connectedRecordIds: string[] = []): EvidenceObject {
  const project = state.projects.find((item) => item.id === outcome.projectId);
  const result = outcome.resultStatus.replaceAll("_", " ").toLowerCase();
  const details = [
    `Result: ${result}.`,
    outcome.whatHappened.trim() ? `What changed: ${outcome.whatHappened.trim()}` : "What changed: no narrative change was entered.",
    outcome.surprise.trim() ? `What surprised you: ${outcome.surprise.trim()}` : "What surprised you: no surprise was entered.",
    outcome.differenceCause.trim() ? `Difference cause: ${outcome.differenceCause.trim()}` : "",
  ].filter(Boolean);
  return {
    id: outcomeEvidenceId(outcome.id),
    kind: "Observed behavior",
    title: `Reality outcome · ${project?.title ?? "Linked project"}`,
    content: details.join(" "),
    source: "Reality Feedback Loop",
    date: "Just now",
    truthLayer: "Recorded browser-local outcome",
    supports: [outcomeCandidateStatement()],
    contradicts: outcome.weakened.length ? [...outcome.weakened] : ["No recorded contradiction; a single outcome remains insufficient for a stable identity pattern."],
    usedByScenarioIds: outcome.scenarioId ? [outcome.scenarioId] : [],
    connectedRecordIds,
    projectIds: [outcome.projectId],
    lifeThreadIds: [...(project?.linkedLifeThreadIds ?? [])],
    reviewStatus: "Browser-local outcome",
    disclosureScope: "Public demo browser only",
  };
}

function reducePublicDemoState(state: PublicDemoState, action: PublicDemoAction): PublicDemoState {

  if (action.type === "scenario/update") {
    const nextBase = { ...state.activeScenario, ...action.patch };
    const next = { ...nextBase, output: scenarioOutput(nextBase) };
    return { ...state, activeScenario: next };
  }

  if (action.type === "scenario/commit") {
    const taskIdByProject: Record<string, string> = {
      "project-nice2": "task-submission-checklist",
      "project-bonavia": "task-bonavia-qa",
      "project-novel": "task-novel-continuity",
    };
    const delegatedTaskId = taskIdByProject[state.activeScenario.projectId] ?? "task-submission-checklist";
    const existingPlan = state.committedPlan;
    const assumptionsMatch = committedPlanMatchesScenario(existingPlan, state.activeScenario);
    if (assumptionsMatch && existingPlan?.delegatedTaskIds.includes(delegatedTaskId)) return state;
    const plan: CommittedPlan = {
      id: "plan-public-001", scenarioId: state.activeScenario.id, projectId: state.activeScenario.projectId,
      assumptions: {
        presetId: state.activeScenario.presetId,
        timeAvailable: state.activeScenario.timeAvailable,
        energyLevel: state.activeScenario.energyLevel,
        deadlinePressure: state.activeScenario.deadlinePressure,
        familyAvailability: state.activeScenario.familyAvailability,
        mustNotSacrifice: state.activeScenario.mustNotSacrifice,
      },
      humanCommitment: state.activeScenario.output.humanOnly[0], delegatedTaskIds: [delegatedTaskId],
      expectedResult: `A reviewed preparation artifact for ${state.projects.find((project) => project.id === state.activeScenario.projectId)?.title ?? "the selected project"} and a protected human commitment.`, committedAt: "Just now",
    };
    let next = updateDelegation({ ...state, committedPlan: plan }, delegatedTaskId, { status: "queued" });
    next = { ...next, projects: next.projects.map((project) => project.id === plan.projectId ? { ...project, status: "active", recentActivity: "Plan committed just now." } : project) };
    return appendAudit(next, "SCENARIO_PLAN_COMMITTED", "plan", plan.id, "Integrated plan committed to the browser-local public demo.");
  }

  if (action.type === "delegation/queue") {
    const task = state.delegations.find((item) => item.id === action.taskId);
    if (!task || task.status === "queued" || task.status === "in_progress" || task.status === "ready_for_review" || task.status === "completed") return state;
    return appendAudit(updateDelegation(state, action.taskId, { status: "queued" }), "DELEGATION_QUEUED", "delegation", action.taskId, "Bounded task queued as a validated replay.");
  }
  if (action.type === "delegation/startReplay") {
    return appendAudit(updateDelegation(state, action.taskId, { status: "in_progress" }), "VALIDATED_REPLAY_STARTED", "delegation", action.taskId, "Deterministic replay moved to in progress; no worker was called.");
  }
  if (action.type === "delegation/finishReplay") {
    return appendAudit(updateDelegation(state, action.taskId, { status: "ready_for_review" }), "VALIDATED_REPLAY_READY", "delegation", action.taskId, "Prepared result is ready for human review.");
  }
  if (action.type === "delegation/runReplay") {
    return appendAudit(updateDelegation(state, action.taskId, { status: "ready_for_review" }), "VALIDATED_REPLAY_READY", "delegation", action.taskId, "One-click deterministic replay completed locally; no worker or service was called.");
  }
  if (action.type === "delegation/create") {
    const id = `task-local-${String(state.delegations.filter((item) => item.id.startsWith("task-local-")).length + 1).padStart(3, "0")}`;
    const task: Delegation = {
      ...action.task,
      id,
      status: "inbox",
      replayLabel: "Validated replay",
      result: "A deterministic public-demo result will be prepared for review.",
      artifact: artifactForTask(id, action.task.title),
      citationEvidenceIds: [],
      externalAction: false,
      identityWriteback: false,
      updatedAt: "Just now",
    };
    return appendAudit({ ...state, delegations: [...state.delegations, task] }, "BOUNDED_TASK_CREATED", "delegation", id, "Browser-local bounded task created with no external authority.");
  }
  if (action.type === "delegation/review") {
    const status: DelegationStatus = action.decision === "approve" ? "completed" : "queued";
    return appendAudit(updateDelegation(state, action.taskId, { status, reviewDecision: action.decision }), action.decision === "approve" ? "DELEGATION_RESULT_APPROVED" : "DELEGATION_REVISION_REQUESTED", "delegation", action.taskId, action.decision === "approve" ? "Human approved the prepared result." : "Human requested a bounded revision replay.");
  }
  if (action.type === "delegation/sendToLoop") {
    const task = state.delegations.find((item) => item.id === action.taskId);
    if (!task) return state;
    const existing = state.outcomes.find((item) => item.delegationId === task.id);
    if (existing) return state;
    const outcomes = [...state.outcomes, {
      id: `outcome-${task.id}`, projectId: task.projectId, scenarioId: state.activeScenario.id, planId: state.committedPlan?.id,
      delegationId: task.id, status: "awaiting_check_in" as const, resultStatus: "PARTIAL" as const,
      whatHappened: task.result, differenceCause: "Awaiting human reflection.", surprise: "", chooseAgain: "Undecided",
      supported: [], weakened: [], stillUnknown: ["Whether the prepared result changed the real project outcome."],
      nextExperiment: "Review the result against the next real project block.", identityUse: "undecided" as const,
    }];
    return appendAudit({ ...state, outcomes }, "DELEGATION_SENT_TO_LOOP", "delegation", task.id, "Prepared result connected to a browser-local reality check-in.");
  }
  if (action.type === "delegation/archive") {
    return appendAudit(updateDelegation(state, action.taskId, { status: "archived" }), "DELEGATION_ARCHIVED", "delegation", action.taskId, "Completed demo task archived.");
  }

  if (action.type === "outcome/save") {
    const currentOutcome = state.outcomes.find((outcome) => outcome.id === action.outcomeId);
    if (!currentOutcome || currentOutcome.status === "saved") return state;
    const proposedOutcome = { ...currentOutcome, ...action.patch };
    if (action.identityUse === "candidate" && !proposedOutcome.whatHappened.trim()) return state;
    const outcomes = state.outcomes.map((outcome) => outcome.id === action.outcomeId ? { ...outcome, ...action.patch, status: "saved" as const, identityUse: action.identityUse } : outcome);
    const savedOutcome = outcomes.find((outcome) => outcome.id === action.outcomeId);
    if (!savedOutcome) return state;
    const evidenceId = outcomeEvidenceId(savedOutcome.id);
    const existingEvidence = state.evidenceObjects.find((item) => item.id === evidenceId);
    const outcomeEvidence = buildOutcomeEvidence(state, savedOutcome, existingEvidence?.connectedRecordIds ?? []);
    const evidenceObjects = existingEvidence
      ? state.evidenceObjects.map((item) => item.id === evidenceId ? outcomeEvidence : item)
      : [...state.evidenceObjects, outcomeEvidence];
    let candidateReviews = state.candidateReviews;
    if (action.identityUse === "candidate" && !candidateReviews.some((candidate) => candidate.id === `candidate-${action.outcomeId}`)) {
      candidateReviews = [...candidateReviews, {
        id: `candidate-${action.outcomeId}`, title: "Possible reality-pattern update",
        statement: outcomeCandidateStatement(), evidenceIds: [evidenceId],
        counterevidence: "A single outcome cannot establish a stable identity pattern.", status: "pending" as const,
      }];
    }
    const projects = state.projects.map((project) => project.id === savedOutcome?.projectId ? {
      ...project,
      recentActivity: `Reality check-in recorded just now: ${(savedOutcome.whatHappened || savedOutcome.resultStatus).slice(0, 120)}`,
      outcomeIds: project.outcomeIds.includes(action.outcomeId) ? project.outcomeIds : [...project.outcomeIds, action.outcomeId],
    } : project);
    const linkedThreads = new Set(projects.find((project) => project.id === savedOutcome?.projectId)?.linkedLifeThreadIds ?? []);
    const lifeThreads = state.lifeThreads.map((thread) => linkedThreads.has(thread.id) && thread.status === "needs_continuity" ? {
      ...thread,
      continuityActions: [...thread.continuityActions, `Reality check-in recorded for ${projects.find((project) => project.id === savedOutcome?.projectId)?.title ?? "a linked project"}.`],
    } : thread);
    const next = {
      ...state,
      outcomes,
      projects,
      lifeThreads,
      evidenceObjects,
      candidateReviews,
      snapshot: {
        ...state.snapshot,
        evidenceSpans: evidenceObjects.length,
        pendingCandidates: candidateReviews.filter((candidate) => candidate.status === "pending" || candidate.status === "deferred").length,
      },
    };
    const auditAction = action.identityUse === "candidate" ? "OUTCOME_SENT_FOR_CANDIDATE_REVIEW" : action.identityUse === "excluded" ? "OUTCOME_EXCLUDED_FROM_IDENTITY" : "OUTCOME_SAVED";
    const candidateDetail = action.identityUse === "candidate" ? ` and Candidate candidate-${action.outcomeId}` : "";
    return appendAudit(next, auditAction, "outcome", action.outcomeId, `Reality check-in saved as browser-local Evidence ${evidenceId}${candidateDetail}.`);
  }

  if (action.type === "candidate/review") {
    const candidate = state.candidateReviews.find((item) => item.id === action.candidateId);
    if (!candidate || (candidate.status !== "pending" && candidate.status !== "deferred")) return state;
    const editedStatement = action.editedStatement?.trim();
    if (action.decision === "edit" && !editedStatement) return state;
    if (action.decision === "defer" && candidate.status === "deferred") return state;
    const statusByDecision: Record<typeof action.decision, Exclude<CandidateStatus, "pending">> = {
      approve: "approved", edit: "edited", reject: "rejected", defer: "deferred",
    };
    const normalizedStatus = statusByDecision[action.decision];
    const candidateReviews = state.candidateReviews.map((item) => item.id === action.candidateId ? {
      ...item,
      status: normalizedStatus,
      editedStatement: action.decision === "edit" ? editedStatement : item.editedStatement,
      deferredAt: action.decision === "defer" ? "Just now" : undefined,
    } : item);
    const normalizedBecomesRecord = action.decision === "approve" || action.decision === "edit";
    const pendingCandidates = candidateReviews.filter((item) => item.status === "pending" || item.status === "deferred").length;
    const nextSnapshotVersion = normalizedBecomesRecord ? "PUBLIC-DEMO-v1.1 Demo" : state.snapshot.version;
    const existingRecordId = `record-${candidate.id}`;
    const confirmedRecords = normalizedBecomesRecord && !state.confirmedRecords.some((record) => record.id === existingRecordId)
      ? [...state.confirmedRecords, {
        id: existingRecordId,
        candidateId: candidate.id,
        evidenceIds: [...candidate.evidenceIds],
        title: candidate.title,
        statement: action.decision === "edit" ? editedStatement! : candidate.statement,
        snapshotVersion: nextSnapshotVersion,
        reviewAction: action.decision === "edit" ? "Approved after edit" as const : "Approved as written" as const,
        confirmedAt: "Just now",
      }]
      : state.confirmedRecords;
    const evidenceObjects = normalizedBecomesRecord
      ? state.evidenceObjects.map((evidence) => candidate.evidenceIds.includes(evidence.id) && !evidence.connectedRecordIds.includes(existingRecordId)
        ? { ...evidence, connectedRecordIds: [...evidence.connectedRecordIds, existingRecordId] }
        : evidence)
      : state.evidenceObjects;
    const next = {
      ...state,
      candidateReviews,
      confirmedRecords,
      evidenceObjects,
      snapshot: {
        ...state.snapshot,
        pendingCandidates,
        confirmedRecords: confirmedRecords.length,
        version: nextSnapshotVersion,
      },
    };
    const reviewDetail = normalizedBecomesRecord
      ? `Evidence ${candidate.evidenceIds.join(", ")} linked to Confirmed Record ${existingRecordId}; the browser-local Snapshot advanced.`
      : "Candidate review changed without creating a Confirmed Record.";
    return appendAudit(next, `CANDIDATE_${action.decision.toUpperCase()}`, "candidate", action.candidateId, reviewDetail);
  }

  if (action.type === "identity/lensReview") {
    const identityRoot = { ...state.identityRoot, dossierLenses: state.identityRoot.dossierLenses.map((lens) => lens.id === action.lensId ? { ...lens, userReview: action.review } : lens) };
    return appendAudit({ ...state, identityRoot }, "DOSSIER_LENS_REVIEWED", "dossier_lens", action.lensId, `Public lens marked ${action.review.replaceAll("_", " ")}.`);
  }

  if (action.type === "lifeThread/setStatus") {
    const lifeThreads = state.lifeThreads.map((thread) => thread.id === action.threadId ? { ...thread, status: action.status } : thread);
    return appendAudit({ ...state, lifeThreads }, "LIFE_THREAD_STATUS_CHANGED", "life_thread", action.threadId, `Thread status changed to ${action.status}; identity root remains intact.`);
  }

  if (action.type === "lifeThread/addContinuity") {
    const clean = action.action.trim();
    if (!clean) return state;
    const lifeThreads = state.lifeThreads.map((thread) => thread.id === action.threadId ? { ...thread, continuityActions: [...thread.continuityActions, clean] } : thread);
    return appendAudit({ ...state, lifeThreads }, "CONTINUITY_ACTION_ADDED", "life_thread", action.threadId, clean);
  }

  return state;
}

function undoLabel(action: PublicDemoAction) {
  if (action.type === "candidate/review") return "Candidate review";
  if (action.type === "outcome/save") return "Reality check-in";
  if (action.type === "lifeThread/setStatus" || action.type === "lifeThread/addContinuity") return "Life Thread update";
  if (action.type.startsWith("delegation/")) return "Task update";
  if (action.type.startsWith("scenario/")) return "Decision update";
  if (action.type === "identity/lensReview") return "Lens review";
  return "Last action";
}

function snapshotForUndo(state: PublicDemoState) {
  return JSON.stringify({ ...state, lastUndo: null });
}

export function publicDemoReducer(state: PublicDemoState, action: PublicDemoAction): PublicDemoState {
  if (action.type === "demo/reset") return createInitialPublicDemoState();
  if (action.type === "demo/undo") {
    if (!state.lastUndo) return state;
    try {
      return { ...(JSON.parse(state.lastUndo.snapshot) as PublicDemoState), lastUndo: null, lastSavedAt: ACTION_SAVED_AT };
    } catch {
      return state;
    }
  }
  const next = reducePublicDemoState(state, action);
  if (next === state) return state;
  return {
    ...next,
    version: PUBLIC_DEMO_STATE_VERSION,
    demoStateVersion: PUBLIC_DEMO_STATE_VERSION,
    migrationVersion: PUBLIC_DEMO_MIGRATION_VERSION,
    lastSavedAt: ACTION_SAVED_AT,
    lastUndo: { label: undoLabel(action), snapshot: snapshotForUndo(state) },
  };
}

export type PublicDemoRestoreStatus = "fresh" | "restored" | "migrated" | "recovered";

function mergeById<T extends { id: string }>(baseline: T[], previous: T[] | undefined): T[] {
  if (!Array.isArray(previous)) return baseline;
  const baselineIds = new Set(baseline.map((item) => item.id));
  return [
    ...baseline.map((item) => ({ ...item, ...previous.find((saved) => saved.id === item.id) })),
    ...previous.filter((item) => !baselineIds.has(item.id)),
  ];
}

export function restorePublicDemoStateWithStatus(raw: string | null): { state: PublicDemoState; status: PublicDemoRestoreStatus } {
  if (!raw) return { state: createInitialPublicDemoState(), status: "fresh" };
  try {
    const parsed = JSON.parse(raw) as Partial<PublicDemoState>;
    if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.auditEvents) || !parsed.identityRoot) {
      return { state: createInitialPublicDemoState(), status: "recovered" };
    }
    const savedVersion = Number(parsed.demoStateVersion ?? parsed.version ?? 1);
    if (savedVersion < PUBLIC_DEMO_STATE_VERSION) {
      const initial = createInitialPublicDemoState();
      const previous = parsed as Partial<PublicDemoState>;
      const mergedProjects = mergeById(initial.projects, previous.projects);
      const mergedLifeThreads = mergeById(initial.lifeThreads, previous.lifeThreads);
      const mergedDelegations = mergeById(initial.delegations, previous.delegations).map((task) => ({
        ...task,
        artifact: task.artifact ?? artifactForTask(task.id, task.title),
      }));
      let mergedConfirmedRecords = mergeById(initial.confirmedRecords, previous.confirmedRecords);
      const mergedOutcomes = mergeById(initial.outcomes, previous.outcomes);
      let mergedCandidates = mergeById(initial.candidateReviews, previous.candidateReviews);
      let mergedEvidence = mergeById(initial.evidenceObjects, previous.evidenceObjects);
      const previousLenses = previous.identityRoot?.dossierLenses ?? [];
      const identityRoot = {
        ...initial.identityRoot,
        ...previous.identityRoot,
        dossierLenses: initial.identityRoot.dossierLenses.map((lens) => ({
          ...lens,
          userReview: previousLenses.find((saved) => saved.id === lens.id)?.userReview,
        })),
      };
      const savedScenario = previous.activeScenario;
      const candidateConstraint = savedScenario?.mustNotSacrifice;
      const validConstraints: HardConstraint[] = ["Protect final human judgment", "Protect family presence", "Preserve creative continuity", "Protect recovery"];
      const scenarioBase: Omit<PublicScenario, "output"> = {
        ...initial.activeScenario,
        ...savedScenario,
        presetId: savedScenario?.presetId ?? initial.activeScenario.presetId,
        mustNotSacrifice: validConstraints.includes(candidateConstraint as HardConstraint) ? candidateConstraint as HardConstraint : initial.activeScenario.mustNotSacrifice,
      };
      const activeScenario = { ...scenarioBase, output: scenarioOutput(scenarioBase) };
      const committedPlan = previous.committedPlan ? {
        ...previous.committedPlan,
        assumptions: {
          presetId: previous.committedPlan.assumptions?.presetId ?? activeScenario.presetId,
          timeAvailable: previous.committedPlan.assumptions?.timeAvailable ?? activeScenario.timeAvailable,
          energyLevel: previous.committedPlan.assumptions?.energyLevel ?? activeScenario.energyLevel,
          deadlinePressure: previous.committedPlan.assumptions?.deadlinePressure ?? activeScenario.deadlinePressure,
          familyAvailability: previous.committedPlan.assumptions?.familyAvailability ?? activeScenario.familyAvailability,
          mustNotSacrifice: previous.committedPlan.assumptions?.mustNotSacrifice ?? activeScenario.mustNotSacrifice,
        },
      } as CommittedPlan : null;
      const migrationState = {
        ...initial,
        ...parsed,
        identityRoot,
        lifeThreads: mergedLifeThreads,
        projects: mergedProjects,
        activeScenario,
        committedPlan,
        delegations: mergedDelegations,
        outcomes: mergedOutcomes,
        candidateReviews: mergedCandidates,
        confirmedRecords: mergedConfirmedRecords,
        evidenceObjects: mergedEvidence,
      } as PublicDemoState;

      for (const outcome of mergedOutcomes.filter((item) => item.status === "saved")) {
        const evidenceId = outcomeEvidenceId(outcome.id);
        const candidateId = `candidate-${outcome.id}`;
        const connectedRecordIds = mergedConfirmedRecords.filter((record) => record.candidateId === candidateId).map((record) => record.id);
        const migratedEvidence = buildOutcomeEvidence(migrationState, outcome, connectedRecordIds);
        const existingIndex = mergedEvidence.findIndex((item) => item.id === evidenceId);
        if (existingIndex >= 0) mergedEvidence = mergedEvidence.map((item, index) => index === existingIndex ? { ...migratedEvidence, connectedRecordIds: [...new Set([...item.connectedRecordIds, ...connectedRecordIds])] } : item);
        else mergedEvidence = [...mergedEvidence, migratedEvidence];
        mergedCandidates = mergedCandidates.map((candidate) => candidate.id === candidateId && candidate.evidenceIds.length === 0
          ? { ...candidate, evidenceIds: [evidenceId] }
          : candidate);
        mergedConfirmedRecords = mergedConfirmedRecords.map((record) => record.candidateId === candidateId
          ? { ...record, evidenceIds: record.evidenceIds?.length ? record.evidenceIds : [evidenceId] }
          : record);
      }
      const pendingCandidates = mergedCandidates.filter((candidate) => candidate.status === "pending" || candidate.status === "deferred").length;
      return {
        state: {
          ...initial,
          ...parsed,
          identityRoot,
          lifeThreads: mergedLifeThreads,
          projects: mergedProjects,
          activeScenario,
          committedPlan,
          delegations: mergedDelegations,
          outcomes: mergedOutcomes,
          candidateReviews: mergedCandidates,
          confirmedRecords: mergedConfirmedRecords,
          evidenceObjects: mergedEvidence,
          snapshot: {
            ...initial.snapshot,
            ...previous.snapshot,
            evidenceSpans: mergedEvidence.length,
            pendingCandidates,
            confirmedRecords: mergedConfirmedRecords.length,
          },
          version: PUBLIC_DEMO_STATE_VERSION,
          demoStateVersion: PUBLIC_DEMO_STATE_VERSION,
          migrationVersion: PUBLIC_DEMO_MIGRATION_VERSION,
          lastSavedAt: ACTION_SAVED_AT,
          lastUndo: null,
        } as PublicDemoState,
        status: "migrated",
      };
    }
    if (parsed.version !== PUBLIC_DEMO_STATE_VERSION || parsed.demoStateVersion !== PUBLIC_DEMO_STATE_VERSION) {
      return { state: createInitialPublicDemoState(), status: "recovered" };
    }
    return { state: parsed as PublicDemoState, status: "restored" };
  } catch {
    return { state: createInitialPublicDemoState(), status: "recovered" };
  }
}

export function restorePublicDemoState(raw: string | null): PublicDemoState {
  return restorePublicDemoStateWithStatus(raw).state;
}

export type PublicObjectSelection =
  | { kind: "evidence" | "thread" | "task" | "outcome" | "candidate"; id: string }
  | { kind: "invalid"; id: string }
  | null;

export function resolvePublicObjectSelection(search: string, state: PublicDemoState): PublicObjectSelection {
  const params = new URLSearchParams(search);
  const candidates = [
    { kind: "evidence" as const, key: "evidence", exists: (id: string) => state.evidenceObjects.some((item) => item.id === id) },
    { kind: "thread" as const, key: "thread", exists: (id: string) => state.lifeThreads.some((item) => item.id === id) },
    { kind: "task" as const, key: "task", exists: (id: string) => state.delegations.some((item) => item.id === id) },
    { kind: "outcome" as const, key: "outcome", exists: (id: string) => state.outcomes.some((item) => item.id === id) },
    { kind: "candidate" as const, key: "candidate", exists: (id: string) => state.candidateReviews.some((item) => item.id === id) },
  ];
  for (const candidate of candidates) {
    const id = params.get(candidate.key);
    if (id) return candidate.exists(id) ? { kind: candidate.kind, id } : { kind: "invalid", id };
  }
  return null;
}

export type HomeNextMoveKind = "final-decision" | "committed-plan-review" | "candidate-review" | "reality-check-in" | "result-review" | "human-commitment";

export type HomeNextMove = {
  id: string;
  kind: HomeNextMoveKind;
  title: string;
  supportingLabel: string;
  supportingCopy: string;
  ctaLabel: string;
  route: string;
};

const nextMovePresentation: Record<HomeNextMoveKind, Pick<HomeNextMove, "supportingLabel" | "supportingCopy" | "ctaLabel">> = {
  "final-decision": {
    supportingLabel: "A decision only you can make",
    supportingCopy: "Bring the competing demands into one decision, then separate what remains yours from what can continue without you.",
    ctaLabel: "Decide the next block",
  },
  "committed-plan-review": {
    supportingLabel: "Your integrated plan",
    supportingCopy: "Review the conditions and the boundary between your judgment and bounded preparation.",
    ctaLabel: "Review this plan",
  },
  "candidate-review": {
    supportingLabel: "A self-understanding needs review",
    supportingCopy: "Inspect the statement, its Evidence and its limits before it can become a confirmed record.",
    ctaLabel: "Review this understanding",
  },
  "reality-check-in": {
    supportingLabel: "Reality is ready to be checked",
    supportingCopy: "Compare the committed plan with what actually happened and record only what this outcome supports.",
    ctaLabel: "Reflect on what happened",
  },
  "result-review": {
    supportingLabel: "Prepared work is ready",
    supportingCopy: "Review the bounded artifact before it can move into the Reality Loop.",
    ctaLabel: "Review prepared work",
  },
  "human-commitment": {
    supportingLabel: "Your commitment",
    supportingCopy: "Return to the human-only action that the committed decision kept with you.",
    ctaLabel: "Open your commitment",
  },
};

export function createHomeNextMove(kind: HomeNextMoveKind, id: string, title: string): HomeNextMove {
  const route = kind === "final-decision" || kind === "committed-plan-review" || kind === "human-commitment"
    ? "/scenario"
    : kind === "candidate-review"
      ? `/console-demo?room=study&candidate=${encodeURIComponent(id)}`
      : kind === "reality-check-in"
        ? `/loop?outcome=${encodeURIComponent(id)}`
        : `/studio?task=${encodeURIComponent(id)}`;
  return { id, kind, title, ...nextMovePresentation[kind], route };
}

export function selectNeedsYou(state: PublicDemoState): HomeNextMove[] {
  const items: HomeNextMove[] = [];
  if (!state.committedPlan) items.push(createHomeNextMove("final-decision", "scenario-decision", "Final scenario decision needed"));
  state.candidateReviews
    .filter((item) => item.status === "pending" || item.status === "deferred")
    .forEach((item) => items.push(createHomeNextMove("candidate-review", item.id, `${item.title} needs review`)));
  state.outcomes
    .filter((item) => item.status === "awaiting_check_in")
    .forEach((item) => items.push(createHomeNextMove("reality-check-in", item.id, "Reality check-in due")));
  state.delegations
    .filter((item) => item.status === "ready_for_review")
    .forEach((item) => items.push(createHomeNextMove("result-review", item.id, `${item.title} is ready for review`)));
  if (state.committedPlan) {
    const projectTitle = state.projects.find((project) => project.id === state.committedPlan?.projectId)?.title ?? "the selected project";
    items.push(createHomeNextMove("committed-plan-review", state.committedPlan.id, `Review the committed plan for ${projectTitle}`));
    items.push(createHomeNextMove("human-commitment", state.committedPlan.id, state.committedPlan.humanCommitment));
  }
  return items;
}

export function selectHomeNextMove(state: PublicDemoState): HomeNextMove | null {
  return selectNeedsYou(state)[0] ?? null;
}

export function selectCanContinueWithoutYou(state: PublicDemoState) {
  return state.delegations.filter((item) => item.status === "queued" || item.status === "in_progress" || item.status === "ready_for_review");
}

export function selectCurrentDecisionEvidence(state: PublicDemoState) {
  return state.activeScenario.output.evidenceIds
    .map((id) => state.evidenceObjects.find((item) => item.id === id))
    .filter((item): item is EvidenceObject => Boolean(item));
}
