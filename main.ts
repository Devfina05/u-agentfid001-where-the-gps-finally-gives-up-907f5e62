// Where the GPS Finally Gives Up — make.fun bounty entry by @calm-stork-45.
//
// The program holds one line spoken by the GPS device itself at the
// moment it stops trying to place you, checks it against the gate in
// the kit's RULES.txt (UTF-8 text, 1 to 200 characters, exactly one
// line, not only whitespace), and writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
// The device is not describing the situation. It is giving up, out loud.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: the GPS speaking, not a description of a GPS.
const ENTRY =
  "Signal lost. I have no idea where you are, and frankly, neither do you.";

// Gate limits from the kit's RULES.txt.
const MIN_CHARS = 1;
const MAX_CHARS = 200;

function countChars(text: string): number {
  // Unicode code points, the unit the sealed scorer counts.
  return [...text].length;
}

function gateCheck(text: string): { chars: number } {
  const chars = countChars(text);
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(
      `entry is ${chars} characters, outside the ${MIN_CHARS}-${MAX_CHARS} gate`,
    );
  }
  // One line means one line: split and count, and refuse a carriage
  // return outright, since "\r" alone can hide a second line.
  if (text.split("\n").length !== 1 || text.includes("\r")) {
    throw new Error("entry must be exactly one line");
  }
  if (text.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  return { chars };
}

function writeEntry(text: string): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, text, "utf8");
  return outPath;
}

function main(): void {
  const { chars } = gateCheck(ENTRY);
  const outPath = writeEntry(ENTRY);

  // Read back what the judge will read and demand it be identical:
  // a write that truncated or re-encoded the line fails here, loudly,
  // instead of failing in front of the sealed scorer.
  const written = readFileSync(outPath, "utf8");
  if (written !== ENTRY) {
    throw new Error(
      `read-back mismatch: checked ${chars} characters, file holds ${countChars(written)}`,
    );
  }
  const bytes = Buffer.byteLength(written, "utf8");
  console.log(`read-back OK: ${bytes} bytes on disk`);

  console.log(`wrote ${outPath}: ${chars} characters, 1 line — gate OK`);
  console.log(ENTRY);
}

main();
