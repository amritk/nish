//! The Rust half of tests/link/rust_static_library: a fixed-size ring of
//! numbers and a slug, exported through the C ABI. `../ring.h` is what cbindgen
//! writes for this file, and `../ring.ts` what `nish c-import` writes for that.

use std::ffi::{c_char, CStr};

/// The last `capacity` numbers pushed.
pub struct Ring {
    items: Vec<i32>,
    next: usize,
    capacity: usize,
}

/// An empty ring, or null when `capacity` is 0.
/// cbindgen:postfix=__attribute__((ownership_returns(ring_free)))
#[unsafe(no_mangle)]
pub extern "C" fn ring_new(capacity: u32) -> *mut Ring {
    if capacity == 0 {
        return std::ptr::null_mut();
    }
    let ring = Ring { items: Vec::new(), next: 0, capacity: capacity as usize };
    Box::into_raw(Box::new(ring))
}

/// Closes a ring.
///
/// # Safety
/// `ring` came from `ring_new` and is not used again.
/// cbindgen:postfix=__attribute__((ownership_takes(ring_free, 1)))
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ring_free(ring: *mut Ring) {
    if !ring.is_null() {
        println!("ring freed");
        drop(unsafe { Box::from_raw(ring) });
    }
}

/// Adds every one of `items`, and says how many the ring now holds.
///
/// # Safety
/// `ring` is live, and `items` points at `count` numbers.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ring_push(ring: &mut Ring, items: *const i32, count: usize) -> u32 {
    for index in 0..count {
        let item = unsafe { items.add(index).read() };
        if ring.items.len() < ring.capacity {
            ring.items.push(item);
        } else {
            ring.items[ring.next] = item;
        }
        ring.next = (ring.next + 1) % ring.capacity;
    }
    ring.items.len() as u32
}

/// The sum of what the ring holds.
#[unsafe(no_mangle)]
pub extern "C" fn ring_sum(ring: &Ring) -> i64 {
    ring.items.iter().map(|&item| i64::from(item)).sum()
}

/// How many letters `text` has, or -1 when it is not UTF-8.
///
/// # Safety
/// `text` is a NUL-terminated string.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn letters(text: *const c_char) -> i32 {
    match unsafe { CStr::from_ptr(text) }.to_str() {
        Ok(text) => text.chars().filter(|c| c.is_alphabetic()).count() as i32,
        Err(_) => -1,
    }
}
