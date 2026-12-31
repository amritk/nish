// WP99 S16: an object is read on the thread that made it.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(settings: nish::Settings<'static>) {
    std::thread::spawn(move || drop(settings.name())); //~ E0277
}
