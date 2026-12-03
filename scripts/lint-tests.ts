/**
 * Checks the mechanical project rules from CLAUDE.md so they are enforced by a tool,
 * not only by prompts and reviewers. Run with `npm run lint`.
 *
 * Zero dependencies on purpose: TypeScript 7 has no JavaScript compiler API,
 * so typescript-eslint cannot parse this project.
 *
 * To allow a rule on one line, put `// lint-allow <rule-id>: <reason>` on that line
 * or the line above. The reason is required.
 */
import { readdirSync, readFileSync, statSync } from 'fs';
import { basename, join, relative } from 'path';

type Scope = 'spec' | 'page' | 'all';

interface Rule {
  id: string;
  scope: Scope;
  pattern: RegExp;
  message: string;
}

const RULES: Rule[] = [
  {
    id: 'no-playwright-import-in-spec',
    scope: 'spec',
    pattern: /from\s+['"]@playwright\/test['"]/g,
    message: "Import `test` and `expect` from '../fixtures/test', not '@playwright/test'.",
  },
  {
    id: 'no-inline-locator-in-spec',
    scope: 'spec',
    pattern: /\bpage\s*\.\s*(getBy\w+|locator)\s*\(/g,
    message: 'Locators belong in a Page Object in pages/, not in the spec.',
  },
  {
    id: 'no-xpath',
    scope: 'all',
    pattern: /xpath=|\.locator\(\s*['"`]\s*(\/\/|\.\/|\(\/\/)/g,
    message: 'XPath is not allowed. Use getByRole/getByLabel/getByPlaceholder/getByText, then getByTestId.',
  },
  {
    id: 'no-raw-data-test-css',
    scope: 'all',
    pattern: /\.locator\(\s*['"`][^'"`]*\[data-test/g,
    message: "Use getByTestId('...') instead of a raw [data-test=...] CSS selector.",
  },
  {
    id: 'no-wait-for-timeout',
    scope: 'all',
    pattern: /\.waitForTimeout\s*\(/g,
    message: 'Use web-first assertions or condition-based waits, not waitForTimeout.',
  },
  {
    id: 'no-non-retrying-assertion',
    scope: 'all',
    pattern: /expect\(\s*await\b/g,
    message: 'expect(await ...) does not retry. Use a web-first assertion such as toHaveText or toHaveCount.',
  },
  {
    id: 'no-hardcoded-password',
    scope: 'all',
    pattern: /['"`]secret_sauce['"`]/g,
    message: 'Read the password with getPassword() from fixtures/credentials.ts.',
  },
  {
    id: 'no-assertion-in-page-object',
    scope: 'page',
    pattern: /\bexpect\s*\(/g,
    message: 'Page Objects must not assert; put assertions in the spec.',
  },
];

const SPEC_NAME = /^[a-z0-9]+(-[a-z0-9]+)*\.spec\.ts$/;
const ROOT = process.cwd();

function listTsFiles(dir: string): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries.flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return listTsFiles(full);
    return full.endsWith('.ts') ? [full] : [];
  });
}

function isAllowed(lines: string[], lineIndex: number, ruleId: string): boolean {
  const allow = new RegExp(`lint-allow\\s+${ruleId}\\s*:\\s*\\S`);
  return [lines[lineIndex], lines[lineIndex - 1]].some((line) => line !== undefined && allow.test(line));
}

const problems: string[] = [];

const files: { path: string; scope: Exclude<Scope, 'all'> }[] = [
  ...listTsFiles(join(ROOT, 'tests')).map((path) => ({ path, scope: 'spec' as const })),
  ...listTsFiles(join(ROOT, 'pages')).map((path) => ({ path, scope: 'page' as const })),
];

for (const { path, scope } of files) {
  const rel = relative(ROOT, path).replace(/\\/g, '/');
  const source = readFileSync(path, 'utf8');
  const lines = source.split(/\r?\n/);

  if (scope === 'spec' && !SPEC_NAME.test(basename(path))) {
    problems.push(`${rel}:1  [spec-file-name] File name must be <feature>[-<aspect>].spec.ts in kebab-case.`);
  }

  for (const rule of RULES) {
    if (rule.scope !== 'all' && rule.scope !== scope) continue;
    for (const match of source.matchAll(rule.pattern)) {
      const lineIndex = source.slice(0, match.index).split('\n').length - 1;
      if (isAllowed(lines, lineIndex, rule.id)) continue;
      problems.push(`${rel}:${lineIndex + 1}  [${rule.id}] ${rule.message}`);
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) in ${files.length} file(s).`);
  process.exit(1);
}
console.log(`lint-tests: ${files.length} file(s) checked, no problems.`);
