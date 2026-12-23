/*
 * Plays tests/gfx/input-native.ts under Xvfb for tests/gfx/checks/input.js,
 * with the X server's own test input, which SDL reads as it reads a real
 * mouse and keyboard: argv[1] is the app. It clicks in the window, moves the
 * mouse twice, clicks and turns the wheel where that left it, presses W,
 * presses Escape, moves the mouse again, presses W again, clicks to lock the
 * pointer again and closes the window, and waits
 * after each for the line the app prints. Every line the app prints is passed
 * on to stdout.
 *
 * It answers by its exit status: 0 done, 2 bad arguments or no process, 3 no
 * display or no XTEST, 4 no window, 5 a line that did not come, 6 a pointer
 * still held after Escape, and the app's own status when the app ends first.
 * Every wait is at most 10 seconds.
 */
#define _POSIX_C_SOURCE 200809L
#include <X11/Xlib.h>
#include <X11/Xutil.h>
#include <X11/extensions/XTest.h>
#include <X11/keysym.h>
#include <poll.h>
#include <signal.h>
#include <stdio.h>
#include <string.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>

enum { WAIT_MS = 10000 };

static long long now_ms(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return (long long)t.tv_sec * 1000 + t.tv_nsec / 1000000;
}

static void nap(long ms) {
  struct timespec t = {ms / 1000, (ms % 1000) * 1000000L};
  nanosleep(&t, NULL);
}

