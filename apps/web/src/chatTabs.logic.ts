export interface ChatTab {
  readonly key: string;
  readonly environmentId: string;
  readonly threadId: string;
  readonly title: string;
}

/** Appends the tab, or refreshes its title in place. Returns the same list when nothing changes. */
export function openTab(tabs: ReadonlyArray<ChatTab>, tab: ChatTab): ReadonlyArray<ChatTab> {
  const index = tabs.findIndex((entry) => entry.key === tab.key);
  if (index === -1) return [...tabs, tab];
  return tabs[index]!.title === tab.title ? tabs : tabs.with(index, tab);
}

/** `neighbor` is what to show next when the removed tab was active. */
export function removeTab(tabs: ReadonlyArray<ChatTab>, key: string) {
  const index = tabs.findIndex((entry) => entry.key === key);
  if (index === -1) return { tabs, removed: null, neighbor: null };
  const next = tabs.toSpliced(index, 1);
  return { tabs: next, removed: tabs[index]!, neighbor: next[index] ?? next[index - 1] ?? null };
}
