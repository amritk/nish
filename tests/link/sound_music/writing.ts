// Writing a song: what is read from the text of a pattern, and every mistake
// that is refused.
import { drumKit, Instrument, Timbre } from "nish/sound/instruments"
import { SoundWorld } from "nish/sound/mixer"
import { Bar, BEAT_STEPS, Music, Pattern, REST, Song, SongError } from "nish/sound/music"
import { Suite } from "nish/testing"

const ZERO: f64 = 0.0
const NAN: f64 = ZERO / ZERO

/** A song with a bass, a kit and a road of three bars. */
const blank = (): Song => {
  const song = new Song(112.0)
  const made =
    song.track("bass", new Instrument(Timbre.Bass, 28, 52, 1.0), "calm").isOk() &&
    song.track("drums", drumKit(), "fight").isOk() &&
    song.section("road", 3).isOk()
  return made ? song : new Song(1.0)
}

/** What a mistake says, or `""` when there was none. */
const said = (result: Result<void, SongError>): string => (result.isErr() ? result.error.message : "")

/** What writing `text` for a track of a blank song says. */
const wrote = (track: string, text: string): string => said(blank().part("road", track, text))

const refusals = (t: Suite): void => {
  t.eqStr("a note that is not one", wrote("bass", "A1 . | C2 . H3 ."), `road, bass, bar 2, position 12: "H3" is not a note`)
  t.eqStr("a note with no octave", wrote("bass", "A1 C"), `road, bass, bar 1, position 3: "C" is not a note`)
  t.eqStr("a drum that is not one", wrote("drums", "k . z ."), `road, drums, bar 1, position 4: "z" is not a drum`)
  t.eqStr("a note for a drum", wrote("drums", "C4"), `road, drums, bar 1, position 0: "C4" is not a drum`)
  t.eqStr("the third note of a chord", wrote("bass", "A1+C2+?"), `road, bass, bar 1, position 6: "?" is not a note`)
  t.eqStr("a rest in a chord", wrote("bass", "A1+-"), `road, bass, bar 1, position 3: "-" is not a note`)
  t.eqStr("a chord with no end", wrote("drums", "k+"), `road, drums, bar 1, position 2: "" is not a drum`)
  t.eqStr("a note too low", wrote("bass", "D1"), `road, bass, bar 1, position 0: "D1" is below the lowest note of the instrument`)
  t.eqStr("a note too high", wrote("bass", ". F3!"), `road, bass, bar 1, position 2: "F3" is above the highest note of the instrument`)
  t.eqStr("an empty pattern", wrote("bass", ""), "road, bass, bar 1, position 0: the bar is empty; write . for a bar with nothing new")
  t.eqStr("a bar with no steps", wrote("bass", "A1 |"), "road, bass, bar 2, position 4: the bar is empty; write . for a bar with nothing new")
  t.eqStr("five steps in four beats", wrote("bass", ". . . . ."), "road, bass, bar 1, position 0: 5 steps do not divide a bar of 4 beats evenly")
  let many = "."
  for (let i: i32 = 1; i < 200; i++) {
    many = `${many} .`
  }
  t.eqStr("more steps than a bar can have", wrote("bass", many), "road, bass, bar 1, position 0: 200 steps do not divide a bar of 4 beats evenly")
  t.eqStr("more bars than the section", wrote("bass", ".|.|.|."), "road, bass: 4 bars are more than the section's 3")
  t.eqStr("a track that is not there", wrote("brass", "."), `road: the song has no track "brass"`)
  t.eqStr("a letter that is not ASCII", wrote("bass", ". \u00e94"), `road, bass, bar 1, position 2: "\u00e94" is not a note`)

  let long = "."
  for (let i: i32 = 0; i < 256; i++) {
    long = `${long}|.`
  }
  t.eqStr("257 bars", wrote("bass", long), "road, bass, bar 257, position 512: a pattern has at most 256 bars")

  const where = blank().part("road", "bass", "A1 . | C2 . H3 .")
  if (where.isErr()) {
    const error = where.error
    t.ok("a mistake says where it is", error.section === "road" && error.track === "bass" && error.at === 12)
  } else {
    t.ok("a mistake says where it is", false)
  }
}

