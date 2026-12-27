/* Nish runtime, the macOS Keychain's roots: what the system, admin and user
 * trust settings say about each certificate, for `nish/crypto/pki-roots-host`
 * on macOS (docs/security/crypto-pki.md, PKI-R7).
 *
 * A translation unit of its own because it is the one that needs Apple's
 * Security and CoreFoundation frameworks: scripts/build.sh compiles it into,
 * and names the two frameworks for, only a program whose IR declares
 * `@nishpki_trust_read`, as it selects runtime-async.c. It is in
 * src/driver/run-cache.ts's `runtimeUnits()` too, since `--runtime-objects`
 * compiles it with the rest. Off macOS the file is empty.
 *
 * It asks Security.framework in this process rather than running
 * `/usr/bin/security`, which lists certificates without their trust settings.
 * Reading the settings prompts nobody; only changing them does. */
#ifdef __APPLE__
#include <CoreFoundation/CoreFoundation.h>
#include <Security/Security.h>
#include <stdint.h>
#include <string.h>

/* The cap on what `nishpki_trust_read` answers, as `NISHPKI_STORE_MAX` caps
   the Windows store in runtime-os.c (PKI-R10). It also keeps a record's
   length inside three bytes. */
#define NISHPKI_TRUST_MAX ((uint64_t)16777216)

/* A record's first byte, and `NISHPKI_SILENT` for a certificate that gets no
   record because no setting says anything about it for TLS. */
enum { NISHPKI_TRUSTED = 0, NISHPKI_DENIED = 1, NISHPKI_SILENT = 2 };

/* Whether a setting made for `policy` covers a TLS server's certificate: 1
   when it does, as one with no policy does, 0 when it does not, and -1 when
   the policy cannot be read. */
static int nishpki_policy_is_ssl(CFTypeRef policy) {
  if (policy == NULL) return 1;
  if (CFGetTypeID(policy) != SecPolicyGetTypeID()) return -1;
  CFDictionaryRef props = SecPolicyCopyProperties((SecPolicyRef)policy);
  if (props == NULL) return -1;
  CFTypeRef oid = CFDictionaryGetValue(props, kSecPolicyOid);
  int ssl = oid == NULL ? -1 : CFEqual(oid, kSecPolicyAppleSSL) != 0;
  CFRelease(props);
  return ssl;
}

/* Whether `cert` names itself as its issuer. A certificate that does not is
   an anchor only when its setting is TrustAsRoot. */
static int nishpki_self_issued(SecCertificateRef cert) {
  CFDataRef subject = SecCertificateCopyNormalizedSubjectSequence(cert);
  CFDataRef issuer = SecCertificateCopyNormalizedIssuerSequence(cert);
  int same = subject != NULL && issuer != NULL && CFEqual(subject, issuer);
  if (subject != NULL) CFRelease(subject);
  if (issuer != NULL) CFRelease(issuer);
  return same;
}

/* What `domain` says about `cert` for TLS. A setting for another policy, such
   as mail, says nothing here, a deny included. Of the rest a deny counts
   however it is narrowed, to one application, host name or key usage, and
   wins over a trust in the same list; a trust counts only when nothing
   narrows it, because the caller's list of roots has nowhere to keep the
   condition. What cannot be
   read counts against the certificate: settings, one of them or a result as a
   deny, and a policy as one that covers TLS for a deny and not for a trust. */
