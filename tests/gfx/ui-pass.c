/*
 * tests/gfx/ui-pass.c: the bounds of the shim's UI pass, which nish/ui's GPU
 * painter draws with.
 *
 * Built and run by tests/gfx/checks/ui-shim.js, with AddressSanitizer so that
 * a read past what was lent ends the run. It prints a line for each check, its
 * name and ok or bad. Exit status: 0 when every check ran; 77 no adapter.
 */
#include "nish-gfx.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define RGBA8 0x16
#define QUADS 4
#define FLOATS 8
#define QUAD_FLOATS (NISHGFX_UI_QUAD_BYTES / 4)

/* What std/gpu/ui-pass.ts calls, and no header has. */
int32_t nishgfx_ui_quads(const float *data, size_t len, uint32_t quads);
int32_t nishgfx_ui_frame(const float *data, size_t len, uint32_t floats);
int32_t nishgfx_ui_batches(const int32_t *data, size_t len, uint32_t count);

/* A quad is a place, a size and a colour. The uniform, the glyph atlas's first
 * pixel and the picture's are added to the colour. */
static const char wgsl[] =
    "struct Frame { add: vec4f, more: vec4f };\n"
    "@group(0) @binding(0) var<uniform> frame: Frame;\n"
    "@group(0) @binding(1) var glyphs: texture_2d<f32>;\n"
    "@group(0) @binding(2) var picture: texture_2d<f32>;\n"
    "struct Out { @builtin(position) pos: vec4f, @location(0) color: vec4f };\n"
    "@vertex fn vs(@builtin(vertex_index) i: u32, @location(0) box: vec4f, @location(1) c: vec4f) -> Out {\n"
    "  let at = vec2f(f32(i == 1u || i == 2u || i == 4u), f32(i == 2u || i == 4u || i == 5u));\n"
    "  var o: Out; o.pos = vec4f(box.xy + box.zw * at, 0.0, 1.0); o.color = c; return o;\n"
    "}\n"
    "@fragment fn fs(i: Out) -> @location(0) vec4f {\n"
    "  let g = textureLoad(glyphs, vec2i(0), 0).r;\n"
    "  return vec4f(i.color.rgb + frame.add.rgb + vec3f(g) + textureLoad(picture, vec2i(0), 0).rgb, 1.0);\n"
    "}\n";

static NishGfxDevice *dev;
static NishGfxOffscreen *off;

static void told(const char *name, int ok) {
  printf("%s %s\n", name, ok ? "ok" : "bad");
  fflush(stdout);
}

static int drain(void) {
  char msg[NISHGFX_ERROR_MESSAGE_MAX + 1];
  int n = 0;
  while (nishgfx_error_next(dev, msg, sizeof msg) != NISHGFX_ERROR_NONE) {
    fprintf(stderr, "ui-pass: device error: %s\n", msg);
    n++;
  }
  return n;
}

static int open_with(const void *text, size_t len, size_t used, uint32_t quads, uint32_t bytes) {
  return nishgfx_ui_open(text, len, used, RGBA8, quads, bytes);
}

/* Draws `count` batches over 0x204060, and answers the middle pixel, or -1. */
static int drew(const int32_t *batches, size_t len, uint32_t count, int32_t calls) {
  unsigned char pixels[4 * 4 * 4] = {0};
  if (nishgfx_ui_batches(batches, len, count) != 0) return -1;
  if (nishgfx_ui_draw(dev, nishgfx_offscreen_view(off), 0x204060) != calls) return -1;
  if (nishgfx_offscreen_read(off, pixels, sizeof pixels) != 0) return -1;
  const unsigned char *at = pixels + 4 * (4 * 2 + 2);
  return at[0] << 16 | at[1] << 8 | at[2];
}

