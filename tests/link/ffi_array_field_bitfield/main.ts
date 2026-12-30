// WP99 S6: a ranged integer is not a C bitfield. C's `unsigned flags : 3` is
// `CBits<u32, 3>`, which the refusal names.
declare class Ctx {
  h: Record<integer<0, 4>, u32>
  flags: integer<0, 7>
}

export const main = (): i32 => 0
