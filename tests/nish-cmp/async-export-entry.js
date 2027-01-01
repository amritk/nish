// An exported `async` function that waits gets an entry of its own, which runs it to its end (WP97 S15). Each `undo` takes out only what that adds, so it covers a file only while the entries are all that moved in it.
const changelog = "An exported async function runs to its end in a Node addon"

/** The entry of one exported `async` function: its frame on the stack, and the loop that runs its task and the others to their end. */
const ENTRY =
  /^define (?!internal|[^\n(]*@main\()[^\n]* \{\nentry:\n(?:[^}\n][^\n]*\n|\n)*?async\.poll:\n(?:[^}\n][^\n]*\n|\n)*?async\.done:\n(?:[^}\n][^\n]*\n|\n)*?\}\n\n/gm

/** What an entry calls, which a module declares for it unless something else there does. */
const CALLED = ["nish.async.drain", "nish.async.run", "llvm.trap"]

/** The loop over the executor where no task has a kind, so the entries are all it was written for. */
const LOOP =
  /\n; the loop over the executor in runtime-async\.c\n(?:(?!\n {2}switch i32 %kind)[\s\S])*\n {2}switch i32 %kind, label %bad \[ {2}\]\n\nbad:\n[^}]*\}\n/

const withoutEntries = (text) => {
  let rest = text.replace(ENTRY, "")
  const unlooped = rest.replace(LOOP, "")
  if (!/call [^\n]*@nish\.async\.(?:run|drain)\(/.test(unlooped)) {
    rest = unlooped
  }
  for (const name of CALLED) {
    if (rest.split(`@${name}(`).length === 2) {
      rest = rest.replace(new RegExp(`^declare [^\\n]*@${name.replaceAll(".", "\\.")}\\([^\\n]*\\n`, "m"), "")
    }
  }
  return rest
}

/** The shim's cleanup hook and what keeps the addon loaded: the header they need, their functions, and the calls. */
const withoutHook = (text) =>
  text
    .replace(/^#ifdef NISH_THREADS\n#ifndef _GNU_SOURCE\n[\s\S]*?^#include <dlfcn\.h>\n#endif\n/m, "")
    .replace(/^#ifdef NISH_THREADS\nstatic NISH_TLS int nish_napi_ends_async;\n[\s\S]*?^#endif\n\n/m, "")
    .replace(/^#ifdef NISH_THREADS\n {2}if \(!nish_napi_ends_async &&\n[\s\S]*?^#endif\n/m, "")

export const declared = [
  {
    changelog,
    why: "a module that exports an `async` function which waits defines it under its own name, where the release defined its `.resume` alone and a host that loaded the addon found no such symbol",
    undo: withoutEntries,
  },
  {
    changelog,
    why: "the shim of an addon with such an export gives back a thread's tasks, tables and poller when that thread is done with it, and stays loaded for the pool's threads, which are never done",
    undo: withoutHook,
  },
  ...["later.ll", "main.ll"].map((file) => ({
    program: "tests/link/napi_async_export/main.ts",
    file,
    changelog,
    why: "a program new in this change that is built as an addon: `drained` spawns and never waits, so it is a suspending function there, called through its `.resume`, where the release compiled a plain one",
  })),
]
