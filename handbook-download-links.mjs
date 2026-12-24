// Keep the portable Markdown's relative links in GitHub and in offline bundles.
// Only VitePress's two /public/ reader routes need their hrefs pointed at mounted assets.
export function handbookDownloadLinks(md, siteUrl) {
  md.core.ruler.after('inline', 'reader-handbook-downloads', ({ env, tokens }) => {
    if (!/^public\/downloads\/agent-handbooks\/(?:README|CONTENTS)\.md$/.test(env.relativePath ?? '')) return
    for (const token of tokens) {
      for (const child of token.children ?? []) {
        if (child.type !== 'link_open') continue
        const href = child.attrGet('href')
        if (href && /^[a-z0-9-]+\.pdf$/.test(href)) {
          child.attrSet('href', new URL('downloads/agent-handbooks/' + href, siteUrl).href)
        }
      }
    }
  })
}
