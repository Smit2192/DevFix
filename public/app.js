const $ = id => document.getElementById(id)
const el = (tag, text, className) => {
  const n = document.createElement(tag)
  if (text !== undefined) n.textContent = text
  if (className) n.className = className
  return n
}
const form = $('search-form'), search = $('search'), framework = $('framework'), category = $('category')
let page = 1, pages = 0, selected = '', request = 0
const names = {prisma:'Prisma',nodejs:'Node.js',postgresql:'PostgreSQL',nextjs:'Next.js',react:'React'}
const display = name => names[name] || name
async function get(path) {
  const response = await fetch(path)
  if (!response.ok) throw new Error('HTTP '+response.status)
  return response.json()
}
function detail(entry, move = false) {
  selected = entry.framework+'/'+entry.code
  for (const child of $('results').children) child.setAttribute('aria-pressed',String(child.dataset.key===selected))
  const panel = $('detail')
  const top = el('div',undefined,'item-top')
  top.append(el('span',display(entry.framework),'chip'),el('span',entry.code,'code'),el('span',entry.versionScope,'chip'))
  const steps = el('ol')
  entry.solutions.forEach(s => steps.append(el('li',s)))
  const sources = el('ul')
  entry.sources.forEach(source => {
    const item=el('li'), a=el('a',new URL(source).hostname)
    a.href=source; a.target='_blank'; a.rel='noopener noreferrer'
    item.append(a);sources.append(item)
  })
  const path='/v1/errors/'+encodeURIComponent(entry.framework)+'/'+encodeURIComponent(entry.code)
  const link = el('a','View JSON ↗');link.href=path
  const guide = el('a','Open shareable guide ↗');guide.href=path.replace('/v1/','/')
  const pathBox=el('div',undefined,'detail-path'),copy=el('button','Copy','secondary')
  copy.type='button';copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.origin+path);copy.textContent='Copied'}catch{copy.textContent='Copy unavailable'}})
  pathBox.append(el('code',path),copy)
  panel.replaceChildren(top,el('h2',entry.title),el('p','Source-reviewed guidance · reproduction not run','verification'),el('h3','Why it happens'),el('p',entry.cause),el('h3','Troubleshooting'),steps,el('h3','Official references'),sources,el('h3','API endpoint'),pathBox,link,el('span',' · ' ),guide)
  if(move && matchMedia('(max-width: 780px)').matches) panel.scrollIntoView({block:'start'})
}
function emptyDetail() {
  selected=''
  $('detail').replaceChildren(el('h3','Select an error'),el('p','Choose an entry to read the troubleshooting guide.'))
}
async function load() {
  const id=++request, params=new URLSearchParams({page:String(page),limit:'8'})
  if(search.value.trim()) params.set('q',search.value.trim())
  if(framework.value) params.set('framework',framework.value)
  if(category.value) params.set('category',category.value)
  $('result-count').textContent='Searching…'
  $('prev').disabled=$('next').disabled=true
  try {
    const {data,meta}=await get('/v1/errors?'+params)
    if(id!==request)return
    pages=meta.pages
    $('result-count').textContent=meta.total+' matching '+(meta.total===1?'entry':'entries')
    $('page-label').textContent=pages?'Page '+page+' of '+pages:'No pages'
    $('prev').disabled=page<=1;$('next').disabled=page>=pages
    $('results').replaceChildren()
    for(const item of data){
      const button=el('button',undefined,'error-item')
      button.type='button';button.dataset.key=item.framework+'/'+item.code;button.setAttribute('aria-pressed','false')
      const header=el('div',undefined,'item-top');header.append(el('span',item.code,'code'),el('span',display(item.framework),'chip'),el('span',item.category,'chip'))
      button.append(header,el('h3',item.title),el('p',item.cause))
      button.addEventListener('click',()=>detail(item,true));$('results').append(button)
    }
    if(data.length){detail(data.find(item=>item.framework+'/'+item.code===selected)||data[0])}
    else{emptyDetail();$('results').append(el('p','No matches. Try a different code or clear filters.','muted'))}
  }catch{
    if(id!==request)return
    $('results').replaceChildren(el('p','Could not load entries. Please retry.','muted'))
    emptyDetail();$('result-count').textContent='Registry unavailable';$('page-label').textContent=''
  }
}
form.addEventListener('submit',e=>{e.preventDefault();page=1;load()})
for(const filter of [framework,category])filter.addEventListener('change',()=>{page=1;load()})
$('clear').addEventListener('click',()=>{search.value=framework.value=category.value='';page=1;load()})
$('prev').addEventListener('click',()=>{if(page>1){page--;load()}})
$('next').addEventListener('click',()=>{if(page<pages){page++;load()}})
get('/v1/frameworks').then(({data})=>{for(const item of data){const option=el('option',display(item.framework)+' ('+item.count+')');option.value=item.framework;framework.append(option)}$('stats').textContent=data.reduce((sum,x)=>sum+x.count,0)+' entries · '+data.length+' frameworks'}).catch(()=>{$('stats').textContent='Registry totals unavailable'})
load()
