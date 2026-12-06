/**
 * Make this process's stdout and stderr block when they are pipes, so that
 * every line it prints is written before it exits.
 *
 * On Linux, libuv opens a pipe on stdout non-blocking. Node writes to it at
 * once while the pipe has room; once the reader falls behind (CI's `tee`, a
 * runner busy uploading), the write meets EAGAIN and Node queues the rest
 * for the event loop. `tests/run.js` prints the link programs' results in one
 * burst and then runs its later sections with `spawnSync`, which never turns
 * the loop, and ends with `process.exit`, which drops the queue: the shard
 * exits 0 and its log stops partway through the link results, the summary
 * line and every later PASS line with it. A blocking descriptor makes each
 * write wait for the reader instead.
 *
 * A TTY is blocking already and a file never meets EAGAIN, so only a pipe
 * changes. `setBlocking` is libuv's `uv_stream_set_blocking`, which clears
 * O_NONBLOCK on the descriptor.
 */
export const blockingStdio = () => {
  for (const stream of [process.stdout, process.stderr]) {
    stream._handle?.setBlocking?.(true)
  }
}
