// WP89 S5b: the program, in a module of its own. It opens a `Gpu`, two
// buffers on it and writes through each, then a `Gpu` whose instance fails to
// open, and prints, from the C side's count, the order every native object
// was released in: each buffer, then the device, then the instance.
import { Gpu, VertexBuffer } from "./gpu"
import { closed_count, closed_at, live_count } from "./sys"

export const main = (): i32 => {
  {
    using g = new Gpu(1)
    using a = new VertexBuffer(g, 8)
    using b = new VertexBuffer(g, 16)
    console.log(a.write(g, 3))
    console.log(b.write(g, 4))
  }
  {
    using g = new Gpu(-1)
    using a = new VertexBuffer(g, 8)
    console.log(a.write(g, 5))
  }
  for (let i = 0; i < closed_count(); i++) {
    console.log(closed_at(i))
  }
  console.log(live_count())
  return 0
}
