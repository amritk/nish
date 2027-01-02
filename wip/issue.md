## What happens

After #4643, a function releases everything it allocated when it returns, as long as nothing it is given can hold a pointer and it answers a number, a boolean, an enum or nothing. Two ordinary shapes are outside that rule and still keep memory on every pass. Neither is unsafe, and neither is new: the release before #4643 keeps the same amount.

### 1. An object built in a loop body, then handed on

```ts
for (let i = 0; i < 200000; i++) {
  const r = readFileSync("page.txt"); // 4,096 bytes
  if (r.isOk()) {
    const page = new Page(r.value);
    total = (total + size(page)) % 1000;
  }
}
```

Reading a field of `page` in the loop is released. These uses of it are not:

| In the loop body | Peak KiB, 20,000 passes | 200,000 passes |
| --- | --- | --- |
| `page.text.length` | 5,448 | 5,448 |
| `size(page)`, a function | 86,636 | 855,024 |
| `page.size()`, a method | 86,644 | 855,028 |
| `let page`, assigned twice | 86,632 | 855,024 |
| `page.text = r.value` after `new Page("")` | 86,640 | 855,024 |
| `map.set("k", r.value)`, a `Map` made in the pass | 92,780 | 916,084 |

`heldFlow` in `src/analysis/escape.ts` answers "kept" for a holder that is passed on, rebound or filled by a field store after `new`, so the pass gets no release.

### 2. A function that takes an object which can hold a pointer

```ts
interface Config { path: string }

const load = (config: Config): i32 => {
  const r = readFileSync(config.path);
  if (!r.isOk()) {
    return 0;
  }
  const page = new Page(r.value);
  return size(page);
};
```

Called in the same loop, this goes from 86,640 KiB at 20,000 passes to 855,016 KiB at 200,000. With `load = (path: string)` and the same body it stays at 14,128 and 14,116 KiB.

`config` could hold `page`, and the walk stops at `new Page(r.value)`: `nish --explain-memory` says the allocation "is stored into memory, where this analysis stops following it".

## Who meets it

A program that runs for a long time and handles one file, message or request per pass with a context object in its parameters. The peak is single runs on Linux x86-64; the growth is about 4.3 KiB a pass, the page and its `Result`.

## What to do until then

Read the numbers and strings the work needs out of the object, and hand those to a second function that does the work (`docs/guide/language/memory.md`, "A function that gives its memory back").

## What would close it

- A fact per object parameter: whether the callee stores it, or anything reachable from it, into memory older than the call. `size(page)` and `page.size()` store nothing.
- For shape 2, whether the callee stores anything into an object parameter at all. `load` only reads `config`, so `page` cannot reach it.

Each needs its unsafe twin: a callee that does store the holder, directly, through an alias and through a second function, under AddressSanitizer.
