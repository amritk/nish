// nish/page/gfx's answer to "can this page run a game here": gfxSupport over
// stand-in GPUs that fail at each step, startGfx's rejection over one, and the
// advice gfxUnsupportedAdvice words for each reason and browser. Run by
// tests/gfx/checks/support.js in a process of its own over the page-gfx.mjs at
// argv[2] (the real one or a mutant) and the page-gfx-advice.mjs next to it,
// as gfxSupport is async and the checks are not; it prints one JSON line, each check's answer by name.
const [page] = process.argv.slice(2)
const { gfxBrowserOf, gfxSupport, startGfx } = await import(page)
const { gfxUnsupportedAdvice } = await import(new URL("./page-gfx-advice.mjs", page).href)

const got = {}
/** Records `name`'s answer, false for one whose test threw: a mutant may make it throw. */
const answer = async (name, test) => {
  try {
    got[name] = (await test()) === true
  } catch {
    got[name] = false
  }
}

// One user agent per family, as the browsers send them.
const UA = {
  chrome:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
  chromeAndroid:
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
  firefoxLinux: "Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0",
  firefoxAndroid: "Mozilla/5.0 (Android 15; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0",
  firefoxWindows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0",
  safari:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15",
  iosChrome:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0.0.0 Mobile/15E148 Safari/604.1",
}

/** A device whose destroy() calls are counted. */
const countedDevice = () => {
  const device = { destroyed: 0 }
  device.destroy = () => {
    device.destroyed += 1
  }
  return device
}
const gpuWith = (adapter) => ({ requestAdapter: async () => adapter })

await answer("support: a browser with no navigator.gpu is no-webgpu", async () => {
  const s = await gfxSupport({ gpu: {}, userAgent: UA.chrome })
  return s.ok === false && s.reason === "no-webgpu" && s.advice.startsWith("This browser has no WebGPU")
})
await answer("support: an insecure page with no navigator.gpu is insecure, and told to use https or localhost", async () => {
  const s = await gfxSupport({ gpu: {}, userAgent: UA.firefoxLinux, secure: false })
  return s.ok === false && s.reason === "insecure" && s.advice.includes("https:// address or on localhost")
})
await answer("support: an adapter request answering null is no-adapter", async () => {
  const s = await gfxSupport({ gpu: gpuWith(null), userAgent: UA.chrome })
  return s.ok === false && s.reason === "no-adapter" && s.advice.includes("no GPU adapter answered")
})
await answer("support: an adapter request that throws is no-adapter", async () => {
  const gpu = {
    requestAdapter: () => {
      throw new Error("blocked")
    },
  }
  const s = await gfxSupport({ gpu, userAgent: UA.chrome })
  return s.ok === false && s.reason === "no-adapter"
})
await answer("support: a device request answering null is no-device", async () => {
  const s = await gfxSupport({ gpu: gpuWith({ requestDevice: async () => null }), userAgent: UA.chrome })
  return s.ok === false && s.reason === "no-device" && s.advice.includes("could not open a device")
})
await answer("support: a device request that rejects is no-device", async () => {
  const s = await gfxSupport({
    gpu: gpuWith({ requestDevice: async () => Promise.reject(new Error("lost")) }),
    userAgent: UA.chrome,
  })
  return s.ok === false && s.reason === "no-device"
})
await answer("support: a working GPU is ok, names its adapter and destroys the device it opened, once", async () => {
  const device = countedDevice()
  const s = await gfxSupport({
    gpu: gpuWith({ info: { description: " Test GPU " }, requestDevice: async () => device }),
    userAgent: UA.chrome,
  })
  return s.ok === true && s.reason === "" && s.adapter === "Test GPU" && s.advice === "" && device.destroyed === 1
})
await answer("support: startGfx with no adapter rejects no-adapter, with gfxSupport's reason and advice", async () => {
  globalThis.fetch = async () =>
    new Response(new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0]), { headers: { "content-type": "application/wasm" } })
  const memory = new WebAssembly.Memory({ initial: 1 })
  const field = (i) => ({ at: i * 64, length: 16 })
  const layout = Object.fromEntries(
    ["GFX_APP", "GFX_INSTANCES", "GFX_RUNS", "GFX_FRAME", "GFX_TEXELS", "GFX_TEXTURES", "GFX_FRAMEBUFFER_WINDOW"].map(
      (n, i) => [n, field(i + 1)]
    )
  )
  const app = [60, 8, 2, 0, 0, 1, 0, 64, 40, 0, 0, 0, 0, 0, 2]
  const game = {
    start: () => {},
    draw: () => {},
    memory,
    layout,
    views: () => ({ storage: { GFX_APP: app, GFX_RUNS: new Int32Array(16), GFX_FRAME: new Int32Array(16) } }),
  }
  try {
    await startGfx({}, "http://page.test/main.wasm", { loader: { load: async () => game }, gpu: gpuWith(null) })
    return false
  } catch (e) {
    return e?.code === "no-adapter" && e.reason === "no-adapter" && e.advice.includes("no GPU adapter answered")
  }
})

await answer("advice: Firefox on Linux is told the about:config setting", () =>
  gfxUnsupportedAdvice("no-webgpu", UA.firefoxLinux).includes("Firefox on Linux keeps WebGPU behind a setting: open about:config, set dom.webgpu.enabled")
)
await answer("advice: Firefox for Android is pointed at another browser, not a setting", () => {
  const a = gfxUnsupportedAdvice("no-webgpu", UA.firefoxAndroid)
  return a.includes("Firefox for Android") && !a.includes("about:config")
})
await answer("advice: Firefox elsewhere is told to update or set dom.webgpu.enabled", () =>
  gfxUnsupportedAdvice("no-webgpu", UA.firefoxWindows).includes("update Firefox, or set dom.webgpu.enabled")
)
await answer("advice: Safari, and Chrome on an iPhone, are told Safari 26", () =>
  [UA.safari, UA.iosChrome].every((ua) =>
    gfxUnsupportedAdvice("no-webgpu", ua).includes("Safari runs WebGPU from version 26")
  )
)
await answer("advice: Chrome, on Windows and on Android, is chromium and is pointed at chrome://gpu when no adapter answers", () =>
  gfxBrowserOf(UA.chrome) === "chromium" &&
  gfxBrowserOf(UA.chromeAndroid) === "chromium" &&
  gfxUnsupportedAdvice("no-adapter", UA.chrome).includes("chrome://gpu")
)
await answer("advice: Chrome with no WebGPU is pointed at chrome://flags, not told to try Chrome", () => {
  const a = gfxUnsupportedAdvice("no-webgpu", UA.chrome)
  return a.includes("chrome://flags") && !a.includes("Try a recent Chrome")
})
await answer("advice: Firefox is not pointed at chrome://gpu", () =>
  !gfxUnsupportedAdvice("no-adapter", UA.firefoxWindows).includes("chrome://gpu")
)
await answer("advice: no device suggests a reload, and an unknown reason has no advice", () =>
  gfxUnsupportedAdvice("no-device", UA.chrome).includes("Reloading the page may help") &&
  gfxUnsupportedAdvice("lost", UA.chrome) === ""
)

console.log(JSON.stringify(got))
