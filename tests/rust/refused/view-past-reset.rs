// WP99 S16: a reset frees the objects too.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &mut nish::Nish) -> nish::Text {
    let settings = nish.settings("a");
    nish.reset(); //~ E0502
    settings.name()
}
