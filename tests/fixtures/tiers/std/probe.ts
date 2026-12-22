// Linted as std/probe.ts, under the repository's biome.json: every line marked
// `refused` must be refused, and no other line may be.
import { a } from "../src/types" // refused
import { b } from "../tests/link/main" // refused
import { c } from "../scripts/main" // refused
import { d } from "../bench/main" // refused
import { e } from "../examples/main" // refused
import { f } from "nish:unsafe"
import { g } from "nish/atoms/hex"
import { h } from "nish/molecules/utf8"
import { i } from "nish/json"
import { j } from "./json"

export const probe = (): i32 => a + b + c + d + e + f + g + h + i + j
