// #1946: nish/yaml scans its text 16 bytes at a time. Every program here
// compiles nish/yaml, on its own or through nish/yaml-json.
const changelog = "scan YAML text sixteen bytes at a time"

const MOVED = {
  "bench/emit-ts-strings/main.ts": ["main.h", "main.ll", "text.ll", "yaml-json.ll", "yaml.ll"],
  "bench/std-json-schema-file.ts": [
    "json-schema-file.ll",
    "std-json-schema-file.h",
    "yaml-json.ll",
    "yaml.ll",
  ],
  "bench/std-yaml-json-load.ts": [
    "std-yaml-json-load.h",
    "std-yaml-json-load.ll",
    "text.ll",
    "yaml-json.ll",
    "yaml.ll",
  ],
  "bench/std-yaml-json.ts": ["std-yaml-json.h", "std-yaml-json.ll", "yaml-json.ll", "yaml.ll"],
  "bench/std-yaml-parse.ts": ["bytes.ll", "std-yaml-parse.h", "std-yaml-parse.ll", "text.ll", "yaml.ll"],
  "bench/yaml-compare/main.ts": ["bytes.ll", "main.h", "main.ll", "text.ll", "yaml.ll"],
  "bench/yaml-json/main.ts": ["main.h", "main.ll", "text.ll", "yaml-json.ll", "yaml.ll"],
  "tests/link/std_json_schema_file/main.ts": ["json-schema-file.ll", "main.h", "yaml-json.ll", "yaml.ll"],
  "tests/link/std_json_schema_file_caps/main.ts": [
    "json-schema-file.ll",
    "main.h",
    "yaml-json.ll",
    "yaml.ll",
  ],
  "tests/link/std_json_schema_file_f64/main.ts": ["json-schema-file.ll", "main.h", "yaml-json.ll", "yaml.ll"],
  "tests/link/std_json_schema_http/main.ts": ["json-schema-http.ll", "main.h", "yaml-json.ll", "yaml.ll"],
  "tests/link/std_json_schema_http_caps/main.ts": [
    "json-schema-http.ll",
    "main.h",
    "yaml-json.ll",
    "yaml.ll",
  ],
  "tests/link/std_json_schema_http_f64/main.ts": ["json-schema-http.ll", "main.h", "yaml-json.ll", "yaml.ll"],
  "tests/link/std_yaml_bad_depth_high/main.ts": ["bytes.ll", "main.h", "main.ll", "text.ll", "yaml.ll"],
  "tests/link/std_yaml_bad_depth_low/main.ts": ["bytes.ll", "main.h", "main.ll", "text.ll", "yaml.ll"],
  "tests/link/std_yaml_deep_indent/main.ts": ["bytes.ll", "main.h", "main.ll", "text.ll", "yaml.ll"],
  "tests/link/std_yaml_hostile/main.ts": ["bytes.ll", "main.h", "main.ll", "text.ll", "yaml.ll"],
  "tests/link/std_yaml_json/main.ts": ["main.h", "main.ll", "yaml-json.ll", "yaml.ll"],
  "tests/link/std_yaml_json_golden/main.ts": ["main.h", "main.ll", "yaml-json.ll", "yaml.ll"],
  "tests/link/std_yaml_json_options/main.ts": ["main.h", "main.ll", "text.ll", "yaml-json.ll", "yaml.ll"],
  "tests/link/std_yaml_json_own_keys/main.ts": ["main.h", "main.ll", "text.ll", "yaml-json.ll", "yaml.ll"],
  "tests/link/std_yaml_strict/main.ts": ["bytes.ll", "main.h", "main.ll", "text.ll", "yaml.ll"],
}

const whyOf = (file) => {
  if (file === "yaml.ll") {
    return "the scans of nish/yaml read 16 bytes at a time, and `YamlStream` gains the `bytes` field they load from"
  }
  if (file === "bytes.ll") {
    return "nish/yaml now imports nish/bytes, for the copy of the text its scans load from"
  }
  return "`YamlStream` gains the `bytes` field its scans load from, and nish/yaml now imports nish/bytes"
}

export const declared = Object.entries(MOVED).flatMap(([program, files]) =>
  files.map((file) => ({ program, file, changelog, why: whyOf(file) }))
)
