// WP99 S16: a handle does not outlive the library it came from.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host() {
    let nish = nish::Nish::init();
    let line = nish.openLine(1);
    drop(nish); //~ E0505
    drop(line);
}
