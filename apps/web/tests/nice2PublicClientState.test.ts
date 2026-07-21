import test from "node:test";
import assert from "node:assert/strict";

import {
  createInitialPublicDemoState,
  evidenceGovernanceGroup,
  publicDemoReducer,
  restorePublicDemoState,
  restorePublicDemoStateWithStatus,
  resolvePublicObjectSelection,
  selectCanContinueWithoutYou,
  selectCurrentDecisionEvidence,
  selectNeedsYou,
} from "../src/nice2/nice2PublicClientState.ts";
import * as publicClientStateModule from "../src/nice2/nice2PublicClientState.ts";
import { readFile } from "node:fs/promises";

test("initial public client is one resettable state with projects, threads, dossier lenses and governance", () => {
  const state = createInitialPublicDemoState();

  assert.equal(state.demoMetadata.storageScope, "browser-local");
  assert.equal(state.projects.length, 3);
  assert.equal(state.lifeThreads.length, 8);
  assert.equal(state.identityRoot.dossierLenses.length, 25);
  assert.ok(state.projects.every((project) => project.linkedLifeThreadIds.length > 0));
  assert.ok(state.projects.every((project) => !state.lifeThreads.some((thread) => thread.id === project.id)));
  assert.equal(state.snapshot.pendingCandidates, 1);
  assert.equal(state.snapshot.confirmedRecords, 3);
  assert.equal(state.snapshot.effectiveAuthority, 0);
  assert.equal(state.demoStateVersion, 5);
  assert.equal(state.migrationVersion, 5);
  assert.equal(state.evidenceObjects.length, 16);
  assert.equal(new Set(state.identityRoot.dossierLenses.map((lens) => lens.understanding)).size, 25);
  assert.ok(state.identityRoot.dossierLenses.every((lens) => !lens.understanding.includes("is represented as")));
  assert.ok(state.identityRoot.dossierLenses.every((lens) => lens.supportingEvidenceIds.every((id) => state.evidenceObjects.some((evidence) => evidence.id === id))));
  assert.deepEqual(state.identityRoot.dossierLenses.slice(0, 6).map((lens) => lens.label), ["Narrative Identity", "Decision Architecture", "Values", "Agency", "Memory", "Contradictions"]);
  assert.ok(state.evidenceObjects.some((evidence) => evidence.reviewStatus === "Approved public evidence"));
  assert.ok(state.evidenceObjects.some((evidence) => evidence.reviewStatus === "Synthetic demo fixture"));
  assert.ok(state.delegations.every((task) => task.artifact.items.length >= 3));
  assert.match(state.lastSavedAt, /^2026-/);
});

test("legacy browser state migrates without losing user work and corrupt state recovers explicitly", () => {
  const legacy = createInitialPublicDemoState() as Record<string, unknown>;
  legacy.version = 1;
  delete legacy.demoStateVersion;
  delete legacy.migrationVersion;
  delete legacy.lastSavedAt;
  delete legacy.lastUndo;
  (legacy.projects as Array<{ currentGoal: string }>)[0].currentGoal = "Preserve this browser-local edit";

  const migrated = restorePublicDemoStateWithStatus(JSON.stringify(legacy));
  assert.equal(migrated.status, "migrated");
  assert.equal(migrated.state.projects[0].currentGoal, "Preserve this browser-local edit");
  assert.equal(migrated.state.demoStateVersion, 5);
  assert.equal(migrated.state.evidenceObjects.length, 16);
  assert.ok(migrated.state.delegations.every((task) => task.artifact.items.length >= 3));

  const recovered = restorePublicDemoStateWithStatus("{broken-json");
  assert.equal(recovered.status, "recovered");
  assert.equal(recovered.state.demoStateVersion, 5);
});

test("every visible deterministic Scenario control changes the result while the context note stays non-generative", () => {
  const initial = createInitialPublicDemoState();
  const variants = [
    { projectId: "project-novel" },
    { timeAvailable: "1 hour" as const },
    { energyLevel: "Low" as const },
    { deadlinePressure: "Light" as const },
    { familyAvailability: "Tomorrow" as const },
    { mustNotSacrifice: "Protect recovery" as const },
  ];
  for (const patch of variants) {
    const next = publicDemoReducer(initial, { type: "scenario/update", patch });
    assert.notDeepEqual(next.activeScenario.output, initial.activeScenario.output);
  }

  const contextOnly = publicDemoReducer(initial, { type: "scenario/update", patch: { happening: "A completely different free-text note" } });
  assert.deepEqual(contextOnly.activeScenario.output, initial.activeScenario.output);
  assert.ok(initial.activeScenario.output.timeBlocks.length >= 3);
  assert.match(initial.activeScenario.output.humanReview, /confirm/i);
});

