---
name: WP99 — first-class C, C++ and Rust interop
overview: Close the gaps that keep Nish from binding a whole real C library, shipping as a library to C, C++ and Rust hosts, and importing C++ and Rust code — measured by the share of a fixed header corpus nish c-import binds, which every stage reports.
spec: docs/wp99-native-interop.md
priority: 95
labels: [ready]
issue: 2790
stages:
  - id: s0-survey
    title: WP99 S0 — a c-import coverage survey over a fixed header corpus
    goal: One command prints, per header, how many functions c-import binds and why each other one is not bound, so every later stage states how far it moved the number.
    verification: node scripts/interop-survey.mjs && node tests/run.js c-import && npm run lint && npm run lint:dead
    issue: 2791
    todos:
      - id: s0-script
        content: Add scripts/interop-survey.mjs that runs nish c-import over the corpus and groups the Not bound list by reason — see WP99 S0
        status: completed
      - id: s0-fixture
        content: Pin a vendored corpus check in tests/run.js over runtime/sqlite/sqlite3.h and a tests/c-import fixture header, failing when the bound count falls — see WP99 S0
        status: completed
      - id: s0-record
        content: Record the first run in section 3 of docs/wp99-native-interop.md with the commit it ran at — see WP99 S0
        status: completed
  - id: s1-c-import-flags
    title: WP99 S1 — c-import takes -I, -D and --std, follows an umbrella header, and fits large ASTs
    goal: pcre2.h and openssl/evp.h import, and lzma.h binds the functions of the lzma/*.h headers it includes.
    verification: node tests/run.js c-import && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    issue: 2792
    todos:
      - id: s1-flags
        content: Pass -I, -D and --std through to every clang run in src/tools/c-import/c-import.ts and list them in the module's header comment — see WP99 S1
        status: pending
      - id: s1-include
        content: Add --include <prefix> so declarations from included headers under the prefix are bound — see WP99 S1
        status: pending
      - id: s1-cap
        content: Filter clang's AST dump to the bound files and make the 16 MiB cap at src/tools/c-import/c-import.ts:1073 a flag — see WP99 S1
        status: pending
      - id: s1-tests-docs
        content: Add tests/c-import cases for each flag, update docs/guide/using-nish/c-import.md and docs/security/c-import.md — see WP99 S1
        status: pending
  - id: s3-read-bytes
    title: WP99 S3 — readCBytes and writeCBytes in nish:unsafe
    goal: A program copies n bytes out of or into C memory at a CPtr without a hand-written C shim.
    verification: node tests/run.js ffi && node tests/run.js unsafe && node tests/run.js wasi && npm run check && npm run lint
    issue: 2794
    todos:
      - id: s3-builtins
        content: Add readCBytes and writeCBytes to the nish:unsafe checker and emitter beside readCString in src/checker/builtins.ts and src/codegen/builtins.ts — see WP99 S3
        status: pending
      - id: s3-decl-docs
        content: Declare both in runtime/nish.d.ts with doc comments and update docs/guide/using-nish/interop.md — see WP99 S3
        status: pending
      - id: s3-tests
        content: Add tests/cases round trips and a deny-ffi negative for both — see WP99 S3
        status: pending
  - id: s22-handle-tie
    title: WP99 S22 — the checker refuses a handle that outlives the handle it was opened from
    goal: A handle class constructed from a lent handle is tied to it, and no return, field, collection or binding lets it live past the lender's close, so a C free of a child never runs after its parent's.
    verification: node tests/run.js ffi_handle && node tests/run.js link && npm run check && npm run lint && npm run lint:dead
    issue: 2820
    todos:
      - id: s22-tie
        content: Tie a handle built by a constructor or factory with a lent handle argument to that argument, in the checker's handle rules — see WP99 S22
        status: pending
      - id: s22-escape
        content: Refuse a tied handle that is returned past, stored in a field or collection outliving, or bound in a scope wider than its lender, with a new diagnostic code — see WP99 S22
        status: pending
      - id: s22-negatives
        content: Add a tests/link negative per escape route with an expected.err, and the positive cases that stay legal — see WP99 S22
        status: pending
      - id: s22-sweep
        content: Fix or refuse every std, example and test program the rule now rejects, with nish-cmp exit entries — see WP99 S22
        status: pending
      - id: s22-docs
        content: Write the docs/LANGUAGE.md handle-class rule, the guide page sentence and the security row citing the negatives — see WP99 S22
        status: pending
  - id: s2-small-signed
    title: WP99 S2 — i8 and i16, and c-import maps signed char, short, _Bool and plain char
    goal: i8 and i16 are Nish types with checked arithmetic and signext at the C boundary, and c-import binds the 74 ncurses.h entries refused for bool or short.
    verification: node tests/run.js ffi && node tests/run.js c-import && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    issue: 2793
    todos:
      - id: s2-types
        content: Add T_I8 and T_I16 beside T_U8 and T_U16 in src/checker/types.ts with toI8, toI16 and checked arithmetic — see WP99 S2
        status: pending
      - id: s2-abi
        content: Emit signext for i8 and i16 foreign parameters and results in src/codegen/emit.ts and src/analysis/attributes.ts — see WP99 S2
        status: pending
      - id: s2-c-import
        content: Map signed char, short, _Bool and plain char (by target signedness) in builtinType at src/tools/c-import/c-import.ts — see WP99 S2
        status: pending
      - id: s2-construct
        content: Ship the construct checklist for i8 and i16 — golden .ll, llvm-as, round trip, negatives, LANGUAGE.md, cookbook, guide — see WP99 S2
        status: pending
  - id: s5-by-value
    title: WP99 S5 — structs passed and returned by value, classified per target C ABI, with a conformance harness
    goal: A declare class crosses by value exactly as clang would pass it on every Nish target, proved by a harness that round-trips shapes through clang-compiled C.
    verification: node tests/run.js ffi && node tests/run.js abi-conformance && node tests/run.js c-import && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    issue: 2796
    todos:
      - id: s5-spelling
        content: Add the global ByValue type to runtime/nish.d.ts and accept it as a parameter and result in src/checker/declarations.ts, lifting NL2742 for by-value returns — see WP99 S5
        status: pending
      - id: s5-classify
        content: Add src/codegen/c-abi.ts classifying an aggregate for SysV x86-64, AAPCS64, Apple arm64 and wasm32, and lower calls and declarations through it — see WP99 S5
        status: pending
      - id: s5-harness
        content: Add the tests/run.js abi-conformance section that generates C and Nish sides per shape and compares results on the host — see WP99 S5
        status: pending
      - id: s5-c-import
        content: Make c-import write the by-value spelling where a C signature has a struct type — see WP99 S5
        status: pending
      - id: s5-docs
        content: Update LANGUAGE.md, the cookbook with the lowered IR per target, and the interop guide — see WP99 S5
        status: pending
  - id: s6-layout
    title: WP99 S6 — unions, bitfields, packed and aligned structs, anonymous nested members
    goal: A declare class can say every layout a system header uses, and c-import binds yaml.h's six unnamed members.
    verification: node tests/run.js ffi && node tests/run.js abi-conformance && node tests/run.js c-import && npm run check && npm run lint
    issue: 2797
    todos:
      - id: s6-unions
        content: Bind a C union whose header annotates its tag (nish-tag, D11) as a discriminated union copied across by that tag, and other unions' pointer-free members as copying accessors — see WP99 S6
        status: pending
      - id: s6-markers
        content: Add CPacked and CAligned and read them in computeLayout at src/checker/structs.ts:219 — see WP99 S6
        status: pending
      - id: s6-bitfields
        content: Lower bitfields to masked accessor properties and replace the ffi_array_field_bitfield refusal — see WP99 S6
        status: pending
      - id: s6-anonymous
        content: Flatten anonymous nested structs and unions in c-import and the layout — see WP99 S6
        status: pending
      - id: s6-tests-docs
        content: Add harness shapes, tests/cases round trips, negatives, LANGUAGE.md and guide pages — see WP99 S6
        status: pending
  - id: s7-variadic
    title: WP99 S7 — variadic C calls, and the fixed-arity declaration of a variadic refused
    goal: printf-style functions are called correctly on every target, and the program that declares one with fixed arity and is undefined on Apple arm64 no longer compiles.
    verification: node tests/run.js ffi && node tests/run.js abi-conformance && node tests/run.js c-import && node tests/nish-cmp.js && npm run check && npm run lint
    issue: 2798
    todos:
      - id: s7-rest
        content: Accept the D4 rest-parameter spelling on a declare function and emit a variadic call with C default promotions — see WP99 S7
        status: pending
      - id: s7-refuse
        content: Refuse a fixed-arity declaration of a name c-import or src/capabilities/c-symbols.ts knows is variadic with a new diagnostic and its tests/link negative — see WP99 S7
        status: pending
      - id: s7-nish-cmp
        content: Add file exit DECLARED entries in a file of its own under tests/nish-cmp/ for each corpus program the refusal flips — see WP99 S7
        status: pending
      - id: s7-c-import-docs
        content: Bind variadics in c-import, update LANGUAGE.md, the guide and docs/security/c-import.md — see WP99 S7
        status: pending
      - id: s7-format
        content: Check a call's arguments against its literal format string where the header says format(printf), and refuse a string argument where it says format(scanf), with a tests/link negative per mismatch — see WP99 S7, Format strings
        status: pending
  - id: s8-globals
    title: WP99 S8 — C global variables through declare const and declare let
    goal: A program reads and writes a C extern variable, refused where it would race or cannot link.
    verification: node tests/run.js ffi && node tests/run.js c-import && node tests/run.js wasi && npm run check && npm run lint
    issue: 2799
    todos:
      - id: s8-check-emit
        content: Accept declare const and declare let of a foreign type and emit external globals charged to ffi — see WP99 S8
        status: pending
      - id: s8-refusals
        content: Refuse a declare let write under --threads, any C global on wasm32 and a global typed string, each with a negative — see WP99 S8
        status: pending
      - id: s8-c-import-docs
        content: Bind variables in c-import and update LANGUAGE.md and the guide — see WP99 S8
        status: pending
  - id: s9-owned-wrappers
    title: WP99 S9 — c-import writes handle classes for owned results, callback parameters, and C wrappers for macros and static inline functions
    goal: An owned C object is a handle class that closes with using, and zlib's deflateInit-style macros and inline functions are callable.
    verification: node tests/run.js c-import && node tests/run.js link && node tests/run.js ffi && npm run check && npm run lint
    issue: 2800
    todos:
      - id: s9-owned
        content: Generate a handle class for a result the header marks ownership_returns, whose dispose calls the function marked ownership_takes, replacing the comment at src/tools/c-import/c-import.ts:3163 — see WP99 S9
        status: pending
      - id: s9-wrappers
        content: Write a companion C file with one function per macro the overrides type and per static inline function — see WP99 S9
        status: pending
      - id: s9-tests-docs
        content: Add a tests/link case building zlib through the wrappers, guide and security record updates — see WP99 S9
        status: pending
  - id: s25-callbacks-arrays
    title: WP99 S25 — c-import binds callback parameters and C array globals
    goal: A program passes a callback, or null where the header allows it, to a C function and reads a C array global, both from generated declarations with nothing written by hand.
    verification: node tests/run.js ffi && node tests/run.js c-import && node tests/run.js link && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    issue: 4012
    todos:
      - id: s25-callbacks
        content: Bind a function-pointer parameter as the lent callback type docs/LANGUAGE.md already accepts, replacing the "is a function pointer" refusal for signatures of scalars and pointers, with tests/c-import and tests/link cases — see WP99 S25
        status: pending
      - id: s25-null-callback
        content: Accept null for a callback parameter whose C type is _Nullable, lifting the never-null half of NL2882 for that form, with a round trip and a negative for null where the header does not allow it — see WP99 S25
        status: pending
      - id: s25-array-globals
        content: Accept a declare const of the new builtin type CAddress as the address of a C array global, in place of S8's refusal, declared in runtime/nish.d.ts with its docs/reference page regenerated, and bind array globals to it in c-import — see WP99 S25
        status: pending
      - id: s25-tests-docs
        content: Add a golden with no load of an array global, a round trip that prints sqlite3_version, a negative per refusal, the survey's counts before and after, and the LANGUAGE.md, guide and docs/security/c-import.md updates — see WP99 S25
        status: pending
  - id: s11-link-plumbing
    title: WP99 S11 — nish.link gains pkgConfig, includeDirs, defines, libraryDirs, staticLibraries, objects, frameworks and rpath
    goal: A package links a library the way its own build does, each new key a grant that fails closed.
    verification: node tests/run.js link && node tests/run.js ffi && node tests/run.js manifest && node tests/run.js c-import && node scripts/security-scope.mjs && npm run check && npm run lint
    issue: 2802
    todos:
      - id: s11-manifest
        content: Parse the new keys in manifestLink at src/driver/manifest.ts:589, treating unknown keys and out-of-package paths as grants — see WP99 S11
        status: pending
      - id: s11-build
        content: Pass them through src/compile.ts and scripts/build.sh for the native profiles — see WP99 S11
        status: pending
      - id: s11-grants
        content: Add dependency-grant diagnostics with tests/link negatives for each key — see WP99 S11
        status: pending
      - id: s11-docs
        content: Update the guide, docs/security/package-link.md and its index row — see WP99 S11
        status: pending
  - id: s12-build-imports
    title: WP99 S12 — the build generates c modules from the headers named in nish.cImports
    goal: A program imports a C library as a c module that the build generates from the real header, per target, so its declarations always match what it links.
    verification: node tests/run.js c-import && node tests/run.js link && node tests/run.js ffi && node tests/run.js manifest && node scripts/security-scope.mjs && npm run check && npm run lint
    issue: 2803
    todos:
      - id: s12-manifest
        content: Parse nish.cImports in src/driver/manifest.ts, each entry a grant that fails closed — see WP99 S12
        status: pending
      - id: s12-resolve
        content: Resolve c-prefixed import specifiers in the module loader to the generated module — see WP99 S12
        status: pending
      - id: s12-cache
        content: Generate into .nish/c per target, keyed on the hash of every file clang read plus flags, target, clang and compiler versions — see WP99 S12
        status: pending
      - id: s12-overrides
        content: Check every override against the header type it refines, refusing one that changes the ABI — see WP99 S12
        status: pending
      - id: s12-header-facts
        content: Read every memory fact from header annotations only, taking the annotation and ownership strings from clang's text AST dump because its JSON dump leaves them out, and refuse the buffer, nonnull, nullable and owned override keys, moving runtime/gfx/nish-gfx.overrides.json and the tests/c-import overrides into their headers — see WP99 S12
        status: pending
      - id: s12-sync
        content: Add nish c-import --sync writing the modules and a tsconfig paths entry for tsc and editors — see WP99 S12
        status: pending
      - id: s12-tests-docs
        content: Add tests/link cases, a guide page, LANGUAGE.md rule and docs/security/c-import.md rows — see WP99 S12
        status: pending
  - id: s23-reviewed-annotations
    title: WP99 S23 — Nish ships reviewed annotations for libc, zlib, sqlite and OpenSSL
    goal: A program passes a buffer, a string or null straight to a common C library, with no copy and no C file, because Nish states and reviews the facts that library's header leaves out.
    verification: node tests/run.js c-annotations && node tests/run.js c-import && node tests/run.js link && node tests/run.js ffi && node tests/run.js wasi && node tests/run.js performance && node tests/run.js ci-scope && node tests/run.js third-party-licence && node scripts/security-scope.mjs && npm run check && npm run lint
    issue: 3834
    todos:
      - id: s23-load
        content: Read the runtime/c-annotations file of each header the module binds after the installed one, only when that header came from the system or pkgConfig include path or is the vendored sqlite3.h, and add it to the cache key — see WP99 S23
        status: pending
      - id: s23-check
        content: Refuse an annotation whose prototype clang rejects, and one that disagrees with the installed header's own; skip a function the installed header does not declare, clang's implicit builtin declaration not counting as one — see WP99 S23
        status: pending
      - id: s23-count-pointer
        content: Read a count behind a pointer, nish:size(*n), as WP66 S5's count held in an out class, and accept a signed i32 or i64 count in foreignCountWidth and foreignCountValue, stopping on a negative one before C runs, with NL2812 and its pinned negative updated — see WP99 S23
        status: pending
      - id: s23-apart
        content: Add nish:apart(p), and stop with ffi-overlap before C runs when the two buffers share storage, with its row in LANGUAGE.md's panic table — see WP99 S23
        status: pending
      - id: s23-libc-zlib
        content: Write and review the libc and zlib annotations, each fact with the documentation it rests on — see WP99 S23
        status: pending
      - id: s23-sqlite-openssl
        content: Write and review the sqlite and OpenSSL annotations, each fact with the documentation it rests on — see WP99 S23
        status: pending
      - id: s23-tests
        content: Add the c-annotations section, a tests/link round trip per library, a negative per refusal, and the survey's before and after counts for zlib.h and sqlite3.h — see WP99 S23
        status: pending
      - id: s23-ci
        content: Install zlib1g-dev and libssl-dev in the test job of .github/workflows/ci.yml, check the libc prototypes in a macOS job, and give scripts/ci-scope.mjs what those jobs read — see WP99 S23
        status: pending
      - id: s23-record-docs
        content: Add docs/security/c-annotations.md with a row per annotated function and its index row, make scripts/security-scope.mjs cover runtime/c-annotations, and update the c-import guide page and LANGUAGE.md — see WP99 S23
        status: pending
  - id: s24-owned-out
    title: WP99 S24 — a handle C returns through a pointer argument becomes a handle class, for sqlite and any header that marks it
    goal: A program opens an sqlite connection and its statements from the generated module, reads why an open failed, and cannot leak or double-close either, with no hand-written C.
    verification: node tests/run.js c-annotations && node tests/run.js c-import && node tests/run.js link && node tests/run.js ffi && node tests/run.js wasi && node tests/run.js performance && node tests/run.js ci-scope && node scripts/security-scope.mjs && npm run check && npm run lint
    issue: 3860
    todos:
      - id: s24-owns
        content: Read nish:owns(T) on a T ** parameter in c-import, pair it with ownership_takes(T, n) under S9's one-maker and one-closer rules, and list each shape that stays unbound with its reason — see WP99 S24
        status: pending
      - id: s24-constructor
        content: Generate the companion C function that returns the handle and stores the C result, and the handle class whose constructor calls it, with a readonly status and any lent handle as a constructor parameter, for makers that return their handle too — see WP99 S24
        status: pending
      - id: s24-null-args
        content: Pass NULL for a _Nullable constructor parameter the class cannot take, and name each one left out in the class comment and in c-import's output — see WP99 S24
        status: pending
      - id: s24-lend
        content: Let a declare function of a generated c module take a handle class, crossing as its pointer after a null check, and bind through it every lending function that cannot be a method — see WP99 S24
        status: pending
      - id: s24-ptr-private
        content: Refuse a read of a generated handle class's ptr outside its own c module, naming the function that takes the handle — see WP99 S24
        status: pending
      - id: s24-reviewed-type
        content: Bind a library function that takes or returns a handle type of Nish's annotation files only when the file repeats its prototype, leaving a package's own C functions to S9's rule — see WP99 S24
        status: pending
      - id: s24-literal-size
        content: Accept a whole number in nish:size and nish:count as the least size a buffer may have, checked before C runs — see WP99 S24
        status: pending
      - id: s24-sqlite-openssl
        content: Write and review the annotations of the functions in the stage's table for sqlite3, sqlite3_stmt and EVP_MD_CTX, and move S23's tests to the class — see WP99 S24
        status: pending
      - id: s24-tests
        content: Add the sqlite and digest round trips, run under AddressSanitizer with leak detection, a c-import case per shape, a negative per refusal, and the survey's sqlite3.h count — see WP99 S24
        status: pending
      - id: s24-docs
        content: Update the c-import guide page, LANGUAGE.md's handle-class and calling-C rules, and the rows of docs/security/c-import.md and c-annotations.md — see WP99 S24
        status: pending
  - id: s13-generated-only
    title: WP99 S13 — C is reached only through generated c modules; a hand-written C declaration is refused
    goal: Every declaration of a C function, struct or global comes from a header the build parsed, with no escape hatch, closing the declaration-versus-header trust gap.
    verification: node tests/run.js c-import && node tests/run.js link && node tests/run.js wasi && node tests/run.js sqlite && node tests/nish-cmp.js && npm run check && npm run lint
    issue: 2804
    todos:
      - id: s13-headers
        content: Write headers for the runtime units std binds without one (nishsqlite, nishshm, nishpki, nishdns, wasm32 host imports) under runtime, and for the C beside each bench that declares it by hand — see WP99 S13
        status: pending
      - id: s13-std
        content: Move every hand-written C declaration in std (sqlite.ts, sync/shm.ts, gpu/sys.ts, gfx.ts, crypto/pki-roots-host.windows.ts, net/dns-host.windows.ts) and in bench to c modules — see WP99 S13
        status: pending
      - id: s13-tests
        content: Give every tests/cases FFI program a header fixture and a c import — see WP99 S13
        status: pending
      - id: s13-parity
        content: Bind every C function, struct and global the repository declares by hand through a c module, callbacks and hand-flattened unions and bitfields included, with the same type or the shim or copy route S13 names, and list any that cannot be before the refusal lands — see WP99 S13
        status: pending
      - id: s13-refuse
        content: Refuse a declare function, declare class or declare const binding C outside a generated module, with a new NL code and tests/link negative — see WP99 S13
        status: pending
      - id: s13-nish-cmp-docs
        content: Add file exit DECLARED entries for flipped corpus programs and rewrite LANGUAGE.md calling-c, the guide and WP27, WP53, WP66 — see WP99 S13
        status: pending
  - id: s4-buffers
    title: WP99 S4 — i8, i16, i64, u64 and f64 buffers, nullable buffers and string arrays at the C boundary
    goal: Every numeric element type crosses as a buffer, T[] | null passes NULL, and readonly string[] crosses as a NUL-checked char **.
    verification: node tests/run.js ffi && node tests/run.js c-import && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    issue: 2795
    todos:
      - id: s4-numeric
        content: Accept the new element types in checkForeignSignature at src/checker/declarations.ts:740 and their CountedBy pairs — see WP99 S4
        status: pending
      - id: s4-nullable
        content: Accept T[] | null as a buffer that passes NULL with count 0 — see WP99 S4
        status: pending
      - id: s4-argv
        content: Lower readonly string[] to an arena char ** with a NUL check per element and a NULL terminator — see WP99 S4
        status: pending
      - id: s4-tests-docs
        content: Add round trips and negatives per shape, c-import reading the new element types from the count annotations of a header or of S23 (D11), LANGUAGE.md and guide updates — see WP99 S4
        status: pending
  - id: s10-callbacks-stored
    title: WP99 S10 — stored callbacks with typed user data, function-pointer fields, and calling a C function pointer
    goal: C may keep a Nish callback with its context, a declare class may hold function pointers, and Nish may call a function pointer C hands it.
    verification: node tests/run.js ffi && node tests/run.js abi-conformance && node tests/run.js c-import && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint
    related: [1997, 2409]
    issue: 2801
    todos:
      - id: s10-stored
        content: Accept a stored callback with a typed context through a registration handle whose dispose frees the entry, bound by c-import from the nish:keeps annotation — see WP99 S10
        status: pending
      - id: s10-fields
        content: Allow function-pointer fields in a declare class and bind them in c-import — see WP99 S10
        status: pending
      - id: s10-cfn
        content: Add a CFn type to call a C function pointer from Nish, and bind a function-pointer result or out value to it in c-import — see WP99 S10
        status: pending
      - id: s10-tests-docs
        content: Add expat and sqlite3_exec round trips, negatives, LANGUAGE.md, guide and security updates, and nish:keeps on S23's sqlite registrations with their rows in docs/security/c-annotations.md — see WP99 S10
        status: pending
  - id: s14-lib-output
    title: WP99 S14 — nish build --lib static or shared, a panic hook at exports, and a thread-mode check
    goal: A C host links a Nish .a, .so or .dylib, sees only its exports, is told when its NISH_THREADS setting differs, and gets a panic hook before abort.
    verification: node tests/run.js interop && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js guide && npm run check && npm run lint
    issue: 2805
    todos:
      - id: s14-profile
        content: Add --lib static|shared to the CLI and scripts/build.sh with hidden visibility except exports and nish_ entry points — see WP99 S14
        status: pending
      - id: s14-init
        content: Record NISH_THREADS and an ABI version in the header and check both in nish_init — see WP99 S14
        status: pending
      - id: s14-panic
        content: Add the D5 panic policy to runtime/runtime.c at nish_panic_claim with its budget row — see WP99 S14
        status: pending
      - id: s14-tests-docs
        content: Add C hosts linking each output, a panic-hook check, guide and security updates — see WP99 S14
        status: pending
  - id: s15-header-coverage
    title: WP99 S15 — the C header writes enums, handle classes and declare class structs
    goal: An export whose types are numeric enums, handle classes or `declare class` structs is in the emitted C header, with none skipped or refused for that type.
    verification: node tests/run.js interop && node tests/run.js export && node tests/run.js enum && node tests/run.js handle && node tests/run.js link && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint
    related: [1948]
    issue: 2806
    todos:
      - id: s15-enums
        content: Write numeric enums as C enums with an int32_t typedef in src/interop/abi.ts — see WP99 S15
        status: pending
      - id: s15-handles
        content: Write handle classes as opaque pointers with a generated free that runs dispose — see WP99 S15
        status: pending
      - id: s15-structs
        content: Accept declare class structs at an export and write definitions that match computeLayout, with a _Static_assert on the size and on each offset — see WP99 S15
        status: pending
      - id: s15-tests-docs
        content: Compile a C host against each new shape and update the interop guide — see WP99 S15
        status: pending
  - id: s16-rust
    title: WP99 S16 — emit-rust bindings and a cargo build fragment, and Rust static libraries in a Nish program
    goal: A cargo project calls a Nish library through safe generated bindings, and a Nish program links a Rust staticlib.
    verification: node tests/run.js rust && node tests/run.js interop && npm run check && npm run lint
    issue: 2807
    todos:
      - id: s16-emit
        content: Add --emit-rust writing extern blocks, repr(C) types, Drop-owning handles and safe wrappers — see WP99 S16
        status: pending
      - id: s16-cargo
        content: Generate the build.rs fragment that runs nish build --lib static and prints its link lines — see WP99 S16
        status: pending
      - id: s16-into-nish
        content: Add a tests/link case linking a Rust staticlib through staticLibraries and its cbindgen header through c-import — see WP99 S16
        status: pending
      - id: s16-ci-docs
        content: Add the D7 Rust toolchain to one CI job and a Rust page to the guide — see WP99 S16
        status: pending
  - id: s17-cross-lto
    title: WP99 S17 — cross-language LTO with Rust and C, measured
    goal: A call-heavy boundary bench is measured with and without cross-language LTO and the result, gain or none, is recorded.
    verification: node bench/run.mjs --instructions --check && node tests/run.js rust && npm run check && npm run lint
    related: [2465]
    issue: 2808
    todos:
      - id: s17-bitcode
        content: Emit bitcode a linker plugin can take beside rustc and clang -flto output — see WP99 S17
        status: pending
      - id: s17-bench
        content: Add a boundary bench and record its runs in docs/BENCHMARKS.md with the commit — see WP99 S17
        status: pending
  - id: s18-hpp
    title: WP99 S18 — emit-hpp, a C++ header with RAII handles and std::expected results
    goal: A C++17 or C++23 host uses a Nish library through idiomatic types without touching the C header.
    verification: node tests/run.js interop && node tests/run.js hpp && npm run check && npm run lint
    issue: 2809
    todos:
      - id: s18-emit
        content: Add --emit-hpp writing a namespace, move-only handle classes, std::expected or nish::result, string_view and span — see WP99 S18
        status: pending
      - id: s18-tests-docs
        content: Compile hosts with clang++ -std=c++17 and -std=c++23 against it and add the guide section — see WP99 S18
        status: pending
  - id: s19-cpp-import
    title: WP99 S19 — c-import reads a C++ header through a generated extern C shim
    goal: A C++ library's free functions and non-template classes are callable from Nish, with exceptions stopped at the shim.
    verification: node tests/run.js c-import && node tests/run.js link && npm run check && npm run lint
    issue: 2810
    todos:
      - id: s19-shim
        content: Add --lang c++ to c-import writing a noexcept extern C shim per function, method, constructor and destructor — see WP99 S19
        status: pending
      - id: s19-exceptions
        content: Apply the D8 exception rule in every wrapper with a test throwing through it — see WP99 S19
        status: pending
      - id: s19-cpp-sources
        content: Accept .cpp and .cc in nish.link sources, compiled with clang++ and linking the C++ standard library — see WP99 S19
        status: pending
      - id: s19-docs
        content: Update the c-import guide, the security record and the not-bound reasons for the subset — see WP99 S19
        status: pending
  - id: s26-header-callbacks-unions
    title: WP99 S26 — callback parameters and discriminated unions at an export, in the C, C++ and Rust bindings
    goal: An export that takes a C function pointer or a discriminated union is callable from C, C++ and Rust through the emitted bindings.
    verification: node tests/run.js interop && node tests/run.js export && node tests/run.js hpp && node tests/run.js rust && node tests/run.js link && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint
    issue: 4253
    todos:
      - id: s26-callbacks
        content: Write an export's C function pointer parameter as a function-pointer type in the C header, the .hpp and the Rust bindings — see WP99 S26
        status: pending
      - id: s26-unions
        content: Write a discriminated union at an export as a tag beside a union of the variants' fields, copied both ways — see WP99 S26
        status: pending
      - id: s26-tests-docs
        content: Call each shape from a C, a C++ and a Rust host, rewrite the NL4009 negative and update the interop guide — see WP99 S26
        status: pending
  - id: s20-conformance-ci
    title: WP99 S20 — the ABI conformance harness on aarch64 Linux, Apple arm64 and wasm32
    goal: Every shape S5 to S10 adds is proved against clang on each target CI has.
    verification: node tests/run.js abi-conformance && npm run check && npm run lint
    issue: 2811
    todos:
      - id: s20-ci
        content: Run the abi-conformance section on ubuntu-24.04-arm and macos-latest jobs in .github/workflows/ci.yml with a scripts/ci-scope.mjs lane — see WP99 S20
        status: pending
      - id: s20-wasm
        content: Prove the wasm32 basic C ABI shapes against clang --target=wasm32-wasi — see WP99 S20
        status: pending
  - id: s21-typed-wrapper
    title: WP99 S21 — c-import generates a typed wrapper layer with Result errors, out-parameters as results, handle methods and factories
    goal: A program imports c-name and gets idiomatic Nish (camelCase names, Result errors, out-parameters returned, methods on handle classes, factories, a child that cannot outlive its parent), while c-name/sys stays the exact header mirror the compiler checks.
    verification: node tests/run.js c-import && node tests/run.js link && npm run check && npm run lint && npm run lint:dead
    issue: 2818
    todos:
      - id: s21-layers
        content: Split the generated output into the c-name/sys mirror and the c-name wrapper that imports it, both in the .nish/c cache — see WP99 S21
        status: pending
      - id: s21-errors
        content: Add the errors override key and wrap a status-code, negative-errno, NULL or false failure into a Result with a generated error enum — see WP99 S21
        status: pending
      - id: s21-functions
        content: Add the functions override key with self, factory, returns and name entries, each checked against the header type, and refuse a memory claim in it — see WP99 S21
        status: pending
      - id: s21-methods
        content: Generate a method on the handle class for every function whose self parameter is that handle, and a top-level factory for every constructor — see WP99 S21
        status: pending
      - id: s21-factory-result
        content: Let a generated wrapper's factory bind the handle it opens, test status and opened, and return it as Ok or close it and return Err, refused outside a generated module — see WP99 S21
        status: pending
      - id: s21-child-lifetime
        content: Generate each child factory with its parent as a lent parameter, so S22's rule ties them — see WP99 S21
        status: pending
      - id: s21-string-len
        content: Pass a string as a pointer and byte length to a (const char *, size_t) pair the header annotates nish-string with its length, for C length APIs and Rust str — see WP99 S21
        status: pending
      - id: s21-suggest
        content: Add nish c-import --suggest, which lists the annotations a header lacks and drafts them as a header patch for the library, never as build input — see WP99 S21
        status: pending
      - id: s21-cpp-rust
        content: Apply the wrapper layer to S19's C++ shims (default arguments, overload suffixes) and to cbindgen headers of Rust crates (Result-shaped enums) — see WP99 S21
        status: pending
      - id: s21-docs
        content: Write the guide page on the wrapper layer and the c-import.md security rows with the checks that fail without them — see WP99 S21
        status: pending
---

# WP99 — first-class C, C++ and Rust interop

## Context

Nish calls C and is called from C, but measured against real headers it falls short. `nish c-import` binds 78 of `zlib.h`'s declarations and leaves 12 out, binds 39 of `expat.h`'s and leaves 36 out, binds nothing from the umbrella header `lzma.h`, and fails on `pcre2.h` and `openssl/evp.h`. Nish cannot be built as a library a C, C++ or Rust host links, and neither C++ nor Rust has a route of its own. The measured corpus, today's boundary and the full design are in [docs/wp99-native-interop.md](../../docs/wp99-native-interop.md). Callbacks during a call are WP66 S6 ([#1997](https://github.com/amritk/nish/issues/1997)), which this plan does not repeat. S10 builds on it.

## Approach

- **Measure first.** S0 makes the coverage survey a command, and every stage states how far it moved the bound count.
- **Each stage is one PR**, ordered by dependency and by how much of the corpus it unlocks (design note §8).
- **The best C interop, and no way to write it wrong.** Decided by the owner on 2026-12-22: nothing a real C header needs is dropped to keep the language small. Variadic calls (S7) and C globals, writes included (S8), stay in full. What keeps them safe is where a declaration comes from, not a narrower feature, so the two stages that close the holes move up. S22 is first of the open stages. S13 follows S12 once c-import can bind everything a program declares by hand today, callbacks and hand-flattened unions and bitfields included: S2, S5, S6, S7, S8, S9, S25, S11, S12, S23, S24, then S13. S4 and S10 come after it and reach a program only through generated modules. C++ and Rust do not wait for that order: S19 follows S25, S15 is built beside it, S18 follows S15, and S16 follows all three (decided by the owner on 2026-12-27, [Decisions](#decisions)).
- **ABI by computation.** clang lowers by-value aggregates in its frontend, so Nish classifies them itself (S5), and a conformance harness against clang-compiled C proves every shape (S5, extended through S10 and run on every CI target in S20).
- **Every link-time key is a grant that fails closed**, and a dependency's is asked of the root package (S11, S16, S19).
- **C only through generated code.** The build generates each C library's module from its real header (S12), and from S13 a hand-written C declaration is refused, so a signature can never drift from what is linked (D9).
- **Decisions D1 to D9 are settled** (design note §9), and each answer is written into the stage that needs it. D10 is settled too: a child handle is kept from outliving its parent by a compile-time rule (S22), with no runtime fallback.
- **D11 is settled: a fact about memory comes only from the library's own header, or from the annotations Nish ships and reviews for libc, zlib, sqlite and OpenSSL** (S12, S23). Lengths, ownership, nullability, out-pointer extents, union tags and NUL-terminated results are read from annotations clang keeps; the overrides file says only names and wrapper shape, and a memory claim in it is refused. A function whose facts neither states binds opaque, never on a guess.

## WP99 S0 — a c-import coverage survey over a fixed header corpus

`scripts/interop-survey.mjs` runs the built `nish c-import` over a corpus of system headers: `zlib.h`, `png.h`, `sqlite3.h`, `expat.h`, `lzma.h`, `pcre2.h`, `yaml.h`, `ncurses.h`, `openssl/sha.h` and `openssl/evp.h`. A header that is not installed is listed as skipped. It prints a table per header: bound functions, then the Not bound entries grouped by reason, with each backticked name replaced so reasons group. System headers differ between machines, so the CI check covers only vendored input: `runtime/sqlite/sqlite3.h`, plus a fixture header in `tests/c-import/` holding one declaration per shape later stages bind. A `tests/run.js` check fails when either's bound count falls below its pinned number. Each later stage raises the pin and records the new run in the design note's §3.

## WP99 S1 — c-import takes -I, -D and --std, follows an umbrella header, and fits large ASTs

**Owns:** `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`

**Merges after:** none

`dumpAst` (`src/tools/c-import/c-import.ts:1212`) and the `-E -dD` run (`:2307`) pass clang only the target and `-x c`. Add these:

- `-I <dir>`, `-D <name[=value]>` and `--std <c11|c17|…>`, passed to every clang run and recorded in the module's header comment, so a regeneration is reproducible;
- `--include <prefix>`, which binds declarations whose file lies under the prefix, not only the named file's (the `lzma.h` case);
- filtering of the AST dump to the bound files, so `openssl/evp.h`, whose dump is over 16 MiB, imports; the cap becomes `--max-ast-bytes`.

Only the flags exist after this stage. S12 makes c-import read the `includeDirs` and `defines` a package's `nish.link` names. Tests: a `tests/c-import` case per flag, including one where `pcre2.h` is absent and the same macro guard is reproduced by the fixture. Record: `docs/security/c-import.md`, because `-I` widens what clang may read.

## WP99 S2 — i8 and i16, and c-import maps signed char, short, _Bool and plain char

**Owns:** `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/checker/**`, `src/codegen/**`, `src/analysis/**`, `src/features/**`, `src/emit-ts/**`, `src/capabilities/**`, `runtime/nish.d.ts`, `tests/ffi-*.js`, `tests/cases/*ffi*`, `tests/link/ffi*/**`, `src/interop/abi.ts`, `src/interop/napi.ts`, `src/interop/wasm.ts`, `src/portability/**`, `runtime/nish.mjs`, `docs/guide/language/types.md`, `tests/link/struct_reach_fnref/**`, `tests/link/struct_reach_ranged/**`, `tests/cases/ui_bind_dirty/expected.ll`, `tests/cases/ui_bind_scopes/expected.ll`, `tests/cases/ui_bind_setters/expected.ll`, `tests/cases/ui_scenario_hud/expected.ll`, `tests/cases/ui_scenario_input/expected.ll`, `tests/cases/ui_scenario_list/expected.ll`, `tests/cases/ui_scenario_theme/expected.ll`, `tests/cases/ui_app_events/expected.ll`, `tests/cases/ui_app_frame/expected.ll`, `tests/cases/signals_depth/expected.ll`, `tests/cases/signals_effects/expected.ll`, `tests/cases/signals_graph/expected.ll`, `tests/cases/signals_upstream/expected.ll`, `tests/cases/reject_decl_sweep_together.err`, `tests/cases/reject_toi32_string.err`, `tests/cases/reject_type_keyof.err`, `tests/cases/reject_type_keyof_constraint.err`, `tests/cases/reject_type_keyof_negative.err`, `tests/cases/reject_type_keyof_template.err`, `tests/cases/reject_u_conversion_arg.err`, `tests/cases/reject_unsafe_type.err`, `tests/wordings/nl2038_keyof_type.err`, `tests/wordings/nl2455_unchecked_receiver.err`, `tests/self/goldens/types.txt`, `tests/fix/port-*small-signed*`, `tests/emit-ts/numbers/overflow-small-signed*`

**Merges after:** S1, S3, S8

WP66 D4 left `signed char` and `short` refused, because adding the types is a language change. This stage is that change: `i8` and `i16` in `src/checker/types.ts`, with these:

- checked arithmetic, and `toI8` and `toI16`;
- `signext` on a foreign parameter or result, as `zeroext` is for `u8` and `u16` (`foreignExtended`, `src/codegen/emit.ts:2854`).

c-import maps `signed char` and `short` to them, `_Bool` and `bool` to `boolean`, and plain `char` by target: signed on x86-64 Linux and Apple arm64, unsigned on aarch64 Linux. A module records the signedness it assumed, and a build for a target with the other refuses it. It is a construct, so it ships the full checklist in `docs/ARCHITECTURE.md` → "How to add a construct". The interop writers (`src/interop/abi.ts`, `napi.ts`, `wasm.ts`) have an arm per integer type, so each gains the two, with a test. The nish-cmp corpus is checked for IR moves.

## WP99 S3 — readCBytes and writeCBytes in nish:unsafe

**Owns:** `src/checker/builtins.ts`, `src/codegen/builtins.ts`, `src/codegen/strings.ts`, `src/analysis/attributes.ts`, `src/analysis/bounds.ts`, `src/emit-ts/**`, `src/checker/nish-modules.ts`, `runtime/nish.d.ts`, `src/analysis/panics.ts`, `src/analysis/escape.ts`

**Merges after:** none

`readCBytes(p: CPtr, n: i32): u8[]` copies `n` bytes from `p` into a new array. `writeCBytes(p: CPtr, src: readonly u8[]): void` copies the array's bytes to `p`. Both charge `ffi` like `readCString` (`src/checker/builtins.ts:1101`, emitted at `src/codegen/builtins.ts:974`). Declare both in `runtime/nish.d.ts` with `@param` and `@returns`, and regenerate `docs/reference/`. Tests: round trips against a C helper, and a `--deny ffi` negative.

The names take `readCString`'s `C`: `writeBytes` is already `nish:io`'s write of a byte range to stdout (`runtime/nish.d.ts:1214`), and one name with two meanings in two modules is a second spelling a reader has to disambiguate by import.

### Decided — the count's type and what a bad one does

Decided on #2794: `n: i32`, through `new Array`'s existing `array-length` site. A negative `n` is the only panic, and `src/analysis/bounds.ts` discharges it under a guard (#2303). There is no new panic kind and no `Result`. A caller holding a `u64` from C narrows it with `toI32`.

## WP99 S4 — i8, i16, i64, u64 and f64 buffers, nullable buffers and string arrays at the C boundary

**Owns:** `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/checker/**`, `src/codegen/**`, `src/analysis/**`, `src/features/**`, `src/emit-ts/**`, `src/capabilities/**`, `runtime/nish.d.ts`, `tests/ffi-*.js`, `tests/cases/*ffi*`, `tests/link/ffi*/**`

**Merges after:** S2, S9, S13, S22

Today's buffers are `u8[]` `u16[]` `u32[]` `i32[]` `f32[]` (`isForeignBuffer`, `src/checker/types.ts:104`). This stage adds `i8[]` `i16[]` `i64[]` `u64[]` `f64[]`, each with its `CountedBy` pair. It also adds these:

- `T[] | null`, which passes `NULL` with a count of 0;
- `readonly string[]`, which becomes an arena-allocated `char **`. Each element is NUL-checked (`ffi-nul`) and the array ends with `NULL`, the `argv` and `execv` shape.

A buffer result stays refused (design note §6.2). c-import binds the new element types where the header, or S23's annotations for it, pairs the pointer with its count (`nish:count(n)` or `nish:size(n)`, D11 in S12), and `readonly string[]` where it marks a `char *const *` parameter `nish:strings`, an array C reads up to its `NULL`; an override can do neither. Tests: a round trip per type, and negatives for a mutable `string[]` and a nullable `readonly` misuse.

## WP99 S5 — structs passed and returned by value, classified per target C ABI, with a conformance harness

**Owns:** `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/checker/**`, `src/codegen/**`, `src/analysis/**`, `src/features/**`, `src/emit-ts/**`, `src/capabilities/**`, `runtime/nish.d.ts`, `tests/ffi-*.js`, `tests/cases/*ffi*`, `tests/link/ffi*/**`, `tests/abi-conformance/**`

**Merges after:** S2, S22, S25

A `declare class` parameter is a pointer today. By value is spelled `ByValue<T>` (D2, decided): a global type in `runtime/nish.d.ts` beside `CPtr` and `CountedBy`, not in `nish:unsafe`, because a by-value crossing copies the fields and leaves no pointer, alias or lifetime to misuse. A `ByValue<T>` result is a Nish-owned copy, so NL2742 (`reject_ffi_struct_return`) stays only for the bare `T` return, and its message names `ByValue<T>`. NL2742 has no `tests/link` negative today (only the reference page's message), so this stage adds one with its `expected.err` for the bare `T` return. A new `src/codegen/c-abi.ts` classifies `T` for these ABIs:

- SysV x86-64: eightbytes INTEGER or SSE, MEMORY above 16 bytes, `sret` for a MEMORY result;
- AAPCS64: HFA/HVA of up to four members in vector registers, indirect above 16 bytes;
- Apple arm64: AAPCS64 with its differences;
- wasm32: a single scalar is passed directly, everything else indirectly.

The emitter coerces arguments and results through the class (`src/codegen/emit.ts` call and declare paths). The harness is a new `tests/run.js` section, `abi-conformance`. For each shape it generates a C file that defines `echo_<shape>` and `sum_<shape>` and a Nish file that calls them, builds both with clang and nish, and compares the output. These shapes:

- `{i8,i8}`, `{f32,f32}`, `{f64×4}` (HFA), `{i64,f64}`, `{u8×3}`;
- 24-byte and 40-byte structs;
- a struct with an array field.

c-import writes the by-value spelling where a C signature has a struct type (`expat.h`'s by-value result). Cookbook entries show the lowered IR for x86-64 and aarch64.

## WP99 S6 — unions, bitfields, packed and aligned structs, anonymous nested members

**Owns:** `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/checker/**`, `src/codegen/**`, `src/analysis/**`, `src/features/**`, `src/emit-ts/**`, `src/capabilities/**`, `runtime/nish.d.ts`, `tests/ffi-*.js`, `tests/cases/*ffi*`, `tests/link/ffi*/**`, `tests/abi-conformance/**`

**Merges after:** S5; outside this plan: any open WP60 PR editing `src/checker/structs.ts`

**Unions (D3, decided; its tag source fixed by D11).** A C union becomes a regular Nish [discriminated union](../../docs/LANGUAGE.md#discriminated-unions) when its header names the sibling tag field and the value that selects each member. Which member is live is a fact about memory, so it comes from the header, never from the overrides (D11, S12):

```c
union {
  struct yaml_scalar_s scalar __attribute__((annotate("nish:tag(type, YAML_SCALAR_EVENT)")));
  struct yaml_alias_s alias __attribute__((annotate("nish:tag(type, YAML_ALIAS_EVENT)")));
} data;
```

c-import writes one variant class per member, led by the tag as an enum member type, and the field as their union, so `switch (e.kind)` narrows it. The C layout (tag beside overlapping inline storage) is not Nish's (a pointer to a variant with an `i32` tag first), so the crossing copies, choosing the variant by the tag, in both directions. A tag value with no mapping is a panic site in `src/analysis/panics.ts`, never a guess. A union whose header names no tag (libyaml's does not today) binds only its pointer-free members, each as a copying accessor, with an enum member's value range-checked on read; a member holding a pointer is not bound, with a diagnostic and a `tests/link` negative. In the layout the union's storage has the largest member's size and the strictest alignment.

`computeLayout` (`src/checker/structs.ts:219`) reads `CPacked` (alignment 1) and `CAligned<N>` (alignment raised to `N`), which only c-import writes under D9.

A bitfield becomes an accessor property that masks and shifts on read and write. Its offsets are clang's (c-import reads `FieldDecl` bit offsets), and a hand-written one follows the Itanium rule. That replaces the refusal `tests/link/ffi_array_field_bitfield` pins. Anonymous nested structs and unions are flattened into the parent at their offsets. The harness gains a tagged union, an untagged plain-data union, a packed struct, a bitfield struct and an over-aligned struct. Passing any of these by value goes through S5's classifier.

## WP99 S7 — variadic C calls, and the fixed-arity declaration of a variadic refused

**Owns:** `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/checker/**`, `src/codegen/**`, `src/analysis/**`, `src/features/**`, `src/emit-ts/**`, `src/capabilities/**`, `runtime/nish.d.ts`, `tests/ffi-*.js`, `tests/cases/*ffi*`, `tests/link/ffi*/**`, `tests/abi-conformance/**`, `src/syntax/**`

**Merges after:** S5, S6

The parser and checker first accept a rest parameter in a `declare function` that binds C. The call is spelled as D4 decided: `declare function printf(fmt: string, ...args: CVarArg[]): i32`, written by c-import from the header's `...`. `CVarArg` is a global type in `runtime/nish.d.ts` standing for `i32 | i64 | u32 | u64 | f64 | string | CPtr`, which the checker accepts only as a variadic rest element; it is not a general scalar union, which Nish refuses (`reject_union_untagged_scalar`). Each argument's static type picks its promotion: `boolean`, `u8` and `u16` widen to `i32`, and `f32` is refused so the user writes the conversion. The call is emitted against a `(ptr, ...)` LLVM function type, so the backend places the variadic part correctly on Apple arm64.

A fixed-arity declaration of a name c-import saw as variadic, or that `src/capabilities/c-symbols.ts` lists as a variadic libc function, gets a new diagnostic code with a `tests/link` negative. It is a breaking change: per D4, the commit is `feat!`, and `tests/nish-cmp.js` gains `file: "exit"` entries for each flipped program. Grep `docs/wp*.md` and `tests/**` for the old rule's wording. `va_list` stays refused. Record the property in `docs/security/c-import.md`.

**Decided by the owner on 2026-12-22: calls stay in this stage.** Refusing the fixed-arity declaration alone would leave `open`, `fcntl`, `ioctl`, `curl_easy_setopt` and `sqlite3_config` reachable only through a C file the user writes.

**Format strings.** A wrong `%s` is a read through a bad pointer, and the type of each argument is known here, so the call is checked. For a function whose header carries `__attribute__((format(printf, m, n)))`, the format must be a string literal, and each conversion must match its argument's promoted type: `%d` takes an `i32`, `%u` a `u32`, `%lld` an `i64`, `%f` an `f64`, `%s` a `string`, `%p` a `CPtr`. The rest follow C's promotions:

| Conversion | Argument |
| --- | --- |
| `%d`, `%i`, `%c`, and with `hh` or `h` | `i32` |
| `%u`, `%x`, `%X`, `%o`, and with `hh` or `h` | `u32` |
| the same with `ll` or `j` | `i64` or `u64` |
| the same with `l`, `z` or `t` | the 32- or 64-bit type the target's data model gives |
| `%f`, `%e`, `%g`, `%a` and their capitals | `f64` |
| `%s` | `string` |
| `%p` | `CPtr` |
| `%%` | none |

A C `char *` result is a `CPtr | null`, and `%s` refuses it with a message naming `readCString`, which is where the NULL is dealt with. `%n`, `%ls`, `%lc`, an `L` length, a conversion not in the table, a `*` width with no `i32`, too few or too many arguments, and a format that is not a literal are refused with a diagnostic naming the conversion.  The attribute is read from the header clang parsed. clang 18's JSON AST gives a `FormatAttr` its source range but not its indices, which the text `-ast-dump` prints, so c-import reads them from one of the two. clang adds the attribute itself to the libc functions it knows, `printf` and `sscanf` among them.

**A variadic C writes through.** A Nish string is immutable, and `scanf("%s", s)` would write into it. So a variadic argument of a `format(scanf, …)` function may be a `CPtr` only, with a negative for a `string`. A variadic with no attribute (`fcntl`, `curl_easy_setopt`, `curl_easy_getinfo`) gets neither check, because nothing in its header says what it does with an argument: its arguments are held to `CVarArg` only. `docs/security/c-import.md` records that as an open finding, with a `string` passed to a function that writes through it as the example.

## WP99 S8 — C global variables through declare const and declare let

**Owns:** `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/checker/declarations.ts`, `src/checker/symbols.ts`, `src/checker/program.ts`, `src/checker/assignment.ts`, `src/checker/checker.ts`, `src/checker/statements.ts`, `src/checker/expressions.ts`, `src/checker/context.ts`, `src/checker/constants.ts`, `src/driver/compilation.ts`, `src/contracts/**`, `src/portability/**`, `src/codegen/emit.ts`, `src/features/module-storage/**`, `src/capabilities/**`, `tests/ffi-*.js`, `tests/cases/*ffi*`, `tests/link/ffi*/**`, `src/syntax/**`, `src/analysis/**`, `src/emit-ts/**`

**Merges after:** S1, S3, S14 (both edit `src/driver/compilation.ts`); outside this plan: none (#3597 merged)

`declare const name: T` lowers to a load of `@name`, and `declare let` to a load and a store. `T` is any foreign scalar, a `CPtr`, or a `declare class` read by `readStruct`. Both charge `ffi`. These are refused, each with a negative:

- a `declare let` write in a `--threads` build;
- any C global on wasm32;
- a global of a `string` type, because a `char *` global is a `CPtr`.

**Decided by the owner on 2026-12-22: reads and writes both land.** Some C libraries are configured by a variable the program sets (`opterr`, `rl_catch_signals`), and a read-only binding would need a C setter for each. A `const` object in the header binds as `declare const` only, so a write to it does not compile.

c-import binds the variables it lists today as "a variable, which the generator does not bind" (`sqlite3.h` 3, `ncurses.h` 11). Three of the 14 are arrays (`sqlite3_version`, `acs_map` and `ttytype`), and this stage leaves those out with a reason: a load of the symbol would read the array's first bytes as a pointer. S25 binds them.

## WP99 S9 — c-import writes handle classes for owned results, callback parameters, and C wrappers for macros and static inline functions

**Owns:** `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/driver/manifest.ts`

**Merges after:** S1, S2

A result the header marks `__attribute__((ownership_returns(T)))` generates a [handle class](../../docs/LANGUAGE.md#a-handle-class-a-class-that-owns-a-cptr) for it, instead of the `owned` override's comment at `src/tools/c-import/c-import.ts:3163`. Who frees a pointer is a fact about memory, so it comes from the header (D11, S12); clang 18 keeps both attributes in the AST.

- its `[Symbol.dispose]` calls the function marked `ownership_takes(T, n)`, and is not otherwise callable;
- a parameter of that type borrows the handle;
- the free function's own parameter consumes it.

The handle holds the pointer directly, per CLAUDE.md's rule for a single-owner `std/` resource.

Callback parameters, which this stage's title still names, are S25's (decided by the owner on 2026-12-24).

A new `macros` override gives the C signature of a function-like macro, for example `"deflateInit": "int(z_streamp, int)"`. It is shape, not a memory fact: clang compiles the companion with `-Werror=incompatible-pointer-types -Werror=int-conversion`, so a signature the macro does not fit is refused, and its pointer parameters bind as any unannotated pointer does. c-import then writes a companion `<module>.c` holding one real function per typed macro and per `static inline` function in the bound files, and binds those instead. The package lists the companion in `nish.link.sources`. Tests: a `tests/link` case that calls `deflateInit` through the wrapper and closes a `z_stream` handle with `using`.

## WP99 S25 — c-import binds callback parameters and C array globals

**Owns:** `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/checker/**`, `src/codegen/**`, `src/analysis/**`, `src/features/**`, `src/emit-ts/**`, `src/capabilities/**`, `runtime/nish.d.ts`, `tests/ffi-*.js`, `tests/cases/*ffi*`, `tests/link/ffi*/**`, `src/portability/**`

**Merges after:** S2, S8, S9, S22

Numbered last because it was added last: the owner decided on 2026-12-24 to build these two parts, which this plan first gave to S8 and S9, as a stage of their own. S13 refuses a hand-written declaration, so both have to be bound from the header before it lands, and S23 (`null` to `sqlite3_exec`) and S24 (`sqlite3_exec` with a row callback) use the first.

**Callback parameters.** Nish passes a top-level function to C today ([a C callback](../../docs/LANGUAGE.md#a-c-callback-a-top-level-function-c-calls-back), #1997), but only through a hand-written declaration: c-import leaves the function out ("parameter `cb` is a function pointer").

- *What binds.* A parameter whose C type is a pointer to a function of scalars and pointers, returning a scalar or `void`, binds as the function type LANGUAGE.md gives, `(ctx: CPtr | null, n: i32) => i32`, a pointer parameter of the callback being `CPtr | null`.
- *`null`.* A parameter the header marks `_Nullable` binds as `((…) => …) | null` and takes a function's name or `null`. Today `| null` on a callback parameter is NL2882, and a program passes `NULL` by declaring the parameter `CPtr | null` by hand, which S13 refuses. So this stage lifts that half of NL2882 and updates LANGUAGE.md's "never `| null`" sentence. An unannotated parameter takes no `null`, as any unannotated pointer (S12); `NULL` crosses through S12's annotated C function, or directly where S23 marks the parameter.
- *Lending.* The rule is unchanged: C may call it only while the call runs, and a later call ends the program with a message. A registration C keeps is S10's.
- *What stays unbound, with its reason.* A callback that takes or returns a struct by value, a variadic or another function pointer, or that returns a pointer.

**An array global binds as its address.** `extern const char sqlite3_version[]` is not a pointer variable: a load of `@sqlite3_version` would read the first eight characters as a pointer, so S8 refuses it. c-import writes it `declare const sqlite3_version: CAddress`. `CAddress` is a builtin type the checker accepts only there. A read of the name is a non-null `CPtr` holding the symbol's address, with no load, as C's array decay is, and the program reads the elements with `readCString` or `readCBytes`. It is never assigned to, and S8's refusal of any C global on wasm32 covers it.

**Tests.**

- `sqlite3_exec`, `qsort` and `bench/c-callback`'s functions bound from their headers in `tests/c-import`, one of them run in `tests/link`, and one run that passes `null` to a `_Nullable` callback;
- a golden `.ll` with no load of the array symbol, and a round trip that prints `sqlite3_version`;
- negatives: `null` where the header does not allow it, each callback shape that stays unbound, `CAddress` anywhere but a `declare const`, and an assignment to one;
- S0's survey of `sqlite3.h` and `ncurses.h`, before and after.

## WP99 S10 — stored callbacks with typed user data, function-pointer fields, and calling a C function pointer

**Owns:** `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/checker/**`, `src/codegen/**`, `src/analysis/**`, `src/features/**`, `src/emit-ts/**`, `src/capabilities/**`, `runtime/nish.d.ts`, `tests/ffi-*.js`, `tests/cases/*ffi*`, `tests/link/ffi*/**`, `tests/abi-conformance/**`, `runtime/**`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`

**Merges after:** S4, S5, S7, S13, S14, S25

This stage needs [#1997](https://github.com/amritk/nish/issues/1997)'s callbacks and its decided rules. It adds three things.

- **Stored callbacks.** A registration that C keeps (`XML_SetElementHandler`, `sqlite3_busy_handler`) takes a top-level function and a typed context object. The context goes into a handle table, and its id crosses as the `void *` user data. The C-ABI entry looks the object up and calls the function with it typed. The registration returns a handle whose `[Symbol.dispose]` frees the entry, and a call after dispose is a defined panic. c-import binds this form where the header says C keeps the callback, `annotate("nish:keeps(ctx)")` on the callback's parameter, naming the user-data parameter (D11, S12). A registration with no annotation binds as a lent callback (S25), so a call after it returns ends the program with a message and never runs with a freed context; expat's own header carries none, so its registrations go through S12's annotated C function. sqlite's carries none either, so this stage adds `nish:keeps` to S23's sqlite annotations for `sqlite3_busy_handler` and the other registrations that take one callback and one user-data pointer. Where WP93's context argument ([#2409](https://github.com/amritk/nish/issues/2409)) has landed, use its form.
- **Function-pointer fields** in a `declare class`, typed with the callback spelling, for vtables and handler structs.
- **`CFn<F>`**, a C function pointer that Nish can call. It is checked non-null by narrowing, as `CPtr | null` is. c-import binds a function that returns a function pointer, as `signal` does, to it.

Tests:

- round trips of expat's element handlers and of `sqlite3_exec`'s row callback;
- harness shapes for a struct of function pointers;
- negatives for a capturing arrow, a context of the wrong type, and a use after dispose.

## WP99 S11 — nish.link gains pkgConfig, includeDirs, defines, libraryDirs, staticLibraries, objects, frameworks and rpath

**Owns:** `src/driver/**`, `src/compile.ts`, `scripts/build.sh`, `docs/security/package-link.md`, `docs/guide/using-nish/**`

**Merges after:** S1, S9, S14; outside this plan: #3544 and any open #1865 PR editing `src/compile.ts` or `scripts/build.sh`

`manifestLink` (`src/driver/manifest.ts:589`) learns these keys, and `src/compile.ts` passes them to `scripts/build.sh` as `--link-lib` is passed today (`src/compile.ts:3112`):

- `pkgConfig`, run as D6 decided: the root package's runs, a dependency's needs the root's grant, and the printed flags are checked as `includeDirs` and `libraries` are;
- `includeDirs`, `defines` and `libraryDirs`;
- `staticLibraries` and `objects`, which are paths inside the package;
- `frameworks`, refused off macOS;
- `rpath`, where a path not relative to `$ORIGIN` is a grant.

Under the fail-closed rule, these are grants: an unknown key, a path outside the package, and a `pkg-config` name that is not a plain package name. A dependency's keys need the root's grant, with diagnostics and a `tests/link` negative per key. Record: `docs/security/package-link.md` and its row in `docs/security/README.md`.

## WP99 S12 — the build generates c modules from the headers named in nish.cImports

**Owns:** `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/driver/**`, `src/compile.ts`, `src/checker/**`, `scripts/build.sh`, `runtime/gfx/**`, `tests/gfx.js`, `std/gpu/sys.ts`, `docs/guide/**`, `scalar.config.json`, `tests/ffi-*.js`, `tests/cases/*ffi*`, `tests/link/ffi*/**`

**Merges after:** S1, S7, S9, S11, S19, S25

Today a program reaches C through declarations someone wrote, by hand or by running `nish c-import` once and committing the result. Either can drift from the header the program links against, and a drifted signature is memory unsafety the checker cannot see. This stage makes generation part of the build.

A package names its C libraries in `package.json`:

```json
"nish": {
  "cImports": {
    "zlib": { "header": "zlib.h", "pkgConfig": "zlib", "overrides": "c/zlib.json" },
    "pcre2": { "header": "pcre2.h", "defines": ["PCRE2_CODE_UNIT_WIDTH=8"] }
  }
}
```

and imports it as `import { deflate } from "c:zlib"`. Keys:

| Key | Meaning |
| --- | --- |
| `header` | the entry header, found on the include path (S1's `--include` rules for umbrella headers apply) |
| `includeDirs`, `defines`, `std` | as S1's flags; `includeDirs` inside the package unless granted |
| `pkgConfig` | its `--cflags` feed clang, its `--libs` feed the link (S11, D6) |
| `overrides` | names and shape only (D11): `allow`, `prefix`, `name`, S21's `self`, `factory` and `errors`, S9's macro signatures |
| `link` | libraries to link; defaults to `pkgConfig`'s |

- **Generated per target, cached.** The build runs c-import into `.nish/c/<target>/<name>.ts` and its S9 companion `.c`. The cache key hashes every file clang read (from `-MD`), the flags, the target triple, the clang version and the compiler version. Generating per target removes the data-model mismatch a committed module has (`long` is 64-bit on Linux, 32-bit on Windows and wasm32). The cache is not committed.
- **The compiler trusts only what it generated.** A `c:` import resolves to the cache file the compiler wrote this build and whose hash it recorded. An edited cache file is regenerated, never read.
- **Overrides refine, never redefine.** Each override is checked against the header type it refines. One that changes the C type (a width, a signedness, an arity, a struct) is refused with the header's declaration in the message.
- **A fact about memory comes only from the header (D11), or from S23's annotations for four common libraries.** A count that bounds a pointer, who frees a pointer, whether a parameter may be NULL, how many elements an out pointer writes, which union member is live and whether a `char *` result ends in a NUL: if one of these is false, C reads or writes memory it should not, and Nish cannot check it. So each is read from an annotation clang keeps in the AST, and an overrides file that states one is refused (`buffer`, `nonnull`, `nullable`, `owned` today). The annotations:

  | Fact | Header annotation |
  | --- | --- |
  | nullability | `_Nullable`, `_Nonnull`; an unannotated parameter is non-null, an unannotated result `T \| null` |
  | ownership | `ownership_returns(T)` on the opener, `ownership_takes(T, n)` on the closer |
  | an owned handle written through a pointer | `annotate("nish:owns(T)")` on the opener's `T **` parameter (S24) |
  | a count | `counted_by`/`sized_by` where the installed clang keeps them (clang 18 drops both on a parameter), else `annotate("nish:count(n)")` or `annotate("nish:size(n)")` |
  | an out pointer | `annotate("nish:out")`: one element written |
  | a string | `annotate("nish:string")` on a function: its `char *` result ends in a NUL; `nish:string(n)` on a parameter: a string passed as bytes and length `n` |
  | a string list | `annotate("nish:strings")` on a `char *const *` parameter: read up to a `NULL` element, so a `readonly string[]` may cross (S4) |
  | a kept callback | `annotate("nish:keeps(ctx)")` on a callback parameter: C calls it after the call returns, with the parameter `ctx` as its user data (S10) |
  | a union tag | `annotate("nish:tag(field, VALUE)")` on each member (S6) |
  | a least size | `annotate("nish:size(64)")` or `nish:count(64)` on a buffer: C touches at most that much (S24) |
  | no overlap | `annotate("nish:apart(p)")` on a written buffer: it shares no storage with the buffer `p` (S23) |

  c-import reads declarations from clang's JSON AST dump, and clang 18's JSON gives an `AnnotateAttr` or `OwnershipAttr` no text: `nish:size(n)` and `ownership_returns(T)` are absent from it. The text dump of the same input has both, so c-import runs `-ast-dump` once more when the preprocessed input holds an annotation, reads only those attribute lines, and matches each to its declaration by function name and parameter position. An annotation it reads and cannot match, or a `nish:` word it does not know, is an error, never ignored. A test compares the number of attributes in the two dumps.

  An annotation counts in a header the library is built with: one on the system or `pkgConfig` include path, or a package header whose functions that package's own `nish.link.sources` define. A package header that declares a function defined elsewhere is an override by another name, so its memory annotations are refused. Without the fact the binding stays opaque: a pointer parameter is a non-null `CPtr`, so no Nish memory reaches it; a `char *` result is `CPtr | null`; and S0's survey lists the function as "bound opaque: needs annotation". Refusing today's four keys is breaking on 0.x and moves the minor; `runtime/gfx/nish-gfx.h` and the `tests/c-import/` headers gain the annotations in the same PR.
- **tsc and editors.** `nish c-import --sync` writes the modules for the host target and a `paths` entry (`"c:*": [".nish/c/host/*"]`) to `tsconfig.json`, so `tsc --noEmit` and editors see the same types the build checks.
- **`std/` has its own table.** The loader reads the C libraries `std/` binds from a file inside `std/`, in the same shape as `nish.cImports`, so `package.json` does not change. S13 fills it.
- **wasm32 host imports.** c-import reads `__attribute__((import_module("m"), import_name("n")))` and writes the declaration that binds that host import.
- **A C++ header is named the same way.** S19 merges first, so `nish.cImports` also carries what `nish c-import --lang c++` takes: an entry with `"lang": "c++"` generates S19's shim beside the module, and the build compiles and links it as S19 does for a shim a person generated. The cache key covers the shim.
- **`nish.link` feeds clang.** c-import reads the `includeDirs` and `defines` the package's `nish.link` names (S11), so a header is parsed with the flags its sources are compiled with.
- **A dependency's `cImports` is a grant**, asked of the root package as its `link` is (NL3059 to NL3061). clang preprocesses and parses; nothing in the header runs.

- **An unannotated library is still fully reachable.** Most system headers carry none of these annotations. S23 supplies them for libc, zlib, sqlite and OpenSSL. For any other library a buffer parameter is a `CPtr`, and today's hand-written `u8[]` declaration has two replacements:
  - *copy*: allocate with the library's own `malloc`, then cross with `writeCBytes` and `readCBytes` (S3). It needs no C, and costs one copy each way;
  - *no copy*: a C function in the package that forwards to the library, whose header carries `nish:count(n)`. The package compiles it through `nish.link.sources`, so its annotation counts, and it is a call and no copy.

  The guide page shows both with a library S23 does not cover, and a `tests/link` case runs both.

**Decided (owner, 2026-12-23): Nish ships reviewed annotations for the common libraries.** libc, zlib, sqlite and OpenSSL state none of these facts in their own headers, so S23 states them, from Nish's own review. They are the only source besides the header itself. The rejected alternatives were trusting the library's author alone, which leaves every project repeating the same C functions, and letting a project state the facts behind `nish:unsafe`, where one wrong count is a buffer overflow in a program that looks safe.

Tests: a `tests/link` case per key and per refusal (bad override, unknown key, a memory claim in the overrides, a memory annotation in a package header for a function defined elsewhere, out-of-package `includeDirs`, ungranted dependency); a `tests/c-import/` case per annotation in the table, and one per unannotated shape pinning its opaque binding; a cache test that edits a header and sees the module regenerate; a cross-target test that `long` is `i64` on x86-64 Linux and `i32` on wasm32. Docs: a `docs/guide/` page and route, the `docs/LANGUAGE.md` rule, and rows in `docs/security/c-import.md` with the checks that fail without them.

## WP99 S23 — Nish ships reviewed annotations for libc, zlib, sqlite and OpenSSL

**Owns:** `runtime/c-annotations/**`, `docs/security/c-annotations.md`, `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`, `scripts/security-scope.mjs`, `docs/wp10-ci.md`, `src/driver/**`, `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/checker/**`, `src/codegen/**`, `src/analysis/**`, `src/features/**`, `src/emit-ts/**`, `src/capabilities/**`, `runtime/nish.d.ts`, `tests/ffi-*.js`, `tests/cases/*ffi*`, `tests/link/ffi*/**`

**Merges after:** S12, S25

These four libraries are the ones most programs call, and none of their headers says how long a buffer is, whether a pointer may be `NULL`, or who frees it. Under S12 alone, passing a `u8[]` to `read` or `compress` needs a copy or a small C file in every project. The owner decided on 2026-12-23 that Nish states those facts itself, reviewed once, so the call is direct:

```ts
// package.json: "cImports": { "unistd": { "header": "unistd.h" } }
import { read } from "c:unistd"

