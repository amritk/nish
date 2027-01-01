/* Reads back what runtime/gfx/nish-gfx.c's stream was given: SDL's dummy
 * driver keeps no samples, so this unbinds the stream from its device and
 * pulls them out itself. tests/gfx/checks/stream.js builds and runs it, one
 * process a mode, because the peak it reads is the most since the start:
 *   ramp         a ramp pushed in uneven blocks, then the bad samples
 *   refused      what a push refuses, with a device
 *   resampled    a queue read to its end by a device at 44,100 Hz
 *   level G      the output's peak with a level of 0.5 at gain G
 * It prints one line a rule and ends at 1 when any does not hold. */
#include "nish-gfx.c"

#include <math.h>
#include <stdio.h>
#include <string.h>

static int failed = 0;

static void rule(const char *name, bool ok) {
  printf("%s %s\n", name, ok ? "yes" : "no");
  if (!ok) failed = 1;
}

/* The next `frames` frames of the stream at the level they were pushed. */
static int take(float *into, int frames) {
  int bytes = SDL_GetAudioStreamData(stream_out, into, frames * 2 * (int)sizeof(float));
  int got = bytes / (int)(2 * sizeof(float));
  for (int i = 0; i < 2 * got; i++) into[i] *= AUDIO_SUM;
  return got;
}

/* Opens the stream and takes it off the device, at the rate it was pushed. */
static bool open_apart(void) {
  if (nishgfx_stream_open(1.0) != 1) return false;
  SDL_UnbindAudioStream(stream_out);
  const SDL_AudioSpec spec = {SDL_AUDIO_F32, 2, 48000};
  return SDL_SetAudioStreamFormat(stream_out, NULL, &spec);
}

#define RAMP 6000
static float ramp[2 * RAMP];
static float back[2 * RAMP + 2];

static void run_ramp(void) {
  rule("opens", open_apart() && nishgfx_stream_open(1.0) == 1);
  for (int i = 0; i < RAMP; i++) {
    ramp[2 * i] = (float)(i + 1) / 8192.0f;
    ramp[2 * i + 1] = -(float)(i + 1) / 4096.0f;
  }
  /* The last is over two of the shim's chunks and not a whole number of them. */
  const int sizes[] = {1, 127, 128, 700, 44, 2000, 3000};
  int at = 0;
  bool pushed = true;
  for (size_t b = 0; b < sizeof(sizes) / sizeof(sizes[0]); b++) {
    pushed = pushed && nishgfx_stream_push(ramp + 2 * at, 2u * (uint64_t)sizes[b], sizes[b]) == sizes[b];
    at += sizes[b];
  }
  rule("pushed", pushed && at == RAMP);
  rule("queued", nishgfx_stream_queued() == RAMP);
  int got = take(back, RAMP + 1);
  rule("whole", got == RAMP);
  rule("in order at its own level", memcmp(back, ramp, sizeof(ramp)) == 0);
  rule("dry", nishgfx_stream_queued() == 0 && take(back, 1) == 0);
  const float bad[] = {NAN, INFINITY, -INFINITY, 1e30f, -1e30f, 4.5f, -4.5f, 3.5f};
  const float held[] = {0, 4, -4, 4, -4, 4, -4, 3.5f};
  rule("bad taken", nishgfx_stream_push(bad, 8, 4) == 4 && take(back, 4) == 4);
  rule("bad held", memcmp(back, held, sizeof(held)) == 0);
  nishgfx_stream_push(ramp, 2000, 1000);
  nishgfx_stream_close();
  rule("closed", nishgfx_stream_queued() == 0);
  rule("reopens empty", open_apart() && nishgfx_stream_queued() == 0 && take(back, 1) == 0);
}

static void run_refused(void) {
  rule("opens", open_apart());
  rule("no samples", nishgfx_stream_push(NULL, 2, 1) == 0);
  rule("no frames", nishgfx_stream_push(ramp, 2, 0) == 0 && nishgfx_stream_push(ramp, 2, -1) == 0);
  rule("past the samples", nishgfx_stream_push(ramp, 3, 2) == 0 && nishgfx_stream_push(ramp, 0, 1) == 0);
  rule("nothing queued", nishgfx_stream_queued() == 0 && take(back, 1) == 0);
}

/* The resampler holds the last frames back, so SDL still counts them queued. */
static void run_resampled(void) {
  rule("opens", open_apart());
  const SDL_AudioSpec spec = {SDL_AUDIO_F32, 2, 44100};
  rule("at 44100", SDL_SetAudioStreamFormat(stream_out, NULL, &spec));
  rule("pushed", nishgfx_stream_push(ramp, 2 * RAMP, RAMP) == RAMP);
  while (take(back, RAMP) > 0) {}
  rule("held back", SDL_GetAudioStreamQueued(stream_out) > 0);
  rule("dry at 44100", nishgfx_stream_queued() == 0);
}

static void run_level(double gain) {
  for (int i = 0; i < 2 * RAMP; i++) ramp[i] = 0.5f;
  rule("opens", nishgfx_stream_open(gain) == 1);
  rule("pushed", nishgfx_stream_push(ramp, 2 * RAMP, RAMP) == RAMP);
  Uint64 end = SDL_GetTicks() + 5000;
  while (nishgfx_stream_queued() > 0 && SDL_GetTicks() < end) SDL_Delay(1);
  rule("played", nishgfx_stream_queued() == 0);
  printf("peak %.3f\n", nishgfx_audio_peak());
}

int main(int argc, char **argv) {
  const char *mode = argc > 1 ? argv[1] : "";
  if (strcmp(mode, "ramp") == 0) run_ramp();
  else if (strcmp(mode, "refused") == 0) run_refused();
  else if (strcmp(mode, "resampled") == 0) run_resampled();
  else if (strcmp(mode, "level") == 0 && argc > 2) run_level(atof(argv[2]));
  else return 2;
  return failed;
}
