import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { performance } from 'node:perf_hooks'
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
const socket=createServer();socket.listen(0,'127.0.0.1');await once(socket,'listening')
const port=socket.address().port;await new Promise(resolve=>socket.close(resolve))
const child=spawn(process.execPath,['dist/src/server.js'],{env:{...process.env,HOST:'127.0.0.1',PORT:String(port)},stdio:['ignore','ignore','inherit']})
const base='http://127.0.0.1:'+port
const routes=['/v1/errors?q=connection&limit=5','/v1/errors/prisma/P1001','/v1/frameworks','/errors/prisma/P1001']
const total=1000, concurrency=20
try {
  let ready=false
  for(let i=0;i<50;i++){try{const r=await fetch(base+'/health',{signal:AbortSignal.timeout(500)});ready=r.ok; if(ready){await r.arrayBuffer();break}}catch{}await delay(100)}
  assert(ready,'Server not ready')
  for(let i=0;i<40;i++){const r=await fetch(base+routes[i%routes.length]);assert(r.ok);await r.arrayBuffer()}
  const latencies=[];let completed=0,errors=0
  const started=performance.now()
  await Promise.all(Array.from({length:concurrency},async(_,worker)=>{
    for(let i=worker;i<total;i+=concurrency){
      const start=performance.now()
      try {const r=await fetch(base+routes[i%routes.length],{signal:AbortSignal.timeout(5000)});await r.arrayBuffer();if(!r.ok)errors++}catch{errors++}
      completed++;latencies.push(performance.now()-start)
    }
  }))
  const wall=performance.now()-started
  latencies.sort((a,b)=>a-b)
  const p=q=>Number(latencies[Math.ceil(q*latencies.length)-1].toFixed(2))
  console.log(JSON.stringify({node:process.version,requests:completed,concurrency,errors,requestsPerSecond:Number((completed*1000/wall).toFixed(1)),p50Ms:p(.5),p95Ms:p(.95),p99Ms:p(.99)}))
  assert.equal(errors,0)
}finally{const exited=once(child,'exit');if(child.exitCode===null&&child.signalCode===null){child.kill('SIGTERM');await exited}}
