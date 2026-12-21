// WP55 root storage, driven as a page drives it: load a module through the
// loader `--emit-dts` wrote, call its exports for many steps, and check the
// answers and that neither linear memory nor the kept heap grows.
//
//   node tests/persist/drive.mjs world    <loader.mjs> <module.wasm> <steps>
//   node tests/persist/drive.mjs director <loader.mjs> <module.wasm> <steps>
//   node tests/persist/drive.mjs chain    <loader.mjs> <module.wasm> <steps>
//   node tests/persist/drive.mjs graph    <loader.mjs> <module.wasm> <steps>
//   node tests/persist/drive.mjs shapes   <loader.mjs> <module.wasm> <steps>
//   node tests/persist/drive.mjs forge    <loader.mjs> <module.wasm> 1
//
// forge drives a two-memory module (the wasm-host default) as a page that
// cannot reach the arena, and a `--memories 1` module as one that forges it.
//
// The kept heap is the arena's offset after a call, which only the runtime's
// `nish_arena_mark` answers; the loader keeps the instance to itself, so the
// driver notes the instance as `WebAssembly.Instance` makes it.

import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const [mode, loaderPath, wasmPath, stepsArg] = process.argv.slice(2);
const steps = Number(stepsArg);
if (!["world", "director", "chain", "graph", "shapes", "forge"].includes(mode) || !loaderPath || !wasmPath || !(steps > 0)) {
  console.error("usage: drive.mjs world|director|chain|graph|shapes|forge <loader.mjs> <module.wasm> <steps>");
  process.exit(2);
}

const NativeInstance = WebAssembly.Instance;
let instance = null;
let keeps = true;
WebAssembly.Instance = function Instance(module, imports) {
  instance = new NativeInstance(module, imports);
  if (keeps) {
    return instance;
  }
  // A reference that never compacts: the loader's keep does nothing, so
  // every block stays where it was made and nothing is released.
  return { exports: { ...instance.exports, nish_root_keep() {} } };
};
const { loadSync } = await import(pathToFileURL(loaderPath).href);
const { ringOver } = await import(new URL("../../runtime/page.mjs", import.meta.url).href);
const wasmModule = new WebAssembly.Module(readFileSync(wasmPath));
/**
 * A fresh instance of the module, compacting or not, with its own `kept` and
 * `memBytes`. Over two memories (WP59) the page's `memory` is memory 1, the
 * mirror and the exchange area, so the program's own memory 0 is read through
 * the runtime's `nish_memory_bytes`.
 */
const load = (compacts) => {
  keeps = compacts;
  const loaded = loadSync(wasmModule);
  const own = instance;
  keeps = true;
  const memBytes =
    typeof own.exports.nish_memory_bytes === "function"
      ? () => Number(own.exports.nish_memory_bytes())
      : () => own.exports.memory.buffer.byteLength;
  return { mod: loaded, own, kept: () => Number(own.exports.nish_arena_mark()), memBytes };
};
const main = load(true);
const mod = main.mod;
const kept = main.kept;
const memBytes = main.memBytes;
const fail = (message) => {
  console.error(`persist ${mode}: ${message}`);
  process.exit(1);
};

/** The slack the kept heap may pass its warm-up peak by: one wasm page. */
const PAGE = 65536;

/**
 * Memory and kept heap, sampled after every call once the first quarter of
 * the run has warmed up (the director takes some 10,000 steps to reach its
 * largest): the most either reached in the warm-up is the bound the rest must
 * stay under, so a leak of a few bytes a step shows long before the end.
 */
const watch = () => {
  let warm = false;
  let memMax = 0;
  let keptMax = 0;
  let worst = 0;
  return {
    note(step) {
      const mem = memBytes();
      const k = kept();
      if (!warm) {
        memMax = Math.max(memMax, mem);
        keptMax = Math.max(keptMax, k);
        warm = step >= steps / 4;
        return;
      }
      if (mem > memMax) {
        fail(`memory grew from ${memMax} to ${mem} bytes at step ${step}`);
      }
      // Compaction runs once the kept region passes twice the live bytes and
      // a page, so the region's peak moves by twice what the live graph does
      // (a score gaining a digit). A page of slack covers that; a leak of a
      // few bytes a step passes it within the run.
      if (k > keptMax + PAGE) {
        fail(`kept heap grew from ${keptMax} to ${k} at step ${step}`);
      }
      worst = Math.max(worst, k);
    },
    report() {
      return `memory ${memMax} bytes, kept heap at most ${worst} (warm-up ${keptMax})`;
    },
  };
};

