// The page files a module's storage asks for, one entry a part. A `std/`
// module with a page half keeps storage under names of its own, and the
// generated loader's `layout` names every module's storage, so storage
// of that name asks for the part. A program that keeps storage of the same name
// itself asks for it too, and the part's file refuses what it cannot use.
// nish/page/gfx and nish/page/game load
// the parts a module needs through here, and a page whose module needs none
// requests none of their files. A new part is an entry in `PARTS`; neither
// page names one.
//
// Plain ECMAScript importing its siblings on demand, never at load.

/**
 * The parts, in the order they are made and called.
 *
 * - `key`: the storage whose presence in a module's `layout` asks for the part
 * - `option`: the page's option handed to it
 * - `load`: imports its file; resolves to `make(module, option)`
 * - `beforeStep`, `afterStep`: called with what `make` answered around a
 *   page's steps, each optional
 * - `close`: called with it once, when the page stops; optional
 */
export const PARTS = [
  {
    // nish/host/socket: one WebSocket.
    key: "SOCKET_CTRL",
    option: "socket",
    load: () => import("./page-socket.mjs").then((file) => file.attachSocket),
    beforeStep: (pump) => pump.beforeStep(),
    afterStep: (pump) => pump.afterStep(),
    close: (pump) => pump.close(),
  },
  {
    // nish/host/datagram: one WebTransport session's datagrams.
    key: "DATAGRAM_CTRL",
    option: "datagram",
    load: () => import("./page-datagram.mjs").then((file) => file.attachDatagram),
    beforeStep: (pump) => pump.beforeStep(),
    afterStep: (pump) => pump.afterStep(),
    close: (pump) => pump.close(),
  },
  {
    // nish/host/fetch: one small HTTP request at a time.
    key: "FETCH_CTRL",
    option: "fetch",
    load: () => import("./page-fetch.mjs").then((file) => file.attachFetch),
    beforeStep: (pump) => pump.beforeStep(),
    close: (pump) => pump.close(),
  },
  {
    // nish/host/device: vibration and the share sheet.
    key: "DEVICE_CTRL",
    option: "device",
    load: () => import("./page-device.mjs").then((file) => file.attachDevice),
    beforeStep: (pump) => pump.beforeStep(),
    close: (pump) => pump.close(),
  },
  {
    // nish/host/save: one text kept in the browser's storage.
    key: "SAVE_CTRL",
    option: "save",
    load: () => import("./page-save.mjs").then((file) => file.attachSave),
    afterStep: (pump) => pump.afterStep(),
    close: (pump) => pump.close(),
  },
];

/**
 * Closes every `[part, made]` pair, last first, and empties the list. A page
 * closes its parts on its way out of a failure, so what a part throws here
 * goes to the console rather than in place of the error being reported.
 */
const closeAll = (made) => {
  while (made.length > 0) {
    const [part, value] = made.pop();
    try {
      part.close?.(value);
    } catch (e) {
      console.error(e);
    }
  }
};

/** What a page throws for a file of its own that did not load: `what` says which file and what needs it, which a bare import error does not. */
export const loadError = (what, cause) => new Error(`${what}: ${cause?.message ?? cause}`, { cause });

/** Imports `part`'s file; a failure names the part. */
const loadPart = async (part) => {
  try {
    return await part.load();
  } catch (cause) {
    throw loadError(
      `nish/page: the \`${part.option}\` part did not load, which a module that keeps \`${part.key}\` needs`,
      cause,
    );
  }
};

/**
 * Loads and makes the parts `module` needs.
 *
 * The files load together and the parts are made in the table's order, so a
 * part that refuses the module throws its own error, after those already made
 * are closed.
 *
 * @param module - the loaded module: its memory and its layout
 * @param options - the page's options, each part reading its own
 * @returns the hooks a loop calls around its steps, and `close`
 */
export const loadParts = async (module, options = {}) => {
  const needed = PARTS.filter((part) => module.layout?.[part.key] !== undefined);
  const makers = await Promise.all(needed.map(loadPart));
  const made = [];
  try {
    needed.forEach((part, i) => {
      made.push([part, makers[i](module, options[part.option])]);
    });
  } catch (e) {
    closeAll(made);
    throw e;
  }
  return {
    beforeStep() {
      for (const [part, value] of made) {
        part.beforeStep?.(value);
      }
    },
    afterStep() {
      for (const [part, value] of made) {
        part.afterStep?.(value);
      }
    },
    close: () => closeAll(made),
  };
};
