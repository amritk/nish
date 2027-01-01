// nish/page/gfx's support check: gfxSupport, startGfx's no-adapter rejection
// and the advice a page shows for each reason and browser; and its start: the
// adapter asked for beside the module, the pipelines beside one another, and a
// device that arrives after a failed load; and the screen nish/page/gfx-help
// words for each reason and browser.
// tests/gfx/support-run.mjs, start-asked.mjs and help-run.mjs each run their
// checks over a page-gfx.mjs in a process of its own: once over the real page,
// where every check answers true, then once per entry of their mutants over a
// copy of the page files with that edit, in page-gfx.mjs unless the entry
// names another `source`, where the named check must answer false.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { pathToFileURL } from "node:url"
import { writePages } from "./audio.js"

/** Each guard support-run.mjs reaches, the edit that drops it, and the check that must then fail. */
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
    was: ".then(() => gpu.requestAdapter({ powerPreference }))\n    .catch(() => null);",
    to: ".then(() => gpu.requestAdapter({ powerPreference }));",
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
    source: "page-gfx-advice.mjs",
    was: '/Android/.test(ua) ? "firefox-android" : ',
    to: "",
    fails: "advice: Firefox for Android is pointed at another browser, not a setting",
  },
  {
    guard: "the Chromium family",
    source: "page-gfx-advice.mjs",
    was: "if (/Chrome\\/|Chromium\\//.test(ua)) {",
    to: "if (false) {",
    fails:
      "advice: Chrome, on Windows and on Android, is chromium and is pointed at chrome://gpu when no adapter answers",
  },
]

/** The same of start-asked.mjs. */
const START_MUTANTS = [
  {
    guard: "asking for the adapter before the module",
    was: "  const asked = requestGpu(gpu, globalThis.isSecureContext !== false, options.powerPreference);",
    to: "  const asked = { then: (ok, no) => requestGpu(gpu, globalThis.isSecureContext !== false, options.powerPreference).then(ok, no) };",
    fails: "start: the adapter is asked for before the module has arrived, and for the fast GPU",
  },
  {
    guard: "asking for the fast GPU",
    was: 'powerPreference = "high-performance") =>',
    to: "powerPreference) =>",
    fails: "start: the adapter is asked for before the module has arrived, and for the fast GPU",
  },
  {
    guard: "the page's own powerPreference",
    was: "globalThis.isSecureContext !== false, options.powerPreference);",
    to: "globalThis.isSecureContext !== false);",
    fails: "start: a page's own powerPreference is the one startGfx asks with",
  },
  {
    guard: "gfxSupport's powerPreference",
    was: "    options.secure ?? globalThis.isSecureContext !== false,\n    options.powerPreference,\n",
    to: "    options.secure ?? globalThis.isSecureContext !== false,\n",
    fails: "start: gfxSupport asks as startGfx does, with a page's own powerPreference or for the fast GPU",
  },
  {
    guard: "destroying a device that arrives after a failed load",
    was: "    asked.then(({ device }) => device?.destroy());\n",
    to: "",
    fails:
      "start: a failed load rejects before the adapter answers, and destroys the device that arrives later, once",
  },
  {
    guard: "rejecting a failed load before the device arrives",
    was: "    asked.then(({ device }) => device?.destroy());\n",
    to: "    (await asked).device?.destroy();\n",
    fails:
      "start: a failed load rejects before the adapter answers, and destroys the device that arrives later, once",
  },
  {
    guard: "starting every shader before any answers",
    was: "  return Promise.all(Array.from({ length: n }, (_, id) => build(id)));\n};\n\n/**\n * gfxPassShaderBuilt's",
    to: "  const built = [];\n  for (let id = 0; id < n; id++) built.push(await build(id));\n  return built;\n};\n\n/**\n * gfxPassShaderBuilt's",
    fails:
      "start: every shader's and compute's pipeline is asked for before any answers, and each keeps its id",
  },
  {
    guard: "starting the computes beside the shaders",
    was: "      buildPassStorages(device, storage, usage).then((buffers) => {",
    to: "      buildPassStorages(device, storage, usage).then(async (buffers) => {\n        await new Promise((r) => setTimeout(r, 500));",
    fails:
      "start: every shader's and compute's pipeline is asked for before any answers, and each keeps its id",
  },
  {
    guard: "an error scope closed before another shader's opens",
    was: '    device.popErrorScope(),\n    compiled?.error ?? "",',
    to: '    Promise.resolve().then(() => device.popErrorScope()),\n    compiled?.error ?? "",',
    fails:
      "start: of shaders built side by side, only the one the device refuses is dead, with its own error",
  },
  {
    guard: "the compiler's error before a pipeline's",
    was: "why: why || error || refused ||",
    to: "why: why || refused || error ||",
    fails: "start: a pipeline that rejects gives its reason, and the compiler's comes before it",
  },
  {
    guard: "a pipeline's own reason",
    was: "why: why || error || refused ||",
    to: 'why: why || error || (refused && "the shader did not build") ||',
    fails: "start: a pipeline that rejects gives its reason, and the compiler's comes before it",
  },
]

