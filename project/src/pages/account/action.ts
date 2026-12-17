import type {APIRoute} from 'astro';
import {normalizeContact} from '../../lib/accounts';
import {ready,limit,send,register,login,logout} from '../../lib/account-service';
export const POST:APIRoute=async({request,url,cookies,clientAddress,redirect})=>{
if(!ready())return new Response('Unavailable',{status:503});
if(request.headers.get('origin')!==url.origin)return new Response('Forbidden',{status:403});
const n=Number(request.headers.get('content-length'));if(!Number.isSafeInteger(n)||n<1||n>8192||!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))return new Response('Invalid request',{status:400});
const done=(status:string)=>redirect('/account?status='+status,303);
if(!limit('ip:'+clientAddress,30,600000))return done('limited');
try{const f=await request.formData();const get=(k:string)=>String(f.get(k)??'');const action=get('action');
if(action==='logout'){logout(cookies.get('blog_session')?.value??'');cookies.delete('blog_session',{path:'/'});return done('logout');}
const channel=get('channel');const contact=normalizeContact(channel,get('contact'));const password=get('password');if(!contact)return done('invalid');
if(!limit('contact:'+contact,10,600000))return done('limited');
if(action==='send')return done(await send(channel as 'email'|'phone',contact)?'sent':'delivery');
if(password.length<12||password.length>128)return done('invalid');
if(action==='register')return done(await register(channel,contact,password,get('code'))?'registered':'invalid');
if(action==='login'){const token=await login(contact,password);if(!token)return done('invalid');cookies.set('blog_session',token,{path:'/',httpOnly:true,sameSite:'lax',secure:!import.meta.env.DEV,maxAge:604800});return done('login');}
return done('invalid');}catch{return done('unavailable');}};
