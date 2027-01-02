/**
 * `nish/vite` (WP50 stage 1): a Vite plugin that lets a page import a Nish
 * module as the TypeScript it is and get, in a build, the wasm build of it.
 *
 * The entries are the modules compiled to wasm, `nish({ entries })`, paths
 * from the root. (The root package.json's `nish` field cannot name them yet:
 * the compiler refuses a key there other than `noPanic`, `capabilities` and
 * `host`.) In
 * `vite build` an import that resolves to one is answered with a generated
 * module. The plugin compiles the entry with `nish --target wasm32 --emit-dts`,
 * links the IR of every module the entry reads, and the C its `nish.link`
 * names (`--emit-link`), with `scripts/build.sh --profile wasm-host --inline`,
 * and the generated module calls the loader's `loadSync` on the inlined bytes
 * and re-exports each export by name. The page fetches nothing and awaits
 * nothing. In `vite serve` the import is left to Vite, which serves the
 * TypeScript, unless the entry reads a `nish/` package module (WP97 S9): the
 * library calls builtins a browser lacks, so that entry gets the module a
 * build does. An edit to any file an entry reads loads its module again.
 *
 * An entry the `store` option names is a store as well (WP97 S6, the contract
 * in docs/wp97-web-frameworks.md section 6): its generated module wraps the
 * exports in `nishStoreOf`. It has a generated module under `vite serve` too,
 * around the entry's TypeScript when that is what is served. The compiler runs
 * there for the export names, so both modes refuse the same entries.
 *
 * An entry that imports host modules (WP50 stage 2) is instantiated with
 * them: the generated module imports each one the `.d.ts` names in `Imports`
 * and passes them as `host`, so the page passes nothing. One seam is left for
 * a later stage of docs/wp50-wasm-host.md: the `.nish` client specifier in
 * `resolveId`.
 *
 * The plugin drives the hooks Vite and Rollup share (`configResolved`,
 * `buildStart`, `resolveId`, `load`) and Vite's `handleHotUpdate`, so `tests/run.js` calls
 * them directly, with no Vite.
 */
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const packageDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PREFIX = "\0nish-entry:";
/**
 * Marks a store entry's own TypeScript under `vite serve`. Vite serves a
 * module by its URL, and the plain URL is the generated module's.
 */
const SOURCE = "?nish-source";

/**
 * The host modules an entry imports, as absolute paths: the
 * `typeof import("...")` members of the `.d.ts`'s `Imports` type, each a
 * specifier from the `.d.ts`'s directory written without its `.ts`, which is
 * put back so the import names the file. None when there is no `Imports`.
 */
