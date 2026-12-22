// The constraint and its generic function are declared here; the bad type
// argument is inferred in the importer.
export interface Shape {
  area(): i32;
}

export const measure = <T extends Shape>(s: T): i32 => s.area();
