import assert from "node:assert/strict";
import test from "node:test";

import {
  auditEventLabel,
  changeTypeLabel,
  displayText,
  impactSummary,
  readableRows,
  reviewStatusLabel,
} from "../src/content/residencePresentation.ts";

test("translates internal review states and event types into plain Chinese", () => {
  assert.equal(reviewStatusLabel("approved"), "已确认");
  assert.equal(reviewStatusLabel("pending"), "等待你判断");
  assert.equal(changeTypeLabel("provider_data_amendment"), "服务方数据使用规则");
  assert.equal(auditEventLabel("change.rolled_back"), "撤销了一条已确认理解");
});

test("presents activation workshop content in Chinese without changing source data", () => {
  assert.equal(displayText("AW001-PROVIDER-DATA-AMENDMENT"), "服务方数据使用边界");
  assert.match(
    displayText("Provider/data amendment: identifiable material may be used only after every stated prerequisite; third-party and sensitive data remain conditional, and credentials or do_not_store content remain blocked."),
    /只有满足全部已声明前提后/,
  );
});

test("turns structured data into readable rows and keeps technical fields out of the primary layer", () => {
  const rows = readableRows({
    schema_version: "activation_workshop001.review.v1",
    record_type: "provider_data_amendment",
    statement: "Provider/data amendment: identifiable material may be used only after every stated prerequisite; third-party and sensitive data remain conditional, and credentials or do_not_store content remain blocked.",
    effective_authority: false,
    human_review_required: true,
  });

  assert.deepEqual(rows.map((row) => row.label), ["规则内容", "当前是否已经生效", "是否需要本人复核"]);
  assert.equal(rows[1].value, "否");
  assert.equal(rows[2].value, "是");
});

test("translates known impact codes and hides unknown implementation codes from the primary layer", () => {
  assert.deepEqual(impactSummary(["runtime_authority_inactive", "unknown_internal_code"]), [
    "不会启用任何运行权限",
    "这项影响已记录，可在技术详情中核对具体范围。",
  ]);
});
