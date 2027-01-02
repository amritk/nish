# A page's list and counter, from a store class

What a page pays to read a [store class](../../docs/guide/using-nish/store.md)
through `nish/store`: one changed item in a list of 10,000, and one counter
written both as a store class and for the `store` option of `nish/vite`. The
figures are in [docs/BENCHMARKS.md](../../docs/BENCHMARKS.md#a-store-class-in-a-page-a-list-of-10000-and-a-counter);
this page is how to run them again.

```bash
npm run build
node bench/web-store-list/run.mjs               # checks the copies and the listener calls, then times 15 rounds a side, about 10 seconds
node bench/web-store-list/run.mjs --rounds 30   # more rounds; 5 is the least it takes
node bench/web-store-list/run.mjs --validate    # times nothing: prints the sizes and checks what each side does
```

The first run installs the exact Vite of `package-lock.json` into this
directory with `npm ci --ignore-scripts`. The repository's own `package.json`
gains nothing. CI runs none of this: the `web_signals_store` section of
`tests/run.js` holds the copies, the listener calls and the size of `nish/store`.

| File | What it is |
| --- | --- |
| `nish/counter.ts` | The counter as a store class |
| `nish/counter-exports.ts` | The same counter in module storage, for the `store` option |
| `src/class.mjs`, `src/option.mjs` | Each counter as a page uses it: the action, and a listener that is given the count |
| `src/list.mjs` | The todo list of `tests/link/store_class/todos.ts`, filled to a length |
| `run.mjs` | Builds, checks or times all of it; its header lists the options |
