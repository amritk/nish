/*
 * Reads what a window shows, for tests/gfx/checks/image.js under Xvfb: it
 * finds the X11 window named argv[1], waits up to 10 seconds for its pixel at
 * (argv[2], argv[3]) to be anything but black, prints that pixel and the one
 * at (argv[4], argv[3]), one line each,
 *
 *   pixel X Y R G B
 *
 * then asks the window to close with WM_DELETE_WINDOW. It answers by its exit
 * status: 0 done, 2 bad arguments, 3 no display, 4 no window named argv[1]
 * within 10 seconds.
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

/* Whether w's pixel at (x, y) can be read and is not black. */
static int drawn_at(Display *d, Window w, int x, int y) {
  XImage *im = XGetImage(d, w, x, y, 1, 1, AllPlanes, ZPixmap);
  if (im == NULL) {
    return 0;
  }
  unsigned long p = XGetPixel(im, 0, 0);
  int drawn = (p & (im->red_mask | im->green_mask | im->blue_mask)) != 0;
  XDestroyImage(im);
  return drawn;
}

int main(int argc, char **argv) {
  if (argc != 5) {
    return 2;
  }
  int left = atoi(argv[2]);
  int y = atoi(argv[3]);
  int right = atoi(argv[4]);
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
  /* The window is found before it is mapped, and XGetImage of an unmapped
   * window is an X error, which ends this program. */
  XWindowAttributes a;
  for (int i = 0; i < 1000 && XGetWindowAttributes(d, w, &a) && a.map_state != IsViewable; i++) {
    nap(10);
  }
  for (int i = 0; i < 1000 && !drawn_at(d, w, left, y); i++) {
    nap(10);
  }
  print_pixel(d, w, left, y);
  print_pixel(d, w, right, y);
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
