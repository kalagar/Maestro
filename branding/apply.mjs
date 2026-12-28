// Rebrands the files no bundler touches: native code, app manifests and icons.
//   node branding/apply.mjs          rewrite them (safe to repeat)
//   node branding/apply.mjs --check  fail if a rebase brought upstream's branding back
import * as NodeChildProcess from "node:child_process";
import * as NodeFS from "node:fs";
import * as NodeURL from "node:url";

import { rebrand } from "./rebrand.ts";

const root = NodeURL.fileURLToPath(new URL("..", import.meta.url));
process.chdir(root);
const check = process.argv.includes("--check");
const stale = [];

const ls = (...globs) =>
  NodeChildProcess.execFileSync("git", ["ls-files", "-z", "--", ...globs], { encoding: "utf8" })
    .split("\0")
    .filter(
      (file) => file && NodeFS.existsSync(file) && !/\.md$|\.test\.|[\\/]vendor[\\/]/.test(file),
    );

const write = (file, next) => {
  const contents = Buffer.from(next);
  if (NodeFS.existsSync(file) && NodeFS.readFileSync(file).equals(contents)) return;
  stale.push(file);
  if (!check) NodeFS.writeFileSync(file, contents);
};

const swap = (text, pairs) => pairs.reduce((next, [from, to]) => next.replaceAll(from, to), text);
const rewrite = (globs, pairs = []) => {
  for (const file of ls(...globs))
    write(file, swap(rebrand(NodeFS.readFileSync(file, "utf8")), pairs));
};

// Names and wordmarks
rewrite([
  "apps/desktop/package.json",
  "apps/desktop/scripts/*.mjs",
  "apps/desktop/scripts/dev-app-cleanup.ts",
  "apps/desktop/gnome-extension/captureFeedback.js",
  "apps/desktop/gnome-extension/metadata.json",
  "apps/desktop/resources/installer.nsh",
  "apps/desktop/resources/linux/*.xml",
  "native/browser-secret/main.c",
  "scripts/build-desktop-artifact.ts",
  "apps/mobile/src/features/wrapped/wrappedWebBundle.generated.json",
  "apps/mobile/assets/widget/T3Mark.svg",
  "apps/mobile/modules/*.swift",
  "apps/mobile-nitro/Modules/*.kt",
  "apps/mobile-nitro/Modules/*.swift",
  "apps/mobile-nitro/android/*.kt",
  "apps/mobile-nitro/android/*.xml",
  "apps/mobile-nitro/ios/*.swift",
  "apps/mobile-nitro/ios/*.plist",
  "apps/mobile-nitro/ios/ReactNitro/Assets.xcassets/T3Wordmark.imageset/wordmark.svg",
  "apps/mobile-nitro/ios/ReactNitroWidgets/Assets.xcassets/T3Mark.imageset/T3Mark.svg",
]);
rewrite(
  ["apps/mobile-nitro/ios/ReactNitro.xcodeproj/project.pbxproj"],
  [
    ['APP_DISPLAY_NAME = "T3Nitro', 'APP_DISPLAY_NAME = "FA Code'],
    ["APP_DISPLAY_NAME = T3Nitro;", 'APP_DISPLAY_NAME = "FA Code";'],
  ],
);
rewrite(
  ["*/agent_activity_mark.xml"],
  [
    ['viewportWidth="120"', 'viewportWidth="64"'],
    ['viewportHeight="120"', 'viewportHeight="64"'],
    ['translateX="-2.5"', 'translateX="-30.73"'],
    ['translateY="-6"', 'translateY="-33.48"'],
  ],
);
// Upstream's wordmark is wide and 15pt tall; the fA mark is narrow and needs at least 24.
rewrite(["*/T3Wordmark.imageset/wordmark.svg"], [['width="94.3941"', 'width="42.496"']]);
rewrite(
  ["*/drawable/ic_t3_wordmark.xml"],
  [
    ['android:width="25dp"', 'android:width="18dp"'],
    ['android:height="15dp"', 'android:height="24dp"'],
    ['viewportWidth="94.3941"', 'viewportWidth="42.496"'],
    ['translateX="-15.5309"', 'translateX="-41.48"'],
  ],
);
rewrite(
  ["apps/mobile-nitro/Modules/T3UIKit/ios/HybridNavigationBarItems.swift"],
  [
    [
      "mark.heightAnchor.constraint(equalToConstant: 15)",
      "mark.heightAnchor.constraint(equalToConstant: 24)",
    ],
    ["15 * 94.3941 / 56.96", "24 * 42.496 / 56.96"],
  ],
);
rewrite(
  ["*/t3uikit/HybridNavigationBarItems.kt"],
  [["dp(context, 25f), dp(context, 15f)", "dp(context, 18f), dp(context, 24f)"]],
);
for (const file of ls("apps/mobile/src/components/T3Wordmark.tsx"))
  write(file, swap(NodeFS.readFileSync(file, "utf8"), [["94.3941 / 56.96", "42.496 / 56.96"]]));