const got = read(fd, buf, toU64(buf.length)) // buf is a u8[]: no copy, no C file
```

It depends on S12 and on S25 (`null` for `sqlite3_exec`'s callback), and lands before S13, so refusing hand-written declarations takes no direct call to these libraries away.

**The files.** `runtime/c-annotations/` holds one header per real header, at the same path: `unistd.h`, `sys/socket.h`, `sys/random.h`, `string.h`, `stdlib.h`, `time.h`, `zlib.h`, `sqlite3.h`, `openssl/rand.h` and `openssl/ssl.h`. A program names headers in `cImports` as for any library; there is no built-in `c:libc`. The file for a header applies when the module binds that header, as its entry `header` or through S1's `--include` rules, so an umbrella header of a project's own that includes `<unistd.h>` and `<sys/socket.h>` gets both. `runtime/` ships in the package whole. Each repeats only the prototypes it annotates, with S12's annotations added:

```c
ssize_t read(int fd, void *buf __attribute__((annotate("nish:size(n)"))), size_t n);
int compress(Bytef *dest __attribute__((annotate("nish:size(*destLen)"))), uLongf *destLen,
             const Bytef *source __attribute__((annotate("nish:size(sourceLen)"))), uLong sourceLen);
int sqlite3_exec(sqlite3 *db, const char *sql,
                 int (*_Nullable cb)(void *, int, char **, char **),
                 void *_Nullable ctx, char **_Nullable err);
