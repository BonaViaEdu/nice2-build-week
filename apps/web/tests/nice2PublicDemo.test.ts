import test from "node:test";
import assert from "node:assert/strict";

import {
  authorityDimensions,
  lifeThreads,
  publicEvidence,
  publicHypotheses,
  unifiedScenario,
} from "../src/demo/nice2PublicDemo.ts";
import { buildDemoFeedbackPreview, demoDelegationResult } from "../src/nice2/nice2DemoState.ts";

test("public demo models one identity and never gives a thread its own final judgment", () => {
  assert.equal(unifiedScenario.identityRoot.identity_root_id, "PUBLIC_FOUNDER_ALINA");
  assert.equal(typeof unifiedScenario.integratedJudgment, "string");
  assert.ok(unifiedScenario.integratedJudgment.length > 80);
  assert.equal(lifeThreads.length, 8);
  assert.ok(lifeThreads.every((thread) => !("finalJudgment" in thread)));
  assert.ok(unifiedScenario.alternativePaths.every((path) => path.switchConditions.length > 0));
});

test("public evidence and hypotheses preserve epistemic boundaries", () => {
  assert.ok(publicEvidence.every((item) => item.source === "Approved public Founder Story"));
  assert.ok(publicEvidence.every((item) => !item.quote.includes("/Users/")));
  assert.ok(publicHypotheses.every((item) => item.counterevidence && item.falsification));
  assert.deepEqual(authorityDimensions.map((item) => item.dimension), [
    "UNDERSTAND", "SIMULATE", "DRAFT", "REPRESENT", "DISCLOSE", "ACT", "WRITE_IDENTITY_STATE",
  ]);
});

test("demo delegation and reality feedback are deterministic and never claim live execution", () => {
  assert.equal(demoDelegationResult.mode, "PRE_GENERATED_DEMO");
  assert.equal(demoDelegationResult.workerCalled, false);
  assert.equal(demoDelegationResult.externalActionPerformed, false);

  const preview = buildDemoFeedbackPreview("PARTIAL");
  assert.equal(preview.canonicalWriteback, false);
  assert.ok(preview.labels.includes("NOT_A_CONFIRMED_IDENTITY_FACT"));
  assert.ok(preview.labels.includes("NO_AUTOMATIC_WRITEBACK"));
});
