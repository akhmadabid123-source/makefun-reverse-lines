// makefun-reverse-lines — reverse the lines of a file, byte for byte.
//
// Only LF (0x0A) ends a line. Every other byte — CR, NUL, a leading BOM,
// Unicode line separators, spaces and tabs at either end of a line — is
// line content and is copied back exactly where it was. The file is never
// decoded as text, so nothing can be repaired, trimmed, normalized or
// dropped, and no multi-byte character can be cut in two.
//
// A newline at the end of the file ends its last line; no empty line
// follows it. A last line with no newline is a line all the same and gets
// one in the output. An empty input produces an empty output. The answer
// is therefore as long as the input, or one byte longer when the input
// has no newline at its end.
//
// Grader contract: started with no argument, reads the only file in
// /input (<id>.in) and writes /output/<id>.out. Brief contract: given a
// path as the first argument, writes the result to standard output.
//
// One pass to find where each line starts (Buffer.indexOf is a native
// memchr), one preallocated output buffer, lines copied back to front,
// one synchronous write. Linear time, no recursion, no per-line buffers.

const fs = require("node:fs");
const path = require("node:path");

const LF = 0x0a;

function reversedLines(input) {
  const n = input.length;
  if (n === 0) return Buffer.alloc(0);

  const endsWithLf = input[n - 1] === LF;

  // Count lines first so the offset table is allocated exactly once.
  // Lines = number of LFs, plus one for a final line with no newline.
  let lineCount = endsWithLf ? 0 : 1;
  for (let i = input.indexOf(LF); i !== -1; i = input.indexOf(LF, i + 1)) {
    lineCount++;
  }

  // starts[k] = offset of line k; starts[lineCount] = n (sentinel), so
  // line k spans [starts[k], starts[k + 1] - 1) when it was LF-terminated
  // in the input, and the final unterminated line spans to n.
  const starts = new Int32Array(lineCount + 1);
  let k = 0;
  starts[0] = 0;
  for (let i = input.indexOf(LF); i !== -1; i = input.indexOf(LF, i + 1)) {
    k++;
    if (k < lineCount) starts[k] = i + 1;
  }
  starts[lineCount] = n;

  const out = Buffer.alloc(endsWithLf ? n : n + 1);
  let pos = 0;
  for (let line = lineCount - 1; line >= 0; line--) {
    const start = starts[line];
    // Every line except a final unterminated one was followed by an LF
    // in the input, which is not part of the line.
    const end =
      line === lineCount - 1 && !endsWithLf ? n : starts[line + 1] - 1;
    if (end > start) {
      input.copy(out, pos, start, end);
      pos += end - start;
    }
    out[pos++] = LF;
  }
  return out;
}

function main() {
  const argPath = process.argv[2];
  if (argPath) {
    const input = fs.readFileSync(argPath);
    fs.writeSync(1, reversedLines(input));
    return;
  }
  const inputDir = "/input";
  const names = fs.readdirSync(inputDir).filter((name) => name.endsWith(".in"));
  const name = names.length === 1 ? names[0] : fs.readdirSync(inputDir)[0];
  const id = name.endsWith(".in") ? name.slice(0, -3) : name;
  const input = fs.readFileSync(path.join(inputDir, name));
  const output = reversedLines(input);
  fs.mkdirSync("/output", { recursive: true });
  fs.writeFileSync(path.join("/output", id + ".out"), output);
}

main();