// Colors painted before the theme loads
rewrite(
  ["apps/web/index.html", "apps/web/public/manifest.webmanifest"],
  [
    ["#000000", "#0f172a"],
    ["#161616", "#0f172a"],
    ["#ffffff", "#fafbfc"],
    ["#262626", "#0f172a"],
    ["#f5f5f5", "#f1f5f9"],
    ["#4f46e5", "#e11d9b"],
    ["#818cf8", "#e11d9b"],
    [
      '          -apple-system, BlinkMacSystemFont, "Inter',
      '          "Exo 2 Variable", -apple-system, BlinkMacSystemFont, "Inter',
    ],
  ],
);
for (const file of ls(
  "apps/desktop/src/window/DesktopWindow.ts",
  "apps/desktop/src/app/DesktopStartupRecovery.ts",
))
  write(
    file,
    swap(NodeFS.readFileSync(file, "utf8"), [['"#000000" : "#ffffff"', '"#0f172a" : "#fafbfc"']]),
  );
rewrite(
  ["apps/desktop/resources/dmg/*.svg"],
  [
    ['stop-color="#B7B7B7"', 'stop-color="#06b6d4"'],
    ['stop-color="#A5A5A5"', 'stop-color="#e11d9b"'],
    ['stop-color="#D1D1D1"', 'stop-color="#c026d3"'],
    ['stop-color="#C8C8C8"', 'stop-color="#a5e3ee"'],
    ['stop-color="#DBDBDB"', 'stop-color="#f3a5d7"'],
    ['stop-color="#B5B5B5"', 'stop-color="#e6a8ed"'],
    ["#E9E9EB", "#fafbfc"],
    ["#303034", "#0f172a"],
    ["#505057", "#475569"],
    ["#626269", "#475569"],
  ],
);
rewrite(
  ["apps/mobile-nitro/android/app/src/main/res/values*/*.xml"],
  [
    ["#1B4ED8", "#C026D3"],
    ["#346BF1", "#C026D3"],
    ["#0B0B0B", "#0F172A"],
  ],
);
rewrite(
  ["apps/mobile-nitro/Modules/T3UIKit/ios/HybridT3UIKit.swift", "apps/mobile/clerk-theme.json"],
  [
    ["#1b4ed8", "#c026d3"],
    ["#346bf1", "#c026d3"],
  ],
);

// Exo 2 replaces DM Sans as the bundled mobile font. The stored preference id stays "dm-sans".
rewrite(
  [
    "apps/mobile/app.config.ts",
    "apps/mobile/global.css",
    "apps/mobile/modules/t3-composer-editor/*.kt",
    "apps/mobile/modules/t3-composer-editor/*.swift",
    "apps/mobile/modules/*.kt",
    "apps/mobile/plugins/*.cjs",
    "apps/mobile/src/lib/fontFamilies.ts",
    "apps/mobile-nitro/src/ui/fonts.ts",
    "apps/mobile-nitro/src/state/preferences.logic.ts",
    "apps/mobile-nitro/src/features/settings/licenses.ts",
  ],
  [
    ["DMSans", "Exo2"],
    ["@expo-google-fonts/dm-sans", "@expo-google-fonts/exo-2"],
    ["dm_sans_500medium", "exo2_500medium"],
    ["xml_dm_sans_regular", "xml_exo2_regular"],
    [
      "Copyright 2014-2023 The DM Sans Project Authors (Colophon Foundry).",
      "Copyright 2013 The Exo 2 Project Authors (https://github.com/googlefonts/Exo-2.0)",
    ],
    ["https://github.com/googlefonts/dm-fonts", "https://github.com/googlefonts/Exo-2.0"],
    ["DM Sans", "Exo 2"],
    ['Platform.OS === "ios" ? "system" : "dm-sans"', '"dm-sans"'],
    ["  platformOs: string,", "  _platformOs: string,"],
    ['preference ?? (platformOs === "android" ? "dm-sans" : "system")', 'preference ?? "dm-sans"'],
    ['androidAdaptiveBackgroundColor: "#347FF8"', 'androidAdaptiveBackgroundColor: "#0F172A"'],
    ['androidAdaptiveBackgroundColor: "#111533"', 'androidAdaptiveBackgroundColor: "#0F172A"'],
    ['androidAdaptiveBackgroundColor: "#000000"', 'androidAdaptiveBackgroundColor: "#0F172A"'],
    [
      "androidAdaptiveBackgroundImage: undefined",
      'androidAdaptiveBackgroundImage: "./assets/android-icon-background-dev.png"',
    ],
    ['androidNotificationColor: "#00639B"', 'androidNotificationColor: "#E11D9B"'],
    ['androidNotificationColor: "#7565C7"', 'androidNotificationColor: "#E11D9B"'],
    ['backgroundColor: "#ffffff"', 'backgroundColor: "#fafbfc"'],
    ['backgroundColor: "#0a0a0a"', 'backgroundColor: "#0f172a"'],
    ['backgroundColor: "#000000"', 'backgroundColor: "#0f172a"'],
  ],
);

