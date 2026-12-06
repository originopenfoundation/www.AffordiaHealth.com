// Advisory pre-publication check. Actual enforcement also needs branch protection.
import {spawnSync} from 'node:child_process';
import path from 'node:path';import {fileURLToPath} from 'node:url';
const source=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const root=path.resolve(source,'..');
const base=process.env.MSIV_BASE_COMMIT||'';const fail=(reason,files=[])=>{console.error(JSON.stringify({decision:'BLOCKED',reason,files},null,2));process.exit(2)};
if(!/^[a-f0-9]{40,64}$/i.test(base))fail('MISSING_OR_INVALID_BASE_COMMIT');
function git(args){let r=spawnSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024});if(r.error||r.status!==0)fail('GIT_COMPARISON_FAILED');return r.stdout}
git(['rev-parse','--verify',`${base}^{commit}`]);
const split=s=>s.split('\0').filter(Boolean);const changed=[...new Set([...split(git(['diff','--name-only','--no-renames','-z',base,'--'])),...split(git(['ls-files','--others','--exclude-standard','-z']))])].sort();
const canonical=changed.filter(x=>['source/app/i18n/source.json','source/app/pdf-library.generated.json'].includes(x));
if(canonical.length)fail('CANONICAL_SOURCE_CHANGED_REQUIRES_SEPARATE_AUTHORIZATION',canonical);
// Only narrow non-content source and sitemap edits pass classification.
const technical=new Set(['sitemap.xml','source/app/sitemap.ts','source/app/seo.ts']);
const requiresReview=changed.filter(x=>!technical.has(x));
if(requiresReview.length){
 const audit=spawnSync(process.execPath,[path.join(source,'scripts','run-msiv-audit.mjs')],{cwd:source,env:process.env,encoding:'utf8',timeout:120000});
 if(audit.error||audit.status!==0)fail('MSIV_UNAVAILABLE_OR_STRUCTURAL_CHECK_FAILED',requiresReview);
 fail('HUMAN_REVIEW_AND_INDEPENDENT_ACCEPTANCE_REQUIRED',requiresReview);
}
console.log(JSON.stringify({decision:'TECHNICAL_SCOPE_ONLY',files:changed,notice:'This classification is not publication approval. Applicable tests and GitHub branch protection remain necessary.'},null,2));
