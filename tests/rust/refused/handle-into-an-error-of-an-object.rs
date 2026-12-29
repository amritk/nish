// WP99 S16: an object with an `Error` has the place too.
mod nish {
    include!(env!("NISH_BINDINGS"));
}
pub fn host(nish: &nish::Nish) -> i32 {
    let object = nish.newLog(7);
    let line = nish.openLine(1);
    nish.noteLog(&line, object); //~ E0599
    0
}
