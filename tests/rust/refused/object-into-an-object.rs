// WP99 S16: an object may have a handle's pointer already, so no call hands it to another.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let slot = nish.newSlot(7);
    let other = nish.newSlot(8);
    nish.moveSlot(slot, other); //~ E0599
    0
}
