// nish/page/gfx-screen's words: which screen each browser and reason gets, and
// the steps on it. Run by tests/gfx/checks/support.js over the page files
// beside the page-gfx.mjs at argv[2] (the real ones or a mutant's); it prints
// one JSON line, each check's answer by name. The elements it makes are checked
// in Chromium, by tests/gfx-demos/check.mjs over the gallery.
const [page] = process.argv.slice(2)
const { gfxScreenOf } = await import(new URL("./page-gfx-screen.mjs", page).href)

const got = {}
/** Records `name`'s answer, false for one whose test threw: a mutant may make it throw. */
const answer = (name, test) => {
  try {
    got[name] = test() === true
  } catch {
    got[name] = false
  }
}

// User agents as the browsers send them.
const LIKE = "AppleWebKit/537.36 (KHTML, like Gecko)"
const WEBKIT = "AppleWebKit/605.1.15 (KHTML, like Gecko)"
const WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
const LINUX = "Mozilla/5.0 (X11; Linux x86_64)"
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"
const ANDROID = "Mozilla/5.0 (Linux; Android 10; K)"
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X)"
const UA = {
  chrome: `${WINDOWS} ${LIKE} Chrome/143.0.0.0 Safari/537.36`,
  chromeOld: `${WINDOWS} ${LIKE} Chrome/110.0.0.0 Safari/537.36`,
  chromeWindows7: `Mozilla/5.0 (Windows NT 6.1; Win64; x64) ${LIKE} Chrome/109.0.0.0 Safari/537.36`,
  chromeLinux: `${LINUX} ${LIKE} Chrome/143.0.0.0 Safari/537.36`,
  chromeAndroid: `${ANDROID} ${LIKE} Chrome/143.0.0.0 Mobile Safari/537.36`,
  chromeAndroidOld: `${ANDROID} ${LIKE} Chrome/120.0.0.0 Mobile Safari/537.36`,
  edge: `${WINDOWS} ${LIKE} Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0`,
  opera: `${WINDOWS} ${LIKE} Chrome/143.0.0.0 Safari/537.36 OPR/125.0.0.0`,
  samsungDesktopSite: `${LINUX} ${LIKE} SamsungBrowser/28.0 Chrome/130.0.0.0 Safari/537.36`,
  firefoxWindows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0",
  firefoxOld: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0",
  firefoxMac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:146.0) Gecko/20100101 Firefox/146.0",
  firefoxAndroid: "Mozilla/5.0 (Android 15; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0",
  safariMac: `${MAC} ${WEBKIT} Version/18.6 Safari/605.1.15`,
  safariIphone: `${IPHONE} ${WEBKIT} Version/18.6 Mobile/15E148 Safari/604.1`,
  safariIphone26: `${IPHONE} ${WEBKIT} Version/26.1 Mobile/15E148 Safari/604.1`,
  chromeIphone: `${IPHONE} ${WEBKIT} CriOS/143.0.0.0 Mobile/15E148 Safari/604.1`,
  appIphone: `${IPHONE} ${WEBKIT} Mobile/15E148`,
}

const copies = (screen) => screen.steps.map((s) => s.copy).filter((c) => c !== "")
const says = (screen, text) => screen.steps.some((s) => s.text.includes(text))
const here = (screen) => screen.browsers.filter((b) => b.here).map((b) => `${b.browser} ${b.version}`)

