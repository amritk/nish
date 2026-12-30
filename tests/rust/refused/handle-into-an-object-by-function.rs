// WP99 S16: nor can a function that takes the two.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let slot = nish.newSlot(7);
    let line = nish.openLine(1);
    nish.fillSlot(&line, slot); //~ E0599
    0
}
