// WP99 D10: a handle opened from what an earlier handle left in a pointer, a C
// struct or an object that another handle keeps is tied to that handle, and
// each of these would close after it, or open once it had closed.
declare function dev_open(): CPtr
declare function dev_close(p: CPtr): void
declare function buf_open(from: CPtr): CPtr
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

/** Opened from a pointer itself. */
class Raw {
  readonly p: CPtr
  constructor(from: CPtr) {
    this.p = buf_open(from)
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

/** The names a `for...of` binds are the objects of the array it runs over. */
const fromEach = (): void => {
  const boxes = [new Box(new Desc())]
  {
    using dev = new Dev()
    dev.fill(boxes[0].desc)
  }
  for (const box of boxes) {
    using made = new Made(box.desc)
  }
}

/** A `for...of` has a next pass too. */
const nextOfEach = (): void => {
  const desc = new Desc()
  for (const size of [1, 2]) {
    desc.size = size
    using made = new Made(desc)
    using dev = new Dev()
    dev.fill(desc)
  }
}

/** And so has a `do`. */
const doAgain = (): void => {
  const desc = new Desc()
  let pass = 0
  do {
    using made = new Made(desc)
    using dev = new Dev()
    dev.fill(desc)
    pass = pass + 1
  } while (pass < 2)
}

/** A handle that keeps a struct, which outlives the device that fills it in. */
class Keeper {
  readonly desc: Desc
  readonly own: Dev
  constructor(desc: Desc) {
    this.desc = desc
    this.own = new Dev()
  }
  take(dev: Dev): void {
    dev.fill(this.desc)
  }
  [Symbol.dispose](): void {}
}

class Outer {
  readonly keep: Keeper
  constructor(keep: Keeper) {
    this.keep = keep
  }
  take(dev: Dev): void {
    this.keep.take(dev)
  }
  [Symbol.dispose](): void {}
}

const keptByAHandle = (): void => {
  using keep = new Keeper(new Desc())
  {
    using dev = new Dev()
    dev.fill(keep.desc)
  }
  using made = new Made(keep.desc)
}

const keptByALentHandle = (keep: Keeper): void => {
  {
    using dev = new Dev()
    dev.fill(keep.desc)
  }
  using made = new Made(keep.desc)
}

const keptByAnOwnedHandle = (): void => {
  using outer = new Outer(new Keeper(new Desc()))
  {
    using dev = new Dev()
    outer.take(dev)
  }
  using made = new Made(outer.keep.desc)
}

const keptByAnAssignment = (): void => {
  using keep = new Keeper(new Desc())
  {
    const lent = new Desc()
    using dev = new Dev()
    dev.fill(lent)
    keep.desc.dev = lent.dev
  }
  using made = new Made(keep.desc)
}

const keptByAMethod = (): void => {
  using keep = new Keeper(new Desc())
  {
    using dev = new Dev()
    keep.take(dev)
  }
  using made = new Made(keep.desc)
}

/** The struct the handle keeps has a name of its own. */
const keptByTwoNames = (): void => {
  const desc = new Desc()
  using keep = new Keeper(desc)
  {
    using dev = new Dev()
    dev.fill(desc)
  }
  using made = new Made(keep.desc)
}

const keptAndReturned = (keep: Keeper): Made => {
  using dev = new Dev()
  dev.fill(keep.desc)
  return new Made(keep.desc)
}

/** `dev` is declared after `made`, so it closes before it. */
class KeptInAField {
  readonly keep: Keeper
  readonly made: Made
  readonly dev: Dev
  constructor(keep: Keeper, dev: Dev) {
    dev.fill(keep.desc)
    this.keep = keep
    this.made = new Made(keep.desc)
    this.dev = dev
  }
  [Symbol.dispose](): void {}
}

const putIn = (desc: Desc, box: Box): void => {
  box.desc = desc
}

/** What a caller lent may be the local put in it. */
const throughAParameter = (box: Box): void => {
  const desc = new Desc()
  putIn(desc, box)
  {
    using dev = new Dev()
    dev.fill(box.desc)
  }
  using made = new Made(desc)
}

/** `inner` is new on every pass, and `box`, which keeps it, is not. */
const throughAnOlderBox = (): void => {
  const box = new Box(new Desc())
  for (let i = 0; i < 2; i++) {
    using made = new Made(box.desc)
    using dev = new Dev()
    const inner = new Desc()
    putIn(inner, box)
    dev.fill(inner)
  }
}

declare function either(a: CPtr, b: CPtr): CPtr

/** A pointer that may be read from the older struct lasts as long as that does. */
const theLongerOfTwo = (): void => {
  const desc = new Desc()
  for (let i = 0; i < 2; i++) {
    const near = new Desc()
    const p = either(near.dev, desc.dev)
    using raw = new Raw(p)
    using dev = new Dev()
    dev.fill(near)
    dev.fill(desc)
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
