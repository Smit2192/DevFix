// The base URL is explicit so self-hosted deployments work without hardcoded services.
export class DevFixError extends Error {
  constructor(message, status, code) {
    super(message)
    this.name = 'DevFixError'
    this.status = status
    this.code = code
  }
}

export class DevFixClient {
  #base
  #fetch
  #timeout
  constructor({ baseUrl, fetch: fetchImpl = globalThis.fetch, timeoutMs = 5000 }) {
    const url = new URL(baseUrl)
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash)
      throw new TypeError('Use an HTTP(S) base URL without credentials, query or fragment')
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 60000)
      throw new TypeError('timeoutMs must be 1–60000')
    if (typeof fetchImpl !== 'function') throw new TypeError('fetch is required')
    this.#base = url.href.replace(/\/+$/, '')
    this.#fetch = fetchImpl
    this.#timeout = timeoutMs
  }
  async #get(path, params, signal) {
    const url = new URL(this.#base + path)
    for (const [key, val] of Object.entries(params ?? {})) if (val !== undefined) url.searchParams.set(key, String(val))
    const timeout = AbortSignal.timeout(this.#timeout)
    const response = await this.#fetch(url, { headers: { Accept: 'application/json' }, signal: signal ? AbortSignal.any([signal, timeout]) : timeout, redirect: 'error' })
    let data
    try { data = await response.json() } catch { throw new DevFixError('Invalid JSON response', response.status, 'INVALID_RESPONSE') }
    if (!response.ok) throw new DevFixError(data?.error?.message ?? 'Request failed', response.status, data?.error?.code ?? 'HTTP_ERROR')
    return data
  }
  search(query = {}, { signal } = {}) {
    const { q, framework, category, page, limit } = query
    return this.#get('/v1/errors', { q, framework, category, page, limit }, signal)
  }
  lookup(framework, code, { signal } = {}) {
    if (!/^[a-z0-9][a-z0-9-]{0,63}$/i.test(framework) || !/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(code)) throw new TypeError('Invalid framework or error code')
    return this.#get('/v1/errors/' + encodeURIComponent(framework) + '/' + encodeURIComponent(code), undefined, signal).then(x => x.data)
  }
  frameworks({ signal } = {}) { return this.#get('/v1/frameworks', undefined, signal).then(x => x.data) }
  health({ signal } = {}) { return this.#get('/health', undefined, signal) }
}