test("committing a scenario updates Home attention, Studio work and Loop source objects", () => {
  const initial = createInitialPublicDemoState();
  const adjusted = publicDemoReducer(initial, {
    type: "scenario/update",
    patch: { timeAvailable: "6 hours", familyAvailability: "Tomorrow", deadlinePressure: "Critical" },
  });
  const committed = publicDemoReducer(adjusted, { type: "scenario/commit" });

  assert.equal(committed.committedPlan?.scenarioId, committed.activeScenario.id);
  assert.equal(committed.committedPlan?.assumptions.timeAvailable, "6 hours");
  assert.equal(committed.delegations.find((task) => task.id === "task-submission-checklist")?.status, "queued");
  assert.ok(committed.auditEvents.some((event) => event.action === "SCENARIO_PLAN_COMMITTED"));
  assert.ok(selectNeedsYou(committed).some((item) => item.kind === "human-commitment"));
  assert.ok(selectCanContinueWithoutYou(committed).some((item) => item.status === "queued"));
});

test("validated replay moves through queue, review and Loop without external action or identity writeback", () => {
  let state = createInitialPublicDemoState();
  state = publicDemoReducer(state, { type: "delegation/queue", taskId: "task-bonavia-qa" });
  state = publicDemoReducer(state, { type: "delegation/startReplay", taskId: "task-bonavia-qa" });
  state = publicDemoReducer(state, { type: "delegation/finishReplay", taskId: "task-bonavia-qa" });
  state = publicDemoReducer(state, { type: "delegation/review", taskId: "task-bonavia-qa", decision: "approve" });
  state = publicDemoReducer(state, { type: "delegation/sendToLoop", taskId: "task-bonavia-qa" });

  const task = state.delegations.find((item) => item.id === "task-bonavia-qa");
  const outcome = state.outcomes.find((item) => item.delegationId === task?.id);
  assert.equal(task?.status, "completed");
  assert.equal(task?.externalAction, false);
  assert.equal(task?.identityWriteback, false);
  assert.equal(outcome?.status, "awaiting_check_in");
  assert.ok(state.auditEvents.some((event) => event.action === "DELEGATION_SENT_TO_LOOP"));
});

test("candidate review changes demo counts, snapshot and audit while remaining ephemeral", () => {
  const initial = createInitialPublicDemoState();
  const next = publicDemoReducer(initial, {
    type: "candidate/review",
    candidateId: "candidate-identity-allocation",
    decision: "approve",
  });

  assert.equal(next.snapshot.pendingCandidates, 0);
  assert.equal(next.snapshot.confirmedRecords, 4);
  assert.equal(next.snapshot.version, "PUBLIC-DEMO-v1.1 Demo");
  assert.equal(next.snapshot.canonicalWriteback, false);
  assert.equal(next.auditEvents.length, initial.auditEvents.length + 1);

  const undone = publicDemoReducer(next, { type: "demo/undo" });
  assert.equal(undone.snapshot.pendingCandidates, 1);
  assert.equal(undone.snapshot.confirmedRecords, 3);
  assert.equal(undone.candidateReviews[0].status, "pending");
});

test("one-click validated replay and local bounded task never imply external authority", () => {
  let state = createInitialPublicDemoState();
  state = publicDemoReducer(state, {
    type: "delegation/create",
    task: {
      projectId: "project-nice2",
      title: "Prepare judge notes",
      requestedOutcome: "A concise review-ready note",
      contextUsed: ["Public demo state"],
      permission: "Draft preparation only",
    },
  });
  const created = state.delegations.at(-1)!;
  assert.equal(created.status, "inbox");
  assert.equal(created.externalAction, false);
  assert.equal(created.identityWriteback, false);
  assert.ok(created.artifact.items.length >= 3);

  state = publicDemoReducer(state, { type: "delegation/runReplay", taskId: created.id });
  assert.equal(state.delegations.at(-1)?.status, "ready_for_review");
  assert.ok(state.auditEvents.some((event) => event.action === "VALIDATED_REPLAY_READY"));
});

