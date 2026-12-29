// A token file is untrusted: each file here is refused with a message that names the token,
// and none panics, or is read for longer than its size allows.
import { themeFromTokens } from 'nish/ui/tokens'
import { Suite } from 'nish/testing'

const refusal = (json: string): string => {
  const theme = themeFromTokens(json)
  return theme.isErr() ? theme.error.message : 'read'
}

// One token `t` of a type, which is all most of these files hold.
const one = (type: string, value: string): string => `{ "t": { "$type": "${type}", "$value": ${value} } }`

const color = (value: string): string => refusal(one('color', value))

const shadow = (offsetX: string, blur: string, inset: string): string =>
  refusal(one('shadow', `{ "color": "#000", "offsetX": ${offsetX}, "offsetY": "0px", "blur": ${blur}, "spread": "0px", "inset": ${inset} }`))

const themed = (group: string, name: string, type: string, value: string): string =>
  refusal(`{ "${group}": { "${name}": { "$type": "${type}", "$value": ${value} } } }`)

const repeated = (piece: string, count: i32): string => {
  const parts: string[] = []
  for (let i: i32 = 0; i < count; i += 1) {
    parts.push(piece)
  }
  return parts.join('')
}

// `count` tokens, each a reference to the one before, and `first` at the far end.
const chained = (count: i32, first: string): string => {
  const parts: string[] = [`"t0": { "$value": ${first} }`]
  for (let i: i32 = 1; i < count; i += 1) {
    parts.push(`"t${i}": { "$value": "{t${i - 1}}" }`)
  }
  return `{ "$type": "fontFamily", ${parts.join(', ')} }`
}

// `count` tokens that all refer to one name of `size` bytes.
const shared = (count: i32, size: i32): string => {
  const parts: string[] = []
  for (let i: i32 = 0; i < count; i += 1) {
    parts.push(`"t${i}": { "$value": "{long}" }`)
  }
  return `{ "$type": "fontFamily", "long": { "$value": "${repeated('a', size)}" }, ${parts.join(', ')} }`
}

// `count` tokens, each at the end of the same sixty references.
const crossed = (count: i32): string => {
  const parts: string[] = [`"c0": { "$value": "Inter" }`]
  for (let i: i32 = 1; i < 60; i += 1) {
    parts.push(`"c${i}": { "$value": "{c${i - 1}}" }`)
  }
  for (let i: i32 = 0; i < count; i += 1) {
    parts.push(`"t${i}": { "$value": "{c59}" }`)
  }
  return `{ "$type": "fontFamily", ${parts.join(', ')} }`
}

// `count` tokens that all go through one pointer, to a member with a name of `size` bytes.
const pointed = (count: i32, size: i32): string => {
  const name = repeated('a', size)
  const parts: string[] = [`"long": { "$value": { "$ref": "#/last/$value/${name}" } }`]
  for (let i: i32 = 0; i < count; i += 1) {
    parts.push(`"t${i}": { "$value": "{long}" }`)
  }
  return `{ "$type": "fontFamily", ${parts.join(', ')}, "last": { "$value": { "${name}": "Inter" } } }`
}

const wide = (count: i32): string => {
  const parts: string[] = []
  for (let i: i32 = 0; i < count; i += 1) {
    parts.push(`"m${i}": 1`)
  }
  return parts.join(', ')
}

// A file of five descriptions, each of `size` thousand bytes.
const described = (size: i32): string => {
  const text = repeated(repeated('d', 1000), size)
  const groups: string[] = []
  for (let i: i32 = 0; i < 5; i += 1) {
    groups.push(`"g${i}": { "$description": "${text}" }`)
  }
  return `{ ${groups.join(', ')} }`
}

// An array of `count` times `item`.
const listed = (item: string, count: i32): string => `[${repeated(`${item}, `, count - 1)}${item}]`

const nested = (depth: i32): string => `${repeated('{"a":', depth)}{}${repeated('}', depth)}`

