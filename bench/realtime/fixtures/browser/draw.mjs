// Clears a texture three times, on the page's thread or in a worker, and tells
// `say` when it is done. Every frame also submits a copy with no pass in it, as
// the page runtime does to read a buffer back. `own` gives the passes timestamps
// of the page's own, and `refused` has the device refuse every pass.
export const draw = async (say, { own = false, refused = false } = {}) => {
  const adapter = await navigator.gpu.requestAdapter()
  const device = await adapter.requestDevice(own ? { requiredFeatures: ["timestamp-query"] } : undefined)
  const timestampWrites = own
    ? { querySet: device.createQuerySet({ type: "timestamp", count: 2 }), beginningOfPassWriteIndex: 0 }
    : undefined
  const createQuerySet = device.createQuerySet.bind(device)
  let querySets = 0
  device.createQuerySet = (descriptor) => {
    querySets++
    return createQuerySet(descriptor)
  }
  const [from, to] = [GPUBufferUsage.COPY_SRC, GPUBufferUsage.COPY_DST].map((usage) =>
    device.createBuffer({ size: 4, usage })
  )
  const texture = device.createTexture({
    size: [64, 64],
    format: "rgba8unorm",
    usage: GPUTextureUsage.RENDER_ATTACHMENT,
  })
  const target = texture.createView()
  if (refused) {
    // A pass on a destroyed texture encodes, and its submit is refused.
    texture.destroy()
  }
  for (let frame = 0; frame < 3; frame++) {
    const encoder = device.createCommandEncoder()
    const colorAttachments = [{ view: target, loadOp: "clear", storeOp: "store" }]
    encoder.beginRenderPass({ colorAttachments, timestampWrites }).end()
    device.queue.submit([encoder.finish()])
    const copies = device.createCommandEncoder()
    copies.copyBufferToBuffer(from, 0, to, 0, 4)
    device.queue.submit([copies.finish()])
    await device.queue.onSubmittedWorkDone()
  }
  say({ isolated: globalThis.crossOriginIsolated, querySets })
}
