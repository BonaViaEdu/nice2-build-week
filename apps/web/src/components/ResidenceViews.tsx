import { useState, type CSSProperties, type ReactNode } from "react";
import { residenceCopy, roomConfig } from "../content/residenceCopy";
import {
  actorLabel,
  assertionLabel,
  auditEventLabel,
  changeTypeLabel,
  confidenceLabel,
  displayText,
  displayValue,
  fidelityLabel,
  fieldLabel,
  formatChineseDateTime,
  impactSummary,
  isTechnicalField,
  modelScopeLabel,
  payloadStatusLabel,
  readableRows,
  reviewStatusLabel,
  sensitivityLabel,
  sourceTypeLabel,
  workflowStatusLabel,
} from "../content/residencePresentation";
import type {
  AuditItem,
  CandidatePreview,
  Change,
  ChangeSet,
  Dashboard,
  RecordItem,
  SessionArtifact,
  SessionCoverage,
  SessionInsights,
  SourceItem,
  UiTheme,
  VerificationQuestion,
  View,
} from "../types";

function RawJson({ value }: { value: unknown }) {
  return <pre>{JSON.stringify(value, null, 2)}</pre>;
}

function ReadableData({ value, emptyLabel }: { value: Record<string, unknown> | null; emptyLabel?: string }) {
  const rows = readableRows(value);
  if (!rows.length) return <p className="readable-empty">{emptyLabel ?? "没有需要展示的内容"}</p>;
  return (
    <dl className="readable-data">
      {rows.map((row) => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}
    </dl>
  );
}

function TechnicalDetails({ children, label = "查看原始记录与技术详情" }: { children: ReactNode; label?: string }) {
  return <details className="technical-details"><summary>{label}</summary><div className="technical-details-body">{children}</div></details>;
}

function StructuredEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  let parsed: Record<string, unknown> = {};
  try {
    const candidate = JSON.parse(value);
    if (candidate && !Array.isArray(candidate) && typeof candidate === "object") parsed = candidate;
  } catch {
    return <p className="structured-editor-error">当前内容暂时无法转换成易读表单，请取消修改后重试。</p>;
  }
  const entries = Object.entries(parsed).filter(([key]) => !isTechnicalField(key));
  const update = (key: string, nextValue: unknown) => onChange(JSON.stringify({ ...parsed, [key]: nextValue }, null, 2));

  return (
    <div className="structured-editor">
      {entries.map(([key, item]) => {
        if (typeof item === "boolean") {
          return <label key={key}>{fieldLabel(key)}<select value={item ? "yes" : "no"} onChange={(event) => update(key, event.target.value === "yes")}><option value="yes">是</option><option value="no">否</option></select></label>;
        }
        if (typeof item === "number") {
          return <label key={key}>{fieldLabel(key)}<input type="number" value={item} onChange={(event) => update(key, Number(event.target.value))} /></label>;
        }
        if (Array.isArray(item)) {
          return <label key={key}>{fieldLabel(key)}<textarea value={item.map(String).join("\n")} onChange={(event) => update(key, event.target.value.split("\n").filter(Boolean))} /></label>;
        }
        if (item && typeof item === "object") {
          return <p className="structured-editor-note" key={key}>{fieldLabel(key)}包含多项关联内容；本轮请保留原值。</p>;
        }
        const text = item == null ? "" : displayValue(item);
        return <label key={key}>{fieldLabel(key)}<textarea value={text} onChange={(event) => update(key, event.target.value)} /></label>;
      })}
      <p className="structured-editor-note">记录类型、版本和审计标识会由系统原样保留。</p>
    </div>
  );
}

function SectionHeading({ id, title, body, action }: { id?: string; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="section-heading">
      <div><h2 id={id}>{title}</h2><p>{body}</p></div>
      {action}
    </div>
  );
}

export function StatusRail({ dashboard }: { dashboard: Dashboard | null }) {
  const items = [
    ["原始资料", dashboard?.sources ?? 0],
    ["待你确认", dashboard?.pending_changes ?? 0],
    ["当前有效记录", dashboard?.active_confirmed_records ?? dashboard?.confirmed_records ?? 0],
    ["矛盾待厘清", dashboard?.conflicts ?? 0],
    ["本地备份", dashboard?.local_backup_archives ?? 0],
    ["恢复验证", dashboard?.latest_restore_passed ? "通过" : "待完成"],
  ];
  return (
    <section className="metrics status-rail" aria-label="系统状态">
      {items.map(([label, value]) => <article key={String(label)}><span>{label}</span><strong>{value}</strong></article>)}
    </section>
  );
}

