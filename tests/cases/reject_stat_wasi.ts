// #2889, #2981: `--profile wasi` builds the descriptor builtins (the
// `fileWasi` list runs `file_fd_results`), but the stat builtins reach the
// operating system, which no wasm32 build has, WASI included.
export const probe = (): i32 => {
  const owner = lstatOwnerModeSync("data.bin");
  const mtime = statMtimeSync("data.bin");
  return owner.ok && mtime.ok ? 0 : 1;
};
