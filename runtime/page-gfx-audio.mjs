// nish/gfx/audio's page half: the sounds and voices std/gfx/audio.ts keeps in
// its tables, played with WebAudio. nish/page/gfx imports this file for a
// module whose layout has GFX_AUDIO, and a game with no sound never requests
// it. Plain ECMAScript importing nothing; every browser object is read from
// `globalThis` when it is used.

// std/gfx/audio.ts's tables: a sound's record is [start, length, rate] in
// GFX_SOUND_POOL; a voice's is [play, sound, volume, pan, stopped, busy,
// played, ended]; GFX_AUDIO is [sounds, samples, muted, plays, stops,
// silent, loaded, asked], `asked` the stops gfxStopSound made since the last
// turn.
const AUDIO_VOICES = 16;
const AUDIO_SOUND_WORDS = 3;
const AUDIO_VOICE_WORDS = 8;
const AUDIO_SOUNDS = 0;
const AUDIO_MUTED = 2;
const AUDIO_PLAYS = 3;
const AUDIO_STOPS = 4;
const AUDIO_SILENT = 5;
const AUDIO_LOADED = 6;
const AUDIO_ASKED = 7;

/**
 * Plays std/gfx/audio.ts's voices with WebAudio, as std/gfx.ts's runner
 * plays them through SDL natively. The AudioContext is made on the first
 * `unlock()` (a pointer, key or pad press) and resumed on every later one
 * until it runs: a browser starts one suspended without a gesture. Each
 * sound gets one AudioBuffer, made on its first play; each play one source,
 * through the voice's gain and panner to a master gain that mute sets to 0.
 * `play()` runs at the top of each frame: a play is counted in GFX_AUDIO,
 * and counted silent when muted, before the first gesture, with no
 * AudioContext, or for a sound the browser refuses. A voice is busy for its
 * sound's length on `now()`'s clock, heard or not, so the voice table frees
 * the same with or without a context. A game that imports no nish/gfx/audio
 * keeps none of the tables, and `play()` does nothing.
 *
 * @param options - `storage()` giving the module's storage views, and for a
 *   check `Context` (an AudioContext class) and `now()` (milliseconds)
 * @returns `unlock()`, `play()` and `close()`
 */
export const createGfxAudio = ({ storage, Context, now = () => globalThis.performance?.now?.() ?? Date.now() }) => {
  let context = null;
  let master = null;
  const buffers = [];
  const sources = [];
  const ends = new Array(AUDIO_VOICES).fill(0);
  const unlock = () => {
    if (context === null) {
      const Made = Context ?? globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (typeof Made !== "function") {
        return;
      }
      let made = null;
      try {
        made = new Made();
        master = made.createGain();
        master.connect(made.destination);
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
  // Sound `id`'s AudioBuffer, made once; null when the browser refuses it.
  const bufferOf = (s, id) => {
    if (buffers[id] !== undefined) {
      return buffers[id];
    }
    const at = id * AUDIO_SOUND_WORDS;
    const [start, length, rate] = [s.GFX_SOUND_TABLE[at], s.GFX_SOUND_TABLE[at + 1], s.GFX_SOUND_TABLE[at + 2]];
    let buffer = null;
    try {
      buffer = context.createBuffer(1, length, rate);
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
  // Starts sound `id` on `voice`; whether it was heard.
  const start = (s, voice, id, volume, pan, muted) => {
    halt(voice);
    const at = id * AUDIO_SOUND_WORDS;
    if (!(id >= 0 && id < s.GFX_AUDIO[AUDIO_SOUNDS] && at + 2 < s.GFX_SOUND_TABLE.length)) {
      return false;
    }
    ends[voice] = now() + (s.GFX_SOUND_TABLE[at + 1] * 1000) / s.GFX_SOUND_TABLE[at + 2] + 1;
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
      const gain = context.createGain();
      gain.gain.value = volume;
      source.connect(gain);
      if (typeof context.createStereoPanner === "function") {
        const panner = context.createStereoPanner();
        panner.pan.value = pan;
        gain.connect(panner);
        panner.connect(master);
      } else {
        gain.connect(master);
      }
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
    if (master !== null) {
      master.gain.value = muted ? 0 : 1;
    }
    audio[AUDIO_LOADED] = audio[AUDIO_SOUNDS];
    audio[AUDIO_STOPS] += audio[AUDIO_ASKED];
    audio[AUDIO_ASKED] = 0;
    for (let voice = 0; voice < AUDIO_VOICES; voice++) {
      const at = voice * AUDIO_VOICE_WORDS;
      if (at + 7 >= table.length) {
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
          const heard = start(s, voice, table[at + 1], table[at + 2], table[at + 3], muted);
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
    Promise.resolve(context?.close?.()).catch(() => {});
    context = null;
    master = null;
  };
  return { unlock, play, close };
};
