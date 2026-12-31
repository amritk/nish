// WP99 S16: the names of tests/rust/spelling/lib.ts from safe Rust.

#[allow(non_snake_case, non_camel_case_types)]
mod nish {
    include!(env!("NISH_BINDINGS"));
}

use nish::{Clé, Nish};
use std::ffi::c_void;

#[no_mangle]
extern "C" fn wire_open(id: i32) -> *mut c_void {
    std::ptr::without_provenance_mut(id as usize)
}

#[no_mangle]
extern "C" fn wire_close(wire: *mut c_void) {
    println!("close wire {}", wire.addr());
}

#[no_mangle]
extern "C" fn cord_open(id: i32) -> *mut c_void {
    std::ptr::without_provenance_mut(id as usize)
}

#[no_mangle]
extern "C" fn cord_close(cord: *mut c_void) {
    println!("close cord {}", cord.addr());
}

fn main() {
    let nish = Nish::init();
    let blank = nish.blank();
    println!("fields {} {} {} {}", blank.__(), blank.é(), blank.field(), blank.field_());
    println!("members {:?} {:?} {:?}", nish.pick(Clé::__, 1, 2), nish.pick(Clé::É, 1, 2), nish.pick(Clé::É, 2, 1));
    let (a, b) = (nish.newBlot("a"), nish.newBlot("b"));
    println!("errors {} {}", nish.sameMessage(a, a), nish.sameMessage(a, b));
    {
        let _first = nish.openWire();
        let _second = nish.openCord();
    }
    println!("done");
}
