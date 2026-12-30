// WP99 S16: nor can the object's own method.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let slot = nish.newSlot(7);
    let line = nish.openLine(1);
    slot.hold(&line); //~ E0599
    0
}
