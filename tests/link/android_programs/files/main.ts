// A file written, appended to, read back, renamed and listed under the
// directory the first argument names, and the answer for one that is missing.
import { appendFileSync, mkdirSync, readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "nish:fs"

export const main = (): i32 => {
  const args = process.argv
  if (args.length < 2) {
    return 2
  }
  const dir = `${args[1]}/made`
  mkdirSync(dir).expect("mkdir")
  writeFileSync(`${dir}/a.txt`, "one\n").expect("write")
  appendFileSync(`${dir}/a.txt`, "two\n").expect("append")
  renameSync(`${dir}/a.txt`, `${dir}/b.txt`).expect("rename")
  const names = readdirSync(dir).expect("list")
  console.log(`${names.length} ${names.join(",")}`)
  console.log(readFileSync(`${dir}/b.txt`).expect("read"))
  unlinkSync(`${dir}/b.txt`).expect("unlink")
  const gone = readFileSync(`${dir}/b.txt`)
  console.log(gone.isErr() ? `gone: ${gone.error}` : "still there")
  return 0
}
