// WP99 S16: nor does the object's own method.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let slot = nish.newSlot(7);
    let other = nish.newSlot(8);
    slot.adopt(other); //~ E0599
    0
}
