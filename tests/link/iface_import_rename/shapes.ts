export interface Size {
  w: i32
  h: i32
}

export const area = (s: Size): i32 => s.w * s.h
export const square = (side: i32): Size => ({ w: side, h: side })
