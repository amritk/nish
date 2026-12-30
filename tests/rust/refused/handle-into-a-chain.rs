// WP99 S16: nor can one that names its own class before the object.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let object = nish.newChain(7);
    let line = nish.openLine(1);
    nish.fillChain(&line, object); //~ E0599
    0
}
