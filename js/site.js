/* 107-2쪽: 학생이 만든 HTML을 올리고 격리된 창에서 보여 줘요.
   저장: images/{반}/{id}에 {html, map}을 base64로 담아요. 보안 규칙이 이미지 머리말만 허용해서 같은 머리말을 붙여요. */
const SITE_TOOL='웹사이트 (HTML)',SITE_HEAD='data:image/png;base64,',isSite=w=>w?.tool===SITE_TOOL;
const Site=(()=>{
  const IMG=/\.(jpe?g|png|webp|gif|svg)$/i,key=s=>{try{s=decodeURIComponent(s)}catch(e){}return s.normalize('NFC').toLowerCase().replace(/^.*[\\/]/,'')},esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const b64=s=>{const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=32768)o+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(o)};
  const pack=o=>SITE_HEAD+b64(JSON.stringify(o)),unpack=d=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(d.slice(SITE_HEAD.length)),c=>c.charCodeAt(0))));
  const text=async f=>{const b=await f.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){return new TextDecoder('euc-kr').decode(b)}};
  /* AI가 준 답을 통째로 붙여 넣어도 코드만 골라요 */
  const tidy=t=>{const m=t.match(/```(?:html)?\s*\n([\s\S]*?<[\s\S]*?)```/i);t=(m?m[1]:t).trim();const i=t.search(/<!doctype|<html/i),j=t.toLowerCase().lastIndexOf('</html>');if(i>0)t=t.slice(i);const k=j>0?t.toLowerCase().lastIndexOf('</html>'):-1;return k>0?t.slice(0,k+7):t};
  const ok=t=>/<(html|body|main|section|div|h1|style)[\s>]/i.test(t);
  /* 따로 있는 css, js 파일을 HTML 안에 넣어요 */
  function inline(h,files){
    const need=[],get=u=>{if(/^(https?:)?\/\//i.test(u)||/^data:/i.test(u))return null;const f=files[key(u.split(/[?#]/)[0])];if(f==null)need.push(key(u));return f};
    h=h.replace(/<link\b[^>]*>/gi,t=>{const u=/stylesheet/i.test(t)&&t.match(/href\s*=\s*["']?([^"'\s>]+)/i);const f=u&&get(u[1]);return f==null?t:'<style>\n'+f+'\n</style>'});
    h=h.replace(/<script\b([^>]*)\bsrc\s*=\s*["']?([^"'\s>]+)["']?([^>]*)>\s*<\/script>/gi,(t,a,u,b)=>{const f=get(u);return f==null?t:`<script${/module/.test(a+b)?' type="module"':''}>document.readyState;\n${f.replace(/<\/script/gi,'<\\/script')}\n</script>`});
    return{h,need};
  }
  /* 코드 안에 통째로 들어 있는 큰 그림은 따로 떼어 저장해요 */
  function lift(h){const loc={};let n=0;h=h.replace(/data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]{12000,}/g,u=>{const k=Object.keys(loc).find(k=>loc[k]===u)||`embed_${++n}.png`;loc[k]=u;return'images/'+k});return{h,loc}}
  const refs=h=>{const s=new Set;for(const m of h.matchAll(/["'`(=,\s]((?:[^"'`()<>=,\n]*\/)?[^"'`()<>=,\n\/]+\.(?:jpe?g|png|webp|gif|svg))(?=["'`)\s,?>])/gi))if(!/^\s*(https?:)?\/\//i.test(m[1])&&!/data:/.test(m[1]))s.add(key(m[1].trim()));return[...s]};
  /* 저장된 그림을 코드 속 파일 이름 자리에 넣고, 안전 설정을 붙여요 */
  function build(h,pics){
    for(const [k,u] of Object.entries(pics))for(const n of new Set([k,encodeURI(k),encodeURIComponent(k),k.normalize('NFD')]))h=h.replace(new RegExp('(["\'`(=,\\s])(?:[^"\'`()<>=,\\s]*\\/)?'+esc(n)+'(?=["\'`)\\s,?>])','gi'),(_,a)=>a+u);
    const csp="default-src 'none';img-src data: blob: https:;media-src data: blob:;style-src 'unsafe-inline' https:;font-src data: https:;script-src 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://unpkg.com https://cdn.tailwindcss.com;connect-src 'none';frame-src 'none';form-action 'none'";
    const sh=`<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><script>(()=>{const S=()=>{const m={};return{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]},clear:()=>{for(const k in m)delete m[k]},key:i=>Object.keys(m)[i]??null,get length(){return Object.keys(m).length}}};for(const k of['localStorage','sessionStorage'])try{Object.defineProperty(window,k,{value:S(),configurable:true})}catch(e){}addEventListener('error',e=>{const t=e.target,s=t&&t.tagName==='IMG'&&t.getAttribute('src')||'',i=s.indexOf('data:image');if(i>0){e.stopImmediatePropagation();t.src=s.slice(i)}},true);addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a&&!/^(#|javascript:)/i.test(a.getAttribute('href')))e.preventDefault()},true);addEventListener('submit',e=>e.preventDefault(),true)})()<\/script>`;
    const at=h.match(/<head\b[^>]*>/i)||h.match(/<html\b[^>]*>/i)||h.match(/<!doctype[^>]*>/i);
    return at?h.slice(0,at.index+at[0].length)+sh+h.slice(at.index+at[0].length):'<!doctype html>'+sh+h;
  }
  /* 투명한 배경을 살리면서 저장할 수 있는 크기로 줄여요 */
  async function small(u,max=1100){
    if(u.length<=680000&&/^data:image\/(jpeg|png|webp);/.test(u))return u;const i=new Image;await new Promise((a,b)=>{i.onload=a;i.onerror=()=>b(new Error('이미지를 읽을 수 없어요.'));i.src=u});
    for(;max>200;max*=.75){const s=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);const d=c.toDataURL('image/webp',.82);if(d.length<=680000)return d}throw new Error('이미지가 너무 커요.');
  }
  const url=f=>new Promise((a,b)=>{const r=new FileReader;r.onload=()=>a(r.result);r.onerror=b;r.readAsDataURL(f)});
  /* 전시회 카드 그림: 사이트의 첫 이미지와 제목 */
  async function card(title,pic){
    const c=document.createElement('canvas');c.width=280;c.height=210;const x=c.getContext('2d');x.fillStyle='#14234B';x.fillRect(0,0,280,210);
    if(pic)try{const i=new Image;await new Promise((a,b)=>{i.onload=a;i.onerror=b;i.src=pic});const s=Math.max(280/i.width,188/i.height);x.save();x.beginPath();x.rect(0,22,280,188);x.clip();x.fillStyle='#fff';x.fillRect(0,22,280,188);x.drawImage(i,140-i.width*s/2,22,i.width*s,i.height*s);x.restore()}catch(e){pic=''}
    x.fillStyle='#fff';x.fillRect(0,0,280,22);['#EF6B5B','#F2B84B','#1F8A84'].forEach((k,i)=>{x.fillStyle=k;x.beginPath();x.arc(13+i*14,11,4,0,7);x.fill()});
    if(!pic){x.fillStyle='#FFD98A';x.font='700 22px "Pretendard Variable","Noto Sans KR","Malgun Gothic",sans-serif';x.textAlign='center';let l='',y=108;for(const ch of title.slice(0,30)){if(x.measureText(l+ch).width>240){x.fillText(l,140,y);y+=30;l=''}l+=ch}x.fillText(l,140,y)}
    return c.toDataURL('image/jpeg',.75);
  }
  return{IMG,key,pack,unpack,text,tidy,ok,inline,lift,refs,build,small,url,card};
})();
