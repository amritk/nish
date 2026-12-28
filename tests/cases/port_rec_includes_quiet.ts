// WP33 NL8003, the quiet side for `includes`: it compares records and keeps
// none, so a record handed to a function that only searches for it was never
// copied, and a write to it afterwards reads the same in both.
interface Rec {
  x: i32
}

const has = (ps: Rec[], p: Rec): boolean => ps.includes(p)

export const main = (): void => {
  const ps: Rec[] = [{ x: 1 }]
  const p: Rec = { x: 1 }
  console.log(has(ps, p))
  p.x = 2
  console.log(ps[0].x)
  console.log(p.x)
}
