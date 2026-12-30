// WP99 S16: nor what a getter reads from one.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let line = nish.openLine(1);
    let slot = nish.rackOf(&line).slot();
    drop(line); //~ E0505
    slot.id()
}
