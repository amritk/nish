// WP99 S16: so has one whose map has objects with an `Error`.
mod nish {
    include!(env!("NISH_BINDINGS"));
}
pub fn host(nish: &nish::Nish) -> i32 {
    let object = nish.newDiary(7);
    let line = nish.openLine(1);
    nish.noteDiary(&line, object); //~ E0599
    0
}
