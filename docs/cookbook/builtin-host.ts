export const main = (): number => {
  const out = "build/out"
  if (!isDirectorySync(out) && mkdirSync(out).isErr()) {
    panic(`cannot create ${out}`)
  }
  console.log(`${process.platform} ${process.arch}`)
  return 0
}
