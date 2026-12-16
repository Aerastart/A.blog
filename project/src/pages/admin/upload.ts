import type {APIRoute} from 'astro';
import {authorized,challenge} from '../../lib/admin';
import {saveMedia} from '../../lib/media';
export const POST:APIRoute=async({request,url})=>{if(!authorized(request))return challenge();if(request.headers.get('origin')!==url.origin)return new Response('Forbidden',{status:403});const n=Number(request.headers.get('content-length'));if(!Number.isSafeInteger(n)||n<=0||n>51*1024*1024)return new Response('Invalid upload size',{status:413});try{const f=(await request.formData()).get('file');if(!(f instanceof File))throw Error();return Response.json({url:await saveMedia(f)},{headers:{'Cache-Control':'no-store'}});}catch{return new Response('Upload failed',{status:400});}};
