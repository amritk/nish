/**
 * std-net-static: a cached file answered through `std/net/static.ts`, with no
 * connection around it.
 *
 * A directory holds `page.html` and the smaller `page.html.br` beside it. Each
 * of the `n` rounds plans two GETs, one whose `Accept-Encoding` takes `br` and
 * one that sends none, builds the response fields, reads the body bytes out of
 * the cache and closes the file. So a round is what a request costs `serve`
 * between its parsed head and its first written byte: the path decoded, the
 * file and its sibling resolved under the root, opened and measured, and the
 * cache searched.
 *
 * The root is one fixed directory under `/tmp`, because resolving a path costs
 * more the deeper it is, and a count must not depend on where the checkout is.
 * Both files are written on every run, so the first run counts like the rest.
 */
import { httpFieldBytes } from "nish/net/http-fields"
import { StaticFiles, StaticLimits } from "nish/net/static"
import { mkdirSync, writeFileSync } from "nish:fs"

const ROOT: string = "/tmp/nish-bench-static"
const HEAD: string = "GET /page.html HTTP/1.1\r\naccept-encoding: br;q=1, gzip;q=0.8\r\n\r\n"

/** `size` bytes of `value`. */
const filled = (size: i32, value: u8): u8[] => {
  const bytes: u8[] = new Array<u8>(size)
  bytes.fill(value)
  return bytes
}

/** What one GET of `/page.html` sent: its status, coding, field bytes and body bytes, added up. */
const answer = (files: StaticFiles, head: u8[], coded: boolean): i32 => {
  // Offsets into `HEAD`: 42 to 60 is the `accept-encoding` value, 4 to 14 the path.
  files.acceptStart = coded ? 42 : -1
  files.acceptEnd = coded ? 60 : -1
  const status: i32 = files.staticPlan(head, 4, 14, true, false)
  let sum: i32 = status + enumOrdinal(files.coding)
  const names: u8[][] = []
  const values: u8[][] = []
  files.staticFields(status, names, values)
  for (const value of values) {
    sum += toI32(value.length)
  }
  const got: i32 = files.staticFill(files.from)
  const slot: i32 = files.slot
  if (slot >= 0 && slot < toI32(files.bytes.length)) {
    const body: u8[] = files.bytes[slot]
    if (got > 0 && got <= toI32(body.length)) {
      sum += got + toI32(body[got - 1])
    }
  }
  files.staticClose()
  return sum
}

export const main = (): i32 => {
  const n: i32 = 1000 // bench:n
  // The directory stays between runs, so an error here is most often that it exists.
  mkdirSync(ROOT).isOk()
  const page: boolean = writeFileSync(ROOT + "/page.html", filled(4096, 112)).isOk()
  const small: boolean = writeFileSync(ROOT + "/page.html.br", filled(512, 98)).isOk()
  if (!page || !small) {
    console.log("std-net-static: cannot write its files under " + ROOT)
    return 1
  }
  const files = new StaticFiles(ROOT, new StaticLimits())
  const head: u8[] = httpFieldBytes(HEAD)
  let sum: i32 = 0
  for (let round: i32 = 0; round < n; round++) {
    sum = (sum + answer(files, head, true) + answer(files, head, false)) % 1000003
  }
  console.log(`${sum}`)
  return 0
}
