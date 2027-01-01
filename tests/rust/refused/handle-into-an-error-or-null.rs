// WP99 S16: so does an `Error | null`.
mod nish {
    include!(env!("NISH_BINDINGS"));
}
pub fn host(nish: &nish::Nish) -> i32 {
    let object = nish.newError(7);
    let line = nish.openLine(1);
    nish.noteMaybeError(&line, Some(object)); //~ E0599
    0
}
