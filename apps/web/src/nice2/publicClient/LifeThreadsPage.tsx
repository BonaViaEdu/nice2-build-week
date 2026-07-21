import { useState } from "react";
import { usePublicDemoStore } from "../nice2PublicDemoStore";
import { ClientPageHeader, ObjectLink, StatusText } from "./PublicClientFrame";

export function LifeThreadsPage() {
  const { state, dispatch } = usePublicDemoStore();
  const requestedId = new URLSearchParams(window.location.search).get("thread");
  const requestedExists = requestedId ? state.lifeThreads.some((item) => item.id === requestedId) : true;
  const [selectedId, setSelectedId] = useState(requestedExists && requestedId ? requestedId : "founder");
  const [continuityAction, setContinuityAction] = useState("");
  const thread = state.lifeThreads.find((item) => item.id === selectedId) ?? state.lifeThreads[0];
  const projects = state.projects.filter((project) => project.linkedLifeThreadIds.includes(thread.id));

  function addContinuity() {
    if (!continuityAction.trim()) return;
    dispatch({ type: "lifeThread/addContinuity", threadId: thread.id, action: continuityAction });
    setContinuityAction("");
  }
  function selectThread(id: string) {
    setSelectedId(id);
    window.history.replaceState({}, "", `/life-threads?thread=${encodeURIComponent(id)}`);
  }

  return <div className="public-client-page">
    <ClientPageHeader room="mirror" eyebrow="Self / Life Threads" title="One person, many continuing lives." description="Choose what deserves focus, what stays warm and what can rest. Threads provide context; they never make separate final decisions." actions={<ObjectLink route="/mirror">Back to Self</ObjectLink>} />
    {!requestedExists && <p className="public-invalid-link" role="status">That Life Thread is no longer available. Showing your main thread instead.</p>}

    <section className="public-identity-root-bar"><div><small>Identity Root</small><strong>{state.identityRoot.display_name}</strong></div><p>One governed person across {state.lifeThreads.length} Life Threads.</p><StatusText value={state.snapshot.version} /></section>

    <section className="public-threads-workspace" aria-label="Life Thread workspace">
      <aside className="public-thread-list" aria-label="Choose a Life Thread">
        {state.lifeThreads.map((item) => <button key={item.id} className={item.id === thread.id ? "is-active" : ""} aria-pressed={item.id === thread.id} onClick={() => selectThread(item.id)}><div><strong>{item.name}</strong><small>{item.currentChapter}</small></div><StatusText value={item.status} /></button>)}
      </aside>

      <article className="public-thread-detail">
        <header><div><small>Selected Life Thread</small><h2>{thread.name}</h2></div><StatusText value={thread.status} /></header>
        <p className="public-thread-chapter">{thread.currentChapter}</p>
        <dl>
          <div><dt>Recent evidence</dt><dd>{thread.recentEvidence}</dd></div>
          <div><dt>Current tension</dt><dd>{thread.currentTension}</dd></div>
          <div><dt>Next continuity action</dt><dd>{thread.continuityActions.at(-1)}</dd></div>
          <div><dt>Human-only</dt><dd>{thread.humanOnly}</dd></div>
          <div><dt>Delegable</dt><dd>{thread.delegable}</dd></div>
        </dl>
        <div className="public-choice-row">
          <button className={thread.status === "active" ? "is-active" : ""} onClick={() => dispatch({ type: "lifeThread/setStatus", threadId: thread.id, status: "active" })}>Focus this season</button>
          <button className={thread.status === "needs_continuity" ? "is-active" : ""} onClick={() => dispatch({ type: "lifeThread/setStatus", threadId: thread.id, status: "needs_continuity" })}>Keep warm</button>
          <button className={thread.status === "paused" ? "is-active" : ""} onClick={() => dispatch({ type: "lifeThread/setStatus", threadId: thread.id, status: "paused" })}>Let this rest</button>
          <button className={thread.status === "archived" ? "is-active" : ""} onClick={() => dispatch({ type: "lifeThread/setStatus", threadId: thread.id, status: "archived" })}>Hide from active view</button>
        </div>
        <div className="public-inline-form"><label htmlFor="continuity-action">Add continuity action</label><div><input id="continuity-action" value={continuityAction} onChange={(event) => setContinuityAction(event.target.value)} placeholder="What should stay alive?" /><button onClick={addContinuity}>Add</button></div></div>
        <footer>Letting a thread rest or hiding it never removes it from your identity root.</footer>
      </article>

      <aside className="public-thread-context">
        <section><small>Current tension</small><p>{thread.currentTension}</p></section>
        <section><small>Linked projects</small>{projects.length ? projects.map((project) => <ObjectLink key={project.id} route="/scenario" onBeforeNavigate={() => dispatch({ type: "scenario/update", patch: { projectId: project.id } })}><article><strong>{project.title}</strong><StatusText value={project.status} /></article></ObjectLink>) : <p>No active project is linked.</p>}</section>
        <section><small>Continuity history</small><ol>{thread.continuityActions.map((action) => <li key={action}>{action}</li>)}</ol></section>
      </aside>
    </section>
  </div>;
}
