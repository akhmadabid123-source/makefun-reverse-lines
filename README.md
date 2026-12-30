# makefun-reverse-lines

![Node 22](https://img.shields.io/badge/node-22-339933)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)
![make.fun first-to-pass](https://img.shields.io/badge/make.fun-first--to--pass-orange)

Entry for the make.fun bounty **"First to pass: reverse the lines of a
file"** (`u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c`):
write a Node 22 program that reads a text file and writes the same text
with its lines in reverse order — byte for byte, because a single wrong
byte fails a test.

## How it works

`main.ts` never decodes the file as text. It reads the whole input as a
`Buffer` and treats exactly one byte as special: LF (`0x0A`), the only
byte that ends a line. Everything else is line content and is copied
back exactly where it was:

- a CR before an LF, in the middle of a line, or alone on a line stays;
  CRLF is never normalized, and every newline the program adds is a
  plain LF;
- vertical tab, form feed, U+0085, U+2028 and U+2029 do not end lines;
- spaces and tabs at both ends of a line, blank lines, empty lines
  anywhere, control characters including NUL, combining marks,
  characters outside the basic plane, and U+FEFF — also as the file's
  first character — all survive untouched, because no `TextDecoder`,
  `readline`, trim or normalization ever sees them;
- a newline at the end of the file ends its last line, so no phantom
  empty line follows it; a last line with no newline is a line all the
  same and gets one in the output; an empty input produces an empty
  output file. The answer is as long as the input, or one byte longer
  when the input has no newline at its end.

Algorithm: one pass with `Buffer.indexOf` (a native memchr) records
where each line starts in an `Int32Array`; the output buffer is
allocated once at its final size; lines are copied into it back to
front, each followed by LF; the answer is written with a single
`writeFileSync`, so it is fully on disk before the program ends.
Linear time and one write keep the largest case (1,000,000 lines,
10,000,000 bytes) and the 999,996-empty-lines case far inside their
time caps, with no recursion and no per-line allocation.

## Contract

- Grader: `node main.ts` with no argument reads the only file in
  `/input` (`<id>.in`) and writes `/output/<id>.out`.
- Brief: `node main.ts <path>` writes the reversed lines to standard
  output.

Node.js 22 standard library only; no dependencies.

## License

MIT — see [LICENSE](LICENSE).
