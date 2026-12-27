// Copies new daily fingerprints into this repository. Stops, changing nothing, if a day already copied has changed or gone.
//   node update.mjs https://SITE/v1/fingerprints.txt
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const lines = (text) => text.split(/\r?\n/).filter((l) => l.trim() !== "");

/** The days we lack. Throws unless our copy is exactly the start of what the service says now. */
export function missing(ours, theirs) {
  const mine = lines(ours), now = lines(theirs);
  const odd = now.find((l) => !/^\d{4}-\d{2}-\d{2} [1-9]\d* [0-9a-f]{64}$/.test(l));
  if (odd !== undefined) throw new Error(`The service sent something that is not a fingerprint: ${JSON.stringify(odd.slice(0, 80))}`);
  mine.forEach((line, i) => {
    if (now[i] !== line) throw new Error(`HISTORY CHANGED. We copied "${line}" but the service now says "${now[i] ?? "nothing"}".`);
  });
  const all = now.map((l) => l.slice(0, 10));
  if (all.some((day, i) => i > 0 && day <= all[i - 1])) throw new Error("The days are out of order.");
  return now.slice(mine.length);
}

/** Writes the full list, and one small file per day for the timestamp to cover. Returns how many days were new. */
export function save(folder, theirs) {
  const list = join(folder, "fingerprints.txt"), days = join(folder, "days");
  const ours = existsSync(list) ? readFileSync(list, "utf8") : "", added = missing(ours, theirs);
  mkdirSync(days, { recursive: true });
  // The day files first: if this stops halfway, the next run finds the list still short and writes them again.
  for (const line of added) writeFileSync(join(days, `${line.slice(0, 10)}.txt`), line + "\n");
  if (added.length > 0) writeFileSync(list, [...lines(ours), ...added].join("\n") + "\n");
  return added.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const response = await fetch(process.argv[2], { signal: AbortSignal.timeout(30_000), redirect: "error" });
    if (!response.ok) throw new Error(`The service answered ${response.status}.`);
    console.log(`${save(".", await response.text())} new days`);
  } catch (error) {
    console.error(`::error::${error.message}`);
    process.exitCode = 1;
  }
}
