// nish/page: the page-side helpers for a wasm module built with
// `--profile wasm-host` (docs/wp50-wasm-host.md §11): the typed handle table a
// host module keeps its objects in, the page's half of `nish/host/ring`, and
// the default `onPanic` reporter. Plain ECMAScript with no imports, so a
// browser loads it as it is.

/** What a slot holds when no object is in it: the free list is never searched. */
const EMPTY = Symbol("empty");

/**
 * The objects a host module hands the program as `HostHandle<"kind">`
 * values: `add` answers a handle, `get` reads it and `take` removes it. Slot 0
 * is "none" and is never handed out, and a handle that names no object (0, a
 * taken slot, a number no `add` answered) throws a RangeError rather than
 * answering `undefined`: thrown inside an import, that ends the module, which
 * is what a program holding a forged handle has earned. A taken slot is handed
 * out again by a later `add`, so a stale handle the program kept names the
 * newer object; it can reach only what the table holds.
 */
export class HostTable {
  #slots = [EMPTY];
  #free = [];

  /** Stores `value` and answers its handle, never 0. */
  add(value) {
    const reused = this.#free.pop();
    if (reused !== undefined) {
      this.#slots[reused] = value;
      return reused;
    }
    this.#slots.push(value);
    return this.#slots.length - 1;
  }

  /** The object `handle` names. */
  get(handle) {
    return this.#slots[this.#check(handle)];
  }

  /** Removes the object `handle` names and answers it; the handle names nothing after. */
  take(handle) {
    const at = this.#check(handle);
    const value = this.#slots[at];
    this.#slots[at] = EMPTY;
    this.#free.push(at);
    return value;
  }

  /** How many objects the table holds. */
  get size() {
    return this.#slots.length - 1 - this.#free.length;
  }

  #check(handle) {
    if (
      !Number.isInteger(handle) ||
      handle <= 0 ||
      handle >= this.#slots.length ||
      this.#slots[handle] === EMPTY
    ) {
      throw new RangeError(`nish: no host object has handle ${handle}`);
    }
    return handle;
  }
}

/**
 * The page's half of a `nish/host/ring` ring held in module storage: `memory`
 * is the loaded module's `memory` and `field` its `layout` entry, an
 * `Int32Array` of two counts and the slots. The words are read through one
 * `Int32Array` view, made again only when a growing memory replaced its
 * buffer. The arithmetic is the module's (`std/host/ring.ts`): the head and
 * the tail are counts modulo twice the capacity, reduced before every use, so
 * counts the program wrote out of protocol are never read out of bounds.
 */
export const ringOver = (memory, field) => {
  const at = field.at;
  const length = field.length;
  if (!Number.isInteger(at) || at < 0 || at % 4 !== 0 || !Number.isInteger(length) || length < 0) {
    throw new RangeError("nish: a ring is an Int32Array's layout entry: { at, length }");
  }
  const capacity = length > 2 ? length - 2 : 0;
  const twice = capacity * 2;
  let view = null;
  const words = () => {
    if (view === null || view.buffer !== memory.buffer) {
      view = new Int32Array(memory.buffer, at, length);
    }
    return view;
  };
  const count = (c) => {
    const r = c % twice;
    return r < 0 ? r + twice : r;
  };
  const size = () => {
    if (capacity === 0) {
      return 0;
    }
    const w = words();
    const n = count(count(w[1]) - count(w[0]));
    return n > capacity ? capacity : n;
  };
  return {
    capacity,
    size,
    free: () => capacity - size(),
    /** Puts `word` (an i32) at the tail; false, and nothing changed, when the ring is full. */
    push(word) {
      if (capacity === 0 || size() >= capacity) {
        return false;
      }
      const w = words();
      const tail = count(w[1]);
      w[2 + (tail % capacity)] = word;
      w[1] = count(tail + 1);
      return true;
    },
    /** Takes the word at the head; 0, and nothing changed, when the ring is empty. */
    shift() {
      if (capacity === 0 || size() === 0) {
        return 0;
      }
      const w = words();
      const head = count(w[0]);
      const word = w[2 + (head % capacity)];
      w[0] = count(head + 1);
      return word;
    },
    /** Empties the ring: the head catches up with the tail. */
    clear() {
      if (length >= 2) {
        const w = words();
        w[0] = w[1];
      }
    },
  };
};

/**
 * The page's half of a `nish/host/ring` byte ring held in module storage:
 * `memory` is the loaded module's `memory` and `field` its `layout` entry, a
 * `Uint8Array` of the head (bytes 0 to 3), the tail (bytes 4 to 7) and the
 * slots. The bytes are read through one `Uint8Array` view, made again only
 * when a growing memory replaced its buffer, and the counts bytewise, so the
 * storage needs no alignment. The arithmetic is the module's
 * (`std/host/ring.ts`): each count is a little-endian `i32` reduced modulo
 * twice the capacity before every use, and a record is its length in four
 * bytes and then its bytes, either wrapping at the end of the slots. A record
 * moves in at most two block copies. A length the program wrote past what is
 * waiting reads as a corrupt ring, which `shift` empties, so nothing the
 * program wrote is read or written out of bounds.
 */