test("saving a reality check closes Home attention and updates project and relevant thread continuity", () => {
  let state = createInitialPublicDemoState();
  state = publicDemoReducer(state, { type: "delegation/review", taskId: "task-novel-continuity", decision: "approve" });
  state = publicDemoReducer(state, { type: "delegation/sendToLoop", taskId: "task-novel-continuity" });
  const outcome = state.outcomes.find((item) => item.delegationId === "task-novel-continuity")!;
  const continuityBefore = state.lifeThreads.find((thread) => thread.id === "novel-writer")!.continuityActions.length;
  assert.ok(selectNeedsYou(state).some((item) => item.id === outcome.id));

  state = publicDemoReducer(state, { type: "outcome/save", outcomeId: outcome.id, identityUse: "undecided", patch: { whatHappened: "The continuity artifact made the next writing entry point clear." } });
  assert.equal(state.outcomes.find((item) => item.id === outcome.id)?.status, "saved");
  assert.ok(!selectNeedsYou(state).some((item) => item.id === outcome.id));
  assert.match(state.projects.find((project) => project.id === "project-novel")!.recentActivity, /Reality check-in recorded/);
  assert.equal(state.lifeThreads.find((thread) => thread.id === "novel-writer")!.continuityActions.length, continuityBefore + 1);
  assert.ok(state.auditEvents.some((event) => event.action === "OUTCOME_SAVED"));
});

test("deep links resolve supported public objects and reject stale ids gracefully", () => {
  const state = createInitialPublicDemoState();
  assert.deepEqual(resolvePublicObjectSelection("?thread=founder", state), { kind: "thread", id: "founder" });
  assert.deepEqual(resolvePublicObjectSelection("?task=task-novel-continuity", state), { kind: "task", id: "task-novel-continuity" });
  assert.deepEqual(resolvePublicObjectSelection("?outcome=outcome-deadline-night", state), { kind: "outcome", id: "outcome-deadline-night" });
  assert.deepEqual(resolvePublicObjectSelection("?candidate=candidate-identity-allocation", state), { kind: "candidate", id: "candidate-identity-allocation" });
  assert.deepEqual(resolvePublicObjectSelection("?evidence=missing", state), { kind: "invalid", id: "missing" });
});

test("persisted browser state restores safely and reset returns the exact initial demo", () => {
  const initial = createInitialPublicDemoState();
  const committed = publicDemoReducer(initial, { type: "scenario/commit" });
  assert.deepEqual(restorePublicDemoState(JSON.stringify(committed)), committed);
  assert.deepEqual(restorePublicDemoState("not-json"), initial);
  assert.deepEqual(publicDemoReducer(committed, { type: "demo/reset" }), initial);
});

test("the initial public fixture has stable baseline time labels and the renamed high-leverage preset", async () => {
  const state = createInitialPublicDemoState();
  assert.equal(JSON.stringify(state).includes("Today"), false);
  const scenarioSource = await readFile(new URL("../src/nice2/publicClient/ScenarioBuilderPage.tsx", import.meta.url), "utf8");
  assert.match(scenarioSource, /High-leverage decision/);
  assert.match(scenarioSource, /Make a consequential choice without spending tomorrow’s capacity\./);
  assert.doesNotMatch(scenarioSource, /Career path decision/);
});

test("integrated decisions use a short headline and support line instead of a semicolon chain", () => {
  const initial = createInitialPublicDemoState();
  const variants = [
    { presetId: "deadline-conflict" as const, projectId: "project-nice2" },
    { presetId: "creative-continuity" as const, projectId: "project-novel" },
    { presetId: "work-family" as const, projectId: "project-bonavia" },
    { presetId: "career-path" as const, projectId: "project-bonavia", mustNotSacrifice: "Protect recovery" as const },
  ];
  for (const patch of variants) {
    const state = publicDemoReducer(initial, { type: "scenario/update", patch });
    assert.ok(state.activeScenario.output.headline.length < 110);
    assert.ok(state.activeScenario.output.supportLine.length < 180);
    assert.equal(state.activeScenario.output.headline.includes(";"), false);
    assert.equal(state.activeScenario.output.supportLine.includes(";"), false);
    assert.equal(state.activeScenario.output.integratedJudgment, state.activeScenario.output.headline);
  }
});

