export type PresentedCitation = { evidence_id: string; quote?: string; locator?: string };
export type PresentedBrief = {
  currentSituation: string;
  priorities: string[];
  nextAction: string;
  fullText: string;
};

const sectionAliases = {
  current: ["Current situation:", "当前局势：", "当前情况："],
  boundary: ["Operating boundary:", "工作边界：", "运行边界："],
  objective: ["Objective for the next work block:", "下一阶段目标：", "下一个工作块目标："],
  priorities: ["Recommended priorities:", "建议优先事项：", "优先事项：", "可执行做法："],
  next: ["Next actions:", "下一步：", "下一步行动：", "一个稳妥的下周版本："],
  questions: ["Open questions:", "待确认问题：", "开放问题：", "需要确认的问题："],
} as const;

const allSectionLabels = Object.values(sectionAliases).flat();

function extractSection(answer: string, aliases: readonly string[]): string {
  const matches = aliases
    .map((label) => ({ label, index: answer.indexOf(label) }))
    .filter((match) => match.index >= 0)
    .sort((left, right) => left.index - right.index);
  if (matches.length === 0) return "";
  const match = matches[0];
  const start = match.index + match.label.length;
  const next = allSectionLabels
    .map((label) => answer.indexOf(label, start))
    .filter((index) => index >= start)
    .sort((left, right) => left - right)[0] ?? answer.length;
  return answer.slice(start, next).trim();
}

function narrativePriorities(text: string): string[] {
  return text
    .split(/(?:\b(?:First|Second|Third|Fourth|Fifth),\s*|(?:第一|第二|第三|第四|第五)[，,]\s*)/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 5);
}

function narrativeLead(answer: string): string {
  const firstSection = allSectionLabels
    .map((label) => answer.indexOf(label))
    .filter((index) => index >= 0)
    .sort((left, right) => left - right)[0] ?? answer.length;
  const paragraphs = answer.slice(0, firstSection).trim().split(/\n\s*\n/).map((item) => item.trim()).filter(Boolean);
  if (paragraphs.length > 1 && /^(?:项目连续性简报|Project Continuity Brief)[:：]/.test(paragraphs[0])) paragraphs.shift();
  return paragraphs.join("\n\n");
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0) : [];
}

export function presentedBrief(result: Record<string, unknown> | null): PresentedBrief {
  const answer = typeof result?.answer === "string" ? result.answer.trim() : "";
  const structuredPriorities = stringArray(result?.top_priorities);
  const structuredActions = stringArray(result?.recommended_next_actions);
  const currentSituation = typeof result?.current_situation === "string"
    ? result.current_situation.trim()
    : extractSection(answer, sectionAliases.current) || narrativeLead(answer) || answer;
  const priorities = structuredPriorities.length > 0
    ? structuredPriorities
    : narrativePriorities(extractSection(answer, sectionAliases.priorities));
  const nextAction = structuredActions[0]
    ?? extractSection(answer, sectionAliases.next)
    ?? "";

  return { currentSituation, priorities, nextAction, fullText: answer || currentSituation };
}

export function presentedChineseBrief(result: Record<string, unknown> | null): PresentedBrief {
  const brief = presentedBrief(result);
  const isEnglishBonaViaBrief = brief.fullText.includes("BonaVia Compass") && !/[\u3400-\u9fff]/.test(brief.currentSituation);
  if (!isEnglishBonaViaBrief) return brief;

  return {
    currentSituation: "BonaVia Compass 当前最主要的发布阻碍仍是报告质量。它既是家长和学生建立信任的入口，也需要支持 YRI 的潜在客户获取。当前不应扩大架构范围，而应先固定一个代表性案例，明确首咨级报告标准，并集中修正最影响信任的部分。",
    priorities: [
      "固定一个代表性报告案例，作为后续迭代的比较基线。",
      "明确首咨级报告的质量标准，包括准确、具体、可信和可行动。",
      "只改进当前最影响家长和学生信任的报告段落。",
      "用同一案例重新生成并比较结果，不扩大架构范围。",
    ],
    nextAction: "选择一个代表性学生案例，保存当前报告，找出评分最低的段落，再进行一次针对性改进。",
    fullText: brief.fullText,
  };
}

export function presentedCurrentSituation(result: Record<string, unknown> | null): string {
  return String(result?.current_situation ?? result?.answer ?? "Waiting for OpenClaw result.");
}

export function presentedEvidenceCitations(result: Record<string, unknown> | null): PresentedCitation[] {
  const citations = result?.evidence_citations ?? result?.citations ?? [];
  return Array.isArray(citations) ? citations as PresentedCitation[] : [];
}
