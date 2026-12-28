#!/usr/bin/env node
/**
 * Visual diff: screenshots the approved prototype and the running app the same way, then compares them pixel by pixel.
 *
 *   npm run dev                                    # in another terminal
 *   node scripts/visual-diff.mjs                   # compare everything
 *   node scripts/visual-diff.mjs --only career     # one section, with its states
 *   node scripts/visual-diff.mjs --capture-only    # only screenshot the prototype, to look at it
 *
 * Options:
 *   --app <url>          running app (default http://localhost:3000)
 *   --proto <path|url>   prototype (default docs/redesign/prototype.html)
 *   --out <dir>          output folder (default docs/redesign/visual-diff)
 *   --only <name>        a target or state name, e.g. hero, career, career-mobile
 *   --max-diff <ratio>   allowed share of different pixels per shot (default 0.005 = 0.5%)
 *
 * Both pages run with reduced motion on (no boot screen, glitch, scramble or animation), the 3D city and the
 * city controls hidden, and the header and [data-spec-sticky] elements made static, so every shot is deterministic.
 * The app must mark the same areas with the same data-spec attributes as the prototype (see PLAN.md).
 *
 * Needs: npm i -D playwright pixelmatch pngjs && npx playwright install chromium
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  ({ chromium } = await import("playwright-core"));
}

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, cur, i, all) => {
    if (cur.startsWith("--")) acc.push([cur.slice(2), all[i + 1] && !all[i + 1].startsWith("--") ? all[i + 1] : true]);
    return acc;
  }, [])
);
const APP = args.app || "http://localhost:3000";
const protoArg = args.proto || "docs/redesign/prototype.html";
const PROTO = /^https?:/.test(protoArg) ? protoArg : pathToFileURL(path.resolve(protoArg)).href;
const OUT = path.resolve(args.out || "docs/redesign/visual-diff");
const MAX = Number(args["max-diff"] || 0.005);
const CAPTURE_ONLY = Boolean(args["capture-only"]);

const viewports = [
  { name: "desktop", width: 1366, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

const btn = (root, name) => root.getByRole("button", { name, exact: true }).click();
const shots = [
  { name: "header", target: "header" },
  { name: "hero", target: "hero" },
  { name: "work", target: "work" },
  { name: "work-backend", target: "work", act: (r) => btn(r, "Backend") },
  { name: "career", target: "career" },
  { name: "career-mobile", target: "career", act: (r) => btn(r, "Mobile") },
  { name: "stack", target: "stack" },
  { name: "stack-redux-saga", target: "stack", act: (r) => btn(r, "Redux-Saga") },
  { name: "terminal", target: "terminal" },
  {
    name: "terminal-help",
    target: "terminal",
    act: async (r) => {
      const box = r.getByRole("textbox", { name: "Terminal command" });
      await box.fill("help");
      await box.press("Enter");
    },
  },
  { name: "contact", target: "contact" },
  { name: "contact-errors", target: "contact", act: (r) => btn(r, "Send message") },
].filter((s) => !args.only || s.name === args.only || s.target === args.only);

const FREEZE = `
  [data-spec="city"], [data-spec="hud"], [data-spec="boot"] { display: none !important; }
  [data-spec="header"], [data-spec-sticky] { position: static !important; }
  *, *::before, *::after { caret-color: transparent !important; animation: none !important; transition: none !important; }
`;

async function capture(browser, url, vp, shot, file) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
    colorScheme: "dark",
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: FREEZE });
  await page.evaluate(() => document.fonts.ready);
  const root = page.locator(`[data-spec="${shot.target}"]`).first();
  if (!(await root.count())) {
    await ctx.close();
    return { missing: true, errors };
  }
  if (shot.act) await shot.act(root);
  await page.waitForTimeout(400);
  await root.screenshot({ path: file, animations: "disabled" });
  await ctx.close();
  return { missing: false, errors };
}

function pad(png, w, h) {
  if (png.width === w && png.height === h) return png;
  const out = new PNG({ width: w, height: h });
  out.data.fill(0);
  PNG.bitblt(png, out, 0, 0, Math.min(png.width, w), Math.min(png.height, h), 0, 0);
  return out;
}

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const rows = [];
let failed = 0;

for (const vp of viewports) {
  for (const shot of shots) {
    const base = `${vp.name}-${shot.name}`;
    const protoFile = path.join(OUT, `${base}.proto.png`);
    const p = await capture(browser, PROTO, vp, shot, protoFile);
    if (p.missing) throw new Error(`Prototype has no [data-spec="${shot.target}"]`);
    if (CAPTURE_ONLY) {
      rows.push(`| ${base} | captured | | |`);
      continue;
    }
    const appFile = path.join(OUT, `${base}.app.png`);
    const a = await capture(browser, APP, vp, shot, appFile);
    if (a.missing) {
      failed++;
      rows.push(`| ${base} | FAIL | app has no [data-spec="${shot.target}"] | |`);
      continue;
    }
    const pi = PNG.sync.read(fs.readFileSync(protoFile));
    const ai = PNG.sync.read(fs.readFileSync(appFile));
    const w = Math.max(pi.width, ai.width), h = Math.max(pi.height, ai.height);
    const diff = new PNG({ width: w, height: h });
    const n = pixelmatch(pad(pi, w, h).data, pad(ai, w, h).data, diff.data, w, h, { threshold: 0.1 });
    fs.writeFileSync(path.join(OUT, `${base}.diff.png`), PNG.sync.write(diff));
    const ratio = n / (w * h);
    const sizeNote = pi.width !== ai.width || pi.height !== ai.height
      ? `size ${ai.width}×${ai.height}, expected ${pi.width}×${pi.height}` : "";
    const ok = ratio <= MAX && !sizeNote;
    if (!ok) failed++;
    const errs = a.errors.length ? `app errors: ${a.errors.join("; ")}` : "";
    rows.push(`| ${base} | ${ok ? "pass" : "FAIL"} | ${(ratio * 100).toFixed(2)}% different ${sizeNote} | ${errs} |`);
  }
}
await browser.close();

const report = [
  `# Visual diff report`,
  ``,
  `Prototype: ${PROTO}  `,
  `App: ${CAPTURE_ONLY ? "(not compared)" : APP}  `,
  `Allowed difference per shot: ${(MAX * 100).toFixed(2)}%`,
  ``,
  `| Shot | Result | Difference | Notes |`,
  `|---|---|---|---|`,
  ...rows,
  ``,
  `Files: <shot>.proto.png (expected), <shot>.app.png (actual), <shot>.diff.png (red = different pixels).`,
].join("\n");
fs.writeFileSync(path.join(OUT, "report.md"), report);
console.log(report);
process.exit(failed ? 1 : 0);