const theFile = (t: Suite): void => {
  t.eqStr('no text', refusal(''), 'the token file is not JSON, or is larger or deeper than a token file can be: byte 0')
  t.eqStr('cut short', refusal('{ "a": '), 'the token file is not JSON, or is larger or deeper than a token file can be: byte 7')
  t.eqStr('not an object', refusal('[]'), 'the token file is not a JSON object')
  t.eqStr('a name twice', refusal('{ "a": {}, "a": {} }'), 'the token file gives a name twice in one object: byte 11')
  t.eqStr('sixty groups deep', refusal(nested(60)), 'read')
  t.ok('seventy groups deep', refusal(nested(70)).startsWith('the token file is not JSON, or is larger or deeper'))
  t.ok('nesting without end', refusal(nested(100000)).startsWith('the token file is not JSON, or is larger or deeper'))
  t.eqStr('an empty file', refusal('{}'), 'read')
  t.eqStr('a file under 4 MiB', refusal(described(830)), 'read')
  t.eqStr('a file past 4 MiB', refusal(described(850)), 'the token file is not JSON, or is larger or deeper than a token file can be: byte 4194304')
}

const theTree = (t: Suite): void => {
  t.eqStr('a value outside a token', refusal('{ "a": { "b": 3 } }'), 'a.b: is neither a token, an object with a $value, nor a group of tokens')
  t.eqStr('$extends', refusal('{ "a": { "$extends": "{b}" } }'), 'a: uses $extends, which is not read: copy the tokens of the other group in')
  t.eqStr('a name with a dot', refusal('{ "a": { "b.c": {} } }'), 'a: holds the name "b.c", and a name is not empty and has no ".", "{" or "}"')
  t.eqStr('a name with a brace', refusal('{ "{b": {} }'), 'the token file holds the name "{b", and a name is not empty and has no ".", "{" or "}"')
  t.eqStr('an empty name', refusal('{ "": {} }'), 'the token file holds the name "", and a name is not empty and has no ".", "{" or "}"')
  t.eqStr('a token in a token', refusal('{ "a": { "$value": 1, "b": {} } }'), 'a: is a token, and holds "b": a token holds no other')
  t.eqStr('a $root that is a group', refusal('{ "a": { "$root": {} } }'), 'a.$root: is a $root with no $value, and a $root is a token')
  t.eqStr('a $type that is no string', refusal('{ "a": { "$type": 3 } }'), 'a: has a $type that is not the name of a type')
  t.eqStr('a $deprecated of 3', refusal('{ "a": { "$deprecated": 3 } }'), 'a: has a $deprecated that is neither true, false nor a string')
  t.eqStr('no type anywhere', refusal('{ "a": { "$value": 1 } }'), 'a: has no $type, and neither has a group it is in')
  t.eqStr('an unknown type', refusal(one('colour', '1')), 't: has a $type the format does not define: "colour"')
  t.ok('a long path', refusal(`{ "${repeated('p', 257)}": {} }`).endsWith('pppp…: is a path of more than 256 bytes'))
}

