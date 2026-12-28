// The desktop half of `nish/host/save` (std/host/save.ts) over real files: runs
// tests/link/std_host_save's program, named on the command line, in a data
// folder of its own for each check, and looks at what it printed and at what is
// on the disk. The program's arguments are the save's name and then steps, which
// its own header lists. Prints `ok <name>` or `not ok <name>\t<detail>` per check
// and `checks: <n>` at the end; tests/run.js's `host-save` section pins the count.
// A second argument, refuse.c built as a library, adds the checks of a disk that
// refuses part of a write.
//
// No check here needs a user who is not root: what cannot be written is a file
// where a folder should be, which stops root too.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const program = path.resolve(process.argv[2]);
/** refuse.c built as a library to preload, or undefined where it cannot be. */
const refuse = process.argv[3];
const MOST = 16384;

let count = 0;
let failed = 0;
const eq = (name, got, want) => {
  const g = JSON.stringify(got);
  const w = JSON.stringify(want);
  count++;
  if (g !== w) {
    failed++;
  }
  console.log(g === w ? `ok ${name}` : `not ok ${name}\tgot ${g?.slice(0, 200)}, want ${w?.slice(0, 200)}`);
};

const root = fs.mkdtempSync(path.join(os.tmpdir(), "nish-save-"));
let homes = 0;
/** A user with nothing saved: the environment to run in, and where the save called `name` goes. */
const user = (name = "my-game") => {
  const home = path.join(root, `home-${homes++}`);
  fs.mkdirSync(home);
  const mac = process.platform === "darwin";
  const data = mac ? path.join(home, "Library", "Application Support") : path.join(home, "data");
  const env = mac ? { HOME: home } : { HOME: home, XDG_DATA_HOME: data };
  const folder = path.join(data, "nish", name);
  return { home, data, env, folder, file: path.join(folder, "save.txt") };
};
/** Runs the program: the lines it printed, or how it ended when that was not with 0. */
const run = (env, ...args) => {
  // A pipe opened to be read would wait for a writer that never comes.
  const res = spawnSync(program, args, { env, encoding: "utf8", timeout: 20000, killSignal: "SIGKILL" });
  return res.status === 0 ? res.stdout.trimEnd().split("\n") : [`status ${res.status} ${res.signal} ${res.stderr}`];
};
/** Plants `bytes` as the save a last run left. */
const plant = (one, bytes) => {
  fs.mkdirSync(one.folder, { recursive: true });
  fs.writeFileSync(one.file, bytes);
};
const mode = (file) => (fs.lstatSync(file).mode & 0o777).toString(8);
/** Every file and folder under `folder`, by its path from there. */
const under = (folder) => fs.readdirSync(folder, { recursive: true }).sort();