/** Each run: its script, what its checks' names begin with, how many it makes, and its mutants. */
const HELP_MUTANTS = [
  {
    guard: "the Windows 7 and 8 test",
    was: '/Windows NT [1-6]\\./.test(ua) ? "other" : "windows"',
    to: '"windows"',
    fails:
      "screen: Firefox for Android, Chrome on Windows 7 and an unknown browser are unsupported, with no steps",
  },
  {
    guard: "Firefox for Android's own answer",
    was: ' || family === "firefox-android"',
    to: "",
    fails:
      "screen: Firefox for Android, Chrome on Windows 7 and an unknown browser are unsupported, with no steps",
  },
  {
    guard: "the iPad test",
    was: " || (/Macintosh/.test(ua) && touchPoints > 1)",
    to: "",
    fails: "screen: a Mac's user agent with a touch screen is an iPad, and without one a Mac",
  },
  {
    guard: "every iOS browser being WebKit",
    was: 'system === "ios" ? "apple" : gfxBrowserOf(ua)',
    to: "gfxBrowserOf(ua)",
    fails: "screen: an iPhone is told version 26 and Lockdown Mode, in Safari, in Chrome and in an app",
  },
  {
    guard: "Safari's own version",
    was: 'versionOf(ua, "Version") < 26',
    to: "true",
    fails: "screen: Safari 26 on an iPhone is not told to update",
  },
  {
    guard: "Android's later first version",
    was: "(phone ? 121 : 113)",
    to: "113",
    fails: "screen: a Chrome from before WebGPU is told to update first, by its system's version",
  },
  {
    guard: "Edge's own addresses",
    was: "if (/Edg(A)?\\//.test(ua)) {",
    to: "if (false) {",
    fails: "screen: Edge and Opera are named, with addresses of their own",
  },
  {
    guard: "the desktop-site Samsung Internet test",
    was: 'system === "linux" && scheme !== ""',
    to: 'system === "linux"',
    fails: "screen: Samsung Internet on a desktop site is given no address without a scheme",
  },
  {
    guard: "Firefox's steps for a GPU that did not answer",
    was: 'if (reason === "no-webgpu") {',
    to: "if (true) {",
    fails: "screen: with WebGPU but no adapter, the steps are the graphics card's",
  },
  {
    guard: "the insecure page's own screen",
    was: 'if (reason === "insecure") {',
    to: "if (false) {",
    fails: "screen: an insecure page is told https, not a browser setting",
  },
  {
    guard: "the viewer's own browsers first",
    was: "Number(b.here) - Number(a.here)",
    to: "0",
    fails:
      "screen: the browsers for the viewer's own system come first and are marked, and Windows 7 has none",
  },
].map((mutant) => ({ ...mutant, source: "page-gfx-help.mjs" }))

/** Each script, how many checks it answers, and its mutants. */
const RUNS = [
  { script: "support-run.mjs", area: "support", checks: 16, mutants: PAGE_MUTANTS },
  { script: "start-asked.mjs", area: "start", checks: 8, mutants: START_MUTANTS },
  { script: "help-run.mjs", area: "help", checks: 13, mutants: HELP_MUTANTS },
]

/** `script`'s JSON line over the page `file`, or null with why. */
const runOver = (script, file) => {
  const ran = spawnSync(
    process.execPath,
    [path.join(import.meta.dirname, "..", script), pathToFileURL(file).href],
    {
      encoding: "utf8",
      timeout: 60000,
    }
  )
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
  const pageGfx = path.join(import.meta.dirname, "..", "..", "..", "runtime", "page-gfx.mjs")
  for (const { script, area, checks, mutants } of RUNS) {
    const real = runOver(script, pageGfx)
    const names = Object.keys(real.got ?? {})
    for (const name of names) {
      check(`gfx ${name}`, real.got[name] === true, JSON.stringify(real.got))
    }
    check(
      `gfx ${area}: the run over page-gfx.mjs answers all ${checks} checks`,
      names.length === checks,
      real.got === null ? real.why : JSON.stringify(real.got)
    )
    mutants.forEach((m, i) => {
      const page = writePages(dir, `${area}-${i}`, [[m.was, m.to]], m.source)
      const { got, why } = page.file === null ? { got: null, why: page.why } : runOver(script, page.file)
      // A kill is the named check answering false, not a missing answer.
      check(
        `gfx ${area}: a page mutant that drops ${m.guard} fails "${m.fails}"`,
        got !== null && got[m.fails] === false,
        got === null ? why : JSON.stringify(got)
      )
    })
  }
}