const theReferences = (t: Suite): void => {
  const cycle = 'refers to itself, through the references it follows'
  t.eqStr('nothing at the path', refusal(one('color', '"{color.blu}"')), 't: refers to "color.blu", which is not the path of a token')
  t.eqStr('a group at the path', refusal('{ "g": { "a": { "$type": "number", "$value": 1 } }, "t": { "$value": "{g}" } }'), 't: refers to "g", which is not the path of a token')
  t.eqStr('itself', refusal(one('color', '"{t}"')), `t: ${cycle}`)
  t.eqStr('a cycle of two', refusal('{ "$type": "color", "a": { "$value": "{b}" }, "b": { "$value": "{a}" } }'), `a: ${cycle}`)
  t.eqStr('a cycle past the start', refusal('{ "$type": "color", "a": { "$value": "{b}" }, "b": { "$value": "{c}" }, "c": { "$value": "{b}" } }'), `a: ${cycle}`)
  t.eqStr('a cycle of pointers', refusal('{ "$type": "color", "a": { "$ref": "#/b" }, "b": { "$ref": "#/a" } }'), `a: ${cycle}`)
  t.eqStr('a cycle through a part', refusal(one('fontFamily', '["Inter", { "$ref": "#/t/$value/1" }]')), `t: ${cycle}`)
  t.eqStr('a pointer to its own value', refusal(one('number', '{ "$ref": "#/t/$value" }')), `t: ${cycle}`)
  t.eqStr('a pointer to another file', refusal(one('number', '{ "$ref": "b.json#/t" }')), 't: has a $ref that is not a JSON Pointer into this file, as "#/color/blue": "b.json#/t"')
  t.eqStr('a pointer that is a number', refusal(one('number', '{ "$ref": 3 }')), 't: has a $ref that is not a JSON Pointer into this file, as "#/color/blue": ""')
  t.eqStr('a pointer with a dot in a part', refusal('{ "$type": "number", "g": { "a": { "$value": 1 } }, "t": { "$value": { "$ref": "#/g.a" } } }'), 't: refers to "#/g.a", which is not the path of a token')
  t.eqStr('a pointer to an item by three digits', refusal('{ "$type": "fontFamily", "a": { "$value": ["b"] }, "t": { "$value": { "$ref": "#/a/$value/000" } } }'), 't: has a $ref to "000" of a value that has no such part')
  t.eqStr('a pointer to an item by "00"', refusal('{ "$type": "fontFamily", "a": { "$value": ["b"] }, "t": { "$value": { "$ref": "#/a/$value/00" } } }'), 't: has a $ref to "00" of a value that has no such part')
  t.eqStr('a pointer to an item by "-1"', refusal('{ "$type": "fontFamily", "a": { "$value": ["b"] }, "t": { "$value": { "$ref": "#/a/$value/-1" } } }'), 't: has a $ref to "-1" of a value that has no such part')
  t.eqStr('a pointer to no part', refusal('{ "$type": "number", "a": { "$value": 1 }, "t": { "$value": { "$ref": "#/a/$value/x" } } }'), 't: has a $ref to "x" of a value that has no such part')
  t.eqStr('an index out of range', refusal('{ "a": { "$type": "fontFamily", "$value": ["b"] }, "t": { "$type": "fontFamily", "$value": { "$ref": "#/a/$value/1" } } }'), 't: has a $ref to "1" of a value that has no such part')
  t.eqStr('sixty references', refusal(chained(60, '"Inter"')), 'read')
  t.eqStr('seventy references', refusal(chained(70, '"Inter"')), 't65: goes through too many references')
  t.eqStr('a long name shared', refusal(shared(20, 60000)), 'read')
  t.ok('a long name shared by thousands', refusal(shared(4000, 60000)).endsWith('goes through too many references'))
  t.ok('sixty references shared by thousands', refusal(crossed(18000)).endsWith('goes through too many references'))
  t.ok('a long pointer shared', refusal(pointed(20, 60000)).startsWith('last: '))
  t.ok('a long pointer shared by thousands', refusal(pointed(4000, 60000)).endsWith('goes through too many references'))
}

