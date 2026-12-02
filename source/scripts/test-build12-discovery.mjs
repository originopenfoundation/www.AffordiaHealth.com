import {readFile} from 'node:fs/promises';import {strict as assert} from 'node:assert';import path from 'node:path';
const out=path.resolve('out');const xml=await readFile(path.join(out,'sitemap.xml'),'utf8');const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
assert.equal(urls.length,560);assert.equal(new Set(urls).size,560);assert(!xml.includes('<lastmod>'),'Do not publish an unverified uniform modification date');
for(const lang of ['en','de','es','zh-CN','ru','ar','fr','bn','hi','pt-BR','id','ko','ja','vi']){
 const html=await readFile(path.join(out,lang==='en'?'':lang,'index.html'),'utf8');const scripts=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(x=>JSON.parse(x[1]));const graph=scripts.flatMap(x=>x['@graph']||[]);const org=graph.find(x=>x['@type']==='Organization');const site=graph.find(x=>x['@type']==='WebSite');
 assert(org?.sameAs?.includes('https://x.com/AffordiaHealth'),`${lang}: missing social profile`);assert.equal(org.email,'affordiahealth@gmail.com');assert.equal(site?.['@id'],'https://affordiahealth.com/#website');assert.equal(site.url,'https://affordiahealth.com/');assert.equal(site.inLanguage?.length,14);
}
console.log('PASS: 560 sitemap URLs without unverified dates; 14 homepages have valid, consistent website and organization JSON-LD.');
