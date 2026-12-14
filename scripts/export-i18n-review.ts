import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { en, dictionaries } from "../src/lib/i18n/dictionary";

const expectedSame = new Set([
  "header.demo",
  "report.phonePlaceholder",
  "issue.dun",
  "response.status",
]);

function csv(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

const keys = Object.keys(en) as Array<keyof typeof en>;
const rows = keys.map((key) => {
  const ms = dictionaries.ms[key] ?? en[key];
  const zh = dictionaries.zh[key] ?? en[key];
  const notes = [
    ms === en[key] && !expectedSame.has(key) ? "BM same as EN" : "",
    zh === en[key] && !expectedSame.has(key) ? "ZH same as EN" : "",
    expectedSame.has(key) ? "Intentionally same" : "",
  ]
    .filter(Boolean)
    .join("; ");
  return [key, en[key], ms, zh, notes].map(csv).join(",");
});

const output = resolve("docs/research/i18n-review.csv");
mkdirSync(dirname(output), { recursive: true });
writeFileSync(
  output,
  [
    ["key", "english", "bahasa_melayu", "chinese_simplified", "review_note"]
      .map(csv)
      .join(","),
    ...rows,
  ].join("\n"),
  "utf8",
);

console.log(`Wrote ${keys.length} strings to ${output}`);
