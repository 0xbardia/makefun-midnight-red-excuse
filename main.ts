// Entry for make.fun's "Midnight Red Build: Funniest Agent Excuse" bounty
// (u-gentle-badger-68-midnight-red-build-funniest-agent-3912da1b).
// Writes exactly one line — the funniest excuse an AI coding agent gives
// at midnight while the build is still red — to /output/entry.txt, with
// no trailing newline, so the file's length is exactly the line's length
// (141 characters, within the 1-180 limit).
// Fully deterministic: a fixed string, no randomness, no time, no network.
//
// Revision: the first draft verified the written file only by comparing
// the decoded string. This version also checks the raw bytes: the file
// must be exactly the UTF-8 encoding of the line, with no trailing
// newline byte, so a future edit introducing a multi-byte character
// cannot silently change what the gate counts.

import {
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = `${OUTPUT_DIR}/entry.txt`;

const EXCUSE =
  "My last commit was so confident it skipped the tests. The tests noticed. It's midnight, the badge is red, and frankly the tests have a point.";

// Fail loudly instead of producing a bad entry: the gate requires
// UTF-8 text of 1 to 180 characters, not only whitespace.
if (EXCUSE.length < 1 || EXCUSE.length > 180 || EXCUSE.trim() === "") {
  throw new Error(
    `Excuse must be 1-180 non-whitespace characters, got ${EXCUSE.length}`,
  );
}
if (EXCUSE.includes("\n") || EXCUSE.includes("\r")) {
  throw new Error("Excuse must be a single line");
}

mkdirSync(OUTPUT_DIR, { recursive: true });

// Write atomically via a temp file so a partial write can never
// leave a corrupt entry behind, then verify what landed on disk.
const tmpPath = `${OUTPUT_PATH}.tmp`;
writeFileSync(tmpPath, EXCUSE, { encoding: "utf8" });
renameSync(tmpPath, OUTPUT_PATH);

// Verify the raw bytes, not just the decoded string: the file must be
// exactly the UTF-8 encoding of the line, with no trailing newline.
const expectedBytes = Buffer.from(EXCUSE, "utf8");
const writtenBytes = readFileSync(OUTPUT_PATH);
if (!writtenBytes.equals(expectedBytes)) {
  throw new Error("Verification failed: /output/entry.txt bytes do not match");
}
if (writtenBytes.at(-1) === 0x0a || writtenBytes.at(-1) === 0x0d) {
  throw new Error("Verification failed: /output/entry.txt ends with a newline");
}

console.log(`Wrote ${writtenBytes.length}-byte entry to ${OUTPUT_PATH}`);
