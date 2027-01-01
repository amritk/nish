# Generating many files

A code generator reads a description of something, an API, a schema, a set of
tables, and writes hundreds or thousands of files from it. The text of each
file is garbage as soon as the file is on disk, so the program should need
memory for its input and for about one file at a time, not for everything it
has ever written. This page shows four ways to write such a program, starting
with the one to use by default, and how to check that memory stays flat.

The reference sections are
[Memory model](../../reference/language/memory-model.md),
[`using a = arena()`](../../reference/language/builtins.md#using-a--arena),
[Builders: `nish:string`](../../reference/language/builtins.md#builders-nishstring) and
[Regions: `nish:region`](../../reference/language/builtins.md#regions-nishregion).

## Two shapes that keep every file

Two habits from JavaScript make a generator's memory grow with its output.
The first builds a file with `+`:

```ts
let text = "";
for (const field of model.fields) {
  text = text + `  ${field}: string;\n`;   // warning: copies all of `text` on every pass
}
```

Strings do not change once made, so each `+` makes a new string holding
everything so far and leaves the old one behind. A file of a thousand lines
copies its first line a thousand times. The compiler warns
([NL9002](../../reference/diagnostics/nl9xxx.md#nl9002)) and names the fix, which is to
collect the pieces in a `string[]` and `join` them after the loop. A builder,
which the next section uses, does the same with less memory.

The second collects finished files in an array that outlives the loop:

```ts
const files: string[] = [];
for (const model of spec.models) {
  files.push(render(model));   // every file's text is reachable from `files`
}
```

Nothing a pass made can be released while `files` can still reach it, so the
program holds all its output at once. Write each file where you build it
instead.

## A function per file

Give each file a function that builds the text, writes it and answers a
number. This is the shape to start from. The example on this page is a small
generator: it reads a JSON description of some models with
[`nish/json-typed`](standard-library.md#nishjson-typed) and writes one
TypeScript file for each.

<!-- nish:ok -->
```ts
import { builder } from "nish:string";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Model {
  name: string = "";
  tag: string = "";
  fields: string[] = [];
}

class Spec {
  models: Model[] = [];
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

// One file: 0, or the error code of the write.
const writeModel = (model: Model): i32 => {
  const out = builder();
  out.append(`export interface ${model.name} {\n`);
  for (const field of model.fields) {
    out.append(`  ${field}: string;\n`);
  }
  out.append("}\n");
  const wrote = writeFileSync(`${model.name}.ts`, out);
  return wrote.isErr() ? wrote.error : 0;
};

export const main = (): i32 => {
  const text = `{"models":[
    {"name":"Pet","tag":"pets","fields":["id","name"]},
    {"name":"Owner","tag":"people","fields":["id","email"]},
    {"name":"Toy","tag":"pets","fields":["id","colour"]}]}`;
  const body = bytesOf(text);
  const spec = new Spec();
  if (jsonDecode(new JsonDecoder(body, 0, toI32(body.length), new JsonLimits()), spec) !== 0) {
    return 1;
  }
  for (const model of spec.models) {
    if (writeModel(model) !== 0) {
      return 1;
    }
  }
  console.log(`${spec.models.length} files written`);
  return 0;
};
```

That prints `3 files written`, and `Pet.ts` holds:

```
export interface Pet {
  id: string;
  name: string;
}
```

`builder()` makes a string builder, which collects text outside the arena.
Appending a template adds its parts one after another, so no string is built
for the line itself. A part whose value has to be computed as a string first,
such as a call that answers one, still makes that string. `writeFileSync` takes
the builder itself, so the whole text is never built as a string. A builder is freed with the memory of the call that made it, so
there is nothing to close.

`out` belongs to `writeModel`, and its text goes to the file and no further.
The function answers an `i32`, which is copied, so nothing it allocated can be
reached once it returns: each call releases its own memory as it returns, before
the loop in `main` starts the next.

Compile with
[`--explain-memory`](../../reference/language/semantics-decisions/explaining-kept-memory.md)
to see what the compiler decided. It names each loop or function that keeps
memory it allocated, and here there is none to name:

```log
explain-memory: 0 of 0 allocating loops keep what a pass allocates past the pass; 0 of 2 allocating functions with a scalar result keep what they allocate past the call
```

The loop inside `writeModel` is not counted, because its appends allocate
nothing in the arena. While a file is being written the program holds its text
once, in the builder, whose storage doubles as it grows. What the program holds beyond its input is therefore
set by its largest file, however many files there are.

Keep the function's result a number, a `boolean` or an `enum`. One that
answers the text hands the memory to its caller, and you are back to deciding
there when it dies.

## An arena block per file

When the file is built inline in a loop body, open the body with
`using a = arena()`. Everything allocated in the block is released when the
block ends, on every pass:

<!-- nish:ok -->
```ts
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Model {
  name: string = "";
  tag: string = "";
  fields: string[] = [];
}

class Spec {
  models: Model[] = [];
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const text = `{"models":[
    {"name":"Pet","tag":"pets","fields":["id","name"]},
    {"name":"Owner","tag":"people","fields":["id","email"]},
    {"name":"Toy","tag":"pets","fields":["id","colour"]}]}`;
  const body = bytesOf(text);
  const spec = new Spec();
  if (jsonDecode(new JsonDecoder(body, 0, toI32(body.length), new JsonLimits()), spec) !== 0) {
    return 1;
  }
  for (const model of spec.models) {
    using a = arena();
    const parts: string[] = [];
    parts.push(`export interface ${model.name} {\n`);
    for (const field of model.fields) {
      parts.push(`  ${field}: string;\n`);
    }
    parts.push("}\n");
    if (writeFileSync(`${model.name}.ts`, parts.join("")).isErr()) {
      return 1;
    }
  }
  console.log(`${spec.models.length} files written`);
  return 0;
};
```

It writes the same three files. Declare `parts` inside the block, as here. The
block is a promise the compiler checks, so storing something made inside it
anywhere that outlives it is an error rather than a leak:

<!-- nish:err NL2422 -->
```ts
export const main = (): i32 => {
  const names = ["Pet", "Owner"];
  const written: string[] = [];
  for (const name of names) {
    using a = arena();
    written.push(`${name}.ts`);   // error: `written` is older than the block
  }
  return written.length;
};
```

The check is cautious about calls. A call to a function that stores what it
allocates, such as a constructor that fills a field with a new array, is
refused inside the block even when the object is local
([NL2424](../../reference/diagnostics/nl2xxx.md#nl2424)). Move such a file into a
function of its own, as in the first shape. The other rules are under
[Memory](../language/memory.md).

## A region per target

Some outputs cannot be finished in one go. A barrel file, or one module per
tag, gathers a fragment from many models, often over several passes, so
several unfinished files are alive at once and neither shape above fits. Give
each such file a [region](../language/regions.md): memory of its own that you
free when the file is written.

The example writes one module per tag. The first pass over the models adds the
imports and the second adds the functions. It builds with
[`--allow-panics`](cli.md#asking-what-a-program-can-do): `nish:region`'s code in
the standard library keeps panic sites the compiler does not prove away, and a
default build refuses a program that reaches one.

<!-- allow-panics: calls `std/region.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { Region, enterWith, free, regionWith } from "nish:region";
import { Builder, builder } from "nish:string";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Model {
  name: string = "";
  tag: string = "";
  fields: string[] = [];
}

class Spec {
  models: Model[] = [];
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

// The region's root: one module's text, its header first.
const open = (tag: string): Builder => {
  const out = builder();
  out.append(`// ${tag}\n`);
  return out;
};

const addImport = (out: Builder, model: Model): i32 => {
  out.append(`import { ${model.name} } from "./${model.name}.js";\n`);
  return 0;
};

const addReader = (out: Builder, model: Model): i32 => {
  out.append(`export const read${model.name} = (text: string): ${model.name} => JSON.parse(text);\n`);
  return 0;
};

// Runs inside the region, because the builder may not leave it.
const save = (out: Builder, tag: string): i32 => {
  const wrote = writeFileSync(`${tag}.ts`, out);
  return wrote.isErr() ? wrote.error : 0;
};

export const main = (): i32 => {
  const text = `{"models":[
    {"name":"Pet","tag":"pets","fields":["id","name"]},
    {"name":"Owner","tag":"people","fields":["id","email"]},
    {"name":"Toy","tag":"pets","fields":["id","colour"]}]}`;
  const body = bytesOf(text);
  const spec = new Spec();
  if (jsonDecode(new JsonDecoder(body, 0, toI32(body.length), new JsonLimits()), spec) !== 0) {
    return 1;
  }
  const tags = ["pets", "people"];
  const targets: Region<Builder>[] = [];
  for (const tag of tags) {
    targets.push(regionWith(tag, open));
  }
  for (const model of spec.models) {
    for (let t: i32 = 0; t < targets.length && t < tags.length; t++) {
      if (tags[t] === model.tag) {
        enterWith(targets[t], model, addImport);
      }
    }
  }
  for (const model of spec.models) {
    for (let t: i32 = 0; t < targets.length && t < tags.length; t++) {
      if (tags[t] === model.tag) {
        enterWith(targets[t], model, addReader);
      }
    }
  }
  let failed = 0;
  for (let t: i32 = 0; t < targets.length && t < tags.length; t++) {
    const target = targets[t];
    if (enterWith(target, tags[t], save) !== 0) {
      failed = 1;
    }
    free(target);
  }
  console.log(`${targets.length} modules written`);
  return failed;
};
```

That prints `2 modules written`, and `pets.ts` holds:

```
// pets
import { Pet } from "./Pet.js";
import { Toy } from "./Toy.js";
export const readPet = (text: string): Pet => JSON.parse(text);
export const readToy = (text: string): Toy => JSON.parse(text);
```

Four things make it work:

- `regionWith(tag, open)` makes the region, and what `open` answers, the
  builder, is its root. `enterWith` hands that builder back on every pass.
- `append` copies the text into the builder. A region may not point at memory
  outside it, so an array of strings would need its own copy of `model.name`
  ([NL2610](../../reference/diagnostics/nl2xxx.md#nl2610)); a builder keeps
  bytes, not strings, and needs none.
- `save` writes the builder inside the region and answers the error code, so
  nothing is copied out of the region.
- `free` gives back the builder's bytes. Free
  each target as soon as it is written, not after the last one.

`--explain-memory` lists one loop here, the one that makes the regions, because
it grows `targets`. What that loop keeps is the array of regions, one entry per
target, and none of the text.

## Write a big file in parts

A builder holds a whole file until you write it. Most files are small enough
for that, but one that grows with the input, such as an index with a line per
model, can be larger than everything else the program holds. Write such a file
in parts: `fileCreate` from `nish:fs` opens it once, and you empty the builder
into it whenever the builder is full enough.

<!-- nish:ok -->
```ts
import { fileCreate } from "nish:fs";
import { builder } from "nish:string";

const FLUSH: i32 = 65536;

const writeIndex = (path: string, names: string[]): Result<void, i32> => {
  using file = fileCreate(path).orReturn();
  const out = builder();
  for (const name of names) {
    out.append(`export * from "./${name}";\n`);
    if (out.length >= FLUSH) {
      file.write(out).orReturn();
      out.clear();
    }
  }
  return file.write(out); // what is left since the last flush
};

export const main = (): i32 => {
  const r = writeIndex("index.ts", ["user", "order"]);
  if (!r.ok) {
    console.error(`cannot write index.ts: errno ${r.error}`);
    return 1;
  }
  return 0;
};
```

- **`using` closes the file** on every way out of the function, an early
  `orReturn()` included. A file that nothing closes does not compile. Under
  Node 22 `using` closes nothing, so each file stays open until the program
  exits. Under any version of Node, so does a file whose `FileWriter` is a field
  of your own class.
- **Only `fileCreate` makes a `FileWriter`.** `new FileWriter(…)` does not
  compile, and nor does `--emit-header` of an exported function that takes or
  returns one.
- **`write` leaves the builder as it is.** Without the `clear()`, the next
  write sends the same text again. `clear()` keeps the builder's memory, so the
  loop reuses one block.
- **Check every write.** Each answers a `Result`, and one you ignore does not
  compile. A failed write leaves a file with only part of its text, so remove
  it, or write to a second name and call `renameSync` at the end if a reader
  must never see half a file.
- **The last write is easy to forget.** What was added since the last flush is
  still in the builder when the loop ends.

`fileCreate` empties a file that is already there. To add to one, use
`appendFileSync`, which takes a builder too. `file.writeBytes(bytes, start, end)`
writes part of a `u8[]` between the builder's writes. A `wasm32` build has no
builder, so it has no `fileCreate` either.

## Checking that memory stays flat

`Arena.mark()` answers how far the arena has been filled. If a run of the
generator releases what it allocates, the mark is the same before and after
it. Put the work in a function of its own, run it once so that anything made
only once is made, and compare the marks around many more runs:

<!-- nish:ok -->
```ts
import { builder } from "nish:string";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Model {
  name: string = "";
  tag: string = "";
  fields: string[] = [];
}

class Spec {
  models: Model[] = [];
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

// One file: 0, or the error code of the write.
const writeModel = (model: Model): i32 => {
  const out = builder();
  out.append(`export interface ${model.name} {\n`);
  for (const field of model.fields) {
    out.append(`  ${field}: string;\n`);
  }
  out.append("}\n");
  const wrote = writeFileSync(`${model.name}.ts`, out);
  return wrote.isErr() ? wrote.error : 0;
};

// Every file once: 0, or the first error code.
const generate = (spec: Spec): i32 => {
  for (const model of spec.models) {
    const code = writeModel(model);
    if (code !== 0) {
      return code;
    }
  }
  return 0;
};

export const main = (): i32 => {
  const text = `{"models":[
    {"name":"Pet","tag":"pets","fields":["id","name"]},
    {"name":"Owner","tag":"people","fields":["id","email"]},
    {"name":"Toy","tag":"pets","fields":["id","colour"]}]}`;
  const body = bytesOf(text);
  const spec = new Spec();
  if (jsonDecode(new JsonDecoder(body, 0, toI32(body.length), new JsonLimits()), spec) !== 0) {
    return 1;
  }
  if (generate(spec) !== 0) {   // warm up: whatever is made once is made here
    return 1;
  }
  const before = Arena.mark();
  for (let round: i32 = 0; round < 1000; round++) {
    if (generate(spec) !== 0) {
      return 1;
    }
  }
  const flat = Arena.mark() === before;
  console.log(flat ? "flat" : "growing");
  return flat ? 0 : 1;
};
```

That prints `flat`. Compare `Arena.mark()` and not `Arena.used()`: the arena
grows in chunks, and `used` counts only the bytes of the current one, so its
number starts again whenever a growing program is given a new chunk. Keep the
calls to `Arena.mark()` outside the loop that does the work, because a function
that reads the mark gets no automatic release of its own passes. Memory in a
region is not in the arena, so this checks the first two shapes, and for the
third that nothing leaked out of the regions; it does not notice a region you
forgot to free. A builder's bytes are not in the arena either; they are freed
with the memory of the call that made the builder.

## Which one to use

| The file is | Use |
| --- | --- |
| built in one go | a function that answers a number |
| built inline in a loop body | `using a = arena()` as the body's first line |
| gathered over several passes, beside others | a region per file, freed once it is written |
| large, or growing with the input | `fileCreate`, with the builder written and cleared as it fills |
