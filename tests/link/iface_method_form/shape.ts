// A getter is no plain signature: `area` is refused here, in the module that
// declares it, before any importer reads `Shape`.
export interface Shape {
  get area(): i32;
}
