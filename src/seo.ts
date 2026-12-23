import type { Entry } from './registry.ts'
const official = 'https://devfix-06f28332.modrix.online'
export function siteOrigin(value = process.env.PUBLIC_SITE_URL ?? official) {
  const url = new URL(value)
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('PUBLIC_SITE_URL must be an HTTP(S) origin')
  return url.origin
}
export const escapeHTML = (s: string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] ?? c))
export const entryPath = (entry: Entry) => '/errors/' + encodeURIComponent(entry.framework) + '/' + encodeURIComponent(entry.code)
const e = escapeHTML
const href = (origin: string,path:string) => e(origin + path)
export function metadata(origin:string,path:string,title:string,description:string) {
  return '<link rel="canonical" href="'+href(origin,path)+'"><meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(description)+'"><meta property="og:url" content="'+href(origin,path)+'"><meta property="og:type" content="website"><meta name="twitter:card" content="summary">'
}
function shell(origin:string,path:string,title:string,description:string,content:string) {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+e(title)+'</title><meta name="description" content="'+e(description)+'">'+metadata(origin,path,title,description)+'<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/styles.css"></head><body><header class="top"><div class="shell nav"><a class="brand" href="/"><span class="brand-mark">›_</span>devfix<span class="dot">.</span></a><nav><a href="/errors">All errors</a><a href="/docs">API docs</a></nav></div></header><main class="shell seo-page">'+content+'</main><footer class="shell footer"><a href="https://github.com/Techyaro-Solutions/DevFix">Contribute on GitHub</a><span>MIT · Source-reviewed</span></footer></body></html>'
}
export function renderEntry(entry:Entry,origin:string) {
  const title=entry.framework+' '+entry.code+' — '+entry.title+' | DevFix'
  const api='/v1'+entryPath(entry)
  return shell(origin,entryPath(entry),title,entry.cause,'<p><a href="/errors">← All errors</a></p><article><p class="eyebrow">'+e(entry.framework)+' · '+e(entry.category)+'</p><h1>'+e(entry.code)+' — '+e(entry.title)+'</h1><p class="verification">Source-reviewed guidance · reproduction not run</p><p>Version scope: '+e(entry.versionScope)+'</p><h2>Why it happens</h2><p>'+e(entry.cause)+'</p><h2>Troubleshooting</h2><ol>'+entry.solutions.map(s=>'<li>'+e(s)+'</li>').join('')+'</ol><h2>Official references</h2><ul>'+entry.sources.map(s=>'<li><a href="'+e(s)+'" rel="noopener noreferrer">'+e(new URL(s).hostname)+'</a></li>').join('')+'</ul><p><a href="'+e(api)+'">View JSON API</a></p></article>')
}
export function renderIndex(entries:Entry[],origin:string) {
  const groups = new Map<string,Entry[]>()
  for(const item of entries) {const group=groups.get(item.framework)??[];group.push(item);groups.set(item.framework,group)}
  return shell(origin,'/errors','All developer errors | DevFix','Browse source-reviewed troubleshooting guides by framework.', '<h1>Developer error directory</h1><p>'+entries.length+' source-reviewed entries. <a href="/">Search the registry</a>.</p>'+[...groups].map(([name,items])=>'<section><h2>'+e(name)+'</h2><ul class="index-list">'+items.map(item=>'<li><a href="'+e(entryPath(item))+'">'+e(item.code)+' — '+e(item.title)+'</a></li>').join('')+'</ul></section>').join(''))
}
export function sitemap(entries:Entry[],origin:string){
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/','/docs','/errors',...entries.map(entryPath)].map(path=>'<url><loc>'+href(origin,path)+'</loc></url>').join('')+'</urlset>'
}
