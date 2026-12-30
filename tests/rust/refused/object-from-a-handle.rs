// WP99 S16: an object a handle's method answers may hold its pointer, so the handle outlives it.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let line = nish.openLine(1);
    let slot = line.slot();
    drop(line); //~ E0505
    slot.id()
}
