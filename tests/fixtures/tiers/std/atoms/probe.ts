// Linted as std/atoms/probe.ts, under the repository's biome.json: every line
// marked `refused` must be refused, and no other line may be.
import { a } from "nish/bytes" // refused
import { b } from "../bytes" // refused
import { c } from "./ascii" // refused
import { d } from "nish/atoms/ascii" // refused
import { e } from "../molecules/utf8" // refused
import { f } from "nish/crypto/sha256" // refused
import { g } from "../../src/types" // refused
import { h } from "../../tests/link/main" // refused
import { i } from "nish:unsafe"

export { j } from "./ascii" // refused

export const probe = (): i32 => a + b + c + d + e + f + g + h + i
