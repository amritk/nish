// WP99 S16: there is no Nish but the one init gives.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host() {
    let _forged = nish::Nish { busy: Default::default(), _thread: Default::default() }; //~ E0451
}
