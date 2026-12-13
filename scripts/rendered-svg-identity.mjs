import assert from 'node:assert/strict'

// Vite may inline small SVGs as data URLs or emit hashed asset filenames.
// The build gate checks the actual image identity, not its storage location.
export async function assertRenderedSvg(src, expected, base, label) {
  const url = new URL(src, base)
  assert.ok(url.protocol === 'data:' || url.origin === new URL(base).origin, label + ': unexpected image origin')
  const response = await fetch(url, { redirect: 'error' })
  assert.ok(response.ok, label + ': image fetch status ' + response.status)
  assert.match(response.headers.get('content-type') || '', /^image\/svg\+xml(?:;|$)/i, label + ': expected SVG media type')
  const actual = Buffer.from(await response.arrayBuffer())
  assert.ok(actual.equals(expected), label + ': rendered SVG does not match source bytes')
}
