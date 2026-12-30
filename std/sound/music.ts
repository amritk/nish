/**
 * `nish/sound/music` — music written in code, in layers that come and go as
 * the game changes.
 *
 * A `Song` holds tracks and sections. A track is an instrument in a layer, and
 * a section is a number of bars with a pattern for each track that plays in
 * it. `Music` plays a song into a `SoundWorld`:
 *
 *     import { drumKit, Instrument, Timbre } from "nish/sound/instruments";
 *     import { SoundWorld } from "nish/sound/mixer";
 *     import { Music, Song, SongError } from "nish/sound/music";
 *
 *     const write = (bass: Instrument, kit: Instrument): Result<Song, SongError> => {
 *       const song = new Song(112.0);
 *       song.track("bass", bass, "calm").orReturn();
 *       song.track("drums", kit, "fight").orReturn();
 *       song.section("road", 2).orReturn();
 *       song.part("road", "bass", "A1 . A1 C2 . . E2 . | G1 . . G1 . B1 . .").orReturn();
 *       song.part("road", "drums", "k . h . s . h . | k k h . s . o .").orReturn();
 *       return Ok(song);
 *     };
 *
 *     // Each frame of the game, just before the mix, with the same number:
 *     music.update(800);
 *     world.mix(out, 800);
 *
 * A pattern is text. `|` divides the bars, and spaces divide a bar into steps
 * of equal length, so a bar of eight steps is eighth notes when a bar has four
 * beats. A step is one of these:
 *
 * - a note: a letter, `#` or `b` if it needs one, and the octave, as in `F#3`.
 *   `C4` is the C in the middle of a piano;
 * - a drum, in a track whose instrument is a drum kit: `k` kick, `s` snare,
 *   `c` clap, `h` closed hi-hat, `o` open hi-hat, `l` low tom, `t` high tom,
 *   `r` ride, `x` crash;
 * - several at once, with `+` between them, as in `C3+E3+G3` or `k+h`;
 * - `.` for nothing new: the note before rings on;
 * - `-` for silence: the track's notes stop there.
 *
 * `!` after a note makes it louder and `?` makes it quieter. The next note of a
 * bass or a lead ends what the track played before it, and a closed hi-hat ends
 * an open one of the same track. Notes written together sound together on every
 * instrument.
 *
 * Text is read once, when it is given. A mistake is refused with a `SongError`
 * that names the section, the track and the place in the text. Nothing fails
 * after that: asking for a section, a layer or a stinger the song does not
 * have answers false.
 *
 * A note is given to the world for its exact sample, whatever the frame rate:
 * its place is worked out from the start of the song, so no error adds up. The
 * world starts it there while it has a voice free, as `SoundWorld.playNote`
 * says. Where a note is cut short, it stops at the first `update` after that
 * place.
 *
 * After `new Music`, nothing here allocates. The suite's "nish/sound/music:
 * only set-up allocates" pins it on the emitted IR. Every index is guarded by
 * a length test, so a `--deny-panics` program can call all of it.
 *
 * Pure: no capability, no I/O and no clock but the world's count of frames.
 */
import { Drum, drumNote, Instrument, Timbre } from "nish/sound/instruments"
import { SOUND_LAYERS, SOUND_NO_SOUND, SOUND_NO_VOICE, SOUND_VOICES, SoundWorld } from "nish/sound/mixer"

/**
 * How finely a beat is divided. A note's `start` counts these, so an eighth
 * note is 24 and a triplet eighth 16.
 */
export const BEAT_STEPS: i32 = 48

/** The pitch of a `Note` that plays nothing and stops the track's notes. */
export const REST: i32 = -1

/** How loud a note is: as written, with `!`, and with `?`. */
const USUAL: f64 = 0.75
const ACCENT: f64 = 1.0
const QUIET: f64 = 0.45

/** The most bars a section or a pattern has. */
const LONGEST: i32 = 256

/** The shortest a layer takes to come or go while a section plays, in frames: 20 ms, too slow to click. */
const SHORTEST_FADE: f64 = 960.0

const PLUS: i32 = 43
const MINUS: i32 = 45
const DOT: i32 = 46
const BAR: i32 = 124

/** Hold `x` between `low` and `high`; `other` when it is not a number. */
const within = (x: f64, low: f64, high: f64, other: f64): f64 => {
  if (x >= low) {
    return x > high ? high : x
  }
  return x < low ? low : other
}

/** Hold a whole number to `low` to `high`. */
const held = (n: i32, low: i32, high: i32): i32 => {
  if (n < low) {
    return low
  }
  return n > high ? high : n
}

/** Why a song could not be written as asked. */
export class SongError implements Error {
  /** The class's name, `SongError`. */
  readonly name: string = "SongError"
  /** What is wrong and where, such as `road, bass, bar 2, position 14: "H3" is not a note`. */
  message: string
  /** Always null: the mistake is in what was asked for. */
  readonly cause: Error | null = null
  /** The section, or `""` when the mistake is not in one. */
  readonly section: string
  /** The track or the stinger, or `""` when the mistake is not in one. */
  readonly track: string
  /** Where in the pattern's text it is, counted in bytes from 0, or -1 when it is not in the text. */
  readonly at: i32

