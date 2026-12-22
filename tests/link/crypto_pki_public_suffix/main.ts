// `isPublicSuffix` of `nish/crypto/public-suffix`: a rule of each kind the
// Public Suffix List has, the implicit rule for a top-level domain, a name of
// the PRIVATE section, which the module leaves out, and names that are none.
import { isPublicSuffix } from "nish/crypto/public-suffix"
import { Suite } from "nish/testing"

export const main = (): i32 => {
  const s = new Suite("public suffix")
  s.ok("a rule of two labels", isPublicSuffix("co.uk"))
  s.ok("a rule of three labels", isPublicSuffix("chuo.chiba.jp"))
  s.ok("not a name below a rule", !isPublicSuffix("example.co.uk"))
  s.ok("not a sibling of a rule", !isPublicSuffix("example.uk"))
  s.ok("not the end of a rule's label", !isPublicSuffix("o.uk"))
  s.ok("not the start of a rule's label", !isPublicSuffix("c.uk"))
  s.ok("a top-level domain", isPublicSuffix("com"))
  s.ok("one the list does not have", isPublicSuffix("nosuchtld"))
  s.ok("a label under a wildcard rule", isPublicSuffix("anything.ck"))
  s.ok("not an exception to it", !isPublicSuffix("www.ck"))
  s.ok("not two labels under it", !isPublicSuffix("a.anything.ck"))
  s.ok("not a wildcard rule's own parent", !isPublicSuffix("kobe.jp"))
  s.ok("a rule in punycode", isPublicSuffix("xn--55qx5d.cn"))
  s.ok("without case", isPublicSuffix("Co.UK"))
  s.ok("with a trailing dot", isPublicSuffix("co.uk."))
  s.ok("not with two", !isPublicSuffix("co.uk.."))
  s.ok("not with a leading dot", !isPublicSuffix(".uk") && !isPublicSuffix(".ck"))
  s.ok("not the empty name", !isPublicSuffix(""))
  s.ok("not a dot", !isPublicSuffix("."))
  s.ok("not a name of the PRIVATE section", !isPublicSuffix("s3.amazonaws.com"))
  s.ok("not the table's own separators", !isPublicSuffix("co,gov.uk") && !isPublicSuffix("!www.ck") && !isPublicSuffix("*.ck"))
  return s.done()
}
