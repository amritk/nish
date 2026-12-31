// WP99 S16: a handle's method cannot leave its pointer in an object that outlives it.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let slot = nish.newSlot(7);
    let line = nish.openLine(1);
    line.fill(slot); //~ E0599
    0
}
