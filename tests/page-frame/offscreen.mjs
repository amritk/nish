/**
 * Run in a page, gives every canvas a WebGPU context that draws into a texture
 * no one shows. A headless Chromium on SwiftShader has no swap chain: presenting
 * to a real canvas context loses the device. The device, the shaders and the
 * draw are the browser's own; launch it with tests/gfx/chromium.js's
 * WEBGPU_FLAGS, which give a runner with no GPU an adapter.
 *
 * `globalThis.picture()` resolves to the last frame's bytes as base64, rows
 * padded to 256 bytes, waiting for the first frame. It is serialised into the
 * page, so it names nothing outside itself.
 */
export const offscreenCanvas = () => {
  const contexts = new WeakMap();
  let last = null;
  const contextOf = (canvas) => {
    let device = null;
    let texture = null;
    const release = () => {
      texture?.destroy();
      texture = null;
    };
    return {
      configure(settings) {
        release();
        device = settings.device;
        this.format = settings.format;
      },
      unconfigure: release,
      getCurrentTexture() {
        if (texture?.width !== canvas.width || texture.height !== canvas.height) {
          release();
          texture = device.createTexture({
            size: [canvas.width, canvas.height],
            format: this.format,
            usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
          });
        }
        last = { device, texture };
        return texture;
      },
    };
  };
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...options) {
    if (kind !== "webgpu") {
      return real.call(this, kind, ...options);
    }
    if (!contexts.has(this)) {
      contexts.set(this, contextOf(this));
    }
    return contexts.get(this);
  };
  globalThis.picture = async () => {
    while (last === null) {
      await new Promise(requestAnimationFrame);
    }
    const { device, texture } = last;
    const { width, height } = texture;
    const bytesPerRow = Math.ceil((width * 4) / 256) * 256;
    const buffer = device.createBuffer({
      size: bytesPerRow * height,
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
    });
    const encoder = device.createCommandEncoder();
    encoder.copyTextureToBuffer({ texture }, { buffer, bytesPerRow }, [width, height]);
    device.queue.submit([encoder.finish()]);
    await buffer.mapAsync(GPUMapMode.READ);
    const bytes = new Uint8Array(buffer.getMappedRange());
    let text = "";
    for (const byte of bytes) {
      text += String.fromCharCode(byte);
    }
    buffer.destroy();
    return btoa(text);
  };
};
