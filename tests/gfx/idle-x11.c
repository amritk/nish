/*
 * Drives bench/gfx-idle under Xvfb for tests/gfx/checks/bench.js and
 * bench/gfx-idle/run.mjs, as a user would and with only Xlib: argv[1] is the
 * window's name, argv[2] the app's pid, argv[3] the idle seconds. It waits
 * for the button's grey frame, reads the app's CPU time from /proc/<pid>/stat
 * before and after the idle seconds, then presses space and times, by
 * reading the window's middle pixel, the press to the red frame (an input to
 * its presented frame) and the red frame to the green one (the app's
 * requestRedraw() to its presented frame). Then it closes the window with
 * WM_DELETE_WINDOW. It prints one line,
 *
 *   idle cpu-ms C seconds S input-ms I redraw-ms R
 *
 * and answers by its exit status: 0 done, 2 bad arguments, 3 no display,
 * 4 no window named argv[1] within 10 seconds, 5 no grey frame, 6 no red
 * frame, 7 no green frame (each within 10 seconds), 8 /proc/<pid>/stat not
 * read. Every wait is bounded, so a hung app fails the check instead of the
 * job.
 */
#define _POSIX_C_SOURCE 200809L
#include <X11/Xlib.h>
#include <X11/Xutil.h>
#include <X11/keysym.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>

enum { GREY = 1, RED = 2, GREEN = 3 };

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

static void nap(long us) {
  struct timespec t = {us / 1000000L, (us % 1000000L) * 1000L};
  nanosleep(&t, NULL);
}

static double now_ms(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return (double)t.tv_sec * 1000.0 + (double)t.tv_nsec / 1000000.0;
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

/* The colour of the window's middle pixel: GREY, RED, GREEN or 0. */
static int colour(Display *d, Window w, int x, int y) {
  XImage *im = XGetImage(d, w, x, y, 1, 1, AllPlanes, ZPixmap);
  if (im == NULL) {
    return 0;
  }
  unsigned long p = XGetPixel(im, 0, 0);
  int r = channel(p, im->red_mask);
  int g = channel(p, im->green_mask);
  int b = channel(p, im->blue_mask);
  XDestroyImage(im);
  if (r > 150 && g < 80 && b < 80) {
    return RED;
  }
  if (g > 150 && r < 80 && b < 80) {
    return GREEN;
  }
  if (r > 60 && abs(r - g) < 20 && abs(g - b) < 20) {
    return GREY;
  }
  return 0;
}

/* Polls the middle pixel every 100 microseconds until it is `want`, for at most 10 seconds. */
static int await_colour(Display *d, Window w, int x, int y, int want) {
  double until = now_ms() + 10000.0;
  while (now_ms() < until) {
    if (colour(d, w, x, y) == want) {
      return 1;
    }
    nap(100);
  }
  return 0;
}

/* The process's user and system time in clock ticks, or -1. */
static long long cpu_ticks(const char *pid) {
  char path[64];
  snprintf(path, sizeof path, "/proc/%s/stat", pid);
  FILE *f = fopen(path, "r");
  if (f == NULL) {
    return -1;
  }
  char line[1024];
  size_t n = fread(line, 1, sizeof line - 1, f);
  fclose(f);
  line[n] = '\0';
  /* Fields after the name, which may hold spaces, start past its last ')'. */
  char *at = strrchr(line, ')');
  if (at == NULL) {
    return -1;
  }
  unsigned long long utime = 0;
  unsigned long long stime = 0;
  /* State, then fields 4 to 13, then utime (14) and stime (15). */
  if (sscanf(at + 1, " %*c %*d %*d %*d %*d %*d %*u %*u %*u %*u %*u %llu %llu", &utime, &stime) != 2) {
    return -1;
  }
  return (long long)(utime + stime);
}

int main(int argc, char **argv) {
  if (argc != 4 || atoi(argv[2]) <= 0 || atoi(argv[3]) <= 0) {
    return 2;
  }
  int seconds = atoi(argv[3]);
  Display *d = XOpenDisplay(NULL);
  if (d == NULL) {
    return 3;
  }
  Window w = 0;
  for (int i = 0; i < 1000 && w == 0; i++) {
    w = find(d, DefaultRootWindow(d), argv[1]);
    if (w == 0) {
      nap(10000);
    }
  }
  if (w == 0) {
    XCloseDisplay(d);
    return 4;
  }
  int status = 0;
  XWindowAttributes a;
  XGetWindowAttributes(d, w, &a);
  int x = a.width / 2;
  int y = a.height / 2;
  double input = 0.0;
  double redraw = 0.0;
  long long before = -1;
  long long after = -1;
  if (!await_colour(d, w, x, y, GREY)) {
    status = 5;
  }
  if (status == 0) {
    /* Let the frames a new window draws settle before the idle seconds. */
    nap(500000);
    before = cpu_ticks(argv[2]);
    nap((long)seconds * 1000000L);
    after = cpu_ticks(argv[2]);
    if (before < 0 || after < before) {
      status = 8;
    }
  }
  if (status == 0) {
    /* A space press: SDL reads the pointer through XInput2, which a sent
       event does not reach, and the keyboard through core events, which it does. */
    XEvent e;
    memset(&e, 0, sizeof e);
    e.xkey.type = KeyPress;
    e.xkey.display = d;
    e.xkey.window = w;
    e.xkey.root = DefaultRootWindow(d);
    e.xkey.x = x;
    e.xkey.y = y;
    e.xkey.keycode = XKeysymToKeycode(d, XK_space);
    e.xkey.same_screen = True;
    double pressed = now_ms();
    XSendEvent(d, w, True, KeyPressMask, &e);
    e.xkey.type = KeyRelease;
    XSendEvent(d, w, True, KeyReleaseMask, &e);
    XFlush(d);
    if (!await_colour(d, w, x, y, RED)) {
      status = 6;
    }
    double red = now_ms();
    if (status == 0 && !await_colour(d, w, x, y, GREEN)) {
      status = 7;
    }
    double green = now_ms();
    input = red - pressed;
    redraw = green - red;
  }
  XEvent q;
  memset(&q, 0, sizeof q);
  q.xclient.type = ClientMessage;
  q.xclient.window = w;
  q.xclient.message_type = XInternAtom(d, "WM_PROTOCOLS", False);
  q.xclient.format = 32;
  q.xclient.data.l[0] = (long)XInternAtom(d, "WM_DELETE_WINDOW", False);
  q.xclient.data.l[1] = CurrentTime;
  XSendEvent(d, w, False, NoEventMask, &q);
  XSync(d, False);
  XCloseDisplay(d);
  long tick = sysconf(_SC_CLK_TCK);
  double cpu = before >= 0 && after >= before && tick > 0 ? (double)(after - before) * 1000.0 / (double)tick : -1.0;
  printf("idle cpu-ms %.1f seconds %d input-ms %.3f redraw-ms %.3f\n", cpu, seconds, input, redraw);
  return status;
}
