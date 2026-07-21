import { useEffect, useState } from "react";
import studioImage from "./assets/rooms/study-v2.webp";
import { autoDispatchCopy, autoDispatchPayload } from "./nice2AutoDispatch";
import { selectRestoredJob } from "./nice2JobSelection";
import { presentedChineseBrief } from "./nice2ResultPresentation";
import { Nice2Navigation } from "./nice2/Nice2Frame";

type Brief = Record<string, unknown>;
type Job = {
  job_id: string;
  state: string;
  input_hash?: string;
  provider_label?: string;
  user_request?: string;
  result?: Brief;
};

const API = import.meta.env.VITE_API_BASE_URL ?? "";

async function json(path: string, init?: RequestInit) {
  const response = await fetch(`${API}${path}`, init);
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.json();
}

function queueStatusCopy(status: string) {
  if (status === "READY_OPENCLAW_QUEUE") return { label: "本地队列已连接", detail: "可以安全生成新任务" };
  if (status === "MODEL_CONFIGURATION_REQUIRED") return { label: "队列尚未配置", detail: "请检查本机运行设置" };
  if (status === "API_UNREACHABLE") return { label: "工作间暂时离线", detail: "本地服务连接失败" };
  return { label: "正在连接工作间", detail: "正在读取本机会话" };
}

function jobStatusCopy(state: string) {
  if (state === "OPENCLAW_RESULT_READY") return { label: "简报已完成", detail: "结果已回到本地工作间" };
  if (state === "WAITING_FOR_OPENCLAW") return { label: "等待处理", detail: "任务已放入本机收件箱" };
  if (state === "POLICY_BLOCKED") return { label: "已被权限边界拦截", detail: "没有执行任何外部动作" };
  return { label: "准备中", detail: "正在整理任务状态" };
}

