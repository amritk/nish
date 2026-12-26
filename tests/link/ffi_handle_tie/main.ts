// WP99 D10: every way a handle may be opened from another and stay legal, with
// the order C saw the closes in: a child always before its lender.
import { Gpu, Options, VertexBuffer, DescBuffer, Rig, Twin, tryBuffer, noBuffer, pickBuffer } from "./gpu"
import { BufferDesc, closed_count, closed_at, live_count } from "./sys"

const lendOn = (buf: VertexBuffer, gpu: Gpu): i32 => buf.write(gpu, 1)

/** Binds a buffer out of a `Result`, inside the lend of its `Gpu`. */
const unwrapped = (gpu: Gpu): Result<i32, string> => {
  using buf = tryBuffer(gpu, 4).orReturn()
  return Ok(lendOn(buf, gpu))
}

/** Prints the closes after the first `from` under `title`, and gives how many there are by now. */
const closes = (title: string, from: i32): i32 => {
  console.log(title)
  const upTo = closed_count()
  for (let i = from; i < upTo; i++) {
    console.log(closed_at(i))
  }
  return upTo
}

export const main = (): i32 => {
  let shown = 0
  {
    using gpu = new Gpu(1)
    using buf = new VertexBuffer(gpu, 8)
    console.log(lendOn(buf, gpu))
  }
  shown = closes("one block", shown)
  {
    using rig = new Rig(new Gpu(2), 16)
    console.log(lendOn(rig.buf, rig.gpu))
  }
  shown = closes("an owner", shown)
  {
    using gpu = new Gpu(3)
    const wrote = unwrapped(gpu)
    console.log(wrote.unwrapOr(-1))
  }
  shown = closes("two factories", shown)
  {
    using gpu = new Gpu(4)
    using twin = new Twin(gpu, 6)
    shown = closes("a constructor's own", shown)
  }
  shown = closes("a native field", shown)
  {
    using none = noBuffer()
    console.log(none === null)
  }
  shown = closes("nothing lent", shown)
  {
    const desc = new BufferDesc()
    using gpu = new Gpu(5)
    gpu.fill(desc)
    desc.size = 1
    using one = new DescBuffer(desc)
    desc.size = 2
    using two = new DescBuffer(desc)
  }
  shown = closes("one struct, two buffers", shown)
  for (let id = 6; id < 8; id++) {
    const desc = new BufferDesc()
    using gpu = new Gpu(id)
    gpu.fill(desc)
    desc.size = id
    using buf = new DescBuffer(desc)
  }
  shown = closes("a struct for each pass", shown)
  {
    const names = ["a", "b"]
    const sizes = [1, 2, 3]
    const options = new Options(4)
    {
      using first = new Gpu(8)
      console.log(first.sum(names, sizes, options))
    }
    using gpu = new Gpu(9)
    using buf = new VertexBuffer(gpu, gpu.sum(names, sizes, options))
    using other = pickBuffer(gpu, names, sizes, options)
  }
  shown = closes("what holds no pointer", shown)
  console.log(live_count())
  return 0
}
