// The gallery's service worker (docs/wp89-gfx.md §21). Wasm threads need a
// shared memory, and a browser gives one only to a cross-origin isolated
// page: one whose response carries Cross-Origin-Opener-Policy: same-origin
// and Cross-Origin-Embedder-Policy: require-corp. Cloudflare Pages sends both
// from the gallery's _headers (§23), so there the page is isolated on its
// first load and gallery.mjs never registers this worker. It stays for a host
// that sends neither, such as a plain static server: scoped to the gallery's
// directory, it answers each same-origin request with the host's response and
// those two headers (and Cross-Origin-Resource-Policy, so the page may embed
// it). gallery.mjs registers it and reloads once, so the reloaded page is
// isolated. A cross-origin request passes through untouched.

/** The headers that make a page cross-origin isolated, and its resources embeddable. */
const ISOLATING = {
  "cross-origin-opener-policy": "same-origin",
  "cross-origin-embedder-policy": "require-corp",
  "cross-origin-resource-policy": "same-origin",
}

/** `response` with the isolating headers added; an opaque one as it is. */
const isolated = (response) => {
  if (response.status === 0) {
    return response
  }
  const headers = new Headers(response.headers)
  for (const [name, value] of Object.entries(ISOLATING)) {
    headers.set(name, value)
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}

self.addEventListener("install", () => self.skipWaiting())
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()))
self.addEventListener("fetch", (event) => {
  const { request } = event
  if (new URL(request.url).origin !== self.location.origin) {
    return
  }
  // A devtools-only request the fetch below would refuse.
  if (request.cache === "only-if-cached" && request.mode !== "same-origin") {
    return
  }
  event.respondWith(fetch(request).then(isolated))
})
