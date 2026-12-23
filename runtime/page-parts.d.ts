/**
 * The page files a module's storage asks for: a table from a storage name to
 * the file that serves it, its option and its hooks around a step.
 * `nish/page/game` and `nish/page/gfx` load a module's parts through it; a
 * page calls neither export itself.
 */

/** A module whose parts are loaded: what its generated loader answers. */
export interface PartsModule {
  /** The module's memory. */
  readonly memory: WebAssembly.Memory;
  /** The generated loader's `layout`; a part is needed when its `key` is in it. */
  readonly layout: Readonly<Record<string, unknown>>;
}

/** One part: `Made` is what its file makes for a module. */
export interface PagePart<Made = unknown> {
  /** The storage whose presence in the module's `layout` asks for the part. */
  readonly key: string;
  /** The name of the page's option handed to the part. */
  readonly option: string;
  /** Imports the part's file and answers what makes the part for a module. */
  readonly load: () => Promise<(module: PartsModule, option: unknown) => Made>;
  /** Called before a page's steps. */
  readonly beforeStep?: (made: Made) => void;
  /** Called after a page's steps. */
  readonly afterStep?: (made: Made) => void;
  /** Called once, when the page stops. */
  readonly close?: (made: Made) => void;
}

/** The parts one module needed. */
export interface PageParts {
  /** Runs each part's `beforeStep`, in the table's order. */
  beforeStep(): void;
  /** Runs each part's `afterStep`, in the table's order. */
  afterStep(): void;
  /** Closes each part, last first; what one throws goes to the console. A second call does nothing. */
  close(): void;
}

/** The table, in the order parts are made and called. */
export const PARTS: PagePart[];

/**
 * Loads and makes the parts `module` needs.
 *
 * @param module - the loaded module: its memory and its layout
 * @param options - the page's options, each part reading its own
 * @returns the hooks a loop calls around its steps, and `close`
 * @throws Error naming the part when its file does not load
 * @throws whatever a part throws on a module it refuses
 */
export function loadParts(
  module: PartsModule,
  options?: object,
): Promise<PageParts>;
