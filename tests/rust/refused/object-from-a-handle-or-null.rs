// WP99 S16: nor one that may be null.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let line = nish.openLine(1);
    let slot = nish.maybeSlotOf(&line).unwrap();
    drop(line); //~ E0505
    slot.id()
}
