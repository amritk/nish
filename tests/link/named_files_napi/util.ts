// Not named on the command line. An addon can describe neither export, and is
// asked to describe neither.
declare class Packet {
  tag: i32
  size: i32
}

export const packetOf = (tag: i32): Packet => {
  const p = new Packet()
  p.tag = tag
  p.size = tag * 2
  return p
}

export const sizeOf = (p: Packet): i32 => p.size

export function area(side: f64): f64
export function area(width: f64, height: f64): f64
export function area(width: f64, height: f64 = -1): f64 {
  return height < 0 ? width * width : width * height
}
