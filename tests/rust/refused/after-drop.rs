// WP99 S16: a handle closes once, and nothing reads it after.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) -> i32 {
    let line = nish.openLine(1);
    drop(line);
    nish.branch(&line); //~ E0382
    0
}
