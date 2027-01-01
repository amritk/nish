/* The C library a page's C sources stand on (WP115): the heap, the calls a
   page answers in place of a WASI host, and pthreads for one thread. Everything
   else comes from wasi-libc. scripts/build.sh compiles this file into a page
   that links C, and into nothing else; natively it is empty.

   A page imports nothing for its C. A WASI call this file does not define is
   refused by name when the page links (runtime/page-libc/check.mjs). */
#if defined(__wasm32__)
/* A library's constructors run when the page's loader calls `_initialize`, once
   however often it is called. One that throws, as the hash key's does where the
   page has no random source, leaves them to run at the next call. scripts/build.sh exports it from a page whose C
   has constructors, and the linker drops it from any other. That this names
   `__wasm_call_ctors` matters by itself: where nothing does, the linker runs the
   constructors before every call to every export. */
extern void __wasm_call_ctors(void);

void _initialize(void) {
    static int ran;
    if (ran) return;
    __wasm_call_ctors();
    ran = 1;
}

#include <errno.h>
#include <limits.h>
#include <pthread.h>
#include <semaphore.h>
#include <stddef.h>
#include <stdint.h>
#include <string.h>

/* ---- The heap ------------------------------------------------------------

   One static block of `--c-heap` MiB. The arena owns the memory above
   `__heap_base` and grows it, so C cannot have `sbrk`; a block below it can
   never meet the arena.

   A block is an 8-byte header and its payload, a multiple of 16 bytes in all,
   and every payload is 16-aligned. The header holds the size of the block
   before it, so a freed block joins both neighbours without a walk. Free
   blocks hang off 112 lists, four a power of two, with a bit for each list
   that is not empty. */

#ifndef NISH_C_HEAP_BYTES
#define NISH_C_HEAP_BYTES (16u << 20)
#endif

struct block {
    uint32_t before; /* bytes in the block before this one, 0 in the first */
    uint32_t size;   /* bytes in this block; the low bit is set while it is used */
    struct block *next;
    struct block *prev;
};

#define HEADER 8u
#define USED 1u
#define LISTS 112u

static struct block *lists[LISTS];
static uint32_t filled[(LISTS + 31) / 32];

/* What makes `.bss` an earlier segment than the heap: `malloc` reads it before
   it names the heap, and the linker keeps it (`used`, and not `static`, which
   wasm-ld would drop) in a page whose C never allocates. Without it, under LTO,
   the program's own `.bss` would start after the heap. */
__attribute__((used)) int nish_c_heap_ready;

/* Named `__data_end`, which the linker otherwise puts after the heap: a page
   with two memories sizes the second by it, and this heap stays in the first.
   Its own segment is the last one, so what comes before it is Nish's storage. */
__attribute__((section(".bss_nish_heap"), aligned(16))) unsigned char nish_c_heap[NISH_C_HEAP_BYTES] __asm__("__data_end");

static struct block *block_at(void *base, uint32_t offset) {
    return (struct block *)((unsigned char *)base + offset);
}

static uint32_t size_of(const struct block *b) { return b->size & ~USED; }

static struct block *after(struct block *b) { return block_at(b, size_of(b)); }

/* The list a block of `size` bytes belongs in. */
static uint32_t list_of(uint32_t size) {
    uint32_t top = 31u - (uint32_t)__builtin_clz(size);
    return (top - 4u) * 4u + ((size >> (top - 2u)) & 3u);
}

static void list_add(struct block *b) {
    uint32_t i = list_of(b->size);
    b->prev = NULL;
    b->next = lists[i];
    if (b->next) b->next->prev = b;
    lists[i] = b;
    filled[i / 32] |= 1u << (i % 32);
}

static void list_remove(struct block *b) {
    uint32_t i = list_of(b->size);
    if (b->next) b->next->prev = b->prev;
    if (b->prev) b->prev->next = b->next;
    else lists[i] = b->next;
    if (!lists[i]) filled[i / 32] &= ~(1u << (i % 32));
}

/* A free block of at least `size` bytes, or null. Any block in a list past the
   one `size` belongs in is large enough; only its own list needs a walk. */
static struct block *list_find(uint32_t size) {
    uint32_t own = list_of(size);
    uint32_t i = own + 1;
    uint32_t word = i / 32;
    uint32_t bits = filled[word] & (~0u << (i % 32));
    while (!bits && ++word < sizeof filled / sizeof *filled) bits = filled[word];
    if (bits) return lists[word * 32 + (uint32_t)__builtin_ctz(bits)];
    for (struct block *b = lists[own]; b; b = b->next)
        if (b->size >= size) return b;
    return NULL;
}

