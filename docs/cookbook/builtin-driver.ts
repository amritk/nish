export const main = (): number => {
  const cases = readdirSync("tests/cases")
  if (cases.isErr()) {
    panic("cannot list tests/cases")
  }
  const started = monotonicNanos()
  const status = spawnSyncTo(["sh", "-c", "echo hello"], "build/out.txt", "")
  console.log(`${cases.value.length} cases, status ${status}, ${monotonicNanos() - started} ns`)
  return 0
}
