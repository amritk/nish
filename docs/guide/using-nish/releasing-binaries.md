# Releasing binaries

This page gives a GitHub Actions workflow that turns a version tag into a
release of your program for four machines: Linux and macOS, each on x86-64 and
on ARM64. Every binary is archived, listed with its sha256 sum, and attested,
so whoever downloads it can check that your workflow built it.

Linux binaries are built on Linux and macOS binaries on a Mac, because
[neither links for the other](cross-compiling.md#what-is-refused). Each builds
both architectures, so two build jobs cover the four.

## The program

Any program with an `export const main` works. This one says which machine it
was built for:

<!-- nish:ok -->
```ts
export const main = (): i32 => {
  console.log(`hello from ${process.platform} ${process.arch}`);
  return 0;
};
```

Save it as `main.ts` at the root of your repository. It is
[`examples/release-binaries`](https://github.com/amritk/nish/tree/main/examples/release-binaries)
in Nish's own.

## The workflow

Save this as `.github/workflows/release.yml`. For your own program, change
`main.ts` and the name `hello`.

```yaml
name: Release

on:
  push:
    tags: ["v*"]

permissions:
  contents: read

jobs:
  linux:
    runs-on: ubuntu-24.04
    permissions:
      contents: read
      id-token: write
      attestations: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
      - name: Install
        run: |
          sudo apt-get update
          sudo apt-get install -y clang lld libc6-dev-arm64-cross libgcc-13-dev-arm64-cross
          npm install -g nish
      - name: Build
        run: |
          mkdir -p dist/linux-x86_64 dist/linux-arm64
          nish main.ts --link dist/linux-x86_64/hello --target x86_64-unknown-linux-gnu
          NISH_SYSROOT=/ nish main.ts --link dist/linux-arm64/hello --target aarch64-unknown-linux-gnu
      - name: Archive
        run: |
          mkdir release
          tar -czf release/hello-linux-x86_64.tar.gz -C dist/linux-x86_64 hello
          tar -czf release/hello-linux-arm64.tar.gz -C dist/linux-arm64 hello
          cd release
          sha256sum *.tar.gz > SHA256SUMS-linux
      - uses: actions/attest-build-provenance@4d101475d8b20a2381f78447822ac1eab6504dd8 # v4.2.2
        with:
          subject-checksums: release/SHA256SUMS-linux
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: linux
          path: release/
          if-no-files-found: error

  macos:
    runs-on: macos-latest
    permissions:
      contents: read
      id-token: write
      attestations: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
      - name: Install
        run: |
          brew install llvm@18
          echo "$(brew --prefix llvm@18)/bin" >> "$GITHUB_PATH"
          npm install -g nish
      - name: Build
        run: |
          mkdir -p dist/macos-x86_64 dist/macos-arm64
          nish main.ts --link dist/macos-x86_64/hello --target x86_64-apple-darwin
          nish main.ts --link dist/macos-arm64/hello --target aarch64-apple-darwin
          # Stops here if a binary is not for the architecture its name says.
          lipo dist/macos-x86_64/hello -verify_arch x86_64
          lipo dist/macos-arm64/hello -verify_arch arm64
      - name: Archive
        run: |
          mkdir release
          tar -czf release/hello-macos-x86_64.tar.gz -C dist/macos-x86_64 hello
          tar -czf release/hello-macos-arm64.tar.gz -C dist/macos-arm64 hello
          cd release
          shasum -a 256 *.tar.gz > SHA256SUMS-macos
      - uses: actions/attest-build-provenance@4d101475d8b20a2381f78447822ac1eab6504dd8 # v4.2.2
        with:
          subject-checksums: release/SHA256SUMS-macos
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: macos
          path: release/
          if-no-files-found: error

  publish:
    needs: [linux, macos]
    runs-on: ubuntu-24.04
    permissions:
      contents: write
    steps:
      - uses: actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333 # v8.0.2
        with:
          path: release
          merge-multiple: true
      - name: Publish
        env:
          GH_TOKEN: ${{ github.token }}
          GH_REPO: ${{ github.repository }}
        run: gh release create "$GITHUB_REF_NAME" --verify-tag --generate-notes release/*
```

Push a tag to run it:

```sh
git tag v1.0.0
git push origin v1.0.0
```

The `publish` job waits for both builds, so a build that fails publishes
nothing. The release it creates holds four archives and two lists of sums:

| File | Runs on |
| --- | --- |
| `hello-linux-x86_64.tar.gz` | Linux on x86-64 |
| `hello-linux-arm64.tar.gz` | Linux on ARM64 |
| `hello-macos-x86_64.tar.gz` | an Intel Mac |
| `hello-macos-arm64.tar.gz` | an Apple silicon Mac |
| `SHA256SUMS-linux`, `SHA256SUMS-macos` | the sums of the archives above |

`NISH_SYSROOT` and the two `-arm64-cross` packages are what the ARM64 Linux
build needs; [Cross-compiling](cross-compiling.md#what-you-need) explains them.

The `macos` job needs a Nish release newer than 0.75.0. On a Mac, 0.75.0 builds
both binaries for the runner's own architecture, and the `lipo` lines in
`Build` then fail the job. `npm install -g nish` installs the latest Nish. To
build every release with the same compiler, name a version newer than 0.75.0
(`nish@<version>`).

## Checking a download

With an archive and its list of sums in one directory:

```sh
sha256sum --check --ignore-missing SHA256SUMS-linux       # on Linux
shasum -a 256 --check --ignore-missing SHA256SUMS-macos   # on macOS
```

The sums show that a file arrived whole. The attestation shows where it came
from: the [GitHub CLI](https://cli.github.com/) checks that a workflow in your
repository built this exact file.

```sh
gh attestation verify hello-linux-x86_64.tar.gz --repo you/your-app
```

GitHub's
[page on artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations)
says which plans and repositories can make them. Where yours cannot, delete the
two `attest-build-provenance` steps.

## Which Linux systems it runs on

The Linux binaries use the system's glibc, and need one new enough for the
functions they call. The version on the machine that built them is enough: 2.39
on `ubuntu-24.04`. To see the oldest that has every function a binary uses:

```sh
readelf -V hello | grep -o 'GLIBC_[0-9.]*' | sort -Vu | tail -n 1
```

`nish` has no musl target and links no static binary, so this recipe makes
nothing for Alpine Linux.

## Which macOS versions it runs on

The macOS binaries are built for the macOS version of the runner's SDK, and an
older macOS may not run them. `macos-latest` moves to a newer version over time.

## One file for both Macs

`lipo` joins the two macOS binaries into a universal one, which runs on either
kind of Mac. Add these lines to the `macos` job's `Archive` step, before
`cd release`, so that the list of sums covers the new archive too:

```sh
mkdir dist/macos-universal
lipo -create -output dist/macos-universal/hello dist/macos-x86_64/hello dist/macos-arm64/hello
tar -czf release/hello-macos-universal.tar.gz -C dist/macos-universal hello
```

The release then has a fifth archive, `hello-macos-universal.tar.gz`. Like the
others, it unpacks to `hello`.

The workflow does not sign the macOS binaries with a Developer ID or notarize
them, so macOS may refuse to open one that was downloaded with a browser.
