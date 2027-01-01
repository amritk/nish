// `nish/json-schema-http` against a server on loopback: server.ts answers,
// checks.ts asks, and run.ts puts them in two processes, which
// `std_json_schema_http_f64` does again under `--number-mode f64`.
import { run } from "./run";

export const main = (): i32 => run();
