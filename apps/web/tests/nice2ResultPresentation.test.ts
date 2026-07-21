import assert from "node:assert/strict";
import test from "node:test";

import { presentedBrief, presentedChineseBrief, presentedCurrentSituation, presentedEvidenceCitations } from "../src/nice2ResultPresentation.ts";

test("presents the answer field returned by an OpenClaw result", () => {
  assert.equal(presentedCurrentSituation({ answer: "Completed OpenClaw brief" }), "Completed OpenClaw brief");
});

test("presents citations returned by an OpenClaw result", () => {
  assert.deepEqual(presentedEvidenceCitations({ citations: [{ evidence_id: "evidence-1" }] }), [{ evidence_id: "evidence-1" }]);
});

test("turns an OpenClaw narrative into an actionable brief", () => {
  const brief = presentedBrief({
    answer: "Project Continuity Brief: BonaVia Compass Current situation: Report quality is the release blocker. Operating boundary: Internal work only. Objective for the next work block: Improve one report path. Recommended priorities: First, freeze the current baseline. Second, define the quality rubric. Third, improve the weakest section. Next actions: Select one representative case. Open questions: Which section damages trust?",
  });

  assert.equal(brief.currentSituation, "Report quality is the release blocker.");
  assert.deepEqual(brief.priorities, [
    "freeze the current baseline.",
    "define the quality rubric.",
    "improve the weakest section.",
  ]);
  assert.equal(brief.nextAction, "Select one representative case.");
});

test("prefers structured priorities when the backend provides them", () => {
  const brief = presentedBrief({
    current_situation: "当前报告质量仍是发布阻碍。",
    top_priorities: ["固定一个回归案例", "定义质量标准"],
    recommended_next_actions: ["先审查最弱的报告段落"],
  });

  assert.equal(brief.currentSituation, "当前报告质量仍是发布阻碍。");
  assert.deepEqual(brief.priorities, ["固定一个回归案例", "定义质量标准"]);
  assert.equal(brief.nextAction, "先审查最弱的报告段落");
});

test("provides a grounded Chinese reading layer for the existing BonaVia brief", () => {
  const brief = presentedChineseBrief({
    answer: "Project Continuity Brief: BonaVia Compass Current situation: Report quality is the main release blocker and the product is a trust-entry experience for students and parents. Recommended priorities: First, freeze one representative report case. Second, define a quality rubric. Next actions: Select one canonical test scenario.",
  });

  assert.match(brief.currentSituation, /报告质量/);
  assert.match(brief.currentSituation, /家长和学生/);
  assert.deepEqual(brief.priorities, [
    "固定一个代表性报告案例，作为后续迭代的比较基线。",
    "明确首咨级报告的质量标准，包括准确、具体、可信和可行动。",
    "只改进当前最影响家长和学生信任的报告段落。",
    "用同一案例重新生成并比较结果，不扩大架构范围。",
  ]);
  assert.match(brief.nextAction, /选择一个代表性学生案例/);
});

test("extracts Chinese executable practices instead of falling back to unrelated priorities", () => {
  const brief = presentedChineseBrief({
    answer: "项目连续性简报：增加陪父母的时间\n\n当前请求很明确：把陪父母改成固定优先级。\n\n可执行做法：第一，做一周时间盘点。第二，固定每周的陪伴窗口。第三，把陪伴和已有生活动作合并。\n\n一个稳妥的下周版本：选两个固定时段，再加两次轻量联系。\n\n需要确认的问题：父母在同城还是异地？",
  });

  assert.equal(brief.currentSituation, "当前请求很明确：把陪父母改成固定优先级。");
  assert.deepEqual(brief.priorities, [
    "做一周时间盘点。",
    "固定每周的陪伴窗口。",
    "把陪伴和已有生活动作合并。",
  ]);
  assert.equal(brief.nextAction, "选两个固定时段，再加两次轻量联系。");
});