answer("screen: Chrome with no WebGPU is shown its own setting and flag to copy, then a restart", () => {
  const s = gfxScreenOf("no-webgpu", UA.chrome)
  return (
    s.kind === "enable" &&
    s.title === "Turn on WebGPU in Chrome" &&
    copies(s).join() === "chrome://settings/system,chrome://flags/#enable-unsafe-webgpu" &&
    s.steps.at(-1).text.startsWith("Close Chrome completely") &&
    !says(s, "Update")
  )
})
answer("screen: Edge and Opera are named, with addresses of their own", () =>
  [
    ["edge", "Edge"],
    ["opera", "Opera"],
  ].every(([scheme, name]) => {
    const s = gfxScreenOf("no-webgpu", UA[scheme])
    return s.title.endsWith(`in ${name}`) && copies(s).every((c) => c.startsWith(`${scheme}://`))
  })
)
answer("screen: Samsung Internet on a desktop site is given no address without a scheme", () => {
  const s = gfxScreenOf("no-webgpu", UA.samsungDesktopSite)
  return s.kind === "enable" && copies(s).length === 0 && says(s, "open this page in Chrome")
})
answer("screen: a Chrome from before WebGPU is told to update first, by its system's version", () =>
  [UA.chromeOld, UA.chromeAndroidOld].every((ua) =>
    gfxScreenOf("no-webgpu", ua).steps[0].text.startsWith("Update Chrome")
  ) && !says(gfxScreenOf("no-webgpu", UA.chromeAndroid), "Update")
)
answer("screen: Chrome on Linux is shown the Vulkan flag, and Android no desktop setting", () =>
  copies(gfxScreenOf("no-webgpu", UA.chromeLinux)).includes("chrome://flags/#enable-vulkan") &&
  copies(gfxScreenOf("no-webgpu", UA.chromeAndroid)).join() === "chrome://flags/#enable-unsafe-webgpu"
)
answer("screen: Firefox with no WebGPU is shown dom.webgpu.enabled, and told to update where older than its first", () => {
  const s = gfxScreenOf("no-webgpu", UA.firefoxWindows)
  return (
    s.kind === "enable" &&
    copies(s).join() === "about:config,dom.webgpu.enabled" &&
    !says(s, "Update") &&
    says(gfxScreenOf("no-webgpu", UA.firefoxOld), "Update Firefox") &&
    says(gfxScreenOf("no-webgpu", UA.firefoxMac), "Update Firefox")
  )
})
answer("screen: with WebGPU but no adapter, the steps are the graphics card's", () => {
  const firefox = gfxScreenOf("no-adapter", UA.firefoxWindows)
  const chrome = gfxScreenOf("no-device", UA.chrome)
  return (
    copies(firefox).includes("gfx.webgpu.ignore-blocklist") &&
    !copies(firefox).includes("dom.webgpu.enabled") &&
    says(chrome, "graphics driver") &&
    chrome.lead.includes("could not open your graphics card")
  )
})
answer("screen: an iPhone is told version 26 and Lockdown Mode, in Safari, in Chrome and in an app", () =>
  [UA.safariIphone, UA.chromeIphone, UA.appIphone].every((ua) => {
    const s = gfxScreenOf("no-webgpu", ua)
    return s.kind === "enable" && says(s, "older than 26") && says(s, "Lockdown Mode")
  })
)
answer("screen: Safari 26 on an iPhone is not told to update", () => {
  const s = gfxScreenOf("no-webgpu", UA.safariIphone26)
  return s.kind === "enable" && !says(s, "older than 26") && says(s, "Lockdown Mode")
})
answer("screen: a Mac's user agent with a touch screen is an iPad, and without one a Mac", () => {
  const ipad = gfxScreenOf("no-webgpu", UA.safariMac, 5)
  const mac = gfxScreenOf("no-webgpu", UA.safariMac)
  return ipad.title.endsWith("iPhone or iPad") && mac.title.endsWith("in Safari") && says(mac, "this Mac")
})
answer("screen: Firefox for Android, Chrome on Windows 7 and an unknown browser are unsupported, with no steps", () =>
  [UA.firefoxAndroid, UA.chromeWindows7, "Lynx/2.9", "", undefined].every((ua) => {
    const s = gfxScreenOf("no-webgpu", ua)
    return s.kind === "unsupported" && s.steps.length === 0 && s.browsers.length > 0
  })
)
answer("screen: the browsers for the viewer's own system come first and are marked, and Windows 7 has none", () => {
  const android = gfxScreenOf("no-webgpu", UA.firefoxAndroid)
  return (
    android.browsers[0].here &&
    here(android).join() === "Chrome or Edge 121" &&
    here(gfxScreenOf("no-webgpu", UA.chrome)).join() === "Chrome or Edge 113,Firefox 141" &&
    here(gfxScreenOf("no-webgpu", UA.chromeWindows7)).length === 0
  )
})
answer("screen: an insecure page is told https, not a browser setting", () => {
  const s = gfxScreenOf("insecure", UA.chrome)
  return s.kind === "insecure" && says(s, "https://") && copies(s).length === 0
})

console.log(JSON.stringify(got))