test("Scenario commit and Studio-to-Loop creation are idempotent and preserve the correct bound objects", () => {
  const initial = createInitialPublicDemoState();
  const bonavia = publicDemoReducer(initial, { type: "scenario/update", patch: { projectId: "project-bonavia", presetId: "career-path" } });
  const committed = publicDemoReducer(bonavia, { type: "scenario/commit" });
  assert.deepEqual(committed.committedPlan?.delegatedTaskIds, ["task-bonavia-qa"]);
  assert.equal(committed.delegations.find((task) => task.id === "task-bonavia-qa")?.status, "queued");
  assert.deepEqual(publicDemoReducer(committed, { type: "scenario/commit" }), committed);

  let completed = publicDemoReducer(committed, { type: "delegation/runReplay", taskId: "task-bonavia-qa" });
  completed = publicDemoReducer(completed, { type: "delegation/review", taskId: "task-bonavia-qa", decision: "approve" });
  const linked = publicDemoReducer(completed, { type: "delegation/sendToLoop", taskId: "task-bonavia-qa" });
  assert.equal(linked.outcomes.filter((outcome) => outcome.delegationId === "task-bonavia-qa").length, 1);
  assert.deepEqual(publicDemoReducer(linked, { type: "delegation/sendToLoop", taskId: "task-bonavia-qa" }), linked);
});

test("every reality save choice reaches a single durable completion state", () => {
  for (const identityUse of ["undecided", "candidate", "excluded"] as const) {
    const initial = createInitialPublicDemoState();
    const saved = publicDemoReducer(initial, {
      type: "outcome/save",
      outcomeId: "outcome-deadline-night",
      identityUse,
      patch: { whatHappened: `Recorded ${identityUse}`, surprise: "The bounded step was enough." },
    });
    const outcome = saved.outcomes.find((item) => item.id === "outcome-deadline-night")!;
    assert.equal(outcome.status, "saved");
    assert.equal(outcome.identityUse, identityUse);
    assert.ok(!selectNeedsYou(saved).some((item) => item.id === outcome.id));
    assert.deepEqual(publicDemoReducer(saved, { type: "outcome/save", outcomeId: outcome.id, identityUse, patch: {} }), saved);
    assert.equal(saved.candidateReviews.some((candidate) => candidate.id === `candidate-${outcome.id}`), identityUse === "candidate");
  }
});

test("deferred candidates remain actionable and edited approval cannot be blank", () => {
  const initial = createInitialPublicDemoState();
  const deferred = publicDemoReducer(initial, { type: "candidate/review", candidateId: "candidate-identity-allocation", decision: "defer" });
  assert.equal(deferred.candidateReviews[0].status, "deferred");
  assert.equal(deferred.snapshot.pendingCandidates, 1);
  assert.ok(selectNeedsYou(deferred).some((item) => item.id === "candidate-identity-allocation"));

  const blankEdit = publicDemoReducer(deferred, { type: "candidate/review", candidateId: "candidate-identity-allocation", decision: "edit", editedStatement: "   " });
  assert.deepEqual(blankEdit, deferred);

  const statement = "A reviewed pattern of identity allocation can be considered without becoming automatic authority.";
  const edited = publicDemoReducer(deferred, { type: "candidate/review", candidateId: "candidate-identity-allocation", decision: "edit", editedStatement: statement });
  assert.equal(edited.snapshot.pendingCandidates, 0);
  assert.equal(edited.snapshot.confirmedRecords, 4);
  assert.equal(edited.confirmedRecords.at(-1)?.statement, statement);
  assert.equal(edited.confirmedRecords.at(-1)?.reviewAction, "Approved after edit");
  assert.equal(edited.candidateReviews[0].editedStatement, statement);
});

test("multiple candidates keep independent review state and approved candidates append actual Portrait records", () => {
  let state = createInitialPublicDemoState();
  state = publicDemoReducer(state, { type: "outcome/save", outcomeId: "outcome-deadline-night", identityUse: "candidate", patch: {} });
  assert.equal(state.candidateReviews.length, 2);
  state = publicDemoReducer(state, { type: "candidate/review", candidateId: "candidate-identity-allocation", decision: "defer" });
  state = publicDemoReducer(state, { type: "candidate/review", candidateId: "candidate-outcome-deadline-night", decision: "approve" });
  assert.equal(state.candidateReviews.find((candidate) => candidate.id === "candidate-identity-allocation")?.status, "deferred");
  assert.equal(state.candidateReviews.find((candidate) => candidate.id === "candidate-outcome-deadline-night")?.status, "approved");
  assert.equal(state.confirmedRecords.length, 4);
  assert.equal(state.confirmedRecords.at(-1)?.candidateId, "candidate-outcome-deadline-night");
  assert.match(state.confirmedRecords.at(-1)?.statement ?? "", /bounded preparation step/);
});

