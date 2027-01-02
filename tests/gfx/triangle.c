/*
 * tests/gfx/triangle.c: the shim draws a triangle offscreen and reads it back.
 *
 * Built and run by tests/gfx.js. The draw needs no window, so it runs
 * headless on lavapipe. Exit status: 0 drawn and checked; 77 no adapter (the
 * section prints SKIP); anything else a failure, with the reason on stderr.
 * After the draw it checks the shim's bounds: a readback buffer one byte
 * short, an error message past 255 bytes and a drain into 8, 20 validation
 * errors into the 16-entry error ring, a 17th vertex attribute and bind group
 * entry, offscreen sizes of 0 and past 16384, 70 key presses into the 64-entry
 * event ring of a window on SDL's offscreen video driver, a resize to a
 * negative width, a key repeat, a NaN place and a null read.
 */
#include "nish-gfx.h"

#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include <SDL3/SDL.h>

#define W 64
#define H 64

static const char *wgsl =
    "struct Out { @builtin(position) pos: vec4f, @location(0) color: vec3f };\n"
    "@vertex fn vs(@location(0) p: vec2f, @location(1) c: vec3f) -> Out {\n"
    "  var o: Out; o.pos = vec4f(p, 0.0, 1.0); o.color = c; return o;\n"
    "}\n"
    "@fragment fn fs(i: Out) -> @location(0) vec4f { return vec4f(i.color, 1.0); }\n";

/* x, y, r, g, b: one red triangle covering the centre, not the corners. */
static const float vertices[] = {
    -0.5f, -0.5f, 1.0f, 0.0f, 0.0f,
     0.5f, -0.5f, 1.0f, 0.0f, 0.0f,
     0.0f,  0.5f, 1.0f, 0.0f, 0.0f,
};

static int fail(const char *what) {
  fprintf(stderr, "triangle: %s\n", what);
  return 1;
}

static int drain(NishGfxDevice *dev) {
  char msg[NISHGFX_ERROR_MESSAGE_MAX + 1];
  int n = 0, kind;
  while ((kind = nishgfx_error_next(dev, msg, sizeof msg)) != NISHGFX_ERROR_NONE) {
    fprintf(stderr, "triangle: device error %d: %s\n", kind, msg);
    n++;
  }
  return n;
}

/* What std/gfx.ts calls for a field that takes text, and no header has. */
int32_t nishgfx_event_text(uint8_t *out, size_t n);
int32_t nishgfx_text_listen(int32_t on, int32_t line, int32_t masked);
int32_t nishgfx_text_area(int32_t x, int32_t y, int32_t width, int32_t height);
int32_t nishgfx_clipboard_set(const uint8_t *text, size_t n, int32_t length);
int32_t nishgfx_clipboard_get(uint8_t *out, size_t n);

/* nish/gfx/image's C half, which holds what std/gfx/image.ts checked to its
 * own limits again. runtime/gfx/nish-gfx.c exports these to a linked program
 * and to nothing that includes its header. */
void *nishgfx_images_bind(NishGfxDevice *dev);
void nishgfx_images_unbind(void *lend);
int32_t nishgfx_images_levels(void);
int32_t nishPageGfxImageNew(int32_t image, int32_t width, int32_t height, int32_t layers, int32_t format,
                            int32_t flags);
int32_t nishPageGfxImageWrite(const uint8_t *pixels, uint32_t at, uint32_t n, int32_t image, int32_t layer, int32_t x,
                              int32_t y, int32_t width, int32_t height);

