// #2889: `--profile wasi` builds the descriptor bridges (the `fileWasi` list
// runs `file_fd_bridges`), but the stat bridges reach the operating system,
// which no wasm32 build has, WASI included.
export const probe = (): i32 => {
  const owner = lstatOwnerModeSyncResult("data.bin");
  const mtime = statMtimeSyncResult("data.bin");
  return owner.ok && mtime.ok ? 0 : 1;
};
