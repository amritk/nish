export const main = (): number => {
  if (mkdirSync("build/out").isErr()) {
    panic("cannot create build/out")
  }
  const argv: string[] = ["bash", "scripts/build.sh", "app.ll"]
  return spawnSync(argv)
}
