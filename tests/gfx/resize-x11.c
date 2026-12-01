/*
 * The window manager tests/gfx/checks/perf.js stands in for under Xvfb, where
 * no real one runs: it finds the X11 window named argv[1], resizes it to
 * argv[2] x argv[3], then asks it to close with WM_DELETE_WINDOW, as a user
 * dragging the window's edge and then closing it would. Once a frame at
 * the new size shows (column 23 reads the tile, waited for up to 10 seconds),
 * before the close, it prints the colour of three of the window's pixels,
 * one line each,
 *
 *   pixel X Y R G B
 *
 * at (23, 4) and (24, 4), either side of the right edge of the app's tile at
 * the new size, and (48, 60), inside its grey rectangle. It answers by its
 * exit status: 0 done, 2 bad arguments, 3 no display, 4 no window named
 * argv[1] within 10 seconds.
 */
#include <X11/Xlib.h>
#include <X11/Xutil.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

/* The window under `w` named `name`, depth first, or 0. */
static Window find(Display *d, Window w, const char *name) {
  char *got = NULL;
  if (XFetchName(d, w, &got) && got != NULL) {
    int same = strcmp(got, name) == 0;
    XFree(got);
    if (same) {
      return w;
    }
  }
  Window root = 0;
  Window parent = 0;
  Window *kids = NULL;
  unsigned n = 0;
  Window found = 0;
  if (XQueryTree(d, w, &root, &parent, &kids, &n)) {
    for (unsigned i = 0; i < n && found == 0; i++) {
      found = find(d, kids[i], name);
    }
    if (kids != NULL) {
      XFree(kids);
    }
  }
  return found;
}

static void nap(long ms) {
  struct timespec t = {ms / 1000, (ms % 1000) * 1000000L};
  nanosleep(&t, NULL);
}

/* One 8-bit channel of `pixel` under `mask`. */
static int channel(unsigned long pixel, unsigned long mask) {
  if (mask == 0) {
    return 0;
  }
  int shift = 0;
  while (((mask >> shift) & 1UL) == 0) {
    shift++;
  }
  unsigned long top = mask >> shift;
  return (int)(((pixel & mask) >> shift) * 255UL / top);
}

/* Prints the window's pixel at (x, y), or -1 for each channel when X refuses the read. */
static void print_pixel(Display *d, Window w, int x, int y) {
  XImage *im = XGetImage(d, w, x, y, 1, 1, AllPlanes, ZPixmap);
  if (im == NULL) {
    printf("pixel %d %d -1 -1 -1\n", x, y);
    return;
  }
  unsigned long p = XGetPixel(im, 0, 0);
  printf("pixel %d %d %d %d %d\n", x, y, channel(p, im->red_mask), channel(p, im->green_mask),
         channel(p, im->blue_mask));
  XDestroyImage(im);
  fflush(stdout);
}

/* The red channel of one pixel of w, or -1 when it cannot be read. */
static int red_at(Display *d, Window w, int x, int y) {
  XImage *im = XGetImage(d, w, x, y, 1, 1, AllPlanes, ZPixmap);
  if (im == NULL) {
    return -1;
  }
  int r = channel(XGetPixel(im, 0, 0), im->red_mask);
  XDestroyImage(im);
  return r;
}

int main(int argc, char **argv) {
  if (argc != 4 || atoi(argv[2]) <= 0 || atoi(argv[3]) <= 0) {
    return 2;
  }
  Display *d = XOpenDisplay(NULL);
  if (d == NULL) {
    return 3;
  }
  Window w = 0;
  for (int i = 0; i < 1000 && w == 0; i++) {
    w = find(d, DefaultRootWindow(d), argv[1]);
    if (w == 0) {
      nap(10);
    }
  }
  if (w == 0) {
    XCloseDisplay(d);
    return 4;
  }
  nap(200);
  XResizeWindow(d, w, (unsigned)atoi(argv[2]), (unsigned)atoi(argv[3]));
  XSync(d, False);
  /* Wait for a frame at the new size rather than a fixed time, under the
   * same 10 s bound as the search: before the resize column 23 lies past the
   * 16-pixel tile and reads black, and any frame at 96 wide shows the tile
   * there. */
  for (int i = 0; i < 1000 && red_at(d, w, 23, 4) < 200; i++) {
    nap(10);
  }
  static const int at[3][2] = {{23, 4}, {24, 4}, {48, 60}};
  for (int i = 0; i < 3; i++) {
    print_pixel(d, w, at[i][0], at[i][1]);
  }
  XEvent e;
  memset(&e, 0, sizeof e);
  e.xclient.type = ClientMessage;
  e.xclient.window = w;
  e.xclient.message_type = XInternAtom(d, "WM_PROTOCOLS", False);
  e.xclient.format = 32;
  e.xclient.data.l[0] = (long)XInternAtom(d, "WM_DELETE_WINDOW", False);
  e.xclient.data.l[1] = CurrentTime;
  XSendEvent(d, w, False, NoEventMask, &e);
  XSync(d, False);
  XCloseDisplay(d);
  return 0;
}
