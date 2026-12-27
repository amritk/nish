// The root grants one address to the package it links as `http`. The address
// binds that package under the name `pkg_app` imports it by too (NL2578).
import { fetchPage } from "pkg_app";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(1) : 0);
