// NL4023: a class inside itself is its constructor's name, so a handle class
// can have no name that the members every wrapper has take.
declare class Raw {}
declare function raw_open(): Raw | null;
declare function raw_close(r: Raw): void;

export class release {
  readonly raw: Raw | null;
  constructor() {
    this.raw = raw_open();
  }
  [Symbol.dispose](): void {
    const raw = this.raw;
    if (raw !== null) {
      raw_close(raw);
    }
  }
}

export const openRelease = (): release => new release();
