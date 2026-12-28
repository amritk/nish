// Drives the playground's live check (playground/worker/check.mjs) and the
// checker it is made of (`createChecker` in playground/pipeline.mjs), in three
// parts:
//
//   - the checker against the whole build, in Node: the same diagnostics for
//     every playground example and for a broken copy of each;
//   - `createLiveCheck` with a clock and a worker of ours: when a check
//     starts, when one is ended, and which errors show;
//   - the built check-worker.js in headless Chromium: which texts it answers,
//     what it downloads, and what it does after a program it cannot check.
//
//   node tests/playground/check.mjs <playground/build.mjs> <dist> <@yowasp/clang's bundle.js>
//
// prints a JSON array of { name, ok, detail }, which tests/suite/docs.js turns
// into one check for each name in `checkNames`.

import { spawn } from "node:child_process"
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { mock } from "node:test"
import { pathToFileURL } from "node:url"

const N = {
  same: "a check's diagnostics are the whole build's, for every example and a broken copy of each",
  pause: "nothing starts before the first edit's 300 ms are over, and typing on starts them again",
  slower: "the pause is twice the last check's time once that is longer",
  saver: "with the data saver on, checks start at the first Run",
  word: "an error at the cursor's own word waits until the cursor leaves it",
  whole: "the word is whole from a cursor inside it, in any script, and in the file the cursor is in",
  rest: "an error at the cursor's own word shows 1 s after the last edit",
  stale: "an answer about an older text is not shown",
  limit: "a check that computes for 2 s is ended with its worker, and the next starts a new one",
  resent: "a text that waited behind an ended check goes to the new worker",
  download: "a download's time does not end a check",
  dead: "a check that failed, or a worker that did, clears the marks and leaves the next one able to answer",
  newest: "ten texts sent quickly get the last one's answer only",
  toolchain: "a check downloads nish.wasm and the library it imports, and no toolchain file",
  cached: "a second worker reads nish.wasm from the cache",
  recovers: "after a program that traps the compiler, and one it refuses, the next is checked",
  cap: "a program over 256 Ki characters, counted over its files, is not checked",
  overtaken: "an overtaken check's time still sets the pause",
  flags: "the program's flags reach the compiler: a panic site is refused without --allow-panics",
  pruned: "the first check drops the caches of older builds, and no other",
  missing: "a library module that is not there is the compiler's error, and is asked for once",
  refused: "a library module the server refused for now is asked for again by the next check",
  retries: "a download that failed is tried again by the next check",
  late: "a download that outlives its failed check says nothing",
  behind: "a check that starts behind such a download still reports its own",
  slow: "a slow download is left out of the check's time and does not end it",
  ended: "a worker that never yields is ended, and a new one answers the newest text",
}

/** Every check, for tests/suite/docs.js: a name with no answer fails there. */
export const checkNames = Object.values(N)

/** The whole run's deadline, under the caller's own timeout, so a hang still reports. */
const WATCHDOG_MS = 240000

const within = (what, ms, promise) => {
  let timer
  const late = new Promise((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`${what} took over ${ms} ms`)), ms)
  })
  return Promise.race([promise, late]).finally(() => clearTimeout(timer))
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// ---- The checker against the build ---------------------------------------------

/** Accepted with `--allow-panics` and refused without it. */
const PANICS = "const at = (xs: i32[], i: i32): i32 => xs[i]\nconsole.log(at([1], 0))\n"

