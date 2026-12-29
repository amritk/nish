// std/signals: `ListSignal`. A list is compared as text, each item with its stamp
// after it, so a stamp that is reused, kept by `set` or left behind by a move
// shows. It runs in both number modes, so each literal that has to be an i32 says so.
import { ListSignal, Ref, Rt, Signal, signal, Store } from 'nish/signals'
import { Suite } from 'nish/testing'

const SUITE = new Array<Suite | null>(1)

const expect = (name: string, ok: boolean): void => {
  const t = SUITE[0]
  if (t !== null) {
    t.ok(name, ok)
  }
}

const bump = (n: i32): i32 => (n < 1000 ? n + 1 : n)

class Row {
  readonly name: string

  constructor(name: string) {
    this.name = name
  }
}

const show = (list: ListSignal<Row>): string => {
  let out = ''
  for (let i: i32 = 0; i < list.length() && i < 1000; i = i + 1) {
    const row = list.at(i)
    out = `${out}${i === 0 ? '' : ' '}${row === null ? '?' : row.name}${list.stamp(i)}`
  }
  return out
}

const word = (list: ListSignal<string>, i: i32): string => {
  const s = list.at(i)
  return s === null ? '?' : s
}

const same = (name: string, list: ListSignal<Row>, want: string): void => {
  const t = SUITE[0]
  if (t !== null) {
    t.eqStr(name, show(list), want)
  }
}

// a1 b2 c3 d4
const four = (rt: Rt): ListSignal<Row> => {
  const list = new ListSignal<Row>(rt)
  list.push(new Row('a'))
  list.push(new Row('b'))
  list.push(new Row('c'))
  list.push(new Row('d'))
  return list
}

const reads = (rt: Rt): void => {
  const empty = new ListSignal<Row>(rt)
  expect('an empty list', empty.length() === 0 && empty.count.get() === 0 && empty.at(0) === null && empty.stamp(0) === 0)
  const list = four(rt)
  same('push adds at the end', list, 'a1 b2 c3 d4')
  expect('length and count', list.length() === 4 && list.count.get() === 4)
  expect('at out of range', list.at(-1) === null && list.at(4) === null)
  expect('stamp out of range', list.stamp(-1) === 0 && list.stamp(4) === 0)
  expect('the epoch starts at 0', list.epoch() === 0)
}

const writes = (rt: Rt): void => {
  const list = four(rt)
  expect('set', list.set(0, new Row('A')) && list.set(2, new Row('C')) && list.set(3, new Row('D')))
  same('set gives a new stamp', list, 'A5 b2 C6 D7')
  const row = list.at(1)
  expect('set of the same item', row !== null && list.set(1, row))
  same('set of the same item gives a new stamp', list, 'A5 b8 C6 D7')
  const before = list.version.peek()
  expect('set out of range', !list.set(-1, new Row('x')) && !list.set(4, new Row('x')))
  expect('insert out of range', !list.insert(-1, new Row('x')) && !list.insert(5, new Row('x')))
  expect('remove out of range', !list.remove(-1) && !list.remove(4))
  expect('a refused write moves nothing', list.version.peek() === before)
  same('a refused write changes nothing', list, 'A5 b8 C6 D7')
}

const moves = (rt: Rt): void => {
  const list = four(rt)
  expect('insert first', list.insert(0, new Row('f')))
  same('insert first moves the stamps', list, 'f5 a1 b2 c3 d4')
  expect('insert in the middle', list.insert(2, new Row('m')))
  same('insert in the middle moves the stamps', list, 'f5 a1 m6 b2 c3 d4')
  expect('insert takes the length', list.insert(6, new Row('l')))
  same('insert at the length', list, 'f5 a1 m6 b2 c3 d4 l7')
  expect('remove first', list.remove(0))
  same('remove first moves the stamps', list, 'a1 m6 b2 c3 d4 l7')
  expect('remove in the middle', list.remove(2))
  same('remove in the middle moves the stamps', list, 'a1 m6 c3 d4 l7')
  expect('remove takes the last', list.remove(4))
  same('remove last', list, 'a1 m6 c3 d4')
  list.push(new Row('n'))
  same('a removed stamp is not given again', list, 'a1 m6 c3 d4 n11')
  expect('count follows', list.count.get() === 5)
  list.clear()
  expect('clear', list.length() === 0 && list.count.get() === 0)
  const cleared = list.version.peek()
  list.clear()
  expect('clear of an empty list moves nothing', list.version.peek() === cleared && !list.remove(0))
  list.push(new Row('z'))
  same('clear does not start the stamps again', list, 'z13')
}

