// `Dyn<I>` from `nish:dyn` (WP60 S2): the reference has no such module, so only the candidate compiles these.
const programs = [
  "docs/cookbook/dyn-dispatch.ts",
  "tests/cases/dyn_argument_kept.ts",
  "tests/cases/dyn_async.ts",
  "tests/cases/dyn_builder_header.ts",
  "tests/cases/dyn_call.ts",
  "tests/cases/dyn_debug_info.ts",
  "tests/cases/dyn_declared_order.ts",
  "tests/cases/dyn_eq.ts",
  "tests/cases/dyn_eq_no_fields.ts",
  "tests/cases/dyn_eq_one.ts",
  "tests/cases/dyn_escape_a.ts",
  "tests/cases/dyn_escape_c.ts",
  "tests/cases/dyn_escape_elsewhere.ts",
  "tests/cases/dyn_member_direct.ts",
  "tests/cases/dyn_no_conversion.ts",
  "tests/cases/dyn_no_store.ts",
  "tests/cases/dyn_places.ts",
  "tests/cases/dyn_places_members.ts",
  "tests/cases/dyn_receiver_kept.ts",
  "tests/cases/dyn_return.ts",
  "tests/cases/dyn_set_of_one.ts",
  "tests/cases/dyn_shared_instance.ts",
  "tests/cases/dyn_unfollowed.ts",
  "tests/link/dyn_imported_iface/main.ts",
  "tests/link/dyn_private_clash/main.ts",
  "tests/link/dyn_unnamed_class/main.ts",
  "tests/link/dyn_unnamed_in_template/main.ts",
  "tests/link/dyn_unnamed_signature/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog: "Dyn of an interface in locals, parameters, returns and calls",
  why: "a program new in this change: it imports `nish:dyn`, a module the reference does not have, so only the candidate compiles it",
}))

// The new compiler modules, compiled as roots: each holds `analyzeFunctions`, which an earlier unreleased change moved.
const sources = ["dispatch", "emit", "places", "refuse"].flatMap((name) =>
  ["abi.ll", "attributes.ll", "compilation.ll", `${name}.h`].map((file) => ({
    program: `src/features/dyn/${name}.ts`,
    file,
    changelog: "keep a returned sort or wrap result for its caller",
    why: "the program holds `analyzeFunctions`, whose `units` is no longer `readonly` (nor `const` in the header), as `settleBuilderScopes` hands it to `map`'s template",
  }))
)

export const declared = [...programs, ...sources]
