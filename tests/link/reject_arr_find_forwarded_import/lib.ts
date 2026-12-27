export interface P {
  x: i32
}

export const search = (ps: readonly P[], pred: (p: P) => boolean): i32 => {
  const hit = ps.find(pred)
  return hit === undefined ? 0 : hit.x
}
