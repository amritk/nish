// nish/gfx/audio's page half: the sounds and voices std/gfx/audio.ts keeps in
// its tables, played with WebAudio. nish/page/gfx imports this file for a
// module whose layout has GFX_AUDIO, and a game with no sound never requests
// it. Plain ECMAScript importing nothing; every browser object is read from
// `globalThis` when it is used.

// std/gfx/audio.ts's tables: a sound's record is [start, length, rate] in
// GFX_SOUND_POOL; a voice's is [play, sound, volume, pan, stopped, busy,
// played, ended, rate, cutoff]; GFX_AUDIO is [sounds, samples, muted, plays,
// stops, silent, loaded, asked, lowered], `asked` the stops gfxStopSound made
// since the last turn and `lowered` 1 less the master volume.
const AUDIO_VOICES = 24;
const AUDIO_SOUND_WORDS = 3;
const AUDIO_VOICE_WORDS = 10;
const AUDIO_SOUNDS = 0;
const AUDIO_MUTED = 2;
const AUDIO_PLAYS = 3;
const AUDIO_STOPS = 4;
const AUDIO_SILENT = 5;
const AUDIO_LOADED = 6;
const AUDIO_ASKED = 7;
const AUDIO_LOWERED = 8;
// The cutoff in Hz that means no filter.
const AUDIO_OPEN = 20000;
// The highest sum of the voices the limit takes; one past it is held there. A
// WaveShaperNode clips its input to -1 to 1, so the master gain divides by it.
const AUDIO_SUM = 4;
// The limit leaves a sum alone up to the knee, and bends the rest into the room.
const AUDIO_KNEE = 0.8;
const AUDIO_ROOM = 0.2;
// Points either side of 0 in the limit's curve. A multiple of 5, so that 0.8
// falls on a point and the straight lines between points stay exact below it.
const AUDIO_CURVE = 1000;

/**
 * The limit on the voices' sum, as nish-gfx.c's audio_limit: the sum itself up
 * to 0.8, then a bend towards 1 that never reaches it.
 */
const curveOf = () =>
  Float32Array.from({ length: 2 * AUDIO_CURVE + 1 }, (_, i) => {
    const sum = ((i - AUDIO_CURVE) * AUDIO_SUM) / AUDIO_CURVE;
    const over = Math.abs(sum) - AUDIO_KNEE;
    return over > 0 ? Math.sign(sum) * (AUDIO_KNEE + (AUDIO_ROOM * over) / (over + AUDIO_ROOM)) : sum;
  });

/** A `Made` at `rate`, or at the browser's own for no rate or one that it refuses. */
const contextAt = (Made, rate) => {
  try {
    return new Made({ sampleRate: rate });
  } catch {
    // At its own rate each block of a stream is resampled alone and may click where it joins the next.
    return new Made();
  }
};

/**
 * What a game's sounds meet in: an AudioContext, a master gain that
 * `level()` sets and mute sets to 0, and a soft limit on the sum. The context
 * is made on the first `unlock()` (a pointer, key or pad press) and resumed on
 * every later one until it runs: a browser starts one suspended without a
 * gesture. page-gfx-stream.mjs plays into the same one.
 *
 * @param options - `Context` (an AudioContext class) and `rate`, the sample
 *   rate to ask for; the browser picks its own without one
 * @returns `context()` and `master()`, null before the first `unlock()`, and
 *   `unlock()`, `level()` and `close()`
 */
export const createGfxAudioOutput = ({ Context, rate } = {}) => {
  let context = null;
  let master = null;
  const unlock = () => {
    if (context === null) {
      const Made = Context ?? globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (typeof Made !== "function") {
        return;
      }
      let made = null;
      try {
        made = contextAt(Made, rate);
        const limit = made.createWaveShaper();
        limit.curve = curveOf();
        limit.connect(made.destination);
        master = made.createGain();
        master.connect(limit);
      } catch {
        // No context this time; the next gesture tries again.
        master = null;
        Promise.resolve(made?.close?.()).catch(() => {});
        return;
      }
      context = made;
    }
    if (context.state !== "running") {
      try {
        Promise.resolve(context.resume?.()).catch(() => {});
      } catch {
        // A resume refused now is tried again on the next gesture.
      }
    }
  };
  // Sets the master from GFX_AUDIO, or to full for a module that keeps none.
  const level = (audio) => {
    if (master !== null) {
      // Held to 0 to 1, a NaN as 0, as the shim does: a gain that is not finite throws.
      const wanted = audio === undefined ? 1 : audio[AUDIO_MUTED] !== 0 ? 0 : 1 - audio[AUDIO_LOWERED];
      master.gain.value = wanted > 0 ? Math.min(wanted, 1) / AUDIO_SUM : 0;
    }
  };
  const close = () => {
    Promise.resolve(context?.close?.()).catch(() => {});
    context = null;
    master = null;
  };
  return { context: () => context, master: () => master, unlock, level, close };
};

/**
 * Plays std/gfx/audio.ts's voices with WebAudio, as std/gfx.ts's runner
 * plays them through SDL natively. Each sound gets one AudioBuffer, made on
 * its first play, and each voice one gain, low-pass filter and panner, made on
 * its first and kept: a play makes only its source.
 * `play()` runs at the top of each frame: a play is counted in GFX_AUDIO,
 * and counted silent when muted, before the first gesture, with no
 * AudioContext, or for a sound the browser refuses. A voice is busy for its
 * sound's length over its rate on `now()`'s clock, heard or not, so the voice
 * table frees the same with or without a context. A game that imports no
 * nish/gfx/audio keeps none of the tables, and `play()` does nothing.
 *
 * @param options - `storage()` giving the module's storage views, `output`
 *   (createGfxAudioOutput's) to share one, and for a check `Context` (an
 *   AudioContext class) and `now()` (milliseconds)
 * @returns `unlock()`, `play()` and `close()`
 */
