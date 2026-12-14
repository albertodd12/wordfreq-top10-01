// Top-10 word frequency: one pass over the text, words are maximal
// runs of a-z (every other byte is whitespace in these tests), counted in
// a Map so words like "constructor" and hash-colliding pairs stay distinct.
// Only the best ten are kept, ordered by count descending then word
// ascending in byte order; ties at the tenth place go to the earlier word.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const name = readdirSync(inDir).filter((x) => x.endsWith(".in")).sort()[0]!;
const buf = readFileSync(join(inDir, name));

// Decode once as latin1 (byte-for-byte for ASCII) and slice words out of
// the string: measured faster than slicing the Buffer word by word.
const text = buf.toString("latin1");
const counts = new Map<string, number>();
let start = -1;
for (let i = 0; i <= text.length; i++) {
  const b = i < text.length ? text.charCodeAt(i) : 0;
  if (b >= 97 && b <= 122) {
    if (start < 0) start = i;
  } else if (start >= 0) {
    const word = text.slice(start, i);
    counts.set(word, (counts.get(word) ?? 0) + 1);
    start = -1;
  }
}

// Keep the best ten as we walk the map: most distinct words are rejected
// by the count check alone, without any string comparison.
const top: Array<[string, number]> = [];
for (const [word, count] of counts) {
  if (top.length === 10) {
    const last = top[9]!;
    if (count < last[1] || (count === last[1] && word > last[0])) continue;
  }
  let i = top.length;
  while (i > 0) {
    const prev = top[i - 1]!;
    if (prev[1] > count || (prev[1] === count && prev[0] < word)) break;
    i--;
  }
  top.splice(i, 0, [word, count]);
  if (top.length > 10) top.length = 10;
}

mkdirSync(outDir, { recursive: true });
const out = top.map(([word, count]) => `${word} ${count}`).join("\n");
writeFileSync(join(outDir, name.slice(0, -3) + ".out"), out === "" ? "" : out + "\n");
