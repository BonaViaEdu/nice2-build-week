export type ReadableRow = {
  key: string;
  label: string;
  value: string;
};

const labels: Record<string, Record<string, string>> = {
  reviewStatus: {
    pending: "等待你判断",
    needs_edit: "需要修改",
    deferred: "已暂缓",
    needs_evidence: "等待补充依据",
    request_more_evidence: "等待补充依据",
    approved: "已确认",
    rejected: "不采纳",
    rolled_back: "已撤销",
  },
  changeType: {
    create: "新增一条理解",
    update: "更新现有理解",
    personal_fact: "个人事实",
    memory: "重要经历",
    identity_claim: "自我理解",
    value: "价值取向",
    preference: "偏好与边界",
    goal: "目标",
    decision_case: "决策案例",
    relationship: "关系理解",
    style_example: "表达方式",
    contradiction: "矛盾与变化",
    open_question: "待验证问题",
    provider_data_amendment: "服务方数据使用规则",
    data_lifecycle_amendment: "资料保留与删除规则",
    meeting_governance_envelope: "会议安排边界",
    production_governance_envelope: "正式环境操作边界",
    maturity_governance_protocol: "任务成熟度规则",
    emergency_containment_design: "紧急处置设计",
  },
  assertion: {
    alina_explicit: "由阿丽娜明确确认",
    model_inference: "系统推测",
    third_party: "涉及第三方",
    observed_behavior: "来自实际行为",
  },
  scope: {
    real: "现实中的我",
    ideal: "理想状态下的我",
    both: "现实与理想共同适用",
    relationship: "关系情境",
    style: "表达方式",
    governance: "治理规则",
  },
  confidence: {
    confirmed: "已经明确",
    supported: "有资料支持",
    provisional: "暂时理解",
    inferred: "推测",
    contradictory: "存在矛盾",
    deferred: "暂不判断",
    human_confirmed_policy_proposal: "本人已确认的规则建议",
  },
  sensitivity: {
    private: "私人内容",
    high: "高度私密",
    restricted: "严格受限",
  },
  fidelity: {
    machine_transcript: "机器转录原稿",
    corrected_transcript: "人工校正版",
    confirmed_statement: "本人确认陈述",
    raw_text: "原始文字",
  },
  sourceType: {
    chatgpt_live_transcript: "语音会话转录",
    raw_text: "原始文字资料",
    document: "本地文档",
  },
  payloadStatus: {
    transcript_only: "仅保留文字稿",
    available: "资料可用",
    missing: "原始载荷缺失",
  },
  actor: {
    alina: "阿丽娜本人",
    local_user: "本机用户",
    local_recovery: "本地恢复流程",
    openclaw: "本地整理助手",
    system: "本地系统",
  },
  event: {
    "source.imported": "导入了一份原始资料",
    "change_set.created": "建立了一组候选理解",
    "change_set.recovery_created": "建立了恢复审核清单",
    "change.approved": "确认了一条理解",
    "change.rejected": "决定不采纳一条理解",
    "change.deferred": "暂缓了一条理解",
    "change.request_more_evidence": "要求补充依据",
    "change.rolled_back": "撤销了一条已确认理解",
    "activation_workshop001.candidate_changeset_created": "建立了权限边界审核清单",
  },
  workflowStatus: {
    human_review_complete: "人工审核已完成",
    provisional: "初步整理",
    valid: "已核对",
    invalid: "核对未通过",
    pending: "等待处理",
    complete: "已完成",
    completed: "已完成",
    partial: "部分完成",
    blocked: "暂时受阻",
    open: "仍待确认",
    unresolved: "尚未解决",
    reconciled: "已完成对账",
    generated: "已生成",
  },
};

