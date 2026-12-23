// Deliberately small pilot: only exact, reviewed code paths have an editorial owner.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const pilots = JSON.parse(readFileSync(new URL('../data/readme/reader-scope.json', import.meta.url)))
export function affected(repo, paths) {
  return pilots.filter(p => p.repo === repo && paths.some(path => p.paths.includes(path))).map(p => p.slug)
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [repo, ...paths] = process.argv.slice(2)
  if (!repo || !paths.length) { console.error('Usage: node scripts/reader-impact.mjs OWNER/REPO CHANGED_PATH [...]'); process.exitCode = 2 }
  else console.log(JSON.stringify(affected(repo, paths)))
}