  /**
   * Builds the error.
   *
   * @param section the section, or `""`
   * @param track the track or the stinger, or `""`
   * @param at the place in the text, or -1
   * @param message the text to report
   */
  constructor(section: string, track: string, at: i32, message: string) {
    this.message = message
    this.section = section
    this.track = track
    this.at = at
  }
}

/** One note of a bar. */
export class Note {
  /** How loud it is, from 0 to 1. */
  level: f64
  /** Its place in the bar, in steps of which a beat has `BEAT_STEPS`. */
  start: i32
  /** Its number, 60 for C4, or a drum's from `drumNote`; `REST` stops the track's notes. */
  pitch: i32

  /**
   * A note.
   *
   * @param start its place in the bar
   * @param pitch its number, or `REST`
   * @param level how loud it is
   */
  constructor(start: i32, pitch: i32, level: f64) {
    this.level = level
    this.start = start
    this.pitch = pitch
  }
}

/**
 * The notes of one bar, in order. A program that makes music up as it plays
 * can `clear` a bar that is not playing and `add` other notes to it: a bar
 * allocates only when it has more notes than it ever had.
 */
export class Bar {
  /** The notes, of which the first `count` are in use. */
  readonly notes: Note[] = []
  private used: i32 = 0

  /**
   * An empty bar.
   *
   * @param room how many notes to make room for now, to 4,096
   */
  constructor(room: i32 = 0) {
    for (let i: i32 = 0; i < room && i < 4096; i++) {
      this.notes.push(new Note(0, REST, 0.0))
    }
  }

  /**
   * How many notes it has.
   *
   * @returns the count
   */
  count(): i32 {
    return this.used
  }

  /** Take every note out, and keep the room they had. */
  clear(): void {
    this.used = 0
  }

  /**
   * Put a note after the ones it has.
   *
   * @param start its place in the bar: 0 or more, and no earlier than the note
   *   before it. One past the end of the bar is not played
   * @param pitch its number, or `REST`
   * @param level how loud it is; held to 0 to 1, and 0 when not a number
   * @returns false for a note that is out of order, which is not added
   */
  add(start: i32, pitch: i32, level: f64): boolean {
    const { notes, used } = this
    if (start < 0 || used < 0 || used >= 1000000) {
      return false
    }
    const last = used - 1
    if (last >= 0 && last < toI32(notes.length) && notes[last].start > start) {
      return false
    }
    const loud = within(level, 0.0, 1.0, 0.0)
    if (used < toI32(notes.length)) {
      const note = notes[used]
      note.start = start
      note.pitch = pitch
      note.level = loud
    } else {
      notes.push(new Note(start, pitch, loud))
    }
    this.used = used + 1
    return true
  }
}

/** Some bars for one track. A pattern shorter than its section starts again. */
export class Pattern {
  /** The bars, in order. */
  readonly bars: Bar[]

  /**
   * A pattern of these bars.
   *
   * @param bars the bars. A pattern with none plays nothing
   */
  constructor(bars: Bar[]) {
    this.bars = bars
  }
}

/** An instrument in its layer and its place, for a track or a stinger. */
class Player {
  readonly gain: f64
  readonly pan: f64
  readonly instrument: Instrument
  readonly layer: i32

  constructor(instrument: Instrument, layer: i32, gain: f64, pan: f64) {
    this.gain = within(gain, 0.0, 1000.0, 0.0)
    this.pan = within(pan, -1.0, 1.0, 0.0)
    this.instrument = instrument
    this.layer = layer
  }
}

/** The pattern one track plays in a section. */
class Part {
  readonly pattern: Pattern
  readonly track: i32

  constructor(track: i32, pattern: Pattern) {
    this.pattern = pattern
    this.track = track
  }
}

class Section {
  readonly parts: Part[] = []
  readonly name: string
  readonly bars: i32
  /** The section after this one: itself until `follow` says another. */
  next: i32

  constructor(name: string, bars: i32, next: i32) {
    this.name = name
    this.bars = bars
    this.next = next
  }
}

class Stinger {
  readonly player: Player
  readonly pattern: Pattern

  constructor(player: Player, pattern: Pattern) {
    this.player = player
    this.pattern = pattern
  }
}

/** The byte at `i`, or 0 past the ends. */
const byteAt = (text: string, i: i32): i32 => {
  if (i < 0 || i >= toI32(text.length)) {
    return 0
  }
  return toI32(text.charCodeAt(i))
}

/** Whether a byte is a space, a tab or the end of a line. */
const isGap = (byte: i32): boolean => byte === 32 || byte === 9 || byte === 10 || byte === 13

/** The semitones of a letter above the C below it, or -1. */
const letter = (byte: i32): i32 => {
  switch (byte) {
    case 67:
      return 0
    case 68:
      return 2
    case 69:
      return 4
    case 70:
      return 5
    case 71:
      return 7
    case 65:
      return 9
    case 66:
      return 11
    default:
      return -1
  }
}

