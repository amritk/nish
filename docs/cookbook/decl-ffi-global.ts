declare const limit: i32
declare let level: i32
declare function reload(): void

export const main = (): i32 => {
  level = limit
  reload()
  return level
}