try {
  // ------------------------------------------------------------ one run and the next
  {
    const one = user();
    eq("desktop: a first run has a place and no save", run(one.env, "my-game", "read", "state"), ["true", "[]", "2"]);
    eq("desktop: and opening makes nothing", under(one.home), []);
    eq("desktop: a write is taken and kept", run(one.env, "my-game", "write=level 3", "read", "state"), ["true", "true 2", "[level 3]", "2"]);
    eq("desktop: in the save's own file", fs.readFileSync(one.file, "utf8"), "level 3");
    eq("desktop: with nothing beside it", fs.readdirSync(one.folder), ["save.txt"]);
    eq("desktop: the next run reads it", run(one.env, "my-game", "read"), ["true", "[level 3]"]);
    eq(
      "desktop: the folders and the file are this user's only",
      [one.data, path.join(one.data, "nish"), one.folder, one.file].map(mode),
      ["700", "700", "700", "600"],
    );
    eq("desktop: another name reads nothing of it", run(one.env, "other", "read", "write=mine"), ["true", "[]", "true 2"]);
    eq("desktop: and leaves it alone", run(one.env, "my-game", "read"), ["true", "[level 3]"]);
    eq("desktop: a write replaces the last", run(one.env, "my-game", "write=level 4", "write=é", "length"), ["true", "true 2", "true 2", "2"]);
    eq("desktop: with the last text whole", fs.readFileSync(one.file, "utf8"), "é");
    eq("desktop: in a file that is still this user's only", mode(one.file), "600");
    eq(
      "desktop: a second saveOpen changes nothing",
      [run(one.env, "my-game", "open=other", "read", "write=level 5"), fs.readFileSync(one.file, "utf8")],
      [["true", "true", "[é]", "true 2"], "level 5"],
    );
    eq("desktop: an empty save is a save", [run(one.env, "my-game", "write="), fs.readFileSync(one.file, "utf8")], [["true", "true 2"], ""]);
  }
  {
    const one = user();
    fs.mkdirSync(path.join(one.data, "nish"), { recursive: true });
    fs.chmodSync(path.join(one.data, "nish"), 0o755);
    run(one.env, "my-game", "write=a");
    eq("desktop: a folder already there keeps its mode", [mode(path.join(one.data, "nish")), mode(one.folder)], ["755", "700"]);
  }
  {
    const one = user();
    eq("desktop: 16,384 bytes are taken, and one more is not", run(one.env, "my-game", `fill=${MOST}`, `fill=${MOST + 1}`, "length"), [
      "true",
      "true 2",
      "false 2",
      String(MOST),
    ]);
    eq("desktop: the refused one is not on the disk", fs.statSync(one.file).size, MOST);
    eq("desktop: and the next run reads the 16,384", run(one.env, "my-game", "length"), ["true", String(MOST)]);
  }

  // ------------------------------------------------------ where there is nowhere to keep it
  eq("desktop: with no home there is no save, and no error", run({}, "my-game", "state", "write=a", "read"), ["false", "1", "false 1", "[]"]);
  if (process.platform === "linux") {
    const one = user();
    const place = path.join(one.home, ".local", "share", "nish", "my-game", "save.txt");
    const cwd = path.join(one.home, "cwd");
    fs.mkdirSync(cwd);
    const res = spawnSync(program, ["my-game", "write=level 3"], { cwd, env: { HOME: one.home, XDG_DATA_HOME: "data" }, encoding: "utf8", timeout: 20000 });
    eq("desktop: a data folder that is not absolute is not used", [res.status, fs.readFileSync(place, "utf8"), under(cwd)], [0, "level 3", []]);
  }
  {
    const one = user();
    fs.mkdirSync(one.data, { recursive: true });
    fs.writeFileSync(path.join(one.data, "nish"), "a file");
    eq("desktop: a write that cannot be made is refused, and still read back", run(one.env, "my-game", "write=a", "read", "state"), [
      "true",
      "true 3",
      "[a]",
      "3",
    ]);
    eq("desktop: a later write of the same run tries again", run(one.env, "my-game", "write=a", `remove=${path.join(one.data, "nish")}`, "write=b"), [
      "true",
      "true 3",
      "true",
      "true 2",
    ]);
    eq("desktop: and the next run reads that one", run(one.env, "my-game", "read"), ["true", "[b]"]);
  }

  // -------------------------------------------------- what may be where the save should be
  {
    const one = user();
    plant(one, "a".repeat(MOST + 1));
    eq("desktop: a file past the limit reads as no save", run(one.env, "my-game", "read", "state"), ["true", "[]", "2"]);
    eq("desktop: and a write replaces it", [run(one.env, "my-game", "write=a"), fs.readFileSync(one.file, "utf8")], [["true", "true 2"], "a"]);
  }
  {
    const one = user();
    plant(one, new Uint8Array([0x61, 0xff, 0x62]));
    eq("desktop: bytes that are not UTF-8 are read as they are", run(one.env, "my-game", "length"), ["true", "3"]);
  }
  {
    const one = user();
    const target = path.join(one.home, "elsewhere.txt");
    fs.writeFileSync(target, "level 9");
    fs.mkdirSync(one.folder, { recursive: true });
    fs.symlinkSync(target, one.file);
    eq("desktop: a link is read through", run(one.env, "my-game", "read", "write=mine"), ["true", "[level 9]", "true 2"]);
    eq("desktop: and a write replaces it, not what it names", [fs.readFileSync(target, "utf8"), fs.lstatSync(one.file).isFile()], ["level 9", true]);
  }
  {
    const one = user();
    fs.mkdirSync(one.file, { recursive: true });
    eq("desktop: a folder reads as no save, and refuses a write", run(one.env, "my-game", "read", "write=a"), ["true", "[]", "true 3"]);
    eq("desktop: which leaves no temporary file", fs.readdirSync(one.folder), ["save.txt"]);
  }
  {
    const one = user();
    fs.mkdirSync(one.folder, { recursive: true });
    spawnSync("mkfifo", [one.file], { timeout: 20000 });
    eq("desktop: a pipe reads as no save, and does not wait for one", [fs.lstatSync(one.file).isFIFO(), run(one.env, "my-game", "read")], [
      true,
      ["true", "[]"],
    ]);
  }
  {
    // A link to itself cannot be opened, by root either.
    const one = user();
    fs.mkdirSync(one.folder, { recursive: true });
    fs.symlinkSync("save.txt", one.file);
    eq("desktop: a save that cannot be opened turns saving off", run(one.env, "my-game", "read", "write=a", "state"), ["false", "[]", "false 1", "1"]);
    eq("desktop: and is left as it was", fs.readlinkSync(one.file), "save.txt");
  }
  if (process.platform === "linux") {
    // This one opens as a file, and its first byte cannot be read.
    const one = user();
    fs.mkdirSync(one.folder, { recursive: true });
    fs.symlinkSync("/proc/self/mem", one.file);
    eq("desktop: so does one that cannot be read", run(one.env, "my-game", "write=a"), ["false", "false 1"]);
    eq("desktop: which is left as it was too", fs.readlinkSync(one.file), "/proc/self/mem");
  }
  {
    const one = user();
    eq("desktop: a name that leaves its folder is refused", run(one.env, "../my-game", "state", "write=a"), ["false", "0", "false 0"]);
    eq("desktop: and touches nothing", under(one.home), []);
  }

  // ------------------------------------------------ a disk that refuses part of a write
  if (refuse !== undefined) {
    /** A user with a save, whose disk then refuses the first calls `refusals` counts. */
    const refusing = (refusals) => {
      const one = user();
      plant(one, "old");
      return { ...one, env: { ...one.env, LD_PRELOAD: refuse, ...refusals } };
    };
    const left = (one) => [fs.readFileSync(one.file, "utf8"), fs.readdirSync(one.folder).length];
    {
      const one = refusing({ NISH_SAVE_RENAMES: "1" });
      eq("desktop: a write that cannot take the save's name is refused", run(one.env, "my-game", "write=a"), ["true", "true 3"]);
      eq("desktop: and leaves the old save, with nothing beside it", left(one), ["old", 1]);
    }
    {
      const one = refusing({ NISH_SAVE_RENAMES: "1", NISH_SAVE_UNLINKS: "1" });
      eq("desktop: a temporary file left behind does not refuse the next write", run(one.env, "my-game", "write=a", "write=b"), [
        "true",
        "true 3",
        "true 2",
      ]);
      eq("desktop: which clears it away", left(one), ["b", 1]);
    }
    {
      const one = refusing({ NISH_SAVE_RENAMES: "1", NISH_SAVE_UNLINKS: "9" });
      eq("desktop: while it cannot be removed, writes are refused", run(one.env, "my-game", "write=a", "write=b", "write=c"), [
        "true",
        "true 3",
        "true 3",
        "true 3",
      ]);
      eq("desktop: and there is only ever one", left(one), ["old", 2]);
    }
    {
      const one = refusing({ NISH_SAVE_WRITES: "1", NISH_SAVE_UNLINKS: "1" });
      eq("desktop: nor does one left half written", run(one.env, "my-game", "write=a"), ["true", "true 2"]);
      eq("desktop: which is cleared away too", left(one), ["a", 1]);
    }
  }

  // -------------------------------------------------------------- two copies at once
  {
    const one = user();
    plant(one, "c".repeat(MOST));
    let running = 2;
    const said = ["a", "b"].map(
      (letter) =>
        new Promise((resolve) => {
          const child = spawn(program, ["my-game", `many=${letter}`], { env: one.env, timeout: 60000 });
          let out = "";
          child.stdout.on("data", (chunk) => {
            out += chunk;
          });
          child.on("close", (status) => {
            running--;
            resolve(`${status} ${out.trimEnd().split("\n").at(-1)}`);
          });
        }),
    );
    const whole = new Set(["a", "b", "c"].map((letter) => letter.repeat(MOST)));
    let torn = 0;
    // Another program looking at the save the whole time: it never sees part of one.
    while (running > 0) {
      for (let i = 0; i < 50; i++) {
        torn += whole.has(fs.readFileSync(one.file, "latin1")) ? 0 : 1;
      }
      await new Promise((resolve) => setImmediate(resolve));
    }
    eq("desktop: two copies at once each keep every save", await Promise.all(said), ["0 200", "0 200"]);
    eq("desktop: the file is a whole save at every moment", torn, 0);
    eq("desktop: and neither leaves a temporary file", fs.readdirSync(one.folder), ["save.txt"]);
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
console.log(`checks: ${count}`);
process.exit(failed === 0 ? 0 : 1);