/** The number of a note, such as `C4` or `F#3`, or -1. */
const pitchNamed = (word: string): i32 => {
  const bend = byteAt(word, 1)
  const bent = bend === 35 || bend === 98
  const base = letter(byteAt(word, 0))
  // One digit is enough: the instruments reach from A0 to C7.
  const octave = byteAt(word, bent ? 2 : 1) - 48
  if (toI32(word.length) !== (bent ? 3 : 2) || base < 0 || base > 11 || octave < 0 || octave > 9) {
    return -1
  }
  const pitch = (octave + 1) * 12 + base
  if (!bent) {
    return pitch
  }
  return bend === 35 ? pitch + 1 : pitch - 1
}

/** The number of a drum by its letter, or -1. */
const drumNamed = (word: string): i32 => {
  if (toI32(word.length) !== 1) {
    return -1
  }
  switch (byteAt(word, 0)) {
    case 107:
      return drumNote(Drum.Kick)
    case 115:
      return drumNote(Drum.Snare)
    case 99:
      return drumNote(Drum.Clap)
    case 104:
      return drumNote(Drum.Hat)
    case 111:
      return drumNote(Drum.OpenHat)
    case 108:
      return drumNote(Drum.LowTom)
    case 116:
      return drumNote(Drum.HighTom)
    case 114:
      return drumNote(Drum.Ride)
    case 120:
      return drumNote(Drum.Crash)
    default:
      return -1
  }
}

/** The number after `i`. No text is long enough for it to stop there. */
const after = (i: i32): i32 => (i < 2147483647 ? i + 1 : i)

/** How many steps a bar of so many beats has. */
const barSteps = (beats: i32): i32 => (beats > 0 && beats <= 16 ? beats * BEAT_STEPS : BEAT_STEPS)

/** Reads one pattern. It knows where the text is from, so that a mistake can say so. */
class Reader {
  private readonly text: string
  private readonly section: string
  private readonly track: string
  private readonly instrument: Instrument
  /** How many steps of a note's `start` a bar has. */
  private readonly size: i32
  private bar: i32 = 1

  constructor(text: string, section: string, track: string, instrument: Instrument, size: i32) {
    this.text = text
    this.section = section
    this.track = track
    this.instrument = instrument
    this.size = size
  }

  private wrong(at: i32, what: string): SongError {
    const where = this.section === "" ? this.track : `${this.section}, ${this.track}`
    return new SongError(this.section, this.track, at, `${where}, bar ${this.bar}, position ${at}: ${what}`)
  }

  /** Every bar of the text. */
  read(): Result<Pattern, SongError> {
    const text = this.text
    const bars: Bar[] = []
    let from: i32 = 0
    for (let i: i32 = 0; i <= toI32(text.length); i = after(i)) {
      if (i < toI32(text.length) && byteAt(text, i) !== BAR) {
        continue
      }
      if (toI32(bars.length) >= LONGEST) {
        return Err(this.wrong(from, `a pattern has at most ${LONGEST} bars`))
      }
      bars.push(this.readBar(from, i).orReturn())
      this.bar = after(this.bar)
      from = after(i)
    }
    return Ok(new Pattern(bars))
  }

  /** How many steps are written from `from` up to `to`. */
  private steps(from: i32, to: i32): i32 {
    let count: i32 = 0
    let gap = true
    for (let i = from; i < to; i = after(i)) {
      const space = isGap(byteAt(this.text, i))
      if (gap && !space) {
        count = after(count)
      }
      gap = space
    }
    return count
  }

  private readBar(from: i32, to: i32): Result<Bar, SongError> {
    const { text, size } = this
    const count = this.steps(from, to)
    if (count < 1) {
      return Err(this.wrong(from, "the bar is empty; write . for a bar with nothing new"))
    }
    if (size < 1 || size > 48000 || size % count !== 0) {
      return Err(this.wrong(from, `${count} steps do not divide a bar of ${size / BEAT_STEPS} beats evenly`))
    }
    const each = size / count
    const bar = new Bar()
    let start: i32 = 0
    let at = from
    while (at < to && start < size) {
      if (isGap(byteAt(text, at))) {
        at++
        continue
      }
      let end = at
      while (end < to && !isGap(byteAt(text, end))) {
        end++
      }
      this.readStep(bar, start, at, end).orReturn()
      start += each
      at = end
    }
    return Ok(bar)
  }

  /** One step: its notes, a rest, or nothing new. */
  private readStep(bar: Bar, start: i32, from: i32, to: i32): Result<void, SongError> {
    const text = this.text
    if (after(from) === to) {
      const only = byteAt(text, from)
      if (only === DOT) {
        return Ok()
      }
      if (only === MINUS) {
        bar.add(start, REST, 0.0)
        return Ok()
      }
    }
    let at = from
    for (let i = from; i <= to; i = after(i)) {
      if (i < to && byteAt(text, i) !== PLUS) {
        continue
      }
      this.readNote(bar, start, at, i).orReturn()
      at = after(i)
    }
    return Ok()
  }

  private readNote(bar: Bar, start: i32, from: i32, to: i32): Result<void, SongError> {
    const instrument = this.instrument
    const written = this.text.substring(from, to)
    const loud = written.endsWith("!")
    const marked = loud || written.endsWith("?")
    const size = toI32(written.length)
    const word = marked && size > 0 ? written.substring(0, size - 1) : written
    const drums = instrument.timbre === Timbre.Drums
    const pitch = drums ? drumNamed(word) : pitchNamed(word)
    if (pitch < 0) {
      return Err(this.wrong(from, `"${written}" is not a ${drums ? "drum" : "note"}`))
    }
    if (pitch < instrument.lowest || pitch > instrument.highest) {
      const side = pitch < instrument.lowest ? "below the lowest" : "above the highest"
      return Err(this.wrong(from, `"${word}" is ${side} note of the instrument`))
    }
    const strong = loud ? ACCENT : QUIET
    bar.add(start, pitch, marked ? strong : USUAL)
    return Ok()
  }
}

