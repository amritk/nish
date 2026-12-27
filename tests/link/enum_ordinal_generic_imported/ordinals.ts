// The generic's module names no enum: the ones it is instantiated over are
// declared in the module that calls it.
export const placed = <K>(key: K): i32 => {
  const seen = new Array<i32>(enumCount(key));
  seen[enumOrdinal(key)] = 1;
  return enumOrdinal(key) * 10 + enumCount(key);
};
