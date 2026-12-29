// A program that styles text and never reads the environment, though the module it imports can.
import { Style } from "nish/cli"

/** The length of a heading of `24 - i % 24` letters, coloured on every other probe. */
export const heading = (i: i32): i32 => new Style(i % 2 === 0, true).heading("a heading of some length".substring(i % 24, 24)).length