const parity = async (record, builder, dist, bundle) => {
  const here = path.dirname(builder)
  const { createBuilder, createChecker, PAGE_FLAGS } = await import(
    pathToFileURL(path.join(here, "pipeline.mjs")).href
  )
  const asset = async (file) => {
    const at = path.join(dist, file)
    return fs.existsSync(at) ? new Uint8Array(fs.readFileSync(at)) : null
  }
  const compiler = await asset("nish.wasm")
  const check = await createChecker({ compiler, asset })
  const build = await createBuilder({ compiler, toolchain: await import(pathToFileURL(bundle).href), asset })
  const examples = path.join(here, "examples")
  const wrong = []
  let programs = 0
  let warned = 0
  for (const file of fs.readdirSync(examples).filter((entry) => entry.endsWith(".ts"))) {
    const text = fs.readFileSync(path.join(examples, file), "utf8")
    for (const [kind, source] of [
      ["as it is", text],
      ["broken", `${text}\nconst broken: i32 = "text"\n`],
    ]) {
      const program = { files: { "main.ts": source }, flags: PAGE_FLAGS }
      const checked = await check(program)
      const built = await build(program)
      const accepted = kind === "as it is"
      programs += 1
      warned += accepted ? checked.diagnostics.length : 0
      if (
        !same(checked.diagnostics, built.diagnostics) ||
        checked.stage !== "check" ||
        (checked.status === 0) !== accepted ||
        (built.wasm !== undefined) !== accepted ||
        checked.diagnostics.some((diagnostic) => diagnostic.severity === "error") === accepted
      ) {
        wrong.push({ file, kind, checked, built: { ...built, wasm: undefined } })
      }
    }
  }
  const strict = { files: { "main.ts": PANICS }, flags: [] }
  const [loose, checked, built] = [
    await check({ ...strict, flags: PAGE_FLAGS }),
    await check(strict),
    await build(strict),
  ]
  if (loose.status !== 0 || checked.status !== 1 || !same(checked.diagnostics, built.diagnostics)) {
    wrong.push({ file: "a panic site", loose, checked, built: { ...built, wasm: undefined } })
  }
  // An example with a warning is what shows an accepted program's are kept.
  record(N.same, programs > 0 && warned > 0 && wrong.length === 0, JSON.stringify({ programs, warned, wrong }))
}

// ---- The page's side, with our clock -------------------------------------------

/** An error at `line`:`column` of main.ts, or of `file`. */
const errorAt = (line, column, file = "main.ts") => ({ file, line, column, severity: "error" })

/** A live check over workers that answer only when told to. */
const harness = (createLiveCheck, options = {}) => {
  const workers = []
  const shown = []
  const live = createLiveCheck({
    start: () => {
      const worker = {
        sent: [],
        ended: false,
        postMessage: (message) => worker.sent.push(message),
        terminate: () => {
          worker.ended = true
        },
        says: (data) => worker.onmessage({ data }),
      }
      workers.push(worker)
      return worker
    },
    show: (diagnostics) => shown.push(diagnostics),
    ...options,
  })
  const type = (text, column = 1) =>
    live.edited({ files: { "main.ts": text }, flags: ["--allow-panics"], cursor: { line: 1, column } })
  /** Type `text` and let the check be sent. */
  const send = (text, column) => {
    type(text, column)
    mock.timers.tick(300)
  }
  return { live, workers, shown, type, send }
}

const answer = (id, diagnostics, ms = 10) => ({ type: "checked", id, ms, status: 0, diagnostics })

