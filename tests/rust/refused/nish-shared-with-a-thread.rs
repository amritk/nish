// WP99 S16: nor through a reference from another.

mod nish {
    include!(env!("NISH_BINDINGS"));
}

pub fn host(nish: &nish::Nish) {
    std::thread::scope(|scope| {
        scope.spawn(|| nish.lowest()); //~ E0277
    });
}
