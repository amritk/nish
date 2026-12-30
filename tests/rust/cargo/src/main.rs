mod greet_lib {
    include!(concat!(env!("OUT_DIR"), "/greet_lib.rs"));
}

fn main() {
    let nish = greet_lib::Nish::init();
    println!("{} {}", nish.greet("rust"), nish.scaled(14));
}
