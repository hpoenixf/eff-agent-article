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
const kinds={zh:{'module-article':'模块专文',overview:'导读','open-walkthrough':'练手导读',workshop:'专题练手篇'},en:{'module-article':'Module article',overview:'Overview','open-walkthrough':'Walkthrough',workshop:'Workshop'}};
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
for(const lang of ['zh','en']){
 const zh=lang==='zh',file=zh?'open-etf-agent.md':'en/open-etf-agent.md',original=sourceDir+'/module-map-source'+(zh?'.zh-CN':'')+'.svg';
 const asset=displayDir+'/module-map'+(zh?'.zh-CN':'')+'.svg';
 // Preserve byte-pinned upstream artwork; adapt the display brand and canonical reading links only.
 let svg=displayBrand(await readFile(resolve(root,original),'utf8')).replaceAll('/eff-agent-article/', '/fundlix-article/');
 for(const c of m.cards){if(!c.article)continue;const from=c.article.slug,to=canonicalSlug(from);if(from!==to)svg=svg.replaceAll('/articles/'+from+'"','/articles/'+to+'"');}
 const dims=svg.match(/viewBox="0 0 (\d+) (\d+)"/);
 if(process.argv.includes('--check')){
  if(await readFile(resolve(root,asset),'utf8')!==svg)throw Error('Stale branded map: '+asset);
 }else await writeFile(resolve(root,asset),svg);
 if(!dims)throw Error('Map viewBox missing');
 const label=zh?'Fundlix 六层模块地图：点击模块阅读对应文章':'Fundlix six-layer map: select a module to read its article';
 let block=`${begin}\n<div class="vp-doc" style="max-width: 1440px; margin: 24px auto; padding: 0 24px;">\n\n<a id="module-map"></a>\n## ${zh?'按模块与能力阅读六层地图':'Read the six-layer map by module and capability'}\n\n${zh?'点击图内卡片进入对应文章；可全屏展开、缩放和滚动。图中展示 Fundlix 的有界公开实现审阅截面；不是逐模块实测或生产验收。':'Select a card to open its corresponding article. Expand, zoom and scroll the map. The map is a reviewed snapshot of bounded Fundlix public implementation, not individual module qualification or a production acceptance claim.'}\n\n**${zh?'模块审阅截面':'Reviewed module snapshot'} v${m.reviewedVersion}** · ${moduleCount} ${zh?'个模块':'modules'} + ${callSiteCount} ${zh?'个调用位置（不另计为模块）':'call-sites (not counted as modules)'} · [${zh?'正式版地图源':'Formal release map source'}](https://github.com/hpoenixf/fundlix/tree/${snapshot.sourceCommit}) · [${zh?'审阅实现基线':'Reviewed implementation baseline'}](https://github.com/hpoenixf/fundlix/tree/${m.reviewedSource}) · [${zh?'代码与验证边界':'Code and verification limits'}](https://github.com/hpoenixf/fundlix/blob/${snapshot.sourceCommit}/docs/module-status${zh?'.zh-CN':''}.md)\n\n${zh?'正式源码发布、此固定模块图与生产部署是不同事实。后续发布以独立发布记录为准。旧版图保留为历史截面，不作为现行模块数量。':'Formal source releases, this fixed module map, and production deployment are separate facts. Later releases have their own records. Earlier maps remain historical snapshots and do not establish current module counts.'}\n\n<PanoramaViewer src="/fundlix-article/${asset}" label="${label}" :canvas-width="${dims[1]}" :canvas-height="${dims[2]}">\n<div style="overflow: auto; max-width: 100%;">\n<object type="image/svg+xml" data="/fundlix-article/${asset}" style="display:block;width:1320px;max-width:none;height:${Math.round(1320*Number(dims[2])/Number(dims[1]))}px;" aria-label="${label}">\n<a href="/fundlix-article/${asset}">${zh?'打开可点击 SVG':'Open clickable SVG'}</a>\n</object>\n</div>\n</PanoramaViewer>\n\n[${zh?'在独立页面打开图':'Open the interactive SVG directly'}](https://hpoenixf.com/fundlix-article/${asset})\n\n<details>\n<summary>${zh?'逐模块文章入口（与图内链接一致）':'Article links by module (same destinations as the map)'}</summary>\n\n`;
 for(const layer of m.layers){block+=`### ${layer.id} · ${layer.title[lang]}\n\n`;for(const c of m.cards.filter(c=>c.layer===layer.id)){
 const a=c.article;if(!a){block+=`- **${c.name}**: ${zh?'无公开对应文章':'No corresponding public article'}\n`;continue;}
 const slug=canonicalSlug(a.slug),path=`${zh?'':'en/'}articles/${slug}.md`;const body=await readFile(resolve(root,path),'utf8');if(body.length<200)throw Error('Empty article edition '+path);
 const url=`https://hpoenixf.com/fundlix-article/${zh?'':'en/'}articles/${slug}`;
 if(!svg.includes(url))throw Error('Article index and SVG differ: '+c.id);
 const name=zh?titles.get(slug):englishTitles[slug],kind=slug===a.slug?(kinds[lang][a.kind]??a.kind):(zh?'合并阅读':'Consolidated reading');
 block+=`- **${c.name}** → [${displayBrand(name)}](${url}) · ${kind}\n`;
 }block+='\n';}
 block+=`</details>\n\n${zh?'虚线卡片是已有模块的调用位置，不另算独立模块。文章链接属于阅读导航，不改变已有文章覆盖资格与历史验收记录。GitHub README 中的图仅作预览，图内交互在本页提供。':'Dashed cards represent call-sites of existing modules, not additional modules. Article links provide reading navigation only; existing coverage qualification and historical evidence remain unchanged. The GitHub README image is a preview; interactive card navigation is available here.'}\n\n</div>\n${end}`;
 const p=resolve(root,file),old=await readFile(p,'utf8');if(old.split(begin).length!==2||old.split(end).length!==2||old.indexOf(end)<old.indexOf(begin))throw Error('Missing topic map markers');
 const next=old.slice(0,old.indexOf(begin))+block+old.slice(old.indexOf(end)+end.length);
 if(process.argv.includes('--check')){if(old!==next)throw Error('Stale topic map: '+file);}else await writeFile(p,next);
}
console.log('Fundlix reviewed module map and canonical article links verified');