const noSection = (section: string, track: string): SongError =>
  new SongError(section, track, -1, `the song has no section "${section}"`)

/** A piece of music: what it is played with, and what is played. */
export class Song {
  /** Its speed, in beats a minute. */
  readonly tempo: f64
  private late: f64 = 0.0
  private readonly layers: string[] = []
  private readonly trackNames: string[] = []
  private readonly sectionNames: string[] = []
  private readonly stingerNames: string[] = []
  /** What plays, which `Music` reads. */
  readonly tracks: Player[] = []
  /** What is played, which `Music` reads. */
  readonly sections: Section[] = []
  /** What plays over the top, which `Music` reads. */
  readonly stingers: Stinger[] = []
  /** How many beats a bar has. */
  readonly beats: i32
  private pair: i32 = BEAT_STEPS

  /**
   * A song with nothing in it.
   *
   * @param tempo its speed in beats a minute; held to 20 to 400, and 120 when
   *   not a number
   * @param beats how many beats a bar has; held to 1 to 16
   */
  constructor(tempo: f64, beats: i32 = 4) {
    this.tempo = within(tempo, 20.0, 400.0, 120.0)
    this.beats = held(beats, 1, 16)
  }

  /**
   * Make every second eighth note late, or every second sixteenth. Everything
   * between them moves with them.
   *
   * @param amount how late: 0 for even notes, 1 for a triplet's long and
   *   short. Held to 0 to 1, and 0 when not a number
   * @param sixteenths true to swing sixteenths in place of eighths
   */
  swing(amount: f64, sixteenths: boolean = false): void {
    this.late = within(amount, 0.0, 1.0, 0.0) / 3.0
    this.pair = sixteenths ? BEAT_STEPS / 2 : BEAT_STEPS
  }

  /**
   * Where a place in the music falls once it swings.
   *
   * @param start the place in a bar, in steps of which a beat has `BEAT_STEPS`
   * @returns the same, moved later when it is inside a pair of the notes that
   *   swing. The start of a pair stays: every beat, and with sixteenths every
   *   eighth too
   */
  swung(start: i32): f64 {
    const pair = this.pair
    if (start < 0 || pair < 2) {
      return 0.0
    }
    const half = toF64(pair) / 2.0
    const into = toF64(start % pair)
    // Both halves of a pair stay straight lines, and the pair stays as long as it was.
    const bend = into <= half ? into : toF64(pair) - into
    return toF64(start) + bend * this.late
  }

  /** The number of a layer, new or not, or -1 when there is no room for it. */
  private layerNamed(name: string): i32 {
    const layers = this.layers
    const found = this.layer(name)
    if (found >= 0) {
      return found
    }
    if (toI32(layers.length) >= SOUND_LAYERS) {
      return -1
    }
    layers.push(name)
    return toI32(layers.length) - 1
  }

  private player(
    name: string,
    instrument: Instrument,
    layer: string,
    gain: f64,
    pan: f64
  ): Result<Player, SongError> {
    const number = this.layerNamed(layer)
    if (number < 0) {
      return Err(
        new SongError(
          "",
          name,
          -1,
          `${name}: "${layer}" is one layer more than the ${SOUND_LAYERS} there are`
        )
      )
    }
    return Ok(new Player(instrument, number, gain, pan))
  }

  /**
   * Add a track: an instrument that plays in some of the sections.
   *
   * @param name its name, which no other track has
   * @param instrument what plays it. Render it before the song plays
   * @param layer the layer it is in, which comes to be with the first track
   *   that names it. A song has 16
   * @param gain how loud it is, 0 to 1,000
   * @param pan where it is, from -1 for the left to 1 for the right
   * @returns nothing, or the mistake: a name that is taken, or a 17th layer
   */
  track(
    name: string,
    instrument: Instrument,
    layer: string,
    gain: f64 = 1.0,
    pan: f64 = 0.0
  ): Result<void, SongError> {
    if (this.trackNamed(name) >= 0) {
      return Err(new SongError("", name, -1, `the song already has a track "${name}"`))
    }
    this.tracks.push(this.player(name, instrument, layer, gain, pan).orReturn())
    this.trackNames.push(name)
    return Ok()
  }

  /**
   * Add a section, which starts again when it ends unless `follow` says what
   * comes next.
   *
   * @param name its name, which no other section has
   * @param bars how many bars it has, 1 to 256
   * @returns nothing, or the mistake
   */
  section(name: string, bars: i32): Result<void, SongError> {
    const sections = this.sections
    if (this.sectionNamed(name) >= 0) {
      return Err(new SongError(name, "", -1, `the song already has a section "${name}"`))
    }
    if (bars < 1 || bars > LONGEST) {
      return Err(new SongError(name, "", -1, `${name}: a section has 1 to ${LONGEST} bars, not ${bars}`))
    }
    sections.push(new Section(name, bars, toI32(sections.length)))
    this.sectionNames.push(name)
    return Ok()
  }

