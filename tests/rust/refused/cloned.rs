// WP99 S16: a copy of a handle would close it twice.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) {
    let line = nish.openLine(1);
    let _copy = line.clone(); //~ E0599
}
