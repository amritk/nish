// The kem family's Go twin: crypto/mlkem's ML-KEM-768, under the contract in
// bench/crypto/README.md and the inputs in this family's README.md. The
// runner builds it with lib/gen.go beside it; `-tags purego` is the portable
// column.
package main

import (
	"bytes"
	"crypto/mlkem"
	"fmt"
	"os"
	"time"
)

func fail(what string, err error) {
	fmt.Fprintf(os.Stderr, "go: %s: %v\n", what, err)
	os.Exit(1)
}

// The decapsulation key whose 64-byte seed is d || z.
func keyOf(seed []byte) *mlkem.DecapsulationKey768 {
	dk, err := mlkem.NewDecapsulationKey768(seed)
	if err != nil {
		fail("mlkem.NewDecapsulationKey768", err)
	}
	return dk
}

func main() {
	kernel, size, iterations := parseArgs("go")
	want := map[string]int{"mlkem768-keygen": 64, "mlkem768-encaps": 32, "mlkem768-decaps": 1088}
	n, ok := want[kernel]
	if !ok {
		fmt.Fprintf(os.Stderr, "go: no kernel %s\n", kernel)
		os.Exit(2)
	}
	if size != n {
		fmt.Fprintf(os.Stderr, "go: %s's size is %d\n", kernel, n)
		os.Exit(2)
	}
	keyLen := 64
	if kernel == "mlkem768-keygen" {
		keyLen = 0
	}
	inp := inputs(kernel, size, keyLen, 0, 0, size)
	msg := inp.msg
	var base [4]byte
	copy(base[:], msg)
	sum := foldStart
	switch kernel {
	case "mlkem768-keygen":
		started := time.Now()
		for i := 0; i < iterations; i++ {
			tweak(msg, 0, base, uint32(i))
			sum = fold(sum, keyOf(msg).EncapsulationKey().Bytes())
		}
		report(sum, started)
	case "mlkem768-encaps":
		// Encapsulate draws its own m, so the fold is the encapsulation key
		// and, after the clock stops, whether each ciphertext decapsulates to
		// its shared secret.
		dk := keyOf(inp.key)
		ek := dk.EncapsulationKey()
		sum = fold(sum, ek.Bytes())
		secrets := make([][]byte, iterations)
		cts := make([][]byte, iterations)
		started := time.Now()
		for i := 0; i < iterations; i++ {
			secrets[i], cts[i] = ek.Encapsulate()
		}
		elapsed := time.Since(started)
		for i := 0; i < iterations; i++ {
			got, err := dk.Decapsulate(cts[i])
			if err != nil {
				fail("Decapsulate", err)
			}
			verdict := []byte{0}
			if bytes.Equal(got, secrets[i]) {
				verdict[0] = 1
			}
			sum = fold(sum, verdict)
		}
		report(sum, time.Now().Add(-elapsed))
	case "mlkem768-decaps":
		dk := keyOf(inp.key)
		started := time.Now()
		for i := 0; i < iterations; i++ {
			tweak(msg, 0, base, uint32(i))
			ss, err := dk.Decapsulate(msg)
			if err != nil {
				fail("Decapsulate", err)
			}
			sum = fold(sum, ss)
		}
		report(sum, started)
	}
}
