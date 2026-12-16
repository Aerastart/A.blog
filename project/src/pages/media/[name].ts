import type {APIRoute} from 'astro';
import {stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {Readable} from 'node:stream';
import {join} from 'node:path';
import {mediaRoot,validName,types} from '../../lib/media';
export const GET:APIRoute=async({params,request})=>{const name=params.name||'';if(!validName(name))return new Response(null,{status:404});try{const path=join(mediaRoot(),name),s=await stat(path);if(!s.isFile()||s.size===0)throw Error();const headers=new Headers({'Content-Type':Object.keys(types).find(k=>types[k]===name.split('.').pop())||'application/octet-stream','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes','Cache-Control':'public, max-age=86400'});let start=0,end=s.size-1,status=200;const range=request.headers.get('range');if(range){const m=/^bytes=(\d*)-(\d*)$/.exec(range);if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+s.size}});if(!m[1]){const suffix=Number(m[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+s.size}});start=Math.max(0,s.size-suffix);}else{start=Number(m[1]);end=m[2]?Math.min(Number(m[2]),end):end;}if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=s.size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+s.size}});status=206;headers.set('Content-Range', 'bytes '+start+'-'+end+'/'+s.size);}headers.set('Content-Length',String(end-start+1));if(request.method==='HEAD')return new Response(null,{status,headers});return new Response(Readable.toWeb(createReadStream(path,{start,end})) as ReadableStream,{status,headers});}catch{return new Response(null,{status:404});}};

export const HEAD=GET;
