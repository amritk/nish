# Generating many files

A code generator reads a description of something, an API, a schema, a set of
tables, and writes hundreds or thousands of files from it. The text of each
file is garbage as soon as the file is on disk, so the program should need
memory for its input and for about one file at a time, not for everything it
has ever written. This page shows three ways to write such a program, starting
with the one to use by default, and how to check that memory stays flat.

The reference sections are
[Memory model](../../reference/language/semantics-decisions.md#memory-model),
[`using a = arena()`](../../reference/language/builtins.md#using-a--arena) and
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
collect the pieces in a `string[]` and `join` them after the loop.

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
  const parts: string[] = [];
  parts.push(`export interface ${model.name} {\n`);
  for (const field of model.fields) {
    parts.push(`  ${field}: string;\n`);
  }
  parts.push("}\n");
  const wrote = writeFileSync(`${model.name}.ts`, parts.join(""));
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

`parts` belongs to `writeModel`, and the joined text goes to the file and no
further. The function answers an `i32`, which is copied, so nothing it
allocated can be reached once it returns, and the loop in `main` releases the
memory of each call before it starts the next.

Compile with
[`--explain-memory`](../../reference/language/semantics-decisions.md#explaining-kept-memory)
to see what the compiler decided. It reports the function and the loop inside
it, and says nothing about the loop in `main`, which is the one that matters:

```log
generate.ts:23:1: memory: `writeModel` keeps what it allocates until the memory of its caller is released, because an allocation it makes is held where this analysis does not prove it dead when it returns (a local assigned more than once, an array of its own, or a callee that keeps its argument); the first allocation it holds is on line 25
generate.ts:26:3: memory: this loop keeps what each pass allocates until the memory of `writeModel`'s caller is released, because line 27 grows `parts`, an array older than the pass
explain-memory: 1 of 2 allocating loops keep what a pass allocates past the pass; 1 of 2 allocating functions with a scalar result keep what they allocate past the call
```

So the pieces of one file stay until that file is written. The steps of
building each piece and the smaller tables `parts` outgrew stay with them, and
`join` makes the whole text once more, so a file costs several times its own
size while it is being written. What the program holds beyond its input is
therefore set by its largest file, however many files there are.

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
the standard library keeps panic sites no proof removes yet, and it will build
under the default once that code is made panic-free.

<!-- allow-panics: calls `std/region.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { Region, enterWith, free, regionWith } from "nish:region";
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

// A copy made where it is called: inside a region, the copy is the region's.
const copyOf = (text: string): string => {
  const bytes = bytesOf(text);
  return String.fromBytes(bytes, 0, bytes.length);
};

// The region's root: one module's parts, its header first.
const open = (tag: string): string[] => {
  const parts: string[] = [];
  parts.push(`// ${copyOf(tag)}\n`);
  return parts;
};

const addImport = (parts: string[], model: Model): i32 => {
  const name = copyOf(model.name);
  parts.push(`import { ${name} } from "./${name}.js";\n`);
  return 0;
};

const addReader = (parts: string[], model: Model): i32 => {
  const name = copyOf(model.name);
  parts.push(`export const read${name} = (text: string): ${name} => JSON.parse(text);\n`);
  return 0;
};

// Runs inside the region, because the joined text may not leave it.
const save = (parts: string[], tag: string): i32 => {
  const wrote = writeFileSync(`${tag}.ts`, parts.join(""));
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
  const targets: Region<string[]>[] = [];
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
  `parts` array, is its root. `enterWith` hands that array back on every pass,
  and what a pass pushes is allocated in the region.
- `copyOf` copies the model's name into the region. A region may not point at
  memory outside it, and the compiler counts a string built from an outside
  string as pointing there, so a template over `model.name` itself is refused
  ([NL2610](../../reference/diagnostics/nl2xxx.md#nl2610)). Numbers need no copy.
- `save` joins and writes inside the region, because `enter` and `enterWith`
  cannot answer a string
  ([NL2611](../../reference/diagnostics/nl2xxx.md#nl2611)). It answers the error code.
- `free` gives back the parts, the copies and the joined text together. Free
  each target as soon as it is written, not after the last one.

`--explain-memory` lists the loops around `enterWith` as keeping what they
allocate. For those loops that memory is the region's, and `free` returns it.

## Checking that memory stays flat

`Arena.mark()` answers how far the arena has been filled. If a run of the
generator releases what it allocates, the mark is the same before and after
it. Put the work in a function of its own, run it once so that anything made
only once is made, and compare the marks around many more runs:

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

// One file: 0, or the error code of the write.
const writeModel = (model: Model): i32 => {
  const parts: string[] = [];
  parts.push(`export interface ${model.name} {\n`);
  for (const field of model.fields) {
    parts.push(`  ${field}: string;\n`);
  }
  parts.push("}\n");
  const wrote = writeFileSync(`${model.name}.ts`, parts.join(""));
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
forgot to free.

## Which one to use

| The file is | Use |
| --- | --- |
| built in one go | a function that answers a number |
| built inline in a loop body | `using a = arena()` as the body's first line |
| gathered over several passes, beside others | a region per file, freed once it is written |
