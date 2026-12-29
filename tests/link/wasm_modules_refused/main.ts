import { Database } from "nish/sqlite"
import { RING_EMPTY } from "nish/sync/ring"
import { RELAXED } from "nish/sync/shm"

// Each module is a layer over C functions no wasm page links, so a freestanding
// wasm32 build is refused at the import, whatever it uses, rather than left to
// fail at the link on a symbol the program never wrote.
export const orders = (): i32 => RELAXED + RING_EMPTY

export const isOpen = (db: Database | null): boolean => db !== null