export const byteRingOver = (memory, field) => {
  const at = field.at;
  const length = field.length;
  if (!Number.isInteger(at) || at < 0 || !Number.isInteger(length) || length < 0) {
    throw new RangeError("nish: a byte ring is a Uint8Array's layout entry: { at, length }");
  }
  // The module's cap: a count modulo twice this still fits its `i32`.
  const capacity = length > 8 ? Math.min(length - 8, 1073741823) : 0;
  const twice = capacity * 2;
  let view = null;
  const bytes = () => {
    if (view === null || view.buffer !== memory.buffer) {
      view = new Uint8Array(memory.buffer, at, length);
    }
    return view;
  };
  // The count at byte `o` (0 for the head, 4 for the tail): `|` and `<<` make
  // it the signed word the module reads, reduced as the module reduces it.
  const count = (b, o) => {
    const r = (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) % twice;
    return r < 0 ? r + twice : r;
  };
  const setCount = (b, o, c) => {
    b[o] = c & 255;
    b[o + 1] = (c >> 8) & 255;
    b[o + 2] = (c >> 16) & 255;
    b[o + 3] = (c >> 24) & 255;
  };
  // The bytes waiting, record lengths included: a size past the capacity reads as full.
  const waiting = (b) => {
    const n = (count(b, 4) - count(b, 0) + twice) % twice;
    return n > capacity ? capacity : n;
  };
  // The length of the record at the head of a ring that is not empty, or -3
  // when what waits is shorter than a length or than the length it starts with.
  const next = (b, queued) => {
    if (queued < 4) {
      return -3;
    }
    const head = count(b, 0);
    let n = 0;
    for (let i = 0; i < 4; i++) {
      const byte = b[8 + ((head + i) % capacity)];
      if (i === 3 && byte > 127) {
        return -3;
      }
      n |= byte << (8 * i);
    }
    return n > queued - 4 ? -3 : n;
  };
  return {
    capacity,
    /** The longest record `push` would take now, or -1 when not even an empty one fits. */
    free() {
      if (capacity === 0) {
        return -1;
      }
      const room = capacity - waiting(bytes());
      return room < 4 ? -1 : room - 4;
    },
    /** Puts `record` (a Uint8Array) at the tail as one record; false, and nothing changed, when it does not fit. */
    push(record) {
      if (!(record instanceof Uint8Array)) {
        throw new TypeError("nish: a byte ring takes a Uint8Array");
      }
      if (capacity === 0) {
        return false;
      }
      const b = bytes();
      const n = record.length;
      const room = capacity - waiting(b);
      if (room < 4 || n > room - 4) {
        return false;
      }
      const tail = count(b, 4);
      for (let i = 0; i < 4; i++) {
        b[8 + ((tail + i) % capacity)] = (n >> (8 * i)) & 255;
      }
      // The bytes up to the end of the slots, then the rest from slot 0.
      const start = (tail + 4) % capacity;
      const first = Math.min(n, capacity - start);
      b.set(record.subarray(0, first), 8 + start);
      b.set(record.subarray(first), 8);
      setCount(b, 4, (tail + 4 + n) % twice);
      return true;
    },
    /** The next record's length; -1 when the ring is empty, -3 when what waits is not a record. Changes nothing. */
    peekLength() {
      if (capacity === 0) {
        return -1;
      }
      const b = bytes();
      const queued = waiting(b);
      return queued === 0 ? -1 : next(b, queued);
    },
    /**
     * Takes the record at the head into `dst` (a Uint8Array) from `at`, and
     * answers its length; -1 when the ring is empty, -2 (the record stays
     * queued) when `dst` from `at` is too short, -3 when the ring was corrupt
     * and has been emptied.
     */
    shift(dst, at = 0) {
      if (!(dst instanceof Uint8Array)) {
        throw new TypeError("nish: a byte ring fills a Uint8Array");
      }
      if (capacity === 0) {
        return -1;
      }
      const b = bytes();
      const queued = waiting(b);
      if (queued === 0) {
        return -1;
      }
      const n = next(b, queued);
      if (n < 0) {
        // The head catches up with the tail.
        setCount(b, 0, count(b, 4));
        return -3;
      }
      if (!Number.isInteger(at) || at < 0 || at > dst.length - n) {
        return -2;
      }
      const head = count(b, 0);
      const from = (head + 4) % capacity;
      const first = Math.min(n, capacity - from);
      dst.set(b.subarray(8 + from, 8 + from + first), at);
      dst.set(b.subarray(8, 8 + n - first), at + first);
      setCount(b, 0, (head + 4 + n) % twice);
      return n;
    },
  };
};

/**
 * The reporter a loader calls when no `onPanic` was given: the panic's message
 * on the console, as a native program prints it on stderr. The loader throws
 * `NishPanic` after it either way.
 */
export const reportPanic = (panic) => {
  console.error("nish: " + panic.message);
};
