// WP60: a field and a method of one name are one member twice.
export interface Shape {
  area: i32;
  area(): i32;
}