function RoomMasthead({ view, hasContent, pendingCount }: { view: Exclude<View, "home">; hasContent: boolean; pendingCount: number }) {
  const room = roomConfig[view];
  const title = view === "review" ? (pendingCount > 0 ? `${pendingCount} 项等待你的判断` : "当前没有需要你处理的事项") : room.mastheadTitle;
  const subtitle = view === "review" ? (pendingCount > 0 ? "逐项查看建议、影响和依据，再决定是否纳入人格档案。" : "书房仍保留历史审核记录；新的候选理解出现时，会在这里清楚标出。") : room.mastheadSubtitle;
  const style = {
    "--room-focus-desktop": room.desktopFocus,
    "--room-focus-mobile": room.mobileFocus,
  } as CSSProperties;
  return (
    <section className={`room-masthead room-masthead-${view} ${hasContent ? "has-content" : ""}`} style={style}>
      <img src={room.image} alt="" aria-hidden="true" loading="eager" onError={(event) => { event.currentTarget.hidden = true; }} />
      <div className="room-masthead-shade" />
      <div className="room-masthead-copy">
        <span aria-hidden="true">{room.icon}</span>
        <div><h2>{title}</h2><p>{subtitle}</p></div>
      </div>
    </section>
  );
}

type HomeProps = {
  dashboard: Dashboard | null;
  sets: ChangeSet[];
  records: RecordItem[];
  sources: SourceItem[];
  audit: AuditItem[];
  sessionInsights: SessionInsights | null;
  sessionArtifacts: SessionArtifact[];
  sessionCoverage: SessionCoverage[];
  verificationQuestions: VerificationQuestion[];
  candidatePreviews: CandidatePreview[];
  onViewChange: (view: View) => void;
};

type SessionTab = "overview" | "corrected" | "editorial" | "corrections" | "dossier" | "coverage" | "previews" | "questions" | "interview" | "processing";

const sessionTabs: Array<{ id: SessionTab; label: string }> = [
  { id: "overview", label: "概览" },
  { id: "corrected", label: "忠实校正版" },
  { id: "editorial", label: "易读稿" },
  { id: "corrections", label: "修正记录" },
  { id: "dossier", label: "会话画像" },
  { id: "coverage", label: "覆盖地图" },
  { id: "previews", label: "候选预览" },
  { id: "questions", label: "待验证问题" },
  { id: "interview", label: "下一次访谈" },
  { id: "processing", label: "处理记录" },
];

function ArtifactText({ artifact, notice }: { artifact?: SessionArtifact; notice: string }) {
  if (!artifact?.content) return <div className="quiet-empty"><h3>当前没有可读内容</h3><p>{notice}</p></div>;
  return <div className="session-document"><div className="provisional-banner">{notice}</div><pre>{artifact.content}</pre></div>;
}

