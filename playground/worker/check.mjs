// Errors without pressing Run, in two halves: the check worker, which runs
// where this file is a worker's script, and `createLiveCheck`, the page's
// side, which decides when to check and what to show. They are one file
// because they are one protocol. A check is the build's compile step alone,
// so it downloads `nish.wasm` (3.9 MB, or 1.2 MB gzipped) and the
// library modules a build reads, and nothing of the toolchain's 30 MB.
//
// The page sends `{ id, files, flags }` (`flags` as `createChecker` takes them); the worker answers
//   { type: "working", id }                  the check is computing: its time counts
//   { type: "loading", id }                  the check waits on a download: its time does not
//   { type: "checked", id, ms, status, diagnostics }  `ms` leaves the downloads out
//   { type: "overtaken", id, ms }            a check done after a newer text came: its time and no more
//   { type: "failed", id, message }          a check that threw, or a program past `TEXT_CAP`
//
// Compiling `nish.wasm`, once a worker, counts as part of its download: a
// machine that takes over the limit for it would otherwise never get a check.
//
// A compile in WebAssembly never yields, so texts sent during one queue up.
// The worker answers only the newest: an older one is dropped unchecked, and
// one overtaken while it was checked sends its time, which sets the next
// pause, and no diagnostics. For the same reason a worker cannot stop its own
// check, so the page ends it.

import { createChecker } from "../pipeline.mjs"

/** How long typing must stop before a check, in milliseconds. */
const PAUSE_MS = 300
/** A check that computes for longer than this is ended with its worker. */
const LIMIT_MS = 2000
/** How long typing must stop before an error at the cursor's own word shows. */
const WORD_MS = 1000
/** The most text one check reads, in UTF-16 units, over all its files. A share link holds 256 KiB. */
const TEXT_CAP = 256 * 1024

// ---- The worker ----------------------------------------------------------------

/** Answer `message`s on `self`, the worker's global. */
const startWorker = () => {
  /* global PLAYGROUND_VERSION */
  // The build worker's cache, so the page downloads `nish.wasm` once for both.
  const CACHES = "nish-playground-"
  const CACHE = `${CACHES}${PLAYGROUND_VERSION}`

  /** The newest text not yet checked, or null. */
  let waiting = null
  let busy = false
  /**
   * The check in hand, null between checks: how many downloads it waits on,
   * how long it has waited, and when the wait in hand began.
   *
   * @type {{ id: number, loads: number, waited: number, since: number } | null}
   */
  let current = null

  /**
   * Run `work`, a download, off the clock of the check that asked for it. One
   * failed download ends a check with its others still open, so each is
   * counted on its own check, and one that outlives its check says nothing.
   */
  const loading = async (work) => {
    const check = current
    if (check.loads === 0) {
      check.since = performance.now()
      self.postMessage({ type: "loading", id: check.id })
    }
    check.loads += 1
    try {
      return await work()
    } finally {
      check.loads -= 1
      if (check.loads === 0 && check === current) {
        check.waited += performance.now() - check.since
        self.postMessage({ type: "working", id: check.id })
      }
    }
  }

  /** `url`, from the cache when the cache has it, as the build worker reads it. */
  const cached = async (url) => {
    if (typeof caches === "undefined") {
      return fetch(url)
    }
    const cache = await caches.open(CACHE)
    const kept = await cache.match(url)
    if (kept !== undefined) {
      return kept
    }
    const response = await fetch(url)
    if (response.ok) {
      // Not awaited, and a store that fails (a full quota) costs only the copy.
      cache.put(url, response.clone()).catch(() => undefined)
    }
    return response
  }

  /**
   * Drop the caches an older build left, as the build worker does: a page
   * that never runs a program starts only this worker.
   */
  const pruneCaches = async () => {
    for (const name of (await globalThis.caches?.keys()) ?? []) {
      if (name.startsWith(CACHES) && name !== CACHE) {
        await caches.delete(name)
      }
    }
  }

  /**
   * A file of the playground's directory by its relative path, or null when
   * it is not there. Only a 404 says that: the checker keeps a null for good,
   * so any other refusal (a 503, a 429) fails this check and is asked again.
   */
  const asset = (path) =>
    loading(async () => {
      const response = await cached(new URL(`./${path}`, self.location.href).href)
      if (response.status === 404) {
        return null
      }
      if (!response.ok) {
        throw new Error(`${path}: HTTP ${response.status}`)
      }
      return new Uint8Array(await response.arrayBuffer())
    })

  let checker = null

  /** The checker, made on the first check. A failed download is not kept: the next check tries again. */
  const ready = () => {
    checker ??= loading(async () => {
      // Old caches that cannot be dropped cost space, not the check.
      await pruneCaches().catch(() => undefined)
      return createChecker({ compiler: await asset("nish.wasm"), asset })
    }).catch((error) => {
      checker = null
      throw error
    })
    return checker
  }

  /** The answer to one message. */
  const answer = async ({ id, files, flags }) => {
    try {
      const length = Object.values(files).reduce((sum, text) => sum + text.length, 0)
      if (length > TEXT_CAP) {
        throw new Error(`a program over ${TEXT_CAP} characters is not checked while it is typed`)
      }
      const check = await ready()
      self.postMessage({ type: "working", id })
      const started = performance.now() - current.waited
      const { status, diagnostics } = await check({ files, flags })
      return { type: "checked", id, ms: performance.now() - current.waited - started, status, diagnostics }
    } catch (error) {
      return { type: "failed", id, message: String(error?.message ?? error) }
    }
  }

  /** Let the messages that arrived during a compile be delivered. */
  const delivered = () => new Promise((resolve) => setTimeout(resolve, 0))

  const drain = async () => {
    busy = true
    while (waiting !== null) {
      const message = waiting
      waiting = null
      current = { id: message.id, loads: 0, waited: 0, since: 0 }
      const answered = await answer(message)
      current = null
      await delivered()
      if (waiting === null) {
        self.postMessage(answered)
      } else if (answered.type === "checked") {
        self.postMessage({ type: "overtaken", id: answered.id, ms: answered.ms })
      }
    }
    busy = false
  }

  // This replaces the handler web/worker.mjs sets when a worker imports it.
  self.onmessage = ({ data }) => {
    waiting = data
    if (!busy) {
      drain()
    }
  }
}