class Drop {
  readonly names: string

  constructor(names: string) {
    this.names = names
  }
}

const notIn = (d: Drop, row: Row): boolean => !d.names.includes(row.name)

// Tries each write. The indexes are good, so only the list itself can refuse.
const refuses = (list: ListSignal<Row>): boolean => {
  const row = new Row('x')
  list.push(row)
  list.clear()
  return !list.set(0, row) && !list.insert(0, row) && !list.remove(0) && list.retain(new Drop('abcd'), notIn) === 0
}

class Peek {
  readonly list: ListSignal<Row>
  seen: string = ''
  refused: boolean = true
  asked: i32 = 0

  constructor(list: ListSignal<Row>) {
    this.list = list
  }
}

const nosy = (p: Peek, row: Row): boolean => {
  p.asked = bump(p.asked)
  p.seen = show(p.list)
  p.refused = refuses(p.list) && p.refused
  return row.name === 'c'
}

const lastOnly = (p: Peek, row: Row): boolean => {
  p.list.dispose()
  return row.name === 'd'
}

const retains = (rt: Rt): void => {
  const list = four(rt)
  expect('retain drops the first and the last', list.retain(new Drop('ad'), notIn) === 2)
  same('retain moves the stamps', list, 'b2 c3')
  expect('retain moves the count', list.count.get() === 2)
  const before = list.version.peek()
  expect('retain that keeps all', list.retain(new Drop(''), notIn) === 0 && list.version.peek() === before)
  list.push(new Row('e'))
  same('a dropped stamp is not given again', list, 'b2 c3 e6')
  expect('retain drops the middle', list.retain(new Drop('c'), notIn) === 1)
  same('retain in the middle', list, 'b2 e6')
  expect('retain drops all', list.retain(new Drop('be'), notIn) === 2 && list.length() === 0)

  const watched = four(rt)
  const p = new Peek(watched)
  expect('retain asks each item once', watched.retain(p, nosy) === 3 && p.asked === 4)
  const t = SUITE[0]
  if (t !== null) {
    t.eqStr('keep reads the whole list', p.seen, 'a1 b2 c3 d4')
  }
  expect('keep cannot write the list', p.refused)
  same('the list after that', watched, 'c3')
  expect('the list takes writes again', watched.remove(0))

  const gone = four(rt)
  expect('keep disposes the list', gone.retain(new Peek(gone), lastOnly) === 3)
  same('the drop is finished', gone, 'd4')
  expect('and nothing after it', refuses(gone))
  same('which keeps the item', gone, 'd4')
}

// Each reads the list in one way only, so each has to follow it by itself.
const readAt = (c: Cx): i32 => {
  c.reads = bump(c.reads)
  return c.list.at(0) === null ? 0 : 1
}

const readStamp = (c: Cx): i32 => {
  c.reads = bump(c.reads)
  return c.list.stamp(0)
}

const readEpoch = (c: Cx): i32 => {
  c.reads = bump(c.reads)
  return c.list.epoch()
}

const follows = (s: Store<Cx>, c: Cx): void => {
  const one = s.computedI32(c, readAt)
  const two = s.computedI32(c, readStamp)
  const three = s.computedI32(c, readEpoch)
  expect('one read each', one.get() === 1 && two.get() === 1 && three.get() === 0 && c.reads === 3)
  c.list.set(0, new Row('A'))
  expect('at follows the list', one.get() === 1 && c.reads === 4)
  expect('stamp follows the list', two.get() === 5 && c.reads === 5)
  expect('epoch follows the list', three.get() === 0 && c.reads === 6)
}

const logDrop = (c: Cx): void => {
  if (c.mark.get() === 1) {
    c.wrote = c.list.insert(0, new Row('log'))
  }
}

const markFirst = (c: Cx, row: Row): boolean => {
  c.mark.set(1)
  return row.name !== 'a'
}

class Maker {
  readonly store: Store<Cx>
  readonly cx: Cx

  constructor(store: Store<Cx>, cx: Cx) {
    this.store = store
    this.cx = cx
  }
}

const tryWrites = (c: Cx): void => {
  c.reads = bump(c.reads)
  c.wrote = !refuses(c.list)
}

const makesEffect = (m: Maker, row: Row): boolean => {
  if (row.name === 'b') {
    m.store.effect(m.cx, tryWrites)
  }
  return row.name !== 'a'
}

