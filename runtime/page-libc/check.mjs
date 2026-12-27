#!/usr/bin/env node
// What a page's C asks of its host, refused by name (WP115 S1).
//
//   node runtime/page-libc/check.mjs <page.wasm> [module.ll ...]
//
// A page imports what its Nish declares, each a function whose IR carries
// `"wasm-import-module"` and `"wasm-import-name"`, and `nish.panic`, which its
// loader gives. Its C imports nothing: runtime/page-libc.c answers the WASI calls
// a page can, and any other call the linked C reaches is still an import here,
// after `--gc-sections` dropped what nothing reaches. So this reads the module
// itself and refuses every import it does not know, whoever asked for it.
import { readFileSync } from "node:fs";

const WASI = "wasi_snapshot_preview1";

/** The imports the IR declares, as `module.name`. */
const declared = (ir) =>
  [...ir.matchAll(/"wasm-import-module"="([^"]*)"[^}\n]*?"wasm-import-name"="([^"]*)"/g)].map(
    ([, module, name]) => `${module}.${name}`,
  );

/** What a page says of an import its C reaches. */
const refusal = (module, name) => {
  if (module !== WASI) {
    return `${module}.${name}: the C imports it, and only a page's Nish asks its host for anything`;
  }
  if (/^(?:path|fd)_/.test(name)) return `${name}: the C opens or reads a file, which a page has none of`;
  if (name.startsWith("sock_")) {
    return `${name}: the C uses the network; use \`nish/host/fetch\` or \`nish/host/socket\``;
  }
  return `${name}: the C calls it, and a page has nothing that answers`;
};

/**
 * The functions, tables and globals `wasm` imports, from its import section:
 * the engine that runs this may be older than what the module uses, a second
 * memory for one, and would refuse to compile it. Throws on what it cannot read.
 */
const imports = (wasm) => {
  const found = [];
  let at = 8;
  const number = () => {
    let value = 0;
    for (let shift = 1; ; shift *= 128) {
      if (at >= wasm.length) throw new Error("the module ends inside its import section");
      const byte = wasm[at++];
      value += (byte & 127) * shift;
      if (byte < 128) return value;
    }
  };
  const text = () => {
    const length = number();
    at += length;
    return wasm.toString("utf8", at - length, at);
  };
  const limits = () => {
    if (number() % 2 === 1) number();
    number();
  };
  if (wasm.toString("latin1", 0, 4) !== "\0asm") throw new Error("not a wasm module");
  while (at < wasm.length) {
    const section = number();
    const end = number() + at;
    if (end > wasm.length) throw new Error(`section ${section} runs past the end of the module`);
    if (section === 2) {
      for (let left = number(); left > 0; left--) {
        const module = text();
        const name = text();
        const kind = number();
        if (kind === 0) number();
        else if (kind === 1) {
          number();
          limits();
        } else if (kind === 2) limits();
        else if (kind === 3) at += 2;
        else throw new Error(`an import of kind ${kind}, ${module}.${name}`);
        if (kind !== 2) found.push({ module, name });
      }
      return found;
    }
    at = end;
  }
  return found;
};

const [, , page, ...modules] = process.argv;
const known = new Set(["nish.panic", ...modules.flatMap((file) => declared(readFileSync(file, "utf8")))]);
const refused = imports(readFileSync(page)).filter(({ module, name }) => !known.has(`${module}.${name}`));
for (const { module, name } of refused) console.error(`error: ${refusal(module, name)}`);
if (refused.length > 0) process.exit(2);
