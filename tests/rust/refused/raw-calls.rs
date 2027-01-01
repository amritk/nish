// WP99 S16: what has no safe form is an unsafe call.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host() {
    nish::ffi::words(); //~ E0133
}
