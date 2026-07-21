import test from "node:test";
import assert from "node:assert/strict";

import { autoDispatchCopy, autoDispatchPayload } from "../src/nice2AutoDispatch.ts";

test("auto-dispatch copy explains the one-time private-context acknowledgement", () => {
  assert.deepEqual(autoDispatchCopy(false), {
    label: "开启自动处理",
    detail: "开启后，新任务的最小必要上下文会自动交给 OpenClaw 订阅模型。",
  });
  assert.equal(autoDispatchCopy(true).label, "自动处理已开启");
});

test("enabling auto-dispatch carries an explicit acknowledgement", () => {
  assert.deepEqual(autoDispatchPayload(true), {
    enabled: true,
    acknowledge_private_context: true,
  });
});
