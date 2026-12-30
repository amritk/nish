// WP99 S16: a reset frees the memory of every handle, so none may be live.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &mut nish::Nish) {
    let line = nish.openLine(1);
    nish.reset(); //~ E0502
    drop(line);
}
