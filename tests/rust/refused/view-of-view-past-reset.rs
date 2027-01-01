// WP99 S16: an object read out of another lives as long, not as long as the borrow of it.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &mut nish::Nish) -> bool {
    let next = { nish.settings("a").next() };
    nish.reset(); //~ E0502
    next.is_some()
}
