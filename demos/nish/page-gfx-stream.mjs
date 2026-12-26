// nish/gfx/stream's page half: the blocks std/gfx/stream.wasm32.ts queues in
// GFX_STREAM_RING, played with WebAudio one after another. nish/page/gfx
// imports this file for a module whose layout has GFX_STREAM, and a game with
// no stream never requests it. Plain ECMAScript importing nothing.

// std/gfx/stream.ts's GFX_STREAM: [pushed, taken, held, running, underruns,
// refused, closes], in frames where it counts sound.
const STREAM_PUSHED = 0;
const STREAM_TAKEN = 1;
const STREAM_HELD = 2;
const STREAM_RUNNING = 3;
const STREAM_UNDERRUNS = 4;
const STREAM_CLOSES = 6;
/** Frames in a second of the stream, and what the page asks its AudioContext for. */
export const STREAM_RATE = 48000;
// Frames in one AudioBuffer. A shorter run of frames leaves silence at its
// end, which the next buffer plays over: every buffer then fits every run.
const STREAM_BUFFER = 1024;
// How far past the context's clock a stream that was not running starts: a
// source asked to start at the clock itself may start late.
const STREAM_MARGIN = 256;

/**
 * Plays std/gfx/stream.ts's blocks through `output`. `play()` runs at the top
 * of each frame and again after it: it copies the frames pushed since into
 * pooled AudioBuffers, starts each on the frame the last one ends at, and
 * writes back how many are still to play. A stream found with none left counts
 * an underrun. While no context runs (before the first gesture, or suspended)
 * frames are taken and dropped in the time they would have played for.
 *
 * @param options - `storage()` giving the module's storage views, `output`
 *   (page-gfx-audio.mjs's createGfxAudioOutput), and for a check `now()`
 *   (milliseconds)
 * @returns `play()` and `close()`
 */
export const createGfxStream = ({ storage, output, now = () => globalThis.performance?.now?.() ?? Date.now() }) => {
  // { buffer, source, end }, each free again once the clock passes `end`.
  const pool = [];
  // The frame the next block starts at, on the context's clock while `heard`
  // and on `now()`'s otherwise; 0 while nothing is left to play.
  let next = 0;
  let heard = false;
  // Where on the context's clock the last block it was given ends.
  let given = 0;
  let closes = 0;
  const halt = () => {
    for (const block of pool) {
      try {
        block.source?.stop();
      } catch {
        // A source that never started has nothing to stop.
      }
      block.source = null;
      block.end = 0;
    }
    given = 0;
  };
  // Starts `count` frames of `ring` from frame `from` at frame `at`.
  const start = (context, ring, from, count, at, clock) => {
    let block = pool.find((b) => b.end <= clock);
    if (block === undefined) {
      block = { buffer: context.createBuffer(2, STREAM_BUFFER, STREAM_RATE), source: null, end: 0 };
      pool.push(block);
    }
    for (let side = 0; side < 2; side++) {
      const data = block.buffer.getChannelData(side);
      for (let i = 0; i < count; i++) {
        data[i] = ring[2 * (from + i) + side];
      }
      data.fill(0, count);
    }
    const source = context.createBufferSource();
    source.buffer = block.buffer;
    source.connect(output.master());
    source.start(at / STREAM_RATE);
    block.source = source;
    block.end = at + STREAM_BUFFER;
    given = at + count;
  };
  const play = () => {
    const s = storage();
    const stream = s?.GFX_STREAM;
    const ring = s?.GFX_STREAM_RING;
    if (stream === undefined || ring === undefined) {
      return;
    }
    output.level(s.GFX_AUDIO);
    const context = output.context();
    const hears = context !== null && context.state === "running";
    const clock = hears ? Math.round(context.currentTime * STREAM_RATE) : Math.floor((now() * STREAM_RATE) / 1000);
    if (stream[STREAM_CLOSES] !== closes) {
      closes = stream[STREAM_CLOSES];
      halt();
      next = 0;
    }
    if (hears !== heard) {
      // The other clock: what is left to play is as long on this one, and
      // never over what a context that was suspended still holds.
      heard = hears;
      next = next === 0 ? 0 : Math.max(clock + stream[STREAM_HELD], hears ? given : 0);
    }
    if (next !== 0 && next <= clock) {
      next = 0;
      stream[STREAM_UNDERRUNS] += 1;
      stream[STREAM_RUNNING] = stream[STREAM_PUSHED] > stream[STREAM_TAKEN] ? 1 : 0;
    }
    if (next === 0 && stream[STREAM_PUSHED] > stream[STREAM_TAKEN]) {
      next = Math.max(clock + STREAM_MARGIN, hears ? given : 0);
    }
    const room = ring.length / 2;
    while (stream[STREAM_TAKEN] < stream[STREAM_PUSHED]) {
      const from = stream[STREAM_TAKEN] % room;
      const count = Math.min(stream[STREAM_PUSHED] - stream[STREAM_TAKEN], room - from, STREAM_BUFFER);
      if (hears) {
        try {
          start(context, ring, from, count, next, clock);
        } catch {
          // A block the browser refuses is silence as long as itself.
        }
      }
      next += count;
      stream[STREAM_TAKEN] += count;
    }
    stream[STREAM_HELD] = next === 0 ? 0 : next - clock;
  };
  return { play, close: halt };
};
