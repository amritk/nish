import { Region, enter, enterWith, free, regionWith } from "nish:region"

const open = (tag: i32): string[] => {
  const parts: string[] = []
  parts.push(`// tag ${tag}\n`)
  return parts
}

const add = (parts: string[], operation: i32): i32 => {
  parts.push(`export const call${operation} = () => send(${operation})\n`)
  return parts.length
}

// `enter` cannot answer a string, so the file is written inside the region.
const save = (parts: string[]): i32 => {
  const wrote = writeFileSync("barrel.ts", parts.join(""))
  return wrote.isErr() ? wrote.error : 0
}

export const generate = (tag: i32, operations: i32): i32 => {
  const target: Region<string[]> = regionWith(tag, open)
  for (let i = 0; i < operations; i++) {
    enterWith(target, i, add)
  }
  const code = enter(target, save)
  free(target)
  return code
}