  /**
   * Say what plays after a section ends.
   *
   * @param section the section that ends
   * @param next the one that comes after it
   * @returns nothing, or the mistake: a section the song does not have
   */
  follow(section: string, next: string): Result<void, SongError> {
    const sections = this.sections
    const from = this.sectionNamed(section)
    const to = this.sectionNamed(next)
    if (from < 0 || from >= toI32(sections.length)) {
      return Err(noSection(section, ""))
    }
    if (to < 0) {
      return Err(noSection(next, ""))
    }
    sections[from].next = to
    return Ok()
  }

  /**
   * Write what a track plays in a section.
   *
   * @param section the section
   * @param track the track
   * @param text the pattern, as the top of this module describes. One shorter
   *   than the section starts again
   * @returns nothing, or the mistake and where it is
   */
  part(section: string, track: string, text: string): Result<void, SongError> {
    const tracks = this.tracks
    const at = this.trackNamed(track)
    // Before the text, whose mistakes name the section.
    if (this.sectionNamed(section) < 0) {
      return Err(noSection(section, track))
    }
    if (at < 0 || at >= toI32(tracks.length)) {
      return Err(new SongError(section, track, -1, `${section}: the song has no track "${track}"`))
    }
    const reader = new Reader(text, section, track, tracks[at].instrument, barSteps(this.beats))
    return this.place(section, track, reader.read().orReturn())
  }

  /**
   * Give a track a pattern that is not text, which a program made and can go
   * on changing: see `Bar`.
   *
   * @param section the section
   * @param track the track
   * @param pattern what it plays
   * @returns nothing, or the mistake
   */
  place(section: string, track: string, pattern: Pattern): Result<void, SongError> {
    const sections = this.sections
    const s = this.sectionNamed(section)
    const at = this.trackNamed(track)
    if (s < 0 || s >= toI32(sections.length)) {
      return Err(noSection(section, track))
    }
    if (at < 0) {
      return Err(new SongError(section, track, -1, `${section}: the song has no track "${track}"`))
    }
    const into = sections[s]
    const bars = toI32(pattern.bars.length)
    if (bars > into.bars) {
      return Err(
        new SongError(
          section,
          track,
          -1,
          `${section}, ${track}: ${bars} bars are more than the section's ${into.bars}`
        )
      )
    }
    for (const part of into.parts) {
      if (part.track === at) {
        return Err(
          new SongError(section, track, -1, `${section}, ${track}: the track already has a part there`)
        )
      }
    }
    into.parts.push(new Part(at, pattern))
    return Ok()
  }

  /**
   * Add a stinger: a few notes that play once over the top when the game asks,
   * such as for a win.
   *
   * @param name its name, which no other stinger has
   * @param instrument what plays it
   * @param layer the layer it is in, as `track` takes it
   * @param text what it plays, as `part` takes it
   * @param gain how loud it is, 0 to 1,000
   * @param pan where it is, from -1 for the left to 1 for the right
   * @returns nothing, or the mistake and where it is
   */
  stinger(
    name: string,
    instrument: Instrument,
    layer: string,
    text: string,
    gain: f64 = 1.0,
    pan: f64 = 0.0
  ): Result<void, SongError> {
    if (this.stingerNamed(name) >= 0) {
      return Err(new SongError("", name, -1, `the song already has a stinger "${name}"`))
    }
    // The text first: one that is refused leaves no layer behind.
    const pattern = new Reader(text, "", name, instrument, barSteps(this.beats)).read().orReturn()
    const player = this.player(name, instrument, layer, gain, pan).orReturn()
    this.stingers.push(new Stinger(player, pattern))
    this.stingerNames.push(name)
    return Ok()
  }

  /**
   * The number of a layer, counted in the order the tracks named them.
   *
   * @param name the layer
   * @returns its number, or -1 when the song has none of that name
   */
  layer(name: string): i32 {
    return toI32(this.layers.indexOf(name))
  }

  /**
   * How many layers the song uses. When it plays from the world's layer 0, a
   * second song at the same time can take the layers from this one on.
   *
   * @returns the number, 0 to 16
   */
  layerCount(): i32 {
    return toI32(this.layers.length)
  }

  /**
   * The number of a section, counted in the order they were added.
   *
   * @param name the section
   * @returns its number, or -1 when the song has none of that name
   */
  sectionNamed(name: string): i32 {
    return toI32(this.sectionNames.indexOf(name))
  }

  /**
   * The number of a stinger, counted in the order they were added.
   *
   * @param name the stinger
   * @returns its number, or -1 when the song has none of that name
   */
  stingerNamed(name: string): i32 {
    return toI32(this.stingerNames.indexOf(name))
  }

  private trackNamed(name: string): i32 {
    return toI32(this.trackNames.indexOf(name))
  }
}

/** A note that was started, and where it is to be cut short. */
class Sounding {
  start: f64 = 0.0
  /** The frame it stops on; less than 0 while nothing has cut it. */
  cut: f64 = -1.0
  voice: i32 = SOUND_NO_VOICE
  pitch: i32 = REST
}