const theValues = (t: Suite): void => {
  const colour = 'its colour is neither "#rrggbb" nor an object with a colorSpace, which can have an alpha'
  t.eqStr('a colour name', color('"red"'), `t: ${colour}`)
  t.eqStr('five digits', color('"#12345"'), `t: ${colour}`)
  t.eqStr('four digits, whose alpha is first or last', color('"#f800"'), `t: ${colour}`)
  t.eqStr('eight digits, whose alpha is first or last', color('"#80ffff00"'), `t: ${colour}`)
  t.eqStr('a colour as a function', color('"rgba(0, 0, 0, 0.5)"'), `t: ${colour}`)
  t.eqStr('a digit that is not one', color('"#12345g"'), `t: ${colour}`)
  t.eqStr('two components', color('{ "colorSpace": "srgb", "components": [0, 0] }'), 't: its colour does not have three components')
  t.eqStr('a component over 1', color('{ "colorSpace": "srgb", "components": [0, 2, 0] }'), 't: a component of its colour is not from 0 to 1')
  t.eqStr('a component below 0', color('{ "colorSpace": "hsl", "components": [0, -1, 0] }'), 't: a component of its colour is not from 0 to 100')
  t.eqStr('a component of text', color('{ "colorSpace": "srgb", "components": [0, "all", 0] }'), 't: a component of its colour is not a number of at most a thousand million')
  t.eqStr('an alpha over 1', color('{ "colorSpace": "srgb", "components": [0, 0, 0], "alpha": 1.5 }'), 't: its alpha is not from 0 to 1')
  t.eqStr('an alpha below 0', color('{ "colorSpace": "srgb", "components": [0, 0, 0], "alpha": -0.5 }'), 't: its alpha is not from 0 to 1')
  t.eqStr('components by name', color('{ "colorSpace": "srgb", "components": { "r": 0, "g": 0, "b": 0 } }'), 't: its colour does not have three components')
  t.eqStr('an unknown space', color('{ "colorSpace": "cmyk", "components": [0, 0, 0] }'), 't: its colour has a colorSpace the format does not define: "cmyk"')
  t.eqStr('another space with no hex', color('{ "colorSpace": "oklch", "components": [0, 0, 0] }'), 't: its colour is in oklch, which is read from its hex, and it has no hex of six digits')
  t.eqStr('another space with a hex of three', color('{ "colorSpace": "oklch", "components": [0, 0, 0], "hex": "#fff" }'), 't: its colour is in oklch, which is read from its hex, and it has no hex of six digits')
  const length = 't: its value is not a number, of at most a thousand million, with the unit px or rem'
  t.eqStr('an unknown unit', refusal(one('dimension', '{ "value": 1, "unit": "em" }')), length)
  t.eqStr('a length with no unit', refusal(one('dimension', '{ "value": 16 }')), length)
  t.eqStr('a length of two numbers', refusal(one('dimension', '"1-5px"')), length)
  t.eqStr('a length of two numbers with no unit', refusal(one('dimension', '"1-5"')), length)
  t.eqStr('a length of text', refusal(one('dimension', '"0x1px"')), length)
  t.eqStr('a length of a unit alone', refusal(one('dimension', '"px"')), length)
  t.eqStr('a length past every f64', refusal(one('dimension', '{ "value": 1e999, "unit": "px" }')), 't: the value of its value is not a number of at most a thousand million')
  t.eqStr('a length past the cap in rem', refusal(one('dimension', '{ "value": 999999999, "unit": "rem" }')), length)
  t.eqStr('a duration in px', refusal(one('duration', '"1px"')), 't: its value is not a number, of at most a thousand million, with the unit ms or s')
  t.eqStr('a number of text', refusal(one('number', '"1"')), 't: its value is not a number of at most a thousand million')
  const weight = 't: its font weight is neither from 1 to 1000 nor a name the format defines'
  t.eqStr('a weight of 1001', refusal(one('fontWeight', '1001')), weight)
  t.eqStr('a weight of no name', refusal(one('fontWeight', '"Boldest"')), weight)
  t.eqStr('no family', refusal(one('fontFamily', '[]')), 't: its font family is a list of 0 names, and a list has from 1 to 16')
  t.eqStr('sixteen families', refusal(one('fontFamily', listed('"a"', 16))), 'read')
  t.eqStr('too many families', refusal(one('fontFamily', listed('"a"', 17))), 't: its font family is a list of 17 names, and a list has from 1 to 16')
  t.eqStr('a family of 3', refusal(one('fontFamily', '["a", 3]')), 't: its font family is neither a name nor a list of names')
  t.eqStr('a shadow of text', refusal(one('shadow', '"big"')), 't: its shadow is neither an object nor a list of objects')
  t.eqStr('no layers', refusal(one('shadow', '[]')), 't: its shadow has 0 layers, and a shadow has from 1 to 16')
  const layer = '{ "color": "#000", "offsetX": "0px", "offsetY": "0px", "blur": "0px", "spread": "0px" }'
  t.eqStr('sixteen layers', refusal(one('shadow', listed(layer, 16))), 'read')
  t.eqStr('too many layers', refusal(one('shadow', listed(layer, 17))), 't: its shadow has 17 layers, and a shadow has from 1 to 16')
  t.eqStr('a shadow with no offset', shadow('null', '"0px"', 'false'), 't: offsetX is not a number, of at most a thousand million, with the unit px or rem')
  t.eqStr('a blur below 0', shadow('"0px"', '"-1px"', 'false'), 't: blur is below 0')
  t.eqStr('an inset of 1', shadow('"0px"', '"0px"', '1'), 't: inset is neither true nor false')
  t.eqStr('a text style of text', refusal(one('typography', '"body"')), 't: its value is not an object')
  t.eqStr('a text style with no weight', refusal(one('typography', '{ "fontFamily": "a", "fontSize": "1px", "letterSpacing": "0px", "lineHeight": 1 }')), 't: its font weight is not a number of at most a thousand million')
  t.eqStr('a value of too many members', color(`{ ${wide(17)} }`), 't: has a value of more than 16 members')
}

const style = (family: string, size: string, spacing: string, height: string): string =>
  `{ "$type": "typography", "$value": { "fontFamily": ${family}, "fontSize": ${size}, "fontWeight": 400, "letterSpacing": ${spacing}, "lineHeight": ${height} } }`

