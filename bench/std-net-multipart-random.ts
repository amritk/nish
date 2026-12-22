// Writing a multipart/form-data body (std/net/multipart.ts's MultipartWriter
// and std/net/multipart-random.ts) under an instruction count: `n` rounds that
// each draw a boundary, add two fields and a 2,048 octet file, finish the body
// and ask for its Content-Type. One round in four starts from a boundary the
// file holds, so multipartFinish draws another. It prints a sum of lengths,
// which no boundary moves.
//
// The boundaries differ from run to run, and the count hardly does. No drawn
// character needs quoting, no field holds a `-`, and the file holds one run of
// them, so every comparison but the ones that classify a boundary's 32
// characters is the same each time.
import { httpFieldBytes } from "nish/net/http-fields"
import { multipartFinish, multipartWriter } from "nish/net/multipart-random"

/** The boundary the file holds, for the rounds that must draw another. */
const HELD: string = "held-by-the-file"

export const main = (): i32 => {
  const n: i32 = 2000 // bench:n
  const rows: string[] = []
  for (let k: i32 = 0; k < 144; k++) {
    rows.push("id,name,count\n")
  }
  const file: u8[] = httpFieldBytes(`${rows.join("")}--${HELD}\n1,widget,120\n`)
  let sum: u64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const drawn = multipartWriter()
    if (drawn.isErr()) {
      return 1
    }
    const form = drawn.value
    form.field("title", "A report")
    form.field('a "quoted" tag', "quarterly")
    if (form.file("file", "report.csv", "text/csv", file) !== 0) {
      return 1
    }
    if (round % 4 === 0) {
      form.boundary = HELD
    }
    const body = multipartFinish(form)
    if (body.isErr()) {
      return 1
    }
    sum += toU64(body.value.length) + toU64(form.contentType().length)
  }
  console.log(`${sum}`)
  return 0
}
