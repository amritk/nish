// WP34 N3: the four host facts. Each is one call into runtime-host.c; the array
// `getRandomValues` fills is written, so `key` is `nocapture` but not
// `readonly`, and neither the fill nor `readSignal` is `willreturn`: one waits
// for the kernel's pool to be seeded, the other for a signal.
export const stamp = (): f64 => Date.now()

export const rekey = (key: u8[]): boolean => crypto.getRandomValues(key).isOk()

export const renewed = (path: string, since: f64): boolean => {
  const mtime = statMtimeSync(path)
  return mtime.isOk() && mtime.value > since
}

export const nextSignal = (): i32 => readSignal(signalFd())