const names = (t: Suite): void => {
  const song = blank()
  const bass = new Instrument(Timbre.Bass, 28, 52, 1.0)
  t.eqStr("a second track of one name", said(song.track("bass", bass, "calm")), `the song already has a track "bass"`)
  t.eqStr("a second section of one name", said(song.section("road", 2)), `the song already has a section "road"`)
  t.eqStr("a section with no bars", said(song.section("gap", 0)), "gap: a section has 1 to 256 bars, not 0")
  t.eqStr("a section too long", said(song.section("gap", 257)), "gap: a section has 1 to 256 bars, not 257")
  t.eqStr("following from nowhere", said(song.follow("sea", "road")), `the song has no section "sea"`)
  t.eqStr("following to nowhere", said(song.follow("road", "sea")), `the song has no section "sea"`)
  t.eqStr("a part in no section", said(song.part("sea", "bass", ".")), `the song has no section "sea"`)
  t.eqStr("a part in no section, and wrong too", said(song.part("sea", "bass", "H9")), `the song has no section "sea"`)
  t.eqStr("a part", said(song.part("road", "bass", "A1 . C#2+Eb2? -")), "")
  t.eqStr("a second part", said(song.part("road", "bass", ".")), "road, bass: the track already has a part there")
  t.eqStr("a stinger that is wrong", said(song.stinger("win", bass, "top", "A1 x")), `win, bar 1, position 3: "x" is not a note`)
  t.ok("a stinger that is refused leaves no layer", song.layer("top") === -1)
  t.eqStr("a stinger", said(song.stinger("win", bass, "top", "A1")), "")
  t.eqStr("a second stinger of one name", said(song.stinger("win", bass, "top", "A1")), `the song already has a stinger "win"`)
  t.ok(
    "what is there is found by its name",
    song.layer("calm") === 0 &&
      song.layer("fight") === 1 &&
      song.layer("top") === 2 &&
      song.sectionNamed("road") === 0 &&
      song.sectionNamed("sea") === -1 &&
      song.stingerNamed("win") === 0 &&
      song.stingerNamed("lose") === -1
  )
  let fits = true
  for (let i: i32 = 3; i < 16; i++) {
    fits = fits && song.track(`t${i}`, bass, `layer ${i}`).isOk()
  }
  t.ok("a song has 16 layers", fits && song.layer("layer 15") === 15)
  t.eqStr("a 17th layer", said(song.track("more", bass, "one")), `more: "one" is one layer more than the 16 there are`)
  t.eqStr("a 17th track in a layer there is", said(song.track("more", bass, "calm")), "")
}

/** What a pattern was read as: each note's start, pitch and level in hundredths. */
const notesOf = (song: Song): string => {
  let text = ""
  for (const section of song.sections) {
    for (const part of section.parts) {
      for (const bar of part.pattern.bars) {
        for (const note of bar.notes) {
          text = `${text}${note.start}:${note.pitch}:${Math.round(note.level * 100.0)} `
        }
        text = `${text}| `
      }
    }
  }
  return text
}

const reading = (t: Suite): void => {
  const song = blank()
  const read = song.part("road", "bass", "A1 . C#2+Eb2? - | \t E2! .\n|.").isOk()
  t.ok("a pattern is read", read)
  t.eqStr("its notes", notesOf(song), "0:33:75 96:37:75 96:39:45 144:-1:0 | 0:40:100 | | ")
  const drums = blank()
  t.ok("the letters of the drums are read", drums.part("road", "drums", "k s c h o l t r | x . . .").isOk())
  t.eqStr(
    "its drums",
    notesOf(drums),
    "0:0:75 24:1:75 48:2:75 72:3:75 96:4:75 120:5:75 144:6:75 168:7:75 | 0:8:75 | "
  )
  const waltz = new Song(90.0, 3)
  const made = waltz.track("d", drumKit(), "l").isOk() && waltz.section("s", 1).isOk()
  t.ok("a bar of three beats takes nine steps", made && waltz.part("s", "d", "k . . h . . h . h").isOk())
  t.eqStr("its triplets", notesOf(waltz), "0:0:75 48:3:75 96:3:75 128:3:75 | ")
}

