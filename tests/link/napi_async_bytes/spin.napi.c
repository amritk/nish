/* tests/self/interop-async.ts: spin(rounds: number): number -- asynchronously, as `spinAsync` */
typedef struct {
  napi_async_work work;
  napi_deferred deferred;
  int32_t rounds;
  int32_t result;
} nish_shim_work_spin;

static void nish_shim_exec_spin(napi_env env, void *nish_data) {
  (void)env; /* N-API forbids reaching the JS engine here: this runs off the loop thread. */
  nish_shim_work_spin *nish_w = (nish_shim_work_spin *)nish_data;
  /* The arena is thread-local, so the mark and the release are
   * both this worker's. A pool thread is reused, so the bracket is what
   * keeps its arena flat across calls instead of growing for the process's
   * whole life. */
  uint64_t nish_mark = nish_arena_mark();
  nish_w->result = spin(nish_w->rounds);
  nish_arena_release(nish_mark);
}

static void nish_shim_done_spin(napi_env env, napi_status status, void *nish_data) {
  nish_shim_work_spin *nish_w = (nish_shim_work_spin *)nish_data;
  napi_value out;
  if (status != napi_ok)
    nish_napi_reject_at(env, nish_w->deferred, "spinAsync: the call did not run");
  else if (napi_create_int32(env, nish_w->result, &out) != napi_ok)
    nish_napi_reject_at(env, nish_w->deferred, "spinAsync: cannot create the result");
  else
    napi_resolve_deferred(env, nish_w->deferred, out);
  napi_delete_async_work(env, nish_w->work);
  free(nish_w);
}

static napi_value nish_shim_async_spin(napi_env env, napi_callback_info info) {
  napi_value nish_promise;
  napi_deferred nish_deferred;
  if (napi_create_promise(env, &nish_deferred, &nish_promise) != napi_ok)
    return nish_napi_fail(env, "spinAsync: cannot create the promise");
  size_t argc = 1;
  napi_value argv[1];
  if (napi_get_cb_info(env, info, &argc, argv, NULL, NULL) != napi_ok)
    return nish_napi_reject(env, nish_deferred, nish_promise, "spinAsync: cannot read arguments");
  if (argc < 1)
    return nish_napi_reject(env, nish_deferred, nish_promise, "spinAsync expects 1 argument");
  napi_valuetype type;
  int32_t rounds;
  if (napi_typeof(env, argv[0], &type) != napi_ok || type != napi_number)
    return nish_napi_reject(env, nish_deferred, nish_promise, "spinAsync: argument 1 (rounds) must be a number");
  if (napi_get_value_int32(env, argv[0], &rounds) != napi_ok)
    return nish_napi_reject(env, nish_deferred, nish_promise, "spinAsync: argument 1 (rounds) could not be converted");
  nish_shim_work_spin *nish_w = (nish_shim_work_spin *)malloc(sizeof *nish_w);
  if (nish_w == NULL)
    return nish_napi_reject(env, nish_deferred, nish_promise, "spinAsync: out of memory");
  nish_w->deferred = nish_deferred;
  nish_w->rounds = rounds;
  napi_value nish_name;
  if (napi_create_string_utf8(env, "spinAsync", NAPI_AUTO_LENGTH, &nish_name) != napi_ok ||
      napi_create_async_work(env, NULL, nish_name, nish_shim_exec_spin, nish_shim_done_spin, nish_w, &nish_w->work) != napi_ok) {
    free(nish_w);
    return nish_napi_reject(env, nish_deferred, nish_promise, "spinAsync: cannot create the async work");
  }
  if (napi_queue_async_work(env, nish_w->work) != napi_ok) {
    napi_delete_async_work(env, nish_w->work);
    free(nish_w);
    return nish_napi_reject(env, nish_deferred, nish_promise, "spinAsync: cannot queue the async work");
  }
  return nish_promise;
}

