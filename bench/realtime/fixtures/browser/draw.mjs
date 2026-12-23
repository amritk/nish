// Clears a texture three times, on the page's thread or in a worker, and tells
// `say` when it is done.
export const draw = async (say) => {
  const adapter = await navigator.gpu.requestAdapter()
  const device = await adapter.requestDevice()
  const texture = device.createTexture({
    size: [64, 64],
    format: "rgba8unorm",
    usage: GPUTextureUsage.RENDER_ATTACHMENT,
  })
  for (let frame = 0; frame < 3; frame++) {
    const encoder = device.createCommandEncoder()
    const view = texture.createView()
    encoder.beginRenderPass({ colorAttachments: [{ view, loadOp: "clear", storeOp: "store" }] }).end()
    device.queue.submit([encoder.finish()])
    await device.queue.onSubmittedWorkDone()
  }
  say(globalThis.crossOriginIsolated)
}
