// The mldsa family's Go twin: filippo.io/mldsa, which is crypto/mldsa itself
// from Go 1.27 and the same code extracted for the releases before it, under
// the contract in bench/crypto/README.md and the inputs in this family's
// README.md. The runner builds it with lib/gen.go beside it; `-tags purego` is
// the portable column.
package main

import (
	"fmt"
	"os"
	"time"

	"filippo.io/mldsa"
)

func fail(what string, err error) {
	fmt.Fprintf(os.Stderr, "go: %s: %v\n", what, err)
	os.Exit(1)
}

func main() {
	kernel, size, iterations := parseArgs("go")
	if kernel != "mldsa65-verify" {
		fmt.Fprintf(os.Stderr, "go: no kernel %s\n", kernel)
		os.Exit(2)
	}
	if size != 64 {
		fmt.Fprintln(os.Stderr, "go: mldsa65-verify's size is 64")
		os.Exit(2)
	}
	inp := inputs(kernel, size, 32, 0, 0, size)
	msg := inp.msg
	sk, err := mldsa.NewPrivateKey(mldsa.MLDSA65(), inp.key)
	if err != nil {
		fail("mldsa.NewPrivateKey", err)
	}
	pub := sk.PublicKey().Bytes()
	sig, err := sk.SignDeterministic(msg, nil)
	if err != nil {
		fail("SignDeterministic", err)
	}
	var base [4]byte
	copy(base[:], msg)
	sum := fold(fold(foldStart, pub), sig)
	started := time.Now()
	for i := 0; i < iterations; i++ {
		tweak(msg, 0, base, uint32(i))
		// Parsed on every iteration, as Nish's API does: this expands A.
		pk, err := mldsa.NewPublicKey(mldsa.MLDSA65(), pub)
		if err != nil {
			fail("mldsa.NewPublicKey", err)
		}
		verdict := []byte{0}
		if mldsa.Verify(pk, msg, sig, nil) == nil {
			verdict[0] = 1
		}
		sum = fold(sum, verdict)
	}
	report(sum, started)
}