const sumOther = (c: Cx): i32 => {
  c.mark.get()
  c.others = bump(c.others)
  const { one, two } = c
  if (one !== null && two !== null) {
    return one.get() === 0 && two.get() === 0 ? 1 : 2
  }
  return 0
}

const readOther = (c: Cx): i32 => {
  const { total } = c
  return total === null ? -1 : total.get()
}

const takes = (ref: Ref<i32> | null, count: Ref<i32>, version: Ref<i32>): boolean =>
  ref !== null && (ref.node === count.node || ref.node === version.node)

// Frees the list's two nodes and takes both again, for signals of its own.
const reuse = (c: Cx, row: Row): boolean => {
  if (row.name === 'a') {
    const { count, version } = c.list
    expect('dispose in keep', c.list.dispose())
    expect('dispose frees the count too', !c.list.count.dispose())
    const none: i32 = 0
    c.one = signal(c.rt, none).ref
    c.two = signal(c.rt, none).ref
    const { one, two } = c
    expect('its nodes go to the next signals', takes(one, count, version) && takes(two, count, version))
    c.mark.set(1)
    readOther(c)
  }
  return row.name === 'd'
}

const effectsOfKeep = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  s.effect(c, logDrop)
  expect('retain while an effect waits', c.list.retain(c, markFirst) === 1)
  expect('an effect of keep can write the list', c.wrote)
  same('after the drop', c.list, 'log6 b2 c3 d4')

  const made = new Cx(rt)
  made.wrote = true
  expect('retain that makes an effect', made.list.retain(new Maker(s, made), makesEffect) === 1)
  expect('an effect made in keep runs at once and cannot write', made.reads === 1 && !made.wrote)
  same('the list has the drop alone', made.list, 'b2 c3 d4')

  const freed = new Cx(rt)
  freed.total = s.computedI32(freed, sumOther)
  expect('no other signals yet', readOther(freed) === 0 && freed.others === 1)
  expect('the drop finishes after dispose', freed.list.retain(freed, reuse) === 3)
  expect('the drop leaves their new owner alone', readOther(freed) === 1 && freed.others === 2)
  freed.list.push(new Row('x'))
  same('and a later write is refused', freed.list, 'd4')
}

// a2147483646 b2147483647
const nearEnd = (rt: Rt): ListSignal<Row> => {
  const list = new ListSignal<Row>(rt, 2147483645)
  list.push(new Row('a'))
  list.push(new Row('b'))
  return list
}

const renumbers = (rt: Rt): void => {
  const list = new ListSignal<Row>(rt, 2147483644)
  list.push(new Row('a'))
  list.push(new Row('b'))
  list.push(new Row('c'))
  same('the last stamps', list, 'a2147483645 b2147483646 c2147483647')
  expect('the epoch has not moved', list.epoch() === 0)
  expect('one write more', list.set(1, new Row('B')))
  same('the stamps start again', list, 'a1 B4 c3')
  expect('the epoch moves', list.epoch() === 1)
  list.push(new Row('d'))
  same('and go on', list, 'a1 B4 c3 d5')
  expect('the epoch stays', list.epoch() === 1)

  // One write away from the last stamp, with two items: each kind of write.
  const short = nearEnd(rt)
  expect('a drop at the end', short.remove(0) && short.epoch() === 1)
  same('a drop starts them again too', short, 'b1')
  short.push(new Row('c'))
  same('with none given twice', short, 'b1 c3')

  const added = nearEnd(rt)
  added.push(new Row('c'))
  same('push starts them again', added, 'a1 b2 c3')
  expect('push moves the epoch', added.epoch() === 1)
  const put = nearEnd(rt)
  expect('insert at the end of the stamps', put.insert(0, new Row('c')) && put.epoch() === 1)
  same('insert starts them again', put, 'c3 a1 b2')
  const kept = nearEnd(rt)
  expect('retain at the end of the stamps', kept.retain(new Drop('a'), notIn) === 1 && kept.epoch() === 1)
  same('retain starts them again', kept, 'b1')
  const none = nearEnd(rt)
  none.clear()
  expect('clear moves the epoch', none.epoch() === 1)
  none.push(new Row('c'))
  same('clear starts them again', none, 'c2')

  const odd = new ListSignal<Row>(rt, -5)
  odd.push(new Row('a'))
  same('a start below 0 is 0', odd, 'a1')
}

