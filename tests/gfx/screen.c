/* The screen half of runtime/gfx/nish-gfx.c on SDL's offscreen video driver:
 * the safe area in device pixels, the event a changed one is, and the screen
 * saver. The insets are SDL's own, set as its phone backends set them, and
 * the pixel density is this file's, as an offscreen window has only 1.
 * tests/gfx/checks/screen.js builds it, over edited copies of nish-gfx.c
 * too, and reads the lines it prints: one for each check, "ok" or "not ok". */
#include <SDL3/SDL.h>
#include <math.h>
#include <stdio.h>

static float density = 1.0f;
static float stand_in_density(SDL_Window *window) {
  (void)window;
  return density;
}
#define SDL_GetWindowPixelDensity stand_in_density
#include "nish-gfx.c"
#undef SDL_GetWindowPixelDensity

/* SDL's own, called by its iOS and Android backends and in no public header. */
extern void SDL_SetWindowSafeAreaInsets(SDL_Window *window, int left, int right, int top, int bottom);

static void check(const char *rule, bool ok) { printf("%s %s\n", ok ? "ok" : "not ok", rule); }

static int32_t edges[4];

/* Whether the window's edges read as these four: left, top, right, bottom. */
static bool reads(NishGfxWindow *w, int32_t left, int32_t top, int32_t right, int32_t bottom) {
  for (int i = 0; i < 4; i++) edges[i] = 7;
  int32_t answer = nishgfx_window_safe_area(w, edges, 4);
  bool ok = answer == 0 && edges[0] == left && edges[1] == top && edges[2] == right && edges[3] == bottom;
  if (!ok) fprintf(stderr, "answer %d edges %d %d %d %d\n", answer, edges[0], edges[1], edges[2], edges[3]);
  return ok;
}

int main(void) {
  /* A mutant that crashes keeps the lines it had printed. */
  setvbuf(stdout, NULL, _IONBF, 0);
  SDL_SetHint(SDL_HINT_VIDEO_DRIVER, "offscreen");
  /* SDL stops the screen saver for a window unless it is told not to. */
  SDL_SetHint(SDL_HINT_VIDEO_ALLOW_SCREENSAVER, "1");
  NishGfxWindow *w = nishgfx_window_create("screen", 200, 100);
  if (w == NULL) {
    fprintf(stderr, "no offscreen window: %s\n", SDL_GetError());
    return 1;
  }

  /* This driver has no screen saver to stop, so the answer is -1; SDL still
   * records that it was asked. A call with no window asks for nothing. */
  int32_t none = nishgfx_window_keep_awake(NULL);
  bool before = SDL_ScreenSaverEnabled();
  int32_t kept = nishgfx_window_keep_awake(w);
  check("saver", before && kept == -1 && !SDL_ScreenSaverEnabled());
  check("null", none == -1 && nishgfx_window_safe_area(NULL, edges, 4) == -1 &&
                    nishgfx_window_safe_area(w, NULL, 4) == -1);
  edges[3] = 7;
  check("short", nishgfx_window_safe_area(w, edges, 3) == -1 && edges[3] == 7);
  check("none", reads(w, 0, 0, 0, 0));

  NishGfxEvent e;
  nishgfx_events_poll(w);
  while (nishgfx_event_next(w, &e) != NISHGFX_EVENT_NONE) {
  }
  SDL_SetWindowSafeAreaInsets(w->window, 47, 11, 5, 21);
  nishgfx_events_poll(w);
  check("event", nishgfx_event_next(w, &e) == NISHGFX_EVENT_SAFE_AREA_CHANGED);
  bool resized = false, told = false;
  for (int width = 300; width >= 200; width -= 100) {
    SDL_SetWindowSize(w->window, width, 100);
    nishgfx_events_poll(w);
    for (int32_t kind; (kind = nishgfx_event_next(w, &e)) != NISHGFX_EVENT_NONE;) {
      if (kind == NISHGFX_EVENT_RESIZED) resized = true;
      if (kind == NISHGFX_EVENT_SAFE_AREA_CHANGED || kind == NISHGFX_EVENT_DISPLAY_CHANGED) told = true;
    }
  }
  check("resized", resized && !told);
  check("points", reads(w, 47, 5, 11, 21));
  density = 2.0f;
  check("double", reads(w, 94, 10, 22, 42));
  density = 1.5f;
  check("rounded", reads(w, 71, 8, 17, 32));
  density = NAN;
  check("nan", reads(w, 47, 5, 11, 21));
  density = 1e9f;
  check("huge", reads(w, 47, 5, 11, 21));
  density = 1.0f;
  SDL_SetWindowSafeAreaInsets(w->window, 5000, -6000, -9, 3);
  check("past", reads(w, 200, 0, 0, 3));

  nishgfx_window_release(w);
  return 0;
}
