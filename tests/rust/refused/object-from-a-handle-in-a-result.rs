// WP99 S16: nor one in a `Result`.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let line = nish.openLine(1);
    let slot = nish.trySlotOf(&line).unwrap();
    drop(line); //~ E0505
    slot.id()
}