if (typeof self !== "undefined" && typeof self.postMessage === "function" && typeof window === "undefined") {
  startWorker()
}

// ---- The page's side -----------------------------------------------------------

/**
 * A place in the text as the compiler counts it: lines and columns from 1, a
 * column in UTF-16 units, which is what a JavaScript string counts.
 *
 * @typedef {{ line: number, column: number }} Place
 */

/** The columns of the word `cursor` is in or beside, its end past the last character; empty between words. */
const wordAt = (text, { line, column }) => {
  const row = text.split("\n", line)[line - 1] ?? ""
  const before = /[\p{L}\p{M}\p{N}_$]*$/u.exec(row.slice(0, column - 1))[0].length
  const after = /^[\p{L}\p{M}\p{N}_$]*/u.exec(row.slice(column - 1))[0].length
  return { line, from: column - before, to: column + after }
}

/** Whether a diagnostic starts in `word`. */
const startsIn = (word, file, diagnostic) =>
  diagnostic.file === file &&
  diagnostic.line === word.line &&
  diagnostic.column >= word.from &&
  diagnostic.column < word.to

/**
 * Check a program as it is typed. Nothing is started, so nothing downloaded,
 * before the first edit's pause is over; with the browser's data saver on,
 * not before the first Run either.
 *
 * @param {object} deps
 * @param {() => Worker} deps.start starts a worker of this file; called again after one is ended
 * @param {(diagnostics: object[]) => void} deps.show told what to mark in the newest text, in place
 *   of what it was told before: nothing, when the check could not answer
 * @param {() => boolean} [deps.saveData] whether the browser asks pages to save data
 */
export const createLiveCheck = ({
  start,
  show,
  saveData = () => globalThis.navigator?.connection?.saveData === true,
}) => {
  let worker = null
  /** The newest program, as the message that asks about it. */
  let newest = { id: 0 }
  /** Whether `newest` has been sent, to the worker that is running now. */
  let sent = true
  let hasRun = false
  /** How long the last check took. */
  let last = 0
  let pause
  let limit

  /** The word being typed, null once the cursor has left it or typing has rested. */
  let word = null
  let rest
  /** The newest text's diagnostics, null until they are known. */
  let found = null

  const render = () => {
    if (found !== null) {
      const { file } = newest
      show(word === null ? found : found.filter((diagnostic) => !startsIn(word, file, diagnostic)))
    }
  }

  const release = () => {
    if (word !== null) {
      word = null
      render()
    }
  }

  const answered = (id, diagnostics) => {
    if (id === newest.id) {
      found = diagnostics
      render()
    }
  }

  /** End the worker. A text sent to it and not begun is sent to the next one. */
  const end = (id) => {
    clearTimeout(limit)
    worker.terminate()
    worker = null
    answered(id, [])
    if (sent && id !== newest.id) {
      send()
    }
  }

  const listen = (from) => {
    from.onmessage = ({ data }) => {
      // A message already on its way when its worker was ended.
      if (from !== worker) {
        return
      }
      clearTimeout(limit)
      if (data.type === "working") {
        limit = setTimeout(() => {
          last = LIMIT_MS
          end(data.id)
        }, LIMIT_MS)
      } else if (data.type === "checked") {
        last = data.ms
        answered(data.id, data.diagnostics)
      } else if (data.type === "overtaken") {
        last = data.ms
      } else if (data.type === "failed") {
        answered(data.id, [])
      }
    }
    // A worker whose script did not load answers nothing, and never will.
    from.onerror = () => {
      if (from === worker) {
        end(newest.id)
      }
    }
  }

  const send = () => {
    if (worker === null) {
      worker = start()
      listen(worker)
    }
    sent = true
    const { id, files, flags } = newest
    worker.postMessage({ id, files, flags })
  }

  const schedule = () => {
    clearTimeout(pause)
    if (hasRun || !saveData()) {
      pause = setTimeout(send, Math.max(PAUSE_MS, 2 * last))
    }
  }

  return {
    /**
     * The program or its flags changed. The page passes the flags Run would,
     * so the marks and Run agree.
     *
     * @param {{ files: Record<string, string>, flags: string[], cursor: Place, file?: string }} program
     *   `file` is the file the cursor is in, `main.ts` when not given
     */
    edited: ({ files, flags, cursor, file = "main.ts" }) => {
      newest = { id: newest.id + 1, files, flags, file }
      sent = false
      found = null
      word = wordAt(files[file], cursor)
      clearTimeout(rest)
      rest = setTimeout(release, WORD_MS)
      schedule()
    },
    /** The cursor moved without an edit. @param {Place} cursor */
    moved: ({ line, column }) => {
      if (word !== null && (line !== word.line || column < word.from || column > word.to)) {
        release()
      }
    },
    /** Run was pressed: with the data saver on, checks start here. */
    ran: () => {
      hasRun = true
      if (!sent) {
        schedule()
      }
    },
  }
}