/* Gives back the used block `b`, joined with the free blocks beside it. */
static void block_free(struct block *b) {
    uint32_t size = size_of(b);
    struct block *next = block_at(b, size);
    b->size = size; /* said here too, for a second free once `before` has taken it in */
    if (!(next->size & USED)) {
        list_remove(next);
        size += next->size;
    }
    if (b->before) {
        struct block *before = block_at(b, 0u - b->before);
        if (!(before->size & USED)) {
            list_remove(before);
            size += before->size;
            b = before;
        }
    }
    b->size = size;
    after(b)->before = size;
    list_add(b);
}

/* Cuts the used block `b` down to `size` bytes and gives back the rest. */
static void block_trim(struct block *b, uint32_t size) {
    uint32_t rest = size_of(b) - size;
    if (!rest) return;
    struct block *tail = block_at(b, size);
    b->size = size | USED;
    tail->before = size;
    tail->size = rest | USED;
    after(tail)->before = rest;
    block_free(tail);
}

/* The bytes a block needs for `bytes` of payload, or 0 when no heap holds it. */
static uint32_t block_size(size_t bytes) {
    if (bytes > NISH_C_HEAP_BYTES - 2 * HEADER) return 0;
    return ((uint32_t)bytes + HEADER + 15u) & ~15u;
}

static struct block *block_of(void *payload) {
    struct block *b = block_at(payload, 0u - HEADER);
    if (!(b->size & USED)) __builtin_trap(); /* freed twice, or not from here */
    return b;
}

static void heap_start(void) {
    /* 8 bytes in, so that payloads are 16-aligned; a header that is always
       used ends the last block. */
    struct block *first = block_at(nish_c_heap, HEADER);
    first->before = 0;
    first->size = NISH_C_HEAP_BYTES - 2 * HEADER;
    after(first)->before = first->size;
    after(first)->size = USED;
    list_add(first);
    nish_c_heap_ready = 1;
}

void *malloc(size_t bytes) {
    if (!nish_c_heap_ready) heap_start();
    uint32_t size = block_size(bytes);
    struct block *b = size ? list_find(size) : NULL;
    if (!b) {
        errno = ENOMEM;
        return NULL;
    }
    list_remove(b);
    b->size |= USED;
    block_trim(b, size);
    return (unsigned char *)b + HEADER;
}

void free(void *payload) {
    if (payload) block_free(block_of(payload));
}

void *calloc(size_t count, size_t each) {
    size_t bytes;
    if (__builtin_mul_overflow(count, each, &bytes)) {
        errno = ENOMEM;
        return NULL;
    }
    void *payload = malloc(bytes);
    if (payload) memset(payload, 0, bytes);
    return payload;
}

size_t malloc_usable_size(void *payload) {
    return payload ? size_of(block_of(payload)) - HEADER : 0;
}

void *realloc(void *payload, size_t bytes) {
    if (!payload) return malloc(bytes);
    struct block *b = block_of(payload);
    uint32_t size = block_size(bytes);
    if (!size) {
        errno = ENOMEM;
        return NULL;
    }
    struct block *next = after(b);
    if (size_of(b) < size && !(next->size & USED) && size_of(b) + next->size >= size) {
        list_remove(next);
        b->size += next->size;
        after(b)->before = size_of(b);
    }
    if (size_of(b) >= size) {
        block_trim(b, size);
        return payload;
    }
    void *moved = malloc(bytes);
    if (!moved) return NULL;
    memcpy(moved, payload, size_of(b) - HEADER);
    block_free(b);
    return moved;
}

static void *aligned(size_t align, size_t bytes) {
    if (align <= 16) return malloc(bytes);
    uint32_t size = block_size(bytes);
    if (!size || align > NISH_C_HEAP_BYTES) {
        errno = ENOMEM;
        return NULL;
    }
    unsigned char *payload = malloc(size + align);
    if (!payload) return NULL;
    struct block *b = block_of(payload);
    uint32_t lead = (0u - (uint32_t)(uintptr_t)payload) & ((uint32_t)align - 1u);
    if (lead) {
        struct block *kept = block_at(b, lead);
        kept->before = lead;
        kept->size = (size_of(b) - lead) | USED;
        after(kept)->before = size_of(kept);
        b->size = lead | USED;
        block_free(b);
        b = kept;
    }
    block_trim(b, size);
    return (unsigned char *)b + HEADER;
}