test("Recently used selects exactly the current decision evidence for every preset", () => {
  const initial = createInitialPublicDemoState();
  const variants = [
    { presetId: "deadline-conflict" as const, projectId: "project-nice2", mustNotSacrifice: "Protect final human judgment" as const },
    { presetId: "creative-continuity" as const, projectId: "project-novel", mustNotSacrifice: "Preserve creative continuity" as const },
    { presetId: "work-family" as const, projectId: "project-bonavia", mustNotSacrifice: "Protect family presence" as const },
    { presetId: "career-path" as const, projectId: "project-bonavia", mustNotSacrifice: "Protect recovery" as const },
  ];
  for (const patch of variants) {
    const state = publicDemoReducer(initial, { type: "scenario/update", patch });
    assert.deepEqual(selectCurrentDecisionEvidence(state).map((item) => item.id), state.activeScenario.output.evidenceIds);
  }
});

test("Console Library governance groups cover all 16 objects and evidence deep links fail safely", () => {
  const state = createInitialPublicDemoState();
  const groups = new Map<string, number>();
  state.evidenceObjects.forEach((item) => groups.set(evidenceGovernanceGroup(item), (groups.get(evidenceGovernanceGroup(item)) ?? 0) + 1));
  assert.deepEqual(Object.fromEntries(groups), {
    "Approved public": 3,
    "Provisional hypotheses": 3,
    Counterevidence: 1,
    "Synthetic demo fixtures": 9,
  });
  assert.deepEqual(resolvePublicObjectSelection("?room=library&evidence=PUBLIC-EVIDENCE-001", state), { kind: "evidence", id: "PUBLIC-EVIDENCE-001" });
  assert.deepEqual(resolvePublicObjectSelection("?room=library&evidence=stale-id", state), { kind: "invalid", id: "stale-id" });
});

test("committed-plan truth includes preset and hard constraint and update remains idempotent", () => {
  let state = createInitialPublicDemoState();
  state = publicDemoReducer(state, { type: "scenario/commit" });
  const firstCommitAuditCount = state.auditEvents.filter((event) => event.action === "SCENARIO_PLAN_COMMITTED").length;

  state = publicDemoReducer(state, { type: "scenario/update", patch: { presetId: "creative-continuity" } });
  const fingerprintApi = publicClientStateModule as unknown as {
    committedPlanMatchesScenario?: (plan: typeof state.committedPlan, scenario: typeof state.activeScenario) => boolean;
  };
  assert.equal(typeof fingerprintApi.committedPlanMatchesScenario, "function");
  assert.equal(fingerprintApi.committedPlanMatchesScenario!(state.committedPlan, state.activeScenario), false);

  state = publicDemoReducer(state, { type: "scenario/commit" });
  assert.equal((state.committedPlan?.assumptions as Record<string, unknown>).presetId, "creative-continuity");
  assert.equal(state.committedPlan?.humanCommitment, state.activeScenario.output.humanOnly[0]);
  assert.equal(state.auditEvents.filter((event) => event.action === "SCENARIO_PLAN_COMMITTED").length, firstCommitAuditCount + 1);
  assert.deepEqual(publicDemoReducer(state, { type: "scenario/commit" }), state);

  state = publicDemoReducer(state, { type: "scenario/update", patch: { mustNotSacrifice: "Protect recovery" } });
  assert.equal(fingerprintApi.committedPlanMatchesScenario!(state.committedPlan, state.activeScenario), false);
  state = publicDemoReducer(state, { type: "scenario/commit" });
  assert.equal((state.committedPlan?.assumptions as Record<string, unknown>).mustNotSacrifice, "Protect recovery");
});

test("Home next move owns its title, supporting copy, CTA and route", () => {
  const api = publicClientStateModule as unknown as {
    createHomeNextMove?: (kind: string, id: string, title: string) => {
      kind: string; title: string; supportingLabel: string; supportingCopy: string; ctaLabel: string; route: string;
    };
  };
  assert.equal(typeof api.createHomeNextMove, "function");
  const cases = [
    ["final-decision", "scenario-decision", "Final scenario decision needed", "Decide the next block", "/scenario"],
    ["committed-plan-review", "plan-public-001", "Review the committed plan", "Review this plan", "/scenario"],
    ["candidate-review", "candidate-1", "Understanding needs review", "Review this understanding", "/console-demo?room=study&candidate=candidate-1"],
    ["reality-check-in", "outcome-1", "Reality check-in due", "Reflect on what happened", "/loop?outcome=outcome-1"],
    ["result-review", "task-1", "Prepared work is ready", "Review prepared work", "/studio?task=task-1"],
    ["human-commitment", "plan-public-001", "Protect the final decision", "Open your commitment", "/scenario"],
  ] as const;
  for (const [kind, id, title, ctaLabel, route] of cases) {
    const move = api.createHomeNextMove!(kind, id, title);
    assert.equal(move.kind, kind);
    assert.equal(move.title, title);
    assert.ok(move.supportingLabel.length > 0);
    assert.ok(move.supportingCopy.length > 0);
    assert.equal(move.ctaLabel, ctaLabel);
    assert.equal(move.route, route);
  }
});

