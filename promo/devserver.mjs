import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const W = await import(new URL('../worker.js',import.meta.url).href);
const store=new Map();const clone=v=>v===undefined?v:structuredClone(v);
const storage={async get(k){if(Array.isArray(k)){const m=new Map();for(const x of k)if(store.has(x))m.set(x,clone(store.get(x)));return m}return clone(store.get(k))},
 async put(k,v){if(typeof k==='object'){for(const[a,b]of Object.entries(k))store.set(a,clone(b))}else store.set(k,clone(v))},
 async delete(k){store.delete(k)},async list({prefix='',reverse,limit=1e9}={}){let ks=[...store.keys()].filter(k=>k.startsWith(prefix)).sort();if(reverse)ks.reverse();return new Map(ks.slice(0,limit).map(k=>[k,clone(store.get(k))]))}};
export const tgCalls=[];const realFetch=globalThis.fetch;
globalThis.fetch=async(u,o)=>{if(String(u).includes('api.telegram.org')){tgCalls.push([String(u).split('/').pop(),JSON.parse(o.body)]);return new Response(JSON.stringify({ok:true,result:'https://t.me/$x'}))}return realFetch(u,o)};
const env={BOT_TOKEN:'123:ABC',ADMIN_KEY:'k',ADMIN_IDS:'111'};
const { DatabaseSync } = await import('node:sqlite');const db=new DatabaseSync(':memory:');
const sql={exec(q,...b){const st=db.prepare(q);let rows=[];try{rows=st.all(...b)}catch(e){if(/does not return data|not return/.test(e.message))st.run(...b);else throw e}return{toArray:()=>rows}}};
const stats=new W.Stats({storage:{sql}},env);const market=new W.Market({storage},env);
env.STATS={idFromName:n=>n,get:()=>({fetch:(u,i)=>stats.fetch(new Request(u,i))})};
env.MARKET={idFromName:n=>n,get:()=>({fetch:(u,i)=>market.fetch(new Request(u,i))})};
env.ASSETS={fetch:async req=>{const p=new URL(req.url).pathname;const f=path.join(new URL('..',import.meta.url).pathname,p==='/'?'index.html':p);try{return new Response(fs.readFileSync(f),{headers:{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'}})}catch{return new Response('nf',{status:404})}}};
http.createServer(async(req,res)=>{const chunks=[];for await(const c of req)chunks.push(c);const body=chunks.length?Buffer.concat(chunks):undefined;
 const r=await W.default.fetch(new Request('http://localhost:8766'+req.url,{method:req.method,headers:req.headers,body:req.method==='GET'?undefined:body}),env);
 if(req.url==='/__tg'){res.end(JSON.stringify(tgCalls));return}
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}).listen(8766,()=>console.log('listening'));
