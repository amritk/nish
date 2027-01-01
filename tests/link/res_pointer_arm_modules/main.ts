import { Shelf, boxed, keep, keepBox, keepWhy, label, nameOf, named, pass, size, thirds } from "./lib";

// A `Result` with one pointer arm, across a module boundary (#4629). `step`
// stores payloads that two calls deep allocated; `churn` then writes over any
// arena memory a frame gave back too early, before `see` reads them.

const churn = (): i32 => {
  let total = 0;
  for (let i = 0; i < 400; i++) {
    total += label(i).length;
  }
  return total;
};

const step = (i: i32, shelf: Shelf): i32 => {
  const pad = label(i + 5000);
  keep(pass(named(i - 2)), shelf);
  keepBox(boxed(i), shelf);
  keepWhy(thirds(i), shelf);
  return size(boxed(i)) + pad.length;
};

const see = (shelf: Shelf): string => {
  const last = shelf.last;
  const tail = last.ok ? last.value : `err ${last.error}`;
  return `${shelf.why} ${shelf.box.name} ${tail}`;
};

export const main = (): void => {
  const shelf = new Shelf();
  for (let i = 0; i < 6; i++) {
    const got = step(i, shelf);
    churn();
    console.log(`${got}: ${see(shelf)}`);
  }
  const ok = nameOf(4);
  const err = nameOf(-4);
  churn();
  console.log(ok.ok ? ok.value : "err");
  console.log(err.ok ? err.value : `err ${err.error}`);
};
