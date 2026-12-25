/* Calls the program's `decodeRound` on four threads at once. */
#include <pthread.h>
#include <stdint.h>

#define THREADS 4

extern int32_t decodeRound(int32_t rounds);

static pthread_barrier_t start;

static void *run(void *arg) {
  int32_t *answer = arg;
  pthread_barrier_wait(&start);
  *answer = decodeRound(*answer);
  return 0;
}

int32_t decode_on_threads(int32_t rounds) {
  pthread_t threads[THREADS];
  int32_t answers[THREADS];
  int32_t right = 0;
  pthread_barrier_init(&start, 0, THREADS);
  for (int i = 0; i < THREADS; i++) {
    answers[i] = rounds;
    if (pthread_create(&threads[i], 0, run, &answers[i]) != 0) {
      return -1;
    }
  }
  for (int i = 0; i < THREADS; i++) {
    pthread_join(threads[i], 0);
    right += answers[i];
  }
  pthread_barrier_destroy(&start);
  return right;
}