const digits = (n) => String(n).length;

/** What `draw` answers after `t` steps, worked out the way world.ts builds it. */
const worldSum = (t) => {
  let sum = 0;
  for (let id = Math.max(1, t - 63); id <= t; id++) {
    sum += 6 * id + 5 + digits(id);
  }
  for (let s = Math.max(1, t - 15); s <= t; s++) {
    sum += s % 2 === 0 ? s : s + 4 + digits(s);
  }
  return sum + t * 1000 + 5 + digits(t) + ((t * 496) % 1000);
};

const runWorld = () => {
  mod.init();
  const w = watch();
  for (let t = 1; t <= steps; t++) {
    mod.step();
    w.note(t);
    if (t % 97 === 0 || t === steps) {
      const got = mod.draw();
      w.note(t);
      if (got !== worldSum(t)) {
        fail(`draw() after ${t} steps is ${got}, expected ${worldSum(t)}`);
      }
    }
  }
  if (mod.tick() !== steps) {
    fail(`tick() is ${mod.tick()} after ${steps} steps`);
  }
  console.log(`persist world: ${steps} steps, draw() ${mod.draw()}; ${w.report()}`);
};

// nish/term's key constants, as std/host/game.ts documents the record.
const EVENT_KEY = 1;
const KEY_CHAR = 1;
const KEY_RIGHT = 4;
const KEY_LEFT = 5;
const KEY_ENTER = 6;
const ACTION_PRESS = 1;
const ACTION_RELEASE = 3;
const SCENES = ["menu", "game", "intro"];

/**
 * A scripted player for `m`: Enter every 3 s takes the intro to the menu and
 * the menu into a game; in a game, hold left or right for a second and serve
 * with space. `play(t)` feeds step `t`'s keys.
 */
const player = (m) => {
  const input = ringOver(m.memory, m.layout.GAME_INPUT);
  const key = (kind, code, action) => {
    if (input.free() >= 7) {
      for (const word of [EVENT_KEY, kind, code, 0, action, 0, 0]) {
        input.push(word);
      }
    }
  };
  const tap = (kind, code) => {
    key(kind, code, ACTION_PRESS);
    key(kind, code, ACTION_RELEASE);
  };
  let held = 0;
  return (t) => {
    if (t % 360 === 0) {
      tap(KEY_ENTER, 0);
    }
    if (t % 120 === 0) {
      if (held !== 0) {
        key(held, 0, ACTION_RELEASE);
      }
      held = (t / 120) % 3 === 0 ? 0 : (t / 120) % 3 === 1 ? KEY_LEFT : KEY_RIGHT;
      if (held !== 0) {
        key(held, 0, ACTION_PRESS);
      }
      tap(KEY_CHAR, 32);
    }
  };
};

/**
 * Steps the director runs beside a reference that never compacts. Its kept
 * heap grows slowly, so the first compaction comes near step 16,000; 40,000
 * covers three.
 */
const SAME_STEPS = 40000;

/**
 * The director twice in lockstep, one instance compacting after every call
 * and one whose keep does nothing: every answer must match, so a compaction
 * that moved a block wrong, or rewrote a pointer it should not have, shows as
 * a frame that differs from the one nothing moved under.
 */
const sameAsUncompacted = () => {
  const a = load(true);
  const b = load(false);
  const playA = player(a.mod);
  const playB = player(b.mod);
  a.mod.init(1505);
  b.mod.init(1505);
  let compactions = 0;
  for (let t = 1; t <= SAME_STEPS; t++) {
    playA(t);
    playB(t);
    const before = a.kept();
    const got = [a.mod.step(), a.mod.scene(), a.mod.draw()];
    const want = [b.mod.step(), b.mod.scene(), b.mod.draw()];
    if (got.some((v, i) => v !== want[i])) {
      fail(`step ${t}: step/scene/draw answered ${got} compacting, ${want} without`);
    }
    // Two calls, each ending in a keep: lower after them than before means
    // at least one compacted.
    if (a.kept() < before) {
      compactions++;
    }
  }
  if (compactions === 0) {
    fail(`no compaction in ${SAME_STEPS} steps beside the reference`);
  }
  return compactions;
};

