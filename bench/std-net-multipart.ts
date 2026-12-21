// multipart/form-data (std/net/multipart.ts) under an instruction count, with
// the shape of its one caller, the `POST /upload` handler of
// bench/web-frameworks/nish/http-server/server.ts: `n` rounds that each read
// one body of three parts (two fields and a file) with a fresh MultipartReader
// over default MultipartLimits, checking `name`, `filename`, `dataStart` and
// `dataLength` as the handler does, then ask multipartPartCount,
// multipartFieldData and multipartFieldFilename of the same body. It prints a
// sum over what it read.
import { httpFieldBytes } from "nish/net/http-fields"
import {
  MULTIPART_END,
  MULTIPART_PART,
  MultipartLimits,
  MultipartReader,
  multipartFieldData,
  multipartFieldFilename,
  multipartPartCount,
} from "nish/net/multipart"

const CRLF: string = "\r\n"
const BOUNDARY: string = "----nishFormBoundary7MA4YWxkTrZu0gW"

/** A form with a title, a tag and one uploaded file. */
const form = (): string =>
  `--${BOUNDARY}${CRLF}Content-Disposition: form-data; name="title"${CRLF}${CRLF}A report${CRLF}--${BOUNDARY}${CRLF}Content-Disposition: form-data; name="tag"${CRLF}${CRLF}quarterly${CRLF}--${BOUNDARY}${CRLF}Content-Disposition: form-data; name="file"; filename="report.csv"${CRLF}Content-Type: text/csv${CRLF}${CRLF}id,name,count${CRLF}1,widget,12${CRLF}2,gadget,7${CRLF}3,sprocket,40${CRLF}--${BOUNDARY}--${CRLF}`

export const main = (): i32 => {
  const n: i32 = 5000 // bench:n
  const body: u8[] = httpFieldBytes(form())
  const length: i32 = toI32(body.length)
  let sum: u64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const reader = new MultipartReader(body, length, BOUNDARY, new MultipartLimits())
    let files: i32 = 0
    let code: i32 = reader.next()
    while (code === MULTIPART_PART) {
      const filename: string | null = reader.filename
      if (filename !== null && toI32(filename.length) > 0 && reader.name === "file") {
        files = files + 1
        sum += toU64(toI64(reader.dataStart)) + toU64(toI64(reader.dataLength))
      }
      sum += toU64(reader.name.length) + toU64(reader.contentType.length)
      code = reader.next()
    }
    if (code !== MULTIPART_END || files !== 1) {
      return 1
    }
    if (round % 4 === 0) {
      sum += toU64(toI64(multipartPartCount(body, BOUNDARY)))
      const tag: u8[] | null = multipartFieldData(body, BOUNDARY, "tag")
      sum += tag === null ? 0 : toU64(tag.length)
      const name: string | null = multipartFieldFilename(body, BOUNDARY, "file")
      sum += name === null ? 0 : toU64(name.length)
    }
  }
  console.log(`${sum}`)
  return 0
}
