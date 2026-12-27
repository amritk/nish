---
title: "nish/compress/deflate — raw DEFLATE"
abbrev: nish/compress/deflate
docname: draft-rfc1951-deflate-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-26
author:
  - name: Nish Authors
    org: nish
normative:
  RFC1951:
--- abstract

Status: proposed. Module: std/compress/deflate.ts (nish/compress/deflate).
The one-shot raw DEFLATE compressor and decompressor over a window of a byte
array, as RFC 1951 defines the format. vector reads only RFC 1951's top-level
headings, so the citations below name Section 3, whose text holds Sections
3.2.1 to 3.3.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

RFC 1951 prints no sample stream. Every expected value below but three nulls
comes from Python's zlib, which `spec check --run-sources` runs with raw
DEFLATE (`wbits` of -15). Where the stream is malformed the command prints
`null` only when zlib refuses it for the reason the row names, so each row's
stream is known to be wrong in one way.

DEFLATE leaves the choice of blocks and matches to the compressor, so only
stored output is compared byte for byte. Every other level is held by
decompressing what was compressed. Where a property names the codes or blocks
its text leads to, that is what this compressor picks today; the round trip
must hold whatever it picks.

# Interface

~~~ ts-interface
// module: nish/compress/deflate
export const deflateCompress = (src: u8[], off: i32, len: i32, out: u8[] /* out 2 * src.length + 64 */, level: i32): u8[] | null
export const deflateDecompress = (src: u8[], off: i32, len: i32, out: u8[] /* out 70000 + 4 * src.length */, limit: i32): u8[] | null
~~~

Each function answers the index one past the last byte it wrote, or a
negative code. The contract reads every negative code as `null`; the title of
a row names the code nish answers. tests/link/std\_compress and
tests/link/compress\_compress\_window hold which code is answered, by the
constants' names, and tests/link/std\_compress\_sweep prints a sum over the
numbers.

# Compressing {#compress}

> LEN is the number of data bytes in the block. NLEN is the one's complement of LEN.
> {{Section 3 of RFC1951}}
{: #R-LEN gi="blockquote"}

deflateCompress MUST write a raw DEFLATE stream that holds the window's
bytes, at every level from 0 to 9.
{: #R-DEFLATE}

For a window of one byte or more, deflateCompress at level 0 MUST write
stored blocks only.
{: #R-DEFLATE-STORED}

At a level from 1 to 9 deflateCompress MUST write a run of 64 or more equal
bytes in fewer bytes than the run has.
{: #R-DEFLATE-RUN}

RFC 1951 asks for no compression at all; that requirement is nish's own.

~~~ ts-property
// P-STORED-SIZE covers R-DEFLATE-STORED, R-LEN — stored data takes five bytes of framing for each block of up to 65535 bytes, and comes back
// samples: 31
forall (n: i32 /* 65520..65550 */) =>
  {
    const e = deflateCompress(zeros(n), 0, n, 0)
    const size = unwrap(e).length
    return e !== null && ((n <= 65535 && size === n + 5) || (n > 65535 && size === n + 10)) && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, n)) === zeros(n)
  }
~~~

~~~ ts-property
// P-STORED-LARGE covers R-DEFLATE-STORED — the same framing at the third block
// samples: 8
forall (n: i32 /* 131071..131078 */) => unwrap(deflateCompress(zeros(n), 0, n, 0)).length === n + 15
~~~

~~~ ts-property
// P-RUN covers R-DEFLATE, R-DEFLATE-RUN — a run shrinks at every level above 0, and comes back
forall (c: i32 /* 0..255 */, n: i32 /* 64..20000 */, level: i32 /* 1..9 */) =>
  {
    const d = fill(c, n)
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(e).length < n && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, n)) === d
  }
~~~

# Levels {#level}