/** What one track or one stinger is playing. */
class Line {
  /** The frame its count starts from. */
  private origin: f64 = 0.0
  /** Where its bar starts, in steps from there. */
  private from: f64 = 0.0
  private readonly player: Player
  private readonly song: Song
  private readonly world: SoundWorld
  private pattern: Pattern
  /**
   * The notes that sound, in its first `used` places. There is one for every
   * voice of the world, so a note that can still be heard always has a place.
   */
  private readonly ringing: Sounding[] = []
  private used: i32 = 0
  private readonly layer: i32
  private readonly step: f64
  private bar: i32 = 0
  private next: i32 = 0
  /** The frame a stinger that plays starts again on; less than 0 when it does not. */
  private again: f64 = -1.0
  /** That frame as `enter` takes it. */
  private againOrigin: f64 = 0.0
  private againFrom: f64 = 0.0
  private readonly single: boolean
  private on: boolean = false

  constructor(world: SoundWorld, song: Song, player: Player, layer: i32, pattern: Pattern) {
    this.world = world
    this.song = song
    this.player = player
    this.layer = layer
    this.pattern = pattern
    this.step = framesPerStep(song)
    const timbre = player.instrument.timbre
    this.single = timbre === Timbre.Bass || timbre === Timbre.Lead
    for (let i: i32 = 0; i < SOUND_VOICES; i++) {
      this.ringing.push(new Sounding())
    }
  }

  /** Play nothing more. What rings, rings on. */
  rest(): void {
    this.on = false
  }

  /** Play a bar of `pattern` that starts `from` steps after the frame `origin`. */
  enter(pattern: Pattern, bar: i32, origin: f64, from: f64): void {
    this.pattern = pattern
    this.bar = bar
    this.origin = origin
    this.from = from
    this.next = 0
    this.again = -1.0
    this.on = true
  }

  /** Play a stinger from `from` steps after the frame `origin`. One that plays goes on until then. */
  strike(origin: f64, from: f64): void {
    if (this.on) {
      this.again = frameAt(origin, from, this.step)
      this.againOrigin = origin
      this.againFrom = from
    } else {
      this.enter(this.pattern, 0, origin, from)
    }
  }

  /** Start every note of a stinger that falls before the frame `end`. */
  run(now: f64, end: f64): void {
    const { again } = this
    if (again >= 0.0 && again < end) {
      this.roll(now, again)
      this.enter(this.pattern, 0, this.againOrigin, this.againFrom)
    }
    this.roll(now, end)
  }

  private roll(now: f64, end: f64): void {
    this.play(now, end)
    while (this.turn(end)) {
      this.play(now, end)
    }
  }

  /** Go on to the pattern's next bar, or rest after its last, once this one ends before `end`. */
  turn(end: f64): boolean {
    const size = barSteps(this.song.beats)
    const from = this.from + toF64(size)
    if (!this.on || frameAt(this.origin, from, this.step) >= end) {
      return false
    }
    if (this.bar >= toI32(this.pattern.bars.length) - 1) {
      this.on = false
      return false
    }
    this.bar = after(this.bar)
    this.from = from
    this.next = 0
    return true
  }

  /** Start every note of the bar that falls before the frame `end`. */
  play(now: f64, end: f64): void {
    const bars = this.pattern.bars
    const bar = this.bar
    if (!this.on || bar < 0 || bar >= toI32(bars.length)) {
      return
    }
    const { notes } = bars[bar]
    const count = bars[bar].count()
    const size = barSteps(this.song.beats)
    let i = this.next
    while (i >= 0 && i < count && i < toI32(notes.length)) {
      const note = notes[i]
      if (note.start >= size) {
        break
      }
      const at = frameAt(this.origin, this.from + this.song.swung(note.start), this.step)
      if (at >= end) {
        break
      }
      this.end(note.pitch, at)
      // A note whose frame has gone by, because no update came, is not played
      // late, but what it ends does not ring on.
      if (at >= now) {
        this.start(note.pitch, note.level, at)
      } else {
        this.settle(now)
      }
      i++
    }
    this.next = i
  }

  /** Cut what a note at the frame `at` ends: all there is, an open hat, or nothing. */
  private end(pitch: i32, at: f64): void {
    if (pitch === REST || this.single) {
      this.cut(REST, at)
    } else if (this.player.instrument.timbre === Timbre.Drums && pitch === drumNote(Drum.Hat)) {
      this.cut(drumNote(Drum.OpenHat), at)
    }
  }

  private start(pitch: i32, level: f64, at: f64): void {
    const { world, player } = this
    const sound = player.instrument.soundOf(pitch)
    if (sound === SOUND_NO_SOUND) {
      return
    }
    const rate = player.instrument.rateOf(pitch)
    const voice = world.playNote(sound, this.layer, at, rate, player.gain * level, player.pan)
    if (voice === SOUND_NO_VOICE) {
      return
    }
    // In a loud fight the tune keeps its notes, and one distant sound more is left out.
    world.setPriority(voice, 1)
    const { ringing, used } = this
    if (used < 0 || used >= toI32(ringing.length)) {
      return
    }
    const note = ringing[used]
    note.start = at
    note.cut = -1.0
    note.voice = voice
    note.pitch = pitch
    this.used = after(used)
  }

