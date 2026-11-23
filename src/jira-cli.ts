import { spawnSync } from 'child_process';
import { existsSync } from 'fs';
import { getToDoTasks, getTaskDescription, moveTask, updateDescription } from './jira';

const USAGE = `Usage:
  npm run jira -- list <PROJECT_KEY>
  npm run jira -- get <ISSUE_KEY>
  npm run jira -- move <ISSUE_KEY> "<Transition name>"
  npm run jira -- move <ISSUE_KEY> Done --test <tests/file.spec.ts>
  npm run jira -- note <ISSUE_KEY> "<text to append>"`;

/** Moving to Done requires a test file that exists and passes right now. */
function assertTestPasses(args: string[]): void {
  const i = args.indexOf('--test');
  const file = i >= 0 ? args[i + 1] : undefined;
  if (!file) throw new Error('Moving to Done requires --test <tests/file.spec.ts>');
  if (!existsSync(file)) throw new Error(`Test file not found: ${file}`);

  console.log(`[Guard] Running ${file} before moving to Done...`);
  const result = spawnSync('npx', ['playwright', 'test', file, '--project=chromium'], {
    stdio: 'inherit',
    shell: true,
  });
  if (result.status !== 0) {
    throw new Error(`Test ${file} did not pass; task was NOT moved to Done`);
  }
}

async function main(): Promise<void> {
  const [command, ...args] = process.argv.slice(2);

  switch (command) {
    case 'list': {
      const [project] = args;
      if (!project) throw new Error('Missing PROJECT_KEY');
      const issues = await getToDoTasks(project);
      for (const issue of issues) {
        console.log(`${issue.key}\t${issue.fields.summary}`);
      }
      break;
    }
    case 'get': {
      const [key] = args;
      if (!key) throw new Error('Missing ISSUE_KEY');
      console.log(await getTaskDescription(key));
      break;
    }
    case 'move': {
      const [key, transition] = args;
      if (!key || !transition) throw new Error('Missing ISSUE_KEY or transition name');
      if (transition.toLowerCase() === 'done') assertTestPasses(args);
      await moveTask(key, transition);
      break;
    }
    case 'note': {
      const [key, text] = args;
      if (!key || !text) throw new Error('Missing ISSUE_KEY or text');
      await updateDescription(key, text);
      break;
    }
    default:
      console.error(USAGE);
      process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
