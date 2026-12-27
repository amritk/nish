// Linted as std/molecules/probe.ts, under the repository's biome.json: every
// line marked `refused` must be refused, and no other line may be.
import { a } from "nish/json" // refused
import { b } from "../json" // refused
import { c } from "./utf8" // refused
import { d } from "nish/molecules/utf8" // refused
import { e } from "nish/atoms/hex" // refused
import { f } from "../../src/types" // refused
import { g } from "../../bench/main" // refused
import { h } from "nish:unsafe"
import { i } from "../atoms/hex"
import { j } from "../bytes"

export const probe = (): i32 => a + b + c + d + e + f + g + h + i + j
