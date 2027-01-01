// WP99 S16: an interface of the program's own is judged as `Error` is.
mod nish {
    include!(env!("NISH_BINDINGS"));
}
pub fn host(nish: &nish::Nish) -> i32 {
    let object = nish.newJack(7);
    let line = nish.openLine(1);
    nish.hasNumber(&line, object); //~ E0599
    0
}
