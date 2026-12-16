// A TLS 1.3 client, Go's crypto/tls, for the X25519MLKEM768 server check in
// tests/run.js: it connects to the Nish server on 127.0.0.1 at the port it is
// given, offering the groups it is told, sends one line and reads it back.
//
// "hybrid" offers X25519MLKEM768 alone, so it shares that group in its first
// ClientHello and a server without it can only refuse. "both" offers
// X25519MLKEM768 and X25519, and crypto/tls (from 1.24, whatever their order)
// shares both, so a server that takes X25519 when it is shared answers with
// group 29. Go before 1.25 does not say which group a connection took, so
// the client keeps every byte the server sends during the handshake and
// reads the group, the retry and the share's length from the plaintext
// ServerHello records itself. It prints
// "open group G retried R share N echo E" and exits 0 once the echo comes
// back, and exits 1 on any failure, the handshake's first: the check reads
// that status. The server's certificate is not checked against a root (it is
// the test leaf, which no CA here signed), but crypto/tls still verifies its
// CertificateVerify signature with the leaf's key.
package main

import (
	"bufio"
	"bytes"
	"crypto/sha256"
	"crypto/tls"
	"encoding/binary"
	"fmt"
	"io"
	"net"
	"os"
	"time"
)

func fail(what string, err error) {
	fmt.Fprintf(os.Stderr, "%s: %v\n", what, err)
	os.Exit(1)
}

// tee keeps the first bytes read from a connection.
type tee struct {
	net.Conn
	kept bytes.Buffer
}

func (t *tee) Read(p []byte) (int, error) {
	n, err := t.Conn.Read(p)
	if n > 0 && t.kept.Len() < 1<<16 {
		t.kept.Write(p[:n])
	}
	return n, err
}

// serverHello is what one plaintext ServerHello or HelloRetryRequest says.
type serverHello struct {
	retry bool
	group uint16
	share int
}

// hellos reads the ServerHello messages from the plaintext handshake records
// at the head of `wire`, stopping at the first protected one.
func hellos(wire []byte) []serverHello {
	retryRandom := sha256.Sum256([]byte("HelloRetryRequest"))
	var out []serverHello
	for len(wire) >= 5 {
		kind := wire[0]
		size := int(binary.BigEndian.Uint16(wire[3:5]))
		if len(wire) < 5+size || kind == 23 {
			break
		}
		body := wire[5 : 5+size]
		wire = wire[5+size:]
		if kind != 22 || len(body) < 4+2+32+1 || body[0] != 2 {
			continue
		}
		msg := body[4:]
		hello := serverHello{retry: bytes.Equal(msg[2:34], retryRandom[:])}
		at := 34
		at += 1 + int(msg[at])
		at += 2 + 1
		if at+2 > len(msg) {
			continue
		}
		end := at + 2 + int(binary.BigEndian.Uint16(msg[at:]))
		at += 2
		for at+4 <= end && end <= len(msg) {
			ext := binary.BigEndian.Uint16(msg[at:])
			n := int(binary.BigEndian.Uint16(msg[at+2:]))
			data := msg[at+4 : min(at+4+n, len(msg))]
			if ext == 51 && len(data) >= 2 {
				hello.group = binary.BigEndian.Uint16(data)
				if len(data) >= 4 {
					hello.share = int(binary.BigEndian.Uint16(data[2:]))
				}
			}
			at += 4 + n
		}
		out = append(out, hello)
	}
	return out
}

func main() {
	if len(os.Args) != 3 || (os.Args[2] != "hybrid" && os.Args[2] != "both") {
		fmt.Fprintln(os.Stderr, "usage: go-tls-mlkem-client <port> hybrid|both")
		os.Exit(2)
	}
	groups := []tls.CurveID{tls.X25519MLKEM768}
	if os.Args[2] == "both" {
		groups = []tls.CurveID{tls.X25519MLKEM768, tls.X25519}
	}
	raw, err := net.DialTimeout("tcp", net.JoinHostPort("127.0.0.1", os.Args[1]), 10*time.Second)
	if err != nil {
		fail("dial", err)
	}
	_ = raw.SetDeadline(time.Now().Add(20 * time.Second))
	wire := &tee{Conn: raw}
	conn := tls.Client(wire, &tls.Config{
		MinVersion:         tls.VersionTLS13,
		CurvePreferences:   groups,
		ServerName:         "localhost",
		InsecureSkipVerify: true,
	})
	if err := conn.Handshake(); err != nil {
		fail("handshake", err)
	}
	seen := hellos(wire.kept.Bytes())
	if len(seen) == 0 {
		fail("server hello", io.ErrUnexpectedEOF)
	}
	last := seen[len(seen)-1]
	line := "hello over X25519MLKEM768\n"
	if _, err := conn.Write([]byte(line)); err != nil {
		fail("write", err)
	}
	back, err := bufio.NewReader(conn).ReadString('\n')
	if err != nil {
		fail("read", err)
	}
	echo := "ok"
	if back != line {
		echo = "wrong"
	}
	conn.Close()
	fmt.Printf("open group %d retried %t share %d echo %s\n", last.group, len(seen) > 1 && seen[0].retry, last.share, echo)
	if echo != "ok" {
		os.Exit(1)
	}
}
