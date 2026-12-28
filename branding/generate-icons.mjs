// Renders every FA Code icon from the fA mark: node branding/generate-icons.mjs
import * as NodeFS from "node:fs";
import * as NodeModule from "node:module";

import { encodePngIco, WINDOWS_ICON_SIZES } from "../scripts/lib/icon-export.ts";
import { LOGO_PATH } from "./logo.ts";

const sharp = NodeModule.createRequire(new URL("../scripts/package.json", import.meta.url))(
  "sharp",
);
const out = new URL("./icons/", import.meta.url);

const mark = (height, { cx = 512, cy = 512, fill = "#fff" } = {}) =>
  `<g transform="translate(${cx} ${cy}) scale(${height / 171.3}) translate(-126.2 -139.85)"><path fill="${fill}" d="${LOGO_PATH}"/></g>`;

// The signature gradient lights a horizon beneath the mark; the mark itself stays plain white.
const backdropAt = (top) => `
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop stop-color="#1b2745"/><stop offset=".55" stop-color="#0f172a"/><stop offset="1" stop-color="#0a0e24"/>
  </linearGradient>
  <linearGradient id="sig" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="964" y2="0">
    <stop stop-color="#06b6d4"/><stop offset=".5" stop-color="#e11d9b"/><stop offset="1" stop-color="#c026d3"/>
  </linearGradient>
  <filter id="wide" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="62"/></filter>
  <filter id="near" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
</defs>
<rect width="1024" height="1024" fill="url(#sky)"/>
<circle cx="512" cy="${top + 1000}" r="1020" fill="url(#sig)" filter="url(#wide)" opacity=".9"/>
<circle cx="512" cy="${top + 1000}" r="1006" fill="url(#sig)" filter="url(#near)"/>
<circle cx="512" cy="${top + 1000}" r="1000" fill="#0a0e24"/>
<circle cx="512" cy="${top + 1000}" r="1000" fill="none" stroke="url(#sig)" stroke-width="10"/>`;
const backdrop = backdropAt(850);

const svg = (body, size = 1024) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">${body}</svg>`,
  );
const rounded = (radius, body) =>
  `<defs><clipPath id="r"><rect width="1024" height="1024" rx="${radius}"/></clipPath></defs><g clip-path="url(#r)">${body}</g>`;
const artwork = backdrop + mark(600, { cy: 470 });
// At favicon sizes the horizon turns to mud, so the mark fills the tile over a gradient edge.
const smallArtwork = `${backdrop.replace(/<circle[^>]+>/g, "")}<rect y="944" width="1024" height="80" fill="url(#sig)"/>${mark(800, { cy: 472 })}`;

const png = (body, size) =>
  sharp(svg(body), { density: 72 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
const tile = (size) => png(size <= 48 ? rounded(180, smallArtwork) : rounded(228, artwork), size);
const ico = async (sizes) =>
  encodePngIco(
    await Promise.all(sizes.map(async (size) => ({ size, contents: await tile(size) }))),
  );
const save = (name, contents) => NodeFS.writeFileSync(new URL(name, out), contents);

NodeFS.mkdirSync(new URL("app-icon.icon/Assets/", out), { recursive: true });

save("ios-1024.png", await png(artwork, 1024));
save("universal-1024.png", await tile(1024));
save(
  "macos-1024.png",
  await sharp(await png(rounded(185 * (1024 / 824), artwork), 824))
    .extend({ top: 100, bottom: 100, left: 100, right: 100, background: "#0000" })
    .png({ compressionLevel: 9 })
    .toBuffer(),
);
save("windows.ico", await ico(WINDOWS_ICON_SIZES));
save("favicon.ico", await ico([16, 32, 48]));
save("favicon-16x16.png", await tile(16));
save("favicon-32x32.png", await tile(32));
save("apple-touch-icon.png", await png(artwork, 180));
save("icon-192x192.png", await tile(192));
save("icon-512x512.png", await tile(512));

// Android crops adaptive icons to the middle two thirds.
const androidMark = await png(mark(430, { cy: 468 }), 432);
save("android-foreground.png", androidMark);
save("android-mark.png", androidMark);
save("android-background.png", await png(backdropAt(730), 432));
save("android-notification.png", await png(mark(940), 96));
save("mark.svg", svg(mark(940, { fill: "#000" })));

save("app-icon.icon/Assets/background.svg", svg(backdrop));
save("app-icon.icon/Assets/mark.svg", svg(mark(600, { cy: 470 })));
save(
  "app-icon.icon/icon.json",
  `${JSON.stringify(
    {
      fill: { solid: "srgb:0.05882,0.09020,0.16471,1.00000" },
      groups: [
        {
          layers: [{ "image-name": "mark.svg", name: "Mark" }],
          shadow: { kind: "neutral", opacity: 0.5 },
        },
        { layers: [{ "image-name": "background.svg", name: "Background" }] },
      ],
      "supported-platforms": { circles: ["watchOS"], squares: "shared" },
    },
    null,
    2,
  )}\n`,
);
