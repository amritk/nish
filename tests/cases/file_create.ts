// A file written a part at a time through the handle `fileCreate` answers: a
// builder written and cleared on each pass, a range of bytes after it, and the
// close `using` makes on the way out of `save`, which every early return takes
// too. The 5,000 opens end in `EMFILE` if one of them is left open.
import { fileCreate } from "nish:fs"
import { builder } from "nish:string"

const PATH: string = "build/test/file_create.txt"

const save = (path: string, lines: i32): Result<i32, i32> => {
  using file = fileCreate(path).orReturn()
  const out = builder()
  for (let i: i32 = 0; i < lines; i++) {
    out.append(`line ${i}\n`)
    file.write(out).orReturn()
    out.clear()
  }
  const tail: u8[] = [120, 111, 107, 10, 120]
  file.writeBytes(tail, 1, 4).orReturn()
  return Ok(lines)
}

export const main = (): i32 => {
  const first = save(PATH, 3)
  console.log(first.ok ? `lines: ${first.value}` : `error: ${first.error}`)
  const text = readFileSync(PATH)
  console.log(text.ok ? text.value : `unread: ${text.error}`)
  // The file is emptied by the next open, not written over.
  const second = save(PATH, 0)
  const short = readFileSync(PATH)
  console.log(second.ok && short.ok && short.value === "ok\n" ? "emptied first" : "kept old bytes")
  // No directory, a directory, no name, and a NUL: each the errno, positive.
  for (const path of ["build/test/no-such-dir/out.txt", "build/test", "", "build/test/file_create\0.txt"]) {
    const gone = save(path, 1)
    console.log(gone.ok ? "opened" : `errno ${gone.error}`)
  }
  let saved: i32 = 0
  for (let i: i32 = 0; i < 5000; i++) {
    if (save(PATH, 1).ok) {
      saved++
    }
  }
  console.log(`saved ${saved}`)
  return 0
}