export function Nice2Operator() {
  const [prompt, setPrompt] = useState("帮我继续推进 BonaVia Compass，并生成 Project Continuity Brief。");
  const [brief, setBrief] = useState<Brief | null>(null);
  const [context, setContext] = useState<Record<string, string> | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [sessionJobs, setSessionJobs] = useState<Job[]>([]);
  const [modelStatus, setModelStatus] = useState<string>("CONNECTING");
  const [autoDispatch, setAutoDispatch] = useState(false);
  const [changingAutoDispatch, setChangingAutoDispatch] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [building, setBuilding] = useState(false);
  const [checkingJobId, setCheckingJobId] = useState<string | null>(null);

  async function refreshJob(nextJob: Job, makeActive = true) {
    if (makeActive) setCheckingJobId(nextJob.job_id);
    try {
      const updated = await json(`/api/agent/jobs/${nextJob.job_id}`) as Job;
      setSessionJobs((current) => current.map((item) => item.job_id === updated.job_id ? updated : item));
      if (makeActive) {
        setJob(updated);
        if (updated.result) setBrief(updated.result);
      }
    } catch (caught) {
      setError(`本地结果读取失败：${(caught as Error).message}`);
    } finally {
      if (makeActive) setCheckingJobId(null);
    }
  }

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const health = await json("/api/agent/health") as { status: string; auto_dispatch?: boolean };
        if (!active) return;
        setModelStatus(health.status);
        setAutoDispatch(Boolean(health.auto_dispatch));
        const [identity, latest] = await Promise.all([
          json("/api/nice2/identity-context"),
          json("/api/agent/sessions/latest"),
        ]);
        const resolvedSession = latest.session_id ?? (await json("/api/agent/sessions", { method: "POST" })).session_id;
        const jobs = await json(`/api/agent/sessions/${resolvedSession}/jobs`) as Job[];
        if (!active) return;
        setContext(identity);
        setSessionId(resolvedSession);
        setSessionJobs(jobs);
        const restoredJob = selectRestoredJob(jobs);
        if (restoredJob) {
          setJob(restoredJob);
          if (restoredJob.result) setBrief(restoredJob.result);
        }
      } catch (caught) {
        if (active) {
          setModelStatus("API_UNREACHABLE");
          setError(`本地工作间连接失败：${(caught as Error).message}`);
        }
      }
    })();
    return () => { active = false; };
  }, []);

  const pendingJobs = sessionJobs.filter((item) => item.state === "WAITING_FOR_OPENCLAW");
  const pendingJobIds = pendingJobs.map((item) => item.job_id).join("|");

  useEffect(() => {
    if (!pendingJobIds) return;
    const timer = window.setInterval(() => {
      pendingJobs.forEach((pendingJob) => { void refreshJob(pendingJob, false); });
    }, 2500);
    return () => window.clearInterval(timer);
  }, [pendingJobIds]);

  async function buildBrief() {
    if (!sessionId) {
      setError("本机会话尚未准备好，请稍后再试。");
      return;
    }
    setError(null);
    setBuilding(true);
    try {
      const response = await json("/api/agent/project-continuity-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request: prompt, session_id: sessionId }),
      }) as Brief;
      const backend = response.model_backend as Job | undefined;
      if (backend?.job_id) {
        setBrief(null);
        setJob(backend);
        setSessionJobs((current) => [backend, ...current.filter((item) => item.job_id !== backend.job_id)]);
      }
    } catch (caught) {
      setError(`任务生成失败：${(caught as Error).message}`);
    } finally {
      setBuilding(false);
    }
  }

  async function startNewSession() {
    if (!sessionId) return;
    setError(null);
    try {
      await json(`/api/nice2/sessions/${sessionId}`, { method: "DELETE" });
      const created = await json("/api/agent/sessions", { method: "POST" }) as { session_id: string };
      setBrief(null);
      setJob(null);
      setSessionJobs([]);
      setSessionId(created.session_id);
    } catch (caught) {
      setError(`无法开始新会话：${(caught as Error).message}`);
    }
  }

  async function changeAutoDispatch(enabled: boolean) {
    setError(null);
    setChangingAutoDispatch(true);
    try {
      const updated = await json("/api/agent/openclaw-auto-dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(autoDispatchPayload(enabled)),
      }) as { enabled: boolean; acknowledgement_required: boolean };
      setAutoDispatch(updated.enabled);
      if (updated.acknowledgement_required) setError("开启自动处理前，需要确认私密上下文处理范围。");
    } catch (caught) {
      setError(`无法更新自动处理设置：${(caught as Error).message}`);
    } finally {
      setChangingAutoDispatch(false);
    }
  }

  const result = (job?.result ?? (!job ? brief : null)) as Brief | null;
  const presentation = presentedChineseBrief(result);
  const priorities = presentation.priorities.length > 0 ? presentation.priorities : [
    "固定一个可重复比较的代表性报告案例",
    "明确家长和学生可以感知的质量标准",
    "先修正最影响信任的报告段落",
  ];
  const queueStatus = queueStatusCopy(modelStatus);
  const activeJobStatus = job ? jobStatusCopy(job.state) : null;
  const automaticCopy = autoDispatchCopy(autoDispatch);
  const policyDecision = ((result?.policy_decisions as Array<{ decision?: string }> | undefined) ?? [])[0]?.decision;

  return <div className="nice2-studio-shell">
    <aside className="nice2-studio-rail" aria-label="Alina Console 工作间导航">
      <div className="nice2-studio-brand">
        <strong>ALINA</strong>
        <span>CONSOLE</span>
        <small>NICE2 · LIVE FOUNDER MODE</small>
      </div>
      <Nice2Navigation activePath="/studio" />
      <div className="nice2-studio-boundary">
        <strong>只读准备模式</strong>
        <span>不会发送、发布或修改人格记录</span>
        <a href="http://127.0.0.1:5173/">打开治理控制台</a>
      </div>
    </aside>

    <main className="nice2-studio-main" id="main-content">
      <header className="nice2-studio-topbar">
        <div><p>工作间</p><h1>把当前局势整理成下一步</h1></div>
        <div className={`nice2-connection ${modelStatus === "READY_OPENCLAW_QUEUE" ? "is-ready" : ""}`} role="status">
          <span aria-hidden="true" />
          <div><strong>{queueStatus.label}</strong><small>{queueStatus.detail}</small></div>
        </div>
      </header>

      <div className="nice2-studio-content">
        <section className="nice2-studio-hero" aria-labelledby="studio-title">
          <img src={studioImage} alt="Alina Console 工作间，窗边书桌与安静的木质书架" />
          <span className="nice2-studio-hero-shade" />
          <div className="nice2-studio-hero-copy">
            <p>STUDIO</p>
            <h2 id="studio-title">让复杂的项目重新变得清楚</h2>
            <span>从你已经确认的背景出发，整理局势、优先事项和下一步行动。</span>
          </div>
          <div className="nice2-studio-hero-state"><strong>当前身份</strong><span>{context ? "真实自我，只读参考" : "正在读取"}</span></div>
        </section>

        <section className="nice2-studio-workbench" aria-labelledby="workbench-title">
          <div className="nice2-studio-composer">
            <div className="nice2-section-intro"><h2 id="workbench-title">今天想推进什么？</h2><p>描述目标即可。系统会先整理为内部任务，不会自动执行外部动作。</p></div>
            <label htmlFor="nice2-prompt">你的目标</label>
            <textarea id="nice2-prompt" value={prompt} onChange={(event) => setPrompt(event.target.value)} />
            <div className="nice2-studio-actions">
              <button className="nice2-primary-action" onClick={() => void buildBrief()} disabled={building || !sessionId}>{building ? "正在整理" : "生成连续性简报"}</button>
              {job && <button className="nice2-secondary-action" onClick={() => void refreshJob(job)} disabled={checkingJobId === job.job_id}>{checkingJobId === job.job_id ? "正在检查" : "检查最新结果"}</button>}
              <button className="nice2-text-action" onClick={() => void startNewSession()}>开始新会话</button>
            </div>
            {error && <p className="nice2-studio-error" role="alert">{error}</p>}
          </div>

          <aside className="nice2-studio-now" aria-label="当前任务状态">
            <p>当前进度</p>
            {activeJobStatus ? <>
              <strong>{activeJobStatus.label}</strong>
              <span>{activeJobStatus.detail}</span>
              {pendingJobs.length > 0 && <small>{pendingJobs.length} 条任务仍在等待处理</small>}
            </> : <><strong>可以开始</strong><span>写下目标后生成第一份连续性简报。</span></>}
            <div className="nice2-auto-dispatch">
              <div><strong>{automaticCopy.label}</strong><span>{automaticCopy.detail}</span></div>
              <button onClick={() => void changeAutoDispatch(!autoDispatch)} disabled={changingAutoDispatch} aria-pressed={autoDispatch}>
                {changingAutoDispatch ? "正在更新" : autoDispatch ? "关闭" : "启用一次"}
              </button>
            </div>
            {sessionJobs.length > 0 && <details className="nice2-studio-history">
              <summary>查看任务记录（{sessionJobs.length}）</summary>
              <ul>{sessionJobs.map((item, index) => {
                const itemStatus = jobStatusCopy(item.state);
                return <li key={item.job_id}>
                  <div><strong>{itemStatus.label}</strong><span>任务 {sessionJobs.length - index}</span></div>
                  <button onClick={() => void refreshJob(item)} disabled={checkingJobId === item.job_id}>{checkingJobId === item.job_id ? "正在检查" : "查看"}</button>
                </li>;
              })}</ul>
            </details>}
          </aside>
        </section>

        {result && <section className="nice2-studio-result" aria-label="项目连续性简报">
          <header><p>项目连续性简报</p><h2>现在最值得推进的事</h2></header>

          <article className="nice2-situation">
            <h3>当前局势</h3>
            <p>{presentation.currentSituation}</p>
          </article>

          <section className="nice2-priorities" aria-labelledby="priorities-title">
            <h3 id="priorities-title">优先事项</h3>
            <div>{priorities.slice(0, 5).map((item, index) => <article key={`${index}-${item}`}><span>{index + 1}</span><p>{item}</p></article>)}</div>
          </section>

          {presentation.nextAction && <article className="nice2-next-action"><span>建议先做</span><p>{presentation.nextAction}</p></article>}

          {presentation.fullText && <details className="nice2-full-brief"><summary>阅读完整简报</summary><p>{presentation.fullText}</p></details>}

          <footer><strong>{policyDecision === "ALLOW_INTERNAL_L1" ? "仅限内部整理" : "只读参考"}</strong><span>这份简报不会触发邮件、日历、发布或数据库写入。</span></footer>
        </section>}
      </div>
    </main>
  </div>;
}
