// The service worker that keeps the built game and answers from what it kept.
// build.mjs writes it as <out>/sw.js below two constants it works out:
//
//   BUILD   one hash of this file and of every file in FILES
//   FILES   what the build wrote, relative to this script, the page as "./"
//
// A page only ever sees one build. A new build is stored whole beside the old
// one and waits; the next time the game is opened it takes over, and the old
// store goes.

// The browser keeps stores by origin, which two games may share: a name holds
// the game's own address, and the space after it keeps /a/ apart from /a/b/.
const MINE = `game-starter ${self.registration.scope} `
const STORE = MINE + BUILD

/** Set when the next opening is to be answered from this build even with a newer one waiting. */
let stay = false

const urlOf = (file) => new URL(file, self.location.href).href
const PAGE = urlOf("./")

/** An address with its escapes undone: a page may write `@` or `%40`, and both name one file. */
const plain = (url) => {
  try {
    return decodeURIComponent(url)
  } catch {
    return url
  }
}
const kept = new Map(FILES.map(urlOf).map((url) => [plain(url), url]))

self.addEventListener("install", (event) => {
  // "reload" goes past the browser's HTTP cache, which may still hold a file of
  // the build before. addAll stores every file or none, and a failed install
  // leaves the worker before this one in charge. A store that is there already is
  // that worker's: this is the build it plays, published again.
  const store = async () => {
    const mine = !(await caches.has(STORE))
    try {
      const cache = await caches.open(STORE)
      await cache.addAll([...kept.values()].map((url) => new Request(url, { cache: "reload" })))
    } catch (error) {
      if (mine) {
        await caches.delete(STORE)
      }
      throw error
    }
  }
  event.waitUntil(store())
})

self.addEventListener("activate", (event) => {
  const drop = async () => {
    const names = await caches.keys()
    // One of them may be a newer build's, still arriving or just arrived. That
    // build drops the rest when its turn comes.
    if (self.registration.installing !== null || self.registration.waiting !== null) {
      return
    }
    for (const name of names) {
      if (name.startsWith(MINE) && name !== STORE) {
        await caches.delete(name)
      }
    }
  }
  event.waitUntil(drop())
})

self.addEventListener("message", (event) => {
  // From the build before, to the one that waits.
  if (event.data === "take over") {
    self.skipWaiting()
  }
  // From HANDOVER, to the build before: it is the only page unless another tab plays.
  if (event.data === "hand over") {
    const handOver = async () => {
      const { waiting } = self.registration
      if (waiting !== null && (await self.clients.matchAll()).length < 2) {
        waiting.postMessage("take over")
      } else {
        stay = true
        event.source.postMessage("stay")
      }
    }
    event.waitUntil(handOver())
  }
  if (event.data === "stay") {
    stay = true
  }
})

/**
 * What an opening gets while a newer build waits: an empty page that asks for the
 * handover, and opens the game again once the newer worker is in charge or the
 * answer is to stay. It reloads only then, because a page that reloads while one
 * worker replaces another may never load. With no answer in HANDOVER_MS it stays.
 */
const HANDOVER_MS = 5000
const HANDOVER = `<!doctype html><body bgcolor="#000"><script>
const workers = navigator.serviceWorker
const again = () => location.reload()
workers.addEventListener("controllerchange", again)
workers.addEventListener("message", again)
workers.startMessages()
workers.controller?.postMessage("hand over")
setTimeout(() => {
  workers.controller?.postMessage("stay")
  again()
}, ${HANDOVER_MS})
</script>`

/** The kept file at `url`, or the network's if the browser has dropped the store. */
const answer = async (request, url) => {
  const cache = await caches.open(STORE)
  return (await cache.match(url)) ?? fetch(request)
}

/**
 * The page: this build's, or HANDOVER when a newer one waits. The worker cannot
 * decide here whether another tab plays, because a page that is being reloaded
 * still counts as open. By the time HANDOVER asks, it has replaced that page.
 */
const openPage = (request) => {
  if (self.registration.waiting !== null && !stay) {
    return new Response(HANDOVER, { headers: { "content-type": "text/html" } })
  }
  stay = false
  return answer(request, PAGE)
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") {
    return
  }
  // A page's address may carry a query or name index.html; it is one page.
  const page = request.url.replace(/[?#].*$/, "").replace(/\/index\.html$/, "/")
  if (request.mode === "navigate" && page === PAGE) {
    event.respondWith(openPage(request))
    return
  }
  const url = kept.get(plain(request.url))
  if (url !== undefined) {
    event.respondWith(answer(request, url))
  }
})
