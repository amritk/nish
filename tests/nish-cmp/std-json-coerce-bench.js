// WP61 S3 (#1976): `bench/std-json-coerce.ts` is new, and compiles two std modules that moved since the release.
export const declared = [
  {
    program: "bench/std-json-coerce.ts",
    file: "json-number.ll",
    changelog: "load YAML non-finite numbers and resolved keys on request",
    why: "a new instruction bench of a coerce decode: jsonNumberCompare orders `.inf` and `-.inf` and refuses `.nan`, so nish/json-number gains functions and strings the reference's lacks, and the numbering after them moves",
  },
  {
    program: "bench/std-json-coerce.ts",
    file: "json-typed.ll",
    changelog: "WP62 S5 — the schema corpus and the guide page",
    why: "a new instruction bench of a coerce decode: JsonNumber.text() answers the empty string for a `count` outside its bytes instead of slicing there, so the slice panic goes and the numbering moves; the JsonWriter declarations also lose `willreturn` and a `nocapture`, from WP109 S7's faster writer in nish/json",
  },
]
