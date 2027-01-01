// A dotted field initializer that is not an enum member is evaluated, and its
// value is still held to the field's member type: `current.kind` may be any
// member of `Kind`, so it is no `Kind.Array`.
enum Kind {
  Scalar,
  Array,
}

class Shape {
  kind: Kind = Kind.Scalar;
}

const shape = (): Shape => new Shape();

class Row {
  kind: Kind.Array = shape().kind;
}

export const test = (): number => (new Row().kind === Kind.Array ? 1 : 0);
