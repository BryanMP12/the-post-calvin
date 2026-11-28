// Proves the safety net in AGENTS.md "TypeScript rules" still fires: each banned pattern below is written
// to its own file and must be reported by oxlint (with our .oxlintrc.json) or tsc (with our tsconfig.json).
// If a config change silences one of these, this test fails. A clean control file must pass both tools,
// so the test can't pass just because everything errors.
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { z } from "astro/zod";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

type Expectation = { readonly lint: string } | { readonly tsc: string };

interface Case {
  readonly name: string;
  readonly code: string;
  readonly expect: Expectation;
}

const cases: readonly Case[] = [
  // oxlint (typescript-eslint rules)
  { name: "explicit any", code: "export const x: any = 1;", expect: { lint: "no-explicit-any" } },
  {
    name: "non-null assertion",
    code: "export function f(a: string | undefined): string { return a!; }",
    expect: { lint: "no-non-null-assertion" },
  },
  {
    name: "as assertion",
    code: "const u: unknown = 1;\nexport const n = u as number;",
    expect: { lint: "consistent-type-assertions" },
  },
  {
    name: "angle-bracket assertion",
    code: "const u: unknown = 1;\nexport const n = <number>u;",
    expect: { lint: "consistent-type-assertions" },
  },
  {
    name: "double cast",
    code: 'export const n = "a" as unknown as number;',
    expect: { lint: "consistent-type-assertions" },
  },
  {
    name: "@ts-ignore",
    code: "// @ts-ignore\nexport const n: number = 1;",
    expect: { lint: "ban-ts-comment" },
  },
  { name: "@ts-nocheck", code: "// @ts-nocheck\nexport const n = 1;", expect: { lint: "ban-ts-comment" } },
  {
    name: "@ts-expect-error without a reason",
    code: '// @ts-expect-error\nexport const n: number = "a";',
    expect: { lint: "ban-ts-comment" },
  },
  {
    name: "namespace",
    code: "export namespace N { export const a = 1; }",
    expect: { lint: "no-namespace" },
  },
  {
    name: "unsafe assignment from JSON.parse",
    code: 'export const j: { a: number } = JSON.parse("{}");',
    expect: { lint: "no-unsafe-assignment" },
  },
  {
    name: "floating promise",
    code: "export function f(): void { Promise.resolve(1); }",
    expect: { lint: "no-floating-promises" },
  },
  {
    name: "|| for a default",
    code: 'export function f(s: string | undefined): string { return s || "x"; }',
    expect: { lint: "prefer-nullish-coalescing" },
  },
  {
    name: "non-exhaustive switch",
    code: [
      'export function f(k: "a" | "b"): number {',
      "  switch (k) {",
      '    case "a":',
      "      return 1;",
      "  }",
      "  return 0;",
      "}",
    ].join("\n"),
    expect: { lint: "switch-exhaustiveness-check" },
  },
  {
    name: "missing return type on an export",
    code: "export function f(a: number) { return a; }",
    expect: { lint: "explicit-module-boundary-types" },
  },
  {
    name: "value import used only as a type",
    code: 'import { Buffer } from "node:buffer";\nexport function f(b: Buffer): number { return b.length; }',
    expect: { lint: "consistent-type-imports" },
  },

  // tsc (tsconfig flags)
  { name: "enum", code: "export enum E { A }", expect: { tsc: "TS1294" } },
  {
    name: "runtime namespace",
    code: "export namespace N { export const a = 1; }",
    expect: { tsc: "TS1294" },
  },
  {
    name: "implicit any",
    code: "export function f(a): void { void a; }",
    expect: { tsc: "TS7006" },
  },
  {
    name: "unchecked indexed access",
    code: "const a: readonly number[] = [];\nexport const n: number = a[0];",
    expect: { tsc: "TS2322" },
  },
  {
    name: "undefined passed to an optional property",
    code: "const o: { x?: number } = { x: undefined };\nexport { o };",
    expect: { tsc: "TS2375" },
  },
  {
    name: "dot access on an index signature",
    code: "const r: Record<string, number> = {};\nexport const n = r.foo;",
    expect: { tsc: "TS4111" },
  },
  {
    name: "override without the keyword",
    code: "class A { m(): void {} }\nexport class B extends A { m(): void {} }",
    expect: { tsc: "TS4114" },
  },
  {
    name: "switch fallthrough",
    code: [
      "export function f(k: number): number {",
      "  let n = 0;",
      "  switch (k) {",
      "    case 1:",
      "      n = 1;",
      "    case 2:",
      "      n = 2;",
      "      break;",
      "    default:",
      "      break;",
      "  }",
      "  return n;",
      "}",
    ].join("\n"),
    expect: { tsc: "TS7029" },
  },
  {
    name: "type imported without `import type`",
    // ExecException is an interface (type-only export); Buffer would not do, it is also a value.
    code: 'import { ExecException } from "node:child_process";\nexport function f(e: ExecException): string { return e.message; }',
    expect: { tsc: "TS1484" },
  },
];

