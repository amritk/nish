// nish/page/gfx's support check: gfxSupport, startGfx's no-adapter rejection
// and the advice a page shows for each reason and browser.
// tests/gfx/support-run.mjs runs the checks over a page-gfx.mjs in a process
// of its own; it runs once over the real page, where every check answers
// true, then once per PAGE_MUTANTS entry over a copy of the page files with
// that edit, in page-gfx.mjs unless the entry names another `source`, where
// the named check must answer false.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { pathToFileURL } from "node:url"
import { writePages } from "./audio.js"

/** How many checks support-run.mjs makes. */
const CHECKS = 16

/** Each guard the run reaches, the edit that drops it, and the check that must then fail. */
const PAGE_MUTANTS = [
  {
    guard: "the no-WebGPU test",
    was: 'if (typeof gpu?.requestAdapter !== "function") {',
    to: "if (false) {",
    fails: "support: a browser with no navigator.gpu is no-webgpu",
  },
  {
    guard: "the insecure page's own reason",
    was: 'reason: secure ? "no-webgpu" : "insecure" };',
    to: 'reason: "no-webgpu" };',
    fails: "support: an insecure page with no navigator.gpu is insecure, and told to use https or localhost",
  },
  {
    guard: "Chromium's own no-WebGPU advice",
    source: "page-gfx-advice.mjs",
    was: 'case "chromium":',
    to: 'case "chromium-gone":',
    fails: "advice: Chrome with no WebGPU is pointed at chrome://flags, not told to try Chrome",
  },
  {
    guard: "the adapter request's catch",
    was: ".then(() => gpu.requestAdapter())\n    .catch(() => null);",
    to: ".then(() => gpu.requestAdapter());",
    fails: "support: an adapter request that throws is no-adapter",
  },
  {
    guard: "the no-device answer",
    was: 'return device == null ? { adapter, device: null, reason: "no-device" } : { adapter, device, reason: "" };',
    to: 'return { adapter, device, reason: "" };',
    fails: "support: a device request answering null is no-device",
  },
  {
    guard: "the device request's catch",
    was: ".then(() => adapter.requestDevice())\n    .catch(() => null);",
    to: ".then(() => adapter.requestDevice());",
    fails: "support: a device request that rejects is no-device",
  },
  {
    guard: "gfxSupport's destroying the device it opened",
    was: "device.destroy?.();",
    to: "",
    fails: "support: a working GPU is ok, names its adapter and destroys the device it opened, once",
  },
  {
    guard: "startGfx's reason on its rejection",
    was: "e.reason = reason;",
    to: "",
    fails: "support: startGfx with no adapter rejects no-adapter, with gfxSupport's reason and advice",
  },
  {
    guard: "Firefox for Android's own family",
    was: '/Android/.test(ua) ? "firefox-android" : ',
    to: "",
    fails: "advice: Firefox for Android is pointed at another browser, not a setting",
  },
  {
    guard: "the Chromium family",
    was: "if (/Chrome\\/|Chromium\\//.test(ua)) {",
    to: "if (false) {",
    fails:
      "advice: Chrome, on Windows and on Android, is chromium and is pointed at chrome://gpu when no adapter answers",
  },
]

/** support-run.mjs's JSON line over the page `file`, or null with why. */
const runOver = (file) => {
  const script = path.join(import.meta.dirname, "..", "support-run.mjs")
  const ran = spawnSync(process.execPath, [script, pathToFileURL(file).href], {
    encoding: "utf8",
    timeout: 60000,
  })
  try {
    return { got: JSON.parse(ran.stdout.trim().split("\n").at(-1)), why: "" }
  } catch {
    return { got: null, why: `status ${ran.status}: ${ran.stdout}${ran.stderr}` }
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ check, buildDir }) => {
  const dir = path.join(buildDir, "gfx-support-page")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const real = runOver(path.join(import.meta.dirname, "..", "..", "..", "runtime", "page-gfx.mjs"))
  const names = Object.keys(real.got ?? {})
  for (const name of names) {
    check(`gfx ${name}`, real.got[name] === true, JSON.stringify(real.got))
  }
  check(
    `gfx support: the run over page-gfx.mjs answers all ${CHECKS} checks`,
    names.length === CHECKS,
    real.got === null ? real.why : JSON.stringify(real.got)
  )
  PAGE_MUTANTS.forEach((m, i) => {
    const page = writePages(dir, `page-${i}`, [[m.was, m.to]], m.source)
    const { got, why } = page.file === null ? { got: null, why: page.why } : runOver(page.file)
    // A kill is the named check answering false, not a missing answer.
    check(
      `gfx support: a page mutant that drops ${m.guard} fails "${m.fails}"`,
      got !== null && got[m.fails] === false,
      got === null ? why : JSON.stringify(got)
    )
  })
}
