// WP99 S16: so has one whose `Error` starts as null.
mod nish {
    include!(env!("NISH_BINDINGS"));
}
pub fn host(nish: &nish::Nish) -> i32 {
    let object = nish.newTrace();
    let line = nish.openLine(1);
    nish.noteTrace(&line, object); //~ E0599
    0
}
