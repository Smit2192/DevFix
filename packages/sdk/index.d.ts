export type Category = 'database'|'network'|'configuration'|'filesystem'|'dependency'|'rendering'
export interface ErrorEntry {
  framework: string; code: string; versionScope: string; category: Category; title: string;
  cause: string; solutions: string[]; sources: string[]; verification: 'source-reviewed'
}
export interface SearchQuery { q?: string; framework?: string; category?: Category; page?: number; limit?: number }
export interface SearchResult { data: ErrorEntry[]; meta: { total: number; page: number; limit: number; pages: number } }
export interface RequestOptions { signal?: AbortSignal }
export class DevFixError extends Error { constructor(message: string, status: number, code: string); readonly status: number; readonly code: string }
export class DevFixClient {
  constructor(options: { baseUrl: string; fetch?: typeof globalThis.fetch; timeoutMs?: number })
  search(query?: SearchQuery, options?: RequestOptions): Promise<SearchResult>
  lookup(framework: string, code: string, options?: RequestOptions): Promise<ErrorEntry>
  frameworks(options?: RequestOptions): Promise<{ framework: string; count: number }[]>
  health(options?: RequestOptions): Promise<{status: 'ok'; entries: number}>
}