void *aligned_alloc(size_t align, size_t bytes) {
    if (!align || (align & (align - 1))) {
        errno = EINVAL;
        return NULL;
    }
    return aligned(align, bytes);
}

int posix_memalign(void **out, size_t align, size_t bytes) {
    if (align < sizeof(void *) || (align & (align - 1))) return EINVAL;
    int kept = errno;
    void *payload = aligned(align, bytes);
    errno = kept;
    if (!payload) return ENOMEM;
    *out = payload;
    return 0;
}

/* The names wasi-libc allocates by inside itself. */
void *__libc_malloc(size_t bytes) __attribute__((alias("malloc")));
void *__libc_calloc(size_t count, size_t each) __attribute__((alias("calloc")));
void __libc_free(void *payload) __attribute__((alias("free")));

/* The memory past the heap is the arena's to grow, so there is none to hand
   out. wasi-libc's own `sbrk` would take it. */
void *sbrk(intptr_t bytes) {
    if (bytes == 0) return nish_c_heap + NISH_C_HEAP_BYTES;
    errno = ENOMEM;
    return (void *)-1;
}

/* ---- The host's calls ----------------------------------------------------

   wasi-libc reaches its host through these names, one for each WASI call. A
   page answers the ones ordinary C makes without meaning to: writing to the
   console, reading the clock, starting up. Output is taken and dropped. */

#define WASI(name) __imported_wasi_snapshot_preview1_##name

enum { WASI_OK = 0, WASI_EBADF = 8, WASI_ENOTSUP = 58, WASI_ESPIPE = 70 };

struct wasi_buffer {
    uint32_t base;
    uint32_t length;
};

struct wasi_fdstat {
    uint8_t type;
    uint16_t flags;
    uint64_t rights;
    uint64_t inheriting;
};

static int is_console(int32_t fd) { return fd == 1 || fd == 2; }

int32_t WASI(fd_write)(int32_t fd, int32_t buffers, int32_t count, int32_t written) {
    if (!is_console(fd)) return WASI_EBADF;
    const struct wasi_buffer *b = (const struct wasi_buffer *)(uintptr_t)buffers;
    uint32_t bytes = 0;
    for (int32_t i = 0; i < count; i++) bytes += b[i].length;
    *(uint32_t *)(uintptr_t)written = bytes;
    return WASI_OK;
}

int32_t WASI(fd_seek)(int32_t fd, int64_t offset, int32_t whence, int32_t position) {
    (void)offset, (void)whence, (void)position;
    return is_console(fd) ? WASI_ESPIPE : WASI_EBADF;
}

int32_t WASI(fd_close)(int32_t fd) { return is_console(fd) ? WASI_OK : WASI_EBADF; }

/* A newer wasi-libc's `close` first reads the directories a WASI host opened for
   the program. Weak, because naming `freopen` brings in the object that holds
   libc's copy, which then wins. */
__attribute__((weak)) int close(int fd) {
    int32_t error = WASI(fd_close)(fd);
    if (!error) return 0;
    errno = error;
    return -1;
}

int32_t WASI(fd_fdstat_get)(int32_t fd, int32_t out) {
    if (!is_console(fd)) return WASI_EBADF;
    struct wasi_fdstat *stat = (struct wasi_fdstat *)(uintptr_t)out;
    memset(stat, 0, sizeof *stat);
    stat->type = 2; /* a character device */
    return WASI_OK;
}

int32_t WASI(clock_time_get)(int32_t clock, int64_t precision, int32_t out) {
    (void)clock, (void)precision, (void)out;
    return WASI_ENOTSUP;
}

int32_t WASI(random_get)(int32_t out, int32_t bytes) {
    (void)out, (void)bytes;
    return WASI_ENOTSUP;
}

int32_t WASI(environ_sizes_get)(int32_t count, int32_t bytes) {
    *(uint32_t *)(uintptr_t)count = 0;
    *(uint32_t *)(uintptr_t)bytes = 0;
    return WASI_OK;
}

int32_t WASI(environ_get)(int32_t entries, int32_t text) {
    (void)entries, (void)text;
    return WASI_OK;
}

int32_t WASI(sched_yield)(void) { return WASI_OK; }

