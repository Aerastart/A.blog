import type {APIRoute} from 'astro';
import {db} from '../../lib/db';
import {normalizeContact,checkPassword,newSession} from '../../lib/accounts';
export const POST:APIRoute=async({request,url,cookies,redirect})=>{if(process.env.BLOG_ACCOUNTS_ENABLED!=='1')return new Response('Unavailable',{status:503});if(request.headers.get('origin')!==url.origin)return new Response('Forbidden',{status:403});return new Response('Account activation and rate limiting required',{status:503});};
