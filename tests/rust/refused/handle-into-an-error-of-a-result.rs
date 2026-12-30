// WP99 S16: so has one whose `Error` is in a `Result`.
mod nish {
    include!(env!("NISH_BINDINGS"));
}
pub fn host(nish: &nish::Nish) -> i32 {
    let object = nish.newAttempt(7);
    let line = nish.openLine(1);
    nish.noteAttempt(&line, object); //~ E0599
    0
}
