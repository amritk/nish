// WP99 S16: the names of tests/hpp/names/lib.ts, which mean something to C++,
// and to the generated file in either language. It has to compile and answer.

#[allow(non_snake_case)]
mod nish {
    include!(env!("NISH_BINDINGS"));
}

#[no_mangle]
extern "C" fn raw_open() -> *mut std::ffi::c_void {
    std::ptr::null_mut()
}

#[no_mangle]
extern "C" fn raw_close(_: *mut std::ffi::c_void) {}

fn main() {
    let nish = nish::Nish::init();
    let made = nish.makeBox(1);
    println!("{} {} {} {} {}", made.delete(), made.get(), made.get_(), made.release(), made.Box());
    drop(nish.makeSize());
    println!("{} {} {}", nish.template(1), nish.concept(2), nish.co_await(1, 2));
    println!("{}", nish.parameters(1, "ab", 3, 4, 5));
    println!("{:?} {}", nish.widths(true, 1.0, &mut [1, 2], &[3]), nish.heights(false, &[1, 2, 3]));
    println!("{} {}", nish.wcsIndexOf(6), nish.box_(&made, 2));
    println!("{} {:?}", nish.str("s"), nish.text(None));
    println!("{:?} {:?}", nish.array(&mut [1, 2]), nish.view(None));
    println!("{:?}", nish.panic("message"));
}
