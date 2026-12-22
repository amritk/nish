// bench/json-views as a Cloudflare Worker, deployed from a built bundle
// (bundle.mjs) with its wrangler.jsonc. One request runs one row:
//
//   GET /row?mode=strict&size=1000&reader=readAll&rounds=7&target=60
//
// and answers it as JSON, with the isolate's `navigator.userAgent` and the
// tick cost. run.mjs --worker <url> walks every row.
//
// A deployed Worker's clock moves only at I/O (developers.cloudflare.com/
// workers/reference/security-model), so every clock read waits on a zero
// timer first, and `measureTick` takes what an empty tick-to-tick interval
// reads off each sample. The run needs a paid plan: one row is seconds of CPU.
import coerceWasm from "./coerce.wasm"
import { makeSides, measureTick, runRow } from "./harness.mjs"
import { loadSync } from "./orders.mjs"
import * as side0 from "./side-0.mjs"
import * as side1 from "./side-1.mjs"
import * as side2 from "./side-2.mjs"
import * as side3 from "./side-3.mjs"
import * as side4 from "./side-4.mjs"
import * as side5 from "./side-5.mjs"
import strictWasm from "./strict.wasm"

const sidecode = [side0, side1, side2, side3, side4, side5]
const modules = { strict: strictWasm, coerce: coerceWasm }
const now = () => Date.now()
const tick = () => scheduler.wait(0)
const sidesFor = {}

export default {
  async fetch(request) {
    const url = new URL(request.url)
    if (url.pathname !== "/row") return new Response("GET /row?mode=&size=&reader=&rounds=&target=\n", { status: 404 })
    const q = (name, def) => url.searchParams.get(name) ?? def
    const mode = q("mode", "strict")
    if (!(mode in modules)) return new Response(`unknown mode ${mode}\n`, { status: 400 })
    try {
      // The sides persist across requests in one isolate, so later rows run warm
      // code, as a long-lived Worker would.
      sidesFor[mode] ??= makeSides({ mode, sidecode, modules: [modules[mode], modules[mode], modules[mode]], loadSync })
      const tickCost = await measureTick({ now, tick })
      const row = await runRow({
        sides: sidesFor[mode],
        mode,
        size: Number(q("size", "1000")),
        reader: q("reader", "readAll"),
        rounds: Number(q("rounds", "7")),
        targetMs: Number(q("target", "60")),
        now,
        tick,
        tickCost,
      })
      return Response.json({ env: { where: "cloudflare-worker", ua: navigator.userAgent, colo: request.cf?.colo ?? null }, row })
    } catch (e) {
      return new Response(`${e.stack ?? e}\n`, { status: 500 })
    }
  },
}
