/* pthread.h and semaphore.h for the one thread a page's C has. */
#include <errno.h>
#include <pthread.h>
#include <semaphore.h>
#include <stdlib.h>

#define EXPECT(what) \
    if (!(what)) return __LINE__

static int ran;
static void once(void) { ran++; }
static void *body(void *arg) { return arg; }

int thread_check(void) {
    pthread_t other;
    EXPECT(pthread_create(&other, NULL, body, NULL) == EAGAIN);
    EXPECT(pthread_equal(pthread_self(), pthread_self()));

    pthread_once_t only = PTHREAD_ONCE_INIT;
    EXPECT(pthread_once(&only, once) == 0 && pthread_once(&only, once) == 0 && ran == 1);

    pthread_mutex_t plain = PTHREAD_MUTEX_INITIALIZER;
    EXPECT(pthread_mutex_lock(&plain) == 0);
    EXPECT(pthread_mutex_trylock(&plain) == EBUSY);
    EXPECT(pthread_mutex_destroy(&plain) == EBUSY);
    EXPECT(pthread_mutex_unlock(&plain) == 0 && pthread_mutex_unlock(&plain) == EPERM);

    pthread_mutexattr_t attr;
    pthread_mutex_t mutex;
    EXPECT(pthread_mutexattr_init(&attr) == 0);
    EXPECT(pthread_mutexattr_settype(&attr, PTHREAD_MUTEX_RECURSIVE) == 0);
    EXPECT(pthread_mutex_init(&mutex, &attr) == 0);
    EXPECT(pthread_mutex_lock(&mutex) == 0 && pthread_mutex_lock(&mutex) == 0);
    EXPECT(pthread_mutex_unlock(&mutex) == 0 && pthread_mutex_unlock(&mutex) == 0);
    EXPECT(pthread_mutex_destroy(&mutex) == 0);
    EXPECT(pthread_mutexattr_settype(&attr, PTHREAD_MUTEX_ERRORCHECK) == 0);
    EXPECT(pthread_mutex_init(&mutex, &attr) == 0);
    EXPECT(pthread_mutex_lock(&mutex) == 0 && pthread_mutex_lock(&mutex) == EDEADLK);
    struct timespec until = {0, 0};
    EXPECT(pthread_mutex_timedlock(&mutex, &until) == EDEADLK);
    EXPECT(pthread_mutex_timedlock(&plain, &until) == 0);
    EXPECT(pthread_mutex_timedlock(&plain, &until) == ETIMEDOUT);

    pthread_condattr_t timed;
    pthread_cond_t cond;
    EXPECT(pthread_condattr_init(&timed) == 0);
    EXPECT(pthread_condattr_setclock(&timed, CLOCK_MONOTONIC) == 0);
    EXPECT(pthread_cond_init(&cond, &timed) == 0);
    EXPECT(pthread_cond_signal(&cond) == 0 && pthread_cond_broadcast(&cond) == 0);
    EXPECT(pthread_cond_timedwait(&cond, &mutex, &until) == ETIMEDOUT);

    pthread_rwlock_t lock = PTHREAD_RWLOCK_INITIALIZER;
    EXPECT(pthread_rwlock_rdlock(&lock) == 0 && pthread_rwlock_rdlock(&lock) == 0);
    EXPECT(pthread_rwlock_trywrlock(&lock) == EBUSY);
    EXPECT(pthread_rwlock_unlock(&lock) == 0 && pthread_rwlock_unlock(&lock) == 0);
    EXPECT(pthread_rwlock_wrlock(&lock) == 0 && pthread_rwlock_rdlock(&lock) == EDEADLK);
    EXPECT(pthread_rwlock_unlock(&lock) == 0 && pthread_rwlock_unlock(&lock) == EPERM);

    pthread_key_t key;
    EXPECT(pthread_key_create(&key, NULL) == 0 && pthread_getspecific(key) == NULL);
    EXPECT(pthread_setspecific(key, &key) == 0 && pthread_getspecific(key) == &key);
    EXPECT(pthread_key_delete(key) == 0 && pthread_setspecific(key, &key) == EINVAL);

    int cleaned = 0;
    pthread_cleanup_push((void (*)(void *))sem_destroy, NULL);
    cleaned = 1;
    pthread_cleanup_pop(0);
    EXPECT(cleaned == 1);

    sem_t sem;
    int count = 0;
    EXPECT(sem_init(&sem, 0, 1) == 0 && sem_post(&sem) == 0);
    EXPECT(sem_getvalue(&sem, &count) == 0 && count == 2);
    EXPECT(sem_wait(&sem) == 0 && sem_trywait(&sem) == 0);
    EXPECT(sem_trywait(&sem) == -1 && errno == EAGAIN);
    EXPECT(sem_timedwait(&sem, &until) == -1 && errno == ETIMEDOUT);
    return 0;
}

static int deep(volatile char *above) {
    volatile char here[1024];
    here[0] = above ? above[0] : 1;
    return deep(here) + here[0];
}

/* Each of these ends the page rather than carry on: a wait nothing can end, a
   block freed twice, an exit, a stack that is spent. */
int trap(int which) {
    pthread_mutex_t mutex = PTHREAD_MUTEX_INITIALIZER;
    pthread_cond_t cond = PTHREAD_COND_INITIALIZER;
    sem_t sem;
    void *volatile block = malloc(10);
    pthread_mutex_lock(&mutex);
    sem_init(&sem, 0, 0);
    switch (which) {
        case 0: return pthread_mutex_lock(&mutex);
        case 1: return pthread_cond_wait(&cond, &mutex);
        case 2: return sem_wait(&sem);
        case 3: free(block); free(block); return 0;
        case 4: exit(0);
        case 5: {
            /* The first `free` joins `second` to the free block before it; the
               used one after keeps the heap's end out of it. */
            void *volatile first = malloc(10);
            void *volatile second = malloc(10);
            void *volatile third = malloc(10);
            if (!third) return -1;
            free(first);
            free(second);
            free(second);
            return 0;
        }
        case 6: return deep(NULL);
        default: free(block); return which;
    }
}
