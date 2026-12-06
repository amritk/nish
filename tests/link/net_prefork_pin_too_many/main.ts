// `pin` with more workers than CPUs is refused: a worker past the last CPU
// would be pinned nowhere and, steered, handed no connection. The CPU count
// is the machine's, so on Linux `preforkWith` says on stderr
//
//     nish/net/prefork: pin with <n + 1> workers on <n> CPUs
//
// and answers `PREFORK_SPAWN_FAILED` before it starts anything. The program
// prints that it was answered and exits 0, which the refusal's old panic,
// exiting 1 before the second line, cannot. Elsewhere `pin` is a no-op that
// says so, so the program prints the same line itself to keep one expected
// output. The link harness compares stdout and the exit code only, so the
// stderr message is named here rather than pinned.
import { availableParallelism, platform } from "nish:process";
import { PREFORK_SPAWN_FAILED, PreforkConfig, preforkWith } from "nish/net/prefork";

export const main = (): i32 => {
  const config = new PreforkConfig();
  config.pin = true;
  config.workers = availableParallelism() + 1;
  console.log("one pinned worker more than the CPUs");
  if (platform !== "linux") {
    console.log("answered PREFORK_SPAWN_FAILED");
    return 0;
  }
  const answered: i32 = preforkWith(process.argv, config);
  if (answered !== PREFORK_SPAWN_FAILED) {
    console.log(`answered ${answered}`);
    return 1;
  }
  console.log("answered PREFORK_SPAWN_FAILED");
  return 0;
};
