// The root grants one directory to the package it links as `http`, and a
// sandboxed build is held to that directory.
import { fetchPage } from "pkg_app";

// Never reads: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(1) : 0);