deflateCompress MUST return null for a level outside 0 to 9.
{: #R-DEFLATE-LEVEL}

~~~ ts-property
// P-LEVEL covers R-DEFLATE-LEVEL — every level outside 0 to 9 is refused
forall (d: u8[] /* 0..64 */, level: i32 /* -2147483648..2147483647 */) => deflateCompress(d, 0, d.length, level) === null where level < 0 || level > 9
~~~

# Decompressing {#decompress}

> Each block of compressed data begins with 3 header bits containing the following data: first bit BFINAL next 2 bits BTYPE
> {{Section 3 of RFC1951}}
{: #R-FINAL gi="blockquote"}

> Note also that the referenced string may overlap the current position; for example, if the last 2 bytes decoded have values X and Y, a string reference with <length = 5, distance = 2> adds X,Y,X,Y,X to the output stream.
> {{Section 3 of RFC1951}}
{: #R-OVERLAP gi="blockquote"}

> A compliant decompressor must accept the full range of possible values defined in the previous section, and must accept blocks of arbitrary size.
> {{Section 3 of RFC1951}}
{: #R-FULL-RANGE gi="blockquote"}

> If only one distance code is used, it is encoded using one bit, not zero bits; in this case there is a single code length of one, with one unused code.
> {{Section 3 of RFC1951}}
{: #R-ONE-DISTANCE gi="blockquote"}

> One distance code of zero bits means that there are no distance codes used at all (the data is all literals).
> {{Section 3 of RFC1951}}
{: #R-NO-DISTANCE gi="blockquote"}

> The code length repeat codes can cross from HLIT + 257 to the HDIST + 1 code lengths.
> {{Section 3 of RFC1951}}
{: #R-REPEAT-CROSSES gi="blockquote"}

deflateDecompress MUST write the bytes a raw DEFLATE stream holds and return
the index one past the last of them.
{: #R-INFLATE}

Bytes past that index and inside `limit` are not specified, and no byte past
`limit` is written. A row whose stream may leave such bytes gives `limit` as
the length of its data.

~~~ ts-property
// P-EMPTY covers R-DEFLATE, R-INFLATE — an empty window comes back empty at every level, whatever block type carries it
// samples: 10
forall (level: i32 /* 0..9 */) =>
  {
    const e = unwrap(deflateCompress(zeros(0), 0, 0, level))
    return unwrap(deflateDecompress(e, 0, e.length, 0)) === zeros(0)
  }
~~~

~~~ ts-property
// P-ROUND-TRIP covers R-DEFLATE, R-INFLATE, R-FULL-RANGE — what deflateCompress writes at any level, deflateDecompress reads back within a limit of exactly its length
// samples: 200
forall (d: u8[] /* 0..2048 */, level: i32 /* 0..9 */) =>
  {
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-MATCHES covers R-DEFLATE, R-INFLATE, R-OVERLAP, R-FULL-RANGE — the same for data that repeats at a distance of up to 34048 bytes
// samples: 200
forall (d: u8[] /* 1..2048 */, n: i32 /* 0..32000 */, level: i32 /* 0..9 */) =>
  {
    const m = d.concat(fill(d.length % 256, n)).concat(d).concat(d.slice(0, d.length % 97))
    const e = deflateCompress(m, 0, m.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, m.length)) === m
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-TEXT covers R-DEFLATE, R-INFLATE, R-FULL-RANGE — the same for bytes of a small alphabet, which repeat often
// samples: 200
forall (t: string /* 0..4096 "aaaabbcd e" */, level: i32 /* 0..9 */) =>
  {
    const e = deflateCompress(utf8(t), 0, t.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, t.length)) === utf8(t)
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-RUNS covers R-DEFLATE, R-INFLATE, R-OVERLAP — the same for two runs of one byte with another byte between them, where a match stops short or restarts
// samples: 200
forall (a: i32 /* 0..2 */, b: i32 /* 3..4 */, n: i32 /* 1..40 */, m: i32 /* 1..600 */, level: i32 /* 1..9 */) =>
  {
    const d = fill(a, n).concat(fill(b, 1)).concat(fill(a, m))
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-EDIT covers R-DEFLATE, R-INFLATE — the same for a text, then the text again with a byte put in and its halves swapped, and zeros enough after it that a longest match fits
// samples: 200
forall (s: string /* 10..14 "abcdefgh" */, u: string /* 4..60 "abcdefgh" */, c: i32 /* 0..255 */, level: i32 /* 1..9 */) =>
  {
    const x = utf8(s)
    const y = utf8(u)
    const z = fill(c, 1)
    const d = x.concat(y).concat(x).concat(z).concat(y).concat(x).concat(z).concat(x).concat(y).concat(zeros(300))
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-ZEROS covers R-DEFLATE, R-INFLATE — the same for runs of zeros that end in bytes with no bit in common, then bytes they share, and the same zeros after them
// samples: 200
forall (a: i32 /* 1..15 */, b: i32 /* 1..15 */, c: i32 /* 1..255 */, n: i32 /* 3..12 */, level: i32 /* 1..9 */) =>
  {
    const x = zeros(n).concat(fill(a, 1)).concat(fill(c, 2))
    const y = zeros(n).concat(fill(b * 16, 1)).concat(fill(c, 2))
    const d = x.concat(y).concat(y).concat(x).concat(y).concat(zeros(300))
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-BLOCKS covers R-DEFLATE, R-INFLATE, R-FULL-RANGE — the same for data that takes more than one block
// samples: 6
forall (s: string /* 4000..4096 "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" */, t: string /* 4000..4096 "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" */, u: string /* 4000..4096 "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" */, v: string /* 4000..4096 "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" */, w: string /* 4000..4096 "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" */, level: i32 /* 1..9 */) =>
  {
    const d = utf8(s).concat(utf8(t)).concat(utf8(u)).concat(utf8(v)).concat(utf8(w))
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-TWO-BLOCKS covers R-DEFLATE, R-INFLATE, R-FULL-RANGE — the same for data that takes a Huffman block and then a stored one, from eight starts
// samples: 2
forall (s: string /* 4096..4096 "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" */, t: string /* 4096..4096 "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" */, r: u8[] /* 4096..4096 */, level: i32 /* 4..9 */) =>
  {
    const p = utf8(s).concat(utf8(t)).concat(zeros(24600))
    const d = p.concat(p).concat(r)
    const e0 = deflateCompress(d, 0, d.length, level)
    const e1 = deflateCompress(d, 1, d.length - 1, level)
    const e2 = deflateCompress(d, 2, d.length - 2, level)
    const e3 = deflateCompress(d, 3, d.length - 3, level)
    const e4 = deflateCompress(d, 4, d.length - 4, level)
    const e5 = deflateCompress(d, 5, d.length - 5, level)
    const e6 = deflateCompress(d, 13, d.length - 13, level)
    const e7 = deflateCompress(d, 14, d.length - 14, level)
    return e0 !== null && unwrap(deflateDecompress(unwrap(e0), 0, unwrap(e0).length, d.length)) === d &&
      e1 !== null && unwrap(deflateDecompress(unwrap(e1), 0, unwrap(e1).length, d.length)) === d.slice(1, d.length) &&
      e2 !== null && unwrap(deflateDecompress(unwrap(e2), 0, unwrap(e2).length, d.length)) === d.slice(2, d.length) &&
      e3 !== null && unwrap(deflateDecompress(unwrap(e3), 0, unwrap(e3).length, d.length)) === d.slice(3, d.length) &&
      e4 !== null && unwrap(deflateDecompress(unwrap(e4), 0, unwrap(e4).length, d.length)) === d.slice(4, d.length) &&
      e5 !== null && unwrap(deflateDecompress(unwrap(e5), 0, unwrap(e5).length, d.length)) === d.slice(5, d.length) &&
      e6 !== null && unwrap(deflateDecompress(unwrap(e6), 0, unwrap(e6).length, d.length)) === d.slice(13, d.length) &&
      e7 !== null && unwrap(deflateDecompress(unwrap(e7), 0, unwrap(e7).length, d.length)) === d.slice(14, d.length)
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-FAR covers R-DEFLATE, R-INFLATE, R-FULL-RANGE — the same for a text that comes back 25000 bytes later, whose matches use the first and the last distance code only
// samples: 10
forall (s: string /* 400..400 "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" */, level: i32 /* 1..9 */) =>
  {
    const d = utf8(s).concat(zeros(24600)).concat(utf8(s))
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-LONG-CODE covers R-DEFLATE, R-INFLATE — the same for a text with characters rare enough to take a code of 15 bits
// samples: 2
forall (s: string /* 4096..4096 "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" */, t: string /* 4096..4096 "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" */, u: string /* 4096..4096 "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" */, level: i32 /* 4..9 */) =>
  {
    const d = utf8(s).concat(utf8("d;m<I,6<a;0.0<H,v:R(H;4<p<i<x;F.a;i;I.h<p;g.D<n<Z;d,N<n;O.y:v.N<P.2;z;5;7&T;H<G;X.6;R<k)G:g;1<0:j;O;9<l;y;t<v)B<j<B.i<z.u<t;Z<g<J;g;E<r<s;H.W,F.r<o;A;S&i.S;J;Q;b.M<J<W;m(n,m<z<L<c<P<O<b<V;q,S<U:E<I<d:V<X<3<0;o,1<j;M:u<c;S:m<g:i<S<I*6<l:W;9%f(R<5;3:D;O:s.9:n.k;0;u<S;0:r<2;5.H<K<e;A<5<A.Q:U,c;D<Q;3,h<O:S*U:r*8<6;b;n<A<v<q,I<U,z:L<H;V:7<5:m:B*X;i<k<Y<3,C,3*D<w<y:N<q<N;L<E.C:W<E<K;v<t<k;x<M;O*3.E.o:X;N<Q<K)4<i.R<7:t<3:n<1,0;t;a;Y,3;b<m;d<u;I<0<C:e<A,E<1;T<s<L.K;j<M<X;y<U!e.O.L;C<r;P;f;F;E.Z;Y<6(p;j;K:2<9;2<o:T<7;3<N<S*z(A;p<n.J:d;q;Q*p<8<N:U<B<h:z;z<9<s:p<o<d,H<4<f<M.8<R<d;y:T.B;o<G<x<8;F<e<T<D&V<u<p.I<W<g;P:J<I:f<d<8.w:W.v;R)7<M:x<Y:w;x(Y:8<8,O;r;Z:E.5<b;c<v.1;a.w;Q<l<k:N;c,b<W.9<0,w:R<3;K<z:e;6,x)h;7;M<6<e:o<m<a,S:z<f*G;2;r*L;o;d;H:H;6.z;B<6,Y<D<V.x;9;l<H<C<8:B;8:0.3;P,C:k:F<i:2;w;j)b:q;O<1<7<E;q<2<h<G:5<V<y<Z<F<T,U:Z<A;u,K<P;T:Y:q<Q,u<Q:a;z.L*c<a<U<n<Q.c%1<v;B;7.F<P:w<H:9)h:Q;8<y;X;W;V<o.O:I<b<2:9<B<H<6<Z:5;y.Y<h;f<f<r&N:h:0;e;j*K,p<g<4:M<g)5;M;U<6<F<W:M;8;8.a<7<Y;6<K:R;J<u:v<E<B;p;R(V.p*U.I;X<X(4*h*m.e<B<t<7.D:3;6;k<T.K<P<b<q;5<1:Q,F:n,5<r:T:d<X<L:j<5.Z:B<Z.C*9:C<Y.O)t;s;k;P<t.E;a<N<k<C<Q<d<D<s.4;p.b:Y<X:m;4;J*7<C<q<D)k<R;U;J.C;X%F*9.2:O*l;n#K<q:t:i.m;l;A)7*4)5,G.p,Z<q<9:g<U;0,M*a<s,e:I:t;W<a<t<c:Q<f;z*T<l,L.f:O&z;U,C;g<O<A:k;V;7<G<t<U<i<O;L;r<0<1<x:A<w:H<y<1<n<I;e<i<3<u<y<r<C;G<a:c<J<w;o:a<4;S;S<H<A<z;s<V:k<8<i;0<0<N.T:u;f:v)z:2:8:D<p:6<z<D;N;h<T;7)Y<L;w<j<c<F;1<R;N<B<B:l<N*E<J:O<T:J;m<f:A;M,W.V,")).concat(utf8(t)).concat(utf8(u))
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-MANY-LONG covers R-DEFLATE, R-INFLATE — the same for a text with so many rare characters that a dozen or more take a code of 15 bits
// samples: 10
forall (p: string /* 2734..2734 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrst" */, q: string /* 2699..2699 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrs" */, r: string /* 2664..2664 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqr" */, s: string /* 2663..2663 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqr" */, t: string /* 1882..1882 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTmnopqr" */, u: string /* 1811..1811 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTmnop" */, v: string /* 1740..1740 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTnp" */, w: string /* 107..107 "n" */, level: i32 /* 4..9 */) =>
  {
    const d = utf8(p).concat(utf8(q)).concat(utf8(r)).concat(utf8(s)).concat(utf8(t)).concat(utf8(u)).concat(utf8(v)).concat(utf8(w)).concat(xor(utf8("#%&')*+-./1235679:;=>?ABCEFGIJKMNOQRSUVWYZ[]^_abcefgi"), fill(128, 53)))
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-MANY-LONG-AGAIN covers R-DEFLATE, R-INFLATE — the same for eight of those texts, each too far from the last to match it: the codes of one block are not counted in the next
// samples: 2
forall (p: string /* 2734..2734 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrst" */, q: string /* 2699..2699 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrs" */, r: string /* 2664..2664 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqr" */, s: string /* 2663..2663 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqr" */, t: string /* 1882..1882 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTmnopqr" */, u: string /* 1811..1811 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTmnop" */, v: string /* 1740..1740 "#%&()+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTnp" */, w: string /* 107..107 "n" */, level: i32 /* 4..9 */) =>
  {
    const m = utf8(p).concat(utf8(q)).concat(utf8(r)).concat(utf8(s)).concat(utf8(t)).concat(utf8(u)).concat(utf8(v)).concat(utf8(w)).concat(xor(utf8("#%&')*+-./1235679:;=>?ABCEFGIJKMNOQRSUVWYZ[]^_abcefgi"), fill(128, 53)))
    const h = m.concat(zeros(33000))
    const f = h.concat(h).concat(h).concat(h)
    const d = f.concat(f)
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-MANY-BLOCKS covers R-DEFLATE, R-INFLATE — the same for a text of sixteen letters long enough for several blocks, which must not add up one another's symbols
// samples: 2
forall (a: string /* 4096..4096 "abcdefghijklmnop" */, b: string /* 4096..4096 "abcdefghijklmnop" */, c: string /* 4096..4096 "abcdefghijklmnop" */, f: string /* 4096..4096 "abcdefghijklmnop" */, g: string /* 4096..4096 "abcdefghijklmnop" */, h: string /* 4096..4096 "abcdefghijklmnop" */, i: string /* 4096..4096 "abcdefghijklmnop" */, j: string /* 4096..4096 "abcdefghijklmnop" */, k: string /* 4096..4096 "abcdefghijklmnop" */, level: i32 /* 1..3 */) =>
  {
    const p = utf8(a).concat(utf8(b)).concat(utf8(c)).concat(utf8(f)).concat(utf8(g)).concat(utf8(h)).concat(utf8(i)).concat(utf8(j)).concat(utf8(k))
    const d = p.concat(p).concat(p).concat(p).concat(p)
    const e = deflateCompress(d, 0, d.length, level)
    const l = deflateCompress(d, 0, d.length, level + 3)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d &&
      l !== null && unwrap(deflateDecompress(unwrap(l), 0, unwrap(l).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-HIGH-BIT covers R-DEFLATE, R-INFLATE — the same for a text that comes back with only the high bit of its last byte changed
// samples: 200
forall (s: string /* 3..24 "abcdefgh" */, c: i32 /* 0..127 */, level: i32 /* 1..9 */) =>
  {
    const x = utf8(s)
    const lo = x.concat(fill(c, 1))
    const hi = x.concat(fill(c + 128, 1))
    const d = lo.concat(hi).concat(hi).concat(lo)
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-ALL-SYMBOLS covers R-DEFLATE, R-INFLATE — the same for random bytes, then a piece of them for each of the 29 length symbols
// samples: 12
forall (r: u8[] /* 4096..4096 */, level: i32 /* 4..9 */) =>
  {
    const m0 = r.concat(r.slice(2382, 2392)).concat(r.slice(2372, 2381)).concat(r.slice(2363, 2371)).concat(r.slice(2355, 2362)).concat(r.slice(2348, 2354)).concat(r.slice(2342, 2347)).concat(r.slice(2337, 2341)).concat(r.slice(2333, 2336))
    const m1 = m0.concat(r.slice(2525, 2556)).concat(r.slice(2497, 2524)).concat(r.slice(2473, 2496)).concat(r.slice(2453, 2472)).concat(r.slice(2435, 2452)).concat(r.slice(2419, 2434)).concat(r.slice(2405, 2418)).concat(r.slice(2393, 2404))
    const m2 = m1.concat(r.slice(3001, 3116)).concat(r.slice(2901, 3000)).concat(r.slice(2817, 2900)).concat(r.slice(2749, 2816)).concat(r.slice(2689, 2748)).concat(r.slice(2637, 2688)).concat(r.slice(2593, 2636)).concat(r.slice(2557, 2592))
    const m3 = m2.concat(r.slice(3837, 4095)).concat(r.slice(3609, 3836)).concat(r.slice(3413, 3608)).concat(r.slice(3249, 3412)).concat(r.slice(3117, 3248))
    const e = deflateCompress(m3, 0, m3.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, m3.length)) === m3
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-DISTANCES covers R-DEFLATE, R-INFLATE — the same for random bytes that come back at the least and the greatest distance of each distance symbol from 4 bytes to 3,073, all but 6
// samples: 12
forall (r: u8[] /* 4096..4096 */, level: i32 /* 1..9 */) =>
  {
    const m0 = r.slice(97, 101).concat(r.slice(97, 101)).concat(r.slice(194, 199)).concat(r.slice(194, 199)).concat(r.slice(291, 298)).concat(r.slice(291, 298)).concat(r.slice(388, 396)).concat(r.slice(388, 396)).concat(r.slice(485, 494)).concat(r.slice(485, 494))
    const m1 = m0.concat(r.slice(582, 594)).concat(r.slice(582, 594)).concat(r.slice(679, 692)).concat(r.slice(679, 692)).concat(r.slice(776, 792)).concat(r.slice(776, 792)).concat(r.slice(873, 890)).concat(r.slice(873, 890)).concat(r.slice(70, 94)).concat(r.slice(70, 90))
    const m2 = m1.concat(r.slice(167, 192)).concat(r.slice(167, 187)).concat(r.slice(264, 296)).concat(r.slice(264, 284)).concat(r.slice(361, 394)).concat(r.slice(361, 381)).concat(r.slice(458, 506)).concat(r.slice(458, 478)).concat(r.slice(555, 604)).concat(r.slice(555, 575))
    const m3 = m2.concat(r.slice(652, 716)).concat(r.slice(652, 672)).concat(r.slice(749, 814)).concat(r.slice(749, 769)).concat(r.slice(846, 942)).concat(r.slice(846, 866)).concat(r.slice(43, 140)).concat(r.slice(43, 63)).concat(r.slice(140, 268)).concat(r.slice(140, 160))
    const m4 = m3.concat(r.slice(237, 366)).concat(r.slice(237, 257)).concat(r.slice(334, 526)).concat(r.slice(334, 354)).concat(r.slice(431, 624)).concat(r.slice(431, 451)).concat(r.slice(528, 784)).concat(r.slice(528, 548)).concat(r.slice(625, 882)).concat(r.slice(625, 645))
    const m5 = m4.concat(r.slice(722, 1106)).concat(r.slice(722, 742)).concat(r.slice(819, 1204)).concat(r.slice(819, 839)).concat(r.slice(16, 528)).concat(r.slice(16, 36)).concat(r.slice(113, 626)).concat(r.slice(113, 133)).concat(r.slice(210, 978)).concat(r.slice(210, 230))
    const m6 = m5.concat(r.slice(307, 1076)).concat(r.slice(307, 327)).concat(r.slice(404, 1428)).concat(r.slice(404, 424)).concat(r.slice(501, 1526)).concat(r.slice(501, 521)).concat(r.slice(598, 2134)).concat(r.slice(598, 618)).concat(r.slice(695, 2232)).concat(r.slice(695, 715))
    const m7 = m6.concat(r.slice(792, 2840)).concat(r.slice(792, 812)).concat(r.slice(889, 2938)).concat(r.slice(889, 909)).concat(r.slice(86, 3158)).concat(r.slice(86, 106)).concat(r.slice(183, 3256)).concat(r.slice(183, 203))
    const x = m7.concat(zeros(300))
    const e = deflateCompress(x, 0, x.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, x.length)) === x
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-GAP covers R-DEFLATE, R-INFLATE — the same for text with 135 to 140 unused byte values in a row, around the 138 that one repeat code can carry
// samples: 60
forall (s: string /* 600..600 "789:;<=>?@ABCDEF" */, c: i32 /* 206..211 */, level: i32 /* 1..9 */) =>
  {
    const x = utf8(s).concat(fill(c, 1))
    const e = deflateCompress(x, 0, x.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, x.length)) === x
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-DISTANCE-257 covers R-DEFLATE, R-INFLATE — the same for text whose start comes back once, at a distance of 256, 257 or 258 bytes
// samples: 128
forall (s: string /* 258..258 "abcdefghijklmnop" */, n: i32 /* 256..258 */, level: i32 /* 1..9 */) =>
  {
    const r = utf8(s)
    const x = r.slice(0, n).concat(r.slice(0, 20)).concat(zeros(300))
    const e = deflateCompress(x, 0, x.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, x.length)) === x
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-WINDOW-EDGE covers R-DEFLATE, R-INFLATE — the same for a text that comes back exactly 32,768 bytes later, the longest distance, followed by other bytes
// samples: 24
forall (s: string /* 4..24 "abcdefgh" */, level: i32 /* 1..9 */) =>
  {
    const x = utf8(s)
    const d = x.concat(zeros(32768 - x.length)).concat(x).concat(fill(1, 300))
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-COMPLEMENT covers R-DEFLATE, R-INFLATE — the same for a text that comes back followed by eight bytes with every bit changed
// samples: 256
forall (s: string /* 4..12 "abcdefgh" */, c: i32 /* 0..255 */, level: i32 /* 1..9 */) =>
  {
    const x = utf8(s)
    const d = x.concat(fill(c, 8)).concat(x).concat(fill(255 - c, 8)).concat(zeros(300))
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-NEAR covers R-DEFLATE, R-INFLATE — the same for groups of four bytes that differ in the high bit of one byte and the low bit of the next
// samples: 200
forall (a: i32 /* 2..127 */, b: i32 /* 2..127 */, level: i32 /* 1..9 */) =>
  {
    const x = fill(a, 1)
    const y = fill(b, 1)
    const h = fill(128, 1).concat(zeros(1))
    const l = zeros(1).concat(fill(1, 1))
    const g = x.concat(h).concat(y).concat(x).concat(l).concat(y)
    const k = x.concat(y).concat(h).concat(x).concat(y).concat(l)
    const m = x.concat(y).concat(x).concat(fill(128, 1)).concat(x).concat(y).concat(x).concat(zeros(1))
    const n = h.concat(x).concat(y).concat(l).concat(x).concat(y)
    const d = g.concat(k).concat(m).concat(n)
    const e = deflateCompress(d, 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~

~~~ ts-property
// P-WINDOW-END covers R-DEFLATE, R-INFLATE — the same for data whose last match would go on into the bytes after the window
// samples: 200
forall (t: string /* 0..40 "abZ" */, n: i32 /* 1..12 */, level: i32 /* 0..9 */) =>
  {
    const s = fill(120, n).concat(utf8(t))
    const d = s.concat(utf8("ZZZ")).concat(s)
    const e = deflateCompress(d.concat(utf8("ZZZ")), 0, d.length, level)
    return e !== null && unwrap(deflateDecompress(unwrap(e), 0, unwrap(e).length, d.length)) === d
  }
~~~
~~~ ts-property
// P-WINDOW covers R-DEFLATE, R-INFLATE — the same for data and a stream that lie between other bytes
// samples: 100
forall (d: u8[] /* 0..256 */, a: u8[] /* 0..8 */, b: u8[] /* 0..8 */, level: i32 /* 0..9 */) =>
  {
    const s = a.concat(d).concat(b)
    const e = unwrap(deflateCompress(s, a.length, d.length, level))
    const t = b.concat(e).concat(a)
    return unwrap(deflateDecompress(t, b.length, e.length, d.length)) === d
  }
~~~

deflateCompress and deflateDecompress MUST return null for a window that does not lie
inside `src`.
{: #R-DEFLATE-WINDOW}

~~~ ts-property
// P-WINDOW-OUTSIDE covers R-DEFLATE-WINDOW — a window that starts before the array, ends after it, or has a negative length is refused
// samples: 40
forall (d: u8[] /* 1..256 */, n: i32 /* 1..2147483647 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(deflateCompress(d, 0, d.length, level))
    const c = deflateCompress(d, 0 - n, d.length, level) === null &&
      deflateCompress(d, -1, d.length, level) === null &&
      deflateCompress(d, 0, d.length + 1, level) === null &&
      deflateCompress(d, 1, d.length, level) === null &&
      deflateCompress(d, 0, 0 - n, level) === null &&
      deflateCompress(d, 0, -1, level) === null &&
      deflateCompress(d, d.length + 1, 0, level) === null &&
      deflateCompress(d, 1, 2147483647, level) === null &&
      deflateCompress(d, 2147483647, 2147483647, level) === null
    return c && deflateDecompress(e, 0 - n, e.length, 70000) === null &&
      deflateDecompress(e, -1, e.length, 70000) === null &&
      deflateDecompress(e, 0, e.length + 1, 70000) === null &&
      deflateDecompress(e, 1, e.length, 70000) === null &&
      deflateDecompress(e, 0, 0 - n, 70000) === null &&
      deflateDecompress(e, 0, -1, 70000) === null &&
      deflateDecompress(e, e.length + 1, 0, 70000) === null &&
      deflateDecompress(e, 1, 2147483647, 70000) === null &&
      deflateDecompress(e, 2147483647, 2147483647, 70000) === null
  }
~~~

# Malformed Streams {#malformed}

> 11 - reserved (error)
> {{Section 3 of RFC1951}}
{: #R-RESERVED gi="blockquote"}

> However a distance cannot refer past the beginning of the output stream.
> {{Section 3 of RFC1951}}
{: #R-DISTANCE gi="blockquote"}

> Literal/length values 286-287 will never actually occur in the compressed data, but participate in the code construction.
> {{Section 3 of RFC1951}}
{: #R-SYMBOL-286 gi="blockquote"}

> Note that distance codes 30- 31 will never actually occur in the compressed data.
> {{Section 3 of RFC1951}}
{: #R-DISTANCE-30 gi="blockquote"}

RFC 1951 does not say what a decompressor does with a set of code lengths
that no Huffman code has. nish refuses it, as zlib does.

deflateDecompress MUST return null for a dynamic block with an over-subscribed
set of code lengths, with an incomplete one, or with no code for the end of
block. An incomplete literal/length or distance set is no error when it is one
code of one bit, and a distance set may have no codes at all; the set for the
code length code has no such exception.
{: #R-CODE-SET}

deflateDecompress MUST return null for a code length repeat with no length
before it, or one that runs past the last code length.
{: #R-REPEAT}

deflateDecompress MUST return null for a dynamic block of more than 286
literal/length codes or more than 30 distance codes.
{: #R-CODE-COUNT}

# Truncated Streams {#truncated}

deflateDecompress MUST return null for a stream that ends before its final
block does.
{: #R-INFLATE-TRUNCATED}

~~~ ts-property
// P-CUT covers R-INFLATE-TRUNCATED — every proper prefix of a stream is refused, whether the array ends there or holds the rest past the window
// samples: 200
forall (d: u8[] /* 0..256 */, n: i32 /* 0..4095 */, level: i32 /* 0..9 */) =>
  {
    const x = d.concat(d)
    const e = unwrap(deflateCompress(x, 0, x.length, level))
    const k = n % e.length
    return deflateDecompress(e.slice(0, k), 0, k, 70000) === null && deflateDecompress(e, 0, k, 70000) === null
  }
~~~

# Trailing Bytes {#trailing}

Python's zlib hands the bytes after a stream back to its caller as
`unused_data`. nish refuses them, and the command prints `null` when there
are any.

deflateDecompress MUST return null for a stream with bytes after its final
block.
{: #R-INFLATE-TRAILING}

~~~ ts-property
// P-TRAILING covers R-INFLATE-TRAILING — any bytes after the final block are refused
forall (d: u8[] /* 0..256 */, t: u8[] /* 1..16 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(deflateCompress(d, 0, d.length, level)).concat(t)
    return deflateDecompress(e, 0, e.length, 70000) === null
  }
~~~

# The Output Limit {#limit}

deflateDecompress MUST return null for a stream that holds more bytes than
its limit. Every stream holds more than a negative limit.
{: #R-INFLATE-LIMIT}

~~~ ts-property
// P-LIMIT covers R-INFLATE-LIMIT — a limit any amount short of the data is refused
// samples: 200
forall (d: u8[] /* 1..1024 */, n: i32 /* 0..4095 */, level: i32 /* 0..9 */) =>
  {
    const m = d.concat(d)
    const e = unwrap(deflateCompress(m, 0, m.length, level))
    return deflateDecompress(e, 0, e.length, n % m.length) === null
  }
~~~

# Security Considerations

A stream can claim far more output than its length: `limit` and the end of
`out` bound what deflateDecompress writes.

# Out of Scope

This contract tests deflateCompress and deflateDecompress; every other export
of nish/compress/deflate is declared out of scope below. Two answers are
out of its reach. The `/* out */` form always gives an output with room to
spare, so DEFLATE\_NO\_ROOM and the end of `out` as a limit are left to
tests/link/std\_compress and tests/link/compress\_decompress\_window.

Out of scope: DEFLATE\_STORE, a constant a vector or property cannot call; it is the level 0 of the STORE rows

Out of scope: DEFLATE\_FAST, a constant a vector or property cannot call; it is level 1, which P-RUN and P-ROUND-TRIP draw

Out of scope: DEFLATE\_DEFAULT, a constant a vector or property cannot call; it is level 6, which P-RUN and P-ROUND-TRIP draw

Out of scope: DEFLATE\_BEST, a constant a vector or property cannot call; it is level 9, which P-RUN and P-ROUND-TRIP draw

Out of scope: DEFLATE\_NO\_ROOM, a constant a vector or property cannot call; the output form never runs out of room

Out of scope: DEFLATE\_ERR\_TRUNCATED, a constant a vector or property cannot call; the CUT rows name it

Out of scope: DEFLATE\_ERR\_BLOCK\_TYPE, a constant a vector or property cannot call; the TYPE rows name it

Out of scope: DEFLATE\_ERR\_STORED\_LENGTH, a constant a vector or property cannot call; row NLEN names it

Out of scope: DEFLATE\_ERR\_HUFFMAN, a constant a vector or property cannot call; rows LITERAL-OVER to HDIST-32 name it, all but LENGTHS-NONE

Out of scope: DEFLATE\_ERR\_SYMBOL, a constant a vector or property cannot call; rows SYMBOL-286 to NO-DISTANCE-EARLY name it, all but the two whose Id ends in LAST, and so does LENGTHS-NONE

Out of scope: DEFLATE\_ERR\_DISTANCE, a constant a vector or property cannot call; the DISTANCE-FAR rows name it

Out of scope: DEFLATE\_ERR\_OUTPUT\_LIMIT, a constant a vector or property cannot call; the LIMIT rows name it

Out of scope: DEFLATE\_ERR\_TRAILING, a constant a vector or property cannot call; row TRAILING names it

Out of scope: DEFLATE\_ERR\_WINDOW, a constant a vector or property cannot call; row LIMIT-NEG names it, and P-WINDOW-OUTSIDE meets it

Out of scope: DEFLATE\_ERR\_LEVEL, a constant a vector or property cannot call; the LEVEL rows name it

Out of scope: INFLATE\_DONE, a constant a vector or property cannot call; an answer of Inflater.inflate

Out of scope: INFLATE\_NEED\_INPUT, a constant a vector or property cannot call; an answer of Inflater.inflate

Out of scope: INFLATE\_NEED\_OUTPUT, a constant a vector or property cannot call; an answer of Inflater.inflate

Out of scope: FIXED\_DEFLATE\_WORDS, a constant a vector or property cannot call; the size of the table fixedDeflateTables fills

Out of scope: deflateBound, a size in nish rather than in RFC 1951, held to every length by tests/link/std\_compress\_deflate\_bounds

Out of scope: compressBound, the same bound with room for the gzip header and trailer

Out of scope: fixedDeflateBound, the bound of FixedDeflater, a second compressor with fixed codes only

Out of scope: fixedDeflateTables, the table of FixedDeflater, filled in place

Out of scope: fixedDeflateRun, the inner loop of FixedDeflater, which gzipInto runs

Out of scope: DeflateHuffmanScratch, the working arrays of Deflater

Out of scope: Deflater, the reusable form of deflateCompress, which runs it

Out of scope: FixedDeflater, a class with fixed codes only, tested through GzipFixedCompressor by tests/link/std\_gzip\_small and on its own by tests/link/std\_compress\_node

Out of scope: InflateTable, the decoding table of Inflater

Out of scope: Inflater, the reusable form of deflateDecompress, which runs it, and the streaming one, tested by tests/link/std\_compress\_stream\_sweep

# Test Vectors

A row writes the empty value, "" (0 octets), as `[]`.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| STORE-ONE | `deflateCompress("a", 0, 1, 0)` | `[01 01 00 fe ff 61]` | R-DEFLATE, R-DEFLATE-STORED, R-LEN | `python3 -c 'import zlib; c = zlib.compressobj(0, zlib.DEFLATED, -15); print((c.compress(bytes.fromhex("61")) + c.flush()).hex())'` | one byte at level 0 |
| STORE-HELLO | `deflateCompress("hello", 0, 5, 0)` | `[01 05 00 fa ff 68 65 6c 6c 6f]` | R-DEFLATE, R-DEFLATE-STORED, R-LEN | `python3 -c 'import zlib; c = zlib.compressobj(0, zlib.DEFLATED, -15); print((c.compress(bytes.fromhex("68656c6c6f")) + c.flush()).hex())'` | five bytes at level 0 |
| STORE-ZEROES | `deflateCompress([00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00], 0, 20, 0)` | `[01 14 00 eb ff 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00]` | R-DEFLATE-STORED | `python3 -c 'import zlib; c = zlib.compressobj(0, zlib.DEFLATED, -15); print((c.compress(bytes.fromhex("0000000000000000000000000000000000000000")) + c.flush()).hex())'` | a run is stored too, not matched |
| LEVEL-NEG | `deflateCompress("hello", 0, 5, Level = -1)` | `null` | R-DEFLATE-LEVEL | {{level}} | level -1 is refused: DEFLATE_ERR_LEVEL |
| LEVEL-10 | `deflateCompress("hello", 0, 5, Level = 10)` | `null` | R-DEFLATE-LEVEL | {{level}} | level 10 is refused: DEFLATE_ERR_LEVEL |
| STORED | `deflateDecompress([01 05 00 fa ff 68 65 6c 6c 6f], 0, 10, 70000)` | `"hello"` | R-INFLATE, R-LEN | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("010500faff68656c6c6f"), -15).hex())'` | one stored block |
| STORED-EMPTY | `deflateDecompress([01 00 00 ff ff], 0, 5, 70000)` | `[]` | R-INFLATE, R-LEN | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("010000ffff"), -15).hex())'` | an empty stored block |
| STORED-TWO | `deflateDecompress([00 01 00 fe ff 61 01 01 00 fe ff 62], 0, 12, 70000)` | `"ab"` | R-INFLATE, R-FINAL | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("000100feff61010100feff62"), -15).hex())'` | two stored blocks, the first without BFINAL |
| STORED-AFTER-FIXED | `deflateDecompress([4a 04 04 01 00 fe ff 62], 0, 8, 70000)` | `"ab"` | R-INFLATE, R-FINAL | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4a04040100feff62"), -15).hex())'` | a fixed block, then a stored one: the bits up to the byte boundary are skipped |
| STORED-PADDING | `deflateDecompress([f9 01 00 fe ff 62], 0, 6, 70000)` | `"b"` | R-INFLATE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("f90100feff62"), -15).hex())'` | the padding bits before LEN may be 1s |
| FIXED-EMPTY | `deflateDecompress([03 00], 0, 2, 70000)` | `[]` | R-INFLATE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("0300"), -15).hex())'` | a fixed block that holds only the end of block |
| FIXED-HELLO | `deflateDecompress([cb 48 cd c9 c9 57 c8 40 27 01], 0, 10, 70000)` | `"hello hello hello hello"` | R-INFLATE, R-OVERLAP | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("cb48cdc9c957c8402701"), -15).hex())'` | literals and a match, fixed codes |
| FIXED-LITERALS | `deflateDecompress([63 e8 9f f0 1f 00], 0, 6, 70000)` | `[00 8f 90 ff]` | R-INFLATE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("63e89ff01f00"), -15).hex())'` | the literals at the ends of the 8 and 9 bit fixed codes |
| OVERLAP-1 | `deflateDecompress([4b 04 02 00], 0, 4, 70000)` | `"aaaa"` | R-INFLATE, R-OVERLAP | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b040200"), -15).hex())'` | distance 1, length 3: the match reads bytes it wrote |
| LEN-258 | `deflateDecompress([4b 1c 05 00], 0, 4, 70000)` | `259 × 61` | R-INFLATE, R-OVERLAP | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b1c0500"), -15).hex())'` | length 258, code 285 |
| LEN-257 | `deflateDecompress([4b 1c f1 00 00], 0, 5, 70000)` | `258 × 61` | R-INFLATE, R-OVERLAP | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b1cf10000"), -15).hex())'` | length 257, code 284 and extra bits 30 |
| LEN-10-11 | `deflateDecompress([4b 4c 42 40 00], 0, 5, 70000)` | `"abababababab"` | R-INFLATE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c424000"), -15).hex())'` | length 10, the last code with no extra bits |
| LEN-11 | `deflateDecompress([4b 4c 42 82 00], 0, 5, 70000)` | `"ababababababa"` | R-INFLATE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c428200"), -15).hex())'` | length 11, the first code with an extra bit |
| DIST-5 | `deflateDecompress([4b 4c 4a 4e 49 4d 03 12 00], 0, 9, 70000)` | `"abcdefbcd"` | R-INFLATE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a4e494d031200"), -15).hex())'` | distance 5, the first code with an extra bit |
| DIST-6 | `deflateDecompress([4b 4c 4a 4e 49 4d 03 92 00], 0, 9, 70000)` | `"abcdefabc"` | R-INFLATE, R-DISTANCE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a4e494d039200"), -15).hex())'` | distance 6: the whole output so far |
| DIST-32768 | `deflateDecompress([4b 64 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 01 f0 fe 7f 00], 0, 213, 70000)` | `concat([61], 32767 × 00, [61 00 00])` | R-INFLATE, R-DISTANCE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b641805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a4601f0fe7f00"), -15).hex())'` | distance 32768, the farthest a match reaches, back to the first byte |
| LENGTHS | `deflateDecompress([4b 04 82 24 10 48 06 83 14 08 48 85 82 34 18 48 87 83 0c 04 c8 44 02 59 28 20 1b 0d e4 60 80 5c 2c 20 0f 07 c8 c7 03 0a 08 80 42 22 40 11 09 a0 98 0c 50 42 01 28 a5 02 28 a3 01 28 a7 03 a8 18 00 50 39 08 40 d5 10 00 89 c3 00 24 8d 00 90 3c 0a 00], 0, 82, 70000)` | `concat(4 × 61, 5 × 62, 6 × 63, 7 × 64, 8 × 65, 9 × 66, 10 × 67, 11 × 68, 12 × 69, 14 × 6a, 16 × 6b, 18 × 6c, 20 × 6d, 24 × 6e, 28 × 6f, 32 × 70, 36 × 71, 44 × 72, 52 × 73, 60 × 74, 68 × 75, 84 × 76, 100 × 77, 116 × 78, 132 × 79, 164 × 7a, 196 × 61, 228 × 62, 259 × 63)` | R-INFLATE, R-OVERLAP, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b04822410480683140848858234184887830c04c844025928201b0de460805c2c200f07c8c7030a08804222401109a0980c50420128a50228a30128a703a8180050390840d5100089c300248d00903c0a00"), -15).hex())'` | every length code from 257 to 285 with extra bits of 0, each after a byte of its own |
| DISTANCE-33 | `deflateDecompress([4b 4c 4a 66 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 00 2a 00 00], 0, 37, 70000)` | `concat([61 62 63], 30 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a666060606060606060606060606060606060606060606060606060606060002a0000"), -15).hex())'` | distance 33, code 10 with extra bits of 0, back to the first byte |
| DISTANCE-49 | `deflateDecompress([4b 4c 4a 66 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 00 6a 00 00], 0, 53, 70000)` | `concat([61 62 63], 46 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a66606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060006a0000"), -15).hex())'` | distance 49, code 11 with extra bits of 0, back to the first byte |
| DISTANCE-65 | `deflateDecompress([4b 4c 4a 66 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 00 1a 00 00], 0, 69, 70000)` | `concat([61 62 63], 62 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a6660606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060001a0000"), -15).hex())'` | distance 65, code 12 with extra bits of 0, back to the first byte |
| DISTANCE-97 | `deflateDecompress([4b 4c 4a 66 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 00 5a 00 00], 0, 101, 70000)` | `concat([61 62 63], 94 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a66606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060005a0000"), -15).hex())'` | distance 97, code 13 with extra bits of 0, back to the first byte |
| DISTANCE-129 | `deflateDecompress([4b 4c 4a 66 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 00 3a 00 00], 0, 133, 70000)` | `concat([61 62 63], 126 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a666060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060003a0000"), -15).hex())'` | distance 129, code 14 with extra bits of 0, back to the first byte |
| DISTANCE-193 | `deflateDecompress([4b 4c 4a 66 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 00 7a 00 00], 0, 197, 70000)` | `concat([61 62 63], 190 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a66606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060007a0000"), -15).hex())'` | distance 193, code 15 with extra bits of 0, back to the first byte |
| DISTANCE-257 | `deflateDecompress([4b 4c 4a 66 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 60 00 06 00 00], 0, 261, 70000)` | `concat([61 62 63], 254 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a666060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606060606000060000"), -15).hex())'` | distance 257, code 16 with extra bits of 0, back to the first byte |
| DISTANCE-385 | `deflateDecompress([4b 4c 4a 66 18 05 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c c0 08 00 00], 0, 133, 70000)` | `concat([61 62 63], 382 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a6618050c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0cc0080000"), -15).hex())'` | distance 385, code 17 with extra bits of 0, back to the first byte |
| DISTANCE-513 | `deflateDecompress([4b 4c 4a 66 18 05 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c 0c c0 04 00 00], 0, 261, 70000)` | `concat([61 62 63], 510 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a6618050c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0cc0040000"), -15).hex())'` | distance 513, code 18 with extra bits of 0, back to the first byte |
| DISTANCE-769 | `deflateDecompress([4b 4c 4a 66 18 05 a3 80 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 81 01 98 01 00], 0, 260, 70000)` | `concat([61 62 63], 766 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a661805a380818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818101980100"), -15).hex())'` | distance 769, code 19 with extra bits of 0, back to the first byte |
| DISTANCE-1025 | `deflateDecompress([4b 4c 4a 66 18 05 a3 60 14 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 00 0b 00 00], 0, 260, 70000)` | `concat([61 62 63], 1022 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a661805a3601430303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030000b0000"), -15).hex())'` | distance 1025, code 20 with extra bits of 0, back to the first byte |
| DISTANCE-1537 | `deflateDecompress([4b 4c 4a 66 18 05 a3 60 14 8c 82 51 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 c0 00 ac 00 00], 0, 259, 70000)` | `concat([61 62 63], 1534 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a661805a360148c8251c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c000ac0000"), -15).hex())'` | distance 1537, code 21 with extra bits of 0, back to the first byte |
| DISTANCE-2049 | `deflateDecompress([4b 4c 4a 66 18 05 a3 60 14 8c 82 51 30 0a 46 01 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 b0 01 00 00], 0, 259, 70000)` | `concat([61 62 63], 2046 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a661805a360148c8251300a46010303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303b0010000"), -15).hex())'` | distance 2049, code 22 with extra bits of 0, back to the first byte |
| DISTANCE-3073 | `deflateDecompress([4b 4c 4a 66 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 00 3b 00 00], 0, 257, 70000)` | `concat([61 62 63], 3070 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a661805a360148c8251300a46c1281805a36014303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030003b0000"), -15).hex())'` | distance 3073, code 23 with extra bits of 0, back to the first byte |
| DISTANCE-4097 | `deflateDecompress([4b 4c 4a 66 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 01 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 70 00 00 00], 0, 256, 70000)` | `concat([61 62 63], 4094 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a661805a360148c8251300a46c1281805a360148c8251300a46010303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030370000000"), -15).hex())'` | distance 4097, code 24 with extra bits of 0, back to the first byte |
| DISTANCE-6145 | `deflateDecompress([4b 4c 4a 66 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 01 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 70 02 00 00], 0, 253, 70000)` | `concat([61 62 63], 6142 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a661805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a460103030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030370020000"), -15).hex())'` | distance 6145, code 25 with extra bits of 0, back to the first byte |
| DISTANCE-8193 | `deflateDecompress([4b 4c 4a 66 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 01 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 70 01 00 00], 0, 250, 70000)` | `concat([61 62 63], 8190 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a661805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a4601030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030370010000"), -15).hex())'` | distance 8193, code 26 with extra bits of 0, back to the first byte |
| DISTANCE-12289 | `deflateDecompress([4b 4c 4a 66 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 01 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 70 03 00 00], 0, 244, 70000)` | `concat([61 62 63], 12286 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a661805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a460103030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030370030000"), -15).hex())'` | distance 12289, code 27 with extra bits of 0, back to the first byte |
| DISTANCE-16385 | `deflateDecompress([4b 4c 4a 66 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 01 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 f0 00 00 00], 0, 238, 70000)` | `concat([61 62 63], 16382 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a661805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a460103030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303f0000000"), -15).hex())'` | distance 16385, code 28 with extra bits of 0, back to the first byte |
| DISTANCE-24577 | `deflateDecompress([4b 4c 4a 66 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 01 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 03 f0 02 00 00], 0, 226, 70000)` | `concat([61 62 63], 24574 × 00, [61 62 63])` | R-INFLATE, R-DISTANCE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b4c4a661805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a4601030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303030303f0020000"), -15).hex())'` | distance 24577, code 29 with extra bits of 0, back to the first byte |
| DISTANCES-2-TO-16 | `deflateDecompress([f3 0a 25 02 e6 57 b5 12 81 58 f8 a5 54 89 c0 9a 26 f6 5e a1 44 10 7e 91 29 f9 55 ad 44 90 c5 75 9d 2c fc 52 aa 44 50 1c c2 72 9a 26 f6 5e a1 44 d0 ba 16 ce 7e 91 29 f9 55 ad 44 30 82 62 33 8a eb 3a 59 f8 a5 54 89 60 95 37 f5 72 08 cb 69 9a d8 7b 85 12 c1 e4 11 57 d2 b5 70 f6 8b 4c c9 af 6a 25 82 6d 68 e3 1e 14 9b 51 5c d7 c9 c2 2f a5 4a 04 27 2c 31 a7 bc a9 97 43 58 4e d3 c4 de 2b 94 08 5e 75 1b 23 8f b8 92 ae 85 b3 5f 64 4a 7e 55 2b 11 5c 01 69 35 43 1b f7 a0 d8 8c e2 ba 4e 16 7e 29 55 22 f8 06 86 46 c6 26 a6 66 e6 16 96 00], 0, 177, 70000)` | `[4a 55 4a 55 4a 55 4a 55 4a 55 4a 55 4a 55 4a 55 4a 55 4a 55 4a 55 4a 55 4a 55 4a 55 4a 55 4a 55 4a 55 4a 55 4a 6f 7a 85 6f 7a 85 6f 7a 85 6f 7a 85 6f 7a 85 6f 7a 85 6f 7a 85 6f 7a 85 6f 7a 85 6f 7a 85 6f 7a 85 6f 7a 85 6f 7a 04 0f 1a 25 04 0f 1a 25 04 0f 1a 25 04 0f 1a 25 04 0f 1a 25 04 0f 1a 25 04 0f 1a 25 04 0f 1a 25 04 0f 1a 25 04 0f 1a 29 34 3f 4a 55 29 34 3f 4a 55 29 34 3f 4a 55 29 34 3f 4a 55 29 34 3f 4a 55 29 34 3f 4a 55 29 34 3f 4a 55 29 34 3f 4a 55 4e 59 64 6f 7a 85 4e 59 64 6f 7a 85 4e 59 64 6f 7a 85 4e 59 64 6f 7a 85 4e 59 64 6f 7a 85 4e 59 64 6f 7a 85 4e 59 64 6f 7a 73 7e 89 04 0f 1a 25 73 7e 89 04 0f 1a 25 73 7e 89 04 0f 1a 25 73 7e 89 04 0f 1a 25 73 7e 89 04 0f 1a 25 73 7e 89 04 0f 1a 25 08 13 1e 29 34 3f 4a 55 08 13 1e 29 34 3f 4a 55 08 13 1e 29 34 3f 4a 55 08 13 1e 29 34 3f 4a 55 08 13 1e 29 34 3f 4a 55 08 13 1e 2d 38 43 4e 59 64 6f 7a 85 2d 38 43 4e 59 64 6f 7a 85 2d 38 43 4e 59 64 6f 7a 85 2d 38 43 4e 59 64 6f 7a 85 2d 38 43 4e 59 64 6f 7a 52 5d 68 73 7e 89 04 0f 1a 25 52 5d 68 73 7e 89 04 0f 1a 25 52 5d 68 73 7e 89 04 0f 1a 25 52 5d 68 73 7e 89 04 0f 1a 25 52 5d 68 73 7e 77 82 8d 08 13 1e 29 34 3f 4a 55 77 82 8d 08 13 1e 29 34 3f 4a 55 77 82 8d 08 13 1e 29 34 3f 4a 55 77 82 8d 08 13 1e 29 34 3f 4a 55 77 82 0c 17 22 2d 38 43 4e 59 64 6f 7a 85 0c 17 22 2d 38 43 4e 59 64 6f 7a 85 0c 17 22 2d 38 43 4e 59 64 6f 7a 85 0c 17 22 2d 38 43 4e 59 64 6f 7a 31 3c 47 52 5d 68 73 7e 89 04 0f 1a 25 31 3c 47 52 5d 68 73 7e 89 04 0f 1a 25 31 3c 47 52 5d 68 73 7e 89 04 0f 1a 25 31 3c 47 52 5d 68 73 7e 89 56 61 6c 77 82 8d 08 13 1e 29 34 3f 4a 55 56 61 6c 77 82 8d 08 13 1e 29 34 3f 4a 55 56 61 6c 77 82 8d 08 13 1e 29 34 3f 4a 55 56 61 6c 77 82 8d 08 7b 86 01 0c 17 22 2d 38 43 4e 59 64 6f 7a 85 7b 86 01 0c 17 22 2d 38 43 4e 59 64 6f 7a 85 7b 86 01 0c 17 22 2d 38 43 4e 59 64 6f 7a 85 7b 86 01 0c 17 10 1b 26 31 3c 47 52 5d 68 73 7e 89 04 0f 1a 25 10 1b 26 31 3c 47 52 5d 68 73 7e 89 04 0f 1a 25 10 1b 26 31 3c 47 52 5d 68 73 7e 89 04 0f 1a 25 10 1b 26 30 31 32 33 34 35 36 37 38 39]` | R-INFLATE, R-OVERLAP, R-DISTANCE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("f30a2502e657b5128158f8a55489c09a26f65ea144107e9129f955ad4490c5759d2cfc52aa44501cc2729a26f65ea144d0ba16ce7e9129f955ad44308262338aeb3a59f8a55489609537f57208cb699ad87b8512c1e41157d2b570f68b4cc9af6a25826d68e31e149b515cd7c9c22fa54a04272c31a7bca99743584ed3c4de2b94085e751b238fb892ae85b35f644a7e552b115c016935431bf7a0d88ce2ba4e167e295522f8068646c626a666e6169600"), -15).hex())'` | 35 bytes copied from each distance from 2 to 16, longer than the distance, with input left over after them |
| DYNAMIC-TEXT | `deflateDecompress([6d 8e 31 0e c0 30 08 03 bf c2 d7 18 2c 65 40 aa 14 d4 a1 bf 6f 12 20 21 6d 06 06 1b e3 43 0b 44 48 0b 48 ef 0a 79 48 9b d6 66 5c 15 66 67 0d 5e 31 b6 59 11 5f 58 32 a5 c2 1f a0 bd 3d d0 e6 ee 75 01 70 95 11 23 98 2a fe 14 fe fc d1 6b 37 e3 f4 14 62 ba 97 51 f3 cf c3 ca af 5f], 0, 92, 70000)` | `"shell she surely sells shore she sells shore sea surely sea sea she sells surely shore surely sea surely shell sells shore shell she sells sea she sells sea sea sells sells surely sea shore shell sea surely shell sea shore surely she shore surely surely shell sells she she shell surely sea shell she shell surely sea she sells "` | R-INFLATE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("6d8e310ec0300803bfc2d7182c6540aa14d4a1bf6f1220216d06061be3430b44480b48ef0a79489bd6665c1566670d5e31b659115f5832a5c21fa0bd3dd0e6ee750170951123982afe14fefcd16b37e3f41462ba9751f3cfc3caaf5f"), -15).hex())'` | a dynamic block zlib wrote |
| DYNAMIC-AFTER-FIXED | `deflateDecompress([4a 06 34 0c 16 24 00 00 00 00 da aa ff 47 98 b8 01], 0, 17, 70000)` | `"cababa"` | R-INFLATE, R-FINAL | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4a06340c162400000000daaaff4798b801"), -15).hex())'` | a fixed block, then a dynamic one, which has codes of its own |
| FIXED-AFTER-DYNAMIC | `deflateDecompress([0c 83 05 09 00 00 00 80 b6 ea ff 11 26 6e 4b 06 00], 0, 17, 70000)` | `"ababac"` | R-INFLATE, R-FINAL | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("0c83050900000080b6eaff11266e4b0600"), -15).hex())'` | a dynamic block without BFINAL, then a fixed one |
| STORED-EMPTY-AT-LIMIT | `deflateDecompress([4a 04 04 00 00 ff ff], 0, 7, 1)` | `"a"` | R-INFLATE, R-FINAL, R-INFLATE-LIMIT | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4a04040000ffff"), -15).hex())'` | an empty stored block once the data fills the limit |
| DYNAMIC-15-BITS | `deflateDecompress([0d ef 01 92 24 49 92 24 cb 9e 95 88 45 cd 23 ab 67 df 3f fd 01 3e 21 b1 a8 79 64 f5 ec fb 1f 77 ef fb fd fd fb ef 7f ff f7 ff fe bf ff 1f ee de f7 fb fb f7 df ff fe ef ff fd 7f ff 3f dc bd ef f7 f7 ef bf ff fd df ff fb ff fe 7f b8 7b df ef ef df 7f ff fb bf ff f7 ff fd ff 70 f7 be df df bf ff fe f7 7f ff ef ff fb ff e1 ee 7d bf bf 7f ff fd ef ff fe df ff f7 ff c3 dd fb 7e 7f ff fe fb df ff fd bf ff ef ff 87 bb f7 fd fe fe fd f7 bf ff fb 7f ff df ff 0f 77 ef fb fd fd fb ef 7f ff f7 ff fe bf ff 1f ee de f7 fb fb f7 df ff fe ef ff fd 7f ff 3f dc bd ef f7 f7 ef bf ff fd df ff fb ff fe 7f b8 7b df ef ef df 7f ff fb bf ff f7 ff fd ff 70 f7 be df df bf ff fe f7 7f ff ef ff fb ff e1 ee 7d bf bf 7f ff fd ef ff fe df ff f7 ff c3 dd fb 7e 7f ff fe fb df ff fd bf ff ef ff 87 bb f7 fd fe fe fd f7 bf ff fb 7f ff df ff 0f 77 ef fb fd fd fb ef 7f ff f7 ff fe bf ff 1f ee de f7 fb fb f7 df ff fe ef ff fd 7f ff 3f 62 ad 5d f7 7a be 3e bf 7e fc f5 c7 bf fe e1 bf fe c3 ff fa 1f fc 5f ff 07 ff af ff 07 fe bf fe 3f f0 ff eb ff 07 d0 ff 1f f8 ff 03], 0, 347, 334)` | `"abcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoabcdefghijklmnoaaaababacbacdbacedbafacegedbhedbiedbjdbakcballmnmoabnbcdodefadef"` | R-INFLATE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("0def019224499224cb9e958845cd23ab67df3ffd013e21b1a87964f5ecfb1f77effbfdfdfbef7ffff7fffebfff1feedef7fbfbf7dffffeeffffd7fff3fdcbdeff7f7efbffffddffffbfffe7fb87bdfefefdf7ffffbbffff7fffdff70f7bedfdfbffffef77fffeffffbffe1ee7dbfbf7ffffdeffffedffff7ffc3ddfb7e7ffffefbdffffdbfffefff87bbf7fdfefefdf7bffffb7fffdfff0f77effbfdfdfbef7ffff7fffebfff1feedef7fbfbf7dffffeeffffd7fff3fdcbdeff7f7efbffffddffffbfffe7fb87bdfefefdf7ffffbbffff7fffdff70f7bedfdfbffffef77fffeffffbffe1ee7dbfbf7ffffdeffffedffff7ffc3ddfb7e7ffffefbdffffdbfffefff87bbf7fdfefefdf7bffffb7fffdfff0f77effbfdfdfbef7ffff7fffebfff1feedef7fbfbf7dffffeeffffd7fff3f62ad5df77abe3ebf7efcf5c7bffee1bffec3fffa1ffc5fff07ffafff07febffe3ff0ffebff07d0ff1ff8ff03"), -15).hex())'` | code lengths of every size from 1 to 15 bits, each code used, with room for exactly the data |
| DYNAMIC-9-TO-14-BITS | `deflateDecompress([0d e0 01 92 24 49 92 24 cb 9e 95 58 d4 3c 33 ab 67 df 3b fd 01 88 90 dd fb 7e 7f fe fe fb ef 7f ff f7 ff fe bf ff 3f ec de f7 fb f3 f7 df 7f ff fb bf ff f7 ff fd ff 61 f7 be df 9f bf ff fe fb df ff fd bf ff ef ff 0f bb f7 fd fe fc fd f7 df ff fe ef ff fd 7f ff 7f d8 bd ef f7 e7 ef bf ff fe f7 7f ff ef ff fb ff c3 ee 7d bf 3f 7f ff fd f7 bf ff fb 7f ff df ff 1f 76 ef fb fd f9 fb ef bf ff fd df ff fb ff fe ff b0 7b df ef cf df 7f ff fd ef ff fe df ff f7 ff e7 ff ff ff fe df ff fd ef bf 7f 7f ff fc be 77 43], 0, 170, 70000)` | `"abcdefghijklmnooooabcdefghijklmnooooabcdefghijklmnooooabcdefghijklmnooooabcdefghijklmnooooabcdefghijklmnooooabcdefghijklmnooooabcdefghijklmnooooonmlkjihgfedcba"` | R-INFLATE, R-FULL-RANGE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("0de0019224499224cb9e9558d43c33ab67df3bfd018890ddfb7e7ffefefbef7ffff7fffebfff3fecdef7fbf3f7df7ffffbbffff7fffdff61f7bedf9fbffffefbdffffdbfffefff0fbbf7fdfefcfdf7dffffeeffffd7fff7fd8bdeff7e7efbffffef77fffeffffbffc3ee7dbf3f7ffffdf7bffffb7fffdfff1f76effbfdf9fbefbffffddffffbfffeffb07bdfefcfdf7ffffdeffffedffff7ffe7fffffffedffffdefbf7f7ffffcbe7743"), -15).hex())'` | five codes of 11 to 14 bits that share their first 11 bits, beside three codes of 9 bits |
| DYNAMIC-NO-DISTANCE | `deflateDecompress([05 c0 01 09 00 00 00 80 a0 ad fe 3f 21 02], 0, 14, 70000)` | `"a"` | R-INFLATE, R-NO-DISTANCE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("05c0010900000080a0adfe3f2102"), -15).hex())'` | one distance code of zero bits: all literals |
| DYNAMIC-ONE-DISTANCE | `deflateDecompress([0d c0 01 09 00 00 00 80 a0 ad fe 3f 51 5a], 0, 14, 70000)` | `"aaaa"` | R-INFLATE, R-ONE-DISTANCE | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("0dc0010900000080a0adfe3f515a"), -15).hex())'` | one distance code of one bit |
| DYNAMIC-CROSS | `deflateDecompress([0d 83 05 09 00 00 00 80 b6 ea ff 11 26 6e], 0, 14, 70000)` | `"ababa"` | R-INFLATE, R-REPEAT-CROSSES | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("0d83050900000080b6eaff11266e"), -15).hex())'` | a repeat that starts in the literal lengths and ends in the distance lengths |
| DYNAMIC-MAX | `deflateDecompress([ed dd 01 09 00 00 00 80 a0 ad fe 3f 51 47 04 00 00 00 00 00 00 c0 02], 0, 23, 70000)` | `"aaaa"` | R-INFLATE, R-CODE-COUNT | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("eddd010900000080a0adfe3f514704000000000000c002"), -15).hex())'` | 286 literal/length and 30 distance code lengths, the most accepted |
| DYNAMIC-ONLY-END | `deflateDecompress([05 e0 81 08 00 00 00 00 20 f8 5b 1f], 0, 12, 70000)` | `[]` | R-INFLATE, R-CODE-SET | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("05e081080000000020f85b1f"), -15).hex())'` | the literal/length set may be incomplete when it is one code of one bit, here the end of block |
| DYNAMIC-TWICE | `deflateDecompress([04 e0 01 90 24 49 92 24 49 02 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 b1 a8 79 64 f5 ec fd 03 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 20 b6 7b df ef ef df 7f ff fb bf ff f7 ff fd ff fe ff 0a 06 03 08 00 00 00 80 00 00 00 00 00 00 00 00 00 00 00 00 38 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 7c 6c], 0, 197, 70000)` | `"abcdefghijklmnoabc"` | R-INFLATE, R-FINAL, R-CODE-SET | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("04e00190244992244902000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000b1a87964f5ecfd03000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000020b67bdfefefdf7ffffbbffff7fffdfffeff0a0603080000008000000000000000000000000038000000000000000000000000000000000000007c6c"), -15).hex())'` | two dynamic blocks: the second leaves out code lengths and distances the first one used |
| LIMIT-EXACT | `deflateDecompress([ed c1 01 01 00 00 00 80 90 fe af ee 08 0a 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 6a], 0, 78, 65536)` | `65536 × 00` | R-INFLATE-LIMIT | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("edc101010000008090feafee080a0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000006a"), -15).hex())'` | 65536 zero bytes with room for exactly that many |
| LIMIT-1024 | `deflateDecompress([ed c1 01 01 00 00 00 80 90 fe af ee 08 0a 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 6a], 0, 78, 1024)` | `null` | R-INFLATE-LIMIT | `python3 -c 'import zlib; d = zlib.decompressobj(-15); r = d.decompress(bytes.fromhex("edc101010000008090feafee080a0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000006a"), 1024); print(r.hex() if d.eof else "null")'` | 65536 zero bytes past a limit of 1024: DEFLATE_ERR_OUTPUT_LIMIT |
| LIMIT-MAX | `deflateDecompress([4b 04 02 00], 0, 4, 2147483647)` | `"aaaa"` | R-INFLATE-LIMIT | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("4b040200"), -15).hex())'` | the largest limit there is, past the end of the output buffer |
| LIMIT-STORED | `deflateDecompress([01 05 00 fa ff 68 65 6c 6c 6f], 0, 10, 4)` | `null` | R-INFLATE-LIMIT | `python3 -c 'import zlib; d = zlib.decompressobj(-15); r = d.decompress(bytes.fromhex("010500faff68656c6c6f"), 4); print(r.hex() if d.eof else "null")'` | a stored block one byte past the limit: DEFLATE_ERR_OUTPUT_LIMIT |
| LIMIT-LITERAL | `deflateDecompress([cb 48 cd c9 c9 07 00], 0, 7, 4)` | `null` | R-INFLATE-LIMIT | `python3 -c 'import zlib; d = zlib.decompressobj(-15); r = d.decompress(bytes.fromhex("cb48cdc9c90700"), 4); print(r.hex() if d.eof else "null")'` | a literal one byte past the limit: DEFLATE_ERR_OUTPUT_LIMIT |
| LIMIT-MATCH | `deflateDecompress([4b 04 02 00], 0, 4, 3)` | `null` | R-INFLATE-LIMIT | `python3 -c 'import zlib; d = zlib.decompressobj(-15); r = d.decompress(bytes.fromhex("4b040200"), 3); print(r.hex() if d.eof else "null")'` | a match one byte past the limit: DEFLATE_ERR_OUTPUT_LIMIT |
| LIMIT-NEG | `deflateDecompress([03 00], 0, 2, -1)` | `null` | R-INFLATE-LIMIT | {{limit}} | a negative limit is refused, even for a stream that holds nothing: DEFLATE_ERR_WINDOW |
| CUT-EMPTY | `deflateDecompress([], 0, 0, 70000)` | `null` | R-INFLATE-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | no bytes at all: DEFLATE_ERR_TRUNCATED |
| CUT-STORED-LEN | `deflateDecompress([01 05 00 fa], 0, 4, 70000)` | `null` | R-INFLATE-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"010500fa\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends inside NLEN: DEFLATE_ERR_TRUNCATED |
| CUT-STORED-DATA | `deflateDecompress([01 05 00 fa ff 68 65], 0, 7, 70000)` | `null` | R-INFLATE-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"010500faff6865\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends inside a stored block: DEFLATE_ERR_TRUNCATED |
| CUT-STORED-LAST | `deflateDecompress([01 05 00 fa ff 68 65 6c 6c], 0, 9, 70000)` | `null` | R-INFLATE-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"010500faff68656c6c\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends one byte before the end of a stored block: DEFLATE_ERR_TRUNCATED |
| CUT-FIXED | `deflateDecompress([cb 00], 0, 2, 70000)` | `null` | R-INFLATE-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"cb00\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends before the end of block: DEFLATE_ERR_TRUNCATED |
| CUT-END | `deflateDecompress([3b 71 e2 c4 89 13 27 4e 00], 0, 9, 70000)` | `null` | R-INFLATE-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"3b71e2c48913274e00\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends one bit before the end of the end of block code: DEFLATE_ERR_TRUNCATED |
| CUT-LENGTH-BITS | `deflateDecompress([3b 31 02], 0, 3, 70000)` | `null` | R-INFLATE-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"3b3102\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends inside the extra bits of a length: DEFLATE_ERR_TRUNCATED |
| CUT-LENGTH-EXTRA | `deflateDecompress([4b 1c 01], 0, 3, 70000)` | `null` | R-INFLATE-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"4b1c01\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends at the distance code of a match: DEFLATE_ERR_TRUNCATED |
| CUT-DISTANCE-EXTRA | `deflateDecompress([4b 04 16], 0, 3, 70000)` | `null` | R-INFLATE-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"4b0416\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends inside the extra bits of a distance: DEFLATE_ERR_TRUNCATED |
| CUT-NO-FINAL | `deflateDecompress([ca 00 00], 0, 3, 70000)` | `null` | R-INFLATE-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"ca0000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends after a block without BFINAL: DEFLATE_ERR_TRUNCATED |
| CUT-DYNAMIC-COUNTS | `deflateDecompress([0d 83 05], 0, 3, 70000)` | `null` | R-INFLATE-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0d8305\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends inside the code length code: DEFLATE_ERR_TRUNCATED |
| CUT-DYNAMIC-LENGTHS | `deflateDecompress([0d 83 05 09 00 00 00 80], 0, 8, 70000)` | `null` | R-INFLATE-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0d83050900000080\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends inside the code lengths: DEFLATE_ERR_TRUNCATED |
| CUT-DYNAMIC-DATA | `deflateDecompress([0d 83 05 09 00 00 00 80 b6 ea ff 11 26], 0, 13, 70000)` | `null` | R-INFLATE-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0d83050900000080b6eaff1126\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends before the end of a dynamic block: DEFLATE_ERR_TRUNCATED |
| TYPE-3 | `deflateDecompress([07], 0, 1, 70000)` | `null` | R-RESERVED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"07\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid block type\" in str(e) else e)")'` | block type 3: DEFLATE_ERR_BLOCK_TYPE |
| TYPE-3-SECOND | `deflateDecompress([ca 00 1c], 0, 3, 70000)` | `null` | R-RESERVED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"ca001c\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid block type\" in str(e) else e)")'` | block type 3 after a good block: DEFLATE_ERR_BLOCK_TYPE |
| NLEN | `deflateDecompress([01 05 00 fb ff 68 65 6c 6c 6f], 0, 10, 70000)` | `null` | R-LEN | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"010500fbff68656c6c6f\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid stored block lengths\" in str(e) else e)")'` | NLEN that is not LEN's complement: DEFLATE_ERR_STORED_LENGTH |
| SYMBOL-286 | `deflateDecompress([1b 03 00], 0, 3, 70000)` | `null` | R-SYMBOL-286 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1b0300\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid literal/length code\" in str(e) else e)")'` | fixed literal/length symbol 286: DEFLATE_ERR_SYMBOL |
| SYMBOL-287 | `deflateDecompress([1b 07 00], 0, 3, 70000)` | `null` | R-SYMBOL-286 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1b0700\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid literal/length code\" in str(e) else e)")'` | fixed literal/length symbol 287: DEFLATE_ERR_SYMBOL |
| SYMBOL-286-EARLY | `deflateDecompress([1b 03 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00], 0, 67, 70000)` | `null` | R-SYMBOL-286 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1b030000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid literal/length code\" in str(e) else e)")'` | fixed literal/length symbol 286 with 64 bytes after it: DEFLATE_ERR_SYMBOL |
| SYMBOL-287-EARLY | `deflateDecompress([1b 07 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00], 0, 67, 70000)` | `null` | R-SYMBOL-286 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1b070000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid literal/length code\" in str(e) else e)")'` | fixed literal/length symbol 287 with 64 bytes after it: DEFLATE_ERR_SYMBOL |
| DISTANCE-30 | `deflateDecompress([4b 4c 4a 4e 01 3e 00 00], 0, 8, 70000)` | `null` | R-DISTANCE-30 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"4b4c4a4e013e0000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance code\" in str(e) else e)")'` | fixed distance symbol 30: DEFLATE_ERR_SYMBOL |
| DISTANCE-31 | `deflateDecompress([4b 4c 4a 4e 01 7e 00 00], 0, 8, 70000)` | `null` | R-DISTANCE-30 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"4b4c4a4e017e0000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance code\" in str(e) else e)")'` | fixed distance symbol 31: DEFLATE_ERR_SYMBOL |
| DISTANCE-30-EARLY | `deflateDecompress([4b 4c 4a 4e 01 3e 48 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 04 00], 0, 72, 70000)` | `null` | R-DISTANCE-30 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"4b4c4a4e013e484c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c0400\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance code\" in str(e) else e)")'` | fixed distance symbol 30 with 64 bytes after it: DEFLATE_ERR_SYMBOL |
| DISTANCE-31-EARLY | `deflateDecompress([4b 4c 4a 4e 01 7e 48 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 4c 04 00], 0, 72, 70000)` | `null` | R-DISTANCE-30 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"4b4c4a4e017e484c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c0400\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance code\" in str(e) else e)")'` | fixed distance symbol 31 with 64 bytes after it: DEFLATE_ERR_SYMBOL |
| DISTANCE-30-NEXT | `deflateDecompress([4b 4c 4a 4e 01 be c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 44 00], 0, 71, 70000)` | `null` | R-DISTANCE-30 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"4b4c4a4e01bec4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c44400\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance code\" in str(e) else e)")'` | fixed distance symbol 30 with 64 literals right after it: DEFLATE_ERR_SYMBOL |
| DISTANCE-31-NEXT | `deflateDecompress([4b 4c 4a 4e 01 fe c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 44 00], 0, 71, 70000)` | `null` | R-DISTANCE-30 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"4b4c4a4e01fec4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c44400\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance code\" in str(e) else e)")'` | fixed distance symbol 31 with 64 literals right after it: DEFLATE_ERR_SYMBOL |
| UNUSED-DISTANCE | `deflateDecompress([0d c0 01 09 00 00 00 80 a0 ad fe 3f 51 7a 00 00], 0, 16, 70000)` | `null` | R-ONE-DISTANCE | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0dc0010900000080a0adfe3f517a0000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance code\" in str(e) else e)")'` | the unused code beside a single distance code: DEFLATE_ERR_SYMBOL |
| NO-DISTANCE | `deflateDecompress([0d c0 01 09 00 00 00 80 a0 ad fe 3f 51 18 00 00 00], 0, 17, 70000)` | `null` | R-NO-DISTANCE | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0dc0010900000080a0adfe3f5118000000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance code\" in str(e) else e)")'` | a match in a block with no distance codes: DEFLATE_ERR_SYMBOL |
| UNUSED-DISTANCE-LAST | `deflateDecompress([0d c0 01 09 00 00 00 80 a0 ad fe 3f 51 7a], 0, 14, 70000)` | `null` | R-ONE-DISTANCE | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0dc0010900000080a0adfe3f517a\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance code\" in str(e) else e)")'` | the unused code beside a single distance code, in the last bits of the stream: DEFLATE_ERR_TRUNCATED |
| UNUSED-DISTANCE-EARLY | `deflateDecompress([0d c0 01 09 00 00 00 80 a0 ad fe 3f 51 7a 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00], 0, 78, 70000)` | `null` | R-ONE-DISTANCE | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0dc0010900000080a0adfe3f517a00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance code\" in str(e) else e)")'` | the unused code beside a single distance code, with 64 bytes after it: DEFLATE_ERR_SYMBOL |
| NO-DISTANCE-LAST | `deflateDecompress([0d c0 01 09 00 00 00 80 a0 ad fe 3f 51 58], 0, 14, 70000)` | `null` | R-NO-DISTANCE | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0dc0010900000080a0adfe3f5158\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance code\" in str(e) else e)")'` | a match in a block with no distance codes, in the last bits of the stream: DEFLATE_ERR_TRUNCATED |
| NO-DISTANCE-EARLY | `deflateDecompress([0d c0 01 09 00 00 00 80 a0 ad fe 3f 51 58 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00], 0, 78, 70000)` | `null` | R-NO-DISTANCE | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0dc0010900000080a0adfe3f515800000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance code\" in str(e) else e)")'` | a match in a block with no distance codes, with 64 bytes after it: DEFLATE_ERR_SYMBOL |
| DISTANCE-FAR-0 | `deflateDecompress([03 02 00], 0, 3, 70000)` | `null` | R-DISTANCE | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"030200\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance too far back\" in str(e) else e)")'` | a match before any output: DEFLATE_ERR_DISTANCE |
| DISTANCE-FAR | `deflateDecompress([4b 04 42 00], 0, 4, 70000)` | `null` | R-DISTANCE | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"4b044200\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance too far back\" in str(e) else e)")'` | distance 2 after one byte: DEFLATE_ERR_DISTANCE |
| DISTANCE-FAR-EARLY | `deflateDecompress([4b 04 c2 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 c4 44 00], 0, 68, 70000)` | `null` | R-DISTANCE | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"4b04c2c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c44400\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance too far back\" in str(e) else e)")'` | distance 2 after one byte, with 64 bytes after it: DEFLATE_ERR_DISTANCE |
| LITERAL-OVER | `deflateDecompress([05 c0 01 09 00 00 00 80 20 f5 ff 68 01 00 00], 0, 15, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05c001090000008020f5ff68010000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid literal/lengths set\" in str(e) else e)")'` | over-subscribed literal/length codes: DEFLATE_ERR_HUFFMAN |
| LITERAL-UNDER | `deflateDecompress([05 c0 01 09 00 00 00 80 a0 f8 7f 3a 00 00 00], 0, 15, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05c0010900000080a0f87f3a000000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid literal/lengths set\" in str(e) else e)")'` | incomplete literal/length codes: DEFLATE_ERR_HUFFMAN |
| DISTANCE-OVER | `deflateDecompress([05 c2 01 09 00 00 00 80 a0 ad fe 3f a1 0a 00 00], 0, 16, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05c2010900000080a0adfe3fa10a0000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distances set\" in str(e) else e)")'` | over-subscribed distance codes: DEFLATE_ERR_HUFFMAN |
| DISTANCE-UNDER | `deflateDecompress([05 c1 01 09 00 00 00 80 a0 ad fe 3f 61 01 00 00], 0, 16, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05c1010900000080a0adfe3f61010000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distances set\" in str(e) else e)")'` | incomplete distance codes: DEFLATE_ERR_HUFFMAN |
| LITERAL-OVER-15 | `deflateDecompress([0d ef 01 92 24 49 92 24 cb 9e 95 58 d4 3c b2 7a f6 fd ff 2f 7f 00 22 24 16 35 8f ac 9e 7d ff 23], 0, 32, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0def019224499224cb9e9558d43cb27af6fdff2f7f00222416358fac9e7dff23\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid literal/lengths set\" in str(e) else e)")'` | literal/length codes over-subscribed by one code of 15 bits: DEFLATE_ERR_HUFFMAN |
| LITERAL-UNDER-15 | `deflateDecompress([0d ef 01 92 24 49 92 24 cb 9e 95 58 d4 3c b2 7a f6 fd db 1f 80 08 89 45 cd 23 ab 67 df ff 08], 0, 31, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0def019224499224cb9e9558d43cb27af6fddb1f80088945cd23ab67dfff08\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid literal/lengths set\" in str(e) else e)")'` | literal/length codes one code of 15 bits short of complete: DEFLATE_ERR_HUFFMAN |
| DISTANCE-OVER-15 | `deflateDecompress([0d f0 01 92 24 49 92 24 cb 9e 95 58 d4 3c b2 7a f6 fd 7f fa 03 10 21 b1 a8 79 64 f5 ec fb ff 23], 0, 32, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0df0019224499224cb9e9558d43cb27af6fd7ffa031021b1a87964f5ecfbff23\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distances set\" in str(e) else e)")'` | distance codes over-subscribed by one code of 15 bits: DEFLATE_ERR_HUFFMAN |
| DISTANCE-UNDER-15 | `deflateDecompress([0d ee 01 92 24 49 92 24 cb 9e 95 58 d4 3c b2 7a f6 fd 7f fa 03 10 21 b1 a8 79 64 f5 ec fb 08], 0, 31, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0dee019224499224cb9e9558d43cb27af6fd7ffa031021b1a87964f5ecfb08\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distances set\" in str(e) else e)")'` | distance codes one code of 15 bits short of complete: DEFLATE_ERR_HUFFMAN |
| LENGTHS-OVER | `deflateDecompress([05 c0 01 04 00 00 00 40 10 00 00 00], 0, 12, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05c001040000004010000000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid code lengths set\" in str(e) else e)")'` | an over-subscribed code length code: DEFLATE_ERR_HUFFMAN |
| LENGTHS-UNDER | `deflateDecompress([05 e0 01 09 00 00 00 00 20 64 b3 7f 29 11], 0, 14, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05e00109000000002064b37f2911\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid code lengths set\" in str(e) else e)")'` | an incomplete code length code: DEFLATE_ERR_HUFFMAN |
| LENGTHS-NONE | `deflateDecompress([05 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00], 0, 44, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"0500000000000000000000000000000000000000000000000000000000000000000000000000000000000000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"missing end-of-block\" in str(e) else e)")'` | a code length code with no codes, so no end of block: DEFLATE_ERR_SYMBOL |
| NO-END | `deflateDecompress([05 c0 01 09 00 00 00 80 20 fd 7f 1a 00 00 00], 0, 15, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05c001090000008020fd7f1a000000\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"missing end-of-block\" in str(e) else e)")'` | no code for the end of block: DEFLATE_ERR_HUFFMAN |
| REPEAT-FIRST | `deflateDecompress([05 e0 05 09 00 00 00 00 20 c4 33 ff 9f 12 01], 0, 15, 70000)` | `null` | R-REPEAT | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05e005090000000020c433ff9f1201\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid bit length repeat\" in str(e) else e)")'` | a repeat with no length before it: DEFLATE_ERR_HUFFMAN |
| REPEAT-PAST | `deflateDecompress([05 e1 05 09 00 00 00 00 20 6c f3 ff 29 43], 0, 14, 70000)` | `null` | R-REPEAT | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05e1050900000000206cf3ff2943\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid bit length repeat\" in str(e) else e)")'` | code 16 past the last code length: DEFLATE_ERR_HUFFMAN |
| REPEAT-ZERO-PAST | `deflateDecompress([05 e0 81 08 00 00 00 00 20 b0 ed 2f 35 80], 0, 14, 70000)` | `null` | R-REPEAT | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05e081080000000020b0ed2f3580\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid bit length repeat\" in str(e) else e)")'` | code 18 past the last code length: DEFLATE_ERR_HUFFMAN |
| HLIT-287 | `deflateDecompress([f5 c0 01 09 00 00 00 80 a0 ad fe 3f e1 13 04], 0, 15, 70000)` | `null` | R-CODE-COUNT | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"f5c0010900000080a0adfe3fe11304\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"too many length or distance symbols\" in str(e) else e)")'` | 287 literal/length codes: DEFLATE_ERR_HUFFMAN |
| HLIT-288 | `deflateDecompress([fd c0 01 09 00 00 00 80 a0 ad fe 3f e1 14 04], 0, 15, 70000)` | `null` | R-CODE-COUNT | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"fdc0010900000080a0adfe3fe11404\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"too many length or distance symbols\" in str(e) else e)")'` | 288 literal/length codes: DEFLATE_ERR_HUFFMAN |
| HDIST-31 | `deflateDecompress([05 de 01 09 00 00 00 80 a0 ad fe 3f 21 00 00 00 00 00 00 00 20], 0, 21, 70000)` | `null` | R-CODE-COUNT | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05de010900000080a0adfe3f210000000000000020\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"too many length or distance symbols\" in str(e) else e)")'` | 31 distance codes: DEFLATE_ERR_HUFFMAN |
| HDIST-32 | `deflateDecompress([05 df 01 09 00 00 00 80 a0 ad fe 3f 21 00 00 00 00 00 00 00 80], 0, 21, 70000)` | `null` | R-CODE-COUNT | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05df010900000080a0adfe3f210000000000000080\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"too many length or distance symbols\" in str(e) else e)")'` | 32 distance codes: DEFLATE_ERR_HUFFMAN |
| DISTANCE-FAR-32768 | `deflateDecompress([4b 64 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 46 c1 28 18 05 a3 60 14 8c 82 51 30 0a 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 18 80 f7 ff 03 00], 0, 469, 70000)` | `null` | R-DISTANCE | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"4b641805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a46c1281805a360148c8251300a181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181818181880f7ff0300\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance too far back\" in str(e) else e)")'` | distance 32768 after 32767 bytes: DEFLATE_ERR_DISTANCE |
| DISTANCE-ONE-OF-TWO | `deflateDecompress([05 e0 01 08 00 00 00 82 20 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 20 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 98], 0, 74, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05e0010800000082200000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000000000000000000000098\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distances set\" in str(e) else e)")'` | a distance set of one code of two bits: DEFLATE_ERR_HUFFMAN |
| LITERAL-ONE-OF-TWO | `deflateDecompress([05 e0 01 08 00 00 00 82 20 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 04], 0, 74, 70000)` | `null` | R-CODE-SET | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"05e0010800000082200000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000004\"), -15).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid literal/lengths set\" in str(e) else e)")'` | a literal/length set of one code of two bits: DEFLATE_ERR_HUFFMAN |
| TRAILING | `deflateDecompress([4b 04 02 00 00], 0, 5, 70000)` | `null` | R-INFLATE-TRAILING | `python3 -c 'import zlib; d = zlib.decompressobj(-15); r = d.decompress(bytes.fromhex("4b04020000")); print("null" if d.eof and d.unused_data else r.hex())'` | one byte after the final block: DEFLATE_ERR_TRAILING |
