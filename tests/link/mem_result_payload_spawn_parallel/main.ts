// A `Result` handed straight to a spawned function: the thread reads the payload
// while the function that spawned it goes on, so the payload must live until the
// scope joins. `start` overwrites its own arena meanwhile, which would show a
// release that came too early, and `tests/run.js` runs the program under the
// address sanitizer too.
import { scope } from "nish/threads";

const churn = (n: i32): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${n} ${i}`);
  }
  return junk.length;
};

const matches = (r: Result<string, i32>): i32 => {
  let good = 0;
  for (let i = 0; i < 2000; i++) {
    if (r.isOk() && r.value === "the payload of the file") {
      good++;
    }
  }
  return good;
};

const start = (path: string): i32 => {
  const good = new Array<i32>(2);
  let junk = 0;
  {
    using s = scope();
    s.spawn(matches, readFileSync(path), good, 0);
    s.spawn(matches, readFileSync(path), good, 1);
    for (let i = 0; i < 20; i++) {
      junk += churn(i);
    }
  }
  return junk + good[0] + good[1];
};

export const main = (): i32 => {
  const path = "build/mem_result_payload_spawn_parallel.txt";
  mkdirSync("build").isOk();
  writeFileSync(path, "the payload of the file").isOk();
  console.log(`${start(path)} ${start(path)}`);
  return 0;
};
