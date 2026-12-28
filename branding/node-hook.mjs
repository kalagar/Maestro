import * as NodeModule from "node:module";
import * as NodeURL from "node:url";

import { rebrandSource } from "./rebrand.ts";

/** The dev server runs from source, with no bundler to rebrand it. */
NodeModule.registerHooks({
  load(url, context, nextLoad) {
    const result = nextLoad(url, context);
    if (!url.startsWith("file:") || url.includes("/node_modules/") || !result.source) return result;
    const code = Buffer.from(result.source).toString("utf8");
    return { ...result, source: rebrandSource(code, NodeURL.fileURLToPath(url)) };
  },
});
