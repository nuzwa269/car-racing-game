// Chooses the next issue for the loop, or nothing if the loop should wait.
// Order: lowest open milestone first, oldest `ready` issue first.
// When a milestone has no open tasks left, a "Play test" issue is opened and the loop
// waits until the owner adds the `approved` label to it.
import { mkdirSync, writeFileSync } from 'node:fs';
import { gh, repo, setOutput, labelNames } from './github.mjs';

const MAX_PER_DAY = Number(process.env.MAX_ISSUES_PER_DAY || 8);
const SKIP = new Set(['in-progress', 'needs-human', 'play-test', 'stop']);

function done(reason) {
  console.log(`Loop waits: ${reason}`);
  setOutput('issue', '');
  process.exit(0);
}

const openIssues = await gh(`/repos/${repo}/issues?state=open&per_page=100`);
const issues = openIssues.filter((i) => !i.pull_request);
const prs = openIssues.filter((i) => i.pull_request);

if (issues.some((i) => labelNames(i).includes('stop'))) done('an open issue has the `stop` label');
if (prs.some((p) => labelNames(p).includes('loop'))) done('a loop PR is still open');
if (issues.some((i) => labelNames(i).includes('in-progress'))) done('an issue is already in progress');

const today = new Date().toISOString().slice(0, 10);
const made = await gh(
  `/search/issues?q=${encodeURIComponent(`repo:${repo} is:pr label:loop created:>=${today}`)}&per_page=1`,
);
if (made.total_count >= MAX_PER_DAY) done(`daily limit of ${MAX_PER_DAY} PRs reached`);

const milestones = (await gh(`/repos/${repo}/milestones?state=open&per_page=100`)).sort((a, b) =>
  a.title.localeCompare(b.title, 'en', { numeric: true }),
);

for (const m of milestones) {
  const inMilestone = issues.filter((i) => i.milestone && i.milestone.number === m.number);
  const tasks = inMilestone.filter((i) => !labelNames(i).includes('play-test'));

  if (tasks.length > 0) {
    const ready = tasks
      .filter((i) => labelNames(i).includes('ready') && !labelNames(i).some((l) => SKIP.has(l)))
      .sort((a, b) => a.number - b.number);
    if (ready.length === 0) done(`milestone "${m.title}" has open issues but none are ready`);
    const pick = ready[0];
    mkdirSync('.loop', { recursive: true });
    writeFileSync('.loop/issue.md', `# ${pick.title}\n\n${pick.body || ''}\n`);
    console.log(`Picked #${pick.number}: ${pick.title}`);
    setOutput('issue', String(pick.number));
    setOutput('title', pick.title.replace(/[\r\n`$"\\]/g, ' ').slice(0, 120));
    process.exit(0);
  }

  // Every task in this milestone is closed: play test gate.
  const playTest = inMilestone.find((i) => labelNames(i).includes('play-test'));
  if (!playTest) {
    await gh(`/repos/${repo}/issues`, {
      method: 'POST',
      body: {
        title: `Play test: ${m.title}`,
        milestone: m.number,
        labels: ['play-test'],
        body: [
          `All tasks in **${m.title}** are merged and deployed to GitHub Pages.`,
          '',
          'Please play the game. If it works, add the `approved` label to this issue and the loop',
          'will start the next milestone. If something is wrong, write it in a new issue with the',
          '`ready` label and the same milestone.',
        ].join('\n'),
      },
    });
    done(`opened a play test issue for "${m.title}"`);
  }
  if (!labelNames(playTest).includes('approved')) done(`waiting for approval of "${playTest.title}"`);

  await gh(`/repos/${repo}/issues/${playTest.number}`, { method: 'PATCH', body: { state: 'closed' } });
  await gh(`/repos/${repo}/milestones/${m.number}`, { method: 'PATCH', body: { state: 'closed' } });
  console.log(`Milestone "${m.title}" approved and closed.`);
}

done('no open milestones left: the MVP plan is complete');
