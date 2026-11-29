// Optional read-only Affordia pilot. Never exposed to web visitors or deployed as an API.
import { spawnSync } from 'node:child_process';
import { realpath, mkdtemp, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const siteSource = await realpath(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));
const siteRepository = await realpath(path.resolve(siteSource, '..'));
const fail = message => { console.error(`MSIV pilot: ${message}`); process.exit(2); };
if (!process.env.MSIV_ROOT || !process.env.MSIV_REPORT_DIR) fail('Set MSIV_ROOT to the independent checkout and MSIV_REPORT_DIR to an existing private output directory outside both repositories.');
let msiv, reports;
try { msiv = await realpath(process.env.MSIV_ROOT); reports = await realpath(process.env.MSIV_REPORT_DIR); }
catch { fail('MSIV_ROOT and MSIV_REPORT_DIR must already exist.'); }
const inside = (root, p) => { const rel = path.relative(root,p); return rel === '' || (!rel.startsWith(`..${path.sep}`) && rel !== '..' && !path.isAbsolute(rel)); };
if (inside(siteRepository,reports) || inside(msiv,reports)) fail('Report directory must be outside both repositories.');
const runDir = await mkdtemp(path.join(reports,'affordia-msiv-'));
const python = process.env.MSIV_PYTHON || 'python';
const adapter = path.join(msiv,'integrations','affordia_pilot.py');
const run = spawnSync(python,[adapter,'--website-source',siteSource,'--output',runDir],{encoding:'utf8',cwd:msiv,timeout:120000});
if (run.error || run.status !== 0) fail(`Screening did not complete; no approval is implied. ${run.error?.message || run.stderr || `exit ${run.status}`}`);
let summary;try { summary = JSON.parse(await readFile(path.join(runDir,'summary.json'),'utf8')); }
catch { fail('Screening did not produce a readable summary.'); }
if (summary.mode !== 'READ_ONLY' || summary.source_integrity !== 'PASS' || summary.translations?.length !== 13 || summary.translations.some(x => x.source_count !== x.mapped_count || x.critical_findings !== 0)) fail(`Screening found critical or incomplete catalog entries; inspect ${runDir}.`);
console.log(JSON.stringify({status:'HUMAN_REVIEW_REQUIRED',mode:'READ_ONLY',locales:summary.translations.length,records:summary.translations.reduce((n,x)=>n+x.source_count,0),reportDirectory:runDir,notice:'Deterministic catalog screening only. Semantic checks, complete website mapping and production acceptance are not established.'},null,2));