const spaced = (size: string, spacing: string): string => refusal(`{ "t": ${style('"a"', size, spacing, '1')} }`)

const leading = (height: string): string => refusal(`{ "t": ${style('"a"', '"16px"', '0', height)} }`)

const share: string = 'is not a line height as a share of the font\'s size, such as "150%"'

const noHeight = (t: Suite, height: string): void => {
  t.eqStr(`a line height of ${height}`, refusal(one('lineHeights', height)), `t: its value ${share}`)
  t.eqStr(`a text style with a line height of ${height}`, leading(height), `t: lineHeight ${share}`)
}

const noLength = (t: Suite, type: string): void => {
  t.eqStr(`a text style with a line height that is a ${type}`, refusal(`{ "a": { "$type": "${type}", "$value": 24 }, "t": ${style('"a"', '1', '0', '"{a}"')} }`), `t: lineHeight ${share}`)
}

// A text style whose line height is `{n}`, in a file with `tokens`.
const through = (tokens: string): string => refusal(`{ ${tokens}, "t": ${style('"a"', '1', '0', '"{n}"')} }`)

const theChains = (t: Suite): void => {
  const length: string = '"d": { "$type": "dimension", "$value": 24 }'
  t.eqStr('a line height that is a number of a dimension', through(`${length}, "n": { "$type": "number", "$value": "{d}" }`), `t: lineHeight ${share}`)
  t.eqStr('a line height through a token of no type', through(`${length}, "u": { "$value": "{d}" }, "n": { "$type": "number", "$value": "{u}" }`), `t: lineHeight ${share}`)
  t.eqStr('a line height that is a dimension of a number', through('"m": { "$type": "number", "$value": 24 }, "n": { "$type": "dimension", "$value": "{m}" }'), `t: lineHeight ${share}`)
}

// What Tokens Studio documents and this reader does not take: each is refused, and none is read as something else.
const theStudio = (t: Suite): void => {
  noHeight(t, '"24"')
  noHeight(t, '"1.5"')
  noHeight(t, '"24px"')
  noHeight(t, '"1.5rem"')
  noHeight(t, '"normal"')
  noHeight(t, '"AUTO"')
  noHeight(t, '{ "value": 24, "unit": "px" }')
  t.eqStr('a line height of 24', refusal(one('lineHeights', '24')), `t: its value ${share}`)
  t.eqStr('a line height of a number token', refusal('{ "n": { "$type": "number", "$value": 24 }, "t": { "$type": "lineHeights", "$value": "{n}" } }'), `t: its value ${share}`)
  t.eqStr('a line height in the theme', refusal('{ "font": { "line-height": { "normal": { "$type": "lineHeights", "$value": "24" } } } }'), `font.line-height.normal: its value ${share}`)
  noLength(t, 'dimension')
  noLength(t, 'spacing')
  noLength(t, 'sizing')
  t.eqStr('a text style with a line height of 1.5', leading('1.5'), 'read')
  t.eqStr('a text style with a line height of nothing', leading('"{lh}"'), 't: refers to "lh", which is not the path of a token')
  t.eqStr('a text style with a line height that goes round', refusal(`{ "t": ${style('"a"', '1', '0', '"{a}"')}, "a": { "$value": "{b}" }, "b": { "$value": "{a}" } }`), 't: refers to itself, through the references it follows')
  t.eqStr('two families in one text', refusal(one('fontFamilies', '"Arial, Helvetica"')), 't: its font family has a comma in it, and several names are an array: "Arial, Helvetica"')
  t.eqStr('two families in the text of a text style', refusal(`{ "t": ${style('"Arial, Helvetica"', '1', '0', '1')} }`), 't: its font family has a comma in it, and several names are an array: "Arial, Helvetica"')
  t.eqStr('a comma in a name of a list', refusal(one('fontFamily', '["Arial, Helvetica"]')), 'read')
  const length = 'is not a number, of at most a thousand million, with the unit px or rem'
  t.eqStr('two corners', refusal(one('borderRadius', '"8px 64px"')), `t: its value ${length}`)
  t.eqStr('two corners with no unit', refusal(one('borderRadius', '"8 64"')), `t: its value ${length}`)
  t.eqStr('a space of AUTO', refusal(one('spacing', '"AUTO"')), `t: its value ${length}`)
  t.eqStr('a size in em', refusal(one('fontSizes', '"2em"')), `t: its value ${length}`)
  t.eqStr('a size of a share', refusal(one('sizing', '"50%"')), `t: its value ${length}`)
  t.eqStr('a sum', refusal('{ "a": { "$type": "spacing", "$value": "4" }, "t": { "$type": "spacing", "$value": "{a} * 2" } }'), `t: its value ${length}`)
  const number = 'is not a number of at most a thousand million'
  t.eqStr('an opacity of text', refusal(one('opacity', '"AUTO"')), `t: its value ${number}`)
  t.eqStr('an opacity past the cap', refusal(one('opacity', '"1000000001"')), `t: its value ${number}`)
  t.eqStr('a share of no digits', refusal(one('lineHeights', '"AUTO%"')), `t: its value ${number}`)
  t.eqStr('a letter spacing at the cap', spaced('"1000000000px"', '"100%"'), 'read')
  t.eqStr('a letter spacing past the cap', spaced('"1000000000px"', '"1000000000%"'), 't: letterSpacing is more than a thousand million pixels')
  t.eqStr('a letter spacing past the cap below 0', spaced('"1000000000px"', '"-101%"'), 't: letterSpacing is more than a thousand million pixels')
}

