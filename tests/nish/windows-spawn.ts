// WP79 S3: the Windows spawns, files and modes, checked from inside a Windows
// program (docs/wp79-windows-target.md §4.2, §4.3, §4.6, §4.7). The windows
// section of tests/run.js links it as `nish_spawn.exe` into a directory that
// also holds `argv_echo.exe` (tests/cases/argv_echo.ts) and `dacl.exe`
// (tests/windows/dacl.c), puts that directory first on PATH, and runs
// `nish_spawn.exe <dir>` under Wine; CI's windows job runs the same files
// natively with `--native`. The answer is the exit status: 0, or the number
// of the first check that failed, with a line on stderr naming it.
//
// `nish_spawn.exe --hold` is the child the kill and wait checks stop: it spins
// for 20 seconds and exits 7, so a kill that does nothing is a wrong status,
// not a hang.

const fail = (n: number, what: string): number => {
  writeError(`nish_spawn: check ${n} failed: ${what}\n`);
  return n;
};

// What `argv_echo.exe` prints for `args`, up to its sum line.
const echoed = (args: string[]): string => {
  const lines = [`${args.length} argument(s)`];
  for (let i = 0; i < args.length; i++) {
    lines.push(`${i + 1}: ${args[i]} (${args[i].length} bytes)`);
  }
  lines.push("");
  return lines.join("\n");
};

// `head` followed by every element of `rest`.
const prepend = (head: string, rest: string[]): string[] => {
  const all = [head];
  for (const item of rest) all.push(item);
  return all;
};

const within = (dir: string, name: string): string => {
  const sep = dir.endsWith("\\") || dir.endsWith("/") ? "" : "\\";
  return `${dir}${sep}${name}`;
};

const hold = (): number => {
  const until = Date.now() + 20000;
  while (Date.now() < until) {}
  return 7;
};

