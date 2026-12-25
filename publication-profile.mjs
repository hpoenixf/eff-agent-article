// Proposed single public publication identity. Historical evidence is not rewritten.
export const PRODUCT_SITE_URL = 'https://fundlix.net/'
export const ARTICLE_BASE = '/article/'
export const ARTICLE_SITE_URL = PRODUCT_SITE_URL + 'article/'
const OLD_ARTICLE_ORIGIN = 'https://hpoenixf.com/fundlix-article'
const OLD_PRODUCT_ORIGIN = 'https://hpoenixf.com/fundlix'
const OLD_ARTICLE_BASE = '/fundlix-article'
function scoped(value,prefix) {
 return value===prefix || value.startsWith(prefix+'/') || value.startsWith(prefix+'?') || value.startsWith(prefix+'#')
}
function remap(value,oldPrefix,newPrefix){
 const rest=value.slice(oldPrefix.length)
 return newPrefix.replace(/\/$/,'')+(rest.startsWith('/')?rest:'/'+rest)
}
export function migrateOwnedUrl(value){
 if(typeof value!=='string')return value
 if(scoped(value,OLD_ARTICLE_ORIGIN))return remap(value,OLD_ARTICLE_ORIGIN,ARTICLE_SITE_URL)
 if(scoped(value,OLD_ARTICLE_BASE))return remap(value,OLD_ARTICLE_BASE,ARTICLE_BASE)
 if(scoped(value,OLD_PRODUCT_ORIGIN))return remap(value,OLD_PRODUCT_ORIGIN,PRODUCT_SITE_URL)
 return value
}
// Link/asset tokens only. A code sample, quoted URL, GitHub link or article body
// must not be changed by a routing concern.
export function publicationLinks(md){
 const walk=tokens=>{
   for(const token of tokens){
     for(const [name,value] of token.attrs??[]){
       if(['href','src'].includes(name))token.attrSet(name,migrateOwnedUrl(value))
     }
     if(['html_inline','html_block'].includes(token.type)){
       token.content=token.content.replace(/\b(href|src)\s*=\s*(["'])([^"']+)\2/g,(all,name,q,url)=>name+'='+q+migrateOwnedUrl(url)+q)
     }
     if(token.children)walk(token.children)
   }
 }
 md.core.ruler.after('inline','fundlix-publication-links',state=>walk(state.tokens))
}