/* NULL, or what the images did not refuse. */
static const char *images_refuse(NishGfxInstance *inst, NishGfxDevice *dev, NishGfxPipeline *pipeline) {
  static const uint8_t px[64];
  NishGfxBindGroup *g = nishgfx_bind_group_new(dev, pipeline, 0);
  if (g == NULL) return "no group for the images";
  if (nishPageGfxImageNew(0, 4, 4, 1, 0x16, 0) != 0 || nishPageGfxImageWrite(px, 0, 64, 0, 0, 0, 0, 4, 4) != 0 ||
      nishgfx_bind_group_images(g, 0) != -1)
    return "an image call before a device was lent was not refused";
  if (nishgfx_images_bind(NULL) != NULL) return "a null device was lent";
  void *lend = nishgfx_images_bind(dev);
  if (lend == NULL || nishgfx_images_bind(dev) != NULL) return "a device was not lent once";
  uint64_t before = nishgfx_device_created(dev, NISHGFX_CREATED_TEXTURES);
  if (nishPageGfxImageNew(-1, 4, 4, 1, 0x16, 0) != 0 || nishPageGfxImageNew(64, 4, 4, 1, 0x16, 0) != 0)
    return "an image id outside 0 to 63 was not refused";
  if (nishPageGfxImageNew(0, 0, 4, 1, 0x16, 0) != 0 || nishPageGfxImageNew(0, 4, 0, 1, 0x16, 0) != 0 ||
      nishPageGfxImageNew(0, 8193, 4, 1, 0x16, 0) != 0 || nishPageGfxImageNew(0, 4, 8193, 1, 0x16, 0) != 0)
    return "an image side of 0 or 8193 was not refused";
  if (nishPageGfxImageNew(0, 4, 4, 0, 0x16, 0) != 0 || nishPageGfxImageNew(0, 4, 4, 257, 0x16, 0) != 0)
    return "0 or 257 layers were not refused";
  if (nishPageGfxImageNew(0, 4, 4, 1, 0x1b, 0) != 0 || nishPageGfxImageNew(0, 4, 4, 1, 0x16, 2) != 0 ||
      nishPageGfxImageNew(0, 4, 4, 1, 0x16, 3) != 0 || nishPageGfxImageNew(0, 4, 4, 1, 0x16, INT32_MIN) != 0)
    return "an image of another format, or with a flag past the first, was not refused";
  if (nishPageGfxImageNew(0, 8192, 8192, 3, 0x16, 0) != 0) return "768 MiB in one image was not refused";
  /* 384 MiB, and 4 bytes past 512 MiB with every level down to 1 by 1. */
  if (nishPageGfxImageNew(0, 8192, 4096, 12, 0x01, 1) != 0 || nishPageGfxImageNew(0, 4096, 8192, 12, 0x01, 1) != 0)
    return "the levels of an image were not counted";
  if (nishgfx_device_created(dev, NISHGFX_CREATED_TEXTURES) != before) return "a refused image made a texture";
  if (nishPageGfxImageNew(0, 4, 4, 2, 0x16, 0) != 1 || nishPageGfxImageNew(63, 8, 4, 1, 0x01, 0) != 1)
    return "an image inside the limits was refused";
  if (nishPageGfxImageNew(0, 4, 4, 1, 0x16, 0) != 0) return "an image id in use was not refused";
  if (nishPageGfxImageNew(1, 8192, 8192, 2, 0x16, 0) != 0) return "512 MiB beside another image was not refused";
  if (nishPageGfxImageWrite(NULL, 0, 64, 0, 0, 0, 0, 4, 4) != 0 ||
      nishPageGfxImageWrite(px, 0, 64, -1, 0, 0, 0, 4, 4) != 0 ||
      nishPageGfxImageWrite(px, 0, 64, 64, 0, 0, 0, 4, 4) != 0 ||
      nishPageGfxImageWrite(px, 0, 64, INT32_MIN, 0, 0, 0, 4, 4) != 0 ||
      nishPageGfxImageWrite(px, 0, 64, INT32_MAX, 0, 0, 0, 4, 4) != 0 ||
      nishPageGfxImageWrite(px, 0, 64, 1, 0, 0, 0, 4, 4) != 0 ||
      nishPageGfxImageWrite(px, 0, 64, 0, -1, 0, 0, 4, 4) != 0 ||
      nishPageGfxImageWrite(px, 0, 64, 0, 2, 0, 0, 4, 4) != 0)
    return "a write to no pixels, no image or no layer was not refused";
  if (nishPageGfxImageWrite(px, 0, 4, 0, 0, -1, 0, 1, 1) != 0 || nishPageGfxImageWrite(px, 0, 4, 0, 0, 0, -1, 1, 1) != 0 ||
      nishPageGfxImageWrite(px, 0, 0, 0, 0, 0, 0, 0, 1) != 0 || nishPageGfxImageWrite(px, 0, 0, 0, 0, 0, 0, 1, 0) != 0 ||
      nishPageGfxImageWrite(px, 0, 4, 0, 0, 4, 0, 1, 1) != 0 || nishPageGfxImageWrite(px, 0, 4, 0, 0, 0, 4, 1, 1) != 0 ||
      nishPageGfxImageWrite(px, 0, 20, 0, 0, 0, 0, 5, 1) != 0 || nishPageGfxImageWrite(px, 0, 20, 0, 0, 0, 0, 1, 5) != 0 ||
      nishPageGfxImageWrite(px, 0, 4, 0, 0, INT32_MAX, 0, 1, 1) != 0)
    return "a rectangle outside its image was not refused";
  if (nishPageGfxImageWrite(px, 0, 63, 0, 0, 0, 0, 4, 4) != 0 || nishPageGfxImageWrite(px, 0, 4, 63, 0, 0, 0, 1, 1) != 0)
    return "a write of the wrong length was not refused";
  if (nishPageGfxImageWrite(px, 0, 64, 0, 1, 0, 0, 4, 4) != 1 || nishPageGfxImageWrite(px, 60, 4, 0, 0, 3, 3, 1, 1) != 1 ||
      nishPageGfxImageWrite(px, 0, 32, 63, 0, 0, 0, 8, 4) != 1)
    return "a write inside its image was refused";
  if (nishgfx_bind_group_images(NULL, 0) != -1 || nishgfx_bind_group_images(g, 2) != -1 ||
      nishgfx_bind_group_images(g, 65) != -1 || nishgfx_bind_group_images(g, 1u << 28) != -1)
    return "a group bound an image that was not made";
  /* Images 0 and 63 at slots 0 and 3, and 65, past the table, at slot 1. */
  if (nishgfx_bind_group_images(g, 1u | 64u << 21) != 0 || nishgfx_bind_group_images(g, 0) != 0 ||
      nishgfx_bind_group_images(g, 1u | 65u << 7) != -1)
    return "a group did not take the images that were made";
  if (nishPageGfxImageNew(2, 8192, 1, 1, 0x01, 0) != 1 || nishPageGfxImageNew(3, 1, 8192, 1, 0x01, 0) != 1 ||
      nishPageGfxImageNew(4, 1, 1, 256, 0x01, 0) != 1)
    return "an image 8192 a side or of 256 layers was refused";
  /* Two layers of 5 by 3, so levels of 2 by 1 and 1 by 1 under each. Two
   * writes to one layer draw its two levels once and the other layer's not at
   * all, and with nothing written since, none is drawn. A write to the other
   * layer then draws that one's two and not the first's again. */
  if (nishPageGfxImageNew(5, 5, 3, 2, 0x01, 1) != 1) return "an image with levels was refused";
  if (nishPageGfxImageWrite(px, 0, 15, 5, 1, 0, 0, 5, 3) != 1) return "a write to an image with levels was refused";
  if (nishPageGfxImageWrite(px, 0, 1, 5, 1, 4, 2, 1, 1) != 1) return "a second write to a layer with levels was refused";
  if (nishgfx_images_levels() != 2) return "two writes to one layer did not draw its two levels once";
  if (nishgfx_images_levels() != 0) return "levels were drawn with nothing written since the last";
  if (nishPageGfxImageWrite(px, 0, 1, 5, 0, 0, 0, 1, 1) != 1) return "a write to the other layer was refused";
  if (nishgfx_images_levels() != 2) return "a layer's levels were drawn again after a write to another layer";
  /* An adapter gives one device, so the second device takes another. */
  NishGfxAdapter *adapter = nishgfx_adapter_request(inst, NULL, 0);
  NishGfxDevice *other = adapter == NULL ? NULL : nishgfx_device_request(inst, adapter);
  NishGfxBindGroup *foreign = other == NULL ? NULL : nishgfx_bind_group_new_pass(other);
  if (foreign == NULL) return "no group on a second device";
  if (nishgfx_bind_group_images(foreign, 0) != -1 || nishgfx_bind_group_images(foreign, 1) != -1)
    return "a group took images made on another device";
  nishgfx_bind_group_release(foreign);
  nishgfx_device_release(other);
  nishgfx_adapter_release(adapter);
  /* A builder takes 16 entries: 13 others leave room for 3 of the 5, and 12
   * for the images and not the sampler. */
  for (uint32_t others = 12; others <= 13; others++) {
    NishGfxBindGroup *full = nishgfx_bind_group_new(dev, pipeline, 0);
    NishGfxOffscreen *off = nishgfx_offscreen_create_format(dev, 4, 4, 0x16);
    if (full == NULL || off == NULL) return "no group to fill";
    for (uint32_t b = 0; b < others; b++) nishgfx_bind_group_offscreen(full, 20 + b, off);
    if (nishgfx_bind_group_images(full, 0) != -1) return "a group took a 17th binding for an image";
    nishgfx_offscreen_release(off);
    nishgfx_bind_group_release(full);
  }
  nishgfx_images_unbind(NULL);
  if (nishgfx_bind_group_images(g, 1) != 0) return "a close that lent nothing took the device back";
  /* A write whose levels no frame made before the close. */
  if (nishPageGfxImageWrite(px, 0, 1, 5, 0, 0, 0, 1, 1) != 1) return "a write before the close was refused";
  nishgfx_images_unbind(lend);
  if (nishgfx_bind_group_images(g, 0) != -1 || nishPageGfxImageNew(2, 4, 4, 1, 0x16, 0) != 0)
    return "an image call after the device was taken back was not refused";
  if (nishgfx_images_levels() != 0) return "levels were drawn after the device was taken back";
  lend = nishgfx_images_bind(dev);
  if (lend == NULL || nishPageGfxImageNew(0, 4, 4, 1, 0x16, 0) != 1) return "a second lend kept the first one's images";
  nishgfx_images_unbind(lend);
  /* 536,870,910 bytes with every level: 2 under the 512 MiB cap. */
  lend = nishgfx_images_bind(dev);
  if (lend == NULL || nishPageGfxImageNew(0, 8192, 8192, 6, 0x01, 1) != 1)
    return "an image whose levels fit was refused";
  if (nishPageGfxImageNew(1, 1, 1, 3, 0x01, 1) != 0) return "3 bytes past an image 2 short of the limit were not refused";
  nishgfx_images_unbind(lend);
  nishgfx_bind_group_release(g);
  return NULL;
}

