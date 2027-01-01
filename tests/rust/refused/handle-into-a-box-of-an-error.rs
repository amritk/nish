// WP99 S16: so has a generic class of `Error`.
mod nish {
    include!(env!("NISH_BINDINGS"));
}
pub fn host(nish: &nish::Nish) -> i32 {
    let object = nish.newBox(7);
    let line = nish.openLine(1);
    nish.noteBox(&line, object); //~ E0599
    0
}
