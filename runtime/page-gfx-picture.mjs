// nish/gfx/picture's page half: the files std/gfx/picture.wasm32.ts asks for in
// GFX_PICTURES, fetched and decoded by the browser and uploaded between frames.
// nish/page/gfx imports this file for a module whose layout has GFX_PICTURES,
// and a game with no picture file never requests it. Plain ECMAScript
// importing nothing.

// A row of GFX_PICTURES: [image, layer, state, reason, width, height, where the
// path starts, where it ends].
const ROW = 8;
const LAYER = 1;
const STATE = 2;
const REASON = 3;
const WIDTH = 4;
const HEIGHT = 5;
const PATH = 6;
const PATH_END = 7;
const LOADING = 1;
const READY = 2;
const FAILED = 3;
// Why a load failed, as std/gfx/picture.wasm32.ts reads it. A server's own
// answer is its status, 100 or more. It has no words for the last one, which
// only a module that wrote the table itself can get.
const NOT_UTF8 = 1;
const NOT_HTTP = 2;
const LOST = 3;
const TOO_LARGE = 4;
const NOT_A_PICTURE = 5;
const WRONG_SIZE = 6;
const REFUSED = 7;

/** The bytes of one file a page reads: 32 MiB, counted as they arrive. */
export const PICTURE_MAX_BYTES = 32 * 1024 * 1024;
/** The files a page fetches, decodes or holds decoded at one time. */
export const PICTURE_MAX_LOADS = 4;

/** `text` against `base` as an http: or https: address with no name or password in it, or null. */
const resolve = (text, base) => {
  try {
    const from = base === undefined ? undefined : new URL(base);
    if (from !== undefined) {
      from.username = "";
      from.password = "";
    }
    const url = new URL(text, from);
    const asks = (url.protocol === "http:" || url.protocol === "https:") && url.username === "" && url.password === "";
    return asks ? url.href : null;
  } catch {
    return null;
  }
};

/** The file at `url`: `{ blob }`, or `{ reason }` when there is none to decode. */
const fetched = async (url, control) => {
  const response = await fetch(url, { credentials: "same-origin", redirect: "follow", signal: control.signal });
  if (!response.ok) {
    control.abort();
    return { reason: response.status };
  }
  const reader = response.body?.getReader();
  const chunks = [];
  let bytes = 0;
  while (reader !== undefined) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    // Counted, not read from Content-Length, which a server can get wrong.
    bytes += value.length;
    if (bytes > PICTURE_MAX_BYTES) {
      control.abort();
      return { reason: TOO_LARGE };
    }
    chunks.push(value);
  }
  return { blob: new Blob(chunks) };
};

/** One load from its address to `{ bitmap }` or `{ reason }`. It never rejects. */
const loaded = async (url, control) => {
  const file = await fetched(url, control).catch(() => ({ reason: LOST }));
  if (file.blob === undefined) {
    return file;
  }
  // The file's own bytes, as the desktop's decoder gives them. An orientation
  // tag still turns the picture: Chromium obeys it whatever is asked.
  return createImageBitmap(file.blob, { colorSpaceConversion: "none", premultiplyAlpha: "none" }).then(
    (bitmap) => ({ bitmap }),
    () => ({ reason: NOT_A_PICTURE }),
  );
};

/**
 * Loads the pictures one module asks for. `step()` runs at the top of each
 * frame and is the only place an image or a load's state changes, so a frame
 * that finds a picture ready draws it. `take()` starts what the module asked
 * for since, after `setup` and after each frame.
 *
 * @param options - `images` (page-gfx-image.mjs's createGfxImages),
 *   `storage()` giving the module's storage views, `base` the address paths are
 *   against, and `wake()`, called when a load has something for `step()`
 * @returns `take()`, `step()` and `destroy()`
 */
export const createGfxPictures = ({ images, storage, base, wake = () => {} }) => {
  // The loads that hold one of the PICTURE_MAX_LOADS places, by id, and what
  // each that ended came to.
  const live = new Map();
  const ended = new Map();
  // The first row not taken. The module fills rows in order and never again.
  let next = 0;
  let stopped = false;

  const fail = (row, at, reason) => {
    row[at + REASON] = reason;
    row[at + STATE] = FAILED;
  };

  /** The path of the row at `at`, or null when it is not UTF-8. */
  const pathOf = (rows, at) => {
    // A copy: TextDecoder takes no view of shared memory.
    const bytes = storage().GFX_PICTURE_PATHS.slice(rows[at + PATH], rows[at + PATH_END]);
    try {
      return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
    } catch {
      return null;
    }
  };

  /** Leaves what `id` came to for `step()`, and asks for the frame that runs it. */
  const end = (id, result) => {
    ended.set(id, result);
    wake();
  };

  const start = (id, url) => {
    const control = new AbortController();
    live.set(id, control);
    loaded(url, control).then((result) => {
      if (stopped) {
        result.bitmap?.close();
        return;
      }
      end(id, result);
    });
  };

  const take = () => {
    const rows = storage().GFX_PICTURES;
    // Past the last row there is no state, so a full table ends it too.
    while (!stopped && live.size < PICTURE_MAX_LOADS && rows[next * ROW + STATE] === LOADING) {
      const id = next++;
      const path = pathOf(rows, id * ROW);
      const url = path === null ? null : resolve(path, base);
      if (url === null) {
        end(id, { reason: path === null ? NOT_UTF8 : NOT_HTTP });
      } else {
        start(id, url);
      }
    }
  };

  /** Uploads one decoded picture, or says why not. */
  const upload = (rows, at, bitmap) => {
    const image = rows[at];
    rows[at + WIDTH] = bitmap.width;
    rows[at + HEIGHT] = bitmap.height;
    if (!images.fits(image, bitmap.width, bitmap.height)) {
      fail(rows, at, WRONG_SIZE);
    } else if (images.picture(image, rows[at + LAYER], bitmap) === 0) {
      fail(rows, at, REFUSED);
    } else {
      rows[at + STATE] = READY;
    }
    bitmap.close();
  };

  return {
    take,
    step() {
      const rows = storage().GFX_PICTURES;
      for (const [id, { bitmap, reason }] of ended) {
        if (bitmap === undefined) {
          fail(rows, id * ROW, reason);
        } else {
          upload(rows, id * ROW, bitmap);
        }
        live.delete(id);
        ended.delete(id);
        // What this refuses joins `ended`, where the loop comes to it.
        take();
      }
    },
    destroy() {
      stopped = true;
      for (const control of live.values()) {
        control.abort();
      }
      for (const { bitmap } of ended.values()) {
        bitmap?.close();
      }
      live.clear();
      ended.clear();
    },
  };
};
