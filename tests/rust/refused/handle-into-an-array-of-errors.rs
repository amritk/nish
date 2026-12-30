// WP99 S16: so has one whose errors are in an array.
mod nish {
    include!(env!("NISH_BINDINGS"));
}
pub fn host(nish: &nish::Nish) -> i32 {
    let object = nish.newBatch(7);
    let line = nish.openLine(1);
    nish.noteBatch(&line, object); //~ E0599
    0
}