int main(void) {
  NishGfxInstance *inst = nishgfx_instance_create();
  if (inst == NULL) return fail("no instance");
  NishGfxAdapter *adapter = nishgfx_adapter_request(inst, NULL, 0);
  if (adapter == NULL) {
    char msg[NISHGFX_ERROR_MESSAGE_MAX + 1] = "";
    nishgfx_instance_error_next(inst, msg, sizeof msg);
    printf("no adapter: %s\n", msg);
    nishgfx_instance_release(inst);
    return 77;
  }
  NishGfxDevice *dev = nishgfx_device_request(inst, adapter);
  if (dev == NULL) return fail("no device");

  NishGfxBufferDesc bd = {sizeof vertices, 0x20 /* Vertex */ | 0x8 /* CopyDst */, 0};
  NishGfxBuffer *vb = nishgfx_buffer_create(dev, &bd, "triangle");
  if (vb == NULL) return fail("no vertex buffer");
  nishgfx_queue_write(dev, vb, 0, vertices, sizeof vertices);

  NishGfxShader *shader = nishgfx_shader_create(dev, wgsl);
  if (shader == NULL) return fail("no shader");
  NishGfxPipelineDesc *pd = nishgfx_pipeline_desc_new(shader, "vs", "fs", 0x16 /* RGBA8Unorm */, 5 * sizeof(float));
  if (pd == NULL) return fail("no pipeline builder");
  nishgfx_pipeline_desc_attribute(pd, 0x1D /* Float32x2 */, 0, 0);
  nishgfx_pipeline_desc_attribute(pd, 0x1E /* Float32x3 */, 2 * sizeof(float), 1);
  NishGfxPipeline *pipeline = nishgfx_pipeline_create(dev, pd);
  if (pipeline == NULL) return fail("no pipeline");

  NishGfxOffscreen *off = nishgfx_offscreen_create(dev, W, H);
  if (off == NULL) return fail("no offscreen target");
  NishGfxEncoder *enc = nishgfx_encoder_create(dev);
  NishGfxPass *pass = nishgfx_pass_begin(enc, nishgfx_offscreen_view(off), 0, 0.0, 0.0, 1.0, 1.0);
  nishgfx_pass_set_pipeline(pass, pipeline);
  nishgfx_pass_set_vertex_buffer(pass, 0, vb, 0, 0);
  nishgfx_pass_draw(pass, 3, 1, 0, 0);
  nishgfx_pass_end(pass);
  nishgfx_encoder_submit(dev, enc);

  static unsigned char pixels[W * H * 4];
  memset(pixels, 0xa5, sizeof pixels);
  if (nishgfx_offscreen_read(off, pixels, sizeof pixels - 1) != -1) return fail("a short buffer was not refused");
  for (size_t i = 0; i < sizeof pixels; i++)
    if (pixels[i] != 0xa5) return fail("a short buffer was not refused");
  if (nishgfx_offscreen_read(off, pixels, sizeof pixels) != 0) return fail("readback failed");
  if (drain(dev) != 0) return fail("the draw queued errors");

  const unsigned char *centre = &pixels[(H / 2 * W + W / 2) * 4];
  const unsigned char *corner = &pixels[0];
  if (!(centre[0] == 255 && centre[1] == 0 && centre[2] == 0 && centre[3] == 255)) {
    fprintf(stderr, "triangle: centre is %u,%u,%u,%u, not red\n", centre[0], centre[1], centre[2], centre[3]);
    return 1;
  }
  if (!(corner[0] == 0 && corner[1] == 0 && corner[2] == 255 && corner[3] == 255)) {
    fprintf(stderr, "triangle: corner is %u,%u,%u,%u, not the blue clear\n", corner[0], corner[1], corner[2],
            corner[3]);
    return 1;
  }
  printf("triangle: centre red, corner blue\n");

  /* A shader naming an undefined 400-byte identifier: wgpu-native's message
   * quotes it, so the ring keeps exactly NISHGFX_ERROR_MESSAGE_MAX bytes, and
   * a drain into 8 bytes writes 7 and a NUL and nothing past them. */
  {
    char wgsl[600];
    int n = snprintf(wgsl, sizeof wgsl, "@vertex fn vs() -> @builtin(position) vec4f { return ");
    for (int i = 0; i < 400; i++) wgsl[n++] = 'q';
    snprintf(wgsl + n, sizeof wgsl - n, "; }\n");
    nishgfx_shader_release(nishgfx_shader_create(dev, wgsl));
    nishgfx_shader_release(nishgfx_shader_create(dev, wgsl));
    char kept_msg[NISHGFX_ERROR_MESSAGE_MAX + 2];
    memset(kept_msg, 'x', sizeof kept_msg);
    if (nishgfx_error_next(dev, kept_msg, sizeof kept_msg) != NISHGFX_ERROR_VALIDATION ||
        strlen(kept_msg) != NISHGFX_ERROR_MESSAGE_MAX)
      return fail("a long shader error was not kept at 255 bytes");
    char small[16];
    memset(small, 'x', sizeof small);
    if (nishgfx_error_next(dev, small, 8) != NISHGFX_ERROR_VALIDATION || strlen(small) != 7 || small[8] != 'x')
      return fail("a drain into 8 bytes wrote other than 7 and a NUL");
    if (drain(dev) != 0) return fail("the shader errors queued more than two reports");
    printf("triangle: a long error keeps 255 bytes, a drain into 8 keeps 7\n");
  }

  /* Each builder holds 16 entries and refuses the 17th. Building them is a
   * validation error (no such locations or group), drained here uncounted. */
  {
    NishGfxPipelineDesc *full = nishgfx_pipeline_desc_new(shader, "vs", "fs", 0x16 /* RGBA8Unorm */, 0);
    if (full == NULL) return fail("no pipeline builder");
    int taken = 0;
    for (uint32_t i = 0; i < 17; i++)
      if (nishgfx_pipeline_desc_attribute(full, 0x1D /* Float32x2 */, 0, i) == 0) taken++;
    nishgfx_pipeline_release(nishgfx_pipeline_create(dev, full));
    NishGfxBindGroupDesc *group = nishgfx_bind_group_desc_new(pipeline, 0);
    if (group == NULL) return fail("no bind group builder");
    int bound = 0;
    for (uint32_t i = 0; i < 17; i++)
      if (nishgfx_bind_group_desc_buffer(group, i, vb, 0, 4) == 0) bound++;
    nishgfx_bind_group_release(nishgfx_bind_group_create(dev, group));
    char skip[NISHGFX_ERROR_MESSAGE_MAX + 1];
    while (nishgfx_error_next(dev, skip, sizeof skip) != NISHGFX_ERROR_NONE) {
    }
    if (taken != 16 || bound != 16) {
      fprintf(stderr, "triangle: builders took %d attributes and %d bindings, not 16 and 16\n", taken, bound);
      return 1;
    }
    printf("triangle: builders took 16 attributes and 16 bindings\n");
  }

  /* One binding of size 0, the rest of the buffer: wgpu-native aborted the
   * process on it ("invalid size") before the shim mapped it to
   * WGPU_WHOLE_SIZE. The group is still invalid (the pipeline has no group
   * 0), a validation report drained here. */
  {
    NishGfxBindGroupDesc *group = nishgfx_bind_group_desc_new(pipeline, 0);
    if (group == NULL) return fail("no bind group builder");
    if (nishgfx_bind_group_desc_buffer(group, 0, vb, 0, 0) != 0) return fail("a size-0 binding was refused");
    nishgfx_bind_group_release(nishgfx_bind_group_create(dev, group));
    char skip[NISHGFX_ERROR_MESSAGE_MAX + 1];
    while (nishgfx_error_next(dev, skip, sizeof skip) != NISHGFX_ERROR_NONE) {
    }
    printf("triangle: a size-0 binding reached the device and the process lived\n");
  }

  /* nishgfx_buffer_new builds the descriptor nishgfx_buffer_create takes: a
   * CopyDst | Vertex buffer takes a write with no report, and MapRead | Vertex
   * is the one validation report, never an abort. */
  {
    drain(dev);
    NishGfxBuffer *good = nishgfx_buffer_new(dev, 16, 0x8 /* CopyDst */ | 0x20 /* Vertex */, 0, "scalars");
    if (good == NULL) return fail("nishgfx_buffer_new made no buffer");
    const float four[4] = {1, 2, 3, 4};
    nishgfx_queue_write(dev, good, 0, four, sizeof four);
    nishgfx_buffer_release(good);
    char what[NISHGFX_ERROR_MESSAGE_MAX + 1];
    if (nishgfx_error_next(dev, what, sizeof what) != NISHGFX_ERROR_NONE)
      return fail("a good nishgfx_buffer_new buffer was reported");
    nishgfx_buffer_release(nishgfx_buffer_new(dev, 16, 0x1 /* MapRead */ | 0x20 /* Vertex */, 0, NULL));
    if (nishgfx_error_next(dev, what, sizeof what) != NISHGFX_ERROR_VALIDATION ||
        nishgfx_error_next(dev, what, sizeof what) != NISHGFX_ERROR_NONE)
      return fail("a bad nishgfx_buffer_new usage was not one validation report");
    printf("triangle: buffer_new from scalars takes a write, and a bad usage is one validation report\n");
  }

  /* nishgfx_buffer_read refuses, before any GPU work and with dst untouched,
   * a NULL device, buffer or dst, an offset or length off a multiple of 4 or
   * of 0, a range past the buffer (one whose offset + bytes wraps too), a
   * length past dst's cap and a buffer made without CopySrc; an in-range read
   * copies exactly the bytes asked for. dst holds 4 floats however small the
   * cap passed, so a dropped cap guard writes inside it and shows as a 0
   * answer, not as a stray write. */
  {
    drain(dev);
    NishGfxBuffer *src = nishgfx_buffer_new(dev, 16, 0x8 /* CopyDst */ | 0x4 /* CopySrc */, 0, "readable");
    NishGfxBuffer *sealed = nishgfx_buffer_new(dev, 16, 0x8 /* CopyDst */ | 0x80 /* Storage */, 0, "sealed");
    if (src == NULL || sealed == NULL) return fail("the read buffers were not made");
    const float four[4] = {1, 2, 3, 4};
    nishgfx_queue_write(dev, src, 0, four, sizeof four);
    nishgfx_queue_write(dev, sealed, 0, four, sizeof four);
    float dst[4] = {9, 9, 9, 9};
    struct {
      const char *what;
      NishGfxBuffer *buffer;
      uint64_t offset;
      void *dst;
      size_t cap;
      uint64_t bytes;
      int32_t want;
    } refused[] = {
        {"a NULL buffer", NULL, 0, dst, sizeof dst, 16, NISHGFX_READ_NULL},
        {"a NULL dst", src, 0, NULL, sizeof dst, 16, NISHGFX_READ_NULL},
        {"0 bytes", src, 0, dst, sizeof dst, 0, NISHGFX_READ_ALIGN},
        {"an offset of 2", src, 2, dst, sizeof dst, 4, NISHGFX_READ_ALIGN},
        {"6 bytes", src, 0, dst, sizeof dst, 6, NISHGFX_READ_ALIGN},
        {"12 bytes at 8", src, 8, dst, sizeof dst, 12, NISHGFX_READ_PAST_BUFFER},
        {"4 bytes at 20", src, 20, dst, sizeof dst, 4, NISHGFX_READ_PAST_BUFFER},
        {"2^64-4 bytes at 8", src, 8, dst, sizeof dst, UINT64_MAX - 3, NISHGFX_READ_PAST_BUFFER},
        {"16 bytes into a cap of 8", src, 0, dst, 8, 16, NISHGFX_READ_PAST_DST},
        {"a buffer without CopySrc", sealed, 0, dst, sizeof dst, 16, NISHGFX_READ_NOT_COPY_SRC},
    };
    if (nishgfx_buffer_read(NULL, src, 0, dst, sizeof dst, 16) != NISHGFX_READ_NULL)
      return fail("nishgfx_buffer_read did not refuse a NULL device");
    for (size_t i = 0; i < sizeof refused / sizeof refused[0]; i++) {
      int32_t got = nishgfx_buffer_read(dev, refused[i].buffer, refused[i].offset, refused[i].dst, refused[i].cap,
                                        refused[i].bytes);
      if (got != refused[i].want) {
        fprintf(stderr, "triangle: a read of %s answered %d, not %d\n", refused[i].what, got, refused[i].want);
        return 1;
      }
    }
    if (nishgfx_buffer_read_f32(dev, src, 0, dst, 2, 4) != NISHGFX_READ_PAST_DST ||
        nishgfx_buffer_read_f32(dev, src, 0, dst, 4, UINT64_MAX / 4 + 1) != NISHGFX_READ_PAST_BUFFER ||
        nishgfx_buffer_read_f32(dev, NULL, 0, dst, 4, 4) != NISHGFX_READ_NULL)
      return fail("nishgfx_buffer_read_f32 did not refuse a count past its cap, past 2^62 or a NULL buffer");
    for (int i = 0; i < 4; i++)
      if (dst[i] != 9) return fail("a refused read wrote dst");
    if (drain(dev) != 0) return fail("a refused read reached the device");
    if (nishgfx_buffer_read(dev, src, 8, dst, sizeof dst, 8) != 0 || dst[0] != 3 || dst[1] != 4 || dst[2] != 9)
      return fail("8 bytes at 8 did not read 3, 4 and leave the rest of dst");
    if (nishgfx_buffer_read_f32(dev, src, 0, dst, 4, 4) != 0 || dst[0] != 1 || dst[3] != 4)
      return fail("nishgfx_buffer_read_f32 did not read 1 to 4");
    /* A cap of 2^62 floats is 2^64 bytes, which saturates rather than wrap
     * to 0 and refuse an in-range read as past dst. */
    dst[0] = 9;
    if (nishgfx_buffer_read_f32(dev, src, 0, dst, (size_t)1 << 62, 4) != 0 || dst[0] != 1)
      return fail("nishgfx_buffer_read_f32 did not saturate a cap of 2^62 floats and read 1 to 4");
    nishgfx_buffer_release(src);
    nishgfx_buffer_release(sealed);
    if (drain(dev) != 0) return fail("an in-range read was reported");
    printf("triangle: buffer_read refuses NULL, 0 or unaligned lengths, ranges past the buffer or dst and a buffer "
           "without CopySrc, untouched, and reads an in-range one\n");
  }

  /* The shim refuses 0 and anything past 16384 a side before wgpu-native sees
   * it. 16384 itself reaches the device, which may hold a lower limit
   * (Metal's default is 8192): that is a reported error, never an abort. */
  {
    if (nishgfx_offscreen_create(dev, 16385, 1) != NULL || nishgfx_offscreen_create(dev, 1, 16385) != NULL ||
        nishgfx_offscreen_create(dev, 0, 1) != NULL || nishgfx_offscreen_create(dev, 1, 0) != NULL)
      return fail("an offscreen size of 0 or past 16384 was not refused");
    NishGfxOffscreen *edge = nishgfx_offscreen_create(dev, 16384, 1);
    if (edge == NULL) return fail("an offscreen target 16384 wide was refused");
    nishgfx_offscreen_release(edge);
    drain(dev);
    printf("triangle: offscreen refuses 0 and 16385, hands 16384 to the device\n");
  }

  /* Textures, samplers and the bind group std/gpu fills one entry at a time
   * (WP89 S5). The shim refuses a texture side of 0 or past 16384, a write of
   * any length but width * height * 4, a filter it does not name, a blend it
   * does not name, and a 17th binding; a binding set again replaces its entry
   * and is not a 17th. None of these reaches wgpu-native. */
  {
    drain(dev);
    if (nishgfx_texture_create(dev, 0, 1) != NULL || nishgfx_texture_create(dev, 1, 0) != NULL ||
        nishgfx_texture_create(dev, 16385, 1) != NULL || nishgfx_texture_create(dev, 1, 16385) != NULL)
      return fail("a texture side of 0 or past 16384 was not refused");
    NishGfxTexture *tex = nishgfx_texture_create(dev, 2, 2);
    if (tex == NULL) return fail("no 2x2 texture");
    uint8_t texels[17] = {0};
    if (nishgfx_texture_write(dev, tex, texels, 15) != -1 || nishgfx_texture_write(dev, tex, texels, 17) != -1)
      return fail("a texture write of 15 or 17 bytes to a 2x2 texture was not refused");
    if (nishgfx_texture_write(dev, tex, texels, 16) != 0) return fail("a 16-byte write to a 2x2 texture was refused");
    /* A part of a texture, WP92 S14: the rectangle lies inside the texture, the
     * rows do not overlap, and they end inside the bytes handed over. */
    uint8_t part[12] = {0};
    if (nishgfx_texture_write_part(dev, tex, 1, 1, 1, 1, part, 12, 8, 4) != 0 ||
        nishgfx_texture_write_part(dev, tex, 0, 0, 1, 2, part, 12, 0, 8) != 0)
      return fail("a write of a part inside a 2x2 texture was refused");
    if (nishgfx_texture_write_part(dev, tex, 2, 0, 1, 1, part, 12, 0, 4) != -1 ||
        nishgfx_texture_write_part(dev, tex, 0, 2, 1, 1, part, 12, 0, 4) != -1 ||
        nishgfx_texture_write_part(dev, tex, UINT32_MAX, 0, 1, 1, part, 12, 0, 4) != -1 ||
        nishgfx_texture_write_part(dev, tex, 0, UINT32_MAX, 1, 1, part, 12, 0, 4) != -1 ||
        nishgfx_texture_write_part(dev, tex, 0, 0, 3, 1, part, 12, 0, 12) != -1 ||
        nishgfx_texture_write_part(dev, tex, 0, 0, 1, 3, part, 12, 0, 4) != -1)
      return fail("a write of a part outside a 2x2 texture was not refused");
    if (nishgfx_texture_write_part(dev, tex, 0, 0, 0, 1, part, 12, 0, 4) != -1 ||
        nishgfx_texture_write_part(dev, tex, 0, 0, 1, 0, part, 12, 0, 4) != -1)
      return fail("a write of a part with no pixels was not refused");
    if (nishgfx_texture_write_part(dev, tex, 0, 0, 2, 1, part, 12, 0, 7) != -1)
      return fail("a part whose rows overlap was not refused");
    if (nishgfx_texture_write_part(dev, tex, 0, 0, 1, 2, part, 12, 0, 9) != -1 ||
        nishgfx_texture_write_part(dev, tex, 0, 0, 1, 1, part, 12, 9, 4) != -1 ||
        nishgfx_texture_write_part(dev, tex, 0, 0, 1, 1, part, 12, 13, 4) != -1 ||
        nishgfx_texture_write_part(dev, tex, 0, 0, 1, 2, part, 12, 0, UINT32_MAX) != -1)
      return fail("a part that ends past its bytes was not refused");
    if (nishgfx_texture_create_format(dev, 2, 2, 0x17 /* RGBA8UnormSrgb */) != NULL)
      return fail("a texture format std/gpu does not name was not refused");
    NishGfxTexture *alpha = nishgfx_texture_create_format(dev, 2, 2, 0x01 /* R8Unorm */);
    if (alpha == NULL) return fail("no 2x2 R8 texture");
    if (nishgfx_texture_write(dev, alpha, texels, 16) != -1 || nishgfx_texture_write(dev, alpha, texels, 4) != 0)
      return fail("an R8 texture's write is not width * height bytes");
    nishgfx_texture_release(alpha);
    if (nishgfx_sampler_create(dev, 2) != NULL) return fail("a sampler filter of 2 was not refused");
    NishGfxSampler *sampler = nishgfx_sampler_create(dev, NISHGFX_FILTER_LINEAR);
    if (sampler == NULL) return fail("no linear sampler");
    NishGfxSampler *compares = nishgfx_sampler_create(dev, NISHGFX_FILTER_COMPARE);
    if (compares == NULL || nishgfx_sampler_create(dev, 4) != NULL)
      return fail("the comparison sampler is the one filter past linear");
    nishgfx_sampler_release(compares);
    NishGfxPipelineDesc *blended = nishgfx_pipeline_desc_new(shader, "vs", "fs", 0x16 /* RGBA8Unorm */, 0);
    if (blended == NULL) return fail("no pipeline builder");
    int blends = (nishgfx_pipeline_desc_blend(blended, 3) == -1) + (nishgfx_pipeline_desc_blend(blended, 1) == 0) +
                 (nishgfx_pipeline_desc_blend(blended, NISHGFX_BLEND_ADD) == 0);
    int steps = (nishgfx_pipeline_desc_step(blended, 0) == -1) + (nishgfx_pipeline_desc_step(blended, 3) == -1) +
                (nishgfx_pipeline_desc_step(NULL, NISHGFX_STEP_INSTANCE) == -1) +
                (nishgfx_pipeline_desc_step(blended, NISHGFX_STEP_INSTANCE) == 0) +
                (nishgfx_pipeline_desc_step(blended, NISHGFX_STEP_VERTEX) == 0);
    /* The compares and slopes gfxPassShaderDepthState takes, and no other. */
    NishGfxPipelineDesc *deep = nishgfx_pipeline_desc_new(shader, "vs", "fs", 0x16 /* RGBA8Unorm */, 0);
    if (deep == NULL) return fail("no pipeline builder");
    int states = 0;
    for (uint32_t compare = 0; compare <= 9; compare++) {
      int named = compare >= 2 && compare <= 8 && compare != 6;
      states += nishgfx_pipeline_desc_depth_state(deep, 0x30, compare, 1, 1, 1.0f) == (named ? 0 : -1);
    }
    states += (nishgfx_pipeline_desc_depth_state(deep, 0x30, 2, 1, 1, INFINITY) == -1) +
              (nishgfx_pipeline_desc_depth_state(deep, 0x30, 2, 1, 1, -INFINITY) == -1) +
              (nishgfx_pipeline_desc_depth_state(deep, 0x30, 2, 1, 1, NAN) == -1) +
              (nishgfx_pipeline_desc_depth_state(deep, 0x2d, 2, 1, 1, 0.0f) == -1);
    if (states != 14) return fail("a depth state took a compare, a slope or a format nish/gfx does not");
    nishgfx_pipeline_release(nishgfx_pipeline_create(dev, deep));
    nishgfx_pipeline_release(nishgfx_pipeline_create(dev, blended));
    NishGfxBindGroup *group = nishgfx_bind_group_new(dev, pipeline, 0);
    if (group == NULL) return fail("no bind group");
    int bound = 0;
    for (uint32_t i = 0; i < 16; i++)
      if (nishgfx_bind_group_sampler(group, i, sampler) == 0) bound++;
    int again = nishgfx_bind_group_texture(group, 3, tex) == 0;
    int past = (nishgfx_bind_group_sampler(group, 16, sampler) == -1) +
               (nishgfx_bind_group_texture(group, 16, tex) == -1) + (nishgfx_bind_group_buffer(group, 16, vb, 0, 0) == -1);
    /* An offscreen target's view binds as a texture's does: a 17th binding,
     * a null target and a null group are refused, and binding 3 again is
     * taken. A target is made only in RGBA8Unorm (0x16) or its sRGB twin
     * (0x17), the four bytes a pixel the readback assumes: BGRA8Unorm (0x1b)
     * is refused. */
    int offs = (nishgfx_bind_group_offscreen(group, 16, off) == -1) + (nishgfx_bind_group_offscreen(group, 3, NULL) == -1) +
               (nishgfx_bind_group_offscreen(NULL, 3, off) == -1) + (nishgfx_bind_group_offscreen(group, 3, off) == 0);
    NishGfxOffscreen *srgb = nishgfx_offscreen_create_format(dev, 4, 4, 0x17);
    offs += (srgb != NULL) + (nishgfx_offscreen_create_format(dev, 4, 4, 0x1b) == NULL);
    if (srgb != NULL) nishgfx_offscreen_release(srgb);
    /* Samples and a sampled depth: 1 and 4 only, and a depth a group binds is
     * one sample of a target that was made for it. */
    NishGfxPipelineDesc *sampled = nishgfx_pipeline_desc_new(shader, "vs", "fs", 0x16 /* RGBA8Unorm */, 0);
    if (sampled == NULL) return fail("no pipeline builder");
    if (nishgfx_pipeline_desc_samples(sampled, 0) != -1 || nishgfx_pipeline_desc_samples(sampled, 2) != -1 ||
        nishgfx_pipeline_desc_samples(sampled, 8) != -1 || nishgfx_pipeline_desc_samples(NULL, 4) != -1 ||
        nishgfx_pipeline_desc_samples(sampled, 4) != 0 || nishgfx_pipeline_desc_samples(sampled, 1) != 0)
      return fail("a pipeline takes 1 and 4 samples and no other count");
    nishgfx_pipeline_release(nishgfx_pipeline_create(dev, sampled));
    if (nishgfx_offscreen_create_samples(dev, 4, 4, 0x16, 0x30, 0, 2) != NULL ||
        nishgfx_offscreen_create_samples(dev, 4, 4, 0x16, 0x30, 1, 4) != NULL ||
        nishgfx_offscreen_create_samples(dev, 4, 4, 0x16, 0, 1, 1) != NULL)
      return fail("a target of 2 samples, or a sampled depth that is absent or multisampled, was not refused");
    NishGfxOffscreen *shadow = nishgfx_offscreen_create_samples(dev, 4, 4, NISHGFX_COLOR_NONE, 0x30, 1, 1);
    NishGfxOffscreen *drawn = nishgfx_offscreen_create_samples(dev, 4, 4, 0x16, 0x30, 0, 4);
    if (shadow == NULL || drawn == NULL) return fail("no sampled depth or no multisampled target");
    if (nishgfx_bind_group_depth(group, 3, shadow) != 0 || nishgfx_bind_group_depth(group, 16, shadow) != -1 ||
        nishgfx_bind_group_depth(group, 3, NULL) != -1 || nishgfx_bind_group_depth(NULL, 3, shadow) != -1 ||
        nishgfx_bind_group_depth(group, 3, drawn) != -1 || nishgfx_bind_group_depth(group, 3, off) != -1)
      return fail("a group binds the depth of a target made to be sampled and no other");
    /* A size of its own is kept, textures and all; another makes them again,
     * for the same formats, samples and use. */
    uint64_t made = nishgfx_device_created(dev, NISHGFX_CREATED_TEXTURES);
    if (nishgfx_offscreen_resize(drawn, 4, 4) != 0 || nishgfx_offscreen_resize(shadow, 4, 4) != 0 ||
        nishgfx_offscreen_resize(drawn, 0, 4) != -1 || nishgfx_offscreen_resize(drawn, 4, 16385) != -1 ||
        nishgfx_offscreen_resize(NULL, 4, 4) != -1 ||
        nishgfx_device_created(dev, NISHGFX_CREATED_TEXTURES) != made)
      return fail("a target was made again for the size it has or for one past the limits");
    if (nishgfx_offscreen_resize(drawn, 8, 4) != 0 ||
        nishgfx_device_created(dev, NISHGFX_CREATED_TEXTURES) != made + 3 ||
        nishgfx_offscreen_resize(shadow, 8, 8) != 0 ||
        nishgfx_device_created(dev, NISHGFX_CREATED_TEXTURES) != made + 4 ||
        nishgfx_bind_group_depth(group, 3, shadow) != 0 || nishgfx_bind_group_depth(group, 3, drawn) != -1)
      return fail("a resized target was not made again as it was declared");
    if (nishgfx_window_target_create(dev, 4, 4, 0x16, 0x30, 2) != NULL ||
        nishgfx_window_target_create(dev, 4, 4, 0x16, 0x2d, 4) != NULL ||
        nishgfx_window_target_create(dev, 0, 4, 0x16, 0x30, 4) != NULL ||
        nishgfx_window_target_create(dev, 4, 16385, 0x16, 0x30, 4) != NULL)
      return fail("a window target of 2 samples, of a depth or a side past the limits was not refused");
    NishGfxWindowTarget *into = nishgfx_window_target_create(dev, 4, 4, 0x16, 0x30, 4);
    if (into == NULL) return fail("no window target");
    if (nishgfx_window_target_view(into, NULL, 1) != NULL || nishgfx_window_target_view(NULL, NULL, 1) != NULL)
      return fail("a window target drew into no frame");
    NishGfxView *wide = nishgfx_offscreen_view(drawn); /* 8 x 4 by now */
    if (nishgfx_window_target_view(into, wide, 1) != NULL ||
        nishgfx_window_target_view(into, nishgfx_offscreen_view(off), 1) != NULL)
      return fail("a window target of 4 x 4 drew into a frame of another size");
    nishgfx_window_target_release(into);
    drain(dev);
    if (nishgfx_adapter_srgb_views(NULL, 0) != 0 || nishgfx_adapter_srgb_views(NULL, 1) != 0 ||
        nishgfx_offscreen_srgb_views(NULL) != -1 || nishgfx_offscreen_srgb_views(shadow) != -1)
      return fail("no adapter viewed a format, or no target or a depth alone took a view of one");
    /* Only a target that asked is viewed in its format's other sRGB form: a GL
     * adapter refuses the texture itself for it, so an ordinary one declares
     * none, and it keeps the form through a resize. */
    if (nishgfx_adapter_srgb_views(adapter, 0)) {
      NishGfxOffscreen *frame = nishgfx_offscreen_create(dev, 8, 4);
      NishGfxWindowTarget *form = nishgfx_window_target_create(dev, 8, 4, 0x17 /* RGBA8UnormSrgb */, 0, 1);
      if (frame == NULL || form == NULL) return fail("no frame, or no window target in its sRGB form");
      nishgfx_window_target_view(form, nishgfx_offscreen_view(frame), 1);
      if (drain(dev) == 0) return fail("an ordinary target declares another format it is viewed in");
      made = nishgfx_device_created(dev, NISHGFX_CREATED_TEXTURES);
      if (nishgfx_offscreen_srgb_views(frame) != 0 || nishgfx_offscreen_srgb_views(frame) != 0 ||
          nishgfx_device_created(dev, NISHGFX_CREATED_TEXTURES) != made + 1)
        return fail("a target asked twice for its sRGB form was not made again once");
      if (nishgfx_window_target_view(form, nishgfx_offscreen_view(frame), 1) == NULL || drain(dev) != 0)
        return fail("a target that asked for its sRGB form is not viewed in it");
      if (nishgfx_offscreen_resize(frame, 4, 4) != 0 || nishgfx_offscreen_resize(frame, 8, 4) != 0 ||
          nishgfx_window_target_view(form, nishgfx_offscreen_view(frame), 1) == NULL || drain(dev) != 0)
        return fail("a resized target lost its sRGB form");
      nishgfx_window_target_release(form);
      nishgfx_offscreen_release(frame);
    }
    nishgfx_offscreen_release(drawn);
    nishgfx_offscreen_release(shadow);
    nishgfx_bind_group_release(group);
    nishgfx_sampler_release(sampler);
    nishgfx_texture_release(tex);
    char skip[NISHGFX_ERROR_MESSAGE_MAX + 1];
    while (nishgfx_error_next(dev, skip, sizeof skip) != NISHGFX_ERROR_NONE) {
    }
    if (blends != 3 || steps != 5 || bound != 16 || !again || past != 3 || offs != 6) {
      fprintf(stderr, "triangle: blends %d, steps %d, bound %d, again %d, past %d, offscreen %d: not 3, 5, 16, 1, 3, 6\n", blends,
              steps, bound, again, past, offs);
      return 1;
    }
    printf("triangle: textures refuse 0 and 16385, writes refuse 15 and 17 of 16 bytes, filter 2, blend 3 and steps 0 and 3 are refused and blend add taken, a group takes 16 bindings and refuses the 17th, and an offscreen target binds as a texture does and refuses a format but RGBA8\n");
  }

  /* A gfx pass compute shader's layout (WP89 S15a): read_write storages at
   * bindings 0 to count - 1 and a dynamic uniform at 8. The shim refuses a
   * count of 0 or past NISHGFX_COMPUTE_STORAGES, and a null device, shader or
   * entry, before any reaches wgpu-native; 1 and 8 build. */
  {
    drain(dev);
    static const char *step =
        "@group(0) @binding(0) var<storage, read_write> cells: array<u32>;\n"
        "@group(0) @binding(8) var<uniform> u: array<vec4<u32>, 4>;\n"
        "@compute @workgroup_size(64) fn step(@builtin(global_invocation_id) id: vec3<u32>) {\n"
        "  if (id.x < arrayLength(&cells)) { cells[id.x] = cells[id.x] + u[0].x; }\n"
        "}\n";
    NishGfxShader *cs = nishgfx_shader_create(dev, step);
    if (cs == NULL) return fail("no compute shader");
    int refused = (nishgfx_compute_pipeline_create_storage(dev, cs, "step", 0) == NULL) +
                  (nishgfx_compute_pipeline_create_storage(dev, cs, "step", NISHGFX_COMPUTE_STORAGES + 1) == NULL) +
                  (nishgfx_compute_pipeline_create_storage(NULL, cs, "step", 1) == NULL) +
                  (nishgfx_compute_pipeline_create_storage(dev, NULL, "step", 1) == NULL) +
                  (nishgfx_compute_pipeline_create_storage(dev, cs, NULL, 1) == NULL);
    NishGfxComputePipeline *one = nishgfx_compute_pipeline_create_storage(dev, cs, "step", 1);
    NishGfxComputePipeline *eight = nishgfx_compute_pipeline_create_storage(dev, cs, "step", NISHGFX_COMPUTE_STORAGES);
    int built = (one != NULL) + (eight != NULL);
    int errors = drain(dev);
    if (one != NULL) nishgfx_compute_pipeline_release(one);
    if (eight != NULL) nishgfx_compute_pipeline_release(eight);
    nishgfx_shader_release(cs);
    if (refused != 5 || built != 2 || errors != 0 || NISHGFX_COMPUTE_STORAGES != 8) {
      fprintf(stderr, "triangle: compute layouts refused %d, built %d, errors %d: not 5, 2, 0\n", refused, built, errors);
      return 1;
    }
    printf("triangle: a compute layout refuses 0 and 9 storages and a null device, shader or entry, and builds 1 and 8\n");
  }

  /* The images (WP113 S1). */
  {
    drain(dev);
    const char *kept = images_refuse(inst, dev, pipeline);
    if (kept != NULL) return fail(kept);
    if (drain(dev) != 0) return fail("a refused image call reached the device");
    printf("triangle: an image call holds every number it is handed to its own limits, and to nothing with no device lent\n");
  }

  /* MapRead may only pair with CopyDst: each of these is a validation error. */
  NishGfxBufferDesc bad = {16, 0x1 /* MapRead */ | 0x20 /* Vertex */, 0};
  for (int i = 0; i < 20; i++) nishgfx_buffer_release(nishgfx_buffer_create(dev, &bad, NULL));
  char msg[NISHGFX_ERROR_MESSAGE_MAX + 1];
  int kept = 0;
  while (nishgfx_error_next(dev, msg, sizeof msg) == NISHGFX_ERROR_VALIDATION) kept++;
  unsigned dropped = nishgfx_errors_dropped(dev);
  if (kept != NISHGFX_ERROR_RING || dropped != 4) {
    fprintf(stderr, "triangle: error ring kept %d and dropped %u, not 16 and 4\n", kept, dropped);
    return 1;
  }
  printf("triangle: error ring kept 16, dropped 4\n");

  /* SDL's offscreen video driver: a window with no display. 70 key presses
   * reach a 64-entry ring: a poll stops at the 64th and leaves the other 6
   * in SDL's queue, so none is dropped and the next poll takes them. */
  SDL_SetHint(SDL_HINT_VIDEO_DRIVER, "offscreen");
  NishGfxWindow *win = nishgfx_window_create("triangle", 64, 64);
  if (win == NULL) {
    fprintf(stderr, "triangle: no offscreen window: %s\n", SDL_GetError());
    return 1;
  }
  nishgfx_events_poll(win);
  NishGfxEvent ev;
  while (nishgfx_event_next(win, &ev) != NISHGFX_EVENT_NONE) {
  }
  unsigned before = nishgfx_events_dropped(win);
  for (int i = 0; i < 70; i++) {
    SDL_Event key;
    SDL_zero(key);
    key.type = SDL_EVENT_KEY_DOWN;
    key.key.key = (SDL_Keycode)('a' + i % 26);
    if (!SDL_PushEvent(&key)) return fail("SDL refused a pushed key");
  }
  uint32_t first_poll = nishgfx_events_poll(win);
  int keys = 0, ordered = 1;
  while (nishgfx_event_next(win, &ev) == NISHGFX_EVENT_KEY_DOWN) {
    if (ev.key != (uint32_t)('a' + keys % 26)) ordered = 0;
    keys++;
  }
  uint32_t second_poll = nishgfx_events_poll(win);
  int rest = 0;
  while (nishgfx_event_next(win, &ev) == NISHGFX_EVENT_KEY_DOWN) {
    if (ev.key != (uint32_t)('a' + (keys + rest) % 26)) ordered = 0;
    rest++;
  }
  unsigned lost = nishgfx_events_dropped(win) - before;
  if (first_poll != 64 || keys != NISHGFX_EVENT_RING || second_poll != 6 || rest != 6 || lost != 0 || !ordered) {
    fprintf(stderr,
            "triangle: a full ring took %u then %u (read %d then %d, ordered %d) and dropped %u, not 64, 6 and 0\n",
            first_poll, second_poll, keys, rest, ordered, lost);
    return 1;
  }
  printf("triangle: event ring took 64 in order, left 6 with SDL for the next poll, dropped 0\n");

  /* A key SDL marks as a repeat reaches the ring with button 1, a first
   * press with 0; a NaN place reads 0; a read into NULL is refused. */
  {
    SDL_Event in;
    SDL_zero(in);
    in.type = SDL_EVENT_KEY_DOWN;
    in.key.key = (SDL_Keycode)'q';
    if (!SDL_PushEvent(&in)) return fail("SDL refused a pushed key");
    in.key.repeat = true;
    if (!SDL_PushEvent(&in)) return fail("SDL refused a pushed repeat");
    SDL_zero(in);
    in.type = SDL_EVENT_MOUSE_MOTION;
    in.motion.x = NAN;
    in.motion.y = NAN;
    if (!SDL_PushEvent(&in)) return fail("SDL refused a pushed motion");
    nishgfx_events_poll(win);
    int32_t words[NISHGFX_EVENT_WORDS];
    int32_t pressed = nishgfx_event_read(win, words, NISHGFX_EVENT_WORDS);
    int first = pressed == NISHGFX_EVENT_KEY_DOWN && words[2] == 0;
    int32_t repeated = nishgfx_event_read(win, words, NISHGFX_EVENT_WORDS);
    int again = repeated == NISHGFX_EVENT_KEY_DOWN && words[2] == 1;
    int32_t moved = nishgfx_event_read(win, words, NISHGFX_EVENT_WORDS);
    int nan_zero = moved == NISHGFX_EVENT_MOUSE_MOVE && words[4] == 0 && words[5] == 0;
    int32_t null_read = nishgfx_event_read(win, NULL, NISHGFX_EVENT_WORDS);
    if (!first || !again || !nan_zero || null_read != -1) {
      fprintf(stderr, "triangle: press %d repeat %d nan %d null read %d\n", first, again, nan_zero, null_read);
      return 1;
    }
    printf("triangle: a repeat key reads button 1 and a press 0, a NaN place reads 0, a read into NULL is -1\n");
  }

  /* What is typed and what an input method makes come as bytes beside the
   * event read last, bounded by the window's room for them: a text over it is
   * left out whole and counted. The room is given back once the ring is empty. */
  {
    static char big[40001];
    memset(big, 'x', sizeof big - 1);
    static uint8_t said[65536];
    int32_t words[NISHGFX_EVENT_WORDS];
    SDL_Event in;
    SDL_zero(in);
    in.type = SDL_EVENT_TEXT_INPUT;
    in.text.text = "h\xc3\xa9";
    if (!SDL_PushEvent(&in)) return fail("SDL refused a pushed text");
    in.text.text = big;
    if (!SDL_PushEvent(&in)) return fail("SDL refused a pushed text");
    in.text.text = NULL;
    if (!SDL_PushEvent(&in)) return fail("SDL refused a pushed text");
    SDL_zero(in);
    in.type = SDL_EVENT_TEXT_EDITING;
    in.edit.text = "ka";
    in.edit.start = 1;
    in.edit.length = -1;
    if (!SDL_PushEvent(&in)) return fail("SDL refused a pushed composition");
    const unsigned had = nishgfx_events_dropped(win);
    nishgfx_events_poll(win);
    const int left_out = nishgfx_events_dropped(win) - had == 1;
    int32_t kind = nishgfx_event_read(win, words, NISHGFX_EVENT_WORDS);
    int typed = kind == 26 && nishgfx_event_text(said, 2) == -1 && nishgfx_event_text(NULL, 9) == -1 &&
                nishgfx_event_text(said, sizeof said) == 3 && memcmp(said, "h\xc3\xa9", 3) == 0;
    kind = nishgfx_event_read(win, words, NISHGFX_EVENT_WORDS);
    int none = kind == 26 && nishgfx_event_text(said, sizeof said) == 0;
    kind = nishgfx_event_read(win, words, NISHGFX_EVENT_WORDS);
    int composed = kind == 27 && words[4] == 1 && words[5] == -1 && nishgfx_event_text(said, sizeof said) == 2 &&
                   memcmp(said, "ka", 2) == 0;
    /* Three polls of 12000 bytes are more than the room there is at once. */
    int reused = 1;
    big[12000] = '\0';
    for (int i = 0; i < 3; i++) {
      SDL_zero(in);
      in.type = SDL_EVENT_TEXT_INPUT;
      in.text.text = big;
      if (!SDL_PushEvent(&in)) return fail("SDL refused a pushed text");
      nishgfx_events_poll(win);
      kind = nishgfx_event_read(win, words, NISHGFX_EVENT_WORDS);
      if (kind != 26 || nishgfx_event_text(said, sizeof said) != 12000) reused = 0;
    }
    if (!typed || !left_out || !none || !composed || !reused) {
      fprintf(stderr, "triangle: text: typed %d left out %d none %d composed %d reused %d\n", typed, left_out, none,
              composed, reused);
      return 1;
    }
    printf("triangle: a typed text and a composition read as bytes, one over the room is left out and counted\n");
  }

  /* Text input starts and stops for a field, with its area in points. */
  {
    SDL_Window *own = SDL_GetWindows(NULL)[0];
    SDL_StopTextInput(own);
    SDL_Rect area = {0, 0, 0, 0};
    const int started = nishgfx_text_listen(1, 1, 1) == 0 && SDL_TextInputActive(own);
    const int again = nishgfx_text_listen(2, 0, 0) == 0 && SDL_TextInputActive(own);
    const int placed = nishgfx_text_area(8, 9, 1, 20) == 0 && SDL_GetTextInputArea(own, &area, NULL) && area.x == 8 &&
                       area.y == 9 && area.w == 1 && area.h == 20;
    const int stopped = nishgfx_text_listen(0, 0, 0) == 0 && !SDL_TextInputActive(own);
    if (!started || !again || !placed || !stopped) {
      fprintf(stderr, "triangle: text input: started %d again %d placed %d stopped %d\n", started, again, placed,
              stopped);
      return 1;
    }
    printf("triangle: text input starts, starts again for another field, has an area and stops\n");
  }

  /* The clipboard gives and takes 65536 bytes, and one byte more is refused. */
  {
    static char big[65538];
    static uint8_t held[65540];
    memset(big, 'y', 65537);
    const uint8_t *bytes = (const uint8_t *)big;
    SDL_SetClipboardText("");
    const int empty = nishgfx_clipboard_get(held, sizeof held) == 0;
    const int refused = nishgfx_clipboard_set(bytes, sizeof big, 65537) == -1 &&
                        nishgfx_clipboard_set(bytes, 4, 5) == -1 && nishgfx_clipboard_set(bytes, 4, -1) == -1 &&
                        nishgfx_clipboard_set(NULL, 4, 1) == -1 && nishgfx_clipboard_get(held, sizeof held) == 0;
    const int set = nishgfx_clipboard_set(bytes, sizeof big, 65536) == 0 &&
                    nishgfx_clipboard_get(held, sizeof held) == 65536 && held[65535] == 'y';
    const int narrow = nishgfx_clipboard_get(held, 65535) == -1 && nishgfx_clipboard_get(NULL, 9) == -1;
    memset(held, 0, sizeof held);
    SDL_SetClipboardText(big);
    const int over = nishgfx_clipboard_get(held, sizeof held) == -1 && held[0] == 0;
    if (!empty || !refused || !set || !narrow || !over) {
      fprintf(stderr, "triangle: clipboard: empty %d refused %d set %d narrow %d over %d\n", empty, refused, set, narrow,
              over);
      return 1;
    }
    printf("triangle: the clipboard takes and gives 65536 bytes, and one more is refused whole\n");
  }

  /* A pixel size SDL reports below zero reaches the program as 0. */
  {
    SDL_Event size;
    SDL_zero(size);
    size.type = SDL_EVENT_WINDOW_PIXEL_SIZE_CHANGED;
    size.window.data1 = -5;
    size.window.data2 = 7;
    if (!SDL_PushEvent(&size)) return fail("SDL refused a pushed resize");
    nishgfx_events_poll(win);
    uint32_t kind = NISHGFX_EVENT_NONE, w = 1, h = 0;
    while ((kind = nishgfx_event_next(win, &ev)) != NISHGFX_EVENT_NONE)
      if (kind == NISHGFX_EVENT_RESIZED) {
        w = ev.width;
        h = ev.height;
      }
    if (w != 0 || h != 7) {
      fprintf(stderr, "triangle: a resize to -5 x 7 reached the ring as %u x %u, not 0 x 7\n", w, h);
      return 1;
    }
    printf("triangle: a resize to -5 x 7 reads 0 x 7\n");
  }

  /* Touch and gamepads from outside: a finger's id keeps its low 31 bits and
   * its place is scaled to the window's 64 x 64 pixels; a pad button or axis
   * from a joystick in no slot, an added pad that cannot be opened and a
   * removed one in no slot queue nothing. nishgfx_event_read refuses 9 and 10
   * words, saturates a place past an int32 and masks a key's top bit. */
  {
    while (nishgfx_event_next(win, &ev) != NISHGFX_EVENT_NONE) {
    }
    SDL_Event in;
    SDL_zero(in);
    in.type = SDL_EVENT_FINGER_DOWN;
    in.tfinger.fingerID = (SDL_FingerID)0x180000005ull;
    in.tfinger.x = 0.5f;
    in.tfinger.y = 0.25f;
    if (!SDL_PushEvent(&in)) return fail("SDL refused a pushed finger");
    nishgfx_events_poll(win);
    uint32_t kind = nishgfx_event_next(win, &ev);
    int finger = kind == NISHGFX_EVENT_TOUCH_DOWN && ev.button == 5 && ev.x == 32.0f && ev.y == 16.0f;
    int strays = 0;
    SDL_zero(in);
    in.type = SDL_EVENT_GAMEPAD_BUTTON_DOWN;
    in.gbutton.which = (SDL_JoystickID)999;
    in.gbutton.button = 0;
    strays += SDL_PushEvent(&in) ? 1 : 0;
    SDL_zero(in);
    in.type = SDL_EVENT_GAMEPAD_AXIS_MOTION;
    in.gaxis.which = (SDL_JoystickID)999;
    in.gaxis.value = 100;
    strays += SDL_PushEvent(&in) ? 1 : 0;
    SDL_zero(in);
    in.type = SDL_EVENT_GAMEPAD_ADDED;
    in.gdevice.which = (SDL_JoystickID)999;
    strays += SDL_PushEvent(&in) ? 1 : 0;
    SDL_zero(in);
    in.type = SDL_EVENT_GAMEPAD_REMOVED;
    in.gdevice.which = (SDL_JoystickID)999;
    strays += SDL_PushEvent(&in) ? 1 : 0;
    uint32_t queued = nishgfx_events_poll(win);
    int32_t words[NISHGFX_EVENT_WORDS];
    SDL_zero(in);
    in.type = SDL_EVENT_MOUSE_MOTION;
    in.motion.x = 1e10f;
    in.motion.y = -1e10f;
    if (!SDL_PushEvent(&in)) return fail("SDL refused a pushed motion");
    SDL_zero(in);
    in.type = SDL_EVENT_KEY_DOWN;
    in.key.key = (SDL_Keycode)0xffffffffu;
    if (!SDL_PushEvent(&in)) return fail("SDL refused a pushed key");
    nishgfx_events_poll(win);
    int32_t short_read = nishgfx_event_read(win, words, 9);
    if (nishgfx_event_read(win, words, NISHGFX_EVENT_WORDS - 1) != -1) return fail("a read a word short was taken");
    int32_t moved = nishgfx_event_read(win, words, NISHGFX_EVENT_WORDS);
    int saturated = moved == NISHGFX_EVENT_MOUSE_MOVE && words[4] == INT32_MAX && words[5] == INT32_MIN;
    int32_t keyed = nishgfx_event_read(win, words, NISHGFX_EVENT_WORDS);
    int masked = keyed == NISHGFX_EVENT_KEY_DOWN && words[1] == INT32_MAX;
    if (!finger || strays != 4 || queued != 0 || short_read != -1 || !saturated || !masked) {
      fprintf(stderr,
              "triangle: finger %d (kind %u button %u at %g,%g), strays pushed %d queued %u, short read %d, "
              "saturated %d, masked %d\n",
              finger, kind, ev.button, (double)ev.x, (double)ev.y, strays, queued, short_read, saturated, masked);
      return 1;
    }
    printf("triangle: finger 5 at 32,16; a stray pad button, axis, add and remove queue nothing; a 9-word read is refused, "
           "a place past an int32 saturates and a key's top bit is masked\n");
  }

  /* An event's last word is its age in 1/8 ms: 500 ms for a finger that landed
   * half a second ago, 0 for one ahead of SDL's clock. */
  {
    SDL_Event in;
    SDL_zero(in);
    in.type = SDL_EVENT_FINGER_DOWN;
    in.tfinger.fingerID = 6;
    int32_t words[NISHGFX_EVENT_WORDS];
    while (SDL_GetTicksNS() < 500000001ull) SDL_Delay(10);
    const uint64_t from = SDL_GetTicksNS();
    in.common.timestamp = from - 500000000ull;
    if (!SDL_PushEvent(&in)) return fail("SDL refused a pushed finger");
    in.common.timestamp = from + 60000000000ull;
    if (!SDL_PushEvent(&in)) return fail("SDL refused a pushed finger");
    nishgfx_events_poll(win);
    const int32_t first = nishgfx_event_read(win, words, NISHGFX_EVENT_WORDS);
    const int32_t past = words[10];
    const int32_t slack = (int32_t)((SDL_GetTicksNS() - from) / 125000) + 1;
    const int32_t second = nishgfx_event_read(win, words, NISHGFX_EVENT_WORDS);
    const int32_t ahead = words[10];
    if (first != NISHGFX_EVENT_TOUCH_DOWN || second != NISHGFX_EVENT_TOUCH_DOWN || past < 4000 || past > 4000 + slack ||
        ahead != 0) {
      fprintf(stderr, "triangle: a finger 500 ms old read an age of %d, one ahead of now %d\n", past, ahead);
      return 1;
    }
    printf("triangle: a finger 500 ms old reads an age of 4000 eighths, and one ahead of now 0\n");
  }

  /* The offscreen driver is none of wayland, x11 or cocoa, so there is no
   * WebGPU surface to make on its window: surface_create answers null and
   * reports why on the instance's ring. */
  {
    char msg[NISHGFX_ERROR_MESSAGE_MAX + 1] = "";
    while (nishgfx_instance_error_next(inst, msg, sizeof msg) != 0) {
    }
    NishGfxSurface *surf = nishgfx_surface_create(inst, win);
    int32_t kind = nishgfx_instance_error_next(inst, msg, sizeof msg);
    if (surf != NULL || kind != NISHGFX_ERROR_INTERNAL ||
        strcmp(msg, "no WebGPU surface for SDL video driver \"offscreen\"") != 0) {
      fprintf(stderr, "triangle: surface_create on the offscreen driver answered %p, %d \"%s\"\n", (void *)surf,
              kind, msg);
      if (surf != NULL) nishgfx_surface_release(surf);
      return 1;
    }
    printf("triangle: the offscreen driver gets no surface, and the instance is told why\n");
  }
  nishgfx_window_release(win);

  nishgfx_offscreen_release(off);
  nishgfx_pipeline_release(pipeline);
  nishgfx_shader_release(shader);
  nishgfx_buffer_release(vb);
  nishgfx_device_release(dev);
  nishgfx_adapter_release(adapter);
  nishgfx_instance_release(inst);
  return 0;
}