// Allowed patterns from AGENTS.md: `as const`, `satisfies`, `??`, `@ts-expect-error` with a reason.
const control = [
  'import type { Buffer } from "node:buffer";',
  'export const list = ["a", "b"] as const;',
  "export const cfg = { port: 1 } satisfies Record<string, number>;",
  'export function f(s: string | undefined): string { return s ?? "x"; }',
  "export function g(b: Buffer): number { return b.length; }",
  "// @ts-expect-error -- proves a described expect-error is allowed",
  'export const n: number = "a";',
].join("\n");

// Inside the repo so oxlint and tsc resolve node_modules and our configs; node_modules is never committed.
const root = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));
const dir = path.join(root, "node_modules", ".cache", "lint-banned-patterns");

function fileFor(index: number): string {
  return path.join(dir, `case-${String(index)}.ts`);
}
const controlFile = path.join(dir, "control.ts");

const oxlintOutput = z.object({
  diagnostics: z.array(z.object({ code: z.string(), filename: z.string() })),
});

/** Maps each file to the codes reported for it, e.g. "typescript(no-explicit-any)" or "TS1294". */
type Findings = ReadonlyMap<string, readonly string[]>;

function addFinding(map: Map<string, string[]>, file: string, code: string): void {
  const list = map.get(file) ?? [];
  list.push(code);
  map.set(file, list);
}

function runOxlint(files: readonly string[]): Findings {
  const result = spawnSync("pnpm", ["exec", "oxlint", "--format", "json", ...files], {
    cwd: root,
    encoding: "utf8",
  });
  const parsed = oxlintOutput.parse(JSON.parse(result.stdout));
  const findings = new Map<string, string[]>();
  for (const d of parsed.diagnostics) {
    addFinding(findings, oxlintFilePath(d.filename), d.code);
  }
  return findings;
}

/**
 * oxlint's JSON `filename` is a `file://` URL on some machines and a path relative to the cwd on others
 * (seen in GitHub Actions with the same oxlint version), so accept both.
 */
function oxlintFilePath(filename: string): string {
  return filename.startsWith("file:") ? fileURLToPath(filename) : path.resolve(root, filename);
}

function runTsc(): Findings {
  const result = spawnSync(
    "pnpm",
    ["exec", "tsc", "-p", path.join(dir, "tsconfig.json"), "--noEmit", "--pretty", "false"],
    { cwd: root, encoding: "utf8" },
  );
  const findings = new Map<string, string[]>();
  for (const match of result.stdout.matchAll(/^(.+?)\(\d+,\d+\): error (TS\d+):/gm)) {
    const [, file, code] = match;
    if (file !== undefined && code !== undefined) addFinding(findings, path.resolve(root, file), code);
  }
  return findings;
}

let lint: Findings = new Map();
let tsc: Findings = new Map();

beforeAll(() => {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  // Extends the real tsconfig, so every flag under test comes from it.
  writeFileSync(
    path.join(dir, "tsconfig.json"),
    JSON.stringify({ extends: "../../../tsconfig.json", include: ["*.ts"], exclude: [] }),
  );
  cases.forEach((c, i) => {
    writeFileSync(fileFor(i), `${c.code}\n`);
  });
  writeFileSync(controlFile, `${control}\n`);
  lint = runOxlint([...cases.map((_, i) => fileFor(i)), controlFile]);
  tsc = runTsc();
}, 120_000);

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("banned patterns are rejected", () => {
  it.each(cases.map((c, i) => ({ ...c, file: fileFor(i) })))("$name", ({ expect: want, file }) => {
    const [findings, code] = "lint" in want ? [lint, `typescript(${want.lint})`] : [tsc, want.tsc];
    expect(findings.get(file) ?? []).toContain(code);
  });

  it("allowed patterns pass both tools", () => {
    expect(lint.get(controlFile) ?? []).toEqual([]);
    expect(tsc.get(controlFile) ?? []).toEqual([]);
  });
});

describe("oxlintFilePath", () => {
  const file = path.join(root, "node_modules", ".cache", "x.ts");

  it("accepts a file:// URL", () => {
    expect(oxlintFilePath(pathToFileURL(file).href)).toBe(file);
  });

  it("accepts a path relative to the repo root", () => {
    expect(oxlintFilePath("node_modules/.cache/x.ts")).toBe(file);
  });
});
