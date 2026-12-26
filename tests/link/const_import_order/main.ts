import { doubled, LIMIT } from "./limits"
const TOP: i32 = LIMIT + 1

export const main = (): void => {
  console.log(`${TOP} ${doubled(TOP)}`)
}
