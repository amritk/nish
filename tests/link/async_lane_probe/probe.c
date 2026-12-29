/* The lanes of an `awaitAll` of `Result`s in the executor
   (runtime/runtime-async.c). A cancel of one lane ends the waits made in it
   and in a lane inside it, and no other; it leaves the task, its deadline, its
   other lanes and a task spawned meanwhile alone. The lane records lie in the
   caller's frame, so what matters most is the end: a caller that finishes
   while the queue entry its own lane cancel made is not consumed yet takes the
   entry with it, and nothing reads a record after that. */
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include <unistd.h>

#include "../../../runtime/nish.h"

int64_t nish_async_task_id(void);
int32_t nish_async_cancel(int64_t handle);
int32_t nish_async_cancelled(void);
int32_t nish_async_cancel_after(int64_t handle, int32_t ms);

static int live0, timers0;

static const char *flat(void) {
  return nish_async_stat(2) == live0 && nish_async_stat(3) == timers0 ? "yes" : "no";
}

/* `n` empty lane records in `task`'s frame, which starts 32 bytes into its node
   (runtime/nish.h). */
static nish_lane *lanes_of(void *task, int n) {
  nish_lane *lanes = (nish_lane *)((char *)task + 32);
  memset(lanes, 0, (size_t)n * sizeof *lanes);
  return lanes;
}

/* A sleep made in `lane`. */
static uint64_t sleep_in(nish_lane *lane) {
  nish_async_lane_enter(lane);
  uint64_t token = nish_async_sleep(60000);
  nish_async_lane_leave(lane);
  return token;
}

/* Whether code running in `lane` reads as cancelled. */
static int cancelled_in(nish_lane *lane) {
  nish_async_lane_enter(lane);
  int seen = nish_async_cancelled();
  nish_async_lane_leave(lane);
  return seen;
}

int main(void) {
  live0 = nish_async_stat(2);
  timers0 = nish_async_stat(3);

  /* 1. One lane's waits end, those of a lane inside it too; its sibling's
     and the task's own do not. */
  void *t = nish_async_spawn(0, 64);
  nish_lane *lanes = lanes_of(t, 3);
  void *prev = nish_async_enter(t);
  int64_t h = nish_async_task_id();
  uint64_t own = nish_async_sleep(60000);
  uint64_t first = sleep_in(&lanes[0]);
  nish_async_lane_enter(&lanes[0]);
  uint64_t inner = sleep_in(&lanes[2]);
  nish_async_lane_leave(&lanes[0]);
  uint64_t second = sleep_in(&lanes[1]);
  nish_async_lane_cancel(&lanes[0]);
  printf("lane %d, inside it %d, sibling %d, task %d\n", nish_async_poll_outcome(first), nish_async_poll_outcome(inner),
         nish_async_poll_outcome(second), nish_async_poll_outcome(own));
  nish_async_lane_enter(&lanes[0]);
  int nested = cancelled_in(&lanes[2]);
  nish_async_lane_leave(&lanes[0]);
  printf("cancelled(): lane %d, inside it %d, sibling %d, task %d\n", cancelled_in(&lanes[0]), nested,
         cancelled_in(&lanes[1]), nish_async_cancelled());
  uint64_t later = sleep_in(&lanes[0]);
  int ends[2];
  if (pipe(ends) != 0) return 1;
  nish_async_lane_enter(&lanes[0]);
  uint64_t reads = nish_async_wait_fd(ends[0], 0);
  nish_async_lane_leave(&lanes[0]);
  printf("a later sleep in the lane: %d, a wait for a descriptor %d\n", nish_async_poll_outcome(later),
         nish_async_poll_outcome(reads));

  /* 2. The task's own cancel still reaches the lane that was left. */
  printf("cancel the task: %d, sibling %d, task %d\n", nish_async_cancel(h), nish_async_poll_outcome(second),
         nish_async_poll_outcome(own));
  nish_async_leave(t, prev);
  nish_async_next();
  nish_async_done(t);
  printf("flat after a task cancel: %s\n", flat());

  /* 3. The caller finishes before the queue entry its own lane cancel made is
     consumed. Its frame, records and all, goes to the next task, which is the
     only thing left to run. */
  t = nish_async_spawn(0, 64);
  lanes = lanes_of(t, 2);
  prev = nish_async_enter(t);
  first = sleep_in(&lanes[0]);
  nish_async_lane_cancel(&lanes[0]);
  int answer = nish_async_poll_outcome(first);
  nish_async_leave(t, prev);
  nish_async_done(t);
  printf("finished while queued: answered %d, flat %s, nothing left to run: %s\n", answer, flat(),
         nish_async_next() ? "no" : "yes");
  void *next = nish_async_spawn(0, 64);
  memset((char *)next + 32, 0xff, 64);
  prev = nish_async_enter(next);
  int clean = nish_async_cancelled();
  uint64_t nap = nish_async_sleep(1);
  nish_async_leave(next, prev);
  void *ran = nish_async_next();
  printf("the next task: same node %s, cancelled %d, resumed %s, slept %d\n", next == t ? "yes" : "no", clean,
         ran == next ? "yes" : "no", nish_async_poll_outcome(nap));
  nish_async_done(next);

  /* 4. A deadline armed while a lane runs is the task's: cancelling the lane
     neither fires it nor takes it out. */
  t = nish_async_spawn(0, 64);
  lanes = lanes_of(t, 2);
  prev = nish_async_enter(t);
  nish_async_lane_enter(&lanes[0]);
  nish_async_cancel_after(nish_async_task_id(), 60000);
  nish_async_lane_leave(&lanes[0]);
  nish_async_lane_cancel(&lanes[0]);
  printf("a deadline armed in a lane: task cancelled %d, timers %d\n", nish_async_cancelled(),
         nish_async_stat(3) - timers0);
  nish_async_leave(t, prev);
  nish_async_done(t);

  /* 5. A task started while a lane runs is in no lane, a cancelled lane
     included, and hands the lane back whether it waits or finishes at once. */
  t = nish_async_spawn(0, 64);
  lanes = lanes_of(t, 2);
  prev = nish_async_enter(t);
  nish_async_lane_enter(&lanes[0]);
  void *back;
  void *child = nish_async_start(0, 16, &back);
  uint64_t held = nish_async_sleep(1);
  nish_async_settle(child, back, 0);
  first = nish_async_sleep(60000);
  void *quick = nish_async_start(0, 16, &back);
  nish_async_settle(quick, back, 1);
  second = nish_async_sleep(60000);
  nish_async_lane_cancel(&lanes[0]);
  quick = nish_async_start(0, 16, &back);
  int fresh = nish_async_cancelled();
  nish_async_settle(quick, back, 1);
  nish_async_lane_leave(&lanes[0]);
  printf("spawned in a lane: child %d, lane after it %d, after one that finished %d\n", nish_async_poll_outcome(held),
         nish_async_poll_outcome(first), nish_async_poll_outcome(second));
  printf("spawned in a cancelled lane: cancelled %d\n", fresh);
  nish_async_leave(t, prev);
  nish_async_done(t);
  ran = nish_async_next();
  printf("the child outlives the join: %s, slept %d\n", ran == child ? "yes" : "no", nish_async_poll_outcome(held));
  nish_async_done(child);
  printf("flat at the end: %s, nothing left to run: %s\n", flat(), nish_async_next() ? "no" : "yes");
  return 0;
}
