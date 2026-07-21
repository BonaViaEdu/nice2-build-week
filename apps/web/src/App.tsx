import { useEffect, useMemo, useState } from "react";
import { LegacyShell, ResidenceShell } from "./components/ResidenceShell";
import { Views } from "./components/ResidenceViews";
import { Nice2App } from "./nice2/Nice2App";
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
} from "./types";

// Development uses Vite's same-origin /api proxy. This avoids relying on a
// browser's cross-port policy while preserving the exact existing API paths
// and payloads. Production may still provide an explicit API base URL.
const API = import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? "" : "http://127.0.0.1:8000");
const UI_THEME: UiTheme = import.meta.env.VITE_UI_THEME === "legacy" ? "legacy" : "residence";
const REVIEW_WORKSPACE = import.meta.env.VITE_REVIEW_WORKSPACE;

export function App() {
  if (import.meta.env.VITE_NICE2_OPERATOR === "1") return <Nice2App />;
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [sets, setSets] = useState<ChangeSet[]>([]);
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [sources, setSources] = useState<SourceItem[]>([]);
  const [audit, setAudit] = useState<AuditItem[]>([]);
  const [sessionInsights, setSessionInsights] = useState<SessionInsights | null>(null);
  const [sessionArtifacts, setSessionArtifacts] = useState<SessionArtifact[]>([]);
  const [sessionCoverage, setSessionCoverage] = useState<SessionCoverage[]>([]);
  const [verificationQuestions, setVerificationQuestions] = useState<VerificationQuestion[]>([]);
  const [candidatePreviews, setCandidatePreviews] = useState<CandidatePreview[]>([]);
  const [view, setView] = useState<View>(UI_THEME === "residence" ? "home" : "review");
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [editNotes, setEditNotes] = useState<Record<string, string>>({});

  async function getJson(path: string) {
    const response = await fetch(`${API}${path}`);
    if (!response.ok) throw new Error("本地服务暂时无法读取数据，请确认控制台服务正在运行后重试。");
    return response.json();
  }

  async function refresh() {
    try {
      setError(null);
      const [nextDashboard, nextSets, nextRecords, nextSources, nextAudit, nextInsights] = await Promise.all([
        getJson("/api/dashboard"),
        getJson("/api/change-sets"),
        getJson("/api/records"),
        getJson("/api/sources"),
        getJson("/api/audit"),
        getJson("/api/session-insights/latest"),
      ]);
      setDashboard(nextDashboard);
      setSets(nextSets);
      setRecords(nextRecords);
      setSources(nextSources);
      setAudit(nextAudit);
      if (nextInsights.baseline_snapshot?.reader_view_path) {
        nextInsights.baseline_snapshot.reader_view_url = `${API}${nextInsights.baseline_snapshot.reader_view_path}`;
      }
      setSessionInsights(nextInsights);
      if (nextInsights.available && nextInsights.package?.id) {
        const packageId = nextInsights.package.id;
        const [artifacts, coverage, questions, previews] = await Promise.all([
          getJson(`/api/session-packages/${packageId}/artifacts`),
          getJson(`/api/session-packages/${packageId}/coverage`),
          getJson(`/api/session-packages/${packageId}/verification-questions`),
          getJson(`/api/session-packages/${packageId}/candidate-previews`),
        ]);
        setSessionArtifacts(artifacts);
        setSessionCoverage(coverage);
        setVerificationQuestions(questions);
        setCandidatePreviews(previews);
      } else {
        setSessionArtifacts([]);
        setSessionCoverage([]);
        setVerificationQuestions([]);
        setCandidatePreviews([]);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "无法读取本地数据");
    }
  }

  useEffect(() => { void refresh(); }, []);
  const pending = useMemo(() => sets.flatMap((set) => set.changes).filter((change) => change.status === "pending" || change.status === "needs_edit"), [sets]);

  async function mutate(path: string, body: unknown, id: string) {
    if (!token) {
      setError("请先在右上角输入本机审核口令。口令只保存在当前页面内存中。");
      return;
    }
    setBusy(id);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`${API}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Alina-Approval-Token": token },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        console.error("本地操作未完成", data.detail);
        throw new Error("操作没有完成。请检查本机审核口令和当前记录状态后重试。");
      }
      setNotice("操作已记录，并写入审计链。");
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "操作失败");
    } finally {
      setBusy(null);
    }
  }

  const review = (id: string, action: string) => { void mutate(`/api/changes/${id}/review`, { action }, id); };
  const startEdit = (change: Change) => {
    setEditing(change.id);
    setDrafts((current) => ({ ...current, [change.id]: JSON.stringify(change.after_json, null, 2) }));
  };
  const approveEdited = (id: string) => {
    try {
      const editedAfter = JSON.parse(drafts[id] ?? "");
      if (!editedAfter || Array.isArray(editedAfter) || typeof editedAfter !== "object") throw new Error();
      void mutate(`/api/changes/${id}/review`, { action: "approved", edited_after: editedAfter, note: editNotes[id] || "阿丽娜修改后确认" }, id).then(() => setEditing(null));
    } catch {
      setError("修改内容暂时无法保存，请检查各项内容后重试。");
    }
  };
  const rollback = (id: string) => {
    const reason = window.prompt("请输入撤销原因（会永久写入操作记录）：");
    if (reason) void mutate(`/api/changes/${id}/rollback`, { reason }, id);
  };

  const commonShellProps = {
    theme: UI_THEME,
    view,
    onViewChange: setView,
    token,
    onTokenChange: setToken,
    onRefresh: () => { void refresh(); },
    dashboard,
  };
  const Shell = UI_THEME === "legacy" ? LegacyShell : ResidenceShell;

  return (
    <div className={`theme-${UI_THEME}`} data-ui-theme={UI_THEME}>
      <Shell {...commonShellProps}>
        {REVIEW_WORKSPACE && <div className="warning review-workspace-banner" role="status">{REVIEW_WORKSPACE === "activation-workshop-001" ? "权限边界工作坊 001 · 等待审核 · 当前没有启用任何运行权限" : REVIEW_WORKSPACE === "baseline003" ? "第三次基线会话 · 导入内容尚未审核 · 当前没有启用任何运行权限" : "第二次基线会话审核区 · 候选内容尚未审核 · 当前没有生效权限"}</div>}
        {dashboard?.default_approval_token && <div className="warning">当前仍使用示例审核口令。导入真实资料前，请在本机设置中更换。</div>}
        {error && <div className="error" role="alert">{error}</div>}
        {notice && <div className="success" role="status">{notice}</div>}
        <Views
          theme={UI_THEME}
          view={view}
          dashboard={dashboard}
          sets={sets}
          records={records}
          sources={sources}
          audit={audit}
          sessionInsights={sessionInsights}
          sessionArtifacts={sessionArtifacts}
          sessionCoverage={sessionCoverage}
          verificationQuestions={verificationQuestions}
          candidatePreviews={candidatePreviews}
          pending={pending}
          busy={busy}
          editing={editing}
          drafts={drafts}
          editNotes={editNotes}
          onViewChange={setView}
          onReview={review}
          onStartEdit={startEdit}
          onApproveEdited={approveEdited}
          onCancelEdit={() => setEditing(null)}
          onDraftChange={(id, value) => setDrafts((current) => ({ ...current, [id]: value }))}
          onEditNoteChange={(id, value) => setEditNotes((current) => ({ ...current, [id]: value }))}
          onRequestEvidence={(id) => { void mutate(`/api/changes/${id}/review`, { action: "request_more_evidence", note: "需要补充具体证据" }, id); }}
          onRollback={rollback}
        />
      </Shell>
    </div>
  );
}