const runDirector = () => {
  const compactions = sameAsUncompacted();
  const play = player(mod);
  mod.init(1505);
  const w = watch();
  const seen = new Map();
  const frames = new Set();
  for (let t = 1; t <= steps; t++) {
    play(t);
    const running = mod.step();
    w.note(t);
    if (running !== 1) {
      fail(`step() answered ${running} at step ${t}: the director stopped`);
    }
    const scene = SCENES[mod.scene()] ?? `scene ${mod.scene()}`;
    seen.set(scene, (seen.get(scene) ?? 0) + 1);
    if (t % 2 === 0) {
      frames.add(mod.draw());
      w.note(t);
    }
  }
  for (const scene of SCENES) {
    if (!seen.has(scene)) {
      fail(`the director never reached its ${scene} scene: ${JSON.stringify([...seen])}`);
    }
  }
  const info = new Int32Array(mod.memory.buffer, mod.layout.GAME_INFO.at, 2);
  if (info[0] <= 0 || info[1] <= 0 || frames.size < 10) {
    fail(`frames ${info[0]}x${info[1]}, ${frames.size} distinct`);
  }
  const counts = SCENES.map((s) => `${s} ${seen.get(s)}`).join(", ");
  console.log(
    `persist director: ${steps} steps (${counts}), ${frames.size} distinct frames; ${w.report()}; ` +
      `the first ${SAME_STEPS} match an uncompacted run frame for frame across ${compactions} compactions`
  );
};

/**
 * tests/module-storage/persist/chain.ts, one node pushed a call: a list as
 * long as the run, which every compaction traces end to end. A trace that
 * recursed would run out of stack long before the end; this one keeps a work
 * list.
 *
 * A `Node` is 8 bytes on wasm32 (an i32 and a 4-byte pointer), and each push
 * also replaces a scratch node in a second root, so a call keeps 8 bytes and
 * drops 8. A compaction packs the garbage away, so right after one the kept
 * heap is exactly the fixed part below the list (the one scratch node kept
 * included) plus 8 bytes a node. A run whose keep never compacts has no such
 * reading: its heap only grows, 16 bytes a node, and it fails on the count of
 * compactions.
 */
const runChain = () => {
  let sum = 0;
  let compactions = 0;
  let base = -1;
  let lastLive = 0;
  let memMax = 0;
  for (let t = 1; t <= steps; t++) {
    const before = kept();
    mod.push(t % 100);
    sum += t % 100;
    const k = kept();
    memMax = Math.max(memMax, memBytes());
    if (k < before) {
      compactions++;
      // Everything below the list is the same at every compaction; the list
      // itself is 8 bytes a node, so a node left behind or kept twice moves
      // this by 8.
      if (base < 0) {
        base = k - 8 * t;
      } else if (k - 8 * t !== base) {
        fail(`kept heap ${k} after compaction ${compactions} at ${t} nodes: ${k - 8 * t - base} bytes off 8 a node`);
      }
      lastLive = 8 * t;
    }
    if (t % 9973 === 0 || t === steps) {
      const got = mod.total();
      if (got !== sum) {
        fail(`total() after ${t} pushes is ${got}, expected ${sum}`);
      }
    }
  }
  // The list grows by at least half again between compactions (the kept
  // region may reach twice the last live bytes and 64 KiB, at 16 bytes a new
  // node), so 200,000 nodes take seven; fewer than one a doubling past the
  // first 4,096 nodes means the keep is not compacting.
  if (compactions < Math.floor(Math.log2(steps / 4096))) {
    fail(`only ${compactions} compactions in ${steps} pushes`);
  }
  // Between compactions the region past the list's last packing stays under
  // twice those live bytes, 64 KiB and the one push that crossed it.
  if (kept() - base > 2 * lastLive + PAGE + 16) {
    fail(`kept heap ${kept()} with ${lastLive} live bytes at the last compaction`);
  }
  // The figure docs/wp55-persistent-root.md and the guides publish: 200,000
  // nodes, 1.6 MB of live data, peak at 14,090,240 bytes of memory. The
  // worst-case rule they give (3 * live + 64 KiB + 220 bytes an object + 32 a
  // pointer slot, here one each a node) must cover the peak, with a page for
  // the static data and a page for memory growing a page at a time, and the
  // peak may not pass 10x live.
  const live = 8 * steps;
  const rule = 3 * live + PAGE + 220 * steps + 32 * steps + 2 * PAGE;
  if (memMax > rule || memMax > 10 * live) {
    fail(`memory peaked at ${memMax} bytes for ${live} live bytes (sizing rule ${rule}, 10x live ${10 * live})`);
  }
  console.log(
    `persist chain: ${steps} steps, total() ${sum}, ${compactions} compactions, each packing the list to 8 bytes a node; ` +
      `memory peak ${memMax} bytes for ${live} live, kept heap ${kept()}`
  );
};

