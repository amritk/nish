export const main = (): number => {
  if (writeFileSync("out.txt", "hello\n").isErr()) {
    return 1
  }
  if (appendFileSync("out.txt", "world\n").isErr()) {
    return 1
  }
  const text = readFileSync("out.txt")
  if (text.isErr()) {
    console.error(`cannot read out.txt: errno ${text.error}`)
    return 1
  }
  console.log(text.value.length)
  return 0
}
