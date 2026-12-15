#!/usr/bin/env node
// Builds the interactive HTML report from a results file.
// Usage: node build-report.js <results.json> [output.html]
// The page is one self-contained file: open it from disk, or publish it wherever pages are hosted.
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCriteria, score, readResults } = require('./score.js');

function build(results, criteria, template) {
  const scored = score(results, criteria);
  if (scored.errors.length) return { errors: scored.errors };
  for (const c of scored.criteria) { delete c.checks; delete c.file; }
  delete scored.errors;
  // "<" is escaped so no value can close the script element or start markup.
  const json = JSON.stringify(scored).replace(/</g, '\\u003c');
  if (!template.includes('{{DATA}}')) throw new Error('Template has no {{DATA}} placeholder');
  return { html: template.replace('{{DATA}}', () => json), scored };
}

if (require.main === module) {
  const [input, output] = process.argv.slice(2);
  if (!input) { console.error('Usage: node build-report.js <results.json> [output.html]'); process.exit(2); }
  const root = path.join(__dirname, '..');
  const out = output || path.join(path.dirname(input), 'report.html');
  const res = build(readResults(input), loadCriteria(path.join(root, 'criteria')),
    fs.readFileSync(path.join(root, 'assets', 'report-template.html'), 'utf8').replace(/\r\n/g, '\n'));
  if (res.errors) { console.error('Results are not valid; fix these first:\n' + res.errors.map(e => '- ' + e).join('\n')); process.exit(1); }
  fs.writeFileSync(out, res.html);
  const s = res.scored;
  console.log(`Wrote ${out} (${s.findings.length} findings, grade ${s.grade || 'n/a'}${s.provisional ? ', provisional' : ''}).`);
  if (s.warnings.length) console.log('Review warnings:\n' + s.warnings.map(w => '- ' + w).join('\n'));
}
module.exports = { build };