_Noreturn void WASI(proc_exit)(int32_t code) {
    (void)code;
    __builtin_trap();
}

/* ---- Pthreads for one thread ---------------------------------------------

   `pthread_create` answers EAGAIN, so there is only ever one thread. A wait
   that only another thread could end is a deadlock: it answers EDEADLK where
   POSIX has the call say so, ETIMEDOUT where it has a limit, and traps
   otherwise. Weak, for a sysroot that ships stubs of its own. */

#define ONE_THREAD __attribute__((weak))
#define DEADLOCK __builtin_trap()

ONE_THREAD int pthread_create(pthread_t *thread, const pthread_attr_t *attr, void *(*run)(void *), void *arg) {
    (void)thread, (void)attr, (void)run, (void)arg;
    return EAGAIN;
}

ONE_THREAD int pthread_join(pthread_t thread, void **result) {
    (void)result;
    return thread == pthread_self() ? EDEADLK : ESRCH;
}

ONE_THREAD int pthread_detach(pthread_t thread) { return thread == pthread_self() ? 0 : ESRCH; }

ONE_THREAD int pthread_cancel(pthread_t thread) {
    (void)thread;
    return ESRCH;
}

ONE_THREAD _Noreturn void pthread_exit(void *result) {
    (void)result;
    __builtin_trap();
}

ONE_THREAD pthread_t pthread_self(void) {
    static int only;
    return (pthread_t)(void *)&only;
}

ONE_THREAD int(pthread_equal)(pthread_t a, pthread_t b) { return a == b; }

ONE_THREAD int pthread_setcancelstate(int state, int *old) {
    (void)state;
    if (old) *old = PTHREAD_CANCEL_ENABLE;
    return 0;
}

ONE_THREAD int pthread_setcanceltype(int type, int *old) {
    (void)type;
    if (old) *old = PTHREAD_CANCEL_DEFERRED;
    return 0;
}

ONE_THREAD void pthread_testcancel(void) {}

ONE_THREAD int pthread_atfork(void (*prepare)(void), void (*parent)(void), void (*child)(void)) {
    (void)prepare, (void)parent, (void)child;
    return 0;
}

ONE_THREAD int pthread_setname_np(pthread_t thread, const char *name) {
    (void)thread, (void)name;
    return 0;
}

ONE_THREAD int pthread_once(pthread_once_t *once, void (*run)(void)) {
    if (*once) return 0;
    *once = 1;
    run();
    return 0;
}

/* An attribute keeps what it is set to; nothing reads it but its getter. */
ONE_THREAD int pthread_attr_init(pthread_attr_t *attr) {
    memset(attr, 0, sizeof *attr);
    attr->__u.__s[0] = 1u << 20;
    return 0;
}

ONE_THREAD int pthread_attr_destroy(pthread_attr_t *attr) {
    (void)attr;
    return 0;
}

ONE_THREAD int pthread_attr_setstacksize(pthread_attr_t *attr, size_t bytes) {
    attr->__u.__s[0] = bytes;
    return 0;
}

ONE_THREAD int pthread_attr_getstacksize(const pthread_attr_t *attr, size_t *bytes) {
    *bytes = attr->__u.__s[0];
    return 0;
}

ONE_THREAD int pthread_attr_setdetachstate(pthread_attr_t *attr, int state) {
    attr->__u.__i[1] = state;
    return 0;
}

ONE_THREAD int pthread_attr_getdetachstate(const pthread_attr_t *attr, int *state) {
    *state = attr->__u.__i[1];
    return 0;
}

ONE_THREAD int pthread_mutexattr_init(pthread_mutexattr_t *attr) {
    attr->__attr = PTHREAD_MUTEX_DEFAULT;
    return 0;
}

ONE_THREAD int pthread_mutexattr_destroy(pthread_mutexattr_t *attr) {
    (void)attr;
    return 0;
}

ONE_THREAD int pthread_mutexattr_settype(pthread_mutexattr_t *attr, int type) {
    if (type < PTHREAD_MUTEX_NORMAL || type > PTHREAD_MUTEX_ERRORCHECK) return EINVAL;
    attr->__attr = (unsigned)type;
    return 0;
}

ONE_THREAD int pthread_mutexattr_gettype(const pthread_mutexattr_t *attr, int *type) {
    *type = (int)attr->__attr;
    return 0;
}

#define MUTEX_TYPE(m) (m)->__u.__i[0]
#define MUTEX_HELD(m) (m)->__u.__i[1] /* how many times over */

