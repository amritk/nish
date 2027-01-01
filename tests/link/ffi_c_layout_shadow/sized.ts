export class CSized {
  size: i32
  constructor(size: i32) {
    this.size = size
  }
}

export const sizeOf = (s: CSized): i32 => s.size
