// The programs of #2895: a string or an object that came out of a `Result`
// used to be released with the call or the loop pass that made the `Result`.
const changelog = "Keep a payload read out of a Result as long as the value that holds it"

export const declared = [
  ["mem_result_payload_value", "a helper returns `r.value`"],
  ["mem_result_payload_unwrap_or", "a helper returns `unwrapOr` of its `Result`"],
  ["mem_result_payload_expect", "a helper returns `expect` of its `Result`"],
  ["mem_result_payload_or_return", "a helper returns what `orReturn` gave it"],
  [
    "mem_result_payload_forms",
    "a helper stores the payload in an older object or array, or hands on an element of it",
  ],
  [
    "mem_result_payload_shapes",
    "a helper hands the payload on inside a literal, a new `Result`, a generic or a method",
  ],
  ["mem_result_payload_loop", "a loop keeps `r.value` in a local declared outside it"],
  [
    "mem_result_payload_elements",
    "a function returns or stores an element of an array it read out of a `Result`",
  ],
  [
    "mem_result_payload_held",
    "a helper keeps the payload through an object, an array, a `let` or a recursion",
  ],
].map(([name, what]) => ({
  program: `tests/cases/${name}.ts`,
  file: `${name}.ll`,
  changelog,
  why: `a program new in this change: ${what}, and the caller no longer releases it while it is still read`,
}))
