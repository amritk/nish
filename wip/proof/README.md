# Proof that nothing survives a confined function

`confines()` is `contained && returnsScalar && !handsArgv && !feedsTasks && !usesRegion`.
Every program here ran in i32 and f64, built by the base (4439cb22) and by the
new compiler, natively and under AddressSanitizer:

    python3 wip/proof/run.py base=<nish>,new=<nish> wip/proof/<name>.ts ...

"clean" means no report and equal output on both compilers. "refused" means both
compilers refuse the program, so the shape cannot be written. A mutant is the
new compiler with one exclusion removed. "UAF" is heap-use-after-free.

| Where a pointer could survive | Safe programs, clean | Refused shapes | Mutant that makes the twin fail |
| --- | --- | --- | --- |
| a. narrower static type, `Dyn`, `this`, union, nested | `a_dyn a_generic a_nested a_this a_union` | `a_field a_method` | parameter test removed: UAF in all five |
| b. payload or string field written in place | `b_errobj b_object b_strfield` | `b_alias b_assign` | parameter test removed: UAF in all three |
| c. function values, closures | `c_arrow c_fn c_inside` | `c_fnfield` | parameter test removed: UAF in `c_arrow c_fn`; `c_inside` has no unsafe twin |
| d. another module, statics, registries | `d_root d_own d_nums d_ui` | class statics do not exist | root-storage test removed: UAF in `d_root d_own d_ui` |
| e. `process.argv` | `e_argv e_argvput e_argvhand` | `e_argvarena e_argvresarena` | argv test removed: UAF in `e_argvresarena` |
| e. terminal restore (the runtime copies) | `e_term` | | none needed |
| e. scopes and threads | `e_scope_thr` | `e_chan_thr` (a worker may not read a file) | `feedsTasks` removed: survives, because `contained` and `arenaScope` test it too |
| e. regions | `e_region` | `e_regarena e_regcap e_regnew` | `usesRegion` removed: `e_regnew` is accepted and runs clean, so it is a conservative test |
| e. sqlite | `e_db` (link `nish-sqlite.c` built with ASan) | | none needed |
| f. async | `f_lanes f_sync f_str f_obj f_payload f_arenastr` | `f_arena f_arenares f_sync2` | none beyond `feedsTasks` |
| f. generators | | `f_gen` (the language has none) | |
| g. generics, per instance | `g_inst` | | parameter test removed: UAF |
| h. early return, `orReturn`, error payload, string answer | `h_exit h_err h_answer h_text` | | parameter test removed: UAF in `h_exit`; scalar-answer test removed: UAF in `h_text` |

`e_argvresarena`, `f_arenares`, `f_arenastr` and `e_chan_thr` ran on the new
compiler only.

## The function's own scope

It reaches further than `confines()`: a function whose parameters can hold a
pointer also gets one when the escape walk proves that none of its allocations
is stored into anything older (`!allocEscapes`). `scope_gen.py DIR` writes 65
programs, five kinds of allocation by thirteen places to store it. 63 compile:
all clean on both compilers in both modes, and all UAF with the
`!f.allocEscapes` test removed. `res_arrow` and `res_calleelet` are refused by
both. Async frames, argv and regions are not among the thirteen places.
47 repo cases also move under that mutant.

## Three more places C or the runtime could keep a pointer

Run on both compilers, i32 and f64. None shows a use after release.

| Place | Programs | Result |
| --- | --- | --- |
| a string given to a thread task | `i_loop_thr i_block_thr i_concat_thr` | ASan clean; ThreadSanitizer 0 reports in 3 runs each. The new compiler releases in `step` only after `nish_scope_join` |
| a number-only class that names a `Channel` | `i_chan_thr`, `e_scope_thr` under ThreadSanitizer | clean: `send` copies the string out, `receive` copies it in |
| refused by both | `i_arena_thr` (a spawn inside `using arena()` on an outer scope), `e_chan_thr` | a `ThreadScope` cannot be handed to a function either (`tests/cases/reject_thread_scope_escapes`), so a thread task never outlives the function that spawned it |
| a task that does outlive its caller | `f_str` (async, one thread) | ASan clean; not run under ThreadSanitizer |
| a shared-memory window never given back | `e_shm` | clean: the header is C's `malloc` and is never freed, the data is the mapping |
| sqlite statements and function calls | `e_stmt e_fncall e_db` (link `nish-sqlite.c` built with ASan) | clean: binds and results are `SQLITE_TRANSIENT` |
| gfx lends | read, not run (no GPU) | the token is the address of a static C variable |
| `HostHandle` (`std/gpu` in a page) | read, not run (needs a browser) | an index into the page's table; `runtime/page-gpu.mjs` takes each window inside the call and never writes module memory outside one |
| `nishgfx_audio_sound` | read, not run | C does keep `pool + start`. Its one caller passes `GFX_SOUND_POOL`, a module constant, so nothing releases it. A string or array a `declare function` takes is borrowed for the call by the language's rule, on both compilers |

`tsan.sh BASE NEW FILE...` is the ThreadSanitizer run. `CONTROL=1` with
`i_loop_thr` releases each pass's memory right after the spawn: it must report,
and does, in every run.

## Shapes the language refuses, and the case that pins each

The proof leans on these refusals. A later change that loosens one fails the case
beside it, and that is the signal to read this proof again.

| Shape | Case | Code |
| --- | --- | --- |
| a_field | `reject_confined_interface_field` | NL2246 |
| a_method | `reject_iface_method_on_plain` | NL2907 |
| b_alias, b_assign | `reject_result_immutable` | NL2270 |
| c_fnfield | `reject_confined_function_field` | NL2338 |
| e_argvarena | `reject_using_arena_payload_argv_callee` | NL2424 |
| e_argvresarena | `reject_using_arena_payload_argv` | NL2421 |
| e_regarena, e_regnew | `reject_using_arena_payload_region` | NL2424 |
| e_regcap | `reject_confined_region_capture` | NL2335 |
| f_arena, f_arenares | `reject_using_arena_payload_task` | NL2424 |
| f_sync2 | `reject_confined_spawn_outside_async` | NL2641 |
| f_gen | `reject_generator` | NL1044 |
| i_arena_thr | `reject_using_arena_spawn` | NL2427 |
| e_chan_thr | `reject_confined_task_reads_file` | NL2471 |
