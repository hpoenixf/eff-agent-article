// Presentation helpers only. Tags and evidence retain their existing source owners.
import currentModuleMap from '../../data/fundlix/module-map.json' with { type: 'json' };
export const openSourceSnapshot = currentModuleMap.sourceCommit;
const examples = {
  '019-agent-answer-publication': 'src/artifacts/publication.mts',
  '020-agent-extension-host-smartphone': 'src/tools/plugins.mts',
  '026-agent-memory-forget-durable-effects': 'src/memory/library.mts',
  'mcp-host-from-discovery-to-consumption': 'src/mcp/session.mts',
  'agent-subagent-context-specialization': 'src/child/execution.mts',
  'agent-main-run-context-compaction': 'src/runtime/compaction.mts',
  'agent-model-runtime-mcp-skill-boundaries': 'src/agent/run.mts',
  'open-etf-agent-v01-first-readable-report': 'src/cli.mjs'
}

export function articleSlug(relativePath) {
  return /^(?:en\/)?articles\/([a-z0-9-]+)\.md$/.exec(relativePath)?.[1]
}
export function articleEvidence(frontmatter) {
  const evidence = frontmatter.evidence
  return evidence && (evidence.implementation || evidence.scoped || evidence.live) ? evidence : undefined
}
export function articleTopicTags(relativePath, data) {
  return (data.articles[articleSlug(relativePath) || ''] || []).map(tag => ({ ...data.definitions.find(def => def.id === tag.id), ...tag }))
}
export function openSourceExample(relativePath) {
  return examples[articleSlug(relativePath)]
}
