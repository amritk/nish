// WP99 S16: what a call opens from such an object could hold a closed handle's pointer.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let slot = nish.newSlot(7);
    nish.openSlot(slot); //~ E0599
    0
}