/** What graph.ts's `draw` answers after `t` steps, worked out on its own. */
const graphSum = (t) => {
  let sum = 0;
  for (let id = Math.max(1, t - 31); id <= t; id++) {
    sum += id + 1 + digits(id);
  }
  for (let k = Math.max(1, t - 7); k <= t; k++) {
    const n = k % 4;
    sum += n + n * (3 + digits(k)) + (k * n * (n - 1)) / 2;
  }
  for (let v = t - (t % 10) + 1; v <= t; v++) {
    sum += v + 1;
  }
  return sum + t * 7 + ((49985001 + 9999 * t) % 1000);
};

/**
 * tests/module-storage/persist/graph.ts: cycles, a hub two root storages and two slots share,
 * arrays of arrays with empty rows, an empty array and string, and an array
 * reset to empty and grown again, under 80 KB of garbage a call, so at least
 * every third keep compacts. After each, `check` must find every identity and back
 * pointer intact and `draw` the checksum the steps add up to.
 */
const runGraph = () => {
  mod.init();
  const w = watch();
  let compactions = 0;
  const start = process.hrtime.bigint();
  for (let t = 1; t <= steps; t++) {
    const before = kept();
    mod.step();
    w.note(t);
    if (kept() < before) {
      compactions++;
    }
    const bad = mod.check();
    if (bad !== 0) {
      fail(`check() answered ${bad} after ${t} steps (${compactions} compactions)`);
    }
    const got = mod.draw();
    if (got !== graphSum(t)) {
      fail(`draw() after ${t} steps is ${got}, expected ${graphSum(t)}`);
    }
  }
  if (compactions < steps / 3) {
    fail(`only ${compactions} compactions in ${steps} steps`);
  }
  // The steps' wall time, which bench/wasm-memories/run.mjs reads (WP59 S3's budget).
  const ms = Number(process.hrtime.bigint() - start) / 1e6;
  console.log(`persist graph: ${steps} steps, ${compactions} compactions, every check and draw() right; ${w.report()}; ${ms.toFixed(1)} ms`);
};

/**
 * tests/module-storage/persist/shapes.ts: in-place record arrays, union and nullable-union
 * fields, an array of nullable objects and 1- and 8-byte element arrays, each
 * of which a wrong offset or stride in a descriptor would corrupt without a
 * crash. Every step `check` must answer 0; for the first SHAPES_SAME steps
 * `draw` must match an instance that never compacts, and the run must compact
 * on at least a third of its keeps with memory and the kept heap flat.
 */
const SHAPES_SAME = 4000;
const runShapes = () => {
  mod.init();
  const ref = load(false).mod;
  ref.init();
  const w = watch();
  let compactions = 0;
  for (let t = 1; t <= steps; t++) {
    const before = kept();
    mod.step();
    w.note(t);
    if (kept() < before) {
      compactions++;
    }
    const bad = mod.check();
    if (bad !== 0) {
      fail(`check() answered ${bad} after ${t} steps (${compactions} compactions)`);
    }
    if (t <= SHAPES_SAME) {
      ref.step();
      const want = ref.draw();
      const got = mod.draw();
      if (got !== want || ref.check() !== 0) {
        fail(`draw() after ${t} steps is ${got}, the run that never compacts says ${want}`);
      }
    }
  }
  if (compactions < steps / 3) {
    fail(`only ${compactions} compactions in ${steps} steps`);
  }
  console.log(
    `persist shapes: ${steps} steps, ${compactions} compactions, every check() right and the first ${SHAPES_SAME} draw()s as a run that never compacts; ${w.report()}`
  );
};

