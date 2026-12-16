import type {APIRoute} from 'astro';
import {authorized,challenge} from '../../lib/admin';
import {renderMarkdown} from '../../lib/markdown';
export const POST:APIRoute=async({request,url})=>{
 if(!authorized(request))return challenge();
 if(request.headers.get('origin')!==url.origin)return new Response('Forbidden',{status:403});
 const n=Number(request.headers.get('content-length'));if(!Number.isSafeInteger(n)||n<0||n>800000)return new Response('Too large',{status:413});
 if(!request.headers.get('content-type')?.startsWith('text/plain'))return new Response('Unsupported type',{status:415});
 const body=await request.text();
 if(body.length>200000)return new Response('Too large',{status:413});
 return new Response(renderMarkdown(body),{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; sandbox",'X-Content-Type-Options':'nosniff'}});
};
