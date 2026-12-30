/* The generated shim of bytes.ts with an allocator that counts, so a check from
 * Node can see that every copy an asynchronous call makes is freed, and can make
 * the nth one fail (WP97 S3). `tests/suite/cli.js` copies this
 * beside the shim, named `shim.c`, and builds it in the shim's place. The
 * addon gains three exports: `live()`, the blocks not yet freed; `failAt(n)`,
 * which makes the nth allocation from now answer NULL once, or none for 0; and
 * `refuse(step)`, which makes Node refuse the next of one of the steps below. */
#include <node_api.h>
#include <stdatomic.h>
#include <stdlib.h>
#include <string.h>
#include "nish.h"

static atomic_int probe_live;
static atomic_int probe_fail;

static void *probe_made(void *block) {
  if (block != NULL) atomic_fetch_add(&probe_live, 1);
  return block;
}

/* True once, on the allocation `failAt` counted down to. */
static int probe_fails(void) {
  return atomic_load(&probe_fail) > 0 && atomic_fetch_sub(&probe_fail, 1) == 1;
}

static void *probe_malloc(size_t size) { return probe_fails() ? NULL : probe_made(malloc(size)); }
static void *probe_calloc(size_t n, size_t size) { return probe_fails() ? NULL : probe_made(calloc(n, size)); }
static void probe_free(void *block) {
  if (block != NULL) atomic_fetch_sub(&probe_live, 1);
  free(block);
}

/* What `refuse` names, by number. Node only fails these when it is out of memory
 * or its environment is being torn down, so nothing else reaches them on cue. */
enum { PROBE_CREATE = 1, PROBE_QUEUE = 2, PROBE_RUN = 3, PROBE_RESULT = 4 };
static int probe_step;
static napi_async_complete_callback probe_done;

static int probe_refuses(int step) {
  if (probe_step != step) return 0;
  probe_step = 0;
  return 1;
}

static void probe_cancelled(napi_env env, napi_status status, void *data) {
  (void)status;
  probe_done(env, napi_cancelled, data);
}

static napi_status probe_create_work(napi_env env, napi_value resource, napi_value name, napi_async_execute_callback run,
                                     napi_async_complete_callback done, void *data, napi_async_work *out) {
  if (probe_refuses(PROBE_CREATE)) return napi_generic_failure;
  if (probe_refuses(PROBE_RUN)) {
    probe_done = done;
    done = probe_cancelled;
  }
  return napi_create_async_work(env, resource, name, run, done, data, out);
}

static napi_status probe_queue_work(napi_env env, napi_async_work work) {
  return probe_refuses(PROBE_QUEUE) ? napi_generic_failure : napi_queue_async_work(env, work);
}

static napi_status probe_buffer(napi_env env, size_t size, void **data, napi_value *out) {
  return probe_refuses(PROBE_RESULT) ? napi_generic_failure : napi_create_arraybuffer(env, size, data, out);
}

/* A release only moves the arena's end back, so what it gave up still reads
 * right until something is allocated there. This writes over the first of it, so
 * a result copied after the release comes back as 0xDB and not as the answer. */
static void probe_release(uint64_t mark) {
  nish_arena_release(mark);
  uint64_t start = nish_arena_mark();
  memset(nish_alloc_struct(4096), 0xDB, 4096);
  nish_arena_release(start);
}

#define nish_arena_release probe_release
#define napi_create_async_work probe_create_work
#define napi_queue_async_work probe_queue_work
#define napi_create_arraybuffer probe_buffer
#define malloc probe_malloc
#define calloc probe_calloc
#define free probe_free
#undef NAPI_MODULE_INIT
#define NAPI_MODULE_INIT() static napi_value probe_shim(napi_env env, napi_value exports)
#include "shim.c"

static napi_value probe_get_live(napi_env env, napi_callback_info info) {
  (void)info;
  napi_value out;
  return napi_create_int32(env, atomic_load(&probe_live), &out) == napi_ok ? out : NULL;
}

static int32_t probe_number(napi_env env, napi_callback_info info) {
  napi_value argv[1];
  size_t argc = 1;
  int32_t n = 0;
  if (napi_get_cb_info(env, info, &argc, argv, NULL, NULL) != napi_ok || argc < 1 ||
      napi_get_value_int32(env, argv[0], &n) != napi_ok)
    return 0;
  return n;
}

static napi_value probe_fail_at(napi_env env, napi_callback_info info) {
  atomic_store(&probe_fail, probe_number(env, info));
  return NULL;
}

static napi_value probe_refuse(napi_env env, napi_callback_info info) {
  probe_step = probe_number(env, info);
  return NULL;
}

NAPI_MODULE_EXPORT napi_value NAPI_MODULE_INITIALIZER(napi_env env, napi_value exports);
NAPI_MODULE_EXPORT napi_value NAPI_MODULE_INITIALIZER(napi_env env, napi_value exports) {
  napi_value fn;
  if (napi_create_function(env, "live", NAPI_AUTO_LENGTH, probe_get_live, NULL, &fn) != napi_ok ||
      napi_set_named_property(env, exports, "live", fn) != napi_ok ||
      napi_create_function(env, "failAt", NAPI_AUTO_LENGTH, probe_fail_at, NULL, &fn) != napi_ok ||
      napi_set_named_property(env, exports, "failAt", fn) != napi_ok ||
      napi_create_function(env, "refuse", NAPI_AUTO_LENGTH, probe_refuse, NULL, &fn) != napi_ok ||
      napi_set_named_property(env, exports, "refuse", fn) != napi_ok)
    return NULL;
  return probe_shim(env, exports);
}
