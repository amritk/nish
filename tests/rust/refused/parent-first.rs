// WP99 S16: a handle opened from another is closed first.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) {
    let line = nish.openLine(1);
    let branch = nish.branch(&line);
    drop(line); //~ E0505
    drop(branch);
}
