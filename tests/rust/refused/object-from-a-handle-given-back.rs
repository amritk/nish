// WP99 S16: nor one that a second call was given and answers.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let line = nish.openLine(1);
    let slot = nish.sameSlot(line.slot());
    drop(line); //~ E0505
    slot.id()
}