function hostModules(dts, dir) {
  const line = dts.split("\n").find((l) => l.startsWith("export type Imports = "));
  if (line === undefined) return [];
  return [...line.matchAll(/typeof import\("([^"]+)"\)/g)].map((m) => `${path.resolve(dir, m[1])}.ts`);
}

/**
 * The import lines and the import object an entry is instantiated with: each
 * host module imported whole and passed under `host`, or `{}` with none.
 */
function importsFor(hosts) {
  const lines = hosts.map((h, i) => `import * as __nishHost${i} from ${JSON.stringify(h)};`);
  if (hosts.length === 0) return { lines, object: "{}" };
  const host = hosts.length === 1 ? "__nishHost0" : `{ ${hosts.map((_, i) => `...__nishHost${i}`).join(", ")} }`;
  return { lines, object: `{ host: ${host} }` };
}

/**
 * The names the loader returns, read from the `Exports` interface of the
 * `.d.ts` the same compile wrote: one member a line, `memory` included.
 */
function exportNames(dts) {
  const body = dts.slice(dts.indexOf("export interface Exports {"));
  const names = [];
  for (const m of body.slice(0, body.indexOf("\n}")).matchAll(/^ {2}(?:readonly )?([A-Za-z_$][\w$]*)[(:]/gm)) {
    names.push(m[1]);
  }
  return names;
}

/**
 * The names in `Exports` the entry itself exports, without the members the
 * loader adds (`memory`, `views()`), which the TypeScript does not have. The
 * `.d.ts` puts `/** <entry>: <signature>` over each one, the entry spelled as
 * the compiler was given it.
 */
function ownNames(dts, entry) {
  const lines = dts.split("\n");
  const mark = `  /** ${entry}: `;
  return exportNames(dts).filter((name) => lines.some((l, i) => l.startsWith(mark) && lines[i + 1].startsWith(`  ${name}(`)));
}

/**
 * The store over an entry's exports: the exports, wrapped, with `subscribe`
 * and `version`. An export not in `readOnly` may write, so after each call to
 * one the version moves and every subscriber is told.
 *
 * Its source text is written into each store entry's generated module, so it
 * uses nothing from this file.
 */
function nishStoreOf(raw, readOnly) {
  const subscriptions = new Set();
  let moves = 0;
  let running = 0;
  let telling = false;
  const store = {};

  // Every subscription is told even when one throws: the others still show
  // the state from before the call.
  const tell = (told, errors) => {
    const outer = telling;
    telling = true;
    for (const subscription of told) {
      if (subscription.stopped) continue;
      try {
        subscription.run(store);
      } catch (error) {
        errors.push(error);
      }
    }
    telling = outer;
  };

  const writing = (name, call) => {
    return (...args) => {
      if (telling) {
        throw new Error(
          `nish/vite: \`${name}\` was called while the store's subscribers were being told of a change. ` +
            `If it only reads, name it in the entry's \`readOnly\`; if it writes, call it after they return.`,
        );
      }
      const errors = [];
      let result;
      running += 1;
      try {
        result = call(...args);
      } catch (error) {
        errors.push(error);
      }
      running -= 1;
      // An export that threw may have written first, so it is told of too.
      moves += 1;
      // A call made by a host function waits for the outer call: until that
      // returns, the module refuses the reads a subscriber makes.
      if (running === 0) tell([...subscriptions], errors);
      if (errors.length > 0) {
        // The caller gets one error, so the others are logged.
        for (const error of errors.slice(1)) console.error(error);
        throw errors[0];
      }
      return result;
    };
  };

  for (const [name, value] of Object.entries(raw)) {
    store[name] = typeof value !== "function" || readOnly.includes(name) ? value : writing(name, value);
  }
  store.subscribe = (run) => {
    const subscription = { run, stopped: false };
    const errors = [];
    tell([subscription], errors);
    if (errors.length > 0) throw errors[0];
    subscriptions.add(subscription);
    return () => {
      subscription.stopped = true;
      subscriptions.delete(subscription);
    };
  };
  store.version = () => moves;
  return store;
}

/** The C files a link file names: the ones a change of which changes the module. */
function linkedFiles(link) {
  const lines = link.split("\n");
  return lines.filter((_, i) => lines[i - 1] === "--link-source" || lines[i - 1] === "--link-prebuilt");
}

/**
 * The specifiers a Nish file's `import` and `export ... from` declarations
 * name, read without a parse. A string or comment that looks like one is read
 * as one, which costs a wasm build or a needless reload, never a wrong module.
 * Each character can match in one way only, so a file with no `from` to find
 * takes no longer than one with it.
 */
function specifiersOf(text) {
  const declaration = /(?:^|;|\*\/)[ \t]*(?:import|export)\b(?:[^"'`;=(/]|\/\/[^\n]*\n|\/\*[^*]*\*+(?:[^/*][^*]*\*+)*\/)*?\bfrom\s*["']([^"'\n]+)["']/gm;
  return [...text.matchAll(declaration)].map((m) => m[1]);
}

/** The file a relative specifier of `file` names, as the compiler resolves it: `./x`, `./x.js` and `./x.ts` are all `x.ts`. */
const importedFile = (file, specifier) => `${path.resolve(path.dirname(file), specifier).replace(/\.[jt]s$/, "")}.ts`;

/**
 * The file a module's IR was compiled from, its `source_filename`: absolute
 * for the app's files and its packages', `std/<name>.ts` for the library's.
 * LLVM writes a byte it does not print as `\XX`.
 */
function sourceOf(ir) {
  const name = /^source_filename = "([^"]*)"/m.exec(ir)?.[1] ?? "";
  return decodeURIComponent(name.replaceAll("%", "%25").replace(/\\([0-9A-Fa-f]{2})/g, "%$1"));
}

/** A file's text, or `undefined` when it cannot be read. */
const textOf = (file) => (kind(file) === "file" ? readFileSync(file, "utf8") : undefined);

/** Vite's default `resolve.extensions`, in the order it tries them. */
const VITE_EXTENSIONS = [".mjs", ".js", ".mts", ".ts", ".jsx", ".tsx", ".json"];

/** Whether `p` is a file (`"file"`), a directory (`"dir"`) or neither. */
const kind = (p) => {
  const st = statSync(p, { throwIfNoEntry: false });
  return st?.isFile() ? "file" : st?.isDirectory() ? "dir" : undefined;
};

/** The plugin. `compiler` and `buildScript` default to the ones in this package. */
export default function nish(options = {}) {
  const compiler = options.compiler ?? path.join(packageDir, "bin", "nish");
  const buildScript = options.buildScript ?? path.join(packageDir, "scripts", "build.sh");
  const runtimeWasm = path.join(packageDir, "runtime", "runtime-wasm.c");
  let root = process.cwd();
  let building = false;
  let cacheDir = path.join(root, "node_modules", ".vite");
  let entries = new Set();
  let stores = new Map();
  let extensions = VITE_EXTENSIONS;
  /** The files each entry was last seen to read, itself included. */
  let read = new Map();
  /** Each entry's directory below the cache's `nish/`. */
  let dirs = new Map();
  /** Whether `vite serve` last ran each entry as wasm. */
  const ranAsWasm = new Map();
  /** The last build of each entry, which the next one waits for: they share a directory. */
  const turns = new Map();

  const configure = (config) => {
    root = config.root ?? root;
    extensions = config.resolve?.extensions ?? VITE_EXTENSIONS;
    building = config.command === "build";
    cacheDir = config.cacheDir ?? path.join(root, "node_modules", ".vite");
    entries = new Set((options.entries ?? []).map((e) => path.resolve(root, e)));
    stores = new Map(Object.entries(options.store ?? {}).map(([key, marks]) => [path.resolve(root, key), marks?.readOnly]));
    read = new Map([...entries].map((entry) => [entry, new Set([entry])]));
    dirs = new Map();
    for (const entry of entries) {
      let name = path.relative(root, entry).replace(/[\\/]/g, "_");
      // `a/b.ts` and `a_b.ts` flatten to one name, and each compile empties its
      // directory. macOS and Windows also take `A_b.ts` for the same one.
      const same = (other) => other.toLowerCase() === name.toLowerCase();
      while ([...dirs.values()].some(same)) name += "_";
      dirs.set(entry, name);
    }
  };
  configure({ root });

  /** Refuses a wrong `store` option, once Vite's root says which files it names. */
  const checkStores = () => {
    for (const [key, marks] of Object.entries(options.store ?? {})) {
      if (!entries.has(path.resolve(root, key))) {
        throw new Error(`nish/vite: \`store\` names ${key}, which is not in \`entries\`.`);
      }
      if (!Array.isArray(marks?.readOnly)) {
        throw new Error(
          `nish/vite: the \`store\` entry ${key} needs \`readOnly\`, an array of the exports that only read. ` +
            "It may be empty: every other export counts as a write.",
        );
      }
    }
  };

  /** Runs `job` once every earlier one for `entry` has ended. */
  const inTurn = (entry, job) => {
    const turn = (turns.get(entry) ?? Promise.resolve()).then(job);
    turns.set(
      entry,
      turn.catch(() => {}),
    );
    return turn;
  };

  /**
   * The host modules of `entry`, from the option and the nearest `package.json`
   * above it: the page's own JavaScript, so its imports are not the entry's.
   */
  const hostFiles = (entry) => {
    const named = (options.host ?? []).map((h) => path.resolve(root, h));
    let dir = path.dirname(entry);
    while (kind(path.join(dir, "package.json")) !== "file" && dir !== path.dirname(dir)) dir = path.dirname(dir);
    try {
      const host = JSON.parse(textOf(path.join(dir, "package.json")) ?? "{}").nish?.host;
      if (Array.isArray(host)) named.push(...host.map((h) => path.resolve(dir, String(h))));
    } catch {
      // The compiler reports a manifest it cannot read.
    }
    return new Set(named);
  };

  /**
   * What `from`, files of `entry`'s build, read, followed through their
   * relative imports with no compile: the `files`, whether one of them imports
   * the library (`nish/...`), and whether one imports an npm package, whose
   * files only the compiler finds.
   */
  const scan = (entry, from = [entry]) => {
    const hosts = hostFiles(entry);
    const files = new Set(from);
    let library = false;
    let packages = false;
    for (const file of files) {
      if (hosts.has(file)) continue;
      for (const specifier of specifiersOf(textOf(file) ?? "")) {
        if (/^\.\.?\//.test(specifier)) {
          files.add(importedFile(file, specifier));
        } else if (specifier.startsWith("nish/")) library = true;
        else if (specifier !== "nish" && !specifier.startsWith("nish:")) packages = true;
      }
    }
    return { files, library, packages };
  };

  /**
   * Scans `entry` and notes the files it reads. Those of an npm package are not
   * among them, so the ones the last compile found are kept.
   */
  const scanEntry = (entry) => {
    const scanned = scan(entry);
    read.set(entry, new Set(scanned.packages ? [...read.get(entry), ...scanned.files] : scanned.files));
    return scanned;
  };

  /**
   * Whether `vite serve` runs `entry` as `wasm`: it reads a `nish/` package
   * module, directly or through another file. `compiled` is the compile that
   * was needed to tell, if one was. When that fails, the last answer stands: as
   * wasm the page is shown the error, and otherwise `warn` is given it, since
   * the TypeScript may still run.
   */
  const servedAsWasm = async (entry, warn) => {
    const { library, packages } = scanEntry(entry);
    let wasm = library;
    let compiled;
    if (!library && packages) {
      try {
        compiled = await inTurn(entry, () => compileEntry(entry));
        wasm = scan(entry, compiled.sources).library;
      } catch (e) {
        wasm = ranAsWasm.get(entry) ?? false;
        if (!wasm) warn?.(`nish/vite: ${path.relative(root, entry)} runs as TypeScript, because it does not compile.\n${e.message}`);
      }
    }
    ranAsWasm.set(entry, wasm);
    return { wasm, compiled };
  };

  /**
   * Compile one entry, with no link, giving `watch` each file it reads;
   * resolves to its cache directory `dir`, the `fresh` one below it that the
   * compile wrote to, its stem there, its `.d.ts`, the IR of each module it
   * reads, and the files of those that are not the library's.
   */
  const compileEntry = async (entry, watch = () => {}) => {
    // Asked for before the compile, so mending an imported file that fails it rebuilds.
    const { files } = scanEntry(entry);
    for (const file of files) watch(file);
    const stem = path.basename(entry, path.extname(entry));
    const dir = path.join(cacheDir, "nish", dirs.get(entry));
    // Emptied for each compile: the IR of a module no longer imported would be linked.
    const fresh = path.join(dir, "fresh");
    rmSync(fresh, { recursive: true, force: true });
    mkdirSync(fresh, { recursive: true });
    const dts = path.join(fresh, `${stem}.d.ts`);
    const link = path.join(fresh, `${stem}.link`);
    const host = (options.host ?? []).flatMap((h) => ["--host", path.resolve(root, h)]);
    const outputs = ["--emit-dts", dts, "--emit-link", link, "-o", `${fresh}/`];
    await run(compiler, [entry, "--target", "wasm32", ...host, ...outputs], { cwd: root }).catch((e) => {
      // The scan does not find an npm package's files, so the ones at fault are
      // taken from the errors: mending one has to build again too.
      for (const [, file] of String(e.stderr).matchAll(/^(.+?\.ts):\d+:\d+: /gm)) {
        if (!path.isAbsolute(file)) continue;
        read.get(entry).add(file);
        watch(file);
      }
      throw e;
    });
    const written = readdirSync(fresh).filter((name) => name.endsWith(".ll"));
    const modules = written.sort().map((name) => {
      const ll = path.join(fresh, name);
      return { ll, ir: readFileSync(ll, "utf8") };
    });
    // The module the compiler writes for an exported store class names no file,
    // and a dev server fails to resolve a watched file that does not exist.
    const sources = modules.map(({ ir }) => sourceOf(ir)).filter((source) => path.isAbsolute(source) && kind(source) === "file");
    read.set(entry, new Set([...files, ...sources]));
    for (const source of sources) watch(source);
    return { dir, fresh, stem, modules, sources, link, types: readFileSync(dts, "utf8") };
  };

  /** Compile and link one entry, giving `watch` each file it reads; resolves to the paths the generated module imports. */
  const buildEntry = async (entry, watch) => {
    const { dir, fresh, stem, modules, link, types } = await compileEntry(entry, watch);
    // `vite build --watch` rebuilds for a change of the C, which no import
    // names. Asked for before the link, so mending C that fails it rebuilds.
    const linked = readFileSync(link, "utf8");
    for (const source of linkedFiles(linked)) watch(source);
    const loaderText = readFileSync(path.join(fresh, `${stem}.mjs`), "utf8");
    // The generated module imports `loadSync`. A compiler older than it writes
    // a loader without one, which Rollup would report only as a missing
    // export of a file in the cache, naming neither the compiler nor the fix.
    if (!/^export function loadSync\(/m.test(loaderText)) {
      const version = await run(compiler, ["--version"], { cwd: root }).then(
        (r) => r.stdout.trim(),
        () => "an unknown version",
      );
      throw new Error(
        `nish/vite: the compiler ${compiler} (${version}) wrote a loader with no \`loadSync\` export: ` +
          "it predates `loadSync` (nish 0.36.0), which the generated module calls. " +
          "Use a newer one: update the nish package, or pass its path as `nish({ compiler })`.",
      );
    }
    // runtime-wasm.c is linked when any module's IR needs a runtime function (a weak
    // `extern_weak` one, a panic stub wasm-ld writes itself, does not count)
    // or the loader calls the arena.
    const needsRuntime =
      modules.some(({ ir }) => /^declare (?!extern_weak)[^"\n]*@nish_/m.test(ir)) || loaderText.includes("raw.nish_arena_mark(");
    const inlined = path.join(fresh, `${stem}.bytes.mjs`);
    const inputs = [...modules.map(({ ll }) => ll), ...(needsRuntime ? [runtimeWasm] : [])];
    // build.sh refuses a heap for C in a page that links none.
    const heap = linked === "" || options.cHeap === undefined ? [] : ["--c-heap", String(options.cHeap)];
    const wasm = ["-o", path.join(fresh, `${stem}.wasm`), "--profile", "wasm-host", "--inline", inlined];
    await run("bash", [buildScript, ...inputs, ...wasm, "--link-file", link, ...heap], { cwd: root });
    // The generated module imports these two, so `vite build --watch` watches
    // them: written when nothing in them moved, they would rebuild without end.
    const bytesText = readFileSync(inlined, "utf8");
    const loader = path.join(dir, `${stem}.mjs`);
    const inline = path.join(dir, `${stem}.bytes.mjs`);
    if (textOf(loader) !== loaderText) writeFileSync(loader, loaderText);
    if (textOf(inline) !== bytesText) writeFileSync(inline, bytesText);
    // A dev server keeps a file of the cache directory as it first read it, and
    // the browser does too, so each build's files get a URL of their own there.
    const hash = createHash("sha256").update(loaderText).update(bytesText).digest("hex");
    const query = building ? "" : `?nish=${hash.slice(0, 16)}`;
    return { loader: loader + query, inline: inline + query, types, hosts: hostModules(types, fresh) };
  };

  /**
   * The end of a generated module: the exports of `raw`, an expression, as the
   * default export and by name. A store entry's are wrapped first, once its
   * names and its marks are checked against what it exports. `names` is all of
   * `Exports`, and `named` is those of them `raw` has.
   */
  const exportLines = (entry, raw, names, named) => {
    const readOnly = stores.get(entry);
    if (readOnly === undefined) {
      const lines = [`const __nishExports = ${raw};`, "export default __nishExports;"];
      if (names.length > 0) lines.push(`export const { ${names.join(", ")} } = __nishExports;`);
      return lines;
    }
    const file = path.relative(root, entry);
    const taken = names.find((n) => n === "subscribe" || n === "version");
    if (taken !== undefined) {
      throw new Error(`nish/vite: ${file} exports \`${taken}\`, which the store adds to its module: rename the export.`);
    }
    const unknown = readOnly.find((n) => !names.includes(n));
    if (unknown !== undefined) {
      throw new Error(
        `nish/vite: \`readOnly\` names \`${unknown}\`, which ${file} does not export to JavaScript. It exports ${names.join(", ")}.`,
      );
    }
    // The exports are bound under a prefix: one named `Set` or `Object` would
    // shadow the global `nishStoreOf` uses.
    const exported = [...named, "subscribe", "version"];
    return [
      `const __nishStoreOf = ${nishStoreOf};`,
      `const __nishExports = __nishStoreOf(${raw}, ${JSON.stringify(readOnly)});`,
      "export default __nishExports;",
      `const { ${exported.map((n) => `${n}: __nish_${n}`).join(", ")} } = __nishExports;`,
      `export { ${exported.map((n) => `__nish_${n} as ${n}`).join(", ")} };`,
    ];
  };

  return {
    name: "nish",
    enforce: "pre",
    configResolved(config) {
      configure(config);
      checkStores();
    },
    // `vite build --watch` learns of an entry from nothing else: the page's
    // import of it resolves to the generated module.
    buildStart() {
      for (const entry of entries) this.addWatchFile?.(entry);
    },
    async resolveId(source, importer) {
      if (entries.size === 0) return null;
      // The seam for a `./client.nish` specifier (the page's client module of a
      // later stage) is here; stage 1 resolves only the entries.
      // A specifier may leave out the `.ts`, or name a directory for its
      // `index.ts`. It is resolved as Vite would, file then extensions in
      // order then the directory's index, so a sibling `add.js` keeps `./add`.
      const base = importer ? path.dirname(importer) : root;
      // A candidate that no entry's path starts with resolves to no entry, so
      // it is dropped before anything is read from the disk.
      const candidates = (
        source.startsWith(".")
          ? [path.resolve(base, source)]
          : path.isAbsolute(source)
            ? [source, path.join(root, source)]
            : []
      ).filter((c) => [...entries].some((e) => e.startsWith(c)));
      if (candidates.length === 0) return null;
      const withExtension = (stem) => extensions.map((e) => stem + e).find((f) => kind(f) === "file");
      const resolve = (c) => {
        if (entries.has(c) || kind(c) === "file") return c;
        return withExtension(c) ?? (kind(c) === "dir" ? withExtension(path.join(c, "index")) : undefined);
      };
      const hit = candidates.map(resolve).find((c) => c !== undefined && entries.has(c));
      if (hit === undefined) return null;
      if (building) return PREFIX + hit;
      // Another entry gets the TypeScript itself: in a build, what an entry
      // imports is compiled into it.
      if (entries.has(importer?.replace(SOURCE, ""))) return stores.has(hit) ? hit + SOURCE : null;
      // Asked of a store too, for the files it reads.
      const { wasm } = await servedAsWasm(hit, (message) => this.warn?.(message));
      return wasm || stores.has(hit) ? PREFIX + hit : null;
    },
    async load(id) {
      if (!id.startsWith(PREFIX)) return null;
      const entry = id.slice(PREFIX.length);
      const served = !building && stores.has(entry) ? await servedAsWasm(entry) : undefined;
      if (served?.wasm === false) {
        const { types } = served.compiled ?? (await inTurn(entry, () => compileEntry(entry)));
        const own = ownNames(types, entry);
        const raw = `{ ${own.map((n) => `${n}: __nishEntry.${n}`).join(", ")} }`;
        const lines = [
          `import * as __nishEntry from ${JSON.stringify(entry + SOURCE)};`,
          ...exportLines(entry, raw, exportNames(types), own),
        ];
        return `${lines.join("\n")}\n`;
      }
      // `buildStart` watches the entry itself.
      const watched = new Set([entry]);
      const watch = (file) => {
        if (watched.has(file)) return;
        watched.add(file);
        this.addWatchFile?.(file);
      };
      const { loader, inline, types, hosts } = await inTurn(entry, () => buildEntry(entry, watch));
      const imports = importsFor(hosts);
      const names = exportNames(types);
      // The module's own bindings are prefixed, so an export named `bytes`,
      // `loadSync` or `exports` does not redeclare one of them.
      const lines = [
        `import { loadSync as __nishLoadSync } from ${JSON.stringify(loader)};`,
        `import { bytes as __nishBytes } from ${JSON.stringify(inline)};`,
        ...imports.lines,
        ...exportLines(entry, `__nishLoadSync(__nishBytes, ${imports.object})`, names, names),
      ];
      return `${lines.join("\n")}\n`;
    },
    // Vite keeps the text of a module whose static import changed and only
    // rewrites its URLs. A generated module holds the build of every file its
    // entry reads, or lists the entry's exports, so an edit of any of them has
    // to load it again. What imports the entry is transformed again too: the
    // edit may have moved the entry between its TypeScript and its wasm.
    handleHotUpdate({ file, modules, server }) {
      const graph = server.moduleGraph;
      const changed = path.resolve(file);
      const found = [];
      for (const [entry, files] of read) {
        if (!files.has(changed)) continue;
        const generated = graph.getModuleById(PREFIX + entry);
        if (generated) {
          graph.invalidateModule(generated);
          found.push(generated);
        }
        for (const module of [generated, ...(graph.getModulesByFile?.(entry) ?? [])]) {
          for (const importer of module?.importers ?? []) graph.invalidateModule(importer);
        }
      }
      return found.length > 0 ? [...modules, ...found] : undefined;
    },
  };
}
