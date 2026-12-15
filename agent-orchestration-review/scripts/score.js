#!/usr/bin/env node
// Deterministic scoring for agent-orchestration-review.
// Usage: node score.js <results.json> [--json]
// Weights and check IDs are read from ../criteria/*.md, so those files are the single source of truth.
'use strict';
const fs = require('fs');
const path = require('path');

const VERDICT_POINTS = { pass: 1, needs_work: 0.5, wrong: 0 };
const VERDICTS = ['pass', 'needs_work', 'wrong', 'na', 'unknown'];
const REST = ['pass', 'na', 'unknown'];
const UNSCORED = ['na', 'unknown']; // na: nothing to check; unknown: evidence not supplied (lowers coverage)
const SEVERITIES = ['critical', 'warning', 'info'];
const TIERS = ['low', 'medium', 'high'];
const GRADES = [['A', 85], ['B', 70], ['C', 55], ['D', 40], ['E', 0]];
const CRITICAL_SCORE_CAP = 0.5;   // a criterion with a critical finding scores at most 50
const PROVISIONAL_BELOW = 70;     // coverage (%) under which the grade is provisional

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = v => typeof v === 'string' && v.trim() !== '';
const text = v => (v === undefined || v === null) ? '' : String(v);

function loadCriteria(dir) {
  const out = [];
  for (const file of fs.readdirSync(dir).filter(f => /^\d\d-.*\.md$/.test(f)).sort()) {
    const body = fs.readFileSync(path.join(dir, file), 'utf8');
    const title = (body.match(/^# \d\d · (.+?)\r?$/m) || [])[1];
    const key = (body.match(/\*\*Key:\*\* `([a-z]+)`/) || [])[1];
    const weight = Number((body.match(/\*\*Weight:\*\* (\d+)/) || [])[1]);
    const checks = [...body.matchAll(/^\| ([A-Z]{3,4}-\d+) \|/gm)].map(m => m[1]);
    if (!title || !key || !weight || !checks.length) throw new Error(`Cannot parse criterion file ${file}`);
    out.push({ file, num: file.slice(0, 2), title, key, weight, checks });
  }
  return out;
}

function score(results, criteria) {
  const errors = [], warnings = [];
  if (!isObj(results)) results = (errors.push('The results file must contain one JSON object'), {});
  const tier = String(results.riskTier || '').toLowerCase();
  if (!TIERS.includes(tier)) errors.push(`riskTier must be one of ${TIERS.join(', ')}`);
  if (!Array.isArray(results.reviewed)) errors.push('"reviewed" must be a list of criterion results');
  const reviewed = (Array.isArray(results.reviewed) ? results.reviewed : []).filter((r, i) => {
    if (isObj(r) && str(r.criterion)) return true;
    errors.push(`reviewed[${i}] must be an object with a "criterion" key`); return false;
  });
  const names = reviewed.map(r => r.criterion);
  for (const k of new Set(names.filter((k, i) => names.indexOf(k) !== i))) errors.push(`Criterion "${k}" appears more than once`);
  for (const k of new Set(names)) if (!criteria.some(c => c.key === k)) errors.push(`Unknown criterion "${k}"`);
  const byKey = Object.fromEntries(reviewed.map(r => [r.criterion, r]));

  const rows = [], allFindings = [];
  let weightSum = 0, weighted = 0, coverNum = 0, coverDen = 0;

  for (const c of criteria) {
    const r = byKey[c.key];
    if (!r) { coverDen += c.weight; rows.push({ ...c, status: 'not_reviewed' }); warnings.push(`${c.key}: not reviewed`); continue; }
    if (r.applicable !== undefined && typeof r.applicable !== 'boolean') errors.push(`${c.key}: "applicable" must be true or false`);
    if (r.checks !== undefined && !isObj(r.checks)) errors.push(`${c.key}: "checks" must be an object mapping check id to verdict`);
    if (r.findings !== undefined && !Array.isArray(r.findings)) errors.push(`${c.key}: "findings" must be a list`);
    const given = isObj(r.checks) ? r.checks : {};
    const findings = (Array.isArray(r.findings) ? r.findings : []).filter((f, i) => {
      if (isObj(f)) return true;
      errors.push(`${c.key}: findings[${i}] must be an object`); return false;
    });
    const extras = { note: str(r.note) ? r.note : '', unknowns: Array.isArray(r.unknowns) ? r.unknowns.filter(str) : [], measures: isObj(r.measures) ? r.measures : {} };

    if (r.applicable === false) {
      if (findings.length) errors.push(`${c.key}: marked not applicable but has findings; remove them or set applicable to true`);
      if (Object.values(given).some(v => v !== 'na')) errors.push(`${c.key}: marked not applicable but has check verdicts other than "na"`);
      if (!extras.note) warnings.push(`${c.key}: marked not applicable with no note saying why`);
      rows.push({ ...c, status: 'na', ...extras });
      continue;
    }
    coverDen += c.weight;

    for (const id of Object.keys(given)) {
      if (!c.checks.includes(id)) errors.push(`${c.key}: check ${id} does not belong to this criterion`);
      if (!VERDICTS.includes(given[id])) errors.push(`${c.key}: ${id} has invalid verdict "${given[id]}"`);
    }
    if (r.rest !== undefined && !REST.includes(r.rest)) errors.push(`${c.key}: "rest" must be "pass", "na" or "unknown"`);
    const verdicts = {};
    for (const id of c.checks) {
      if (given[id] !== undefined) verdicts[id] = VERDICTS.includes(given[id]) ? given[id] : 'na';
      else if (REST.includes(r.rest)) verdicts[id] = r.rest;
      else { if (r.rest === undefined) errors.push(`${c.key}: no verdict for ${id} (list it, or set "rest")`); verdicts[id] = 'na'; }
    }

    for (const f of findings) {
      const tag = `${c.key}: finding ${str(f.id) ? f.id : '(no id)'}`;
      if (!str(f.id) || !str(f.title)) errors.push(`${tag} needs a text id and title`);
      if (!SEVERITIES.includes(f.severity)) errors.push(`${tag} has invalid severity "${f.severity}"`);
      if (!c.checks.includes(f.check)) errors.push(`${tag} cites check "${f.check}" which is not in this criterion`);
      else if (verdicts[f.check] === 'pass' || UNSCORED.includes(verdicts[f.check])) errors.push(`${tag} cites ${f.check}, but that check is marked ${verdicts[f.check]}`);
      if (f.severity !== 'info' && !str(f.evidence)) errors.push(`${tag} is ${f.severity} but has no evidence`);
      if (f.placement !== undefined && f.placement !== null && !(isObj(f.placement) && str(f.placement.behaviour) && str(f.placement.now) && str(f.placement.belongs)))
        errors.push(`${tag}: "placement" needs text for behaviour, now and belongs`);
      if (!str(f.fix)) warnings.push(`${tag} has no fix`);
      if (f.severity === 'critical' && verdicts[f.check] === 'needs_work') warnings.push(`${tag} is critical but ${f.check} is only needs_work`);
      allFindings.push({ ...f, placement: isObj(f.placement) ? f.placement : undefined, criterion: c.key, criterionTitle: c.title });
    }
    for (const id of c.checks) {
      if ((verdicts[id] === 'wrong' || verdicts[id] === 'needs_work') && !findings.some(f => f.check === id))
        errors.push(`${c.key}: ${id} is ${verdicts[id]} but no finding explains it`);
    }

    const relevant = c.checks.filter(id => verdicts[id] !== 'na');
    const assessed = relevant.filter(id => verdicts[id] !== 'unknown');
    if (!relevant.length) { coverDen -= c.weight; rows.push({ ...c, status: 'na', ...extras, note: extras.note || 'none of its checks had anything to check' }); continue; }
    coverNum += c.weight * assessed.length / relevant.length;
    if (!assessed.length) { rows.push({ ...c, status: 'not_assessed', ...extras }); warnings.push(`${c.key}: no check could be assessed`); continue; }
    const crit = findings.filter(f => f.severity === 'critical').length;
    let s = assessed.reduce((a, id) => a + VERDICT_POINTS[verdicts[id]], 0) / assessed.length;
    if (crit) s = Math.min(s, CRITICAL_SCORE_CAP);
    const status = crit ? 'wrong' : assessed.some(id => verdicts[id] !== 'pass') ? 'needs_work' : 'pass';
    weightSum += c.weight; weighted += c.weight * s;
    rows.push({ ...c, status, score: Math.round(s * 100), critical: crit, findings: findings.length,
      passed: assessed.filter(id => verdicts[id] === 'pass').length, assessed: assessed.length, total: c.checks.length, ...extras });
  }

  const ids = allFindings.map(f => f.id).filter(str);
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) errors.push(`Finding id "${id}" is used more than once`);

  const overall = weightSum ? Math.round(weighted / weightSum * 100) : null;
  const criticals = allFindings.filter(f => f.severity === 'critical').length;
  let grade = overall === null ? null : GRADES.find(g => overall >= g[1])[0];
  let cap = null, capReason = '';
  const n = `${criticals} critical finding${criticals === 1 ? '' : 's'}`;
  if (criticals >= 3) { cap = 'D'; capReason = n; }
  else if (criticals >= 1 && tier === 'high') { cap = 'D'; capReason = `${n} at high risk tier`; }
  else if (criticals >= 1) { cap = 'C'; capReason = n; }
  const capped = Boolean(grade && cap && grade < cap); // letters: 'A' < 'C' means better than the cap
  if (capped) grade = cap;
  // Coverage: of the relevant checks (not "na"), the share that could be assessed (not "unknown").
  const coverage = coverDen ? Math.round(coverNum / coverDen * 100) : 0;
  const order = { critical: 0, warning: 1, info: 2 };
  const weightOf = Object.fromEntries(criteria.map(c => [c.key, c.weight]));
  allFindings.sort((a, b) => order[a.severity] - order[b.severity] || weightOf[b.criterion] - weightOf[a.criterion]);
  const m = isObj((byKey.need || {}).measures) ? byKey.need.measures : {};
  const v = results.verification;
  if (v !== undefined && !(isObj(v) && Number.isInteger(v.rounds) && v.rounds >= 0 && typeof v.clean === 'boolean')) errors.push('"verification" needs a whole number of rounds and clean set to true or false');
  const unverified = allFindings.filter(f => f.verified === false).map(f => f.id);
  const verification = isObj(v) ? { rounds: v.rounds, clean: v.clean === true && !unverified.length, open: [...new Set([...(Array.isArray(v.open) ? v.open.filter(str) : []), ...unverified])] } : null;
  if (!verification) warnings.push('no verification record: findings were not confirmed by verifier agents');
  else if (!verification.clean) warnings.push(`verification did not finish clean after ${verification.rounds} round${verification.rounds === 1 ? '' : 's'}`);
  return { system: text(results.system), reviewedOn: text(results.reviewedOn), riskTier: tier, verification, overall, grade, cap, capped, capReason,
    provisional: coverage < PROVISIONAL_BELOW, coverage,
    complexity: { level: text(m.complexity_level), shouldBe: text(m.should_be), verdict: text(m.complexity_verdict) },
    counts: { critical: criticals, warning: allFindings.filter(f => f.severity === 'warning').length, info: allFindings.filter(f => f.severity === 'info').length },
    criteria: rows, findings: allFindings, errors, warnings };
}

const LABEL = { pass: 'Pass', needs_work: 'Needs work', wrong: 'Wrong', na: 'Not applicable', not_assessed: 'Not assessed', not_reviewed: 'Not reviewed' };
// Keeps a value on one line and stops it being read as Markdown or HTML when the report is rendered.
const md = v => text(v).replace(/\s+/g, ' ').trim().replace(/[<|]/g, c => (c === '<' ? '&lt;' : '\\|')).replace(/^#+/, h => '\\' + h);

function markdown(s) {
  const L = [];
  L.push(`# Orchestration review: ${md(s.system) || 'unnamed system'}`, '');
  L.push(`**Score:** ${s.overall === null ? 'n/a' : s.overall + ' / 100'} · **Grade:** ${s.grade || 'n/a'}${s.capped ? ` (capped at ${s.cap} by ${s.capReason})` : ''}${s.provisional ? ' · provisional: too little could be assessed' : ''}`);
  L.push(`**Risk tier:** ${s.riskTier} · **Coverage:** ${s.coverage}% of relevant checks assessed, by weight · **Findings:** ${s.counts.critical} critical, ${s.counts.warning} warning, ${s.counts.info} info`);
  if (s.complexity.verdict) L.push(`**Complexity:** ${md(s.complexity.level) || 'not stated'} → ${md(s.complexity.shouldBe) || 'not stated'} (${md(s.complexity.verdict)})`);
  if (s.reviewedOn) L.push(`**Reviewed:** ${md(s.reviewedOn)}`);
  L.push(`**Verification:** ${!s.verification ? 'not recorded; findings are unverified' : `${s.verification.rounds} round${s.verification.rounds === 1 ? '' : 's'}, ${s.verification.clean ? 'last round clean' : `not clean; still unverified: ${s.verification.open.map(md).join(', ') || 'not listed'}`}`}`);
  L.push('', '| # | Criterion | Weight | Verdict | Score | Checks passed | Findings |', '|---|---|---|---|---|---|---|');
  for (const c of s.criteria)
    L.push(`| ${c.num} | ${c.title} | ${c.weight} | ${LABEL[c.status]} | ${c.score === undefined ? '–' : c.score} | ${c.assessed ? `${c.passed} of ${c.assessed}` : '–'} | ${c.findings === undefined ? '–' : c.findings} |`);
  L.push('', '## Findings, most important first', '');
  if (!s.findings.length) L.push('None.', '');
  for (const f of s.findings) {
    L.push(`### ${md(f.id)} · ${f.severity[0].toUpperCase() + f.severity.slice(1)}${f.verified === false ? ' · UNVERIFIED' : ''} · ${md(f.title)}`);
    L.push(`*${f.criterionTitle}, check ${f.check}${f.owner ? ` · owner: ${md(f.owner)}` : ''}*`, '');
    if (f.what) L.push(`**What:** ${md(f.what)}`, '');
    if (f.impact) L.push(`**Impact:** ${md(f.impact)}`, '');
    if (f.placement) L.push(`**In the wrong place:** ${md(f.placement.behaviour)}. Now: ${md(f.placement.now)}. Belongs: ${md(f.placement.belongs)}.`, '');
    if (f.evidence) L.push(`**Evidence:** ${md(f.evidence)}`, '');
    if (f.fix) L.push(`**Fix:** ${md(f.fix)}`, '');
  }
  const gaps = s.criteria.flatMap(c => [
    ...(c.status === 'not_reviewed' ? [`${c.title}: not reviewed`] : []),
    ...(c.status === 'not_assessed' ? [`${c.title}: could not be assessed from the evidence supplied`] : []),
    ...(c.status === 'na' ? [`${c.title}: not applicable${c.note ? ` (${md(c.note)})` : ''}`] : []),
    ...(c.unknowns || []).map(u => `${c.title}: ${md(u)}`)]);
  if (gaps.length) L.push('## What could not be assessed', '', ...gaps.map(g => `- ${g}`), '');
  const notes = s.warnings.filter(w => !/: (not reviewed|no check could be assessed)$/.test(w));
  if (notes.length) L.push('## Review warnings', '', ...notes.map(w => `- ${md(w)}`), '');
  return L.join('\n');
}

// Reads a results file, tolerating a byte-order mark; exits with a one-line message on failure.
function readResults(file) {
  let raw;
  try { raw = fs.readFileSync(file, 'utf8'); } catch (e) { console.error(`Cannot read ${file}: ${e.code || e.message}`); process.exit(1); }
  try { return JSON.parse(raw.replace(/^\uFEFF/, '')); } catch (e) { console.error(`${file} is not valid JSON: ${e.message}`); process.exit(1); }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const file = args.find(a => !a.startsWith('--'));
  if (!file) { console.error('Usage: node score.js <results.json> [--json]'); process.exit(2); }
  const criteria = loadCriteria(path.join(__dirname, '..', 'criteria'));
  const result = score(readResults(file), criteria);
  if (result.errors.length) {
    console.error('Results are not valid; fix these before scoring:\n' + result.errors.map(e => '- ' + e).join('\n'));
    process.exit(1);
  }
  console.log(args.includes('--json') ? JSON.stringify(result, null, 2) : markdown(result));
}
module.exports = { loadCriteria, score, markdown, readResults };