```

Three things are new to this stage:

- *`nish:size(*n)`*: the count is the value `n` points at when the call is made. WP66 S5 already checks such a count, held in an out class, against the buffer's length before C runs.
- *A signed count.* `RAND_bytes(buf, int num)`, `SSL_read` and `SSL_write` count in `int`, and a signed count is refused today (`ffi_buffer_counted_by_width`). It is accepted from here on: a negative count stops with `ffi-length`, as one past the end does, so C never sees either. The check sign-extends and then compares unsigned, which refuses both in one compare. The rule lives in `foreignCountWidth` (`src/checker/structs.ts`), `refuseCountWidth` (`src/checker/declarations.ts`), `foreignCountValue` (`src/codegen/strings.ts`, which zero-extends today), c-import's own count check, NL2812's text in `src/diagnostics/codes.ts` and `docs/LANGUAGE.md`. It holds for a hand-written `CountedBy` too, until S13 refuses those: `ffi_buffer_counted_by_width` keeps its many-field and nullable refusals and gives up its two signed ones, which become run-time cases.
- *`annotate("nish:apart(p)")`* on a buffer the C function writes: it may not share storage with the buffer `p`. zlib's `compress` reads its source while it writes its destination, so `compress(a, n, a, len)` has no defined result, and nothing else in Nish stops it. The call compares the two address ranges and stops with `ffi-overlap` before C runs. An empty buffer overlaps nothing. Any header may use the annotation (S12's table).

**The installed header stays the authority on types.** c-import includes the installed header, then Nish's.

- *Types.* C refuses a redeclaration whose type differs, so clang reports a prototype that does not match the installed one (`conflicting types for 'read'`), and the build stops with both declarations. The installed library's types are never overridden.
- *Presence.* A function the installed header does not declare is skipped, not declared by Nish's file. clang gives a redeclaration a `previousDecl`, and one without it binds nothing. That alone is not enough: clang declares a builtin such as `memcmp` itself the first time it is named, and links Nish's prototype to that. So the chain must reach a declaration that is not `isImplicit` and sits in an installed header. A type that only newer versions have is guarded by the library's own version macro.
- *A disagreement.* If the installed header carries its own annotation on a fact and it differs from Nish's, the build refuses the function and names both. The library's own and Nish's are never merged on a guess. clang accepts a `_Nullable` over a `nonnull` in silence, so c-import makes this comparison itself.
- *Other systems.* The libc prototypes are POSIX's, which glibc, musl and macOS share. mingw-w64 has a `unistd.h` whose `read` differs, so the POSIX files are empty under `_WIN32`, and a Windows build binds those functions as S12 binds any unannotated one.

What is taken on trust is only the memory facts, and only from Nish's review.

**When they apply.** Only to a header clang found on the system or `pkgConfig` include path, or to `runtime/sqlite/sqlite3.h`, which Nish ships. A `zlib.h` inside a package is that package's own header and follows S12's rule. A package cannot add to the set or change it: there is no key for it. The files are part of S12's cache key.

**What earns an annotation.** Each annotated function has a comment above it citing the documentation the fact rests on: POSIX for libc, the library's own manual for the others. A function stays opaque, and is listed in the record with its reason, when:

| Shape | Example | Why |
| --- | --- | --- |
| C keeps the pointer after the call | `setvbuf`, `sqlite3_bind_blob` with `SQLITE_STATIC`, `BIO_new_mem_buf` | a later write or a freed array changes what C reads |
| the size is not one parameter | `fread` (a product), `EVP_EncryptUpdate` (input plus a block), `EVP_CipherFinal_ex` (up to a block) | no annotation states it, so a count would be wrong |
| a special count means "until the NUL" | a `const void *` with `-1` accepted | C would read past the array |
| ownership depends on an argument or the result | `realloc`; `sqlite3_close`, which frees nothing when it returns `SQLITE_BUSY` | neither attribute states it |
| it opens or closes a handle | `sqlite3_open_v2`, `sqlite3_finalize`, `EVP_MD_CTX_new` | S24's, with every function that takes the same handle |
| it returns one of its arguments | `memcpy`, `memmove`, `memset` | the result is a pointer into a Nish array, which outlives the call |

Such a call takes S12's copy or annotated C function, or a `std/` module where one covers it (`std/sqlite` binds blobs today).

**The first set** is this table, and nothing outside it:

| Library | Functions |
| --- | --- |
| libc | `read` `write` `pread` `pwrite` `recv` `send` `getrandom` `memcmp` `getenv` `strerror` `time` |
| zlib | `compress` `compress2` `uncompress` `crc32` `adler32` `zlibVersion` |
| sqlite | `sqlite3_exec` `sqlite3_column_text` `sqlite3_errmsg` `sqlite3_errstr` `sqlite3_libversion` |
| OpenSSL | `RAND_bytes` `SSL_read` `SSL_write` |

Another function of these libraries that the repository declares by hand and that needs a memory fact is `s13-parity`'s to list: it joins the table in that PR with its record row, or takes one of S12's two routes. S24 adds the functions that open, use and close a handle.

**Tests.** A new `tests/run.js` section, `c-annotations`:

- c-import over every shipped file against the installed header, with the generated module pinned on x86-64 Linux. A header that is missing there is a failure under CI, not a skip, so the `test` job installs `zlib1g-dev` and `libssl-dev`; sqlite's is vendored. On macOS the check is that clang accepts each libc prototype, run in one of the two macOS jobs that run today (`sha256-macos` or `ref32-macos`; `runtime-net` is off), with no pinned module; the mingw-w64 build sees the POSIX files empty;
- a check that every annotated function has its citation and its record row, and that every record row has its function;
- a `tests/link` round trip per library with a `u8[]` crossing and no copy, one with `null` to `sqlite3_exec`, and a count past the buffer's length, and a negative one to `RAND_bytes`, each stopping with `ffi-length` before C runs, and one array as both buffers of `compress`, stopping with `ffi-overlap`;
- negatives: a changed prototype, a function the installed header lacks, a builtin (`memcmp`) whose header the module does not include, an annotation that disagrees with the header's own, and a package's own `zlib.h` that gets none of Nish's facts.

**The record.** `docs/security/c-annotations.md` has a row per annotated function (the fact, the source, who reviewed it), the list of functions left opaque with reasons, and the threat: a wrong row is a buffer overflow in every program that calls the function. A change to a file under `runtime/c-annotations/` changes its row in the same PR. `scripts/security-scope.mjs` learns the directory, so a file no record names is refused. The prototypes are written from the documentation; one copied from a header carries its notice (`.claude/licensing.md`).

The guide page on C imports shows the direct call and links the list; `docs/LANGUAGE.md` states where a memory fact may come from. The survey reports the bound calls at C's cost for `zlib.h` and `sqlite3.h` before and after.

## WP99 S24 — a handle C returns through a pointer argument becomes a handle class, for sqlite and any header that marks it

**Owns:** `runtime/c-annotations/**`, `docs/security/c-annotations.md`, `docs/guide/language/**`, `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/checker/**`, `src/codegen/**`, `src/analysis/**`, `src/features/**`, `src/emit-ts/**`, `src/capabilities/**`, `runtime/nish.d.ts`, `tests/ffi-*.js`, `tests/cases/*ffi*`, `tests/link/ffi*/**`

**Merges after:** S9, S12, S22, S23, S25

Many C functions return a status and hand the object back through a pointer argument: `int sqlite3_open_v2(const char *filename, sqlite3 **ppDb, int flags, const char *zVfs)`. S9 makes a handle class only from a function's result, because `ownership_returns` marks nothing else (clang 18.1 ignores it on a parameter, with a warning). So an sqlite connection is a raw `CPtr` read from an `OutPtr`, and nothing makes a program close it once. This stage gives those functions the same class:

```ts
// package.json: "cImports": { "sqlite": { "header": "sqlite3.h" } }
import { sqlite3, sqlite3_stmt, SQLITE_OPEN_READWRITE, SQLITE_ROW } from "c:sqlite"

