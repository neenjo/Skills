#!/usr/bin/env node
// Self-check for the agent-orchestration-review skill. Run after editing any criterion file.
// Usage: node scripts/check-skill.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCriteria, score } = require('./score.js');

const root = path.join(__dirname, '..');
const problems = [];
const ok = (cond, msg) => { if (!cond) problems.push(msg); };

// 1. Criterion files parse; weights total 100; keys, prefixes and check IDs are unique and consistent.
const criteria = loadCriteria(path.join(root, 'criteria'));
ok(criteria.length === 16, `expected 16 criterion files, found ${criteria.length}`);
const total = criteria.reduce((a, c) => a + c.weight, 0);
ok(total === 100, `weights total ${total}, expected 100`);
const seen = new Set(), prefixes = new Map();
for (const c of criteria) {
  ok(!seen.has(c.key), `duplicate key ${c.key}`); seen.add(c.key);
  const pre = new Set(c.checks.map(id => id.split('-')[0]));
  ok(pre.size === 1, `${c.file}: mixed check prefixes ${[...pre].join(', ')}`);
  const p = [...pre][0];
  ok(!prefixes.has(p), `${c.file}: prefix ${p} also used by ${prefixes.get(p)}`); prefixes.set(p, c.file);
  ok(new Set(c.checks).size === c.checks.length, `${c.file}: duplicate check IDs`);
  c.checks.forEach((id, i) => ok(id === `${p}-${i + 1}`, `${c.file}: expected ${p}-${i + 1}, found ${id}`));
  const text = fs.readFileSync(path.join(root, 'criteria', c.file), 'utf8');
  for (const h of ['**Question:**', '**Applies:**', '## Evidence to collect', '## Checks', '## Sources'])
    ok(text.includes(h), `${c.file}: missing "${h}"`);
  for (const row of text.split('\n').filter(l => /^\| [A-Z]{3,4}-\d+ \|/.test(l)))
    ok(/(Critical|Warning|Info)/.test(row.split('|').slice(-2)[0]), `${c.file}: row has no severity: ${row.slice(0, 40)}`);
}

// 2. The table in SKILL.md matches the criterion files.
const skill = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
for (const c of criteria) {
  const m = skill.match(new RegExp(`\\| ${c.num} \\| \\[([^\\]]+)\\]\\(criteria/${c.file.replace(/\./g, '\\.')}\\) \\|[^|]+\\| (\\d+) \\|`));
  ok(m, `SKILL.md: no table row linking ${c.file}`);
  if (m) { ok(m[1] === c.title, `SKILL.md: title "${m[1]}" differs from "${c.title}"`); ok(Number(m[2]) === c.weight, `SKILL.md: weight for ${c.key} is ${m[2]}, file says ${c.weight}`); }
}
const fm = skill.match(/^---\nname: ([a-z0-9-]+)\ndescription: (.+)\n---\n/);
ok(fm && fm[1] === path.basename(root), 'SKILL.md: frontmatter name must match the folder name');
ok(fm && fm[2].length <= 1024, 'SKILL.md: description longer than 1024 characters');

