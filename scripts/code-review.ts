/**
 * Code reviewer — automation artifact analysis ("AI skill", simulated).
 *
 * NOTE (honesty): this is NOT a real AI/LLM-backed reviewer. It's a deterministic
 * static analyzer that *simulates* the skill — it encodes the review rules a
 * senior would apply, as regex checks. A real AI skill would ship a SKILL.md
 * rubric and call an LLM on the diff for semantic review; that was deliberately
 * skipped for the time box. This stand-in still adds real value (a hard CI gate,
 * no API key/cost/flakiness) and shows the intent + where the LLM layer would plug in.
 *
 * Runs in CI and locally (`npm run code:review`). Rules:
 *
 *   1. No XPath locators.                       (`page.locator('//...')`, `xpath=`)
 *   2. No raw CSS/text engine selectors.        (`locator('.x')`, `#id`, `css=`)
 *   3. No thread sleeps.                        (`waitForTimeout`, `sleep(`)
 *   4. Prefer semantic locators.                (getByTestId/Role/Label/Placeholder/Text)
 *   5. Locators live in page objects, inline.   (no `.locator(`/`getBy*` in tests/*)
 *   6. Tests hold behaviour only.               (no `page.` usage in tests/*)
 *
 * It's intentionally simple + explainable (an "AI skill" you can reason about),
 * not a heavyweight linter — the point is to encode the review a senior would do.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

interface Finding {
  file: string;
  line: number;
  rule: string;
  detail: string;
}

const ROOT = process.cwd();
const SRC_DIRS = ['src', 'tests'];
const findings: Finding[] = [];

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...walk(full));
    } else if (full.endsWith('.ts')) {
      out.push(full);
    }
  }
  return out;
}

/** Strip line comments so we don't flag examples written in doc comments. */
function isComment(line: string): boolean {
  const t = line.trim();
  return t.startsWith('//') || t.startsWith('*') || t.startsWith('/*');
}

function add(file: string, line: number, rule: string, detail: string) {
  findings.push({ file: relative(ROOT, file), line, rule, detail });
}

const files = SRC_DIRS.flatMap((d) => {
  try {
    return walk(join(ROOT, d));
  } catch {
    return [];
  }
});

for (const file of files) {
  const isTest = /\.spec\.ts$/.test(file);
  const lines = readFileSync(file, 'utf8').split('\n');

  lines.forEach((raw, i) => {
    const line = raw;
    const n = i + 1;
    if (isComment(line)) return;

    // 1. XPath
    if (/xpath=|locator\(\s*['"`]\/\//.test(line)) {
      add(file, n, 'no-xpath', 'XPath locator detected — use getByTestId/Role/Label.');
    }

    // 2. Raw CSS / css= engine (inside a locator/selector string).
    if (/css=/.test(line)) {
      add(file, n, 'no-css', 'Explicit css= engine — use semantic locators.');
    }
    const cssInLocator = /(?:locator|\$\$?)\(\s*['"`]\s*[.#]/.exec(line);
    if (cssInLocator) {
      add(file, n, 'no-css', 'CSS class/id selector — prefer getByTestId/Role/Label.');
    }

    // 3. Sleeps
    if (/waitForTimeout\s*\(|\bsleep\s*\(|setTimeout\s*\(/.test(line)) {
      add(file, n, 'no-sleep', 'Thread sleep / arbitrary wait — use web-first assertions.');
    }

    // 5 & 6. Tests must not build locators or touch `page` directly.
    if (isTest) {
      if (/\.locator\(|getBy(TestId|Role|Label|Placeholder|Text|AltText|Title)\(/.test(line)) {
        add(file, n, 'pom-locators-in-test', 'Locator in a test — move it into a page object.');
      }
      if (/\bpage\b\.(?!goto\b)/.test(line) && /\bpage\./.test(line)) {
        add(file, n, 'behaviour-only', 'Raw `page.` use in a test — go through a page object.');
      }
    }
  });
}

// Report
if (findings.length === 0) {
  console.log('✅ Code review passed — no violations found.');
  process.exit(0);
}

console.error(`❌ Code review found ${findings.length} violation(s):\n`);
for (const f of findings) {
  console.error(`  ${f.file}:${f.line}  [${f.rule}] ${f.detail}`);
}
console.error('\nRules: no xpath/css, no sleeps, inline semantic locators, tests hold behaviour only.');
process.exit(1);
