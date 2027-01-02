/** What the block reads out of TypeScript and JavaScript: declarations, object literals and imports. */
import path from "node:path"
import ts from "typescript"

const parse = (file, text) =>
  file.endsWith(".json")
    ? ts.parseJsonText(file, text)
    : ts.createSourceFile(
        file,
        text,
        ts.ScriptTarget.Latest,
        true,
        file.endsWith(".js") ? ts.ScriptKind.JS : undefined
      )

const boundNames = (name) =>
  ts.isIdentifier(name)
    ? [name.text]
    : name.elements.flatMap((element) => (ts.isOmittedExpression(element) ? [] : boundNames(element.name)))

const namesOf = (statement) => {
  if (ts.isVariableStatement(statement)) {
    return statement.declarationList.declarations.flatMap((declaration) => boundNames(declaration.name))
  }
  return statement.name === undefined ? [] : [statement.name.text]
}

const isExported = (statement) =>
  ts.canHaveModifiers(statement) &&
  (ts.getModifiers(statement) ?? []).some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)

/** The names a declaration reads. The `b` of `a.b` and of `{ b: 1 }` is a field, not a name of the file. */
const namesUsed = (node) => {
  const used = new Set()
  const visit = (child) => {
    if (ts.isIdentifier(child)) {
      const { parent } = child
      const isField =
        (ts.isPropertyAccessExpression(parent) || ts.isPropertyAssignment(parent)) && parent.name === child
      if (!isField) {
        used.add(child.text)
      }
    }
    ts.forEachChild(child, visit)
  }
  visit(node)
  return used
}

/** The top-level declarations of a file, without the comment above each, and the names it imports. */
export const readModule = (file, text) => {
  const source = parse(file, text)
  const declarations = []
  const imports = new Map()
  for (const statement of source.statements) {
    if (ts.isImportDeclaration(statement)) {
      const named = statement.importClause?.namedBindings
      for (const element of named !== undefined && ts.isNamedImports(named) ? named.elements : []) {
        imports.set(element.name.text, {
          name: (element.propertyName ?? element.name).text,
          text: `import { ${element.getText(source)} } from ${statement.moduleSpecifier.getText(source)}`,
        })
      }
      continue
    }
    const names = namesOf(statement)
    if (names.length > 0) {
      const span = { start: statement.getStart(source), end: statement.end }
      declarations.push({
        names,
        exported: isExported(statement),
        uses: namesUsed(statement),
        text: text.slice(span.start, span.end),
        span,
      })
    }
  }
  return { declarations, imports }
}

/**
 * The lines of `text` that hold nothing but the code in `spans`, commas aside.
 * A line that also holds something else would take that something to a section
 * that does not show it, so it is not one of them.
 */
export const linesInside = (text, spans) => {
  const inside = new Set()
  let start = 0
  for (const [i, line] of text.split("\n").entries()) {
    let isInside = true
    let isTouched = false
    for (let at = start; at < start + line.length; at++) {
      const isCovered = spans.some((span) => at >= span.start && at < span.end)
      isTouched ||= isCovered
      isInside &&= isCovered || /[\s,]/.test(text[at])
    }
    const isBlankWithin = line.trim() === "" && spans.some((span) => start >= span.start && start < span.end)
    if (isInside && (isTouched || isBlankWithin)) {
      inside.add(i + 1)
    }
    start += line.length + 1
  }
  return inside
}

const isComment = (node) =>
  node.kind >= ts.SyntaxKind.FirstJSDocNode && node.kind <= ts.SyntaxKind.LastJSDocNode

/** The lines of a file that hold code, so not those with only a comment or nothing on them. */
export const codeLines = (file, text) => {
  const source = parse(file, text)
  const isCode = new Uint8Array(text.length)
  const visit = (node) => {
    const children = node.getChildren(source)
    if (children.length === 0) {
      isCode.fill(1, node.getStart(source), node.end)
    }
    for (const child of children.filter((c) => !isComment(c))) {
      visit(child)
    }
  }
  visit(source)
  const lines = new Set()
  let start = 0
  for (const [i, line] of text.split("\n").entries()) {
    if (isCode.subarray(start, start + line.length).includes(1)) {
      lines.add(i + 1)
    }
    start += line.length + 1
  }
  return lines
}

const plainValue = (node) => {
  if (ts.isStringLiteralLike(node)) {
    return node.text
  }
  return ts.isNumericLiteral(node) ? Number(node.text) : undefined
}

/**
 * Every object literal of a file whose fields are all written `name: value`, as
 * `{ span, fields }`. A value that is not a plain string or number is undefined.
 */
export const objectLiterals = (file, text) => {
  const source = parse(file, text)
  const found = []
  const visit = (node) => {
    if (ts.isObjectLiteralExpression(node) && node.properties.every((p) => p.name !== undefined)) {
      const fields = node.properties.map((property) => [
        property.name.text,
        ts.isPropertyAssignment(property) ? plainValue(property.initializer) : undefined,
      ])
      found.push({ span: { start: node.getStart(source), end: node.end }, fields: new Map(fields) })
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return found
}

/**
 * Which files of a tree each file imports. `files` is every path there is, and
 * `read` gives a path's text. Answers a function from one path to everything it
 * reaches, itself included.
 */
export const importGraph = (files, read) => {
  const known = new Set(files)
  const edges = new Map()
  const importsOf = (file) => {
    if (!edges.has(file)) {
      const specifiers = ts.preProcessFile(read(file), true, true).importedFiles.map((i) => i.fileName)
      const targets = specifiers.flatMap((specifier) => {
        const target = specifier.startsWith("nish/")
          ? `std/${specifier.slice(5)}`
          : specifier.startsWith(".")
            ? path.posix.join(path.posix.dirname(file), specifier)
            : undefined
        return target === undefined ? [] : [target, `${target}.ts`, target.replace(/\.js$/, ".ts")]
      })
      edges.set(
        file,
        targets.filter((target) => known.has(target))
      )
    }
    return edges.get(file)
  }
  return (file) => {
    const reached = new Set([file])
    for (const next of reached) {
      for (const target of importsOf(next)) {
        reached.add(target)
      }
    }
    return reached
  }
}
