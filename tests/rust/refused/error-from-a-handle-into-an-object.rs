// WP99 S16: an `Error` a handle gave may hold its pointer, and has no way into another object.
mod nish {
    include!(env!("NISH_BINDINGS"));
}
pub fn host(nish: &nish::Nish) -> i32 {
    let log = nish.newLog(7);
    let line = nish.openLine(1);
    nish.stash(log, nish.errorOf(&line)); //~ E0599
    0
}
