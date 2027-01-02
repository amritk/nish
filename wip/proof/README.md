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