const theTheme = (t: Suite): void => {
  const clear = '{ "colorSpace": "srgb", "components": [0, 0, 0], "alpha": 0.5 }'
  t.eqStr('a length for a colour', themed('color', 'primary', 'dimension', '"1px"'), 'color.primary: names a color of the theme, and its type is dimension')
  t.eqStr('a colour seen through', themed('color', 'primary', 'color', clear), 'color.primary: is a colour of the theme, which is opaque, and its alpha is below 1')
  t.eqStr('a colour seen through, of its own', themed('color', 'brand', 'color', clear), 'read')
  t.eqStr('a space below 0', themed('space', '1', 'dimension', '"-1px"'), 'space.1: is a length of the theme, which is from 0 to 10000 pixels')
  t.eqStr('a space past the cap', themed('space', '1', 'dimension', '"10001px"'), 'space.1: is a length of the theme, which is from 0 to 10000 pixels')
  t.eqStr('a number for a radius', themed('radius', 'sm', 'number', '1'), 'radius.sm: names a dimension of the theme, and its type is number')
  t.eqStr('a length for a shadow', themed('shadow', 'sm', 'dimension', '"1px"'), 'shadow.sm: names a shadow of the theme, and its type is dimension')
  t.eqStr('a number for a weight', themed('font', 'weight', 'number', '400'), 'read')
  t.eqStr('a line height below 0', refusal('{ "font": { "line-height": { "tight": { "$type": "number", "$value": -1 } } } }'), 'font.line-height.tight: is a line height of the theme, which is not below 0')
  t.eqStr('a duration below 0', themed('duration', 'fast', 'duration', '"-1ms"'), 'duration.fast: is a duration of the theme, which is not below 0')
  t.eqStr('a length for a family', themed('font', 'family', 'dimension', '"1px"'), 'font.family: names a fontFamily of the theme, and its type is dimension')
  t.eqStr('a number for a duration', themed('duration', 'fast', 'number', '1'), 'duration.fast: names a duration of the theme, and its type is number')
}

// A terminal obeys a control character, so a message holds none that the file wrote.
const theMessages = (t: Suite): void => {
  t.eqStr('an escape in a path', refusal('{ "a\\u001b[2J": 3 }'), 'a?[2J: is neither a token, an object with a $value, nor a group of tokens')
  t.eqStr('an escape in a type', refusal(one('x\\u001b\\u007f\\u009by\\u00e9', '1')), 't: has a $type the format does not define: "x???y\u{e9}"')
  t.ok('a cut before a character', refusal(one(`a${repeated('\\u00e9', 1000)}`, '1')).endsWith('\u{e9}\u{e9}…"'))
  t.ok('a long name', refusal(one(repeated('\\u00e9', 1000), '1')).endsWith('\u{e9}\u{e9}…"'))
}

export const main = (): i32 => {
  const t = new Suite('ui tokens refused')
  theFile(t)
  theTree(t)
  theReferences(t)
  theValues(t)
  theStudio(t)
  theChains(t)
  theTheme(t)
  theMessages(t)
  return t.done()
}
