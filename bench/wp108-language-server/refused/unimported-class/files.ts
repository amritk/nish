export class Found {
  pos: i32 = 0
}

export const ask = (look: (found: Found) => void): i32 => {
  const found = new Found()
  look(found)
  return found.pos
}
