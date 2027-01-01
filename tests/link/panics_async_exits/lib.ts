// Neither wait here is a panic site: a failed one answers `false`.
import { readable, writable } from "nish:async"

/** Whether `fd` is neither readable nor writable: `true` for a closed one. */
export const bothClosed = async (fd: i32): Promise<boolean> => {
  const r = await readable(fd)
  const w = await writable(fd)
  return !r && !w
};