static int nishpki_verdict(SecCertificateRef cert, SecTrustSettingsDomain domain) {
  CFArrayRef settings = NULL;
  OSStatus err = SecTrustSettingsCopyTrustSettings(cert, domain, &settings);
  if (err == errSecItemNotFound || err == errSecNoTrustSettings) return NISHPKI_SILENT;
  if (err != errSecSuccess || settings == NULL) return NISHPKI_DENIED;
  int32_t anchor = nishpki_self_issued(cert) ? kSecTrustSettingsResultTrustRoot
                                             : kSecTrustSettingsResultTrustAsRoot;
  CFIndex count = CFArrayGetCount(settings);
  /* An empty list means "always trust this root". */
  int verdict =
      count == 0 && anchor == kSecTrustSettingsResultTrustRoot ? NISHPKI_TRUSTED : NISHPKI_SILENT;
  for (CFIndex i = 0; i < count; i++) {
    CFTypeRef entry = CFArrayGetValueAtIndex(settings, i);
    if (entry == NULL || CFGetTypeID(entry) != CFDictionaryGetTypeID()) {
      verdict = NISHPKI_DENIED;
      break;
    }
    CFDictionaryRef one = (CFDictionaryRef)entry;
    int ssl = nishpki_policy_is_ssl(CFDictionaryGetValue(one, kSecTrustSettingsPolicy));
    if (ssl == 0) continue;
    /* A setting with no result is TrustRoot. */
    int32_t result = kSecTrustSettingsResultTrustRoot;
    CFTypeRef number = CFDictionaryGetValue(one, kSecTrustSettingsResult);
    if (number != NULL && (CFGetTypeID(number) != CFNumberGetTypeID() ||
                           !CFNumberGetValue((CFNumberRef)number, kCFNumberSInt32Type, &result))) {
      result = kSecTrustSettingsResultDeny;
    }
    if (result == kSecTrustSettingsResultDeny) {
      verdict = NISHPKI_DENIED;
      break;
    }
    if (ssl == 1 && result == anchor &&
        !CFDictionaryContainsKey(one, kSecTrustSettingsApplication) &&
        !CFDictionaryContainsKey(one, kSecTrustSettingsPolicyString) &&
        !CFDictionaryContainsKey(one, kSecTrustSettingsKeyUsage)) {
      verdict = NISHPKI_TRUSTED;
    }
  }
  CFRelease(settings);
  return verdict;
}

/* Appends one record at `*need` when it fits in `n`, and counts it either way. */
static void nishpki_record(uint8_t *buf, uint64_t n, uint64_t *need, int kind, const uint8_t *der,
                           uint64_t len) {
  uint64_t at = *need;
  *need = at + 4 + len;
  if (buf == NULL || *need > n) return;
  buf[at] = (uint8_t)kind;
  buf[at + 1] = (uint8_t)(len >> 16);
  buf[at + 2] = (uint8_t)(len >> 8);
  buf[at + 3] = (uint8_t)len;
  if (len > 0) memcpy(buf + at + 4, der, (size_t)len);
}

/* The certificates the system, admin and user trust settings decide for TLS,
   in that order, each as one byte (`NISHPKI_TRUSTED` or `NISHPKI_DENIED`),
   its length in three big-endian bytes and its DER. One that two domains
   decide has two records. A certificate the system domain holds with no
   setting for TLS is trusted, as macOS treats it; in the other two it is
   left out. A domain that could not be listed, and a certificate whose DER
   could not be copied, is a trusted record of length 0, which no parser takes
   for a root, so the caller counts it as skipped: with no DER there is nothing
   to deny.
   It answers the bytes all of them need, and `buf` holds them only when that
   is at most `n`; past `NISHPKI_TRUST_MAX` it answers -27 (EFBIG). */
int32_t nishpki_trust_read(uint8_t *buf, uint64_t n) {
  static const SecTrustSettingsDomain domains[3] = {
      kSecTrustSettingsDomainSystem, kSecTrustSettingsDomainAdmin, kSecTrustSettingsDomainUser};
  uint64_t need = 0;
  for (int d = 0; d < 3; d++) {
    CFArrayRef certs = NULL;
    OSStatus err = SecTrustSettingsCopyCertificates(domains[d], &certs);
    if (err == errSecNoTrustSettings) continue;
    if (err != errSecSuccess || certs == NULL) {
      nishpki_record(buf, n, &need, NISHPKI_TRUSTED, NULL, 0);
      continue;
    }
    CFIndex count = CFArrayGetCount(certs);
    for (CFIndex i = 0; i < count && need <= NISHPKI_TRUST_MAX; i++) {
      SecCertificateRef cert = (SecCertificateRef)CFArrayGetValueAtIndex(certs, i);
      int verdict = nishpki_verdict(cert, domains[d]);
      if (verdict == NISHPKI_SILENT) {
        if (domains[d] != kSecTrustSettingsDomainSystem) continue;
        verdict = NISHPKI_TRUSTED;
      }
      CFDataRef der = SecCertificateCopyData(cert);
      if (der == NULL) {
        nishpki_record(buf, n, &need, NISHPKI_TRUSTED, NULL, 0);
        continue;
      }
      nishpki_record(buf, n, &need, verdict, CFDataGetBytePtr(der), (uint64_t)CFDataGetLength(der));
      CFRelease(der);
    }
    CFRelease(certs);
  }
  return need > NISHPKI_TRUST_MAX ? -27 : (int32_t)need;
}
#else
/* ISO C wants one declaration in a translation unit. */
typedef int nishpki_trust_unit;
#endif
