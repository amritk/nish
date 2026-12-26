// A handle opened from a lent handle is tied to it (WP99 S22). The reference has no such rule, so it compiles these programs and the candidate refuses them.
const changelog = "Refuse a handle that outlives the handle it was opened from"
const why =
  "a program new in this change that closes a handle after the one it was opened from: the reference compiles it, and the candidate refuses it with NL2939"

export const declared = ["field", "pointer", "return", "routes", "struct", "transitive", "using"].map(
  (route) => ({
    program: `tests/link/reject_handle_tie_${route}/main.ts`,
    file: "exit",
    changelog,
    why,
  })
)