const count = (path: string): i32 => {
  using db = new sqlite3(path, SQLITE_OPEN_READWRITE)
  if (db.status !== 0) {
    if (db.opened()) { console.error(db.sqlite3_errmsg() ?? "no message") }
    return -1
  }
  using st = new sqlite3_stmt(db, "select count(*) from item")
  return st.opened() && st.sqlite3_step() === SQLITE_ROW ? st.sqlite3_column_int(0) : -1
}
```

It depends on S9 (the handle class and its companion C file), S25 (a callback parameter, for `sqlite3_exec`), S12 (reading annotation text), S22 (a statement cannot outlive its connection) and S23 (the annotation files). It lands before S13, so refusing hand-written declarations takes no way to open sqlite away.

**The annotation.** `annotate("nish:owns(T)")` on a `T **` parameter: the C function writes there a handle the caller must release, or `NULL`. It pairs with `ownership_takes(T, n)` on the closer, under S9's rules: one function that makes the type, one that closes it, `allow` picks where a header has more.

```c
int sqlite3_open_v2(const char *filename, sqlite3 **ppDb __attribute__((annotate("nish:owns(sqlite3)"))),
                    int flags, const char *_Nullable zVfs);
int sqlite3_close_v2(sqlite3 *db) __attribute__((ownership_takes(sqlite3, 1)));
```

Any header may use it, under S12's rule for which headers count.

**What is generated.** The companion C file gets a function that returns the handle, and the class's constructor calls it:

```c
sqlite3 * sqlite3_open_v2_owned(const char * nish_arg0, int nish_arg2, int * nish_status) {
  sqlite3 * nish_made = NULL;
  *nish_status = sqlite3_open_v2(nish_arg0, &nish_made, nish_arg2, NULL);
  return nish_made;
}
```

- *`readonly status`* holds what the C function returned, in its own scalar type. A `void` function gives no `status`. The name joins `ptr` and `opened` as one no method can have.
- *A handle C gave is owned whatever the status.* `sqlite3_open_v2` usually gives one even when it fails, and it must be closed; `using` closes it, and `sqlite3_errmsg` can be read from it first. `opened()` is false only for `NULL`, and a method called on an empty handle stops with S9's misuse panic. An empty statement prepares with status 0 and no handle, so a caller tests `opened()` as well as `status`.
- *A handle argument is lent.* `sqlite3_prepare_v2` takes the connection, so `sqlite3_stmt`'s constructor does. S9 leaves such a function out because the new handle could outlive the old one; S22 now refuses that, so this stage lifts S9's refusal, for makers that return their handle too (`view_new` in `tests/c-import/owned.h` becomes a class).
- *A string with a length.* `sqlite3_prepare_v2`'s `zSql` is marked `nish:string(nByte)` (S12), so the constructor takes one string and fills the count from it. It has to: given a positive `nByte`, sqlite reads the byte at `nByte - 1` before it looks for a NUL, so a count past the text reads out of bounds. S9's check for a NUL in the middle stays, because sqlite stops at one.
- *The status out class* of the companion call is not exported and has the module's name in it, since a class name is unique across a program.
- *An argument the constructor cannot take.* A `_Nullable` parameter of a type S9's constructor refuses (`zVfs`, `pzTail`) is passed `NULL`. The class's comment names each one and so does c-import's output. If it is not `_Nullable`, the function is not bound, with the reason. Leaving out `pzTail` means only the first statement of the text is prepared, which the guide says beside `sqlite3_exec`.

A function stays unbound, listed with its reason, when: the marked parameter is not a `T **` to a struct; two parameters are marked; its own result is a pointer or a struct; or no bound function closes `T`, or two do. A closer that takes `T **` (`avcodec_free_context`) and a `void **` maker (`posix_memalign`) are such shapes.

**A function that uses the handle and cannot be a method.** S9 makes each function that takes the handle a method, and leaves out one whose other parameters or result a method cannot have: a callback (`sqlite3_exec`), a pointer to another type (the `EVP_MD *` of `EVP_DigestInit_ex`), a `CPtr` result. Under S13 there is no other way to call them. So a `declare function` of a generated `c:` module may take a handle class:

```ts
export declare function sqlite3_exec(db: sqlite3, sql: string,
  cb: (ctx: CPtr | null, n: i32, values: CPtr | null, names: CPtr | null) => i32,
  ctx: CPtr | null, err: OutPtr | null): i32
