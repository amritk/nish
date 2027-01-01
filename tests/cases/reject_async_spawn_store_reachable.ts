// WP49 stage 5, part 3: what a field of the shared object points at is shared
// too; a store into it is refused (NL2609).
import { sleep, spawn } from "nish:async"

class Item {
  n: i32 = 0
}

class Tally {
  hits: i32 = 0
  label: string = ""
  item: Item
  items: Item[]
  child: Tally | null = null
  constructor() {
    this.item = new Item()
    this.items = []
  }
  keep(it: Item): void {
    this.item = it
  }
  list(): Item[] {
    return this.items
  }
}

const work = async (tally: Tally, ms: i32): Promise<void> => {
  await sleep(ms)
  const c = tally.child
  if (c !== null) {
    c.item = new Item()
  }
};
export const main = async (): Promise<i32> => {
  const tally = new Tally()
  spawn(work(tally, 1))
  return 0
};
