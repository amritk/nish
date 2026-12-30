// WP99 S16: a parameter of one member's type is not the Rust enum, which has them all.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    nish.onlyHigh(nish::Level::Low); //~ E0599
    0
}