const liveChecks = (record, createLiveCheck) => {
  const all = (name, facts) => {
    const failed = facts.filter(([, ok]) => !ok).map(([what]) => what)
    record(name, failed.length === 0, failed.join("; "))
  }

  {
    const { workers, type } = harness(createLiveCheck)
    mock.timers.tick(5000)
    const before = workers.length
    type("a")
    mock.timers.tick(200)
    type("ab")
    mock.timers.tick(299)
    const typing = workers.length
    mock.timers.tick(1)
    all(N.pause, [
      ["no worker before an edit", before === 0],
      ["none while typing goes on", typing === 0],
      ["one after 300 ms", workers.length === 1],
      [
        "it is asked about the last text, with the page's flags",
        same(workers[0]?.sent, [{ id: 2, files: { "main.ts": "ab" }, flags: ["--allow-panics"] }]),
      ],
    ])
  }
  {
    const { workers, type, send } = harness(createLiveCheck)
    send("a")
    workers[0].says(answer(1, [], 400))
    type("ab")
    mock.timers.tick(799)
    const early = workers[0].sent.length
    mock.timers.tick(1)
    all(N.slower, [
      ["not at 799 ms", early === 1],
      ["at 800 ms", workers[0].sent.length === 2],
    ])
  }
  {
    const { workers, type, send } = harness(createLiveCheck)
    send("a")
    send("ab")
    workers[0].says({ type: "overtaken", id: 1, ms: 400 })
    type("abc")
    mock.timers.tick(799)
    const early = workers[0].sent.length
    mock.timers.tick(1)
    all(N.overtaken, [
      ["not at 799 ms", early === 2],
      ["at 800 ms", workers[0].sent.length === 3],
    ])
  }
  {
    // The browser's own setting, which Node's navigator does not have.
    Object.defineProperty(globalThis.navigator, "connection", {
      value: { saveData: true },
      configurable: true,
    })
    const { live, workers, send } = harness(createLiveCheck)
    send("a")
    mock.timers.tick(5000)
    const before = workers.length
    live.ran()
    mock.timers.tick(300)
    const after = workers[0]?.sent.length
    live.ran()
    mock.timers.tick(300)
    const again = workers[0]?.sent.length
    send("ab")
    delete globalThis.navigator.connection
    all(N.saver, [
      ["no worker before Run", before === 0],
      ["the text is checked after Run", after === 1],
      ["a second Run does not check it again", again === 1],
      ["and so is the next", workers[0]?.sent.length === 2],
    ])
  }
  {
    const { live, workers, shown, send } = harness(createLiveCheck)
    // The cursor is at the end of `conso`, columns 5 to 9.
    send("let conso = 1", 10)
    const [at, before, elsewhere, below] = [errorAt(1, 5), errorAt(1, 1), errorAt(1, 5, "b.ts"), errorAt(2, 5)]
    workers[0].says(answer(1, [at, before, elsewhere, below]))
    const held = shown.at(-1)
    live.moved({ line: 1, column: 5 })
    const inside = shown.length
    live.moved({ line: 1, column: 11 })
    const left = shown.at(-1)
    const other = harness(createLiveCheck)
    other.send("let conso = 1", 10)
    other.live.moved({ line: 2, column: 6 })
    other.workers[0].says(answer(1, [at]))
    const back = harness(createLiveCheck)
    back.send("let conso = 1", 10)
    back.workers[0].says(answer(1, [at]))
    back.live.moved({ line: 1, column: 4 })
    all(N.word, [
      ["held, and the others shown", same(held, [before, elsewhere, below])],
      ["still held as the cursor moves in the word", inside === 1],
      ["shown once it leaves", same(left, [at, before, elsewhere, below])],
      ["another line is outside the word", same(other.shown, [[at]])],
      ["so is the column before it", same(back.shown, [[], [at]])],
    ])
  }
  {
    /** What shows of an error at the word's start, column 5, with the cursor at `from` and then at `to`. */
    const across = (word, from, to, file = "main.ts") => {
      const { live, workers, shown } = harness(createLiveCheck)
      const files = { "main.ts": "", [file]: `let ${word} = 1` }
      live.edited({ files, flags: [], cursor: { line: 1, column: from }, file })
      mock.timers.tick(300)
      workers[0].says(answer(1, [errorAt(1, 5, file)]))
      live.moved({ line: 1, column: to })
      return shown
    }
    // A letter past ASCII, a combining mark, a digit past ASCII, and the two signs: columns 5 to 11.
    const word = "\u00f1e\u0301\u0663_$"
    all(N.whole, [
      ["held from inside to the end", same(across("conso", 7, 10), [[]])],
      ["and from the start to the end", same(across("conso", 5, 10), [[]])],
      ["any script, from its start", same(across(word, 5, 11), [[]])],
      ["and from its end", same(across(word, 11, 5), [[]])],
      ["shown past the end", across("conso", 7, 11).at(-1).length === 1],
      ["held in another file", same(across("conso", 10, 10, "b.ts"), [[]])],
    ])
  }
  {
    const { workers, shown, type } = harness(createLiveCheck)
    type("con", 4)
    mock.timers.tick(200)
    type("cons", 5)
    mock.timers.tick(300)
    workers[0].says(answer(2, [errorAt(1, 1)]))
    mock.timers.tick(699)
    const held = shown.at(-1)
    mock.timers.tick(1)
    all(N.rest, [
      ["held at 999 ms", same(held, [])],
      ["shown at 1 s", same(shown.at(-1), [errorAt(1, 1)])],
    ])
  }
  {
    const { workers, shown, type, send } = harness(createLiveCheck)
    send(" ")
    type("  ")
    workers[0].says(answer(1, [errorAt(1, 1)]))
    const old = shown.length
    mock.timers.tick(300)
    workers[0].says(answer(2, [errorAt(1, 2)]))
    all(N.stale, [
      ["the older answer is dropped", old === 0],
      ["the newer is shown", same(shown, [[errorAt(1, 2)]])],
    ])
  }
  {
    const { workers, shown, type, send } = harness(createLiveCheck)
    send(" ")
    workers[0].says({ type: "working", id: 1 })
    mock.timers.tick(1999)
    const running = !workers[0].ended && shown.length === 0
    mock.timers.tick(1)
    const cleared = same(shown, [[]])
    workers[0].says(answer(1, [errorAt(1, 1)]))
    workers[0].onerror()
    type("  ")
    mock.timers.tick(3999)
    const early = workers.length
    mock.timers.tick(1)
    all(N.limit, [
      ["runs at 1999 ms", running],
      ["ended at 2 s", workers[0].ended],
      ["the marks are cleared", cleared],
      ["a message from the ended worker is not heard", shown.length === 1],
      ["the pause is twice the limit", early === 1],
      ["a new worker is asked", same(workers[1]?.sent.map(({ id }) => id), [2])],
    ])
  }
  {
    const { workers, send } = harness(createLiveCheck)
    send(" ")
    workers[0].says({ type: "working", id: 1 })
    send("  ")
    mock.timers.tick(1700)
    const typing = harness(createLiveCheck)
    typing.send(" ")
    typing.workers[0].says({ type: "working", id: 1 })
    mock.timers.tick(1900)
    typing.type("  ")
    mock.timers.tick(100)
    all(N.resent, [
      ["the first is ended", workers[0].ended],
      ["the second text is sent again", same(workers[1]?.sent.map(({ id }) => id), [2])],
      ["a text still being typed is not", typing.workers[0].ended && typing.workers.length === 1],
    ])
  }
  {
    const { workers, send } = harness(createLiveCheck)
    send(" ")
    workers[0].says({ type: "working", id: 1 })
    mock.timers.tick(1500)
    workers[0].says({ type: "loading", id: 1 })
    mock.timers.tick(60000)
    const kept = !workers[0].ended
    workers[0].says({ type: "working", id: 1 })
    mock.timers.tick(2000)
    all(N.download, [
      ["a minute's download does not end it", kept],
      ["computing after it does", workers[0].ended],
    ])
  }
  {
    const { workers, shown, send } = harness(createLiveCheck)
    send(" ")
    workers[0].says({ type: "failed", id: 1, message: "no" })
    const failed = same(shown, [[]])
    send("  ")
    workers[0].onerror()
    const broke = same(shown, [[], []]) && workers[0].ended
    send("   ")
    workers[1]?.says(answer(3, [errorAt(1, 1)]))
    all(N.dead, [
      ["a failed check clears the marks", failed],
      ["so does a failed worker, which is ended", broke],
      ["the next text is answered by a new one", same(shown.at(-1), [errorAt(1, 1)])],
    ])
  }
}

