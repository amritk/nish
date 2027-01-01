// `pkg_app` is a linked directory, reached by a path and by its name. Its own
// `pkg_http` is the one above its real directory, whichever import is first.
import { twice } from "./node_modules/pkg_app/src/twice";
import { page } from "pkg_app";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? page(twice(1)) : 0);
