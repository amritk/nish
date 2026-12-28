/**
 * `nish/gfx/picture`'s page half: the picture files a game asks for, fetched and
 * decoded by the browser and uploaded between its frames.
 */
import type { GfxImages } from "./page-gfx-image.js";

/** The bytes of one file a page reads at most: 32 MiB, counted as they arrive. */
export declare const PICTURE_MAX_BYTES: number;
/** The files a page fetches, decodes or holds decoded at one time: 4. */
export declare const PICTURE_MAX_LOADS: number;

/** What a game's pictures are loaded with. */
export interface GfxPicturesOptions {
  /** The images the pictures go into. */
  readonly images: Pick<GfxImages, "fits" | "picture">;
  /** The module's storage views, made again when its memory grows. */
  readonly storage: () => { readonly GFX_PICTURES: Int32Array; readonly GFX_PICTURE_PATHS: Uint8Array };
  /** The address a path is resolved against: the page's own. Without one a path is a whole address. */
  readonly base?: string;
  /** Called when a load ends, for a loop that waits for something to happen to run a frame. */
  readonly wake?: () => void;
}

/** The picture files of one game. */
export interface GfxPictures {
  /** Starts the loads the module asked for since, while there are fewer than `PICTURE_MAX_LOADS`. */
  take(): void;
  /** Uploads what was decoded, writes how each load ended, and takes more. The top of a frame calls it. */
  step(): void;
  /** Stops every load. One that ends later is dropped. */
  destroy(): void;
}

/**
 * Starts with nothing loading, for one module.
 *
 * @param options - the images, the storage, the page's address and what to call when a load ends
 * @returns what takes, uploads and stops the loads
 */
export declare function createGfxPictures(options: GfxPicturesOptions): GfxPictures;