const limits = (t: Suite): void => {
  t.ok(
    "a tempo is held to 20 to 400, and is 120 when it is no number",
    new Song(0.0).tempo === 20.0 && new Song(1.0e9).tempo === 400.0 && new Song(NAN).tempo === 120.0
  )
  t.ok(
    "a bar has 1 to 16 beats",
    new Song(100.0, -7).beats === 1 && new Song(100.0, 2147483647).beats === 16 && new Song(100.0).beats === 4
  )
  const song = new Song(100.0)
  song.swing(1.0)
  t.ok(
    "full swing puts the second eighth on the last triplet",
    song.swung(0) === 0.0 && Math.abs(song.swung(24) - 32.0) < 0.000001 && song.swung(BEAT_STEPS) === 48.0
  )
  t.ok("what is between moves with it", Math.abs(song.swung(12) - 16.0) < 0.000001 && Math.abs(song.swung(36) - 40.0) < 0.000001)
  song.swing(1.0, true)
  t.ok("sixteenths swing alone", Math.abs(song.swung(12) - 16.0) < 0.000001 && song.swung(24) === 24.0)
  song.swing(9.0)
  const most = song.swung(24)
  song.swing(NAN)
  t.ok("swing is held, and is none when it is no number", Math.abs(most - 32.0) < 0.000001 && song.swung(24) === 24.0)
  t.ok("a place before the bar is its start", song.swung(-2147483647) === 0.0)

  const bar = new Bar(4)
  t.ok("a bar with room has no notes", bar.count() === 0 && toI32(bar.notes.length) === 4)
  t.ok("a bar takes notes in order", bar.add(0, 60, 0.5) && bar.add(24, 62, NAN) && bar.add(24, REST, 9.0))
  t.ok("a note out of order is refused", !bar.add(23, 60, 0.5) && !bar.add(-1, 60, 0.5) && bar.count() === 3)
  const { notes } = bar
  if (toI32(notes.length) > 2) {
    t.ok("a level is held to 0 to 1", notes[1].level === 0.0 && notes[2].level === 1.0)
  }
  bar.clear()
  t.ok("a cleared bar keeps its room", bar.count() === 0 && toI32(bar.notes.length) === 4 && bar.add(0, 60, 0.5))

  // A song with nothing in it, and one that is all wrong, play nothing and stop nothing.
  const world = new SoundWorld(480000)
  const none = new Music(world, new Song(NAN), -5)
  none.update(800)
  t.ok(
    "a song with nothing in it has nothing to play",
    !none.play("a") && !none.goTo("a") && !none.fade("a", 1.0, 1.0) && !none.sting("a") && none.section() === ""
  )
  const odd = blank()
  const empty = odd.place("road", "bass", new Pattern([])).isOk()
  const music = new Music(world, odd, 2147483647)
  const played = music.play("road")
  music.update(-800)
  music.update(48000)
  t.ok("a pattern with no bars plays nothing", empty && played && world.voiceCount() === 0 && music.section() === "road")

  // A bar of 12 seconds, so a minute has five kicks.
  const slow = new Song(20.0)
  const kit = drumKit()
  kit.renderAll(world)
  const kicks = slow.track("kit", kit, "l").isOk() && slow.section("a", 1).isOk() && slow.part("a", "kit", "k").isOk()
  const steady = new Music(world, slow)
  steady.play("a")
  steady.update(2147483647)
  t.ok("an update is held to a minute", kicks && world.voiceCount() === 5)
}

export const writing = (t: Suite): void => {
  refusals(t)
  names(t)
  reading(t)
  limits(t)
}
