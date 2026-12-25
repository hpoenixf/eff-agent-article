// The public Runtime repository was renamed, not replaced: GitHub repository
// ID 1434437757 resolves both names. Keep frozen historical names and commit
// hashes intact; new network reads use the canonical name only.
export const CODE_REPOSITORY = 'hpoenixf/fundlix';
export const LEGACY_CODE_REPOSITORY = 'hpoenixf/open-etf-agent';
export const ARTICLE_REPOSITORY = 'hpoenixf/fundlix-article';
export const isCodeRepository = value => value === CODE_REPOSITORY || value === LEGACY_CODE_REPOSITORY;
export const exactCodeLink = (url, commit, path) =>
  [CODE_REPOSITORY, LEGACY_CODE_REPOSITORY].some(repository => url === `https://github.com/${repository}/blob/${commit}/${path}`);

export function fixedPublicSourceUrl(repository, commit, path) {
  if ((!isCodeRepository(repository) && repository !== ARTICLE_REPOSITORY) ||
      typeof commit !== 'string' || !/^[a-f0-9]{40}$/.test(commit) ||
      typeof path !== 'string' || !/^[a-zA-Z0-9_.\/-]+$/.test(path) ||
      path.split('/').some(part => !part || part === '.' || part === '..')) {
    throw new Error('Unsafe fixed public read');
  }
  const canonical = isCodeRepository(repository) ? CODE_REPOSITORY : ARTICLE_REPOSITORY;
  return `https://raw.githubusercontent.com/${canonical}/${commit}/${path}`;
}

const retryDelays = [250, 750]; // at most two retries, one fixed GET each
const transient = new Set([502, 503, 504]);
const MAX_BYTES = 1024 * 1024;
const REQUEST_TIMEOUT_MS = 15000;
const TOTAL_DEADLINE_MS = 25000;
function isTimeout(error) {
  return error?.name === 'TimeoutError' ||
    ['ETIMEDOUT', 'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT']
      .some(code => code === error?.code || code === error?.cause?.code);
}

// Only idempotent reads of known repository names, exact SHA and safe paths.
// Network availability does not relax size, evidence, scope, or digest checks.
// Never cache a successful verification beyond the caller's one read session.
export async function readFixedPublicBytes(repository, commit, path, {
  fetchImpl = globalThis.fetch,
  now = () => performance.now(),
  sleep = milliseconds => new Promise(done => setTimeout(done, milliseconds)),
  onRetry = ({path,attempt,reason}) => console.warn(`Transient fixed public read: ${path}; retry attempt ${attempt}/3 (${reason})`)
} = {}) {
  const url = fixedPublicSourceUrl(repository, commit, path);
  const deadline = now() + TOTAL_DEADLINE_MS;
  let lastError, retryReason;
  for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
    const remaining = deadline - now();
    if (remaining <= 0) throw lastError ?? new Error(`Fixed public read deadline exceeded: ${path}`);
    try {
      const response = await fetchImpl(url, {
        method: 'GET', redirect: 'error',
        signal: AbortSignal.timeout(Math.max(1, Math.floor(Math.min(REQUEST_TIMEOUT_MS, remaining))))
      });
      if (response.ok) {
        const body = Buffer.from(await response.arrayBuffer());
        if (body.length > MAX_BYTES) throw new Error('Public snapshot exceeds size bound');
        if (now() >= deadline) throw new Error(`Fixed public read deadline exceeded: ${path}`);
        return body;
      }
      lastError = new Error(`Fixed public read failed: HTTP ${response.status} ${path}`);
      if (response.body) void response.body.cancel().catch(() => {});
      if (!transient.has(response.status)) throw lastError;
      retryReason = 'HTTP ' + response.status;
    } catch (error) {
      // Abort or a redirected/denied/changed path is not an availability retry.
      if (!isTimeout(error)) throw error;
      lastError = new Error(`Fixed public read timed out: ${path}`, { cause: error });
      retryReason = 'timeout';
    }
    if (attempt === retryDelays.length || now() + retryDelays[attempt] >= deadline) throw lastError;
    onRetry({path,attempt:attempt+2,reason:retryReason});
    await sleep(retryDelays[attempt]);
  }
  throw lastError;
}
