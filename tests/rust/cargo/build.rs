// `nish_build.rs` is what `nish --emit-cargo` writes, and is not kept here.
mod nish_build;

fn main() {
    nish_build::build();
}
