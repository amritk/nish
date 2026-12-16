// `spawnSyncTo`: `spawnSync` with each stream sent to a file, which is what
// comparing a child's output against a golden needs — `spawnSync` answers a
// status and the output is gone.
export const main = (): number => {
  mkdirSync("build").isOk();
  const dir = "build/io_spawn_to";
  mkdirSync(dir).isOk();
  const out = `${dir}/out.txt`;
  const err = `${dir}/err.txt`;

  const status = spawnSyncTo(["sh", "-c", "echo to-stdout; echo to-stderr >&2; exit 3"], out, err);
  const capturedRead = readFileSync(out);
  const diagnosticRead = readFileSync(err);
  if (capturedRead.isErr() || diagnosticRead.isErr()) {
    console.log("nothing captured");
    return 1;
  }
  const captured = capturedRead.value;
  const diagnostic = diagnosticRead.value;
  console.log(`${status}: ${captured.substring(0, captured.length - 1)} / ${diagnostic.substring(0, diagnostic.length - 1)}`);

  // Created or truncated, never appended: the second run must not find the first
  // run's bytes in front of its own.
  spawnSyncTo(["sh", "-c", "echo second"], out, err);
  const againRead = readFileSync(out);
  if (againRead.isErr()) {
    console.log("nothing captured twice");
    return 1;
  }
  const again = againRead.value;
  console.log(`again: ${again.substring(0, again.length - 1)}`);
  return 0;
};
