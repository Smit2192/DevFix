const $=id=>document.getElementById(id)
const endpoint=$('endpoint')
function update(){const mode=endpoint.value;$('query-label').hidden=mode!=='search';$('framework-label').hidden=mode!=='detail';$('code-label').hidden=mode!=='detail'}
endpoint.addEventListener('change',update);update()
$('playground').addEventListener('submit',async e=>{
  e.preventDefault()
  let path='/v1/errors'
  if(endpoint.value==='search')path+='?'+new URLSearchParams({q:$('query').value,limit:'5'})
  else if(endpoint.value==='detail')path+='/'+encodeURIComponent($('fw').value)+'/'+encodeURIComponent($('code').value)
  else if(endpoint.value==='frameworks')path='/v1/frameworks'
  else if(endpoint.value==='health')path='/health'
  $('request-status').textContent='GET '+path+' · Loading'
  const button=e.currentTarget.querySelector('button');button.disabled=true
  try{const r=await fetch(path);$('response').textContent=JSON.stringify(await r.json(),null,2);$('request-status').textContent='GET '+path+' · HTTP '+r.status}catch{$('response').textContent='Request failed.';$('request-status').textContent='Could not connect.'}finally{button.disabled=false}
})