test("Home selector follows the real workflow instead of committed-plan presence", () => {
  const api = publicClientStateModule as unknown as {
    selectHomeNextMove?: (state: ReturnType<typeof createInitialPublicDemoState>) => { kind: string; ctaLabel: string; route: string } | null;
  };
  assert.equal(typeof api.selectHomeNextMove, "function");
  let state = createInitialPublicDemoState();
  assert.deepEqual(
    { kind: api.selectHomeNextMove!(state)?.kind, cta: api.selectHomeNextMove!(state)?.ctaLabel, route: api.selectHomeNextMove!(state)?.route },
    { kind: "final-decision", cta: "Decide the next block", route: "/scenario" },
  );

  state = publicDemoReducer(state, { type: "scenario/commit" });
  state = {
    ...state,
    candidateReviews: state.candidateReviews.map((candidate) => ({ ...candidate, status: "approved" as const })),
    outcomes: state.outcomes.map((outcome) => ({ ...outcome, status: "saved" as const })),
    delegations: state.delegations.map((task) => ({ ...task, status: "completed" as const })),
  };
  assert.equal(api.selectHomeNextMove!(state)?.kind, "committed-plan-review");

  state = { ...state, delegations: state.delegations.map((task, index) => index === 0 ? { ...task, status: "ready_for_review" as const } : task) };
  assert.equal(api.selectHomeNextMove!(state)?.kind, "result-review");
  state = { ...state, delegations: state.delegations.map((task) => ({ ...task, status: "completed" as const })), outcomes: state.outcomes.map((outcome) => ({ ...outcome, status: "awaiting_check_in" as const })) };
  assert.equal(api.selectHomeNextMove!(state)?.kind, "reality-check-in");
  state = { ...state, outcomes: state.outcomes.map((outcome) => ({ ...outcome, status: "saved" as const })), candidateReviews: state.candidateReviews.map((candidate) => ({ ...candidate, status: "pending" as const })) };
  assert.equal(api.selectHomeNextMove!(state)?.kind, "candidate-review");
});

test("every saved Reality Outcome creates exactly one browser-local Evidence object", () => {
  const initial = createInitialPublicDemoState();
  const saved = publicDemoReducer(initial, {
    type: "outcome/save",
    outcomeId: "outcome-deadline-night",
    identityUse: "undecided",
    patch: { whatHappened: "The bounded block preserved continuity.", surprise: "A smaller step was enough." },
  });
  const evidence = saved.evidenceObjects.find((item) => item.id === "evidence-outcome-outcome-deadline-night");
  assert.ok(evidence);
  assert.equal(evidenceGovernanceGroup(evidence), "Reality outcomes");
  assert.equal(evidence?.source, "Reality Feedback Loop");
  assert.equal(evidence?.reviewStatus, "Browser-local outcome");
  assert.deepEqual(evidence?.projectIds, ["project-nice2"]);
  assert.equal(saved.snapshot.evidenceSpans, 17);
  assert.deepEqual(publicDemoReducer(saved, { type: "outcome/save", outcomeId: "outcome-deadline-night", identityUse: "undecided", patch: {} }), saved);
});

