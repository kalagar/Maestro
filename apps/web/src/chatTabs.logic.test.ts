import { describe, expect, it } from "vite-plus/test";

import { openTab, removeTab } from "./chatTabs.logic";

const tab = (key: string) => ({ key, environmentId: "e", threadId: key, title: key });

describe("chat tabs", () => {
  it("never duplicates a tab and picks the neighbor on close", () => {
    const tabs = [tab("a"), tab("b"), tab("c")];
    expect(openTab(tabs, tab("b"))).toBe(tabs);
    expect(removeTab(tabs, "b").neighbor?.key).toBe("c");
    expect(removeTab(tabs, "c").neighbor?.key).toBe("b");
    expect(removeTab([tab("a")], "a").neighbor).toBeNull();
  });
});
