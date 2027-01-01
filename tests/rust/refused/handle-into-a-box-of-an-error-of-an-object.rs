// WP99 S16: so has an object with such a class.
mod nish {
    include!(env!("NISH_BINDINGS"));
}
pub fn host(nish: &nish::Nish) -> i32 {
    let object = nish.newParcel(7);
    let line = nish.openLine(1);
    nish.noteParcel(&line, object); //~ E0599
    0
}
