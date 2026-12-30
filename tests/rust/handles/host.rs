// WP99 S16: the handles of tests/hpp/handles/lib.ts from safe Rust. This file
// holds the C side and counts what is open, so a handle closed twice or never
// shows in the count.

#[allow(non_snake_case)]
mod nish {
    include!(env!("NISH_BINDINGS"));
}

use nish::Nish;
use std::cell::{Cell, RefCell};
use std::ffi::c_void;
use std::panic::{catch_unwind, AssertUnwindSafe};

thread_local! {
    static OPEN: Cell<i32> = const { Cell::new(0) };
    /// What `gate_open` runs, to call back into Nish or to drop a handle there.
    static INSIDE: RefCell<Option<Box<dyn FnOnce()>>> = const { RefCell::new(None) };
}

#[no_mangle]
extern "C" fn gate_open(id: i32) -> *mut c_void {
    let inside = INSIDE.with(|slot| slot.borrow_mut().take());
    if let Some(inside) = inside {
        inside();
    }
    OPEN.set(OPEN.get() + 1);
    // Never read, only passed back to `gate_close`.
    Box::into_raw(Box::new(id)).cast()
}

#[no_mangle]
unsafe extern "C" fn gate_close(gate: *mut c_void) {
    OPEN.set(OPEN.get() - 1);
    drop(unsafe { Box::from_raw(gate.cast::<i32>()) });
}

/// What a refused call panicked with.
fn message<T>(refused: std::thread::Result<T>) -> String {
    let payload = refused.err().expect("the call was not refused");
    match payload.downcast::<String>() {
        Ok(text) => *text,
        Err(payload) => payload.downcast_ref::<&str>().unwrap().to_string(),
    }
}

fn open() -> i32 {
    OPEN.get()
}

fn main() {
    let mut nish = Nish::init();

    {
        let door = nish.openDoor(3);
        println!("door {} open {} count {}", nish.idOf(&door), door.isOpen(), open());
        println!("step {:?} {:?}", door.step(4), door.step(-1));
        println!("maybe {} {}", nish.idOrZero(Some(&door)), nish.idOrZero(None));
        let moved = door;
        println!("moved {} count {}", nish.idOf(&moved), open());
    }
    println!("dropped count {}", open());

    println!("none {} count {}", nish.maybeDoor(-1).is_none(), open());
    if let Some(door) = nish.maybeDoor(5) {
        println!("some {} count {}", nish.idOf(&door), open());
    }
    println!("tried {:?}", nish.tryDoor(-2).map(|door| nish.idOf(&door)));
    match nish.tryDoor(8) {
        Ok(door) => println!("tried {} count {}", nish.idOf(&door), open()),
        Err(error) => println!("{error}"),
    }
    let room = nish.openRoom(9);
    println!("room {} count {}", room.doorId(), open());
    drop(room);
    println!("count {}", open());

    // Memory comes back to the library between batches of doors.
    for id in 0..1000 {
        {
            let door = nish.openDoor(id);
            assert_eq!(nish.idOf(&door), id);
        }
        nish.reset();
    }
    println!("reset count {}", open());

    // A function Nish calls may not call Nish: the arena is not its to use. It
    // can hold the `Nish` all the same, so the call itself refuses.
    std::panic::set_hook(Box::new(|_| {}));
    let shared: &'static Nish = Box::leak(Box::new(nish));
    INSIDE.set(Some(Box::new(move || {
        let refused = catch_unwind(AssertUnwindSafe(|| shared.openDoor(1).isOpen()));
        println!("inside: {}", message(refused));
    })));
    let door = shared.openDoor(11);
    println!("after {} count {}", door.isOpen(), open());

    // A handle dropped there stays open: closing it is a call too.
    INSIDE.set(Some(Box::new(move || drop(door))));
    let other = shared.openDoor(12);
    println!("left open {}", open());
    drop(other);
    println!("left open {}", open());

    let second = catch_unwind(|| drop(Nish::init()));
    println!("second: {}", message(second));
    let elsewhere = std::thread::spawn(|| drop(Nish::init())).join();
    println!("elsewhere refused {}", elsewhere.is_err());
}
