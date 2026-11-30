// The no-panic scope allows `misuse` only behind its opt-in, the `nish:panic`
// import at the top of the module (`misuse_panic`). The global spelling `tsc`
// accepts has no opt-in to show, and is refused with or without a flag, so no
// module in the scope reaches an allowed panic that nothing at its top admits
// to.
export const first = (mode: i32): i32 => {
  if (mode === 0) return 1;
  misuse("first: mode is 0");
};
