// The `std/` modules whose C calls Android has no answer to: each import is
// refused where it is written, whatever the program uses from it.
import { PREFORK_STOPPED } from "nish/net/prefork"
import { RING_EMPTY } from "nish/sync/ring"

console.log(`${PREFORK_STOPPED} ${RING_EMPTY}`)
