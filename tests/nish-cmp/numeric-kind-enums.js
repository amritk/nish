import path from "node:path"

// The compiler's and std/'s closed families of `i32` constants became numeric
// enums, and `--emit-header` spells a field that holds an enum as its `i32`.
const changelog = "numeric enums for closed families of kind constants"

/** Each program's own header, named after it. */
const headers = (programs, why) =>
  programs.map((program) => ({ program, file: `${path.basename(program, ".ts")}.h`, changelog, why }))

const modules = (file, programs, why) => programs.map((program) => ({ program, file, changelog, why }))

const enumFields = [
  "bench/sound-foley.ts",
  "docs/cookbook/decl-enum-member.ts",
  "docs/cookbook/decl-union-narrow.ts",
  "docs/cookbook/decl-union.ts",
  "docs/cookbook/union-switch.ts",
  "src/checker/script.ts",
  "src/checker/symbols.ts",
  "src/codegen/checked-strings.ts",
  "src/codegen/runtime.ts",
  "src/driver/link-inputs.ts",
  "src/driver/manifest.ts",
  "src/dump/ast.ts",
  "src/features/module-storage/host.ts",
  "src/features/module-storage/twins.ts",
  "src/features/temporal/global.ts",
  "src/syntax/ast-text.ts",
  "src/syntax/nodes.ts",
  "src/syntax/parents.ts",
  "src/syntax/parser.ts",
  "src/tools/c-import/handles.ts",
  "src/tools/proto/emit.ts",
  "src/tools/proto/lex.ts",
  "src/tools/proto/parse.ts",
  "tests/cases/arr_ref_unrelated.ts",
  "tests/cases/cls_field_init.ts",
  "tests/cases/ctor_empty_init_tag.ts",
  "tests/cases/enum_loop_join_gap.ts",
  "tests/cases/enum_member_type.ts",
  "tests/cases/enum_member_type_inferred.ts",
  "tests/cases/enum_member_type_slots.ts",
  "tests/cases/enum_member_type_widened.ts",
  "tests/cases/enum_string_union_tag.ts",
  "tests/cases/err_chain_generic.ts",
  "tests/cases/err_chain_object.ts",
  "tests/cases/err_chain_text.ts",
  "tests/cases/err_chain_truncated.ts",
  "tests/cases/error_wrap_loop_kept.ts",
  "tests/cases/error_wrap_returned.ts",
  "tests/cases/error_wrap_returned_context.ts",
  "tests/cases/failure_context_fields.ts",
  "tests/cases/failure_query_chain_limit.ts",
  "tests/cases/failure_query_find_cause.ts",
  "tests/cases/failure_query_generic.ts",
  "tests/cases/failure_query_has_code.ts",
  "tests/cases/failure_query_has_code_enum.ts",
  "tests/cases/failure_render_log_json.ts",
  "tests/cases/failure_render_public.ts",
  "tests/cases/region_copied_churn.ts",
  "tests/cases/union_generic_call.ts",
  "tests/cases/union_narrowing.ts",
  "tests/cases/union_narrowing_arms.ts",
  "tests/cases/union_narrowing_join.ts",
  "tests/cases/union_narrowing_loop_flow.ts",
  "tests/cases/union_narrowing_loop_reads.ts",
  "tests/cases/union_narrowing_paths.ts",
  "tests/cases/union_narrowing_switch_join.ts",
  "tests/cases/union_narrowing_tested_join.ts",
  "tests/cases/union_result.ts",
  "tests/cases/union_switch_flow.ts",
  "tests/cases/union_switch_generic.ts",
  "tests/cases/union_switch_narrowed.ts",
  "tests/cases/union_switch_secret.ts",
  "tests/cases/wp95_enum_new.ts",
  "tests/link/context_ok_handed_through/main.ts",
  "tests/link/enum_export_uses/main.ts",
  "tests/link/enum_member_type_import/main.ts",
  "tests/link/failure_context_caps/main.ts",
  "tests/link/failure_find_cause_code_type/main.ts",
  "tests/link/failure_render_json_quote/main.ts",
  "tests/link/failure_time_caps/main.ts",
  "tests/link/module_target_twin/main.ts",
  "tests/link/region_capture_function_param_fixes/main.ts",
  "tests/link/sound_effects/main.ts",
]

const enumArrays = [
  "bench/std-glob.ts",
  "tests/link/std_dns_resolver/main.ts",
  "tests/link/std_glob/main.ts",
  "tests/link/std_glob_caps/main.ts",
]

export const declared = [
  ...headers(
    enumFields,
    "a struct field that holds an enum is written `int32_t`, its size in the IR, where the release wrote `void *` and moved every field behind it"
  ),
  ...headers(
    enumArrays,
    "the comment beside an array field names the enum its elements became, and the C declaration is the same"
  ),
  ...modules(
    "glob.ll",
    ["bench/std-glob.ts", "tests/link/std_glob/main.ts", "tests/link/std_glob_caps/main.ts"],
    "nish/glob's kinds are enums, which moves the source offset one stack slot is named after and no instruction"
  ),
  ...modules(
    "temporal.ll",
    ["tests/link/std_temporal_deny_panics/main.ts", "tests/link/temporal_global_own_class/main.ts"],
    "nish/temporal's modes are an enum, so a Result that holds one is a type of its own and the metadata behind it is renumbered"
  ),
  ...modules(
    "http2-client.ll",
    ["tests/link/net_http_fetch_tls/main.ts"],
    "Http2ClientConnection's state is an enum that the constructor stores after the literal fields, so the same stores run in another order"
  ),
  {
    program: "bench/std-net-static.ts",
    file: "exit",
    changelog,
    why: "the program sums an enum field through `enumOrdinal`, which the release refuses as an unknown function",
  },
]
