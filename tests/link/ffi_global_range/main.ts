// WP99 S8: a range is a promise nothing checks when C stores the variable, and
// the bounds prover would believe it.
declare const slot: integer<0, 7>;

export const main = (): i32 => {
  return slot;
};
