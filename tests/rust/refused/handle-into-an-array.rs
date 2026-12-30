// WP99 S16: nor can one whose object is in an array.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let object = nish.newTray(7);
    let line = nish.openLine(1);
    nish.fillTray(&line, object); //~ E0599
    0
}
