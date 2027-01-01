/**
 * `nish/vite`: the Vite plugin that builds a Nish module imported by a page
 * into wasm, inlined and loaded without a fetch (docs/guide/using-nish/interop.md).
 */

export interface NishViteOptions {
  /**
   * Modules to build to wasm, paths from the root, each with the files and
   * `nish/` package modules it imports. Under `vite serve` one that reads a
   * `nish/` package module runs as wasm too, and the rest as TypeScript.
   * The page gets an entry's own exports, never those of a file it imports.
   * Default: none.
   */
  entries?: string[];
  /**
   * Host modules, paths from the root, each passed to the compiler as
   * `--host`; a root `package.json` `"nish": { "host": [...] }` also names
   * them. The ones an entry imports are passed to its loader. Default: none.
   */
  host?: string[];
  /**
   * The entries that are stores, each a path from the root that `entries`
   * also names. A store entry's module gains `subscribe` and `version`, and
   * its default export is a `NishStore`, under `vite serve` as in a build
   * (docs/guide/using-nish/store.md). Default: none.
   */
  store?: Record<string, NishStoreOptions>;
  /**
   * What `malloc` has in an entry that links C, a whole number of MiB from 1
   * to 1024: `scripts/build.sh --c-heap`. Default: 16.
   */
  cHeap?: number;
  /** The `nish` command. Default: this package's `bin/nish`. */
  compiler?: string;
  /** `scripts/build.sh`. Default: this package's. */
  buildScript?: string;
}

export interface NishStoreOptions {
  /**
   * The exports that only read. Every other export counts as a write, so each
   * call to one tells the subscribers. May be empty.
   */
  readOnly: string[];
}

/**
 * The default export of an entry the `store` option names: the entry's
 * exports `M` with Svelte's store contract, which `nish/react`, `nish/vue` and
 * `nish/solid` read. A write made with no export call, or through a view of
 * the module's memory, is not seen.
 */
export type NishStore<M> = M & {
  /**
   * Calls `run` at once, and again after each call to an export that
   * `readOnly` does not name. Returns the function that ends this
   * subscription. While `run` is running, a call to such an export throws.
   */
  subscribe(run: (m: M) => void): () => void;
  /** A number that moves with each call to an export `readOnly` does not name. */
  version(): number;
};

/** The hooks the plugin uses: the ones Vite and Rollup share, and Vite's hot update. */
export interface NishVitePlugin {
  name: "nish";
  enforce: "pre";
  configResolved(config: { root?: string; command?: "build" | "serve"; cacheDir?: string }): void;
  buildStart(): void;
  resolveId(source: string, importer?: string): Promise<string | null>;
  load(id: string): Promise<string | null>;
  handleHotUpdate<M>(context: {
    file: string;
    modules: M[];
    server: {
      moduleGraph: {
        getModuleById(id: string): M | undefined;
        getModulesByFile?(file: string): Set<M> | undefined;
        invalidateModule(module: M): void;
      };
    };
  }): M[] | undefined;
}

export default function nish(options?: NishViteOptions): NishVitePlugin;
