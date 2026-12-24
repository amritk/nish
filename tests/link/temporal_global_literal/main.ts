// WP57 S3e: the compiler imports `Temporal.PlainDate` under its dotted name,
// which is no `as` of the program's, so the message names the class as declared.
export const main = (): i32 => {
  const d: Temporal.PlainDate = { year: 1 }
  return d.year
}