// ---- The built worker, in Chromium ----------------------------------------------

/** A page of the playground's origin with nothing on it, and a worker that spins. */
const BLANK = "check-test.html"
const SPIN = "check-spin.js"
/** A library module every check reads. */
const SLOW = "std/sort.ts"

/** Run by the page: a check-worker.js that keeps what it says, and its answers one at a time. */
const inPage = () => {
  globalThis.open = () => {
    const worker = new Worker("./check-worker.js", { type: "module" })
    const said = []
    const waiting = new Map()
    worker.onmessage = ({ data }) => {
      said.push(data)
      if (data.type === "checked" || data.type === "failed") {
        waiting.get(data.id)?.(data)
      }
    }
    const ask = (id, files, flags = ["--allow-panics"]) =>
      new Promise((resolve) => {
        waiting.set(id, resolve)
        worker.postMessage({
          id,
          files: typeof files === "string" ? { "main.ts": files } : files,
          flags,
        })
      })
    return { said, ask }
  }
}

const BROKEN = 'const a: i32 = "text"\n'

const browserChecks = async (record, browser, url, example) => {
  /** Run `work` in a page of its own, with its own cache; what it asked the network for is `requests`. */
  const scene = async (name, work) => {
    const context = await browser.newContext()
    try {
      const requests = []
      context.on("request", (request) => requests.push(request.url().slice(url.length)))
      await context.route(`${url}${BLANK}`, (route) =>
        route.fulfill({ contentType: "text/html", body: "<!doctype html>" })
      )
      const page = await context.newPage()
      await page.addInitScript(inPage)
      await page.goto(`${url}${BLANK}`)
      const [ok, detail] = await within(name, 60000, work(page, requests, context))
      record(name, ok, JSON.stringify(detail))
    } catch (error) {
      record(name, false, error.stack ?? error)
    } finally {
      await context.close()
    }
  }
  /**
   * Every check reads `std/array.ts` and SLOW side by side. The first read of
   * `std/array.ts` fails, which fails its check, and each read of SLOW waits:
   * `held(n)` resolves, once the read has come, to what lets it go on.
   */
  const failBeside = async (context) => {
    const reads = [0, 1].map(() => {
      const read = {}
      read.came = new Promise((resolve) => {
        read.come = resolve
      })
      return read
    })
    let failed = false
    let next = 0
    await context.route(`${url}std/array.ts`, (route) => {
      const first = !failed
      failed = true
      return first ? route.abort() : route.continue()
    })
    await context.route(`${url}${SLOW}`, (route) => {
      reads[next]?.come(() => route.continue())
      next += 1
    })
    return { held: (n) => reads[n].came }
  }
  const wasm = (requests) => requests.filter((request) => request === "nish.wasm").length

  await Promise.all([
    scene(N.newest, async (page) => {
      const got = await page.evaluate(async () => {
        const { said, ask } = globalThis.open()
        /** Ten texts, `first` the first one's id, each with its error on line `id + 2`. */
        const ten = (first) => {
          let last
          for (let id = first; id < first + 10; id += 1) {
            last = ask(id, `const a: i32 = 1\n${"\n".repeat(id)}const b: i32 = "text"\n`)
          }
          return last
        }
        // The first ten arrive during the download, the second during a compile.
        await ten(1)
        await ten(11)
        // An answer to an older text would have been sent before this one's.
        await ask(21, "const a: i32 = 1\n")
        return {
          checked: said
            .filter(({ type }) => type === "checked")
            .map(({ id, diagnostics }) => [id, diagnostics.map(({ line }) => line)]),
          // The first text of each ten had started: its time is sent, and nothing else of it.
          overtaken: said
            .filter(({ type }) => type === "overtaken")
            .map(({ ms, ...rest }) => ({ ...rest, timed: ms > 0 })),
        }
      })
      return [
        same(got, {
          checked: [
            [10, [12]],
            [20, [22]],
            [21, []],
          ],
          overtaken: [1, 11].map((id) => ({ type: "overtaken", id, timed: true })),
        }),
        got,
      ]
    }),

    scene(N.toolchain, async (page, requests) => {
      const checked = await page.evaluate((text) => globalThis.open().ask(1, text), example)
      const library = requests.filter((request) => request.startsWith("std/"))
      const rest = requests.filter((request) => !request.startsWith("std/")).sort()
      return [
        checked.status === 0 && library.length > 0 && same(rest, [BLANK, "check-worker.js", "nish.wasm"].sort()),
        { checked, requests },
      ]
    }),

    scene(N.cached, async (page, requests) => {
      const ask = (text) => page.evaluate((source) => globalThis.open().ask(1, source), text)
      const one = await ask(BROKEN)
      // The worker does not wait for its copy to be kept, so this does. The loop
      // is the page's own: waitForFunction does not await an async predicate.
      await page.evaluate(async () => {
        while ((await caches.match("./nish.wasm")) === undefined) {
          await new Promise((resolve) => setTimeout(resolve, 20))
        }
      })
      const two = await ask(BROKEN)
      return [
        same(one.diagnostics, two.diagnostics) && two.diagnostics.length === 1 && wasm(requests) === 1,
        { one, two, requests },
      ]
    }),

    scene(N.recovers, async (page) => {
      const got = await page.evaluate(async (broken) => {
        const { ask } = globalThis.open()
        const depth = 60000
        return [
          await ask(1, `const a: i32 = ${"(".repeat(depth)}1${")".repeat(depth)}\n`),
          await ask(2, broken),
          await ask(3, "const a: i32 = 1\n"),
        ].map(({ status, diagnostics }) => [status, diagnostics.length])
      }, BROKEN)
      return [
        same(got, [
          [70, 0],
          [1, 1],
          [0, 0],
        ]),
        got,
      ]
    }),

    scene(N.cap, async (page) => {
      const got = await page.evaluate(async () => {
        const { ask } = globalThis.open()
        const comment = (length) => `//${"x".repeat(length - 2)}`
        const cap = 256 * 1024
        return [
          await ask(1, comment(cap)),
          await ask(2, comment(cap + 1)),
          await ask(3, { "main.ts": comment(cap), "b.ts": "x" }),
        ].map(({ type }) => type)
      })
      return [same(got, ["checked", "failed", "failed"]), got]
    }),

    scene(N.flags, async (page) => {
      const got = await page.evaluate(async (text) => {
        const { ask } = globalThis.open()
        return [await ask(1, text), await ask(2, text, [])].map(({ status }) => status)
      }, PANICS)
      return [same(got, [0, 1]), got]
    }),

    scene(N.pruned, async (page) => {
      const got = await page.evaluate(async () => {
        await caches.open("nish-playground-old")
        await caches.open("another-page")
        await globalThis.open().ask(1, "const a: i32 = 1\n")
        return (await caches.keys()).map((name) => name.replace(/^nish-playground-(?!old$).+/, "this build"))
      })
      return [same(got.sort(), ["another-page", "this build"]), got]
    }),

    scene(N.missing, async (page, requests) => {
      const got = await page.evaluate(
        async (text) => {
          const { ask } = globalThis.open()
          return [await ask(1, text), await ask(2, text)]
        },
        'import { nope } from "nish/nope"\nconsole.log(nope)\n'
      )
      const asked = requests.filter((request) => request === "std/nope.ts").length
      return [
        asked === 1 && got.every(({ status, diagnostics }) => status === 1 && diagnostics[0]?.file === "main.ts"),
        { asked, got },
      ]
    }),

    scene(N.refused, async (page, _requests, context) => {
      let asked = 0
      await context.route(`${url}std/map.ts`, (route) => {
        asked += 1
        return asked === 1 ? route.fulfill({ status: 503, body: "" }) : route.continue()
      })
      const got = await page.evaluate(
        async (text) => {
          const { ask } = globalThis.open()
          const first = await ask(1, text)
          // Time for a refusal wrongly kept to reach the cache, which the worker does not wait for.
          await new Promise((resolve) => setTimeout(resolve, 500))
          return [first, await ask(2, text)].map(({ type, status = null }) => [type, status])
        },
        'import { getOrInsert } from "nish/map"\n'
      )
      return [asked === 2 && same(got, [["failed", null], ["checked", 0]]), { asked, got }]
    }),

    scene(N.retries, async (page, requests, context) => {
      let refused = 0
      await context.route(`${url}nish.wasm`, (route) => {
        refused += 1
        return refused === 1 ? route.abort() : route.continue()
      })
      const got = await page.evaluate(async (broken) => {
        const { ask } = globalThis.open()
        return [await ask(1, broken), await ask(2, broken)].map(({ type }) => type)
      }, BROKEN)
      return [same(got, ["failed", "checked"]), { got, requests }]
    }),

    scene(N.late, async (page, _requests, context) => {
      const { held } = await failBeside(context)
      await page.evaluate(async () => {
        globalThis.worker = globalThis.open()
        await globalThis.worker.ask(1, "const a: i32 = 1\n")
      })
      const read = context.waitForEvent("requestfinished", (request) => request.url() === `${url}${SLOW}`)
      await (await held(0))()
      await read
      const said = await page.evaluate(async () => {
        await new Promise((resolve) => setTimeout(resolve, 500))
        return globalThis.worker.said.map(({ type }) => type)
      })
      return [said.at(-1) === "failed", said]
    }),

    scene(N.behind, async (page, _requests, context) => {
      const { held } = await failBeside(context)
      await page.evaluate(async () => {
        globalThis.worker = globalThis.open()
        await globalThis.worker.ask(1, "const a: i32 = 1\n")
        globalThis.second = globalThis.worker.ask(2, "const a: i32 = 1\n")
      })
      const last = () =>
        page.evaluate(async () => {
          await new Promise((resolve) => setTimeout(resolve, 500))
          const { type, id } = globalThis.worker.said.at(-1)
          return [type, id]
        })
      const [first, second] = [await held(0), await held(1)]
      const got = [await last()]
      await first()
      got.push(await last())
      await second()
      got.push(await page.evaluate(async () => [(await globalThis.second).type, 2]))
      return [
        same(got, [
          ["loading", 2],
          ["loading", 2],
          ["checked", 2],
        ]),
        got,
      ]
    }),
  ])
  // These two hold the page to its 2 s, so they do not share the machine with the rest.
  await Promise.all([
    scene(N.slow, async (page, _requests, context) => {
      const delay = 3500
      let slowed = 0
      await context.route(`${url}std/map.ts`, async (route) => {
        slowed += 1
        await new Promise((resolve) => setTimeout(resolve, delay))
        await route.continue()
      })
      const got = await page.evaluate(async () => {
        const { createLiveCheck } = await import(new URL("check-worker.js", location.href).href)
        let started = 0
        let ms
        const shown = await new Promise((resolve) => {
          createLiveCheck({
            start: () => {
              started += 1
              const worker = new Worker("./check-worker.js", { type: "module" })
              worker.addEventListener("message", ({ data }) => {
                ms = data.ms ?? ms
              })
              return worker
            },
            show: resolve,
          }).edited({
            files: {
              "main.ts":
                '\nimport { getOrInsert } from "nish/map"\nimport { Pair } from "nish/pair"\nconst a: i32 = "text"\n',
            },
            flags: ["--allow-panics"],
            cursor: { line: 1, column: 1 },
          })
        })
        return { started, ms, lines: shown.map(({ severity, line }) => [severity, line]) }
      })
      return [
        slowed === 1 && got.started === 1 && got.ms < delay && got.lines.some((at) => same(at, ["error", 4])),
        { slowed, ...got },
      ]
    }),

    scene(N.ended, async (page, _requests, context) => {
      await context.route(`${url}${SPIN}`, (route) =>
        route.fulfill({
          contentType: "text/javascript",
          body: 'onmessage = ({ data }) => { postMessage({ type: "working", id: data.id }); for (;;); }',
        })
      )
      const got = await page.evaluate(
        async ([spin, broken]) => {
          const { createLiveCheck } = await import(new URL("check-worker.js", location.href).href)
          const scripts = [spin, "check-worker.js"]
          let live
          const edit = (text) =>
            live.edited({ files: { "main.ts": text }, flags: [], cursor: { line: 1, column: 1 } })
          const shown = await new Promise((resolve) => {
            live = createLiveCheck({
              start: () => new Worker(`./${scripts.shift()}`, { type: "module" }),
              show: resolve,
            })
            edit("\n")
            // Sent behind the check that spins, so it is the text sent again.
            setTimeout(() => edit(`\n${broken}`), 1000)
          })
          return { left: scripts.length, lines: shown.map(({ line }) => line) }
        },
        [SPIN, BROKEN]
      )
      return [same(got, { left: 0, lines: [2] }), got]
    }),
  ])
}

