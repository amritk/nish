// WP49 stage 5, part 3: an array a method answers out of the shared object is
// the object's own; growing it is refused (NL2615).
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
  tally.list().push(new Item())
};
export const main = async (): Promise<i32> => {
  const tally = new Tally()
  spawn(work(tally, 1))
  return 0
};
