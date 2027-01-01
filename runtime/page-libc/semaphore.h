/* Semaphores for C in a page (WP115), where there is one thread. The functions
   are in runtime/page-libc.c. */
#ifndef NISH_PAGE_SEMAPHORE_H
#define NISH_PAGE_SEMAPHORE_H

#include <time.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef struct {
    volatile int __val[4];
} sem_t;

int sem_init(sem_t *, int, unsigned);
int sem_destroy(sem_t *);
int sem_getvalue(sem_t *__restrict, int *__restrict);
int sem_post(sem_t *);
int sem_wait(sem_t *);
int sem_trywait(sem_t *);
int sem_timedwait(sem_t *__restrict, const struct timespec *__restrict);

#ifdef __cplusplus
}
#endif

#endif
