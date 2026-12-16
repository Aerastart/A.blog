// Deliberately limited Markdown subset; escape all user HTML first.
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
function inline(s:string){return s.split(/(`[^`]+`|!?\[[^\]\n]+\]\([^\s)]+\))/g).map(part=>{if(part.startsWith('`')&&part.endsWith('`'))return '<code>'+escape(part.slice(1,-1))+'</code>';const m=/^(!?)\[([^\]]+)\]\(([^)]+)\)$/.exec(part);if(m){const url=m[3];let safe=false;try{safe=['http:','https:'].includes(new URL(url).protocol);}catch{safe=/^\/media\/[0-9a-f-]{36}\.(jpg|png|webp|gif)$/.test(url);}if(safe)return m[1]?'<img loading="lazy" src="'+escape(url)+'" alt="'+escape(m[2])+'">':'<a href="'+escape(url)+'" rel="noopener noreferrer">'+escape(m[2])+'</a>';}return escape(part).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');}).join('');}
export function renderMarkdown(source:string){
 const lines=source.replace(/\r\n?/g,'\n').split('\n');let out:string[]=[],code:string[]=[],fenced=false,list='';
 const close=()=>{if(list){out.push('</'+list+'>');list='';}};
 for(const line of lines){if(line.startsWith('\x60\x60\x60')){close();if(fenced){out.push('<pre><code>'+escape(code.join('\n'))+'</code></pre>');code=[];}fenced=!fenced;continue;}if(fenced){code.push(line);continue;}
 const item=line.match(/^([-*]|\d+\.) (.+)$/);if(item){const tag=/^\d/.test(item[1])?'ol':'ul';if(list!==tag){close();out.push('<'+tag+'>');list=tag;}out.push('<li>'+inline(item[2])+'</li>');continue;}close();const h=line.match(/^(#{1,6}) (.+)$/);if(h){const n=Math.min(6,h[1].length+1);out.push('<h'+n+'>'+inline(h[2])+'</h'+n+'>');}else if(line.startsWith('> ')){out.push('<blockquote>'+inline(line.slice(2))+'</blockquote>');}else if(/^\s*(?:---|\*\*\*)\s*$/.test(line)){out.push('<hr>');}else if(line.trim()){out.push('<p>'+inline(line)+'</p>');}}
 close();if(fenced)out.push('<pre><code>'+escape(code.join('\n'))+'</code></pre>');return out.join('\n');
}