ONE_THREAD int pthread_mutex_init(pthread_mutex_t *restrict mutex, const pthread_mutexattr_t *restrict attr) {
    memset(mutex, 0, sizeof *mutex);
    if (attr) MUTEX_TYPE(mutex) = (int)attr->__attr;
    return 0;
}

ONE_THREAD int pthread_mutex_destroy(pthread_mutex_t *mutex) { return MUTEX_HELD(mutex) ? EBUSY : 0; }

ONE_THREAD int pthread_mutex_trylock(pthread_mutex_t *mutex) {
    if (MUTEX_HELD(mutex) && MUTEX_TYPE(mutex) != PTHREAD_MUTEX_RECURSIVE) return EBUSY;
    if (MUTEX_HELD(mutex) == INT_MAX) return EAGAIN;
    MUTEX_HELD(mutex)++;
    return 0;
}

ONE_THREAD int pthread_mutex_lock(pthread_mutex_t *mutex) {
    int refused = pthread_mutex_trylock(mutex);
    if (refused != EBUSY) return refused;
    if (MUTEX_TYPE(mutex) == PTHREAD_MUTEX_ERRORCHECK) return EDEADLK;
    DEADLOCK;
}

ONE_THREAD int pthread_mutex_timedlock(pthread_mutex_t *restrict mutex, const struct timespec *restrict until) {
    (void)until;
    int refused = pthread_mutex_trylock(mutex);
    if (refused != EBUSY) return refused;
    return MUTEX_TYPE(mutex) == PTHREAD_MUTEX_ERRORCHECK ? EDEADLK : ETIMEDOUT;
}

ONE_THREAD int pthread_mutex_unlock(pthread_mutex_t *mutex) {
    if (!MUTEX_HELD(mutex)) return EPERM;
    MUTEX_HELD(mutex)--;
    return 0;
}

ONE_THREAD int pthread_condattr_init(pthread_condattr_t *attr) {
    attr->__attr = 0;
    return 0;
}

ONE_THREAD int pthread_condattr_destroy(pthread_condattr_t *attr) {
    (void)attr;
    return 0;
}

/* No clock is read: every timed wait here ends at once. */
ONE_THREAD int pthread_condattr_setclock(pthread_condattr_t *attr, clockid_t clock) {
    (void)attr;
    (void)clock;
    return 0;
}

ONE_THREAD int pthread_cond_init(pthread_cond_t *restrict cond, const pthread_condattr_t *restrict attr) {
    (void)attr;
    memset(cond, 0, sizeof *cond);
    return 0;
}

ONE_THREAD int pthread_cond_destroy(pthread_cond_t *cond) {
    (void)cond;
    return 0;
}

ONE_THREAD int pthread_cond_signal(pthread_cond_t *cond) {
    (void)cond;
    return 0;
}

ONE_THREAD int pthread_cond_broadcast(pthread_cond_t *cond) {
    (void)cond;
    return 0;
}

ONE_THREAD int pthread_cond_wait(pthread_cond_t *restrict cond, pthread_mutex_t *restrict mutex) {
    (void)cond, (void)mutex;
    DEADLOCK;
}

ONE_THREAD int pthread_cond_timedwait(pthread_cond_t *restrict cond, pthread_mutex_t *restrict mutex,
                                      const struct timespec *restrict until) {
    (void)cond, (void)mutex, (void)until;
    return ETIMEDOUT;
}

#define RWLOCK_READERS(l) (l)->__u.__i[0] /* -1 while it is held to write */

ONE_THREAD int pthread_rwlock_init(pthread_rwlock_t *restrict lock, const pthread_rwlockattr_t *restrict attr) {
    (void)attr;
    memset(lock, 0, sizeof *lock);
    return 0;
}

ONE_THREAD int pthread_rwlock_destroy(pthread_rwlock_t *lock) { return RWLOCK_READERS(lock) ? EBUSY : 0; }

ONE_THREAD int pthread_rwlock_tryrdlock(pthread_rwlock_t *lock) {
    if (RWLOCK_READERS(lock) < 0) return EBUSY;
    if (RWLOCK_READERS(lock) == INT_MAX) return EAGAIN;
    RWLOCK_READERS(lock)++;
    return 0;
}

ONE_THREAD int pthread_rwlock_rdlock(pthread_rwlock_t *lock) {
    int refused = pthread_rwlock_tryrdlock(lock);
    return refused == EBUSY ? EDEADLK : refused;
}

