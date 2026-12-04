// A `--sandbox` program granted everything it does: tests/run.js runs `<exe>
// <dir>` with and without `--sandbox` and holds the two to one stdout.
export const main = (): number => {
  const file = `${process.argv[1]}/granted.txt`
  if (writeFileSync(file, "written and read back").isErr()) return 1
  console.log(readFileSync(file).unwrapOr(""))
  console.log(`child ${spawnSync(["true"])}`)
  console.log(`cpus ${availableParallelism() > 0}`)
  return 0
}
