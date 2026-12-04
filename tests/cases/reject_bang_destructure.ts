// A destructuring's right-hand side keeps its `!`, which is checked as
// anywhere else: on a nullable local it asserts what nothing proves.
class Point {
  x: i32 = 0
  y: i32 = 0
}

const pick = (on: boolean): Point | null => (on ? new Point() : null)

export const main = (): void => {
  const p = pick(false)
  const { x } = p!
  console.log(x)
}
