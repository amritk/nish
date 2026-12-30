// The other module of tests/rust/spelling/lib.ts with a class named `Line`.

declare class Cord {}
declare function cord_open(id: i32): Cord | null
declare function cord_close(cord: Cord): void

class Line {
  readonly cord: Cord | null
  constructor() {
    this.cord = cord_open(2)
  }
  [Symbol.dispose](): void {
    const cord = this.cord
    if (cord !== null) {
      cord_close(cord)
    }
  }
}
export const openCord = (): Line => new Line()
