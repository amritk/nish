// A module that imports the file `indexOfAny` is in and calls neither search.
import { asciiUpper } from "nish/text"

/** The byte at `i % 26` of the alphabet's capitals. */
export const plain = (i: i32): i32 => asciiUpper("abcdefghijklmnopqrstuvwxyz").charCodeAt(i % 26)
