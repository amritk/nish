// WP99 S16: the library is called from the thread that made it.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: nish::Nish) {
    std::thread::spawn(move || drop(nish)); //~ E0277
}
