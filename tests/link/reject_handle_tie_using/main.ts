// WP99 D10: a `using` opened from what an earlier handle left in a pointer or a
// C struct is tied to that handle, and each of these would close after it, or
// open once it had closed.
declare function dev_open(): CPtr
declare function dev_close(p: CPtr): void
declare function buf_close(p: CPtr): void

declare class Desc {
  dev: CPtr
  size: i32
}
declare function desc_set(desc: Desc, dev: CPtr): void
declare function buf_open_desc(desc: Desc): CPtr

class Dev {
  readonly p: CPtr
  constructor() {
    this.p = dev_open()
  }
  fill(desc: Desc): void {
    desc_set(desc, this.p)
  }
  [Symbol.dispose](): void {
    dev_close(this.p)
  }
}

class Made {
  readonly p: CPtr
  constructor(desc: Desc) {
    this.p = buf_open_desc(desc)
  }
  [Symbol.dispose](): void {
    buf_close(this.p)
  }
}

/** Holds a struct, so what fills the struct is held here too. */
class Box {
  desc: Desc
  constructor(desc: Desc) {
    this.desc = desc
  }
}

const afterTheBlock = (): void => {
  const desc = new Desc()
  {
    using dev = new Dev()
    dev.fill(desc)
  }
  using made = new Made(desc)
}

const byAnotherName = (): void => {
  const desc = new Desc()
  const same = desc
  {
    using dev = new Dev()
    dev.fill(same)
  }
  using made = new Made(desc)
}

const insideAnObject = (): void => {
  const desc = new Desc()
  const box = new Box(desc)
  {
    using dev = new Dev()
    dev.fill(desc)
  }
  using made = new Made(box.desc)
}

const byAnAssignment = (): void => {
  const desc = new Desc()
  const box = new Box(new Desc())
  {
    using dev = new Dev()
    dev.fill(desc)
  }
  box.desc = desc
  using made = new Made(box.desc)
}

const fromAnArray = (): void => {
  const boxes = [new Box(new Desc())]
  for (const box of boxes) {
    using dev = new Dev()
    dev.fill(box.desc)
  }
  for (const box of boxes) {
    using made = new Made(box.desc)
  }
}

const aParameter = (desc: Desc): void => {
  {
    using dev = new Dev()
    dev.fill(desc)
  }
  using made = new Made(desc)
}

/** The second pass opens from what the first one left. */
const nextPass = (): void => {
  const desc = new Desc()
  for (let i = 0; i < 2; i++) {
    using made = new Made(desc)
    using dev = new Dev()
    dev.fill(desc)
  }
}

/** So does this one's, when the first pass alone fills it in. */
const onePassFills = (): void => {
  const desc = new Desc()
  let pass = 0
  while (pass < 2) {
    using dev = new Dev()
    if (pass === 0) {
      dev.fill(desc)
    }
    using made = new Made(desc)
    pass = pass + 1
  }
}

/** The device reaches `two` through a name read before anything filled `one`. */
const throughAName = (): void => {
  const one = new Desc()
  for (let i = 0; i < 2; i++) {
    const p = one.dev
    const two = new Desc()
    desc_set(two, p)
    using made = new Made(two)
    using dev = new Dev()
    dev.fill(one)
  }
}

/** Two instances of one body are one mistake. */
const inAGeneric = <T>(value: T): T => {
  const desc = new Desc()
  {
    using dev = new Dev()
    dev.fill(desc)
  }
  using made = new Made(desc)
  return value
}

export const main = (): i32 => {
  return inAGeneric(true) ? inAGeneric(0) : 1
}
