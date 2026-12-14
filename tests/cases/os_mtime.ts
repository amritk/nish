// WP34 N3: `statMtimeSync(path)` is Node's `mtimeMs`: milliseconds, with the
// sub-millisecond fraction the file system keeps, or `Err` with the errno for
// a path that cannot be stat'd (2, `ENOENT`, for a missing one). A directory
// has a time of its own. The `os_` block of tests/run.js runs this with the
// path of a file whose mtime it set to a fraction of a millisecond, under
// Node and natively, and requires both to print Node's `mtimeMs` for it.
export const main = (): i32 => {
  const missing = statMtimeSync("tests/cases/os_mtime.missing");
  console.log(missing.isErr() && missing.error === 2);
  const dir = statMtimeSync("tests/cases");
  console.log(dir.isOk() && dir.value > 0.0);
  if (process.argv.length > 1) {
    const mtime = statMtimeSync(process.argv[1]);
    console.log(mtime.ok ? `${mtime.value}` : `err ${mtime.error}`);
  }
  return 0;
};