test("Outcome Candidate requires What changed and carries Evidence through approval", () => {
  const initial = createInitialPublicDemoState();
  const blank = publicDemoReducer(initial, {
    type: "outcome/save", outcomeId: "outcome-deadline-night", identityUse: "candidate", patch: { whatHappened: "   " },
  });
  assert.deepEqual(blank, initial);

  let state = publicDemoReducer(initial, {
    type: "outcome/save",
    outcomeId: "outcome-deadline-night",
    identityUse: "candidate",
    patch: { resultStatus: "DONE", whatHappened: "The bounded preparation preserved project continuity.", surprise: "The small block reduced restart cost." },
  });
  const evidenceId = "evidence-outcome-outcome-deadline-night";
  const candidateId = "candidate-outcome-deadline-night";
  const candidate = state.candidateReviews.find((item) => item.id === candidateId);
  assert.deepEqual(candidate?.evidenceIds, [evidenceId]);
  assert.match(candidate?.statement ?? "", /In this recorded outcome/);
  assert.match(candidate?.counterevidence ?? "", /single outcome/i);

  const beforeReview = state;
  state = publicDemoReducer(state, { type: "candidate/review", candidateId, decision: "defer" });
  assert.equal(state.confirmedRecords.length, beforeReview.confirmedRecords.length);
  state = publicDemoReducer(state, { type: "candidate/review", candidateId, decision: "edit", editedStatement: "In this recorded outcome, a bounded preparation step preserved continuity." });
  const record = state.confirmedRecords.find((item) => item.candidateId === candidateId);
  assert.deepEqual((record as unknown as { evidenceIds?: string[] })?.evidenceIds, [evidenceId]);
  assert.deepEqual(state.evidenceObjects.find((item) => item.id === evidenceId)?.connectedRecordIds, [record?.id]);
  assert.equal(state.snapshot.version, "PUBLIC-DEMO-v1.1 Demo");
  assert.match(state.auditEvents.at(-1)?.detail ?? "", new RegExp(`${evidenceId}.*${record?.id}`));

  const undone = publicDemoReducer(state, { type: "demo/undo" });
  assert.equal(undone.confirmedRecords.some((item) => item.candidateId === candidateId), false);
  assert.deepEqual(undone.evidenceObjects.find((item) => item.id === evidenceId)?.connectedRecordIds, []);
  const reset = publicDemoReducer(state, { type: "demo/reset" });
  assert.equal(reset.evidenceObjects.some((item) => item.id === evidenceId), false);
});

test("v4 browser work migrates to v5 with outcome lineage and committed assumptions intact", () => {
  let v4 = createInitialPublicDemoState();
  v4 = publicDemoReducer(v4, { type: "scenario/commit" });
  v4 = publicDemoReducer(v4, {
    type: "outcome/save", outcomeId: "outcome-deadline-night", identityUse: "candidate",
    patch: { whatHappened: "A v4 outcome must survive migration." },
  });
  v4 = publicDemoReducer(v4, { type: "candidate/review", candidateId: "candidate-outcome-deadline-night", decision: "defer" });
  const legacy = JSON.parse(JSON.stringify(v4)) as Record<string, unknown>;
  legacy.version = 4;
  legacy.demoStateVersion = 4;
  legacy.migrationVersion = 4;
  const committedPlan = legacy.committedPlan as { assumptions: Record<string, unknown> };
  delete committedPlan.assumptions.presetId;
  delete committedPlan.assumptions.mustNotSacrifice;
  (legacy.evidenceObjects as Array<{ id: string }>).splice(16);
  const candidate = (legacy.candidateReviews as Array<{ id: string; evidenceIds: string[] }>).find((item) => item.id === "candidate-outcome-deadline-night")!;
  candidate.evidenceIds = [];

  const migrated = restorePublicDemoStateWithStatus(JSON.stringify(legacy));
  assert.equal(migrated.status, "migrated");
  assert.equal(migrated.state.demoStateVersion, 5);
  assert.equal(migrated.state.migrationVersion, 5);
  assert.equal((migrated.state.committedPlan?.assumptions as Record<string, unknown>).presetId, migrated.state.activeScenario.presetId);
  assert.equal((migrated.state.committedPlan?.assumptions as Record<string, unknown>).mustNotSacrifice, migrated.state.activeScenario.mustNotSacrifice);
  assert.equal(migrated.state.outcomes.find((item) => item.id === "outcome-deadline-night")?.status, "saved");
  assert.equal(migrated.state.candidateReviews.find((item) => item.id === "candidate-outcome-deadline-night")?.status, "deferred");
  assert.deepEqual(migrated.state.candidateReviews.find((item) => item.id === "candidate-outcome-deadline-night")?.evidenceIds, ["evidence-outcome-outcome-deadline-night"]);
  assert.ok(migrated.state.evidenceObjects.some((item) => item.id === "evidence-outcome-outcome-deadline-night"));
});

