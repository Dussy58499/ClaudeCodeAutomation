// Points git at the versioned hooks in .githooks/. Runs from the npm "prepare" script.
// Skips quietly outside a git checkout (e.g. when installed as a tarball).
import { execSync } from 'node:child_process';

try {
  execSync('git rev-parse --is-inside-work-tree', { stdio: 'ignore' });
  execSync('git config core.hooksPath .githooks', { stdio: 'ignore' });
  console.log('git hooks: core.hooksPath set to .githooks');
} catch {
  console.log('git hooks: not a git checkout, skipped');
}