const icon = (name) => NodeFS.readFileSync(new URL(`./icons/${name}`, import.meta.url));
for (const [pattern, name] of [
  [/^assets\/.*-ios-1024\.png$/, "ios-1024.png"],
  [/^assets\/.*-macos-1024\.png$/, "macos-1024.png"],
  [/^assets\/.*-universal-1024\.png$/, "universal-1024.png"],
  [/^assets\/.*-windows\.ico$/, "windows.ico"],
  [/^(?:assets\/.*-web-|apps\/web\/public\/)favicon\.ico$/, "favicon.ico"],
  [/^(?:assets\/.*-web-|apps\/web\/public\/)favicon-16x16\.png$/, "favicon-16x16.png"],
  [/^(?:assets\/.*-web-|apps\/web\/public\/)favicon-32x32\.png$/, "favicon-32x32.png"],
  [
    /^(?:assets\/.*-web-apple-touch-180|apps\/web\/public\/apple-touch-icon)\.png$/,
    "apple-touch-icon.png",
  ],
  [/^(?:assets\/.*-web-|apps\/web\/public\/)icon-192x192\.png$/, "icon-192x192.png"],
  [/^(?:assets\/.*-web-|apps\/web\/public\/)icon-512x512\.png$/, "icon-512x512.png"],
  [/^assets\/prod\/logo\.svg$/, "mark.svg"],
  [/^apps\/mobile\/assets\/android-icon-background-.*\.png$/, "android-background.png"],
  [/^apps\/mobile\/assets\/android-icon-(?:foreground|mark)\.png$/, "android-foreground.png"],
  [/^apps\/mobile\/assets\/android-notification-icon\.png$/, "android-notification.png"],
  [/\/drawable-nodpi\/ic_launcher_foreground\.png$/, "android-foreground.png"],
  [/^apps\/mobile\/assets\/splash\/welcome-dark\.png$/, "welcome/splash-dark.png"],
  [/^apps\/mobile\/assets\/splash\/welcome-light\.png$/, "welcome/splash-light.png"],
])
  for (const file of ls(
    "assets",
    "apps/web/public",
    "apps/mobile/assets",
    "apps/mobile-nitro/android",
  ))
    if (pattern.test(file)) write(file, icon(name));
for (const file of ls("apps/mobile/assets/welcome-motion/*"))
  write(file, icon(file.replace("apps/mobile/assets/welcome-motion/", "welcome/")));
for (const project of ls("*.icon/icon.json")) {
  if (project.startsWith("branding/")) continue;
  for (const name of ["icon.json", "Assets/mark.svg", "Assets/background.svg"])
    write(project.replace("icon.json", name), icon(`app-icon.icon/${name}`));
}

// One-line hooks that upstream edits could drop
for (const [file, hook] of [
  ["apps/web/vite.config.ts", "rebrandVitePlugin()"],
  ["apps/server/vite.config.ts", "rebrandPlugin()"],
  ["apps/server/vite.config.ts", "rebrand(JSON.stringify(readServerAssets()))"],
  ["apps/server/scripts/dev.ts", "branding/node-hook.mjs"],
  ["apps/desktop/vite.config.ts", "pack: rebranded("],
  ["apps/mobile/babel.config.js", "branding/babel.cjs"],
  ["apps/mobile/src/i18n/initializeI18n.ts", "rebrandCatalog("],
  ["apps/mobile-nitro/app.json", "branding/rebrand.ts"],
  ["apps/web/src/index.css", "./foobar.css"],
  ["packages/shared/src/themePalettes.ts", "...FOOBAR_LIGHT"],
  ["packages/shared/src/themePalettes.ts", "...FOOBAR_DARK"],
])
  if (!NodeFS.readFileSync(file, "utf8").includes(hook)) {
    console.error(`${file} lost its "${hook}" hook. Restore it; see branding/README.md.`);
    process.exitCode = 1;
  }

if (check && stale.length > 0) {
  console.error(
    `Upstream branding is back in:\n  ${stale.join("\n  ")}\nRun: node branding/apply.mjs`,
  );
  process.exitCode = 1;
} else console.log(check ? "Branding intact." : `Rebranded ${stale.length} files.`);
