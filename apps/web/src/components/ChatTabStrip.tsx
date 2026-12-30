import {
  scopedProjectKey,
  scopedThreadKey,
  scopeProjectRef,
  scopeThreadRef,
} from "@t3tools/client-runtime/environment";
import type { EnvironmentId, ProjectId, ThreadId } from "@t3tools/contracts/baseSchemas";
import type { ScopedThreadRef } from "@t3tools/contracts/environment";
import { useNavigate } from "@tanstack/react-router";
import { useGT } from "gt-react";
import { XIcon } from "lucide-react";
import { useEffect } from "react";

import type { ChatTab } from "../chatTabs.logic";
import { useChatTabsStore } from "../chatTabsStore";
import { useClosedViewStore } from "../closedViewStore";
import { isCommandPaletteOpen } from "../commandPaletteBus";
import { useComposerDraftStore } from "../composerDraftStore";
import { resolveShortcutCommand } from "../keybindings";
import { cn } from "../lib/utils";
import { useQuietThreadShell } from "../state/entities";
import { primaryServerKeybindingsAtom } from "../state/server";
import { buildThreadRouteParams } from "../threadRoutes";
import { useUiStateStore } from "../uiStateStore";
import { resolveThreadLastVisitedAt, resolveThreadStatusPill } from "./Sidebar.logic";
import { useAtomValue } from "@effect/atom-react";

const tabRef = (tab: ChatTab) =>
  scopeThreadRef(tab.environmentId as EnvironmentId, tab.threadId as ThreadId);

function useShowThread() {
  const navigate = useNavigate();
  return (ref: ScopedThreadRef | null) => {
    if (ref === null) return void navigate({ to: "/" });
    const draftId = useComposerDraftStore.getState().getDraftIdByRef(ref);
    if (draftId) return void navigate({ to: "/draft/$draftId", params: { draftId } });
    void navigate({ to: "/$environmentId/$threadId", params: buildThreadRouteParams(ref) });
  };
}

/** Closes the thread's tab. Returns false when there is no tab to close. */
export function useCloseChatTab() {
  const show = useShowThread();
  return (ref: ScopedThreadRef, active: boolean) => {
    const { enabled, close } = useChatTabsStore.getState();
    if (!enabled) return false;
    const { removed, neighbor } = close(scopedThreadKey(ref));
    if (removed === null) return false;
    if (active) show(neighbor === null ? null : tabRef(neighbor));
    return true;
  };
}

function ChatTabItem({ tab, active }: { tab: ChatTab; active: boolean }) {
  const gt = useGT();
  const show = useShowThread();
  const closeTab = useCloseChatTab();
  const ref = tabRef(tab);
  const shell = useQuietThreadShell(ref);
  const localLastVisitedAt = useUiStateStore((state) => state.threadLastVisitedAtById[tab.key]);
  // An archived chat leaves the strip; its tab returns if it is unarchived.
  if (!active && shell?.archivedAt != null) return null;
  const title = shell?.title ?? tab.title;
  const status = shell
    ? resolveThreadStatusPill({
        thread: {
          ...shell,
          lastVisitedAt: resolveThreadLastVisitedAt(shell.lastVisitedAt, localLastVisitedAt),
        },
        goal: shell.goal?.status === "active",
      })
    : null;
  return (
    <div
      className={cn(
        "group flex min-w-24 max-w-52 shrink-0 items-center gap-1 rounded-md pr-1 text-xs",
        active ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/60",
      )}
      onAuxClick={(event) => {
        if (event.button === 1) closeTab(ref, active);
      }}
    >
      <button
        type="button"
        role="tab"
        aria-selected={active}
        className="flex h-7 min-w-0 flex-1 cursor-pointer items-center gap-1.5 pl-2"
        onClick={() => show(ref)}
      >
        {status ? <span className={cn("size-1.5 shrink-0 rounded-full", status.dotClass)} /> : null}
        <span className="truncate">{title}</span>
      </button>
      <button
        type="button"
        aria-label={gt`Close ${{ title }}`}
        className={cn(
          "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm hover:bg-background",
          !active && "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100",
        )}
        onClick={() => closeTab(ref, active)}
      >
        <XIcon className="size-3" />
      </button>
    </div>
  );
}

/** Open chats of the current project, above the conversation. */
export function ChatTabStrip(props: {
  environmentId: EnvironmentId;
  projectId: ProjectId;
  threadId: ThreadId;
  title: string;
}) {
  const { environmentId, projectId, threadId, title } = props;
  const enabled = useChatTabsStore((state) => state.enabled);
  const projectKey = scopedProjectKey(scopeProjectRef(environmentId, projectId));
  const activeKey = scopedThreadKey(scopeThreadRef(environmentId, threadId));
  const tabs = useChatTabsStore((state) => state.tabsByProject[projectKey]);
  const keybindings = useAtomValue(primaryServerKeybindingsAtom);
  const show = useShowThread();

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- records the chat the route shows in the persisted tab list
  useEffect(() => {
    if (!enabled) return;
    useChatTabsStore
      .getState()
      .open(projectKey, { key: activeKey, environmentId, threadId, title });
  }, [activeKey, enabled, environmentId, projectKey, threadId, title]);

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- subscribes to window keydown to reopen a closed chat tab
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // Closed right-panel views come first; ReopenClosedViewShortcut owns those.
      if (event.defaultPrevented || isCommandPaletteOpen()) return;
      if (useClosedViewStore.getState().entries.length > 0) return;
      if (resolveShortcutCommand(event, keybindings) !== "view.reopenClosed") return;
      const tab = useChatTabsStore.getState().takeClosed();
      if (tab === null) return;
      event.preventDefault();
      if (!event.repeat) show(tabRef(tab));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, keybindings, show]);

  if (!enabled || !tabs) return null;
  return (
    <div role="tablist" className="flex shrink-0 gap-1 overflow-x-auto border-b px-2 py-1">
      {tabs.map((tab) => (
        <ChatTabItem key={tab.key} tab={tab} active={tab.key === activeKey} />
      ))}
    </div>
  );
}