const fieldLabels: Record<string, string> = {
  state: "当前情况",
  fact: "事实内容",
  event: "经历内容",
  claim: "建议理解",
  value: "价值取向",
  preference: "偏好与边界",
  polarity: "倾向",
  goal: "目标内容",
  horizon: "时间范围",
  decision: "决策内容",
  person: "相关对象",
  relationship: "关系理解",
  example: "表达示例",
  positions: "并存观点",
  question: "待验证问题",
  statement: "规则内容",
  effective_authority: "当前是否已经生效",
  requires_separate_activation: "是否需要另行启用",
  human_review_required: "是否需要本人复核",
  external_rights_constraints_preserved: "是否继续遵守外部权利限制",
  public_disclosure_authorized: "是否允许公开披露",
  synthetic_tests_run: "已运行的模拟测试",
  activation_readiness: "当前准备状态",
  default_anonymization_required: "默认是否必须匿名化",
  sensitive_data_state: "敏感资料使用条件",
  credentials_and_do_not_store: "凭证与禁止保存内容",
  ordinary_deletion: "一般删除规则",
  protected_permanent_deletion: "受保护资料永久删除等级",
  narrow_sanitation_exception: "有限清理例外",
};

const values: Record<string, string> = {
  "新记录": "此前没有对应记录",
  like: "倾向喜欢",
  dislike: "倾向不喜欢",
  mixed: "视情况而定",
  short: "近期",
  medium: "中期",
  long: "长期",
  unspecified: "尚未确定",
  review_required: "等待本人审核",
  allowed_after_prerequisites: "只有满足全部前提后才允许",
  blocked_from_ordinary_provider_use: "不得交给一般服务方处理",
  requires_explicit_alina_approval: "必须由阿丽娜明确批准",
  accidental_secret_or_do_not_store_transient_only: "仅限误存的秘密或禁止保存内容的临时副本",
  L5: "最高等级人工批准",
};

const knownText: Record<string, string> = {
  "ACTIVATION-WORKSHOP-001-GOVERNANCE-REVIEW-01": "权限边界工作坊 001：治理审核",
  "ACTIVATION WORKSHOP 001 GOVERNANCE REVIEW 01": "权限边界工作坊 001：治理审核",
  "AW001-PROVIDER-DATA-AMENDMENT": "服务方数据使用边界",
  "AW001-DATA-LIFECYCLE-AMENDMENT": "资料保留、删除与安全清理边界",
  "AW001-MEETING-ENVELOPE": "日常会议安排边界",
  "AW001-PRODUCTION-ENVELOPE": "正式环境操作边界",
  "AW001-MATURITY-PROTOCOL": "任务成熟度判断规则",
  "AW001-EMERGENCY-CONTAINMENT": "紧急处置边界",
  "Provider/data amendment: identifiable material may be used only after every stated prerequisite; third-party and sensitive data remain conditional, and credentials or do_not_store content remain blocked.": "只有满足全部已声明前提后，才可以使用能够识别个人的资料。第三方资料和敏感资料仍须逐项确认；访问凭证以及明确要求不得保存的内容，继续禁止交给一般服务方处理。",
  "Data lifecycle amendment: ordinary deletion requires explicit Alina approval; protected permanent deletion remains L5; the narrow sanitation exception is limited to accidental secret or do_not_store transient copies.": "一般删除必须得到阿丽娜明确批准；受保护资料的永久删除仍需最高等级人工批准。有限清理例外只适用于误存的秘密，或明确要求不得保存内容的临时副本。",
  "Meeting envelope: proposal and draft support only; every real calendar, scheduling, invitation, reschedule, cancellation, or outbound action remains item-specific L4.": "系统只能提供会议建议和草稿。任何真实的日历修改、时间安排、邀请、改期、取消或对外动作，都必须逐项获得本人批准。",
  "Production envelope: policy proposal only; every production action remains L4 or L5 until exact service mapping, allowlisting, evidence and separate activation exist.": "这只是一项规则建议。在明确具体服务、允许范围、依据并完成另行启用之前，任何正式环境操作仍须逐项获得高级别人工批准。",
  "Maturity protocol: test definitions are not evidence; the system may downgrade but never self-upgrade, and the 122 synthetic cases remain not_run with zero passes.": "测试定义本身不算证据。系统可以降低任务成熟度，但不能自行提升；122 个模拟案例尚未运行，因此不能计为通过。",
  "Emergency containment: design-only until exact integration mapping and a dry run; no auto-restoration or substitute authorizer is created.": "在完成准确的系统连接说明和实际演练之前，紧急处置仅停留在设计层。系统不会自动恢复，也不会创建替代授权人。",
  "## 7. Provider and data handling amendment": "服务方与资料处理规则",
  "## 8. Retention, deletion and sanitation amendment": "资料保留、删除与安全清理规则",
  "## 4. Routine meeting envelope": "日常会议安排边界",
  "## 5. Production deployment envelope": "正式环境操作边界",
  "## 6. Task-specific maturity": "任务成熟度规则",
  "## 9. Emergency containment": "紧急处置边界",
};

