import assert from "node:assert/strict";
import test from "node:test";

import { selectRestoredJob } from "../src/nice2JobSelection.ts";

test("restores the latest completed brief while keeping pending jobs available", () => {
  const selected = selectRestoredJob([
    { job_id: "pending-newer", state: "WAITING_FOR_OPENCLAW" },
    { job_id: "ready-older", state: "OPENCLAW_RESULT_READY" },
  ]);

  assert.equal(selected?.job_id, "ready-older");
});

test("restores the latest job when the session has no pending job", () => {
  const selected = selectRestoredJob([
    { job_id: "ready-latest", state: "OPENCLAW_RESULT_READY" },
    { job_id: "ready-older", state: "OPENCLAW_RESULT_READY" },
  ]);

  assert.equal(selected?.job_id, "ready-latest");
});