ONE_THREAD int pthread_rwlock_trywrlock(pthread_rwlock_t *lock) {
    if (RWLOCK_READERS(lock)) return EBUSY;
    RWLOCK_READERS(lock) = -1;
    return 0;
}

ONE_THREAD int pthread_rwlock_wrlock(pthread_rwlock_t *lock) { return pthread_rwlock_trywrlock(lock) ? EDEADLK : 0; }

ONE_THREAD int pthread_rwlock_unlock(pthread_rwlock_t *lock) {
    if (!RWLOCK_READERS(lock)) return EPERM;
    RWLOCK_READERS(lock) = RWLOCK_READERS(lock) < 0 ? 0 : RWLOCK_READERS(lock) - 1;
    return 0;
}

ONE_THREAD int pthread_spin_init(pthread_spinlock_t *lock, int shared) {
    (void)shared;
    *lock = 0;
    return 0;
}

ONE_THREAD int pthread_spin_destroy(pthread_spinlock_t *lock) {
    (void)lock;
    return 0;
}

ONE_THREAD int pthread_spin_trylock(pthread_spinlock_t *lock) {
    if (*lock) return EBUSY;
    *lock = 1;
    return 0;
}

ONE_THREAD int pthread_spin_lock(pthread_spinlock_t *lock) { return pthread_spin_trylock(lock) ? EDEADLK : 0; }

ONE_THREAD int pthread_spin_unlock(pthread_spinlock_t *lock) {
    *lock = 0;
    return 0;
}

/* The values of thread-local keys. Their destructors run when a thread ends,
   and the one thread never does. */
static const void *key_values[PTHREAD_KEYS_MAX];
static unsigned char key_used[PTHREAD_KEYS_MAX];

ONE_THREAD int pthread_key_create(pthread_key_t *key, void (*destroy)(void *)) {
    (void)destroy;
    for (unsigned i = 0; i < PTHREAD_KEYS_MAX; i++) {
        if (key_used[i]) continue;
        key_used[i] = 1;
        key_values[i] = NULL;
        *key = i;
        return 0;
    }
    return EAGAIN;
}

ONE_THREAD int pthread_key_delete(pthread_key_t key) {
    if (key >= PTHREAD_KEYS_MAX || !key_used[key]) return EINVAL;
    key_used[key] = 0;
    return 0;
}

ONE_THREAD void *pthread_getspecific(pthread_key_t key) {
    return key < PTHREAD_KEYS_MAX && key_used[key] ? (void *)(uintptr_t)key_values[key] : NULL;
}

ONE_THREAD int pthread_setspecific(pthread_key_t key, const void *value) {
    if (key >= PTHREAD_KEYS_MAX || !key_used[key]) return EINVAL;
    key_values[key] = value;
    return 0;
}

#define SEM_COUNT(s) (s)->__val[0]

static int sem_fail(int error) {
    errno = error;
    return -1;
}

ONE_THREAD int sem_init(sem_t *sem, int shared, unsigned count) {
    (void)shared;
    if (count > INT_MAX) return sem_fail(EINVAL);
    SEM_COUNT(sem) = (int)count;
    return 0;
}

ONE_THREAD int sem_destroy(sem_t *sem) {
    (void)sem;
    return 0;
}

ONE_THREAD int sem_getvalue(sem_t *restrict sem, int *restrict count) {
    *count = SEM_COUNT(sem);
    return 0;
}

ONE_THREAD int sem_post(sem_t *sem) {
    if (SEM_COUNT(sem) == INT_MAX) return sem_fail(EOVERFLOW);
    SEM_COUNT(sem) = SEM_COUNT(sem) + 1;
    return 0;
}

ONE_THREAD int sem_trywait(sem_t *sem) {
    if (!SEM_COUNT(sem)) return sem_fail(EAGAIN);
    SEM_COUNT(sem) = SEM_COUNT(sem) - 1;
    return 0;
}

ONE_THREAD int sem_wait(sem_t *sem) {
    if (!SEM_COUNT(sem)) DEADLOCK;
    return sem_trywait(sem);
}

ONE_THREAD int sem_timedwait(sem_t *restrict sem, const struct timespec *restrict until) {
    (void)until;
    return SEM_COUNT(sem) ? sem_trywait(sem) : sem_fail(ETIMEDOUT);
}

#else
typedef int nish_page_libc_is_for_pages;
#endif