function SessionIntelligencePanel(props: Omit<HomeProps, "dashboard" | "sets" | "records" | "audit" | "onViewChange">) {
  const [tab, setTab] = useState<SessionTab>("overview");
  const insights = props.sessionInsights;
  if (!insights?.available || !insights.package) return null;
  const packageInfo = insights.package;
  const artifact = (type: string) => props.sessionArtifacts.find((item) => item.artifact_type === type);
  const corrected = props.sources.find((item) => item.id === packageInfo.corrected_source_id);
  const counts = insights.reconciliation_counts ?? {};
  const unresolvedEvidence = props.candidatePreviews.filter((item) => item.evidence_validation_status !== "valid").length;

  return (
    <section className="home-section session-intelligence" id="session-intelligence" aria-labelledby="session-intelligence-title">
      <div className="session-intelligence-head">
        <div>
          <span className="session-kicker">本次会话画像</span>
          <h2 id="session-intelligence-title">第一次基线会话</h2>
          <p>模型生成 · 初步分析 · 不等于已确认人格</p>
        </div>
        <div className="session-state"><strong>{packageInfo.review_state === "human_review_complete" ? "阿丽娜人工审核已完成" : "等待阿丽娜审核"}</strong><span>当前 {insights.active_confirmed_records ?? 0} 条有效确认记录；本轮未自动改动</span></div>
      </div>

      <div className="session-summary-grid" aria-label="会话处理摘要">
        <article><span>基线快照</span><strong>{insights.baseline_snapshot ? `第 ${insights.baseline_snapshot.version} 版` : "未生成"}</strong><small>{insights.baseline_snapshot ? "暂定 · 已人工审核" : "不会自动生成"}</small></article>
        <article><span>忠实校正版</span><strong>{corrected ? "已生成" : "未就绪"}</strong><small>由未经改写的机器转录原稿派生</small></article>
        <article><span>会话画像</span><strong>{insights.dossier_status ? workflowStatusLabel(insights.dossier_status) : "尚未生成"}</strong><small>不是确认人格</small></article>
        <article><span>候选预览</span><strong>{insights.preview_count ?? 0}</strong><small>{insights.reviewable_candidates ?? 0} 条仍待补充审核</small></article>
        <article><span>最高优先级待验证项</span><strong>{insights.p0_blockers?.length ?? 0}</strong><small>阻断未来外部代理，不阻断内部分析</small></article>
      </div>

      <div className="session-reading-grid">
        <article><span>当前人生阶段</span><p>会话画像已导入，但仍是模型生成的初步理解；请在会话画像页阅读原文与限制。</p></article>
        <article><span>真实的你，理想的你</span><p>相关候选内容已经分开标注适用范围；没有把理想目标静默写成现实人格。</p></article>
        <article><span>矛盾与演化</span><p>{counts.proposed_contradiction ?? 0} 项保留为候选矛盾，等待证据与人工判断，不自动消解。</p></article>
        <article><span>下一次最值得问什么</span><p>{insights.p0_blockers?.[0]?.title ? displayText(insights.p0_blockers[0].title) : "待验证队列已建立；本轮不会自动开始第二次基线会话。"}</p></article>
      </div>

      <nav className="session-tabs" aria-label="第一次基线会话资料视图">
        {sessionTabs.map((item) => <button key={item.id} role="tab" aria-selected={tab === item.id} className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)}>{item.label}</button>)}
      </nav>
      <div className="session-tab-panel" role="tabpanel">
        {tab === "overview" && <div className="session-overview">
          <dl>
            <div><dt>未经改写的原始资料</dt><dd>已保留，可在技术详情中核对</dd></div>
            <div><dt>人工校正资料</dt><dd>{packageInfo.corrected_source_id ? "已建立并与原稿分开保存" : "尚未建立"}</dd></div>
            <div><dt>资料包完整性</dt><dd>已记录校验信息</dd></div>
            <div><dt>当前有效确认记录</dt><dd>{insights.active_confirmed_records ?? 0}</dd></div>
            <div><dt>基线快照</dt><dd>{insights.baseline_snapshot ? <>{`第 ${insights.baseline_snapshot.version} 版 · ${workflowStatusLabel(insights.baseline_snapshot.status)}`}{insights.baseline_snapshot.reader_view_available && insights.baseline_snapshot.reader_view_url && <> · <a href={insights.baseline_snapshot.reader_view_url} target="_blank" rel="noreferrer">阅读易读版</a></>}</> : "未生成"}</dd></div>
            <div><dt>依据完整性</dt><dd>{unresolvedEvidence} 个候选内容仍需补充本地依据核对</dd></div>
          </dl>
          <p>原始资料、人工校正版、模型生成画像、候选预览和正式确认记录彼此分离。只有在审核中心由阿丽娜明确批准的候选内容，才能进入人格档案。</p>
          <TechnicalDetails label="查看资料标识与校验信息"><dl><div><dt>原始资料标识</dt><dd><code>{packageInfo.raw_source_id}</code></dd></div><div><dt>校正版标识</dt><dd><code>{packageInfo.corrected_source_id}</code></dd></div><div><dt>资料包校验值</dt><dd><code>{packageInfo.package_hash}</code></dd></div></dl></TechnicalDetails>
        </div>}
        {tab === "corrected" && (corrected ? <div className="session-document"><div className="provisional-banner">人工校正机器转录 · 未经音频验证 · 不覆盖正式原稿</div>{corrected.segments.map((segment) => <p key={segment.id}><small>{segment.locator}</small>{segment.text}</p>)}</div> : <div className="quiet-empty"><h3>忠实校正版尚未就绪</h3><p>系统不会用包装稿代替正式原稿。</p></div>)}
        {tab === "editorial" && <ArtifactText artifact={artifact("editorial_transcript")} notice="易读稿只用于阅读，不可作为阿丽娜自然语言或人格证据。" />}
        {tab === "corrections" && <ArtifactText artifact={artifact("correction_manifest")} notice="所有修改均保留来龙去脉；原始资料未被覆盖。" />}
        {tab === "dossier" && <ArtifactText artifact={artifact("session_dossier")} notice="会话画像是模型生成的初步材料，不会自动进入人格档案。" />}
        {tab === "coverage" && <div className="session-card-list">{props.sessionCoverage.map((item) => <article key={item.domain_key}><div><span>{workflowStatusLabel(item.status)}</span><strong>{displayText(item.domain_label)}</strong></div><p>{displayText(item.main_gap || item.current_support || "暂无补充说明")}</p>{item.next_question && <small>下一问：{displayText(item.next_question)}</small>}</article>)}</div>}
        {tab === "previews" && <div className="session-card-list">{props.candidatePreviews.map((item) => <article key={item.preview_key}><div><span>{changeTypeLabel(item.record_type)}</span><strong>{displayText(item.title)}</strong></div><p>{displayText(item.proposed_content)}</p><small>依据：{workflowStatusLabel(item.evidence_validation_status)} · 对账：{workflowStatusLabel(item.reconciliation_status)} · {item.generated_change_id ? "已进入待审核清单" : "未进入正式审核"}</small></article>)}</div>}
        {tab === "questions" && <div className="session-card-list">{props.verificationQuestions.map((item) => <article key={item.question_key}><div><span>{displayText(item.priority)} · {workflowStatusLabel(item.status)}</span><strong>{displayText(item.title)}</strong></div><p>{displayText(item.uncertainty_reason || "该问题仍需后续具体案例验证。")}</p></article>)}</div>}
        {tab === "interview" && <ArtifactText artifact={artifact("interview_plan")} notice="这是下一次访谈计划，不表示第二次基线会话已经开始。" />}
        {tab === "processing" && <ArtifactText artifact={artifact("technical_manifest")} notice="处理记录描述模型与本地流程；旧摘要错误不作为当前统计口径。" />}
      </div>
    </section>
  );
}

