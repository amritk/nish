// WP99 S16: nor may it open one in a `Result`.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let slot = nish.newSlot(7);
    let _ = nish.tryOpenSlot(slot); //~ E0599
    0
}