/** Serve `dist` on a port of the system's choosing: `url` resolves to its address. */
export const serve = (builder, dist) => {
  const server = spawn(process.execPath, [builder, "--serve", "--port", "0", "--out", dist], {
    stdio: ["ignore", "pipe", "inherit"],
  })
  const url = new Promise((resolve, reject) => {
    let said = ""
    server.stdout.on("data", (chunk) => {
      said += chunk
      const at = /http:\/\/127\.0\.0\.1:\d+\//.exec(said)
      if (at !== null) {
        resolve(at[0])
      }
    })
    server.on("exit", (code) => reject(new Error(`the server ended with ${code}: ${said}`)))
  })
  return { url, stop: () => server.kill() }
}

const run = async (builder, dist, bundle) => {
  const results = []
  const record = (name, ok, detail) => results.push({ name, ok, detail: ok ? "" : String(detail) })
  let server = null
  let browser = null
  const watchdog = setTimeout(() => {
    record("the live check's checks end in time", false, `after ${results.at(-1)?.name ?? "nothing"}`)
    fs.writeSync(1, JSON.stringify(results))
    server?.stop()
    process.exit(1)
  }, WATCHDOG_MS)
  try {
    const { createLiveCheck } = await import(
      pathToFileURL(path.join(path.dirname(builder), "worker", "check.mjs")).href
    )
    mock.timers.enable({ apis: ["setTimeout"] })
    try {
      liveChecks(record, createLiveCheck)
    } finally {
      mock.timers.reset()
    }
    await parity(record, builder, dist, bundle)
    server = serve(builder, dist)
    const url = await within("the server's address", 30000, server.url)
    const { chromium } = createRequire(path.join(path.dirname(builder), "package.json"))("playwright")
    browser = await chromium.launch()
    const example = path.join(path.dirname(builder), "examples", "json.ts")
    await browserChecks(record, browser, url, fs.readFileSync(example, "utf8"))
  } catch (error) {
    record("the live check's checks run", false, error.stack ?? error)
  } finally {
    await browser?.close().catch(() => {})
    server?.stop()
    clearTimeout(watchdog)
    process.stdout.write(JSON.stringify(results))
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [builder, dist, bundle] = process.argv.slice(2)
  await run(path.resolve(builder), path.resolve(dist), path.resolve(bundle))
}
