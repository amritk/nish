// A second declaration of `level`, which names the same storage.
declare let level: i32

export const lift = (by: i32): void => {
  level += by
}