export function HomeView({ dashboard, sets, records, sources, audit, sessionInsights, sessionArtifacts, sessionCoverage, verificationQuestions, candidatePreviews, onViewChange }: HomeProps) {
  const recent = [
    ...sources.map((item) => ({ id: item.id, date: item.imported_at, text: `新资料：${displayText(item.title, "一份已保存的原始资料")}`, kind: "资料" })),
    ...sets.map((item) => ({ id: item.id, date: item.created_at, text: `候选更新：${displayText(item.title, "一组候选理解")}`, kind: "审核" })),
    ...audit.slice(0, 8).map((item) => ({ id: item.id, date: item.created_at, text: auditEventLabel(item.event_type), kind: "审计" })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const pendingChanges = sets.flatMap((set) => set.changes).filter((change) => change.status === "pending" || change.status === "needs_edit");
  const realRecords = records.filter((record) => record.model_scope.toLowerCase().includes("real"));
  const idealRecords = records.filter((record) => record.model_scope.toLowerCase().includes("ideal"));
  const rooms: Array<{ view: Exclude<View, "home">; count: number; countLabel: string }> = [
    { view: "review", count: dashboard?.pending_changes ?? 0, countLabel: "待确认" },
    { view: "records", count: dashboard?.active_confirmed_records ?? records.length, countLabel: "当前有效记录" },
    { view: "sources", count: sources.length, countLabel: "资料来源" },
    { view: "governance", count: audit.length, countLabel: "审计事件" },
  ];
  const dateLabel = new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "long" }).format(new Date());
  const latestUpdate = recent[0]?.date;
  const hasModelActivity = sources.length > 0 || sets.length > 0 || records.length > 0;
  const homeRoom = roomConfig.home;
  const heroStyle = {
    "--room-focus-desktop": homeRoom.desktopFocus,
    "--room-focus-mobile": homeRoom.mobileFocus,
  } as CSSProperties;

  return (
    <div className="home-view">
      <section className="home-hero" style={heroStyle}>
        <img src={homeRoom.image} alt="" aria-hidden="true" onError={(event) => { event.currentTarget.hidden = true; }} />
        <div className="home-hero-shade" />
        <div className="home-hero-copy">
          <p>{dateLabel}</p>
          <h1>{homeRoom.mastheadTitle}</h1>
          <span>{homeRoom.headerSubtitle}</span>
          <button onClick={() => onViewChange("review")}>{residenceCopy.home.cta}</button>
        </div>
        {hasModelActivity && <div className="home-hero-status" aria-label="当前系统摘要">
          <div><span>审核状态</span><strong>{pendingChanges.length > 0 ? `${pendingChanges.length} 项等待你判断` : "没有待确认内容"}</strong></div>
          <div><span>最近更新</span><strong>{latestUpdate ? new Date(latestUpdate).toLocaleDateString("zh-CN") : "尚无更新"}</strong></div>
        </div>}
      </section>

      <StatusRail dashboard={dashboard} />

      <SessionIntelligencePanel
        sessionInsights={sessionInsights}
        sessionArtifacts={sessionArtifacts}
        sessionCoverage={sessionCoverage}
        verificationQuestions={verificationQuestions}
        candidatePreviews={candidatePreviews}
        sources={sources}
      />

      <section className="home-section judgment-section" aria-labelledby="judgment-title">
        <SectionHeading id="judgment-title" title={residenceCopy.home.judgmentTitle} body="候选理解不会自动成为你；它们会先在书房等待证据与判断。" action={<button className="text-action" onClick={() => onViewChange("review")}>进入审核中心</button>} />
        {pendingChanges.length === 0 ? (
          <div className="quiet-empty"><h3>{residenceCopy.home.judgmentEmptyTitle}</h3><p>{residenceCopy.home.judgmentEmptyBody}</p></div>
        ) : (
          <div className="judgment-list">
            {pendingChanges.slice(0, 4).map((change) => <article key={change.id}><span>{changeTypeLabel(change.change_type)}</span><strong>{displayText(change.subject)}</strong><small>已核对 {change.evidence.length} 处原始依据 · {confidenceLabel(change.confidence)}</small></article>)}
          </div>
        )}
      </section>

      <section className="home-section self-section" aria-labelledby="self-title">
        <SectionHeading id="self-title" title={residenceCopy.home.selfTitle} body={residenceCopy.home.selfBody} />
        {realRecords.length === 0 && idealRecords.length === 0 && <p className="section-empty-note">{residenceCopy.home.selfEmptyBody}</p>}
        <div className="self-model-grid">
          <article><span>现实自我</span><h3>现实中的我</h3><p>现实中更可能怎样理解、判断和表达。</p><strong>{realRecords.length > 0 ? `${realRecords.length} 条已确认记录` : "尚未形成已确认记录"}</strong></article>
          <article><span>理想自我</span><h3>理想状态下的我</h3><p>依据你的原则、长期目标和最佳状态作出提醒。</p><strong>{idealRecords.length > 0 ? `${idealRecords.length} 条已确认记录` : "尚未形成已确认记录"}</strong></article>
        </div>
      </section>

      <section className="home-section evolution-section" aria-labelledby="evolution-title">
        <div className="evolution-copy">
          <span aria-hidden="true">∞</span>
          <div><h2 id="evolution-title">{residenceCopy.home.contradictionTitle}</h2><p>{residenceCopy.home.contradictionBody}</p></div>
        </div>
        <div className="evolution-state"><strong>{dashboard?.conflicts ?? 0}</strong><span>个矛盾等待厘清</span><button onClick={() => onViewChange("records")}>查看人格档案</button></div>
      </section>

      <section className="home-section recent-section" aria-labelledby="recent-title">
        <SectionHeading id="recent-title" title={residenceCopy.home.recentTitle} body={residenceCopy.home.recentBody} />
        {recent.length === 0 ? (
          <div className="quiet-empty"><h3>这里还没有变化记录</h3><p>第一次受控导入、审核或正式操作完成后，真实事件会按时间显示。</p></div>
        ) : (
          <ol className="recent-timeline">{recent.map((item) => <li key={`${item.kind}-${item.id}`}><span>{item.kind}</span><strong>{item.text}</strong><time>{formatChineseDateTime(item.date)}</time></li>)}</ol>
        )}
      </section>

      <section className="home-section" aria-labelledby="rooms-title">
        <SectionHeading id="rooms-title" title={residenceCopy.home.roomsTitle} body={residenceCopy.home.roomsBody} />
        <div className="room-card-grid">
          {rooms.map(({ view, count, countLabel }) => {
            const room = roomConfig[view];
            const style = {
              "--room-focus-desktop": room.desktopFocus,
              "--room-focus-mobile": room.mobileFocus,
            } as CSSProperties;
            return (
              <button className={`room-card room-card-${view}`} style={style} onClick={() => onViewChange(view)} key={view} aria-label={room.functionName}>
                <img src={room.image} alt="" aria-hidden="true" loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} />
                <span className="room-card-shade" />
                <span className="room-card-copy"><strong>{room.room}</strong><small>{room.functionName}</small></span>
                <span className="room-card-count"><strong>{count}</strong><small>{countLabel}</small></span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="home-section quiet-system" aria-labelledby="quiet-system-title">
        <div><h2 id="quiet-system-title">{residenceCopy.home.quietTitle}</h2><p>{residenceCopy.home.quietBody}</p></div>
        <dl>
          <div><dt>本地备份</dt><dd>{dashboard?.local_backup_archives ?? 0}</dd></div>
          <div><dt>云端副本</dt><dd>{dashboard?.cloud_backup_archives ?? 0}</dd></div>
          <div><dt>最近恢复验证</dt><dd className={dashboard?.latest_restore_passed ? "healthy" : "attention"}>{dashboard?.latest_restore_passed ? "通过" : "待完成"}</dd></div>
        </dl>
        <button onClick={() => onViewChange("governance")}>查看治理与审计</button>
      </section>
    </div>
  );
}

type ViewProps = {
  theme: UiTheme;
  view: View;
  dashboard: Dashboard | null;
  sets: ChangeSet[];
  records: RecordItem[];
  sources: SourceItem[];
  audit: AuditItem[];
  sessionInsights: SessionInsights | null;
  sessionArtifacts: SessionArtifact[];
  sessionCoverage: SessionCoverage[];
  verificationQuestions: VerificationQuestion[];
  candidatePreviews: CandidatePreview[];
  pending: Change[];
  busy: string | null;
  editing: string | null;
  drafts: Record<string, string>;
  editNotes: Record<string, string>;
  onViewChange: (view: View) => void;
  onReview: (id: string, action: string) => void;
  onStartEdit: (change: Change) => void;
  onApproveEdited: (id: string) => void;
  onCancelEdit: () => void;
  onDraftChange: (id: string, value: string) => void;
  onEditNoteChange: (id: string, value: string) => void;
  onRequestEvidence: (id: string) => void;
  onRollback: (id: string) => void;
};

export function Views(props: ViewProps) {
  if (props.view === "home") return <HomeView dashboard={props.dashboard} sets={props.sets} records={props.records} sources={props.sources} audit={props.audit} sessionInsights={props.sessionInsights} sessionArtifacts={props.sessionArtifacts} sessionCoverage={props.sessionCoverage} verificationQuestions={props.verificationQuestions} candidatePreviews={props.candidatePreviews} onViewChange={props.onViewChange} />;
  const hasContent = props.view === "review" ? props.sets.length > 0 : props.view === "records" ? props.records.length > 0 : props.view === "sources" ? props.sources.length > 0 : props.audit.length > 0;
  return (
    <>
      {props.theme === "residence" && <RoomMasthead view={props.view} hasContent={hasContent} pendingCount={props.pending.length} />}
      <div className={props.theme === "residence" ? "room-content" : undefined}>
        <StatusRail dashboard={props.dashboard} />
        {props.view === "review" && <ReviewView {...props} />}
        {props.view === "records" && <RecordsView records={props.records} />}
        {props.view === "sources" && <SourcesView sources={props.sources} />}
        {props.view === "governance" && <GovernanceView dashboard={props.dashboard} audit={props.audit} />}
      </div>
    </>
  );
}

function ReviewView(props: ViewProps) {
  const labels = residenceCopy.review;
  const recordsById = new Map(props.records.map((record) => [record.id, record]));
  return (
    <>
      <section className="section-title"><div><h2>{props.pending.length} 项需要判断</h2><p>只有你确认的候选变化才会进入人格档案；没有足够证据时，可以暂缓或要求补充。</p></div></section>
      {props.sets.length === 0 && <div className="empty"><h3>{labels.emptyTitle}</h3><p>{labels.emptyBody}</p></div>}
      <div className="feed">{props.sets.map((set) => (
        <section className={`change-set ${set.test_only ? "test-only" : ""}`} key={set.id}>
          <div className="set-head"><div><span className="pill">{set.test_only ? "测试内容 · 不进入人格" : reviewStatusLabel(set.status)}</span><h3>{displayText(set.title, "一组需要核对的候选理解")}</h3><p>{labels.source}：{displayText(set.source_title, "原始资料已保留")}</p></div><time>{formatChineseDateTime(set.created_at)}</time></div>
          <TechnicalDetails label="查看本组处理信息"><dl className="technical-metadata"><div><dt>原始标题</dt><dd>{set.title}</dd></div><div><dt>整理方式</dt><dd>{set.processor} {set.processor_version}</dd></div><div><dt>记录标识</dt><dd><code>{set.id}</code></dd></div></dl></TechnicalDetails>
          {set.changes.map((change) => (
            <article className="change-card" key={change.id}>
              {(() => {
                const currentRecord = change.target_record_id ? recordsById.get(change.target_record_id) : undefined;
                const proposedRecordType = typeof change.after_json.record_type === "string" ? change.after_json.record_type : null;
                const taxonomyRepair = change.change_type === "update" && change.impact_json.includes("record_taxonomy_projection");
                return taxonomyRepair && currentRecord && proposedRecordType ? (
                  <section className="review-step taxonomy-repair-context" aria-label="记录分类修复说明">
                    <h5><span>00</span>记录分类修复说明</h5>
                    <p>当前分类：<b>{changeTypeLabel(currentRecord.record_type)}</b> · 建议分类：<b>{changeTypeLabel(proposedRecordType)}</b></p>
                    <p>本次只修正分类，不改变内容和原始依据；{change.status === "approved" ? "已由阿丽娜确认。" : "仍需由阿丽娜确认。"}</p>
                  </section>
                ) : null;
              })()}
              <div className="change-top"><div><span className="change-type">{changeTypeLabel(change.change_type)}</span><h4>{displayText(change.subject)}</h4></div><div className="tags"><span>{assertionLabel(change.assertion_kind)}</span><span>{modelScopeLabel(change.model_scope)}</span><span>{confidenceLabel(change.confidence)}</span><span>{sensitivityLabel(change.sensitivity)}</span></div></div>
              <section className="review-step"><h5><span>01</span>{labels.interpretation}</h5><div className="diff"><div><h6>更新前</h6><ReadableData value={change.before_json} /></div><div><h6>建议更新</h6><ReadableData value={change.after_json} /></div></div></section>
              <section className="evidence evidence-summary review-step"><h5><span>02</span>{labels.reason}</h5><p>已核对 {change.evidence.length} 处原始依据。精确引文与位置保留在技术详情中，不打断当前判断。</p></section>
              <section className="impact review-step"><h5><span>03</span>{labels.impact}</h5><ul>{impactSummary(change.impact_json).map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul></section>
              {props.editing === change.id && <div className="edit-panel"><h5>修改建议内容</h5><StructuredEditor value={props.drafts[change.id] ?? ""} onChange={(value) => props.onDraftChange(change.id, value)} /><label>修改说明<input value={props.editNotes[change.id] ?? ""} onChange={(event) => props.onEditNoteChange(change.id, event.target.value)} placeholder="说明为什么要这样修改" /></label><div><button onClick={() => props.onApproveEdited(change.id)}>保存修改并确认</button><button onClick={props.onCancelEdit}>取消</button></div></div>}
              <TechnicalDetails>
                <div className="technical-record-grid"><div><h6>更新前原始记录</h6><RawJson value={change.before_json ?? { state: "new_record" }} /></div><div><h6>建议更新原始记录</h6><RawJson value={change.after_json} /></div></div>
                <dl className="technical-metadata"><div><dt>候选标识</dt><dd><code>{change.id}</code></dd></div>{change.target_record_id && <div><dt>目标记录标识</dt><dd><code>{change.target_record_id}</code></dd></div>}<div><dt>原始内部标签</dt><dd>{change.change_type} · {change.assertion_kind} · {change.model_scope} · {change.confidence} · {change.sensitivity}</dd></div></dl>
                <div className="technical-evidence"><h6>精确原文与位置</h6>{change.evidence.map((evidence) => <blockquote key={evidence.id}>“{evidence.quote}” <small>{evidence.locator ?? "未标注位置"} · 第 {evidence.occurrence_index + 1} 次出现 · {evidence.offset_unit} {evidence.start_char}–{evidence.end_char}</small></blockquote>)}</div>
              </TechnicalDetails>
              <section className="decision-step"><div><h5><span>04</span>{labels.decision}</h5><p>当前状态：<b>{reviewStatusLabel(change.status)}</b>{change.review_note && ` · ${displayText(change.review_note)}`}</p></div><div className="actions">{(change.status === "pending" || change.status === "needs_edit") && <><button disabled={props.busy === change.id} onClick={() => props.onReview(change.id, "approved")}>确认写入</button><button disabled={props.busy === change.id} onClick={() => props.onStartEdit(change)}>修改后确认</button><button disabled={props.busy === change.id} onClick={() => props.onReview(change.id, "deferred")}>暂缓</button><button disabled={props.busy === change.id} onClick={() => props.onRequestEvidence(change.id)}>需要更多依据</button><button className="danger" disabled={props.busy === change.id} onClick={() => props.onReview(change.id, "rejected")}>不采纳</button></>}{change.status === "approved" && <button className="danger" disabled={props.busy === change.id} onClick={() => props.onRollback(change.id)}>撤销</button>}</div></section>
            </article>
          ))}
        </section>
      ))}</div>
    </>
  );
}

function RecordsView({ records }: { records: RecordItem[] }) {
  return (
    <>
      <section className="model-principles" aria-label="双模型说明">
        <article><span>现实自我</span><h3>{residenceCopy.records.realTitle}</h3><p>{residenceCopy.records.realBody}</p></article>
        <article><span>理想自我</span><h3>{residenceCopy.records.idealTitle}</h3><p>{residenceCopy.records.idealBody}</p></article>
        <article><span>变化轨迹</span><h3>{residenceCopy.records.contradictionTitle}</h3><p>{residenceCopy.records.contradictionBody}</p></article>
      </section>
      <section className="record-grid">{records.length === 0 ? <div className="empty"><h3>{residenceCopy.records.emptyTitle}</h3><p>{residenceCopy.records.emptyBody}</p></div> : records.map((record) => <article className={`record-card ${record.active ? "" : "inactive"}`} key={record.id}><div><span className="change-type">{changeTypeLabel(record.record_type)}</span><h3>{displayText(record.subject)}</h3></div><div className="tags"><span>第 {record.current_version} 版</span><span>{record.version_count} 个历史版本</span><span>{record.active ? "当前有效" : "已撤销"}</span><span>{modelScopeLabel(record.model_scope)}</span><span>{sensitivityLabel(record.sensitivity)}</span></div><ReadableData value={record.current_data} /><small>最近更新：{formatChineseDateTime(record.updated_at)}</small><TechnicalDetails><dl className="technical-metadata"><div><dt>记录标识</dt><dd><code>{record.id}</code></dd></div><div><dt>原始记录类型</dt><dd>{record.record_type}</dd></div></dl><RawJson value={record.current_data} /></TechnicalDetails></article>)}</section>
    </>
  );
}

function SourcesView({ sources }: { sources: SourceItem[] }) {
  return <><section className="source-intro"><h2>原始资料先于解释</h2><p>系统会分别记录资料发生、创建、导入与处理的时间。机器转录、人工修正和模型推断不会被混写成同一种依据。</p></section><section className="source-list">{sources.length === 0 ? <div className="empty"><h3>{residenceCopy.sources.emptyTitle}</h3><p>{residenceCopy.sources.emptyBody}</p></div> : sources.map((source) => <article className="source-card" key={source.id}><div className="set-head"><div><span className="pill">{fidelityLabel(source.fidelity)}</span><h3>{displayText(source.title, "一份已保存的原始资料")}</h3><p>{sourceTypeLabel(source.source_type)} · {payloadStatusLabel(source.payload_status)} · {source.segments.length} 个可引用片段</p>{source.derived_from_source_id && <p>这是一份校正版，原始版本仍单独保留。</p>}</div><time>{formatChineseDateTime(source.imported_at)}</time></div><TechnicalDetails label="查看原始片段与校验信息"><dl className="technical-metadata"><div><dt>资料标识</dt><dd><code>{source.id}</code></dd></div><div><dt>校验值</dt><dd><code>{source.sha256}</code></dd></div>{source.derived_from_source_id && <div><dt>原始版本标识</dt><dd><code>{source.derived_from_source_id}</code></dd></div>}</dl>{source.segments.map((segment) => <blockquote key={segment.id}><small>{segment.locator}</small><br />{segment.text}</blockquote>)}</TechnicalDetails></article>)}</section></>;
}

function GovernanceView({ dashboard, audit }: { dashboard: Dashboard | null; audit: AuditItem[] }) {
  return <><section className="governance"><article><span className="governance-label">权限边界</span><h3>控制仍在你手中</h3><ul><li>仅绑定本机，不开放公网</li><li>不配置任何付费模型密钥</li><li>自动化助手只能提交候选更新</li><li>审核和撤销必须提供本机口令</li><li>语音转录按“机器转录”保存，不冒充逐字原话</li></ul></article><article><span className="governance-label">备份状态</span><h3>备份与恢复</h3><p>本地备份：{dashboard?.local_backup_archives ?? 0}<br />云端目录：{!dashboard?.cloud_backup_configured ? "未指定" : dashboard.cloud_backup_available ? "可用" : "已指定但不可用"}<br />云端副本：{dashboard?.cloud_backup_archives ?? 0}<br />最近恢复：{dashboard?.latest_restore_passed ? "通过" : "待完成"}</p></article><article><span className="governance-label">审计记录</span><h3>操作校验链</h3><p>{audit.length} 个事件。每个事件都带有连续校验信息，可用于发现未记录的改动。</p></article></section><section className="audit-section"><div className="section-heading"><div><h2>正式操作记录</h2><p>只有真实发生的事件会出现在这里。</p></div></div><div className="audit-list">{audit.length === 0 ? <div className="empty"><h3>还没有审计事件</h3><p>正式操作发生后，事件会按时间顺序显示在这里。</p></div> : audit.map((item) => <article key={item.id}><time>{formatChineseDateTime(item.created_at)}</time><strong>{auditEventLabel(item.event_type)}</strong><span>{actorLabel(item.actor)}</span><TechnicalDetails label="校验信息"><code>{item.event_hash}</code></TechnicalDetails></article>)}</div></section></>;
}
