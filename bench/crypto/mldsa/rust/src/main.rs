// The mldsa family's Rust twin: RustCrypto's ml-dsa, under the contract in
// bench/crypto/README.md and the inputs in this family's README.md. The runner
// copies lib/gen.rs in as src/gen.rs; `--cfg keccak_backend="soft"` is the
// portable column.
mod gen;

use ml_dsa::{EncodedVerifyingKey, KeyInit, Keypair, MlDsa65, Seed, Signature, SigningKey, VerifyingKey};
use std::time::Instant;

fn fail(what: &str) -> ! {
    eprintln!("rust: {what} failed");
    std::process::exit(1);
}

fn main() {
    let (kernel, size, iterations) = gen::parse_args("rust");
    if kernel != "mldsa65-verify" || size != 64 {
        eprintln!("rust: no kernel {kernel} at size {size}");
        std::process::exit(2);
    }
    let mut inp = gen::inputs(&kernel, size, 32, 0, 0, size);
    let base = [inp.msg[0], inp.msg[1], inp.msg[2], inp.msg[3]];
    let Ok(seed) = Seed::try_from(&inp.key[..]) else { fail("Seed") };
    let sk = SigningKey::<MlDsa65>::new(&seed);
    let public: EncodedVerifyingKey<MlDsa65> = sk.verifying_key().encode();
    let Ok(signed) = sk.expanded_key().sign_deterministic(&inp.msg, &[]) else { fail("sign_deterministic") };
    let sig = signed.encode();
    let mut sum = gen::fold(gen::fold(gen::FOLD_START, &public), &sig);
    let started = Instant::now();
    for i in 0..iterations {
        gen::tweak(&mut inp.msg, 0, base, i as u32);
        // Both are decoded on every iteration, as Nish's API does: the key's
        // decoding expands A.
        let key = VerifyingKey::<MlDsa65>::decode(&public);
        let valid = match Signature::<MlDsa65>::decode(&sig) {
            Some(decoded) => key.verify_with_context(&inp.msg, &[], &decoded),
            None => false,
        };
        sum = gen::fold(sum, &[valid as u8]);
    }
    gen::report(sum, started);
}
