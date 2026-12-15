// WP44: `fileOpen` answers `Err` with the Linux errno on every platform. A
// missing file is 2, a directory 21 (opened, then refused and closed), a
// FIFO 22 (opened non-blocking, so it never waits for a writer, then
// refused), a socket 6 (`ENXIO`, which `open` answers for one), and an
// empty path or one holding a NUL 2, as the runtime refuses each before the
// file system is asked (under WASI, "" would name the preopened directory).
// `tests/run.js` makes the FIFO and the socket before the case runs.
const shape = (r: Result<i32, i32>): string => (r.ok ? "ok" : `err ${r.error}`);

export const main = (): number => {
  console.log(`missing: ${shape(fileOpen("build/test/file_open_errors_absent"))}`);
  console.log(`directory: ${shape(fileOpen("build/test"))}`);
  console.log(`fifo: ${shape(fileOpen("build/test/file_open_errors.fifo"))}`);
  console.log(`socket: ${shape(fileOpen("build/test/file_open_errors.sock"))}`);
  console.log(`nul in path: ${shape(fileOpen("build/test/a\0b"))}`);
  console.log(`empty path: ${shape(fileOpen(""))}`);
  return 0;
};
