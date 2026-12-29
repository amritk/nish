// WP99 S16: the edges of tests/rust/edges/lib.ts from safe Rust. With an
// argument, one of the ways the process ends: nothing after it may run.

#[allow(non_snake_case)]
mod nish {
    include!(env!("NISH_BINDINGS"));
}

use nish::{Level, Nish};
use std::ffi::{c_char, c_void};
use std::io::Write;
use std::panic::{catch_unwind, AssertUnwindSafe};

/// A resource that is only its number, so that closing one says which it was.
#[no_mangle]
extern "C" fn wire_open(id: i32) -> *mut c_void {
    std::ptr::without_provenance_mut(id as usize)
}

#[no_mangle]
extern "C" fn wire_close(wire: *mut c_void) {
    println!("close {}", wire.addr());
}

/// `struct Port` of the C header.
#[repr(C)]
struct Port {
    peer: *mut c_void,
    id: i32,
}

#[no_mangle]
extern "C" fn port_fill(port: *mut Port, wire: *mut c_void) {
    unsafe { (*port).peer = wire };
}

struct Loud;

impl Drop for Loud {
    fn drop(&mut self) {
        println!("dropped");
    }
}

unsafe extern "C" fn hook(message: *const c_char, length: usize) {
    let text = unsafe { std::slice::from_raw_parts(message.cast::<u8>(), length) };
    println!("hook: {}", String::from_utf8_lossy(text));
    let _ = std::io::stdout().flush();
}

fn main() {
    let ending = std::env::args().nth(1);
    let mut nish = Nish::init();
    if let Some(ending) = ending {
        let _loud = Loud;
        unsafe { nish::ffi::nish_set_panic_hook(Some(hook)) };
        let _ = catch_unwind(AssertUnwindSafe(|| match ending.as_str() {
            "panic" => nish.boom(1),
            _ => nish.digit(10),
        }));
        println!("after");
        return;
    }

    let cut = nish.cut("né", 2);
    println!("cut {:?} {} {}", cut.as_bytes(), cut.to_str().is_err(), cut);
    println!("whole {:?}", nish.cut("né", 3).to_str());

    println!("wide {}", nish.wide(1 << 40, u32::MAX, -1, 255, i16::MIN));
    println!("ends {} {}", nish.lowest() == i64::MIN, nish.highest() == u64::MAX);
    println!("half {} digit {}", nish.half32(3.0), nish.digit(9));

    println!("level {:?} {}", nish.sameLevel(Level::High), nish.levelOf(Level::Low));
    println!("top {}", Level::Top == Level::High);
    std::panic::set_hook(Box::new(|_| {}));
    let unknown = catch_unwind(AssertUnwindSafe(|| nish.unsetLevel()));
    println!("unknown {}", unknown.unwrap_err().downcast_ref::<String>().unwrap());
    println!("level {:?}", nish.sameLevel(Level::Low));

    println!("tone {:?} peak {:?}", nish.shade().tone(), nish.peak().level());
    // Zeros that nothing writes to, so they take no memory of their own.
    let long = String::from_utf8(vec![0; i32::MAX as usize + 1]).unwrap();
    let refused = catch_unwind(AssertUnwindSafe(|| nish.length(&long)));
    println!("long {}", refused.unwrap_err().downcast_ref::<&str>().unwrap());

    let settings = nish.settings("top");
    let next = settings.next().unwrap();
    println!("{} {} {:?} {:?}", settings.name(), settings.on(), settings.sizes(), settings.level());
    println!("{} {} {:?} {:?} {}", next.name(), next.on(), next.sizes(), next.level(), next.next().is_none());

    // What it adds has no place in the slice, and may not land beside it.
    let mut wall = [1, 2, 3, 70, 80];
    nish.grow(&mut wall[..3]);
    println!("grown {wall:?}");
    // What it removes keeps the value the slice had.
    let mut items = [9, 2, 3];
    nish.shrink(&mut items);
    println!("shrunk {items:?}");
    println!("list {:?} {:?}", nish.maybeList(0), nish.maybeList(4));

    println!("names {} {} {}", nish.type_(1, 2, 3), nish.crate_(4), nish.glue(7, 2));
    println!("own {} {} {}", nish.init_(1), nish.reset_(1), nish.sized(6).size());
    println!("named {}", nish.named(1, 2));

    {
        let first = nish.openLine(1);
        let second = nish.branch(&first);
        let third = nish.branch(&second);
        println!("line {}", third.as_ptr().is_null());
        // Objects a handle's pointer has no way into, or that meet no handle.
        println!("marks {} {}", second.matches(nish.newMark(2)), second.matches(nish.newMark(3)));
        let slot = nish.newSlot(7);
        println!("slots {} {} {}", slot.id(), nish.slotId(slot), nish.slotId(nish.newRack(8).slot()));
        println!("tags {} {}", nish.hasTag(&first, nish.newTag(1)), nish.hasTag(&first, nish.newTag(2)));
        // An interface that no class with a place implements.
        println!("days {} {}", nish.hasDay(&first, nish.newStamp(1)), nish.hasDay(&first, nish.newStamp(2)));
        // Objects that hold `first`'s pointer, each while `first` is open.
        let rack = nish.rackOf(&first);
        let tried = nish.trySlotOf(&first).unwrap();
        println!("held {} {} {}", first.slot().id(), nish.slotOf(&first).id(), tried.id());
        println!("held {} {}", nish.sameSlot(rack.slot()).id(), nish.maybeSlotOf(&first).unwrap().id());
    }
    nish.reset();
    drop(nish);
    println!("again {}", Nish::init().digit(1));
    println!("done");
}