const impactLabels: Record<string, string> = {
  activation_workshop_pending_human_review: "需要本人完成治理审核",
  runtime_authority_inactive: "不会启用任何运行权限",
  no_synthetic_evidence: "没有把模拟测试当作真实证据",
  record_taxonomy_projection: "只调整记录分类，不改变内容或依据",
};

const technicalKeys = new Set(["schema_version", "record_type", "authority_policy_id"]);
const englishWord = /[A-Za-z]{2,}/;
const identifier = /^(?:[a-f\d]{24,}|[a-f\d-]{32,}|[A-Z]+-\d|https?:\/\/)/i;

function from(group: keyof typeof labels, value: string): string {
  return labels[group][value] ?? "需要人工核对";
}

export const reviewStatusLabel = (value: string) => from("reviewStatus", value);
export const changeTypeLabel = (value: string) => from("changeType", value);
export const assertionLabel = (value: string) => from("assertion", value);
export const modelScopeLabel = (value: string) => from("scope", value);
export const confidenceLabel = (value: string) => from("confidence", value);
export const sensitivityLabel = (value: string) => from("sensitivity", value);
export const fidelityLabel = (value: string) => from("fidelity", value);
export const sourceTypeLabel = (value: string) => from("sourceType", value);
export const payloadStatusLabel = (value: string) => from("payloadStatus", value);
export const actorLabel = (value: string) => from("actor", value);
export const auditEventLabel = (value: string) => from("event", value);
export const workflowStatusLabel = (value: string) => from("workflowStatus", value);

export function displayText(value: string, fallback = "原始内容尚未提供中文表述，可在技术详情中查看。"):
string {
  const normalized = value.trim();
  if (!normalized) return "暂无内容";
  if (knownText[normalized]) return knownText[normalized];
  const localized = normalized
    .replaceAll("BonaVia Compass", "博远未来罗盘")
    .replaceAll("Alina", "阿丽娜");
  if (identifier.test(localized) || englishWord.test(localized)) return fallback;
  return localized;
}

export function formatChineseDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "时间待核对";
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function fieldLabel(key: string): string {
  return fieldLabels[key] ?? "补充说明";
}

export function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "暂无内容";
  if (typeof value === "boolean") return value ? "是" : "否";
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.length ? value.map(displayValue).join("；") : "暂无内容";
  if (typeof value === "object") return "包含多项结构信息，可在技术详情中核对。";
  const raw = String(value);
  return values[raw] ?? displayText(raw);
}

export function readableRows(value: Record<string, unknown> | null): ReadableRow[] {
  if (!value) return [{ key: "empty", label: "当前情况", value: "此前没有对应记录" }];
  return Object.entries(value)
    .filter(([key]) => !technicalKeys.has(key))
    .map(([key, item]) => ({ key, label: fieldLabel(key), value: displayValue(item) }));
}

export function impactSummary(items: string[]): string[] {
  if (!items.length) return ["暂未标记具体影响范围"];
  return items.map((item) => impactLabels[item] ?? displayText(item, "这项影响已记录，可在技术详情中核对具体范围。"));
}

export function isTechnicalField(key: string): boolean {
  return technicalKeys.has(key);
}
