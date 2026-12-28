// WP99 S15: `Kind.Square` is `Kind_Square` in the C header, the name the
// function beside it already has there.
enum Kind {
  Circle,
  Square,
}

export const Kind_Square = (kind: Kind): boolean => kind === Kind.Square
