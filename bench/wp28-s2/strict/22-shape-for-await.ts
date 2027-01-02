// Shape: a `for await` loop.
export const main = async (): Promise<i32> => {
  const numbers: i32[] = [1, 2]
  let total = 0
  for await (const n of numbers) {
    total += n
  }
  console.log(total)
  return 0
}
