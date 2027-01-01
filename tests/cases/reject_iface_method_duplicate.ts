// WP60: two signatures of one name would be an overload, which Nish has not.
export interface Shape {
  area(): i32;
  area(): f64;
}