```

The handle is lent for the call, as to any parameter of its type, and crosses as its pointer, after the check for an empty handle that a method makes. A closer is never exported, so none is reachable this way. A `declare function` a person wrote still may not take one. The rule is in `src/checker/declarations.ts` and `src/features/handles/handles.ts`, and the call in codegen where a foreign argument is lowered.

This is S23's `sqlite3_exec` with `CPtr` replaced by the class, as every function of S23's that takes one of these types is; the PR is a `feat!`, and S23's own tests move with it. The guide passes `null` for `err` and reads `sqlite3_errmsg`, because the text C writes through `err` is the program's to free.

**The pointer stays in its module.** Today a method of any class may read `f.ptr` of a handle lent to it and pass it to a `declare function`, so `sqlite3_free(db.ptr)` compiles, and `using` then closes freed memory. A generated module no longer needs that, since its functions take the class. So `ptr` of a handle class in a generated `c:` module is read only inside that module, and the read elsewhere is refused with the function that takes the handle as the fix.

**No second close.** In a header that marks its own functions, S9 trusts that an unmarked function leaves the handle open (CI-A8 in `docs/security/c-import.md`). For a type that Nish's annotation files make a handle, Nish is the source of that claim, so it is reviewed function by function: a function that takes or returns `T *` or `T **` is bound only when Nish's file repeats its prototype, which states that it neither frees the handle nor keeps it. Every other one is listed with that reason, an unmarked `T **` maker such as `sqlite3_open` included. So `sqlite3_close` and `sqlite3_db_handle` are not reachable, and a new sqlite release cannot add a function that is.

Nothing is out of reach for good. The rule covers the library's own functions, not one a package defines itself, in its `nish.link.sources` or as a `static inline` in its own header: that header may use `sqlite3_stmt *` under S9's rule, as its author's claim (S12). An umbrella header that includes `sqlite3.h` and declares such functions gives one module with both, so a call outside the table is a C function of a line or two, and one many programs need joins the table with its record row. The guide shows it with `sqlite3_bind_text`:

```c
#include <sqlite3.h>
static inline int bind_text(sqlite3_stmt *s, int i, const char *t __attribute__((annotate("nish:string(n)"))), int n) {
  return sqlite3_bind_text(s, i, t, n, SQLITE_TRANSIENT); /* sqlite copies the text */
}
```

**The sets**, added to S23's files:

| Type | Opened by | Closed by | Used by |
| --- | --- | --- | --- |
| `sqlite3` | `sqlite3_open_v2` | `sqlite3_close_v2` | `sqlite3_exec` `sqlite3_errmsg` `sqlite3_errcode` `sqlite3_extended_errcode` `sqlite3_changes` `sqlite3_last_insert_rowid` `sqlite3_busy_timeout` |
| `sqlite3_stmt` | `sqlite3_prepare_v2` | `sqlite3_finalize` | `sqlite3_step` `sqlite3_reset` `sqlite3_clear_bindings` `sqlite3_bind_int` `sqlite3_bind_int64` `sqlite3_bind_double` `sqlite3_bind_null` `sqlite3_bind_parameter_count` `sqlite3_bind_parameter_index` `sqlite3_column_count` `sqlite3_column_name` `sqlite3_column_type` `sqlite3_column_int` `sqlite3_column_int64` `sqlite3_column_double` `sqlite3_column_text` `sqlite3_column_bytes` |
| `EVP_MD_CTX` | `EVP_MD_CTX_new` | `EVP_MD_CTX_free` | `EVP_DigestInit_ex` `EVP_DigestUpdate` `EVP_DigestFinal_ex` |

- `sqlite3_close_v2` is the closer because it always takes the connection; `sqlite3_close` leaves it open when it returns `SQLITE_BUSY`.
- `sqlite3_open` is `sqlite3_open_v2` with `SQLITE_OPEN_READWRITE | SQLITE_OPEN_CREATE`, so it is not bound. `tests/link/sqlite_memory/memory.ts` declares it by hand and is left to S13's port.
- `sqlite3_bind_text` and `sqlite3_bind_blob` stay out, because their last argument says who frees the bytes.
- `EVP_DigestFinal_ex` writes as many bytes as the digest has, and OpenSSL documents at most `EVP_MAX_MD_SIZE`, 64. So `md` is marked `nish:size(64)`, a form this stage adds: a whole number is the least size the buffer may have, and a smaller one stops with `ffi-length` before C runs. Its `s` is `nish:out` and `_Nullable`, and `EVP_DigestInit_ex`'s `impl` is `_Nullable`.
- `std/sqlite` calls its own C file, and its `allow` lists the two functions it takes from `sqlite3.h` (S13), so its module has no handle class, and a program may import it beside its own `c:sqlite`. Two packages that each bind sqlite's openers declare the same class and are refused together, which is S9's limit.

`openssl/evp.h` joins `runtime/c-annotations/` here. Each function has S23's citation and record row, and the row also cites where the documentation shows it neither frees nor keeps the handle.

**Tests.**

- `tests/link` round trips, run again in `tests/run.js` under AddressSanitizer with `detect_leaks=1`, so a handle left open or closed twice fails: a query with bound parameters; an open that fails and still closes; an empty statement, whose `status` is 0 and `opened()` false; bad SQL and its message; `sqlite3_exec` with a row callback; a bound string through the package's own `bind_text`; a SHA-256 digest;
- `tests/c-import/` cases with a small header of their own: a maker with a status, one that returns `void`, one that takes a lent handle, one with a nullable argument left out, a lending function with a callback, and one per unbound shape above;
- `tests/link` negatives with an `expected.err`: a statement returned past its connection (S22), a hand-written `declare function` that takes a handle class, a call to `sqlite3_close`, `sqlite3_free(db.ptr)` in another module's class, and an assignment to `status`; and two runs that stop before C does: an empty handle lent to `sqlite3_exec`, and a 32-byte buffer given to `EVP_DigestFinal_ex`;
- a check in the `c-annotations` section that lists every function of the vendored `sqlite3.h` and the installed `openssl/evp.h` that takes or returns one of the three types, and fails when one is bound without a prototype in Nish's file;
- S0's survey of `sqlite3.h`, before and after.

**Docs.** The c-import guide page shows the sqlite program above and replaces its sentence that a constructor cannot take another handle. `docs/LANGUAGE.md`'s handle-class section gains the `declare function` parameter, `status` and where `ptr` may be read. `docs/security/c-annotations.md` gains the rows above and "a handle type of Nish's annotations is taken only by functions Nish reviewed", citing the check; `docs/security/c-import.md` gains the `nish:owns` row and one for `ptr`.

## WP99 S13 — C is reached only through generated c modules; a hand-written C declaration is refused

**Owns:** `std/**`, `examples/**`, `runtime/nish-shm.h`, `runtime/nish-pki.h`, `runtime/nish-dns.h`, `runtime/sqlite/nish-sqlite.h`, `runtime/gfx/**`, `runtime/nish.d.ts`, `src/checker/**`, `src/diagnostics/**`, `tests/cases/**`, `tests/link/**`, `tests/ffi-*.js`, `tests/abi-conformance/**`, `docs/guide/language/**`, `tests/c-import/**`, `tests/wordings/**`, `tests/gfx.js`, `bench/**`, `docs/cookbook/**`

**Merges after:** S6, S7, S8, S9, S12, S23, S24, S25

Decided (D9): C is reached only through declarations the build generated from a header, with no escape hatch. A `declare function`, `declare class` with fields, `declare const` or `declare let` that binds a C symbol is refused outside a generated `c:` module, with a new diagnostic code, its registry entry and a `tests/link` negative. Opaque `declare class` handles and `CPtr` stay legal as types, since they bind no symbol.

It depends on S6, S7, S8, S9, S12, S23, S24 and S25. A hand-written declaration can say things c-import cannot yet: a struct with an anonymous union or a bitfield flattened by hand (S6), a variadic (S7), a global (S8), an array global or a callback (S25), an sqlite connection opened through an `OutPtr` and closed (S24). Landing the refusal before those would take a working route to C away. `s13-parity` is the check: every declaration the repository writes by hand is reached through a `c:` module, and one that is not blocks the refusal until its header or c-import is fixed.

**What gets less direct.** A hand-written declaration can claim that any function takes a `u8[]`; a generated one claims it only when the header or S23's annotations do (D11). For libc, zlib, sqlite and OpenSSL, `read(fd, buf: u8[], n)` stays a single line with no copy. For another library, and for the functions S23 lists as left opaque, the caller uses S12's copy or its annotated C function; the same holds for `NULL` to a parameter nothing marks `_Nullable`. No function becomes unreachable. `s13-parity` accepts those two routes and lists each declaration that needed one.

S19 merges before this stage, so a module `nish c-import --lang c++` wrote and a package committed is a hand-kept C declaration too: the refusal covers it, and it becomes a `c:` import with `"lang": "c++"` (S12).

What has to move first, in this PR:

| Today | Becomes |
| --- | --- |
| `std/sqlite.ts`, the `nishsqlite_*` functions of `runtime/sqlite/nish-sqlite.c`, which has no header, and two `sqlite3_*` ones | a new `runtime/sqlite/nish-sqlite.h`, annotated, then `c:nish-sqlite`; the two others from `sqlite3.h` as `c:sqlite3` |
| `std/gpu/sys.ts`, against `runtime/gfx/nish-gfx.h` | `c:nish-gfx` |
| `std/gfx.ts`, 8 `nishgfx_*` functions | `c:nish-gfx`, from the same header, which gains any it lacks |
| `std/sync/shm.ts`, `nishshm_*` with no header | a new `runtime/nish-shm.h`, then `c:nish-shm` |
| `nishpki_store_read` (`std/crypto/pki-roots-host.windows.ts:15`), with no header | a new `runtime/nish-pki.h`, annotating the buffer's count, generated for the Windows triple |
| `nishdns_config_read` (`std/net/dns-host.windows.ts:18`), with no header | a new `runtime/nish-dns.h`, annotating the buffer's count, generated for the Windows triple |
| `bench/` (`postgres/`, `chacha20/aead.ts`, `ffi-crossing`, `http1-conn`, `c-callback`, `unix-ipc.ts`) | a header beside each bench's own C, and `c:` modules for the libc calls, whose buffers S23 annotates; a bench that still moves to a copy or a shim records a new baseline |
| wasm32 host imports | a header per host module, with `__attribute__((import_module, import_name))`, which c-import reads since S12 |
| the `tests/cases` programs that declare C (228 on 2026-12-22), and those in `tests/wordings/` and `docs/cookbook/` | a header fixture beside each, imported as `c:` |
| the committed c-import outputs in `tests/c-import/`, S19's C++ ones included | compiled as `c:` modules |
| a `.c` file in `nish.link.sources` | must ship a header; c-import does not read `.c` files |

`std/` is compiled by the built compiler, so it may use `c:` imports at once. The `c:` names of `std/` go in the table S12 reads from inside `std/`. `std/crypto/` and `std/net/` are sensitive paths, so this PR ends reviewed and green, waiting for a person to merge it. `src/` declares no C functions and is unaffected by the rolling freeze. `std/` line moves follow CLAUDE.md's pin rules (`tests/link/*/expected.caps.json`, `expected.panics`, diagnostics docs).

This flips compiling programs to refused, so it is `feat!` and moves the 0.x minor. It adds `file: "exit"` `DECLARED` entries in a file of its own under `tests/nish-cmp/` for each corpus program it flips, and greps `docs/LANGUAGE.md` ("Calling C"), `docs/guide/`, `docs/AI.md`, `docs/wp27-ffi.md`, `docs/wp53-ffi-buffers-handles.md`, `docs/wp66-c-headers.md`, `docs/MASTER_PLAN.md` and `tests/**` comments for the old wording. The S7 refusal of a fixed-arity declaration of a variadic becomes unreachable once every declaration is generated; its negative stays, rewritten as a header whose override tries to drop the `...`.

## WP99 S14 — nish build --lib static or shared, a panic hook at exports, and a thread-mode check

**Owns:** `src/driver/options.ts`, `src/driver/cli-style.ts`, `src/driver/compilation.ts`, `src/compile.ts`, `scripts/build.sh`, `src/interop/header.ts`, `runtime/runtime*.c`, `runtime/nish.h`, `tests/interop/**`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `docs/guide/using-nish/building-a-library.md`, `docs/security/error-render.md`, `docs/security/runtime.md`, `knip.json`

**Merges after:** none; outside this plan: #3544

`--lib static` writes a `.a`, and `--lib shared` writes a `.so` or `.dylib`, with `-fvisibility=hidden` and an export list holding the program's exports and the `nish_*` entry points the header declares. The CLI flag and `scripts/build.sh` change together, so `examples/break-web/help.ts` and `docs/site/break/` are regenerated.

The header defines `NISH_LIB_THREADS` and `NISH_LIB_ABI`, and `nish_init` takes both from the host and fails with a message on a mismatch. The panic policy is D5's, decided: `nish_set_panic_hook(void (*)(const char *msg, size_t len))`, which runs before `nish_panic_claim` (`runtime/runtime.c:141`) aborts. The runtime change runs `node tests/run.js c-symbols` and moves its budget in `tests/runtime-budgets.js` and `docs/wp7-runtime.md` with the measurement. Docs: a new page, `docs/guide/using-nish/building-a-library.md`, with its route in `scalar.config.json`. Tests: a C host links each output, the hook sees the message, and a mismatched host fails at init.

## WP99 S15 — the C header writes enums, handle classes and declare class structs

**Owns:** `src/interop/**`, `src/checker/visibility.ts`, `src/checker/declarations.ts`, `src/checker/program.ts`, `src/checker/annotations.ts`, `src/checker/context.ts`, `src/checker/checker.ts`, `src/codegen/**`, `src/features/**`, `src/diagnostics/**`, `tests/interop/**`, `tests/abi-conformance/**`, `tests/cases/*export*`, `tests/cases/*enum*`, `tests/link/*export*/**`, `tests/link/*header*/**`, `tests/link/compat_optional_skipped_enum/**`, `tests/link/ffi_handle_sidecar/**`, `tests/ffi-struct.js`, `tests/ffi-buffer.js`, `tests/wordings/**`, `tests/suite/selfhost.js`, `tests/nish-cmp/**`, `tests/section-reads.json`, `docs/guide/using-nish/building-a-library.md`, `docs/guide/language/**`, `docs/wp8-interop.md`, `docs/IR_COOKBOOK.md`

**Merges after:** S14, S25

Today an export with a numeric enum compiles and the header leaves it out with a comment ("no C spelling for one of its types"), and an export with a `declare class` is refused by the checker (`checkExportedLayouts` in `src/checker/annotations.ts`). An export that takes or gives a handle class is refused too (NL2827, `refuseEntryExports` in `src/features/handles/handles.ts`), because a foreign caller runs no close; the generated `_free` is what lifts that. This stage writes:

- numeric enums as `typedef int32_t name;` plus an `enum` of members;
- handle classes as opaque pointers with a generated `<name>_free` that runs `[Symbol.dispose]`;
- `declare class` structs as definitions matching `computeLayout`, with `_Static_assert` on size and offsets.

String enums stay refused (NL4019), and so does a discriminated union (NL4009), which S26 lifts with callback parameters. A caller-owned destination is [#1948](https://github.com/amritk/nish/issues/1948)'s. Tests compile a C host against each shape under `-Wall -Werror`. `tests/suite/selfhost.js` builds a `std/` module through an importer when its exports name a handle class, because the entry refuses them today; it is updated with the refusal.

## WP99 S16 — emit-rust bindings and a cargo build fragment, and Rust static libraries in a Nish program

**Owns:** `src/interop/**`, `src/driver/**`, `src/compile.ts`, `scripts/build.sh`, `scripts/ci-scope.mjs`, `.github/workflows/ci.yml`, `tests/rust/**`, `docs/guide/using-nish/**`, `scalar.config.json`, `docs/security/package-link.md`

**Merges after:** S11, S14, S15, S18, S19

`--emit-rust <file.rs>` writes:

- `extern "C"` declarations;
- `#[repr(C)]` structs for `Result` and `declare class`, and `#[repr(i32)]` enums;
- for each handle class, a newtype owning the pointer, with `Drop` calling `<name>_free`;
- safe wrappers taking `&str` and `&[u8]` and returning `Result`.

A generated `build.rs` fragment runs `nish build --lib static` and prints `cargo:rustc-link-lib=static=…` and `cargo:rerun-if-changed`. Distribution is D7's, decided: the generated fragment, no published crate. In the other direction, a Rust `staticlib` links through S11's `staticLibraries`, and its cbindgen header goes through c-import. Tests (`tests/run.js` section `rust`) are skipped with a printed reason when no rustc is installed, and run in the one CI job that installs stable rustc (D7). Guide: a new `docs/guide/using-nish/rust.md` page and its route.

## WP99 S17 — cross-language LTO with Rust and C, measured

**Owns:** `src/driver/**`, `src/compile.ts`, `scripts/build.sh`, `bench/**`, `docs/BENCHMARKS.md`, `tests/rust/**`

**Merges after:** S16; outside this plan: WP94 (#2465), LLVM 21, which has no run yet: the stage is not spawned until that merges

Cross-language inlining needs one LLVM major on both sides. Nish is on LLVM 18 and moves to 21 with WP94 ([#2465](https://github.com/amritk/nish/issues/2465)). Start this stage only once its LLVM and CI's rustc's agree. Emit bitcode that `ld.lld` takes with `-flto` beside `rustc -Clinker-plugin-lto` output and clang `-flto` C. Add a boundary bench, a small function called in a loop across the boundary, built with and without LTO. Record interleaved runs with a noise band in `docs/BENCHMARKS.md`, naming the commit. The gate is a recorded result, which may be no gain with the reason.

## WP99 S18 — emit-hpp, a C++ header with RAII handles and std::expected results

**Owns:** `src/interop/**`, `src/driver/**`, `src/compile.ts`, `scripts/build.sh`, `tests/hpp/**`

**Merges after:** S15

`--emit-hpp` includes the C header and wraps it in `namespace <module>`:

- move-only classes for handles, calling `<name>_free` in the destructor;
- `std::expected<T, E>` for `Result` when `__cplusplus >= 202302L`, else `nish::result<T, E>`;
- `std::string_view` for string parameters and `std::span` for buffers.

Tests (`tests/run.js` section `hpp`) compile hosts with `clang++ -std=c++17` and `-std=c++23` under `-Wall -Werror` and run them.

## WP99 S19 — c-import reads a C++ header through a generated extern C shim

**Owns:** `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/driver/**`, `src/compile.ts`, `scripts/build.sh`, `docs/security/package-link.md`

**Merges after:** S9, S11, S25

`nish c-import --lang c++` runs clang with `-x c++` and walks the C++ AST. Within the D8 subset (decided: free functions, non-template classes with their virtual and non-virtual methods, constructors and destructors) it writes:

- a `.cpp` shim with one `extern "C"` `noexcept` wrapper per free function and per member function (`this` first), constructor (returning a new object) and destructor;
- overloads with a suffix from their parameter types;
- the Nish module that binds the shim, with a handle class per C++ class.

Every wrapper applies D8's exception rule: it catches everything and returns a `Result` error carrying `what()`, or a fixed message for an exception that is not a `std::exception`. Templates, other operators and virtual inheritance are listed as not bound. `nish.link.sources` accepts `.cpp` and `.cc`, compiled with `clang++` and linking `libstdc++` or `libc++` per target, as a grant. Tests: a `tests/link` case binding a small C++ class library, including a method that throws.

## WP99 S26 — callback parameters and discriminated unions at an export, in the C, C++ and Rust bindings

**Owns:** `src/interop/**`, `src/checker/**`, `src/codegen/**`, `src/features/**`, `tests/interop/**`, `tests/hpp/**`, `tests/rust/**`, `tests/cases/*export*`

**Merges after:** S6, S10, S15, S16, S18

Numbered last because it was split out of S15 on 2026-12-27, so that C++ and Rust do not wait for S6 and S10 ([Decisions](#decisions)). It comes after S16 and S18 because it writes its two shapes into their output as well as into the C header.

**Callback parameters.** An export whose parameter is a C function pointer (S10) is written with a function-pointer type in the C header and the `.hpp`, and as `Option<unsafe extern "C" fn(…)>` or its non-null form in Rust. A parameter that is a Nish function type (`g: (a: i32) => i32`) compiles today and is missing from the header without a word: the header says "No callable functions". It has no C spelling, so the header names the export as not declared, as it does for the other types it cannot write.

**Discriminated unions.** A [discriminated union](../../docs/LANGUAGE.md#discriminated-unions) at an export, refused today (NL4009, `tests/cases/reject_union_export_param`), is written as a C struct holding the tag beside a union of the variants' fields, copied as S6's import is (D3), and as a tagged `#[repr(C)]` struct in Rust with a safe `enum` over it. The NL4009 negative is rewritten for what stays refused, and the corpus programs that now compile get `file: "exit"` `DECLARED` entries in a file of its own under `tests/nish-cmp/`.

Tests: a C, a C++ and a Rust host call each shape, compiled under `-Wall -Werror` where the compiler takes it, and an export with a Nish function parameter is named in the header.

## WP99 S20 — the ABI conformance harness on aarch64 Linux, Apple arm64 and wasm32

**Owns:** `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`, `tests/abi-conformance/**`, `docs/wp10-ci.md`

**Merges after:** S5, S6, S7, S10, S13, S15, S16

The `abi-conformance` section runs on `ubuntu-24.04-arm` and `macos-latest` in `.github/workflows/ci.yml`, with a `scripts/ci-scope.mjs` lane whose read set covers `src/codegen/c-abi.ts`, the harness and its section in `tests/run.js`, tested in `node tests/run.js ci-scope`. The wasm32 basic C ABI shapes are proved against `clang --target=wasm32-wasi` under wasmtime. A shape that differs on a target is a bug in `src/codegen/c-abi.ts`, not an expected difference.

## WP99 S22 — the checker refuses a handle that outlives the handle it was opened from

**Owns:** `src/features/**`, `src/checker/**`, `src/analysis/**`, `src/diagnostics/**`, `std/**`, `examples/**`, `tests/ffi-handle.js`, `tests/link/ffi_handle*/**`, `docs/guide/language/**`

**Merges after:** S3, S8, S2; outside this plan: any open WP60 PR editing `src/checker/structs.ts` (#3597 merged)

Numbered after S21 because it was added later; S21 depends on it, and it uses no interface another stage adds, so it is built first of the open stages (decided by the owner on 2026-12-22).

**The hole.** A [handle class](../../docs/LANGUAGE.md#a-handle-class-a-class-that-owns-a-cptr) may be constructed from a handle lent to it, and nothing ties the two. Built from `tests/link/ffi_handle_lent`, with `Gpu` and `VertexBuffer` each owning a `CPtr`, this compiles under the 0.55.0 seed and closes the `Gpu` (401, 101, 201) before the buffer opened from it (408, 308):

```ts
const leak = (): VertexBuffer => {
  using g = new Gpu(1)
  return new VertexBuffer(g, 8)
}
```

A C library whose child free reads its parent (`vkDestroyBuffer(device, buffer)`) reads freed memory there. It is a hole in today's handle rules, so it reaches hand-written `std/` classes as well as S21's generated ones.

**The rule.** Decided (D10): compile time only, with no runtime fallback.

- **The tie.** A handle opened by `new C(...)` or by a factory call is tied to every handle passed to that call as a lent argument. Ties are transitive: a buffer opened from a device opened from an instance is tied to both.
- **The lender's scope.** A `using` binding's is its block; a lent parameter's is the call, which means the caller's own tie.
- **Refused.** A tied handle returned from the function whose `using` opened its lender (a factory may return a handle tied only to its own lent parameters, and its callers then inherit that tie); moved into a field of an object that does not also own the lender, or that owns it in a field declared after the child, since fields close in reverse order; put in a collection, captured, or bound by `using` in a scope wider than the lender's. Each is a new diagnostic code naming the child, the lender and the line where the lender closes.
- **Still legal.** Parent and child in one block, the child declared later (it closes first); a child owned by a field of an object that owns the parent in an earlier field; a child lent on to callees.

The rule errs toward refusing: a child that does not in fact need its lender (a file opened from a directory handle that the C library does not tie) is still refused while it escapes. There is no opt-out: a refused child is restructured so it closes inside its lender's scope.

**Sweep.** The rule may refuse programs that compile today. Grep `std/`, `examples/` and `tests/` for handle constructors and factories with a lent handle parameter, fix each one that escapes, and add `file: "exit"` `DECLARED` entries in a file of its own under `tests/nish-cmp/` for each corpus program it flips. A refusal of a compiling program is breaking, so it moves the 0.x minor.

Tests: a `tests/link` negative with an `expected.err` per refused route (the `leak` above, a field, an array, a capture, a wider `using`, a transitive tie), and positives for each legal shape with their close order in `expected.out`. Docs: the rule in `docs/LANGUAGE.md`'s handle-class section, a sentence on its guide page, and a `docs/security/c-import.md` row stating "a child handle is never closed after the handle it was opened from", citing the negatives.

## WP99 S21 — c-import generates a typed wrapper layer with Result errors, out-parameters as results, handle methods and factories

**Owns:** `src/tools/c-import/**`, `tests/c-import/**`, `scripts/interop-survey.mjs`, `src/driver/**`, `src/checker/**`, `docs/guide/using-nish/**`, `scalar.config.json`

**Merges after:** S9, S10, S12, S16, S19, S22

S12 generates a module that mirrors the header: `deflate(strm: z_streamp | null, flush: i32): i32`. That is checked and safe, but it is C's shape. Every caller re-checks a status code, passes a pointer for each result, and spells `ZSTREAM_` prefixes. This stage generates a second module on top of the mirror, so the idiomatic API is generated too and D9 still holds: nothing a person wrote declares C.

**Two layers, both generated into `.nish/c/<target>/`:**

| Import | What it is |
| --- | --- |
| `c:zlib/sys` | today's S12 module, the exact header mirror; the only layer the compiler checks against the header |
| `c:zlib` | the wrapper: ordinary Nish that imports `c:zlib/sys` and calls it, so the checker checks it like any other module |

A library with no wrapper overrides gets a `c:zlib` that re-exports `c:zlib/sys` with names converted (below), so the import a program writes does not change when overrides are added later.

**The overrides gain three keys**, read from the same `overrides` file S12 names. They say only where a function goes in the wrapper and what it is called; every fact about memory is the header's or S23's (D11). Each is checked against the header and refused when it does not fit (an `ok` constant the enum lacks, a `self` that is not a handle type, a `factory` that the header marks neither `ownership_returns` nor `nish:owns`), and a memory claim in them is refused.

```json
{
  "prefix": ["deflate", "Z_", "z_"],
  "errors": {
    "ZError": { "from": "int", "ok": ["Z_OK", "Z_STREAM_END"], "values": "Z_*" },
    "Errno": { "from": "negative-errno" }
  },
  "functions": {
    "deflateInit": { "factory": "ZStream", "returns": "ZError" },
    "deflate": { "self": "strm", "returns": "ZError" },
    "deflateEnd": { "self": "strm" }
  }
}
```

The rest comes from the header:

```c
int foo_get_size(foo *f, int *w __attribute__((annotate("nish:out"))),
                 int *h __attribute__((annotate("nish:out"))));
foo *foo_find(foo *f, const char *name __attribute__((annotate("nish:string(name_len)"))),
              size_t name_len);
void foo_close(foo *f) __attribute__((ownership_takes(foo, 1)));
```

| Rule | Generated Nish |
| --- | --- |
| `errors` with `from: "int"` and an `ok` set | an enum `ZError` of the matching constants, and every function whose `returns` names it gives `Result<T, ZError>` |
| `from: "negative-errno"`, `"null"`, `"false"` | the same, for a negative return carrying `-errno`, a NULL pointer, or a `false` `_Bool` |
| `nish:out` in the header | the pointer parameters become the result: one is the `T` of the return, several a generated interface; the wrapper declares the locals and passes their addresses |
| `self` | a method on the handle class S9 generates: `strm.deflate(Flush.Finish)` |
| `factory` | a top-level function returning the handle, or `Result<Handle, E>`: `deflateInit(level)` |
| `ownership_takes` in the header | the handle's `[Symbol.dispose]`, so `using` closes it |
| `nish:string(len)` in the header | one `string` parameter passed as its byte pointer and length, with no NUL check, for C length APIs and Rust's `&str` |
| `prefix` | stripped from names, and the rest made camelCase; a clash between two converted names is refused with both |

A factory is a top-level function because a Nish method may not return a handle (`docs/LANGUAGE.md`, "A handle class"). One that returns a `Result` has to look at the handle first, and today it cannot: a factory's every `return` is a handle it opens there, so `const h = new T(...)`, a test and `return Ok(h)` are refused. This stage allows that shape in a generated wrapper only: the handle is bound once, its `status` and `opened()` are read, and each path either returns it or closes it. For an opener S24 binds, a status outside the `ok` set closes the handle, if C gave one, and is the `Err`; an `ok` status with no handle, as `sqlite3_prepare_v2` gives for an empty statement, is an `Err` with a member the generated enum adds, `NoHandle`. The closed handle takes its message with it, so a program that wants `sqlite3_errmsg` opens the class from `c:sqlite/sys`, or lists no `factory` for it. An iterator API (`foo_next(it)` returning NULL at the end) wraps as a `next(): T | null` method, since a user class cannot declare `[Symbol.iterator]` (NL1041). A function with a callback parameter is wrapped only once S10 binds it.

**A child must not outlive its parent.** Many libraries open an object from another one and require the child be freed first: a statement from a database, a buffer from a device, a stream from a context. Nish does not enforce that today. Built from `tests/link/ffi_handle_lent`, with `Gpu` and `VertexBuffer` each owning a `CPtr` so both are handle classes, this program compiles under the 0.55.0 seed. It closes the `Gpu`'s fence, device and instance (401, 101, 201) before the buffer opened from them (408, 308):

```ts
const leak = (): VertexBuffer => {
  using g = new Gpu(1)
  return new VertexBuffer(g, 8)
}
```

Its C library's `buffer_close` does not read the device, so nothing fails. A library whose child free reads its parent (`vkDestroyBuffer(device, buffer)`) would read freed memory. No entry marks the relation, because one that was left out would be a hole: the wrapper passes every handle a factory's C function takes as a lent parameter, and S22 ties the result to each.

**Decided (D10): the compiler enforces it.** S22 makes the checker tie a handle built from a lent handle to its lender and refuse every route by which it could outlive it. The wrapper generates each child factory with its parent as a lent parameter (`openBuffer(device, size)`), so a program that would close the parent first does not compile. No table, no runtime check, and no runtime error to handle. S21 depends on S22.

**`nish c-import --suggest`** reports what a header lacks, from name patterns (`*_new`/`*_free`, `*_open`/`*_close`, `*_create`/`*_destroy` pairs, a pointer followed by a `size_t`, a trailing pointer to a scalar, an `int` return with a `*_OK` constant), each with its reason. It writes the shape keys as a draft overrides file next to the configured one, never over it, and the memory facts as a patch to the header for the library's author. The build never reads either, so a guess never reaches a program; a memory fact reaches it only once the library's own header, or S23's reviewed set, carries it.

**C++ and Rust.** S19's shim already returns a `Result` for an exception, so its wrapper adds methods on the class handle, C++ default arguments as Nish default parameters, and overloads by their suffix. A Rust crate's cbindgen header gets the same shape keys (a `#[repr(C)]` status enum is an `errors` entry) under the same D11 rule. cbindgen marks a reference `_Nonnull` through its `ptr.non_null_attribute` setting, which the crate's author turns on; it writes no count, ownership or string annotation, so a crate's `Box` constructor and `&str` pair bind as handles and strings once its header carries them, and opaque until then.

Tests: per rule, a `tests/c-import/` case pinning the generated wrapper and a `tests/link` case calling it; a negative per refused override with an `expected.err`, including a memory claim in `functions`; a `tests/link` negative where generated wrapper code would let a child outlive its parent, refused by S22's rule; `--suggest` over zlib and sqlite3 pinned against a reviewed draft. Survey: the wrapper adds no bound count, so §3 records how many zlib and sqlite3 functions wrap with a `Result` and how many with a method. Docs: a `docs/guide/` page and route on the wrapper layer, the `docs/LANGUAGE.md` note that `c:<name>/sys` is the checked mirror, and `docs/security/c-import.md` rows citing the checks.

## Running the stages

One stage is one PR. Two stages that edit the same file are ordered by a **Merges after:** edge, which blocks the merge and not the work. A stage waits to start only when it uses an interface the earlier one introduces, or when most of its lane is the earlier stage's.

Two stages with no edge between them may still share a file: S18 and S19 in `src/driver/`, `src/compile.ts` and `scripts/build.sh`, and S15 with S5, S6 and S7 in `src/codegen/` and `src/features/`. They merge in whichever order they are ready, and the later one syncs with `main` first.

**Shared (append-only):** `tests/run.js`, `tests/nish-cmp.js`, `src/diagnostics/codes.ts`, `docs/LANGUAGE.md`, `docs/wp99-native-interop.md`, `docs/security/c-import.md`, `docs/security/README.md`, `docs/guide/using-nish/c-import.md`, `docs/guide/using-nish/cli.md`, `docs/guide/using-nish/interop.md`, `docs/guide/language/memory.md`, `docs/AI.md`, `scalar.config.json`, `bench/instructions.json`, `scripts/undocumented.txt`

Any stage may append to these. In them, a stage also corrects a sentence, count or pin that its own change makes false, and nothing else. `src/diagnostics/codes.ts` is a numbered registry other plans add to at the same time: after a sync with `main`, renumber the stage's new codes to the next free ones (`scripts/gen-diagnostic-codes.mjs --check`).

**New tests.** Any stage may add new files under `tests/cases/`, `tests/link/`, `tests/wordings/` and `docs/cookbook/`, named for its construct, and may update an existing `docs/cookbook/` snippet whose IR or spelling its change moves.

`node tests/run.js <word>` selects by a substring of the name, so a new link case starts with a prefix its stage's `verification` selects: `ffi_`, `pkg_link_`, `c_import_` or `manifest_`.

**Generated.** Any stage regenerates, and never edits by hand: `tests/self/goldens/checked/**`, `tests/differential/` goldens, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/manifest.json`.

## Decisions

- **C++ and Rust come first.** The owner, 2026-12-27 ([the decision](https://github.com/amritk/nish/issues/2790#issuecomment-8108740740)): S19 merges after S25 only. S15 is built next to it with enums, handle classes and structs, and its callback parameters and unions are a follow-up stage after S6 and S10 (S26). S18 merges after S15. S16 merges after S15, S18 and S19, and its merge still needs the owner's yes.
- **What that order costs is accepted.** The owner, same decision: S12 later has to carry C++ headers in `nish.cImports`, S13 has to cover the modules S19 generates, S20 and S21 come after Rust, so Rust ships before its shapes are proved on ARM and wasm, and more PRs meet in `src/driver/` and `src/compile.ts`.

## Acceptance criteria

1. `nish c-import` binds functions from `lzma.h`, `pcre2.h` and `openssl/evp.h`, and the survey (`node scripts/interop-survey.mjs`) reports a higher bound count for `zlib.h` and `expat.h` than S0's recorded baseline of 78 and 39.
2. A Nish program passes and receives C's `signed char` and `short`, a struct by value, a variadic argument, and a pointer buffer of each element type S4 names, and reads and writes a C global, with results equal to the same calls made from C.
3. `readCBytes` and `writeCBytes` round-trip bytes with a C helper. `--deny ffi` refuses both, and a negative count is the only panic of `readCBytes`.
4. The `abi-conformance` section compares Nish with clang-compiled C for by-value structs, bit-fields and array fields, variadics and callbacks, and passes. CI runs it on every target S20 names.
5. A C function pointer stored by C can call back into Nish after the call that registered it returns, and a released callback is refused or reported as S10 states, never undefined.
6. A program can `import` from `c:<library>` with no checked-in C declarations; a hand-written C declaration outside generated code is refused with a diagnostic naming the replacement.
7. Every `nish.link` key a dependency declares is refused until the root package grants it.
8. `nish build --lib static` and `--lib shared` each produce a library that a C program links and calls, and a panic in it reaches the hook the host set with `nish_set_panic_hook`.
9. A C++ program compiles against the generated `.hpp`, and a Rust program builds against the generated crate; both call Nish and get the expected results.
10. `nish c-import` binds a C++ header's supported classes and functions through a generated shim, and names each construct it does not support.
11. A handle opened from another handle cannot outlive it: the leak, field, array, capture, wider-`using` and transitive cases are each refused at compile time, with no runtime check added.
12. For a real C library, the generated wrapper returns `Result` for status codes and out-parameters as results, with no memory claim accepted from the overrides file.
13. The guide has pages for importing C, linking, building a library and Rust, and the examples on them compile as printed.
14. Cross-language LTO and the boundary benchmark (S17) are recorded with their figures. This waits on WP94 (#2465).

## Out of scope

- The MSVC ABI, a Windows host, and conformance runs of by-value and variadic calls on LLP64. Windows stays a cross target through mingw (`x86_64-w64-windows-gnu`, `src/codegen/target.ts:98`), and the Windows modules in `std/` still move to `c:` in S13.
- `va_list`, and `setjmp`/`longjmp` across the boundary.
- C++ templates, exceptions crossing into Nish frames, and RTTI.
- Publishing a crate or a C++ package to a registry (D7).
- Zig, Swift and Go, which reach Nish through S15's C header.
- WP66 S6's callbacks during a call (#1997), and WP30 S2's caller-owned destination (#1948).

## Tests

- `tests/cases/ffi_*` and `tests/cases/reject_ffi_*` hold the construct round trips and negatives. Mirror `tests/cases/ffi_array_field_*`.
- `tests/link/ffi_*` holds linked C, negatives with an `expected.err`, and new diagnostic codes. Mirror `tests/link/ffi_array_field_bitfield`.
- `tests/c-import/` holds generator cases, plus S0's fixture header.
- New `tests/run.js` sections: `abi-conformance` (S5), `c-annotations` (S23, S24), `rust` (S16) and `hpp` (S18).

## Verification

Each stage's `verification` line in the frontmatter. In addition, every stage runs everything CLAUDE.md's definition of done requires:

- `npm run lint:dead` and `node docs/check-links.mjs`;
- for `src/` changes, `node tests/run.js wasi` and `node tests/run.js performance`;
- `NISH=build/nish bash docs/cookbook/regen.sh --check`;
- nish-cmp, for any IR move;
- `node tests/self/goldens.js --update`;
- CI's nine test shards green on the head.

Each stage reruns `node scripts/interop-survey.mjs` and records the moved count in the design note's §3.