  /**
   * Cut the notes of one pitch that started before the frame `at`, or every
   * note for `REST`, which no note that sounds has. The notes of one chord
   * start together, so they do not cut each other.
   */
  private cut(pitch: i32, at: f64): void {
    const { ringing, used } = this
    for (let i: i32 = 0; i < used && i < toI32(ringing.length); i++) {
      const note = ringing[i]
      if ((pitch === REST || note.pitch === pitch) && note.cut < 0.0 && note.start < at) {
        note.cut = at
      }
    }
  }

  /** Stop the notes whose cut has come, and let go of those that have ended. */
  settle(now: f64): void {
    const { ringing, used, world } = this
    let kept: i32 = 0
    for (let i: i32 = 0; i < used && i < toI32(ringing.length); i++) {
      const note = ringing[i]
      if (note.cut >= 0.0 && now >= note.cut) {
        world.stop(note.voice)
      } else if (world.playing(note.voice) && kept >= 0 && kept < toI32(ringing.length)) {
        // The two change places, so that no place is lost.
        ringing[i] = ringing[kept]
        ringing[kept] = note
        kept++
      }
    }
    this.used = kept
  }

  /** Stop every note now. */
  hush(): void {
    this.on = false
    this.again = -1.0
    const { ringing, used } = this
    for (let i: i32 = 0; i < used && i < toI32(ringing.length); i++) {
      this.world.stop(ringing[i].voice)
    }
    this.used = 0
  }
}

/** The world's layer for a song's: both are 0 to 15. */
const shifted = (first: i32, layer: i32): i32 => (first & 15) + (layer & 15)

/** The frames of one step at a song's speed: 48,000 frames a second, 60 seconds a minute. */
const framesPerStep = (song: Song): f64 => 2880000.0 / (song.tempo * toF64(BEAT_STEPS))

/** The frame `steps` after `origin`, to the nearest. */
const frameAt = (origin: f64, steps: f64, step: f64): f64 => origin + Math.floor(steps * step + 0.5)

/** Plays a song into a world. */
export class Music {
  private readonly world: SoundWorld
  private readonly song: Song
  private readonly lines: Line[] = []
  private readonly extras: Line[] = []
  private readonly step: f64
  /** The frame the song started on. Every other place is counted from it. */
  private origin: f64 = 0.0
  /** Where the bar that plays starts, in steps from there. */
  private from: f64 = 0.0
  /** Up to where the notes have been started. */
  private until: f64 = 0.0
  private readonly first: i32
  private at: i32 = -1
  private atBar: i32 = 0
  private wanted: i32 = -1

  /**
   * Make ready to play. Add every track and stinger to the song first: one
   * added later is not heard.
   *
   * @param world the world it plays into
   * @param song the song. Render its instruments into the same world
   * @param firstLayer which of the world's 16 layers the song's first layer
   *   takes; the others follow it. A second song that plays at the same time
   *   needs layers of its own. Held so that they all fit
   */
  constructor(world: SoundWorld, song: Song, firstLayer: i32 = 0) {
    this.world = world
    this.song = song
    this.step = framesPerStep(song)
    const nothing = new Pattern([])
    // The highest layer the song can start at with its own last one still there.
    const used = song.layerCount()
    const top = used > 0 && used <= SOUND_LAYERS ? SOUND_LAYERS - used : SOUND_LAYERS - 1
    const first = held(firstLayer, 0, top)
    this.first = first
    for (const track of song.tracks) {
      const layer = shifted(first, track.layer)
      this.lines.push(new Line(world, song, track, layer, nothing))
    }
    for (const stinger of song.stingers) {
      const { player, pattern } = stinger
      this.extras.push(new Line(world, song, player, shifted(first, player.layer), pattern))
    }
  }

  /**
   * Start a section from its first bar, now. The section that played before
   * stops; a stinger plays on.
   *
   * @param section the section
   * @returns false when the song has no such section, and then nothing changes
   */
  play(section: string): boolean {
    const wanted = this.song.sectionNamed(section)
    if (wanted < 0) {
      return false
    }
    this.quiet()
    this.origin = this.soonest()
    this.from = 0.0
    this.enter(wanted, 0)
    return true
  }

  /**
   * Go to a section when the bar that plays ends. The last one asked for
   * before then is the one that plays, from its first bar, and so is the
   * section that plays already. When no section plays, this is `play`.
   *
   * @param section the section
   * @returns false when the song has no such section, and then nothing changes
   */
  goTo(section: string): boolean {
    if (this.at < 0) {
      return this.play(section)
    }
    const wanted = this.song.sectionNamed(section)
    if (wanted < 0) {
      return false
    }
    this.wanted = wanted
    return true
  }

  /** Stop, stingers too. The notes die away in 5 ms. */
  stop(): void {
    this.quiet()
    for (const line of this.extras) {
      line.hush()
    }
  }