/* Every call but begin and open, each of which has to be refused. */
static int none_answer(void) {
  static const float floats[QUAD_FLOATS] = {0};
  static const int32_t batch[3] = {0, 1, 1};
  return nishgfx_ui_texture(0, 1, 1) == -1 && nishgfx_ui_texture_write(0, 0, 0, 1, 1, "x", 1, 0) == -1 &&
         nishgfx_ui_quads(floats, QUAD_FLOATS, 1) == -1 && nishgfx_ui_frame(floats, FLOATS, FLOATS) == -1 &&
         nishgfx_ui_batches(batch, 3, 1) == -1 && nishgfx_ui_draw(dev, nishgfx_offscreen_view(off), 0) == -1;
}

int main(void) {
  NishGfxInstance *inst = nishgfx_instance_create();
  NishGfxAdapter *adapter = inst == NULL ? NULL : nishgfx_adapter_request(inst, NULL, 0);
  if (adapter == NULL) return 77;

  told("no-device", none_answer() && open_with(wgsl, sizeof wgsl, sizeof wgsl - 1, QUADS, 32) == -1);
  dev = nishgfx_device_request(inst, adapter);
  off = nishgfx_offscreen_create(dev, 4, 4);
  if (off == NULL) return 1;
  nishgfx_ui_begin(dev);
  told("not-open", none_answer());

  size_t size = sizeof wgsl - 1;
  char *exact = malloc(size); /* with no byte after it that may be read */
  if (exact == NULL) return 1;
  memcpy(exact, wgsl, size);
  told("no-text", open_with(NULL, size, size, QUADS, 32) == -1);
  told("text-empty", open_with(exact, size, 0, QUADS, 32) == -1 && drain() == 0);
  told("text-long", open_with(exact, size - 1, size, QUADS, 32) == -1);
  told("quads-none", open_with(exact, size, size, 0, 32) == -1 && drain() == 0);
  told("quads-most", open_with(exact, size, size, NISHGFX_UI_QUADS_MAX + 1, 32) == -1);
  told("frame-none", open_with(exact, size, size, QUADS, 0) == -1 && drain() == 0);
  told("frame-most", open_with(exact, size, size, QUADS, NISHGFX_UI_FRAME_MAX + 4) == -1 && drain() == 0);
  told("open", open_with(exact, size, size, QUADS, 32) == 0 && drain() == 0);
  free(exact);

  float quads[QUADS * QUAD_FLOATS] = {0};
  for (int i = 0; i < QUADS; i++) {
    float *q = quads + i * QUAD_FLOATS;
    q[0] = q[1] = -1.0f;
    q[2] = q[3] = 2.0f;
    q[4 + i % 3] = 1.0f; /* red, green, blue, red */
  }
  float frame[FLOATS] = {0};
  const int32_t batch[3] = {0, 1, 1};
  told("write", nishgfx_ui_quads(quads, QUADS * QUAD_FLOATS, QUADS) == 0 && nishgfx_ui_frame(frame, FLOATS, FLOATS) == 0);
  told("draw", drew(batch, 3, 1, 1) == 0xff0000);
  told("open-twice", open_with(wgsl, sizeof wgsl, size, QUADS, 32) == 0 && drew(batch, 3, 1, 1) == 0xff0000);

  told("quads-null", nishgfx_ui_quads(NULL, QUADS * QUAD_FLOATS, 1) == -1);
  told("quads-room", nishgfx_ui_quads(quads, (QUADS + 1) * QUAD_FLOATS, QUADS + 1) == -1 && drain() == 0);
  told("quads-short", nishgfx_ui_quads(quads, QUADS * QUAD_FLOATS - 1, QUADS) == -1);
  told("uniforms-null", nishgfx_ui_frame(NULL, FLOATS, FLOATS) == -1);
  told("uniforms-room", nishgfx_ui_frame(quads, QUAD_FLOATS, FLOATS + 1) == -1 && drain() == 0);
  told("uniforms-short", nishgfx_ui_frame(frame, FLOATS - 1, FLOATS) == -1);

  told("slot", nishgfx_ui_texture(NISHGFX_UI_TEXTURES, 1, 1) == -1);
  told("slot-write", nishgfx_ui_texture_write(NISHGFX_UI_TEXTURES, 0, 0, 1, 1, "abcd", 4, 0) == -1);
  told("slot-empty", nishgfx_ui_texture_write(5, 0, 0, 1, 1, "abcd", 4, 0) == -1);
  /* More than some devices take: refused there, and never an error of the device's. */
  nishgfx_ui_texture(1, NISHGFX_TEXTURE_MAX, 1);
  nishgfx_ui_texture(1, 1, NISHGFX_TEXTURE_MAX);
  told("side-device", drain() == 0);
  told("side", nishgfx_ui_texture(1, 0, 1) == -1 && nishgfx_ui_texture(1, 1, NISHGFX_TEXTURE_MAX + 1) == -1 &&
                   nishgfx_ui_texture_write(1, 0, 0, 1, 1, "\0\0\0\xff", 4, 0) == 0);
  /* 2^30 + 1 pixels of four bytes are a row of four once it wraps. */
  told("part", nishgfx_ui_texture_write(1, 0, 0, (1u << 30) + 1, 1, "abcd", 4, 0) == -1 &&
                   nishgfx_ui_texture_write(1, 1, 0, 1, 1, "abcd", 4, 0) == -1 &&
                   nishgfx_ui_texture_write(1, 0, 0, 1, 1, "abcd", 4, 1) == -1 && drain() == 0);

  told("picture", nishgfx_ui_texture(2, 1, 1) == 0 && nishgfx_ui_texture_write(2, 0, 0, 1, 1, "\0\xff\0\xff", 4, 0) == 0 &&
                      drew((const int32_t[3]){0, 1, 2}, 3, 1, 1) == 0xffff00);
  told("made-again", nishgfx_ui_texture(2, 1, 1) == 0 && nishgfx_ui_texture_write(2, 0, 0, 1, 1, "\0\0\xff\xff", 4, 0) == 0 &&
                         drew((const int32_t[3]){0, 1, 2}, 3, 1, 1) == 0xff00ff);
  told("glyphs", nishgfx_ui_texture(0, 2, 1) == 0 && nishgfx_ui_texture_write(0, 0, 0, 2, 1, "\xff\0", 2, 0) == 0 &&
                     drew(batch, 3, 1, 1) == 0xffffff && nishgfx_ui_texture(0, 1, 1) == 0);

  told("no-view", nishgfx_ui_draw(dev, NULL, 0) == -1);
  static const int32_t many[(NISHGFX_UI_BATCHES + 1) * 3] = {0};
  told("batches-null", nishgfx_ui_batches(NULL, 3, 1) == -1);
  told("batches-short", nishgfx_ui_batches(batch, 2, 1) == -1 && nishgfx_ui_batches(batch, 3, 2) == -1);
  told("batches-most", nishgfx_ui_batches(many, sizeof many / 4, NISHGFX_UI_BATCHES + 1) == -1 &&
                           nishgfx_ui_batches(many, sizeof many / 4, NISHGFX_UI_BATCHES) == 0);
  /* Only the first and the last are drawn: of the others, four name quads that
   * are not there and three a picture that is not. */
  const int32_t mixed[] = {0, 1, 1, 1, 0, 1, 0, QUADS + 1, 1, QUADS, 1, 1, -1, 2, 1, 1, 1, 0, 1, 1,
                           NISHGFX_UI_TEXTURES, 1, 1, 7, QUADS - 1, 1, 1};
  const struct { const char *name; int at; } each[] = {{"batch-empty", 1}, {"batch-many", 2}, {"batch-past", 3},
      {"batch-wraps", 4}, {"batch-no-picture", 5}, {"batch-slot", 6}, {"batch-unmade", 7}};
  for (size_t i = 0; i < sizeof each / sizeof *each; i++)
    told(each[i].name, drew(mixed + each[i].at * 3, 3, 1, 0) == 0x204060 && drain() == 0);
  told("batches", drew(mixed, sizeof mixed / 4, 9, 2) == 0xff0000 && drain() == 0);

  nishgfx_offscreen_release(off);
  nishgfx_device_release(dev);
  off = NULL;
  dev = NULL;
  told("released", none_answer());
  return 0;
}
