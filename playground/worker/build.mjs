// The build worker: one per page, kept between Runs, because what it holds is
// the expensive part. It downloads the compiler and the toolchain on the
// first build (about 30 MB, 104 MB once inflated, which is what the progress
// counts), then checks, compiles and
// links each program the page sends and posts back the linked module. Running
// it is the run worker's job, so Stop can end a program without throwing LLVM
// away.
//
// Every file it fetches goes through the Cache API under a name that changes
// with what `build.mjs` built (`PLAYGROUND_VERSION`): the second visit reads
// the toolchain from the cache, and a new build never reads an old one's.
//
// The page sends `{ id, files, flags }` (`flags` as `createBuilder` takes them); the worker answers
//   { type: "progress", done, total }   while the toolchain downloads
//   { type: "built", id, built }         `createBuilder`'s result, its module's bytes transferred
//   { type: "failed", id, message }      a build that threw: a missing asset, a dead network

import { createBuilder } from "../pipeline.mjs"

/* global PLAYGROUND_VERSION, PLAYGROUND_GZIPPED */
const CACHE = `nish-playground-${PLAYGROUND_VERSION}`

/** The files `build.mjs` ships only as `<name>.gz`, being over the host's limit for one file, by URL. */
const GZIPPED = new Set(PLAYGROUND_GZIPPED.map((path) => new URL(`./${path}`, self.location.href).href))

const network = globalThis.fetch.bind(globalThis)

/** `request`, answered from the cache when the cache has it. */
const cached = async (request) => {
  if (request.method !== "GET" || typeof caches === "undefined") {
    return network(request)
  }
  const cache = await caches.open(CACHE)
  const kept = await cache.match(request)
  if (kept !== undefined) {
    return kept
  }
  const response = await network(request)
  if (response.ok) {
    // Not awaited: the caller reads the body, and shows its progress, while
    // the cache takes its own copy. A store that fails (a full quota) costs
    // only the copy: the next Run downloads the file again.
    cache.put(request, response.clone()).catch(() => undefined)
  }
  return response
}

/**
 * `fetch` through the cache, with a file shipped gzipped answered as if it
 * were not: the cache keeps the compressed copy, and the body inflates as it
 * is read, so wasm still compiles while it downloads (which needs
 * application/wasm) and progress still counts the bytes YoWASP expects.
 * YoWASP captures `globalThis.fetch` when its module is evaluated, so this
 * replaces it before the toolchain is imported.
 */
const cachedFetch = async (input, init) => {
  const request = new Request(input, init)
  if (!GZIPPED.has(request.url)) {
    return cached(request)
  }
  const response = await cached(new Request(`${request.url}.gz`, request))
  if (!response.ok) {
    return response
  }
  return new Response(response.body.pipeThrough(new DecompressionStream("gzip")), {
    headers: {
      "Content-Type": request.url.endsWith(".wasm") ? "application/wasm" : "application/octet-stream",
    },
  })
}
globalThis.fetch = cachedFetch

/** Drop the caches an older build left: each holds its own 30 MB. */
const pruneCaches = async () => {
  if (typeof caches === "undefined") {
    return
  }
  for (const name of await caches.keys()) {
    if (name.startsWith("nish-playground-") && name !== CACHE) {
      await caches.delete(name)
    }
  }
}

/** A file of the playground's directory by its relative path, or null when it is not there. */
const asset = async (path) => {
  const response = await cachedFetch(new URL(`./${path}`, self.location.href))
  return response.ok ? new Uint8Array(await response.arrayBuffer()) : null
}

let builder = null

/** The builder, made on the first build: the download happens here. */
const ready = () => {
  if (builder === null) {
    builder = (async () => {
      await pruneCaches()
      // A computed specifier, so the bundler leaves YoWASP as its own file
      // beside its wasm, which it finds through its own `import.meta.url`.
      const toolchain = await import(new URL("./yowasp/bundle.js", self.location.href).href)
      return createBuilder({
        compiler: await asset("nish.wasm"),
        toolchain,
        asset,
        fetchProgress: ({ doneLength, totalLength }) =>
          self.postMessage({ type: "progress", done: doneLength, total: totalLength }),
      })
    })()
    // A failed download is not kept: the next Run tries again.
    builder.catch(() => {
      builder = null
    })
  }
  return builder
}

self.onmessage = async ({ data }) => {
  try {
    const build = await ready()
    const built = await build({ files: data.files, flags: data.flags })
    self.postMessage({ type: "built", id: data.id, built }, built.wasm ? [built.wasm.buffer] : [])
  } catch (error) {
    self.postMessage({ type: "failed", id: data.id, message: String(error?.message ?? error) })
  }
}
