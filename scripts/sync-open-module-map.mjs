// Current public module map presentation. Frozen historical qualification and earlier artwork stay separate.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve,dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chapters, mergedArticles } from '../book.mjs';
import { englishTitles, englishArticleSlugs } from '../book.en.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const begin='<!-- open-module-map:start -->',end='<!-- open-module-map:end -->';
const sourceDir='data/fundlix';
const displayDir='visuals/fundlix';
const releases=JSON.parse(await readFile(resolve(root,'data/open-etf-agent/published-releases.json'),'utf8'));
const normalize=v=>String(v).replace(/^v/,'');
const requireReviewedRelease=(manifest,sourceCommit)=>{
 // A reviewed map is a dated source snapshot, not the latest release or a deployment gate.
 // New releases may appear before their module map is reviewed; never borrow old qualification.
 if(!releases.some(release=>normalize(release.tag)===normalize(manifest.reviewedVersion)&&release.commit===sourceCommit))throw Error('Module map must be imported from the exact recorded formal release commit');
 if(!/^[a-f0-9]{40}$/.test(manifest.reviewedSource??''))throw Error('Fixed reviewed code source required');
};
if(process.argv[2]==='--import'){
 const sha=process.argv[3];if(process.argv.length!==4||!/^[a-f0-9]{40}$/.test(sha??''))throw Error('Usage: --import <reviewed Fundlix commit SHA>');
 const files=['docs/module-status.json','docs/assets/module-map.svg','docs/assets/module-map.zh-CN.svg'];
 const bytes=await Promise.all(files.map(async p=>{const res=await fetch(`https://raw.githubusercontent.com/hpoenixf/fundlix/${sha}/${p}`,{redirect:'error',signal:AbortSignal.timeout(30000)});if(!res.ok)throw Error(`Cannot read fixed Fundlix ${p}: ${res.status}`);const b=Buffer.from(await res.arrayBuffer());if(b.length>1048576)throw Error('Import exceeds size bound');return b;}));
 const manifest=JSON.parse(bytes[0].toString('utf8'));requireReviewedRelease(manifest,sha);
 await mkdir(resolve(root,sourceDir),{recursive:true});await mkdir(resolve(root,displayDir),{recursive:true});
 const assets={};for(let i=1;i<files.length;i++){const p=sourceDir+'/module-map-source'+(i===2?'.zh-CN':'')+'.svg';assets[p]=createHash('sha256').update(bytes[i]).digest('hex');await writeFile(resolve(root,p),bytes[i]);}
 await writeFile(resolve(root,sourceDir,'module-map.json'),JSON.stringify({schemaVersion:1,repository:'hpoenixf/fundlix',sourceCommit:sha,manifest,assets},null,2)+'\n');
}
const snapshot=JSON.parse(await readFile(resolve(root,sourceDir,'module-map.json'),'utf8'));
if(snapshot.schemaVersion!==1||snapshot.repository!=='hpoenixf/fundlix'||!/^[a-f0-9]{40}$/.test(snapshot.sourceCommit??''))throw Error('Fixed Fundlix import commit required');
const m=snapshot.manifest;requireReviewedRelease(m,snapshot.sourceCommit);
const displayBrand=text=>text.replace(/\bOpen[ \t]+ETF[ \t]+Agent\b/gi,'Fundlix');
// Editorial reading assignments are independent of the frozen upstream implementation artwork.
const primary=JSON.parse(await readFile(resolve(root,sourceDir,'module-primary-reading.json'),'utf8'));
const callSiteReading={'mainchild':'agent-subagent-context-specialization','save':'agent-html-evolution-challenges','localgui':'agent-conversation-admission-task-continuation','readcli':'open-etf-agent-prove-delivery','report-bundle':'open-etf-agent-prove-delivery','etf-compare':'open-etf-agent-recompute-financial-chart-workshop','skill-preflight':'agent-skill-from-markdown-to-callable-research','deploy-doctor':'fundlix-operations-panorama'};
const titles=new Map(chapters.flatMap(chapter=>chapter.items));
const canonicalSlug=slug=>{
 const current=mergedArticles[slug]??slug;
 if(!titles.has(current)||!englishArticleSlugs.includes(current))throw Error('Map article is not a current bilingual topic: '+slug);
 return current;
};
async function hashCheck(record,pattern){
 for(const [p,hash] of Object.entries(record.assets)){
  if(!pattern.test(p))throw Error('Unexpected map asset: '+p);
  const bytes=await readFile(resolve(root,p));if(createHash('sha256').update(bytes).digest('hex')!==hash)throw Error('Map asset differs from imported source bytes: '+p);
 }
}
await hashCheck(snapshot,/^data\/fundlix\/module-map-source(?:\.zh-CN)?\.svg$/);
const historical=JSON.parse(await readFile(resolve(root,'data/open-etf-agent/module-map.json'),'utf8'));
await hashCheck(historical,/^visuals\/open-etf-agent\/module-map(?:\.zh-CN)?\.svg$/);
const moduleCount=m.cards.filter(c=>c.kind==='module').length;
const callSiteCount=m.cards.filter(c=>c.kind==='call-site').length;
if(moduleCount+callSiteCount!==m.cards.length||moduleCount===0)throw Error('Invalid module/call-site inventory');
const modules=m.cards.filter(c=>c.kind==='module');
const byName=new Map(m.cards.map(c=>[c.name,c]));
if(byName.size!==m.cards.length||Object.keys(primary).length!==moduleCount||modules.some(c=>!Object.hasOwn(primary,c.id)))throw Error('Primary article assignments must cover every module, not call-sites');
if(new Set(modules.map(c=>canonicalSlug(primary[c.id]))).size!==moduleCount)throw Error('Every module needs a distinct current bilingual primary article');
const readingSlug=c=>canonicalSlug(c.kind==='module'?primary[c.id]:callSiteReading[c.id]??c.article.slug);
const readingUrl=(c,zh)=>`https://hpoenixf.com/fundlix-article/${zh?'':'en/'}articles/${readingSlug(c)}`;
// Actual public domain modules not drawn in the fixed upstream map are shown as an explicitly editorial extension.
// This is not an assertion of upstream qualification or deployment, and the release artwork remains byte-pinned.
const extensions=JSON.parse(await readFile(resolve(root,sourceDir,'module-editorial-extensions.json'),'utf8'));
const existingIds=new Set(m.cards.map(c=>c.id));
const editorialSlugs=extensions.map(c=>canonicalSlug(c.slug));
if(new Set(extensions.map(c=>c.id)).size!==extensions.length||extensions.some(c=>existingIds.has(c.id)||!m.layers.some(l=>l.id===c.layer)||!releases.some(r=>r.commit===c.sourceCommit)||!/^src\//.test(c.source)||!/^test\//.test(c.test)))throw Error('Editorial extensions require distinct real responsibility IDs and fixed published code/test references');
if(new Set([...modules.map(c=>readingSlug(c)),...editorialSlugs]).size!==moduleCount+extensions.length)throw Error('Editorial extensions require their own distinct canonical primary articles');

for(const lang of ['zh','en']){
 const zh=lang==='zh',file=zh?'open-etf-agent.md':'en/open-etf-agent.md',original=sourceDir+'/module-map-source'+(zh?'.zh-CN':'')+'.svg';
 const asset=displayDir+'/module-map'+(zh?'.zh-CN':'')+'.svg';
 // Match each card by its invariant title/name, not its previously shared slug or drawing order.
 // Source bytes stay immutable; distinct links are an editorial display mapping.
 let svg=displayBrand(await readFile(resolve(root,original),'utf8')).replaceAll('/eff-agent-article/', '/fundlix-article/');
 const seen=new Set();
 svg=svg.replace(/<a href="([^"]+)"([^>]*><title>)([^<]+)<\/title>/g,(whole,href,attrs,title)=>{
  const card=byName.get(title.split(':')[0]);
  if(!card||seen.has(card.id))throw Error('Unexpected or duplicate map card: '+title);
  if(!href.endsWith('/articles/'+card.article.slug))throw Error('Imported map article identity differs: '+card.id);
  seen.add(card.id);
  return '<a href="'+readingUrl(card,zh)+'"'+attrs+title+'</title>';
 });
 if(seen.size!==m.cards.length)throw Error('Map SVG lacks assigned cards: '+asset);
 const dims=svg.match(/viewBox="0 0 (\d+) (\d+)"/);
 if(process.argv.includes('--check')){
  if(await readFile(resolve(root,asset),'utf8')!==svg)throw Error('Stale branded map: '+asset);
 }else await writeFile(resolve(root,asset),svg);
 if(!dims)throw Error('Map viewBox missing');
 const label=zh?'Fundlix 六层模块地图：点击模块阅读对应文章':'Fundlix six-layer map: select a module to read its article';
 let block=`${begin}\n<div class="vp-doc" style="max-width: 1440px; margin: 24px auto; padding: 0 24px;">\n\n<a id="module-map"></a>\n## ${zh?'按模块与能力阅读六层地图':'Read the six-layer map by module and capability'}\n\n${zh?'点击图内卡片进入对应文章；可全屏展开、缩放和滚动。图中展示 Fundlix 的有界公开实现审阅截面；不是逐模块实测或生产验收。':'Select a card to open its corresponding article. Expand, zoom and scroll the map. The map is a reviewed snapshot of bounded Fundlix public implementation, not individual module qualification or a production acceptance claim.'}\n\n**${zh?'模块审阅截面':'Reviewed module snapshot'} v${m.reviewedVersion}** · ${moduleCount} ${zh?'个模块':'modules'} + ${callSiteCount} ${zh?'个调用位置（不另计为模块）':'call-sites (not counted as modules)'} · [${zh?'正式版地图源':'Formal release map source'}](https://github.com/hpoenixf/fundlix/tree/${snapshot.sourceCommit}) · [${zh?'审阅实现基线':'Reviewed implementation baseline'}](https://github.com/hpoenixf/fundlix/tree/${m.reviewedSource}) · [${zh?'代码与验证边界':'Code and verification limits'}](https://github.com/hpoenixf/fundlix/blob/${snapshot.sourceCommit}/docs/module-status${zh?'.zh-CN':''}.md)\n\n${zh?'正式源码发布、此固定模块图与生产部署是不同事实。'+moduleCount+' 个模块各有一篇不同的主读文章，属文集编辑选择，不改变原地图的文章覆盖资格。调用位置只指向相关主题，不新增模块名额。后续发布以独立发布记录为准。旧版图保留为历史截面。':'Formal source releases, this fixed module map, and production deployment are separate facts. Each of the '+moduleCount+' modules has a distinct primary reading article, an editorial assignment rather than new upstream coverage qualification. Call-sites point to related reading without increasing the module count. Earlier maps remain historical snapshots.'}\n\n<PanoramaViewer src="/fundlix-article/${asset}" label="${label}" :canvas-width="${dims[1]}" :canvas-height="${dims[2]}">\n<div style="overflow: auto; max-width: 100%;">\n<object type="image/svg+xml" data="/fundlix-article/${asset}" style="display:block;width:1320px;max-width:none;height:${Math.round(1320*Number(dims[2])/Number(dims[1]))}px;" aria-label="${label}">\n<a href="/fundlix-article/${asset}">${zh?'打开可点击 SVG':'Open clickable SVG'}</a>\n</object>\n</div>\n</PanoramaViewer>\n\n[${zh?'在独立页面打开图':'Open the interactive SVG directly'}](https://hpoenixf.com/fundlix-article/${asset})\n\n`;
 block+=`<section aria-label="${zh?'公开业务模块扩展':'Public business module extension'}" style="margin: 24px 0; padding: 16px; border: 1px solid var(--vp-c-divider); border-radius: 12px;">\n\n### ${zh?'L4 · 业务模块扩展（站点编辑映射）':'L4 · Domain module extension (editorial map)'}\n\n${zh?'下列 ' + extensions.length + ' 个独立主读主题在固定正式源码中已有对应实现，原发布地图没有单列这两项。它们是文集编辑扩展，不修改原 ' + moduleCount + ' 模块 + ' + callSiteCount + ' 调用位置图，也不宣称下一版本开发增量已上线。当前阅读地图共 ' + (moduleCount + extensions.length) + ' 个不同模块主文。':'The following ' + extensions.length + ' independent reading topics have corresponding public implementation in a fixed formal release but were not drawn in the original map. They are editorial additions, leaving the original ' + moduleCount + ' modules + ' + callSiteCount + ' call-sites unchanged, not unreleased development claims. The reading map now has ' + (moduleCount + extensions.length) + ' distinct module articles.'}\n\n<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%, 280px),1fr));gap:12px;">\n`;
 for(const c of extensions){const slug=canonicalSlug(c.slug),path=`${zh?'':'en/'}articles/${slug}.md`,body=await readFile(resolve(root,path),'utf8');const code=`https://github.com/hpoenixf/fundlix/blob/${c.sourceCommit}/`;if(!body.includes(code+c.source)||!body.includes(code+c.test))throw Error('Editorial article lacks its fixed evidence bridge: '+slug);
 const url=`https://hpoenixf.com/fundlix-article/${zh?'':'en/'}articles/${slug}`;
 block+=`<article style="padding:16px;border:1px solid var(--vp-c-divider);border-radius:10px;background:var(--vp-c-bg-soft);"><a class="editorial-module-card" href="${url}" style="font-weight:650;">${c.name[lang]} ↗</a><p style="font-size:0.9rem;margin:8px 0;">${c.boundary[lang]}</p><a href="${code+c.source}">${zh?'固定源码':'Fixed source'}</a> · <a href="${code+c.test}">${zh?'对应测试':'Related test'}</a></article>\n`;
 }
 block+=`</div>\n</section>\n\n<details>\n<summary>${zh?'原图逐模块文章入口（与图内链接一致）':'Original map article links by module (same destinations)'}</summary>\n\n`;
 for(const layer of m.layers){block+=`### ${layer.id} · ${layer.title[lang]}\n\n`;for(const c of m.cards.filter(c=>c.layer===layer.id)){
 const a=c.article;if(!a){block+=`- **${c.name}**: ${zh?'无公开对应文章':'No corresponding public article'}\n`;continue;}
 const slug=readingSlug(c),path=`${zh?'':'en/'}articles/${slug}.md`;const body=await readFile(resolve(root,path),'utf8');if(body.length<200)throw Error('Empty article edition '+path);
 const url=readingUrl(c,zh);
 if(!svg.includes(url))throw Error('Article index and SVG differ: '+c.id);
 const name=zh?titles.get(slug):englishTitles[slug],kind=c.kind==='module'?(zh?'主读文章':'Primary article'):(zh?'调用位置导读':'Call-site reading');
 const fixedSource=`https://github.com/hpoenixf/fundlix/blob/${snapshot.sourceCommit}/${c.source}`;
 block+=`- **${c.name}** → [${displayBrand(name)}](${url}) · ${kind} · [${zh?'正式版源码':'Release code'}](${fixedSource}) · ${c.boundary[lang]}\n`;
 }block+='\n';}
 block+=`</details>\n\n${zh?'虚线卡片是已有模块的调用位置，不另算独立模块。文章链接属于阅读导航，不改变已有文章覆盖资格与历史验收记录。GitHub README 中的图仅作预览，图内交互在本页提供。':'Dashed cards represent call-sites of existing modules, not additional modules. Article links provide reading navigation only; existing coverage qualification and historical evidence remain unchanged. The GitHub README image is a preview; interactive card navigation is available here.'}\n\n</div>\n${end}`;
 const p=resolve(root,file),old=await readFile(p,'utf8');if(old.split(begin).length!==2||old.split(end).length!==2||old.indexOf(end)<old.indexOf(begin))throw Error('Missing topic map markers');
 const next=old.slice(0,old.indexOf(begin))+block+old.slice(old.indexOf(end)+end.length);
 if(process.argv.includes('--check')){if(old!==next)throw Error('Stale topic map: '+file);}else await writeFile(p,next);
}
console.log('Fundlix reviewed module map and canonical article links verified');
