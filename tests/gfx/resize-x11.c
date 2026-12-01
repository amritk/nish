/*
 * The window manager tests/gfx/checks/perf.js stands in for under Xvfb, where
 * no real one runs: it finds the X11 window named argv[1], resizes it to
 * argv[2] x argv[3], then asks it to close with WM_DELETE_WINDOW, as a user
 * dragging the window's edge and then closing it would. The check reads what
 * the app reports, not this helper's output; the helper only answers by its
 * exit status: 0 done, 2 bad arguments, 3 no display, 4 no window named
 * argv[1] within 10 seconds.
 */
#include <X11/Xlib.h>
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
  nap(500);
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