  /**
   * Bring a layer of the song to a gain, such as the drums in when a fight
   * starts. It changes evenly, and is there on a beat.
   *
   * @param layer the layer, by the name the tracks gave
   * @param gain its gain, 0 to 1,000. A layer keeps the gain the world has for
   *   it, which is 1 until something changes it
   * @param beats how long it takes. It takes this long, or as much longer as
   *   the next beat is away, and 20 ms or more. When no section plays there is
   *   no beat to wait for: it takes this long, and 0 is at once, even while a
   *   stinger sounds. Held to 0 to 1,024
   * @returns false when the song has no such layer
   */
  fade(layer: string, gain: f64, beats: f64): boolean {
    const number = this.song.layer(layer)
    if (number < 0 || number >= SOUND_LAYERS) {
      return false
    }
    const now = this.world.now()
    const least = within(beats, 0.0, 1024.0, 0.0) * toF64(BEAT_STEPS) * this.step
    let frames = least
    if (this.at >= 0) {
      const beat = this.beatAt(now + Math.max(least, SHORTEST_FADE) - 1.0)
      frames = frameAt(this.origin, beat, this.step) - now
    }
    this.world.fadeLayer(shifted(this.first, number), gain, frames)
    return true
  }

  /**
   * Play a stinger over the top, from the next beat, or now when no section
   * plays. One that is playing already goes on until there and starts again.
   *
   * @param stinger the stinger
   * @returns false when the song has no such stinger
   */
  sting(stinger: string): boolean {
    const extras = this.extras
    const i = this.song.stingerNamed(stinger)
    if (i < 0 || i >= toI32(extras.length)) {
      return false
    }
    const soonest = this.soonest()
    if (this.at < 0) {
      extras[i].strike(soonest, 0.0)
    } else {
      // Counted from the start of the song, or its notes could round to a sample beside the song's.
      extras[i].strike(this.origin, this.beatAt(soonest))
    }
    return true
  }

  /**
   * Start the notes of the next part of the mix. Call it just before `mix`,
   * with the same number.
   *
   * Notes that fall while nobody calls it are left out, and the song goes on
   * where it would have been.
   *
   * @param frames how many frames the mix is about to make; held to 0 to a
   *   minute of them
   */
  update(frames: i32): void {
    const now = this.world.now()
    const end = now + toF64(held(frames, 0, 2880000))
    for (const line of this.lines) {
      line.settle(now)
    }
    for (const line of this.extras) {
      line.settle(now)
      line.run(now, end)
    }
    this.until = end
    const size = toF64(barSteps(this.song.beats))
    while (this.at >= 0) {
      for (const line of this.lines) {
        line.play(now, end)
      }
      const next = this.from + size
      if (frameAt(this.origin, next, this.step) >= end) {
        return
      }
      this.from = next
      this.turn()
    }
  }

  /**
   * The section that plays.
   *
   * @returns its name, or `""` when no section plays
   */
  section(): string {
    const { at } = this
    const sections = this.song.sections
    return at >= 0 && at < toI32(sections.length) ? sections[at].name : ""
  }

  /**
   * The bar that plays.
   *
   * @returns its number in the section, from 0; -1 when no section plays
   */
  bar(): i32 {
    return this.at < 0 ? -1 : this.atBar
  }

  /**
   * How far into the bar the world is, for a game that moves with the music.
   *
   * @returns the beats since the bar started, with their fraction; 0 when
   *   no section plays. Once a bar is mixed to its end it is all of the
   *   bar's beats, because the next bar starts in `update`
   */
  beat(): f64 {
    if (this.at < 0) {
      return 0.0
    }
    const steps = (this.world.now() - this.origin) / this.step - this.from
    return within(steps / toF64(BEAT_STEPS), 0.0, toF64(this.song.beats), 0.0)
  }

  /** Stop the section that plays. */
  private quiet(): void {
    this.at = -1
    this.wanted = -1
    for (const line of this.lines) {
      line.hush()
    }
  }

  /** The first frame no note has been started for. */
  private soonest(): f64 {
    const now = this.world.now()
    return Math.max(this.until, now)
  }

  /** The first beat that is not before `frame`, in steps from the start of the song. */
  private beatAt(frame: f64): f64 {
    const each = toF64(BEAT_STEPS)
    const beat = Math.floor((frame - this.origin) / (each * this.step))
    return (frameAt(this.origin, beat * each, this.step) >= frame ? beat : beat + 1.0) * each
  }

  /** The bar after this one: of the section asked for, of this section, or of the one after it. */
  private turn(): void {
    const { at, atBar, wanted } = this
    const sections = this.song.sections
    this.wanted = -1
    if (wanted >= 0) {
      this.enter(wanted, 0)
    } else if (at < 0 || at >= toI32(sections.length)) {
      this.at = -1
    } else if (after(atBar) < sections[at].bars) {
      this.enter(at, after(atBar))
    } else {
      this.enter(sections[at].next, 0)
    }
  }

  /** Play a bar of a section, from the place `from`. */
  private enter(at: i32, bar: i32): void {
    const lines = this.lines
    const sections = this.song.sections
    for (const line of lines) {
      line.rest()
    }
    if (at < 0 || at >= toI32(sections.length)) {
      this.at = -1
      return
    }
    this.at = at
    this.atBar = bar
    for (const part of sections[at].parts) {
      const { track, pattern } = part
      const count = toI32(pattern.bars.length)
      if (count > 0 && track >= 0 && track < toI32(lines.length)) {
        lines[track].enter(pattern, bar % count, this.origin, this.from)
      }
    }
  }
}