// 3. Every relative markdown link in the skill resolves.
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(root).filter(f => f.endsWith('.md'))) {
  const text = fs.readFileSync(f, 'utf8').replace(/```[\s\S]*?```/g, '');
  for (const m of text.matchAll(/\]\(([^)#\s]+)(#[^)]*)?\)/g)) {
    if (/^[a-z]+:/i.test(m[1])) continue;
    ok(fs.existsSync(path.join(path.dirname(f), m[1])), `${path.relative(root, f)}: broken link ${m[1]}`);
  }
}

// 4. Source keys cited by criterion files are defined in references/sources.md.
const sources = fs.readFileSync(path.join(root, 'references', 'sources.md'), 'utf8');
const keys = new Set([...sources.matchAll(/^\| ([A-Za-z-]+) \|/gm)].map(m => m[1]));
for (const c of criteria) {
  const tail = fs.readFileSync(path.join(root, 'criteria', c.file), 'utf8').split('## Sources')[1] || '';
  for (const m of tail.matchAll(/\b((?:AAC|CAF|WAF|AF|MS|OWASP|Foundry)(?:-[A-Za-z]+)*)\b/g))
    ok(keys.has(m[1]), `${c.file}: source key ${m[1]} is not in references/sources.md`);
}

// 5. The scorer accepts the sample and rejects inconsistent results.
const sample = JSON.parse(fs.readFileSync(path.join(root, 'examples', 'sample-results.json'), 'utf8'));
const good = score(sample, criteria);
ok(good.errors.length === 0, `sample results have errors: ${good.errors.join('; ')}`);
ok(good.overall >= 0 && good.overall <= 100, 'sample overall score out of range');
const report = fs.readFileSync(path.join(root, 'examples', 'sample-report.md'), 'utf8').replace(/\r\n/g, '\n').trim();
ok(report === require('./score.js').markdown(good).trim(), 'examples/sample-report.md is out of date; regenerate it with score.js');
const lf = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const template = lf('assets/report-template.html');
const built = require('./build-report.js').build(sample, criteria, template);
ok(built.html && !built.html.includes('{{DATA}}'), 'build-report did not fill the template');
ok(built.html === lf('examples/sample-report.html'), 'examples/sample-report.html is out of date; regenerate it with build-report.js');
const pageScript = (built.html.split('<script>')[1] || '').split('</script>')[0];
try { new Function('document', 'localStorage', pageScript); } catch (e) { ok(false, `report template script does not parse: ${e.message}`); }
const mustFail = (label, mutate) => { const r = JSON.parse(JSON.stringify(sample)); mutate(r); ok(score(r, criteria).errors.length > 0, `scorer accepted: ${label}`); };
const crit = k => r => r.reviewed.find(x => x.criterion === k);
mustFail('failed check with no finding', r => { crit('logic')(r).findings = []; });
mustFail('finding citing a passed check', r => { crit('logic')(r).checks['LOG-1'] = 'pass'; });
mustFail('critical finding with no evidence', r => { crit('logic')(r).findings[0].evidence = ''; });
mustFail('unknown check id', r => { crit('logic')(r).checks['LOG-99'] = 'wrong'; });
mustFail('unknown criterion', r => { r.reviewed.push({ criterion: 'nope', applicable: true }); });
mustFail('missing verdicts without rest', r => { delete crit('logic')(r).rest; });
mustFail('invalid risk tier', r => { r.riskTier = 'extreme'; });
mustFail('criterion listed twice', r => { r.reviewed.push(JSON.parse(JSON.stringify(crit('logic')(r)))); });
mustFail('finding id used twice', r => { crit('tools')(r).findings[0].id = 'LOG-F1'; });
mustFail('checks given as a list', r => { crit('logic')(r).checks = ['LOG-1']; });
mustFail('reviewed is not a list', r => { r.reviewed = {}; });
mustFail('null entry in reviewed', r => { r.reviewed.push(null); });
mustFail('null entry in findings', r => { crit('logic')(r).findings.push(null); });
mustFail('not applicable but has findings', r => { crit('logic')(r).applicable = false; });
mustFail('applicable given as text', r => { crit('logic')(r).applicable = 'false'; });
mustFail('numeric finding id', r => { crit('logic')(r).findings[0].id = 7; });
mustFail('placement missing a part', r => { crit('logic')(r).findings[0].placement = { behaviour: 'x' }; });
for (const bad of [null, [], 'x', 3]) ok(score(bad, criteria).errors.length > 0, `scorer accepted a results file that is ${JSON.stringify(bad)}`);
const empty = score({ system: 'x', riskTier: 'low', reviewed: [] }, criteria);
ok(empty.overall === null && empty.grade === null && empty.errors.length === 0, 'an empty review should give no score and no crash');
ok(good.criteria.filter(c => c.critical).every(c => c.score <= 50), 'a criterion with a critical finding must score at most 50');
const clean = { system: 'x', riskTier: 'low', verification: { rounds: 1, clean: true }, reviewed: criteria.map(c => ({ criterion: c.key, applicable: true, checks: {}, rest: 'pass', findings: [] })) };
const best = score(clean, criteria);
ok(best.overall === 100 && best.grade === 'A' && !best.capped, 'an all-pass review should score 100, grade A');
const oneCrit = JSON.parse(JSON.stringify(clean));
Object.assign(oneCrit.reviewed[0], { checks: { 'NEED-3': 'wrong' }, findings: [{ id: 'F', check: 'NEED-3', severity: 'critical', title: 't', evidence: 'e', fix: 'f' }] });
ok(score(oneCrit, criteria).grade === 'C', 'one critical finding should cap the grade at C');
ok(score(oneCrit, criteria).criteria[0].score === 50, 'a criterion with one critical finding among passes must score exactly 50');
oneCrit.riskTier = 'high';
ok(score(oneCrit, criteria).grade === 'D', 'a critical finding at high risk tier should cap the grade at D');
const mk = fn => { const r = JSON.parse(JSON.stringify(clean)); fn(r); return score(r, criteria); };
const thin = mk(r => r.reviewed.forEach((x, i) => { x.rest = 'unknown'; x.checks = { [criteria[i].checks[0]]: 'pass' }; }));
ok(thin.errors.length === 0 && thin.provisional && thin.coverage < 30, 'a review that assessed one check per criterion must be provisional with low coverage');
const allUnknown = mk(r => r.reviewed.forEach(x => { x.rest = 'unknown'; }));
ok(allUnknown.overall === null && allUnknown.coverage === 0 && allUnknown.provisional && allUnknown.criteria.every(c => c.status === 'not_assessed'), 'a review with nothing assessed must have no score and zero coverage');
const lean = mk(r => r.reviewed.forEach((x, i) => { x.rest = 'na'; x.checks = { [criteria[i].checks[0]]: 'pass' }; }));
ok(lean.coverage === 100 && !lean.provisional && lean.overall === 100, 'checks with nothing to check (na) must not lower coverage');
mustFail('finding citing an unknown check', r => { crit('logic')(r).checks['LOG-1'] = 'unknown'; });
const few = mk(r => { r.reviewed = r.reviewed.slice(0, 3); });
ok(few.provisional && few.coverage < 70, 'a review of three criteria must be provisional');
const skipped = mk(r => { Object.assign(r.reviewed[8], { applicable: false, note: 'not hosted', checks: {}, rest: 'na' }); });
ok(skipped.errors.length === 0 && skipped.coverage === 100 && !skipped.provisional && skipped.overall === 100, 'a not-applicable criterion must not lower coverage');
const three = mk(r => r.reviewed.slice(0, 3).forEach((x, i) => { const id = criteria[i].checks[0]; x.checks = { [id]: 'wrong' }; x.findings = [{ id: 'F' + i, check: id, severity: 'critical', title: 't', evidence: 'e', fix: 'f' }]; }));
ok(three.grade === 'D' && three.capped, 'three critical findings should cap the grade at D');
const nasty = mk(r => { r.system = '</script><b>x</b>{{DATA}}$&'; r.reviewedOn = '<!--'; });
const page = require('./build-report.js').build(Object.assign(JSON.parse(JSON.stringify(clean)), { system: '</script><b>x</b>{{DATA}}$&', reviewedOn: '<!--' }), criteria, template).html;
ok(nasty.errors.length === 0 && page.split('</script>').length === template.split('</script>').length && !page.includes('<b>x</b>'), 'built page must not let data close the script element or add markup');
const mdOut = require('./score.js').markdown(mk(r => { r.system = '<b>x</b>\n# y | z'; }));
ok(!mdOut.includes('<b>') && mdOut.split('\n')[0].endsWith('# y \\| z'), 'markdown report must neutralise markup in values');
mustFail('verification of the wrong shape', r => { r.verification = { rounds: 'two' }; });
ok(mk(r => { delete r.verification; }).warnings.some(w => /no verification record/.test(w)), 'a review with no verification record must carry a warning');
const disputed = mk(r => { Object.assign(r.reviewed[0], { checks: { 'NEED-1': 'wrong' }, findings: [{ id: 'F', check: 'NEED-1', severity: 'warning', title: 't', evidence: 'e', fix: 'f', verified: false }] }); });
ok(disputed.verification.clean === false && disputed.verification.open.includes('F'), 'an unverified finding must make verification not clean');

if (problems.length) { console.error(`${problems.length} problem(s):\n` + problems.map(p => '- ' + p).join('\n')); process.exit(1); }
console.log(`OK: ${criteria.length} criteria, ${criteria.reduce((a, c) => a + c.checks.length, 0)} checks, weights total ${total}; links, sources and scorer tests pass.`);
