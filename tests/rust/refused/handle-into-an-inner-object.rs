// WP99 S16: nor can one that reaches the object through another.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let rack = nish.newRack(7);
    let line = nish.openLine(1);
    nish.fillRack(&line, rack); //~ E0599
    0
}