test("v4 approved Outcome Candidate restores Evidence to Confirmed Record linkage", () => {
  let current = createInitialPublicDemoState();
  current = publicDemoReducer(current, { type: "outcome/save", outcomeId: "outcome-deadline-night", identityUse: "candidate", patch: { whatHappened: "Reviewed outcome" } });
  current = publicDemoReducer(current, { type: "candidate/review", candidateId: "candidate-outcome-deadline-night", decision: "approve" });
  const legacy = JSON.parse(JSON.stringify(current)) as Record<string, unknown>;
  legacy.version = 4;
  legacy.demoStateVersion = 4;
  legacy.migrationVersion = 4;
  (legacy.evidenceObjects as Array<{ id: string }>).splice(16);
  const restored = restorePublicDemoStateWithStatus(JSON.stringify(legacy)).state;
  const record = restored.confirmedRecords.find((item) => item.candidateId === "candidate-outcome-deadline-night");
  assert.ok(record);
  assert.deepEqual(restored.evidenceObjects.find((item) => item.id === "evidence-outcome-outcome-deadline-night")?.connectedRecordIds, [record?.id]);
});

test("public metadata uses the stable canonical identity and a 1200 by 630 PNG", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const stable = "https://nice2-public-judge-demo-bonaviaedu-bona-via-edu.vercel.app/";
  assert.match(html, new RegExp(`<link\\s+rel="canonical"\\s+href="${stable.replaceAll(".", "\\.")}"`));
  assert.match(html, /property="og:image" content="https:\/\/nice2-public-judge-demo-bonaviaedu-bona-via-edu\.vercel\.app\/nice2-og\.png"/);
  assert.match(html, /property="og:image:type" content="image\/png"/);
  assert.match(html, /property="og:image:width" content="1200"/);
  assert.match(html, /property="og:image:height" content="630"/);
  assert.match(html, /name="twitter:image" content="https:\/\/nice2-public-judge-demo-bonaviaedu-bona-via-edu\.vercel\.app\/nice2-og\.png"/);

  const png = await readFile(new URL("../public/nice2-og.png", import.meta.url));
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});

test("patched presentation exposes changed-plan and accessible Outcome validation states", async () => {
  const scenarioSource = await readFile(new URL("../src/nice2/publicClient/ScenarioBuilderPage.tsx", import.meta.url), "utf8");
  const homeSource = await readFile(new URL("../src/nice2/publicClient/LivingRoomPage.tsx", import.meta.url), "utf8");
  const loopSource = await readFile(new URL("../src/nice2/publicClient/RealityLoopPage.tsx", import.meta.url), "utf8");
  assert.match(scenarioSource, /Plan changed\./);
  assert.match(scenarioSource, /Update this plan/);
  assert.match(homeSource, /selectHomeNextMove/);
  assert.doesNotMatch(homeSource, /state\.committedPlan \? "Review this plan"/);
  assert.match(loopSource, /aria-describedby=.*what-changed/i);
  assert.match(loopSource, /role="alert"/);
});

test("Submission UI Lock keeps mobile actions reachable and Scenario columns content-sized", async () => {
  const css = await readFile(new URL("../src/nice2/publicClient/publicClient.css", import.meta.url), "utf8");
  const consoleSource = await readFile(new URL("../src/nice2/publicClient/GovernanceConsolePage.tsx", import.meta.url), "utf8");

  assert.match(css, /\.public-scenario-layout\s*\{[^}]*align-items:\s*start/);
  assert.match(css, /\.public-scenario-builder\s*\{[^}]*align-self:\s*start/);
  assert.match(css, /\.public-scenario-builder\s*>\s*header\s*\{[^}]*align-items:\s*flex-start/);
  assert.match(css, /\.public-scenario-builder\s*>\s*header\s+\.public-status\s*\{[^}]*align-self:\s*flex-start[^}]*width:\s*auto[^}]*min-height:\s*30px/);

  assert.match(css, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.public-toast\s*\{[^}]*bottom:\s*calc\(64px\s*\+\s*env\(safe-area-inset-bottom\)\s*\+\s*\.75rem\)/);
  assert.match(css, /\.public-toast span\s*\{[^}]*min-width:\s*0[^}]*overflow-wrap:\s*anywhere/);
  assert.doesNotMatch(css, /@media\s*\(max-width:\s*560px\)[\s\S]*?\.public-toast\s*\{[^}]*bottom:\s*\.75rem/);

  assert.match(consoleSource, /function resetDemo\(\)/);
  assert.equal(consoleSource.match(/onClick=\{resetDemo\}/g)?.length, 2);
  assert.match(consoleSource, /className="public-console-reset-mobile"/);
  assert.match(css, /\.public-console-reset-mobile\s*\{[^}]*display:\s*none/);
  assert.match(css, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.public-console-reset-mobile\s*\{[^}]*display:\s*inline-flex/);
});