/* The mapped window under `w` named `name`, depth first, or 0. */
static Window find(Display *d, Window w, const char *name) {
  char *got = NULL;
  if (XFetchName(d, w, &got) && got != NULL) {
    XWindowAttributes a;
    int same = strcmp(got, name) == 0;
    XFree(got);
    if (same && XGetWindowAttributes(d, w, &a) && a.map_state == IsViewable) {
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

/* Reads and passes on the app's lines until one starts with `want`: 1 for
 * one that came, 0 for none in time, -1 for the end of the app's output. */
static int await_line(int from, const char *want) {
  char line[256];
  size_t n = 0;
  long long until = now_ms() + WAIT_MS;
  while (now_ms() < until) {
    struct pollfd p = {from, POLLIN, 0};
    if (poll(&p, 1, 100) <= 0) {
      continue;
    }
    char c = 0;
    if (read(from, &c, 1) != 1) {
      return -1;
    }
    if (c != '\n') {
      if (n < sizeof line - 1) {
        line[n++] = c;
      }
      continue;
    }
    line[n] = '\0';
    n = 0;
    puts(line);
    if (strncmp(line, want, strlen(want)) == 0) {
      return 1;
    }
  }
  return 0;
}

static void press(Display *d, KeySym key) {
  KeyCode code = XKeysymToKeycode(d, key);
  XTestFakeKeyEvent(d, code, True, CurrentTime);
  XTestFakeKeyEvent(d, code, False, CurrentTime);
  XFlush(d);
}

static void move(Display *d, int dx, int dy) {
  XTestFakeRelativeMotionEvent(d, dx, dy, CurrentTime);
  XFlush(d);
}

/* Presses and releases a button where the pointer is: 4 is the wheel's notch up. */
static void tap(Display *d, unsigned button) {
  XTestFakeButtonEvent(d, button, True, CurrentTime);
  XTestFakeButtonEvent(d, button, False, CurrentTime);
  XFlush(d);
}

/* Moves the pointer to the root's x and y, and clicks there. */
static void click(Display *d, int x, int y) {
  XTestFakeMotionEvent(d, -1, x, y, CurrentTime);
  XFlush(d);
  nap(500);
  tap(d, 1);
}

/* Asks the window to close, as a window manager's close button does. */
static void close_window(Display *d, Window w) {
  XEvent e = {0};
  e.xclient.type = ClientMessage;
  e.xclient.window = w;
  e.xclient.message_type = XInternAtom(d, "WM_PROTOCOLS", False);
  e.xclient.format = 32;
  e.xclient.data.l[0] = (long)XInternAtom(d, "WM_DELETE_WINDOW", False);
  e.xclient.data.l[1] = CurrentTime;
  XSendEvent(d, w, False, NoEventMask, &e);
  XFlush(d);
}

/* Plays the inputs in order: 0, 4, 5, 6, or -1 when the app ended. */
static int play(Display *d, int from) {
  int got = await_line(from, "open");
  if (got != 1) {
    return got < 0 ? -1 : 5;
  }
  Window w = 0;
  for (long long until = now_ms() + WAIT_MS; w == 0 && now_ms() < until;) {
    w = find(d, DefaultRootWindow(d), "nish-gfx-input");
    struct pollfd p = {from, 0, 0};
    if (poll(&p, 1, 10) > 0 && (p.revents & POLLHUP) != 0) {
      return -1;
    }
  }
  if (w == 0) {
    return 4;
  }
  /* No window manager runs, so the window is given the keyboard by hand, and
   * the click waits for the window's first frames to have read the focus. */
  XSetInputFocus(d, w, RevertToParent, CurrentTime);
  Window child = 0;
  int x = 0;
  int y = 0;
  XTranslateCoordinates(d, w, DefaultRootWindow(d), 60, 60, &x, &y, &child);
  click(d, x, y);
  got = await_line(from, "locked 1");
  if (got == 1) {
    move(d, 10, 5);
    got = await_line(from, "look");
  }
  if (got == 1) {
    /* Past the screen's edge, where a pointer that is not locked stops. */
    move(d, -400, -3);
    got = await_line(from, "look");
  }
  if (got == 1) {
    /* SDL's own position moved with both motions, and the game's did not. */
    tap(d, 1);
    got = await_line(from, "press");
  }
  if (got == 1) {
    tap(d, 4);
    got = await_line(from, "wheel");
  }
  if (got == 1) {
    press(d, XK_w);
    got = await_line(from, "w");
  }
  if (got == 1) {
    press(d, XK_Escape);
    got = await_line(from, "locked 0");
  }
  if (got == 1) {
    /* Free again: this motion gives no look before the W that follows it, and
     * takes the pointer to the screen's corner, where a held one is not left. */
    move(d, -400, -400);
    nap(200);
    Window any = 0;
    int at_x = 0;
    int at_y = 0;
    int in_x = 0;
    int in_y = 0;
    unsigned held = 0;
    XQueryPointer(d, DefaultRootWindow(d), &any, &any, &at_x, &at_y, &in_x, &in_y, &held);
    if (at_x != 0 || at_y != 0) {
      return 6;
    }
    press(d, XK_w);
    got = await_line(from, "w");
  }
  if (got == 1) {
    /* Held at the close, so the app shows what a closed window leaves. */
    click(d, x, y);
    got = await_line(from, "locked 1");
  }
  if (got == 1) {
    close_window(d, w);
    got = await_line(from, "closed");
  }
  return got == 1 ? 0 : got < 0 ? -1 : 5;
}

int main(int argc, char **argv) {
  if (argc != 2) {
    return 2;
  }
  Display *d = XOpenDisplay(NULL);
  int ignored = 0;
  if (d == NULL || !XTestQueryExtension(d, &ignored, &ignored, &ignored, &ignored)) {
    return 3;
  }
  int out[2];
  if (pipe(out) != 0) {
    return 2;
  }
  pid_t app = fork();
  if (app < 0) {
    return 2;
  }
  if (app == 0) {
    dup2(out[1], STDOUT_FILENO);
    close(out[0]);
    close(out[1]);
    execl(argv[1], argv[1], (char *)NULL);
    _exit(127);
  }
  close(out[1]);
  int status = play(d, out[0]);
  int ended = 0;
  if (status != -1) {
    kill(app, SIGKILL);
  }
  waitpid(app, &ended, 0);
  close(out[0]);
  XCloseDisplay(d);
  if (status != -1) {
    return status;
  }
  return WIFEXITED(ended) && WEXITSTATUS(ended) != 0 ? WEXITSTATUS(ended) : 5;
}