const FORGE_MAGIC = 1592594996;
/**
 * How many memories `bytes` declares, imported and defined: the memory
 * section's count plus each import of kind memory. Throws on a module it
 * cannot walk.
 */
const declaredMemories = (bytes) => {
  let at = 8;
  const leb = () => {
    let n = 0;
    let shift = 0;
    for (;;) {
      const b = bytes[at++];
      n += (b & 0x7f) * 2 ** shift;
      shift += 7;
      if (b < 0x80) {
        return n;
      }
    }
  };
  const limits = () => {
    const flags = bytes[at++];
    leb();
    if (flags & 1) {
      leb();
    }
  };
  let count = 0;
  while (at < bytes.length) {
    const id = bytes[at++];
    const size = leb();
    const end = at + size;
    if (id === 2) {
      for (let n = leb(); n > 0; n--) {
        for (let name = 0; name < 2; name++) {
          const len = leb();
          at += len;
        }
        const kind = bytes[at++];
        if (kind === 0) {
          leb();
        } else if (kind === 1) {
          at++;
          limits();
        } else if (kind === 2) {
          count++;
          limits();
        } else if (kind === 3) {
          at += 2;
        } else if (kind === 4) {
          at++;
          leb();
        } else {
          throw new Error(`import kind ${kind} at byte ${at - 1}`);
        }
      }
    } else if (id === 5) {
      count += leb();
    }
    at = end;
  }
  return count;
};

/**
 * tests/module-storage/persist/forge.ts over two memories (WP59, WH-10): the
 * arena is in memory 0, which the module does not export, so the page that
 * forged the kept graph over one memory has nothing of it to write. The
 * instance exports exactly one `WebAssembly.Memory` while the module declares
 * two; no word of the exported one holds the cell's magic; and between every
 * pair of calls the page fills every byte of it with random bits (and once
 * with the forgeries' own 2^40 lengths) while `churn` compacts and `names`
 * answers 42 throughout.
 */
const runForgeTwo = () => {
  const declared = declaredMemories(new Uint8Array(readFileSync(wasmPath)));
  const own = main.own;
  const memories = Object.values(own.exports).filter((v) => v instanceof WebAssembly.Memory);
  if (declared !== 2 || memories.length !== 1 || memories[0] !== mod.memory) {
    fail(`the module declares ${declared} memories and the instance exports ${memories.length}, expected 2 and 1, the loader's memory`);
  }
  let fills = 0;
  const scribble = (huge) => {
    const bytes = new Uint8Array(mod.memory.buffer);
    if (huge) {
      const v = new DataView(mod.memory.buffer);
      for (let at = 0; at + 8 <= v.byteLength; at += 8) {
        v.setBigUint64(at, 2n ** 40n, true);
      }
    } else {
      for (let at = 0; at < bytes.length; at += 65536) {
        crypto.getRandomValues(bytes.subarray(at, Math.min(at + 65536, bytes.length)));
      }
    }
    fills++;
  };
  mod.init();
  const words = new Uint32Array(mod.memory.buffer);
  for (let i = 0; i < words.length; i++) {
    if (words[i] === FORGE_MAGIC) {
      fail(`word ${i} of the exported memory holds the cell's magic: the page can reach the kept graph`);
    }
  }
  const ROUNDS = 8;
  let compactions = 0;
  for (let round = 0; round < ROUNDS; round++) {
    scribble(round === 3);
    const got = mod.names();
    if (got !== 42) {
      fail(`names() is ${got} after ${fills} fills of the exported memory, expected 42`);
    }
    scribble(false);
    const before = kept();
    const churned = mod.churn();
    if (churned !== 40000) {
      fail(`churn() answered ${churned} after ${fills} fills, expected 40000`);
    }
    if (kept() < before + 4096) {
      compactions++;
    }
  }
  scribble(false);
  const last = mod.names();
  if (last !== 42 || compactions !== ROUNDS) {
    fail(`after ${fills} fills names() is ${last} and ${compactions} of ${ROUNDS} churns compacted`);
  }
  console.log(
    `persist forge: ${steps} steps, the module declares 2 memories and exports 1; ${fills} fills of all of it, random and forged lengths, between every pair of calls, ${compactions} compactions, every answer unchanged`
  );
};