class Cx {
  readonly rt: Rt
  readonly list: ListSignal<Row>
  readonly words: ListSignal<string>
  readonly mark: Signal<i32>
  one: Ref<i32> | null = null
  two: Ref<i32> | null = null
  reads: i32 = 0
  others: i32 = 0
  total: Ref<i32> | null = null
  wrote: boolean = false
  totals: i32 = 0
  lists: i32 = 0
  counts: i32 = 0
  boths: i32 = 0
  seen: string = ''

  constructor(rt: Rt) {
    this.rt = rt
    this.list = four(rt)
    this.words = new ListSignal<string>(rt)
    const none: i32 = 0
    this.mark = signal(rt, none)
  }
}

const APP = new Array<Store<Cx> | null>(1)

const update = (_rt: Rt, n: i32): boolean => {
  const s = APP[0]
  return s === null ? false : s.update(n)
}

const total = (c: Cx): i32 => {
  c.totals = bump(c.totals)
  return c.list.length()
}

const onList = (c: Cx): void => {
  c.lists = bump(c.lists)
  c.seen = show(c.list)
}

const onCount = (c: Cx): void => {
  c.list.count.get()
  c.counts = bump(c.counts)
}

const onBoth = (c: Cx): void => {
  c.list.count.get()
  c.list.version.get()
  c.boths = bump(c.boths)
}

const many = (c: Cx): void => {
  c.list.push(new Row('e'))
  c.list.remove(0)
  c.list.set(0, new Row('B'))
  c.list.retain(new Drop('c'), notIn)
}

const writer = (c: Cx): i32 => {
  c.wrote = !refuses(c.list) || c.list.dispose()
  return new ListSignal<Row>(c.rt).length()
}

const reruns = (rt: Rt, s: Store<Cx>, c: Cx): void => {
  const sum = s.computedI32(c, total)
  s.effect(c, onList)
  s.effect(c, onCount)
  s.effect(c, onBoth)
  expect('a computed over the list', sum.get() === 4 && c.totals === 1)
  expect('it is kept', sum.get() === 4 && c.totals === 1)
  c.list.set(1, new Row('B'))
  expect('set runs what reads the list', c.lists === 2 && c.seen === 'a1 B5 c3 d4')
  expect('set does not run what reads the count', c.counts === 1)
  expect('set makes the computed again', sum.get() === 4 && c.totals === 2)
  c.list.push(new Row('e'))
  expect('push runs both', c.lists === 3 && c.counts === 2 && sum.get() === 5)
  expect('an effect over the count and the version runs once', c.boths === 3)
  c.list.set(9, new Row('x'))
  expect('a refused write runs nothing', c.lists === 3 && c.boths === 3)
  const h = s.handler(c, many)
  h.fire()
  expect('many writes in a handler run a reader once', c.lists === 4 && c.counts === 3 && c.boths === 4)
  expect('and it sees the last', c.seen === 'B9 d4 e6 e7')
  expect('a computed writes nothing', s.computedI32(c, writer).get() === 0 && !c.wrote && c.lists === 4)
  same('and the list is as it was', c.list, 'B9 d4 e6 e7')
}

const ends = (rt: Rt, c: Cx): void => {
  const { list, words } = c
  words.push('ada')
  words.push('grace')
  expect('a list of strings', word(words, 1) === 'grace' && words.stamp(1) === 2)
  list.count.dispose()
  const before = c.lists
  list.clear()
  expect('a disposed count leaves the list', c.lists === bump(before) && list.length() === 0)
  words.dispose()
  expect('after dispose the strings stay', words.length() === 2 && word(words, 0) === 'ada')
  const gone = four(rt)
  expect('dispose', gone.dispose() && !gone.dispose())
  expect('after dispose nothing is written', refuses(gone))
  same('after dispose the items stay', gone, 'a1 b2 c3 d4')
  const open = four(rt)
  rt.close()
  expect('after close nothing is written', refuses(open))
  same('after close the items stay', open, 'a1 b2 c3 d4')
}

export const main = (): i32 => {
  const t = new Suite('signals_list')
  SUITE[0] = t
  const rt = new Rt()
  const s = new Store<Cx>(rt, rt.addStore(update))
  APP[0] = s
  reads(rt)
  writes(rt)
  moves(rt)
  retains(rt)
  renumbers(rt)
  follows(s, new Cx(rt))
  effectsOfKeep(rt, s)
  const c = new Cx(rt)
  reruns(rt, s, c)
  ends(rt, c)
  return t.done()
}
