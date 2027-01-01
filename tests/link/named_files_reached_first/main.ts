// The importer is named after the file it imports. What a host sees depends on
// which files are named, not on their order, so `twice` and `quad` are both
// offered.
export const twice = (n: f64): f64 => n + n

export const main = (): i32 => {
  console.log(twice(4))
  return 0
}
