import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { type ChatTab, openTab, removeTab } from "./chatTabs.logic";
import { resolveStorage } from "./lib/storage";

interface ClosedChatTab {
  readonly projectKey: string;
  readonly tab: ChatTab;
}

interface ChatTabsState {
  enabled: boolean;
  tabsByProject: Record<string, ReadonlyArray<ChatTab>>;
  closed: ReadonlyArray<ClosedChatTab>;
  setEnabled: (enabled: boolean) => void;
  open: (projectKey: string, tab: ChatTab) => void;
  close: (key: string) => { removed: ChatTab | null; neighbor: ChatTab | null };
  takeClosed: () => ChatTab | null;
}

export const useChatTabsStore = create<ChatTabsState>()(
  persist(
    (set, get) => ({
      enabled: true,
      tabsByProject: {},
      closed: [],
      setEnabled: (enabled) => set({ enabled }),
      open: (projectKey, tab) => {
        const current = get().tabsByProject[projectKey] ?? [];
        const next = openTab(current, tab);
        if (next !== current) {
          set({ tabsByProject: { ...get().tabsByProject, [projectKey]: next } });
        }
      },
      close: (key) => {
        for (const [projectKey, current] of Object.entries(get().tabsByProject)) {
          const { tabs, removed, neighbor } = removeTab(current, key);
          if (removed === null) continue;
          set({
            tabsByProject: { ...get().tabsByProject, [projectKey]: tabs },
            closed: [{ projectKey, tab: removed }, ...get().closed].slice(0, 10),
          });
          return { removed, neighbor };
        }
        return { removed: null, neighbor: null };
      },
      takeClosed: () => {
        const [last, ...closed] = get().closed;
        if (!last) return null;
        set({ closed });
        get().open(last.projectKey, last.tab);
        return last.tab;
      },
    }),
    {
      name: "t3code:chat-tabs:v1",
      storage: createJSONStorage(() =>
        resolveStorage(typeof window === "undefined" ? null : window.localStorage),
      ),
    },
  ),
);
