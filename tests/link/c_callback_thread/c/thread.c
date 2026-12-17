/* Calls the callback from a new thread, joined before the call returns. */
#include <pthread.h>
#include <stdint.h>

static void (*registered)(int32_t);

static void *other(void *arg) {
  (void)arg;
  registered(7);
  return 0;
}

void cb_on_thread(void (*f)(int32_t)) {
  registered = f;
  pthread_t t;
  pthread_create(&t, 0, other, 0);
  pthread_join(t, 0);
}
