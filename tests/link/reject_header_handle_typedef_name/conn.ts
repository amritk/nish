// The handle class `main.ts` never names: only `openConn`'s result reaches it.
declare function conn_open(port: i32): CPtr
declare function conn_close(p: CPtr): void

export class Conn {
  readonly p: CPtr
  constructor(port: i32) {
    this.p = conn_open(port)
  }
  [Symbol.dispose](): void {
    conn_close(this.p)
  }
}

export const openConn = (): Conn => new Conn(1)
