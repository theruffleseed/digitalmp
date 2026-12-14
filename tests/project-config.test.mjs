import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const packageJson = JSON.parse(
  await readFile(new URL("../package.json", import.meta.url), "utf8"),
);
const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
const envExample = await readFile(new URL("../.env.example", import.meta.url), "utf8");

test("project uses the approved framework generation", () => {
  assert.match(packageJson.dependencies.next, /^\^16\./);
  assert.match(packageJson.dependencies.react, /^\^19\./);
  assert.match(packageJson.devDependencies.tailwindcss, /^\^4\./);
  assert.match(packageJson.dependencies["@prisma/client"], /^\^6\./);
});

test("required engineering scripts are available", () => {
  for (const script of ["lint", "typecheck", "test", "build", "prisma:generate", "prisma:validate"]) {
    assert.equal(typeof packageJson.scripts[script], "string", `${script} script is missing`);
  }
});

test("project documentation describes the synthetic showcase boundary", () => {
  assert.match(readme, /private, synthetic-data showcase/i);
  assert.match(readme, /not authorised/i);
  assert.match(readme, /production voting requires independent cryptographic and security review/i);
});

test("example database credentials are explicitly local-only", () => {
  assert.match(envExample, /local PostgreSQL connection/i);
  assert.match(envExample, /digitalmp_local_only/);
});
