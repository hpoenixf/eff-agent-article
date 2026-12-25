// One explicit build-time publication identity. Legacy is the conservative
// default for the existing personal-blog publisher; the independent brand
// publisher must opt into "brand". Reject misspellings instead of silently
// publishing to a different canonical origin.
const profiles = Object.freeze({
  legacy: Object.freeze({
    productSite: 'https://hpoenixf.com/fundlix/',
    articleBase: '/fundlix-article/',
    articleSite: 'https://hpoenixf.com/fundlix-article/',
  }),
  brand: Object.freeze({
    productSite: 'https://fundlix.net/',
    articleBase: '/article/',
    articleSite: 'https://fundlix.net/article/',
  }),
})
const requested = typeof __FUNDLIX_PUBLICATION_PROFILE__ === 'string'
  ? __FUNDLIX_PUBLICATION_PROFILE__
  : typeof process === 'object' ? process.env.FUNDLIX_PUBLICATION_PROFILE ?? 'legacy' : 'legacy'
if (!Object.hasOwn(profiles, requested)) throw Error('Unknown FUNDLIX_PUBLICATION_PROFILE: ' + requested)
export const PUBLICATION_PROFILE = requested
export const PRODUCT_SITE_URL = profiles[requested].productSite
export const ARTICLE_BASE = profiles[requested].articleBase
export const ARTICLE_SITE_URL = profiles[requested].articleSite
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
 if(PUBLICATION_PROFILE==='legacy'||typeof value!=='string')return value
 if(scoped(value,OLD_ARTICLE_ORIGIN))return remap(value,OLD_ARTICLE_ORIGIN,ARTICLE_SITE_URL)
 if(scoped(value,OLD_ARTICLE_BASE))return remap(value,OLD_ARTICLE_BASE,ARTICLE_BASE)
 if(scoped(value,OLD_PRODUCT_ORIGIN))return remap(value,OLD_PRODUCT_ORIGIN,PRODUCT_SITE_URL)
 return value
}
export function stripArticleBase(path) {
 for (const base of [...new Set([ARTICLE_BASE, '/fundlix-article/'])]) {
   if(path.startsWith(base)) return '/'+path.slice(base.length)
 }
 return path
}
// Link/asset tokens only. A code sample, quoted URL, GitHub link or article body
// must not be changed by a routing concern.
export function publicationLinks(md){
 if(PUBLICATION_PROFILE==='legacy')return
 const walk=tokens=>{
   for(const token of tokens){
     for(const [name,value] of token.attrs??[]){
       if(['href','src'].includes(name)){
         const migrated=migrateOwnedUrl(value)
         // VitePress applies its base to root-relative Markdown token URLs.
         // Raw HTML below is already emitted directly and needs the full base.
         const internal=scoped(value,OLD_ARTICLE_BASE) || scoped(value,ARTICLE_BASE.slice(0,-1))
         token.attrSet(name,internal&&migrated.startsWith(ARTICLE_BASE)?'/'+migrated.slice(ARTICLE_BASE.length):migrated)
       }
     }
     if(['html_inline','html_block'].includes(token.type)){
       token.content=token.content.replace(/\b(href|src)\s*=\s*(["'])([^"']+)\2/g,(all,name,q,url)=>name+'='+q+migrateOwnedUrl(url)+q)
     }
     if(token.children)walk(token.children)
   }
 }
 md.core.ruler.after('inline','fundlix-publication-links',state=>walk(state.tokens))
}
export function migratePublicationHead(heads){
 if(PUBLICATION_PROFILE==='legacy')return
 for(const [tag,attrs] of heads){
  if(!attrs)continue
  for(const key of ['href','src']) if(typeof attrs[key]==='string')attrs[key]=migrateOwnedUrl(attrs[key])
  if(tag==='meta'&&attrs['http-equiv']==='refresh'&&typeof attrs.content==='string'){
    attrs.content=attrs.content.replace(/(\burl=)([^;]+)$/i,(_,prefix,url)=>prefix+migrateOwnedUrl(url))
  }
 }
}
