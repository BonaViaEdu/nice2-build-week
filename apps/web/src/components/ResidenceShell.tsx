import { useRef, type CSSProperties, type ReactNode } from "react";
import { residenceCopy, roomConfig, roomOrder } from "../content/residenceCopy";
import type { Dashboard, UiTheme, View } from "../types";

export const roomMeta = roomConfig;

type ShellProps = {
  theme: UiTheme;
  view: View;
  onViewChange: (view: View) => void;
  token: string;
  onTokenChange: (value: string) => void;
  onRefresh: () => void;
  dashboard: Dashboard | null;
  children: ReactNode;
};

function ApprovalControls({ token, onTokenChange, onRefresh }: Pick<ShellProps, "token" | "onTokenChange" | "onRefresh">) {
  return (
    <div className="header-actions">
      <label>
        本机审核口令
        <input
          type="password"
          value={token}
          onChange={(event) => onTokenChange(event.target.value)}
          placeholder="不会保存到浏览器"
          autoComplete="off"
        />
      </label>
      <button className="refresh" onClick={onRefresh}>刷新</button>
    </div>
  );
}

function ApprovalLockControl({ token, onTokenChange, onRefresh }: Pick<ShellProps, "token" | "onTokenChange" | "onRefresh">) {
  return (
    <div className="residence-controls">
      <details className={`approval-lock ${token ? "unlocked" : "locked"}`}>
        <summary aria-label={token ? "审核已解锁，管理本机审核口令" : "审核已锁定，输入本机审核口令"}>
          <span className="lock-symbol" aria-hidden="true">◇</span>
          <span><strong>{token ? "已解锁" : "审核锁定"}</strong><small>口令仅存于当前页面内存</small></span>
        </summary>
        <div className="approval-lock-panel">
          <label htmlFor="residence-approval-token">本机审核口令</label>
          <input
            id="residence-approval-token"
            type="password"
            value={token}
            onChange={(event) => onTokenChange(event.target.value)}
            placeholder="输入后可执行确认与撤销"
            autoComplete="off"
          />
          <p>口令只保留在当前页面中，关闭或刷新页面后即清除。</p>
        </div>
      </details>
      <button className="refresh residence-refresh" onClick={onRefresh} aria-label="刷新当前数据">刷新</button>
    </div>
  );
}

function ResidenceMobileNav({ view, onViewChange }: Pick<ShellProps, "view" | "onViewChange">) {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const active = roomConfig[view];
  return (
    <div className="residence-mobile-bar">
      <div className="mobile-brand" aria-label="阿丽娜控制台"><strong>阿丽娜</strong><span>控制台</span></div>
      <details className="mobile-room-switcher" ref={menuRef}>
        <summary aria-label={`切换房间，当前为${active.functionName}`}>
          <span>{active.icon}</span><strong>{active.room} · {active.functionName}</strong>
        </summary>
        <nav aria-label="阿丽娜控制台移动端房间导航">
          {roomOrder.map((item) => (
            <button
              className={view === item ? "active" : ""}
              onClick={() => { onViewChange(item); menuRef.current?.removeAttribute("open"); }}
              key={item}
              aria-label={roomConfig[item].functionName}
              aria-current={view === item ? "page" : undefined}
            >
              <span aria-hidden="true">{roomConfig[item].icon}</span>
              <span><strong>{roomConfig[item].room}</strong><small>{roomConfig[item].functionName}</small></span>
            </button>
          ))}
        </nav>
      </details>
    </div>
  );
}

export function LegacyShell(props: ShellProps) {
  const legacyViews: View[] = ["review", "records", "sources", "governance"];
  return (
    <div className="legacy-shell">
      <aside>
        <div className="brand">阿丽娜<br /><span>控制台</span></div>
        {legacyViews.map((item) => (
          <button
            className={props.view === item ? "nav active" : "nav"}
            onClick={() => props.onViewChange(item)}
            key={item}
            aria-label={roomConfig[item].functionName}
          >
            {roomConfig[item].functionName}
          </button>
        ))}
        <div className="mode">本机运行 · 无付费模型接口 · 人工确认</div>
      </aside>
      <main>
        <header>
          <div>
            <p className="eyebrow">可审计的人格演化</p>
            <h1>{roomConfig[props.view].functionName}</h1>
            <p>每一项理解都保留来源、审核动作、历史版本和撤销路径。</p>
          </div>
          <ApprovalControls token={props.token} onTokenChange={props.onTokenChange} onRefresh={props.onRefresh} />
        </header>
        {props.children}
      </main>
    </div>
  );
}

export function ResidenceShell(props: ShellProps) {
  const activeRoom = roomConfig[props.view];
  const shellStyle = {
    "--active-room-image": `url(${activeRoom.image})`,
    "--active-room-focus": activeRoom.desktopFocus,
  } as CSSProperties;

  return (
    <div className="residence-shell" style={shellStyle}>
      <aside className="residence-sidebar" aria-label="阿丽娜控制台房间导航">
        <div className="residence-brand" aria-label="阿丽娜控制台">
          <strong>阿丽娜</strong><span>控制台</span><small>{residenceCopy.brandDescriptor}</small>
        </div>
        <nav>
          {roomOrder.map((item) => (
            <button
              className={props.view === item ? "room-nav active" : "room-nav"}
              onClick={() => props.onViewChange(item)}
              key={item}
              aria-label={roomConfig[item].functionName}
              aria-current={props.view === item ? "page" : undefined}
            >
              <span className="room-nav-icon" aria-hidden="true">{roomConfig[item].icon}</span>
              <span><strong>{roomConfig[item].room}</strong><small>{roomConfig[item].functionName}</small></span>
            </button>
          ))}
        </nav>
        <div className="residence-local-state">
          <span className={props.dashboard?.latest_restore_passed ? "status-dot healthy" : "status-dot"} aria-hidden="true" />
          <span><strong>{residenceCopy.localMode}</strong><small>{residenceCopy.localModeDetail}</small></span>
        </div>
      </aside>
      <main className="residence-main">
        <ResidenceMobileNav view={props.view} onViewChange={props.onViewChange} />
        <header className={`residence-header ${props.view === "home" ? "home-header" : ""}`}>
          <div className="residence-header-inner">
            <div className="residence-header-copy">
              <p className="room-breadcrumb">{activeRoom.navLabel}</p>
              {props.view !== "home" && <><h1>{activeRoom.headerTitle}</h1><p>{activeRoom.headerSubtitle}</p></>}
            </div>
            <ApprovalLockControl token={props.token} onTokenChange={props.onTokenChange} onRefresh={props.onRefresh} />
          </div>
        </header>
        {props.children}
        <footer className="residence-footer">
          <span>{residenceCopy.footerPromise}</span>
          <span>{residenceCopy.footerMode}</span>
        </footer>
      </main>
    </div>
  );
}
