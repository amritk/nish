// WP99 S16: nor may one a function answers outlive the handle it was given.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let line = nish.openLine(1);
    let slot = nish.slotOf(&line);
    drop(line); //~ E0505
    slot.id()
}
