// WP99 S16: a handle closes on the thread that opened it.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(line: nish::Line<'static>) {
    std::thread::spawn(move || drop(line)); //~ E0277
}
