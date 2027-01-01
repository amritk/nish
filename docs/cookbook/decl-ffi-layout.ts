declare class Header implements CPacked {
  kind: u8
  length: u32
}
declare class Flags {
  ready: CBits<u32, 1>
  mode: CBits<u32, 3>
}

export const main = (): i32 => {
  const header = new Header()
  header.length = 7
  const flags = new Flags()
  flags.mode = 5
  return toI32(header.length + flags.mode)
}