export const createGfxAudio = ({
  storage,
  Context,
  output = createGfxAudioOutput({ Context }),
  now = () => globalThis.performance?.now?.() ?? Date.now(),
}) => {
  const buffers = [];
  const sources = [];
  const voices = [];
  const ends = new Array(AUDIO_VOICES).fill(0);
  // Sound `id`'s AudioBuffer, made once; null when the browser refuses it.
  const bufferOf = (s, id) => {
    if (buffers[id] !== undefined) {
      return buffers[id];
    }
    const at = id * AUDIO_SOUND_WORDS;
    const [start, length, rate] = [s.GFX_SOUND_TABLE[at], s.GFX_SOUND_TABLE[at + 1], s.GFX_SOUND_TABLE[at + 2]];
    let buffer = null;
    try {
      buffer = output.context().createBuffer(1, length, rate);
      buffer.copyToChannel(s.GFX_SOUND_POOL.subarray(start, start + length), 0);
    } catch {
      buffer = null;
    }
    buffers[id] = buffer;
    return buffer;
  };
  const halt = (voice) => {
    const source = sources[voice];
    sources[voice] = undefined;
    ends[voice] = 0;
    try {
      source?.stop?.();
    } catch {
      // A source that never started or already ended has nothing to stop.
    }
  };
  // `voice`'s nodes, made once: { gain, filter, out }, `out` its panner, or the
  // master where the browser has none. The gain comes before the filter: what a
  // replaced sound leaves in the filter is then heard at that sound's volume,
  // not at the new one's.
  const nodesOf = (voice) => {
    if (voices[voice] === undefined) {
      const context = output.context();
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      // In dB: a flat pass band, as nish-gfx.c's filter has.
      filter.Q.value = -3.0103;
      const gain = context.createGain();
      const panner = context.createStereoPanner?.();
      panner?.connect(output.master());
      const out = panner ?? output.master();
      filter.connect(out);
      voices[voice] = { gain, filter, out };
    }
    return voices[voice];
  };
  // Starts sound `id` on `voice`; whether it was heard.
  const start = (s, voice, id, volume, pan, rate, cutoff, muted) => {
    halt(voice);
    const at = id * AUDIO_SOUND_WORDS;
    if (!(id >= 0 && id < s.GFX_AUDIO[AUDIO_SOUNDS] && at + 2 < s.GFX_SOUND_TABLE.length)) {
      return false;
    }
    ends[voice] = now() + (s.GFX_SOUND_TABLE[at + 1] * 1000) / (s.GFX_SOUND_TABLE[at + 2] * rate) + 1;
    const context = output.context();
    if (muted || context === null || context.state !== "running") {
      return false;
    }
    const buffer = bufferOf(s, id);
    if (buffer === null) {
      return false;
    }
    try {
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      const { gain, filter, out } = nodesOf(voice);
      gain.gain.value = volume;
      if (out !== output.master()) {
        out.pan.value = pan;
      }
      gain.disconnect();
      if (cutoff < AUDIO_OPEN) {
        filter.frequency.value = cutoff;
        gain.connect(filter);
      } else {
        gain.connect(out);
      }
      source.connect(gain);
      source.start();
      sources[voice] = source;
      return true;
    } catch {
      return false;
    }
  };
  const play = () => {
    const s = storage();
    const audio = s?.GFX_AUDIO;
    const table = s?.GFX_VOICE_TABLE;
    if (audio === undefined || table === undefined || s.GFX_SOUND_TABLE === undefined || s.GFX_SOUND_POOL === undefined) {
      return;
    }
    const muted = audio[AUDIO_MUTED] !== 0;
    output.level(audio);
    audio[AUDIO_LOADED] = audio[AUDIO_SOUNDS];
    audio[AUDIO_STOPS] += audio[AUDIO_ASKED];
    audio[AUDIO_ASKED] = 0;
    for (let voice = 0; voice < AUDIO_VOICES; voice++) {
      const at = voice * AUDIO_VOICE_WORDS;
      if (at + AUDIO_VOICE_WORDS > table.length) {
        return;
      }
      const seq = table[at];
      const stopped = table[at + 4] === seq;
      if (table[at + 6] !== seq) {
        table[at + 6] = seq;
        if (stopped) {
          // Played and stopped in one turn: nothing new starts, but a sound
          // an earlier stop freed the voice from may still be sounding.
          table[at + 7] = seq;
          halt(voice);
        } else {
          const heard = start(
            s,
            voice,
            table[at + 1],
            table[at + 2],
            table[at + 3],
            table[at + 8],
            table[at + 9],
            muted,
          );
          audio[AUDIO_PLAYS] += 1;
          audio[AUDIO_SILENT] += heard ? 0 : 1;
        }
      }
      if (stopped && table[at + 7] !== seq) {
        table[at + 7] = seq;
        halt(voice);
      }
      if (!stopped && table[at + 5] !== 0 && !(ends[voice] > now())) {
        table[at + 5] = 0;
      }
    }
  };
  const close = () => {
    for (let voice = 0; voice < AUDIO_VOICES; voice++) {
      halt(voice);
    }
    output.close();
    voices.length = 0;
  };
  return { unlock: output.unlock, play, close };
};
