// `realpathSync` (WP19 §5a item 4): the one path resolution the language has,
// and the one a compiler needs to find the package it was installed in when
// `argv[0]` reached it through a symbolic link — `ln -s /opt/nish/bin/nish
// /usr/local/bin/nish` is how a binary ordinarily reaches `$PATH`, and npm
// links every command the same way.
//
// The three answers here are the contract, and none of them is a path: an
// absolute answer is whatever machine this runs on, so what is pinned is the
// shape rather than the bytes. `tests/run.js` resolves an actual symlink in a
// directory it makes, which is the half a golden cannot state portably.
//
// The first one is why the result is `Result<string, i32>` rather than a
// string that is empty when nothing resolves: "does not resolve" is an answer
// the caller asked for, with its errno (2, `ENOENT`), and every component but
// the last has to exist for POSIX `realpath` to answer at all.
export const main = (): number => {
  const missing = realpathSync("no-such-path-9f3c1a");
  console.log(`missing: ${missing.ok ? "<resolved>" : `err ${missing.error}`}`);
  const here = realpathSync(".");
  // Absolute is a leading `/`, or on Windows a drive letter and the `/` the
  // runtime hands back (`C:/x/y`, docs/wp79-windows-target.md §4.1).
  const absolute = here.ok && (here.value.startsWith("/") || here.value.slice(1, 3) === ":/");
  console.log(`dot: ${here.ok ? (absolute ? "absolute" : "relative") : `err ${here.error}`}`);
  // The narrowing is an ordinary `Result` one: inside the guard the value is
  // a `string` and carries string methods, with no cast anywhere.
  if (here.isOk()) {
    console.log(`nonempty: ${here.value.length > 0}`);
  }
  return 0;
};
