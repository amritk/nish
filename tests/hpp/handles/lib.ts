// WP99 S18: handles through the C++ header. host.cpp holds the C side and
// counts what is open, so a handle closed twice or never shows in the count.

declare class Gate {}
declare function gate_open(id: i32): Gate | null
declare function gate_close(g: Gate): void

/** Owns one gate. */
export class Door {
  readonly id: i32
  readonly gate: Gate | null
  constructor(id: i32) {
    this.id = id
    this.gate = gate_open(id)
  }
  isOpen(): boolean {
    const g = this.gate
    return g !== null
  }
  /** The id plus `by`, or an error for a negative step. */
  step(by: i32): Result<i32, string> {
    if (by < 0) {
      return Err(`step ${by}`)
    }
    return Ok(this.id + by)
  }
  [Symbol.dispose](): void {
    const g = this.gate
    if (g !== null) {
      gate_close(g)
    }
  }
}

export const openDoor = (id: i32): Door => new Door(id)
export const maybeDoor = (id: i32): Door | null => (id < 0 ? null : new Door(id))
export const tryDoor = (id: i32): Result<Door, string> => {
  if (id < 0) {
    return Err(`no door ${id}`)
  }
  return Ok(new Door(id))
}
export const idOf = (d: Door): i32 => d.id
export const idOrZero = (d: Door | null): i32 => (d === null ? 0 : d.id)

/** Owns a door of its own. */
export class Room {
  readonly door: Door
  constructor(door: Door) {
    this.door = door
  }
  doorId(): i32 {
    return this.door.id
  }
  [Symbol.dispose](): void {}
}

export const openRoom = (id: i32): Room => new Room(openDoor(id))
