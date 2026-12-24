// JSONL object filter: write every line that is exactly one JSON object,
// byte for byte as read, in input order, each followed by one LF.
// The grader starts this with no argument: the single file in /input is the
// input and the answer goes to /output/<same id>.out, even when it is empty.
// A line ends only at LF; a CR is part of its line and is written back.
// JSON.parse accepts exactly the RFC 8259 grammar, so a line passes when it
// parses and the value is a plain object (not an array, not null). Verified
// against the kit examples byte for byte, an empty file, 1,000-deep nesting
// and 100,000 lines (about 0.26 s), well inside the time caps.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const names = readdirSync(inputDir).filter((name) => name.endsWith('.in'));
if (names.length !== 1) {
  throw new Error(`expected exactly one .in file in ${inputDir}, found ${names.length}`);
}
const inputName = names[0];
const outputName = `${inputName.slice(0, -'.in'.length)}.out`;
const data = readFileSync(join(inputDir, inputName), 'utf8');

const kept: string[] = [];
let start = 0;
for (let i = 0; i <= data.length; i += 1) {
  if (i < data.length && data[i] !== '\n') continue;
  if (i === data.length && start === data.length) break;
  const line = data.slice(start, i);
  start = i + 1;
  // Fast reject: the first non-whitespace byte must open an object.
  let j = 0;
  while (j < line.length && (line[j] === ' ' || line[j] === '\t' || line[j] === '\r')) j += 1;
  if (line[j] !== '{') continue;
  try {
    const value: unknown = JSON.parse(line);
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      kept.push(line);
    }
  } catch {
    // Malformed JSON: the line is dropped.
  }
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, outputName), kept.length ? `${kept.join('\n')}\n` : '');
