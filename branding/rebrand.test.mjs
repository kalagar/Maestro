// node --test branding
import * as NodeAssert from "node:assert/strict";
import * as NodeFS from "node:fs";
import * as NodeTest from "node:test";

import { rebrand, rebrandSource } from "./rebrand.ts";

NodeTest.test("swaps the product name but keeps upstream's legacy profile folders", () => {
  NodeAssert.equal(rebrand("T3 Code (Nightly), T3-Code-App"), "FA Code (Nightly), FA-Code-App");
  NodeAssert.equal(
    rebrandSource('"T3 Code (Alpha)"', "/src/app/DesktopUserData.ts"),
    '"T3 Code (Alpha)"',
  );
  NodeAssert.equal(
    rebrandSource('app: "T3", name: "T3 Connect"', "/src/a.ts"),
    'app: "FA", name: "T3 Connect"',
  );
});

NodeTest.test("GT still hashes the upstream source text", () => {
  const dir = new URL("../node_modules/.pnpm/", import.meta.url);
  const files = NodeFS.globSync(
    "generaltranslation@*/node_modules/generaltranslation/dist/**/*.{mjs,cjs}",
    { cwd: dir },
  );
  const hashers = files.filter((file) => {
    const code = NodeFS.readFileSync(new URL(file, dir), "utf8");
    if (!/function hashString\(/.test(code)) return false;
    NodeAssert.notEqual(rebrandSource(code, `/node_modules/${file}`), code, file);
    return true;
  });
  NodeAssert.ok(hashers.length > 0);
});
