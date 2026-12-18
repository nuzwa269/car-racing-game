// ChatGPT review step.
//   node gpt-review.mjs pr    -> reviews PR $PR, posts a comment, sets output verdict=pass|fail
//   node gpt-review.mjs plan  -> reviews PLAN.md and the open issues, opens an issue with the notes
import { readFileSync } from 'node:fs';
import { gh, repo, setOutput } from './github.mjs';

const mode = process.argv[2];
const model = process.env.OPENAI_MODEL || 'gpt-6.2-sol';
const MAX_DIFF_CHARS = 120_000; // roughly 30k tokens

async function ask(system, user) {
  if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY secret is not set');
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return JSON.parse(data.choices[0].message.content);
}

const plan = readFileSync('PLAN.md', 'utf8');
const rules = readFileSync('CLAUDE.md', 'utf8');

if (mode === 'pr') {
  const pr = process.env.PR;
  const info = await gh(`/repos/${repo}/pulls/${pr}`);
  const issueNo = (info.body || '').match(/#(\d+)/)?.[1];
  const issue = issueNo ? await gh(`/repos/${repo}/issues/${issueNo}`) : null;
  let diff = await fetch(`https://api.github.com/repos/${repo}/pulls/${pr}`, {
    headers: {
      Authorization: `Bearer ${process.env.GH_TOKEN}`,
      Accept: 'application/vnd.github.v3.diff',
    },
  }).then((r) => r.text());
  const truncated = diff.length > MAX_DIFF_CHARS;
  if (truncated) diff = diff.slice(0, MAX_DIFF_CHARS);

  let verdict = 'fail';
  let body;
  try {
    const out = await ask(
      [
        'You are a strict senior reviewer for a three.js + TypeScript browser racing game.',
        'Review the pull request against the issue and the project rules.',
        'Fail it only for real problems: the issue is not done, bugs, broken or weakened tests,',
        'rule violations, security problems, or clear performance problems on mobile.',
        'Style nitpicks are not a reason to fail.',
        'Reply in JSON: {"verdict":"pass"|"fail","summary":string,"problems":[{"file":string,"problem":string,"fix":string}]}',
      ].join(' '),
      [
        `# Project rules\n${rules}`,
        `# Plan\n${plan}`,
        issue ? `# Issue #${issue.number}: ${issue.title}\n${issue.body || ''}` : '# Issue\n(not found)',
        `# Diff${truncated ? ' (truncated)' : ''}\n${diff}`,
      ].join('\n\n'),
    );
    verdict = out.verdict === 'pass' && !truncated ? 'pass' : 'fail';
    const problems = (out.problems || []).map((p) => `- **${p.file}**: ${p.problem} Fix: ${p.fix}`);
    body = [
      `### ChatGPT review: ${verdict.toUpperCase()}`,
      '',
      out.summary || '',
      problems.length ? `\n${problems.join('\n')}` : '',
      truncated ? '\nThe diff was too large to review in full, so this PR needs to be split.' : '',
    ].join('\n');
  } catch (err) {
    body = `### ChatGPT review: ERROR\n\n${String(err.message).slice(0, 500)}`;
  }
  await gh(`/repos/${repo}/issues/${pr}/comments`, { method: 'POST', body: { body } });
  console.log(body);
  setOutput('verdict', verdict);
} else if (mode === 'plan') {
  const open = (await gh(`/repos/${repo}/issues?state=open&per_page=100`)).filter((i) => !i.pull_request);
  const list = open.map((i) => `- #${i.number} [${i.milestone?.title || 'none'}] ${i.title}`).join('\n');
  const out = await ask(
    [
      'You review the plan for a small three.js browser racing game MVP that an AI coding agent will build',
      'one GitHub issue at a time. Point out missing pieces, risky or oversized issues, wrong order,',
      'and anything that should be cut from the MVP.',
      'Reply in JSON: {"summary":string,"suggestions":[{"issue":string,"suggestion":string}]}',
    ].join(' '),
    `# Plan\n${plan}\n\n# Rules\n${rules}\n\n# Open issues\n${list}`,
  );
  const body = [
    out.summary || '',
    '',
    ...(out.suggestions || []).map((s) => `- **${s.issue}**: ${s.suggestion}`),
    '',
    'The owner decides which suggestions to apply before turning the loop on.',
  ].join('\n');
  const created = await gh(`/repos/${repo}/issues`, {
    method: 'POST',
    body: { title: 'ChatGPT plan review', body, labels: ['needs-human'] },
  });
  console.log(`Opened ${created.html_url}`);
} else {
  console.error('usage: gpt-review.mjs pr|plan');
  process.exit(1);
}
