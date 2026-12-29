// First to pass: reverse the lines of a file.
//
// The whole task is byte-exact, so this program never decodes the input
// as text. Decoding would risk losing or altering bytes that must survive
// unchanged: a leading BOM (EF BB BF, U+FEFF), NUL bytes, combining marks,
// astral characters, and any other multi-byte sequence. Working on the raw
// Buffer means every byte of a line is copied verbatim; only the order of
// the lines changes.
//
// What is a line here?
//   - Only LF (0x0A) ends a line. CR (0x0D) is an ordinary byte that stays
//     inside its line, so "a\r\n" is the line "a\r" plus its LF, and a lone
//     CR in the middle of a line is untouched. The same holds for VT, FF,
//     U+0085, U+2028 and U+2029: their bytes are not 0x0A, so they never
//     split a line.
//   - A trailing LF ends the last line; it does not create an extra empty
//     line after it. So "a\n\n" is two lines ("a" and ""), not three.
//   - A last line without a trailing LF is still a line, and in the output
//     it gains an LF like every other line. So "a\nb" and "a\nb\n" both
//     give "b\na\n".
//   - An empty file has no lines and gives an empty output (which the
//     grader mode still writes to disk).
//   - "\n" is one empty line and gives "\n".
//
// Method: record the byte offset where each line starts, then copy the
// lines into one freshly allocated output Buffer in reverse order. Each
// recorded span runs from a line's start up to the next line's start, so
// it already includes that line's terminating LF; only the final line of
// a file with no trailing LF needs an LF appended. The output is therefore
// exactly the input size, or one byte longer when the input is non-empty
// and does not end in LF. One allocation and one pass of copies keeps this
// linear even at the limits (1,000,000 lines / 64 MiB): no per-line string
// conversion, no unshift/splice, no repeated reallocation, and no recursion
// (which would overflow the stack at a million lines).

// CommonJS require keeps startup lean: no ES-module detection/reparse, which
// matters on the tiny tests where Node's own start is nearly the whole run.
const { mkdirSync, readFileSync, readdirSync, writeFileSync, writeSync } = require("node:fs");
const { join } = require("node:path");

const LF = 0x0a;

/** Return a new Buffer holding the lines of `input` in reverse order. */
function reverseLines(input: Buffer): Buffer {
  const len = input.length;
  if (len === 0) {
    // No lines at all: the answer is empty (but still written by caller).
    return Buffer.alloc(0);
  }

  const hasTrailingLf = input[len - 1] === LF;

  // Collect the start offset of every line. The first line starts at 0.
  // Each LF at position p ends a line, and the next line starts at p + 1 —
  // unless that LF is the very last byte, in which case it merely ends the
  // last line and no further (empty) line follows it.
  const starts: number[] = [0];
  let pos = input.indexOf(LF, 0);
  while (pos !== -1) {
    const next = pos + 1;
    if (next < len) {
      starts.push(next);
    }
    pos = input.indexOf(LF, next);
  }

  // One allocation for the whole answer: same size as the input, plus one
  // byte for the LF the last line gains when the file does not end in LF.
  const out = Buffer.alloc(hasTrailingLf ? len : len + 1);
  let written = 0;

  // Copy lines back to front. Line i spans [starts[i], starts[i + 1]) —
  // that span includes its terminating LF — except the last line, which
  // spans to the end of the input.
  for (let i = starts.length - 1; i >= 0; i--) {
    const start = starts[i];
    const end = i + 1 < starts.length ? starts[i + 1] : len;
    input.copy(out, written, start, end);
    written += end - start;
    if (i === starts.length - 1 && !hasTrailingLf) {
      // The original last line had no LF; give it one in the output.
      // Every other line already carries its LF inside its span.
      out[written] = LF;
      written += 1;
    }
  }

  return out;
}

function main(): void {
  const argPath = process.argv[2];

  if (argPath !== undefined) {
    // Brief mode: the path is given as the first argument and the result
    // goes to standard output. writeSync writes the raw bytes and returns
    // only once they are out, so nothing is lost to an early exit.
    const input = readFileSync(argPath);
    const output = reverseLines(input);
    if (output.length > 0) {
      writeSync(1, output);
    }
    return;
  }

  // Grader mode: no argument. Read the only .in file in the input
  // directory and write /output/<same id>.out. The directories come from
  // MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR when set (local grading hands
  // them over that way), defaulting to /input and /output.
  const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

  const inFiles = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();
  if (inFiles.length === 0) {
    throw new Error(`no .in file found in ${inputDir}`);
  }
  const inName = inFiles[0];
  const id = inName.slice(0, -".in".length);

  const input = readFileSync(join(inputDir, inName));
  const output = reverseLines(input);

  // Create the output directory if needed, then write synchronously so the
  // answer is fully on disk before the program ends. An empty input still
  // produces an (empty) output file.
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, `${id}.out`), output);
}

main();