const run = (dir: string, native: boolean): number => {

  // 1-3: the command line. Each argument reaches the child byte for byte
  // through CreateProcessW and the child's MSVCRT parse: spaces, quotes,
  // trailing backslashes, a backslash before a quote, an empty argument and
  // a UNC-shaped one.
  const args = [
    "a b",
    'say "hi"',
    "trail\\",
    "two trail\\\\",
    'back\\"quote',
    "",
    "\\\\server\\share\\",
    "tab\there",
    "héllo wörld",
  ];
  const out = within(dir, "echo.out");
  const err = within(dir, "echo.err");
  const status = spawnSyncTo(prepend("argv_echo", args), out, err);
  if (status !== 0) {
    return fail(1, `argv_echo through PATH and PATHEXT answered ${status}`);
  }
  const text = readFileSync(out);
  if (!text.ok || !text.value.startsWith(echoed(args))) {
    return fail(2, `argv_echo printed ${text.ok ? text.value : `err ${text.error}`}`);
  }
  const piped: u8[] = [];
  const quiet: u8[] = [];
  const pipedStatus = spawnPiped(prepend(within(dir, "argv_echo.exe"), args), [], piped, quiet);
  if (pipedStatus !== 0 || piped.length !== text.value.length) {
    return fail(3, `spawnPiped answered ${pipedStatus} with ${piped.length} bytes`);
  }

  // 4-5: a status passes through, and a program that is not there is -2
  // for `spawn` and -1 for `spawnSync`.
  const three = spawnSync(["cmd.exe", "/c", "exit 3"]);
  if (three !== 3) {
    return fail(4, `cmd.exe /c exit 3 answered ${three}`);
  }
  const absent = spawn(["nish_absent_9f3c1a"]);
  const absentSync = spawnSync(["nish_absent_9f3c1a"]);
  if (absent !== -2 || absentSync !== -1) {
    return fail(5, `a missing program answered ${absent} and ${absentSync}`);
  }

  // 6-8: a batch file is never run (§4.6), whatever its case, with a trailing
  // dot or space, named by its `::$DATA` stream, or found through PATHEXT from
  // a bare name. Each would write `ran.txt` if cmd.exe ran it.
  const script = "@echo ran> \"%~dp0ran.txt\"\r\n";
  const scripts = ["nish_a.bat", "nish_b.CMD", "nish_c.BaT", "nish_bare.cmd"];
  for (const name of scripts) {
    const wrote = writeFileSync(within(dir, name), script);
    if (!wrote.ok) {
      return fail(6, `writing ${name}: err ${wrote.error}`);
    }
  }
  const batches = [
    within(dir, "nish_a.bat"),
    within(dir, "nish_b.CMD"),
    within(dir, "nish_c.BaT"),
    within(dir, "nish_a.bat."),
    within(dir, "nish_a.bat "),
    within(dir, "nish_b.CMD. ."),
    within(dir, "nish_a.bat::$DATA"),
    "nish_bare",
    "nish_bare.cmd",
  ];
  for (const name of batches) {
    const started = spawn([name]);
    const ran = spawnSync([name, "x"]);
    const ranTo = spawnSyncTo([name], out, err);
    const ranPiped = spawnPiped([name], [], piped, quiet);
    if (started !== -22 || ran !== -1 || ranTo !== -1 || ranPiped !== -1) {
      return fail(7, `the batch file ${name} answered ${started} ${ran} ${ranTo} ${ranPiped}`);
    }
  }
  if (readFileSync(within(dir, "ran.txt")).ok) {
    return fail(8, "a batch file ran");
  }

  // 9-14: spawn, wait, kill (§4.7). WNOHANG sees the child running; signal 0
  // probes it; SIGINT has no Windows form; SIGTERM ends it as 128 + 15; the
  // reaped pid is gone and a second wait has no child.
  const pid = spawn(["nish_spawn", "--hold"]);
  if (pid <= 0) {
    return fail(9, `spawn of the holding child answered ${pid}`);
  }
  const running = waitPid(pid, 1);
  if (running[0] !== 0 || kill(pid, 0) !== 0 || kill(pid, 2) !== -95) {
    return fail(10, `the running child: waitPid ${running[0]}, kill 0 and 2`);
  }
  if (kill(pid, 3) !== -22 || kill(0, 15) !== -22 || waitPid(pid, 2)[0] !== -22) {
    return fail(11, "a refused signal, pid or flag was not -22");
  }
  if (kill(pid, 15) !== 0) {
    return fail(12, "SIGTERM was not sent");
  }
  const ended = waitPid(pid, 0);
  if (ended[0] !== pid || ended[1] !== 143) {
    return fail(13, `the killed child reaped as [${ended[0]}, ${ended[1]}]`);
  }
  const again = waitPid(pid, 0);
  if (kill(pid, 15) !== -3 || again[0] !== -10) {
    return fail(14, `the reaped child: kill and waitPid [${again[0]}, ${again[1]}]`);
  }

  // 15: a deadline kills the child (TerminateProcess with 137, as SIGKILL
  // would) and answers -3, as on Linux. A call that waited the child out
  // instead takes its 20 seconds, so the answer must come well before that.
  const asked = Date.now();
  const late = spawnPipedWithin(["nish_spawn", "--hold"], [], piped, quiet, 300);
  const took = Date.now() - asked;
  if (late !== -3 || took > 10000) {
    return fail(15, `spawnPipedWithin past its deadline answered ${late} after ${took} ms`);
  }

  // 16-18: modes (§4.2). A mode with the group and other bits clear is the
  // owner-only DACL, for a file and a directory, with full access, and a
  // file written in that directory inherits the directory's entry; a file
  // written without a mode is the parent's, inherited.
  const secret = within(dir, "nish_secret.txt");
  const plain = within(dir, "nish_plain.txt");
  const room = within(dir, "nish_room");
  const inner = within(room, "nish_inner.txt");
  unlinkSync(secret).isOk();
  if (
    !writeFileSync(secret, "k", 0o600).ok ||
    !writeFileSync(plain, "p").ok ||
    !mkdirSyncMode(room, 0o700).ok ||
    !writeFileSync(inner, "i").ok
  ) {
    return fail(16, "writing the mode files");
  }
  // Wine keeps no DACL on a drive that maps a Unix directory: every file
  // there reads back as unprotected, so only a native run holds 17 and 18.
  if (native) {
    const ownerOnly = spawnSync(["dacl", secret]);
    const roomOnly = spawnSync(["dacl", room]);
    const innerOnly = spawnSync(["dacl", "--inherited", inner]);
    const inherited = spawnSync(["dacl", "--open", plain]);
    if (ownerOnly !== 0 || roomOnly !== 0 || innerOnly !== 0) {
      return fail(17, `the owner-only DACL: dacl.exe answered ${ownerOnly}, ${roomOnly} and --inherited ${innerOnly}`);
    }
    if (inherited !== 0) {
      return fail(18, `a file written without a mode: dacl.exe --open answered ${inherited}`);
    }
  } else {
    writeError("nish_spawn: the DACL checks were not run: Wine keeps no DACL on a Unix drive\n");
  }

  // 19: a writer refuses a reparse point as the last component with ELOOP
  // and leaves its target as it was; a reader follows it, as on Linux (§4.3).
  // Wine's `mklink` answers 0 and makes no link, so the check runs when
  // `dacl.exe --reparse` finds one, and a native run (`--native`) requires it.
  const link = within(dir, "nish_link.txt");
  const made = spawnSync(["cmd.exe", "/c", "mklink", link, plain]);
  const isLink = made === 0 ? spawnSync(["dacl", "--reparse", link]) : -1;
  if (isLink === 0) {
    const wrote = writeFileSync(link, "x");
    const read = readFileSync(link);
    if (wrote.ok || wrote.error !== 40 || !read.ok || read.value !== "p") {
      return fail(19, `a write through a symbolic link answered ${wrote.ok ? "ok" : `${wrote.error}`}; the target reads ${read.ok ? read.value : `err ${read.error}`}`);
    }
  } else if (native) {
    return fail(19, `mklink answered ${made} and dacl.exe --reparse ${isLink}`);
  } else {
    writeError(`nish_spawn: the reparse-point check was not run: mklink answered ${made} and made no link\n`);
  }

  // 20: a bare name without an extension is never run as itself: an
  // extensionless script beside `argv_echo.exe` (as npm puts `npx` beside
  // `npx.cmd`) is passed over for the `PATHEXT` match (§4.6).
  const bare = within(dir, "argv_echo");
  if (!writeFileSync(bare, "#!/bin/sh\n").ok) {
    return fail(20, "writing the extensionless argv_echo");
  }
  const viaExt = spawnSync(["argv_echo", "1"]);
  unlinkSync(bare).isOk();
  if (viaExt !== 0) {
    return fail(20, `argv_echo beside an extensionless argv_echo answered ${viaExt}`);
  }
  return 0;
};

export const main = (): number => {
  const argv = process.argv;
  if (argv.length === 2 && argv[1] === "--hold") {
    return hold();
  }
  if (argv.length < 2) {
    return fail(99, "usage: nish_spawn.exe <dir> [--native]");
  }
  return run(argv[1], argv.length > 2 && argv[2] === "--native");
};
