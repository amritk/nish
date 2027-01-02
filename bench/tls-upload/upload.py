#!/usr/bin/env python3
"""The upload client for bench/tls-upload/run.py: one keep-alive TLS connection
that sends `requests` bodies of `bytes` bytes to POST /echo one after another,
checks that each comes back whole, and prints one JSON line.

  upload.py <port> <bytes> <requests>

The server's certificate is not checked: it is a test one, on loopback.
"""
import json
import socket
import ssl
import sys
import time


def main():
    port, size, requests = map(int, sys.argv[1:4])
    context = ssl._create_unverified_context()
    sock = socket.create_connection(("127.0.0.1", port))
    sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
    sock = context.wrap_socket(sock)
    body = b"x" * size
    head = b"POST /echo HTTP/1.1\r\nHost: a\r\nContent-Type: application/octet-stream\r\nContent-Length: %d\r\n\r\n" % size
    times = []
    for _ in range(requests):
        start = time.time()
        sock.sendall(head + body)
        got = b""
        while b"\r\n\r\n" not in got:
            got += sock.recv(65536)
        rest = got.split(b"\r\n\r\n", 1)[1]
        while len(rest) < size:
            more = sock.recv(65536)
            if not more:
                sys.exit("the server closed before the whole body came back")
            rest += more
        if rest != body:
            sys.exit("the body that came back is not the one sent")
        times.append(time.time() - start)
    times.sort()
    print(json.dumps({"requests": requests, "p50ms": round(times[len(times) // 2] * 1e3, 3)}))


main()
