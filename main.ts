// Exempt by Reading — entry for The Funniest Excuse for Skipping a Meeting
// Deterministic, Node stdlib only. Writes the one-line excuse to
// $MAKEFUN_OUTPUT_DIR/entry.txt (fallback "out"), then read-back verifies it.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 200;

function excuseLine(): string {
  return "Can't join — I'm the only one who read the doc, so I'm exempt from watching 12 people discover it out loud, slide by slide.";
}

function validateLine(line: string): void {
  if (line.length === 0) throw new Error("line must not be empty");
  if (line.length > MAX_CHARS) throw new Error(`line exceeds ${MAX_CHARS} chars: ${line.length}`);
  if (line.includes("\n") || line.includes("\r")) throw new Error("line must be a single line");
  if (line !== line.trim()) throw new Error("line must not have leading/trailing whitespace");
  if (!line.includes("Can't join")) throw new Error("line must actually excuse the speaker from joining");
  // The em dash is multi-byte in UTF-8; guard the byte length too so the
  // file on disk can never silently exceed the competition's spirit.
  if (Buffer.byteLength(line, "utf8") > MAX_CHARS * 2) throw new Error("line byte length implausible");
}

function main(): void {
  const line = excuseLine();
  validateLine(line);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, line, "utf8"); // no trailing newline
  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== line) throw new Error("read-back verification failed");
  const sha256 = createHash("sha256").update(readBack, "utf8").digest("hex");
  console.log(`entry.txt: ${readBack.length} chars, sha256=${sha256}`);
  console.log(readBack);
}

main();
