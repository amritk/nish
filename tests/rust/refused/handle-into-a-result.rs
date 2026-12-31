// WP99 S16: nor can one whose object is in a `Result`.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let object = nish.newOffer(7);
    let line = nish.openLine(1);
    nish.fillOffer(&line, object); //~ E0599
    0
}
