// One generated file per call. `parts` is `writeModule`'s own and the text
// `join` answers goes no further than the file, so the function answers a
// number and lets no allocation out: `generate`'s loop keeps its per-pass
// release, however many files it writes.
const writeModule = (path: string, name: string, fields: i32): i32 => {
  const parts: string[] = []
  parts.push(`export interface ${name} {\n`)
  for (let i = 0; i < fields; i++) {
    parts.push(`  field${i}: string\n`)
  }
  parts.push("}\n")
  const wrote = writeFileSync(path, parts.join(""))
  return wrote.isErr() ? wrote.error : 0
}

export const generate = (dir: string, files: i32): i32 => {
  for (let i = 0; i < files; i++) {
    const code = writeModule(`${dir}/model${i}.ts`, `Model${i}`, 1 + (i % 9))
    if (code !== 0) {
      return code
    }
  }
  return 0
}
