import { Counter, viaArrow, viaFunction } from "./counter"

export const main = (): void => {
  const counter = new Counter()
  console.log(`${counter.start} ${viaArrow()} ${viaFunction()}`)
}
