// Turns the Lighthouse CI manifest (env MANIFEST, from treosh/lighthouse-ci-action) into a
// Markdown table of the representative run per URL, written to the GitHub job summary.
import { appendFileSync, readFileSync } from 'node:fs';

const manifest = JSON.parse(process.env.MANIFEST ?? '[]');
const runs = manifest.filter(run => run.isRepresentativeRun);
const percent = score => (typeof score === 'number' ? Math.round(score * 100) : 'n/a');

const rows = runs.map(run => {
  const report = JSON.parse(readFileSync(run.jsonPath, 'utf8'));
  const audit = id => report.audits[id]?.numericValue;
  const lcp = audit('largest-contentful-paint');
  const cls = audit('cumulative-layout-shift');
  const { pathname } = new URL(run.url);
  const { summary } = run;
  return `| ${pathname} | ${percent(summary.performance)} | ${percent(summary.accessibility)} | ${percent(summary['best-practices'])} | ${percent(summary.seo)} | ${lcp === undefined ? 'n/a' : `${(lcp / 1000).toFixed(2)} s`} | ${cls === undefined ? 'n/a' : cls.toFixed(3)} |`;
});

const table = [
  '## Lighthouse (mobile, median of 3 runs)',
  '',
  '| Page | Perf | A11y | Best practices | SEO | LCP | CLS |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...rows
].join('\n');

console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${table}\n`);
