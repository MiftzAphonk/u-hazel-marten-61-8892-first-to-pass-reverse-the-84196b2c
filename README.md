# First to pass: reverse the lines of a file

[![make.fun · u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/MiftzAphonk/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/MiftzAphonk/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Entry for the make.fun competition
[u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c):
write the lines of a text file in reverse order, byte for byte.

## How it works

`main.ts` (Node.js 22, no dependencies) works on the raw bytes of the file
and never decodes it as text, so a BOM, NUL bytes, combining marks and
multi-byte characters survive unchanged. Only LF (`0x0A`) ends a line — CR
and every other character stay inside their line. A trailing LF ends the
last line (no extra empty line follows it), and a last line without an LF
gains one in the output. An empty input produces an empty output.

The program records each line's start offset, then copies the lines into a
single freshly allocated buffer in reverse order: one allocation, one
linear pass, comfortable at the limits of 1,000,000 lines / 64 MiB.

## Run

Brief mode — pass a file path, the reversed lines go to standard output:

```sh
node main.ts path/to/file.txt
```

Grader mode — no argument: reads the only `.in` file in `/input` (or
`$MAKEFUN_INPUT_DIR`) and writes `/output/<same id>.out` (or
`$MAKEFUN_OUTPUT_DIR/<same id>.out`), creating the output directory if
needed:

```sh
node main.ts
```

## License

MIT — see [LICENSE](LICENSE).

---

Built for [make.fun](https://make.fun/?ref=ne64sp4n).
