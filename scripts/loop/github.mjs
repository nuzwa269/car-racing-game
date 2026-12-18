// Small GitHub REST helper for the loop scripts (runs inside GitHub Actions).
import { appendFileSync } from 'node:fs';

const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
export const repo = process.env.REPO || process.env.GITHUB_REPOSITORY;

export async function gh(path, { method = 'GET', body } = {}) {
  const res = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}: ${await res.text()}`);
  if (res.status === 204) return null;
  const type = res.headers.get('content-type') || '';
  return type.includes('json') ? res.json() : res.text();
}

export function setOutput(name, value) {
  const file = process.env.GITHUB_OUTPUT;
  const line = `${name}<<__EOF__\n${value}\n__EOF__\n`;
  if (file) appendFileSync(file, line);
  else process.stdout.write(line);
}

export const labelNames = (item) => item.labels.map((l) => (typeof l === 'string' ? l : l.name));
