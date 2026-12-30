// WP99 S16: an `Error` stands for any class that implements it, so for one with a place.
mod nish {
    include!(env!("NISH_BINDINGS"));
}
pub fn host(nish: &nish::Nish) -> i32 {
    let object = nish.newError(7);
    let line = nish.openLine(1);
    nish.noteError(&line, object); //~ E0599
    0
}
