// WP99 S16: a handle is moved into its drop, so there is no second.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) {
    let line = nish.openLine(1);
    drop(line);
    drop(line); //~ E0382
}