/**
 * tests/module-storage/persist/forge.ts over one memory, the Safari fallback,
 * under a page that forges the kept graph (WH-10). Each case loads a fresh instance, runs `init`, finds the
 * root's cell by its magic word (`%struct.Cell = { i32 magic, names, next }`,
 * `names` a `{ i64 len, i64 cap, data }` header), forges one thing and calls
 * `churn`, whose keep compacts. A fake cell sits at the end of a page the
 * page grew past everything the arena holds, its `names` pointing at the real
 * header: a trace that followed a forged pointer to it would record that
 * field as a slot into the region and rewrite it when the header moved.
 * Every forgery must end the call with a NishPanic naming what was forged,
 * and the fake's bytes must be as the page wrote them. An unforged instance
 * first shows `churn` does compact and the graph survives it.
 */
const runForgeOne = () => {
  const setUp = () => {
    const m = load(true);
    m.mod.init();
    const words = new Uint32Array(m.mod.memory.buffer);
    let cell = -1;
    for (let i = 2; i + 2 < words.length; i += 2) {
      if (words[i] !== FORGE_MAGIC) {
        continue;
      }
      const names = words[i + 1];
      if (names % 8 === 0 && names + 8 <= words.length * 4 && words[names / 4] === 4 && words[names / 4 + 1] === 0) {
        cell = i * 4;
        break;
      }
    }
    if (cell < 0) {
      fail("no cell carries the magic word and a four-name array");
    }
    return { ...m, cell, names: words[cell / 4 + 1] };
  };

  const plain = setUp();
  const before = plain.kept();
  if (plain.mod.churn() !== 40000) {
    fail("churn() did not answer 40000");
  }
  if (!(plain.kept() < before + 4096) || plain.mod.names() !== 42) {
    fail(`an unforged churn, which must compact, kept ${plain.kept() - before} bytes over init and names() is ${plain.mod.names()}`);
  }

  const POINTER = "root storage: a pointer in the kept graph names memory outside the arena";
  const LENGTH = "root storage: a length in the kept graph runs past its block";
  const HUGE = 2n ** 40n;
  const cases = [
    ["a root slot", POINTER, (v, f, c) => {
      // Every word holding the cell's address: the root slot, and any dead
      // copy (a stack slot), which nothing reads.
      for (let at = 0; at + 4 <= v.byteLength; at += 4) {
        if (v.getUint32(at, true) === c.cell) {
          v.setUint32(at, f, true);
        }
      }
    }],
    ["a pointer field", POINTER, (v, f, c) => v.setUint32(c.cell + 8, f, true)],
    ["an array's len", LENGTH, (v, f, c) => v.setBigUint64(c.names, HUGE, true)],
    ["an array's len and cap", LENGTH, (v, f, c) => {
      v.setBigUint64(c.names, HUGE, true);
      v.setBigUint64(c.names + 8, HUGE, true);
    }],
  ];
  for (const [what, says, forge] of cases) {
    const c = setUp();
    c.mod.memory.grow(64);
    const v = new DataView(c.mod.memory.buffer);
    const fake = v.byteLength - 64;
    v.setUint32(fake, 0, true);
    v.setUint32(fake + 4, c.names, true);
    v.setUint32(fake + 8, 0, true);
    const wrote = [...new Uint8Array(c.mod.memory.buffer, fake, 16)].join();
    forge(v, fake, c);
    let got = "no error";
    try {
      c.mod.churn();
    } catch (e) {
      got = `${e.name}: ${e.message}`;
    }
    if (!got.startsWith("NishPanic") || !got.includes(says)) {
      fail(`forged ${what}: churn() ended with ${got}, expected a NishPanic saying "${says}"`);
    }
    const now = [...new Uint8Array(c.mod.memory.buffer, fake, 16)].join();
    if (now !== wrote) {
      fail(`forged ${what}: the fake cell's bytes went from ${wrote} to ${now}`);
    }
  }
  console.log(`persist forge: ${steps} steps, ${cases.length} forgeries each refused with a NishPanic, nothing outside the arena read or written`);
};

if (mode === "forge") {
  if (main.own.exports.nish_memory_bytes === undefined) {
    runForgeOne();
  } else {
    runForgeTwo();
  }
} else if (mode === "world") {
  runWorld();
} else if (mode === "director") {
  runDirector();
} else if (mode === "graph") {
  runGraph();
} else if (mode === "shapes") {
  runShapes();
} else {
  runChain();
}
