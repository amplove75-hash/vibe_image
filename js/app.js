const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mmss=t=>{t=Math.max(0,Math.ceil(t/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const badge=p=>META[p-1][1],title=p=>META[p-1][0];
const wait=t=>new Promise(r=>setTimeout(r,t));
function shrink(file,max=900){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),i=new Image;i.onload=()=>{const s=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.76))};i.onerror=()=>no(new Error('이미지 파일만 올릴 수 있어요.'));i.src=u})}
function qr(t){if(typeof qrcode==='undefined')return'<p class="m">QR을 그릴 수 없어요. 링크를 그대로 공유해 주세요.</p>';const q=qrcode(0,'M');q.addData(unescape(encodeURIComponent(t)));q.make();return'<div class="qr">'+q.createSvgTag({cellSize:4,margin:2,scalable:true})+'</div>'}

/* 두 화면이 함께 쓰는 틀 */
function Base(root,raw,tag){
  root.classList.add('app');
  const o={root,imgs:{},$:s=>root.querySelector(s),off:0,dead:false};
  o.now=()=>Date.now()+o.off;
  o.api=async(fn,a={},tries=1)=>{for(let i=0;;i++){try{return await raw(fn,{...o.auth,...a})}catch(e){if(e.message==='LOGIN'){o.logout&&o.logout();throw new Error('다시 들어와 주세요.')}if(!e.net||i>=tries-1)throw e;await wait(600*2**i+Math.random()*900)}}};
  o.say=m=>{o.$('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=m;root.append(d);setTimeout(()=>d.remove(),2800)};
  o.guard=f=>async(...a)=>{try{return await f(...a)}catch(e){o.say(e.message)}};
  o.copy=async t=>{try{await navigator.clipboard.writeText(t);o.say('복사했어요.')}catch(e){const x=document.createElement('textarea');x.value=t;root.append(x);x.select();let k=false;try{k=document.execCommand('copy')}catch(_){}x.remove();o.say(k?'복사했어요.':'복사하지 못했어요. 글을 직접 선택해 주세요.')}};
  o.src=n=>o.imgs['s'+n]||(o.imgs['s'+n]=Promise.resolve('slides/'+String(n).padStart(3,'0')+'.webp?v=5'));
  o.pic=id=>o.imgs[id]||(o.imgs[id]=o.api('img',{id},4).catch(e=>{delete o.imgs[id];throw e}));
  o.fill=(el=root)=>el.querySelectorAll('img[data-i]').forEach(i=>{const id=i.dataset.i;delete i.dataset.i;o.pic(id).then(s=>{i.src=s}).catch(()=>{i.alt='이미지를 불러오지 못했어요'})});
  o.slide=(box,n)=>{box.dataset.n=n;const set=(img,er)=>{if(box.dataset.n!=n)return;let i=box.querySelector('img'),e=box.querySelector('.er');if(img){if(!i){i=new Image;box.prepend(i)}i.alt=no(n)+'쪽 '+title(n);i.src=img}e?.remove();if(er)box.insertAdjacentHTML('beforeend','<div class="er">'+E(er)+'</div>')};const slow=setTimeout(()=>set(null,no(n)+'쪽을 불러오는 중…'),500);o.src(n).then(s=>{clearTimeout(slow);set(s)}).catch(e=>{clearTimeout(slow);set(null,e.message)});clearTimeout(o.pre);o.pre=setTimeout(()=>{for(const k of[near(n,1),near(n,2)])if(k!==n)o.src(k).then(s=>{new Image().src=s}).catch(()=>{})},600+Math.random()*1500)};
  o.dlg=(h)=>{o.$('dialog')?.remove();const d=document.createElement('dialog');d.innerHTML='<div class="in">'+h+'</div>';root.append(d);d.addEventListener('close',()=>d.remove());d.showModal();o.fill(d);return d};
  o.ask=(m,b)=>new Promise(r=>{const d=o.dlg(`<h3>${E(m)}</h3><div class="row"><button class="warn" data-y>${E(b)}</button><button data-n>취소</button></div>`);let y=false;d.querySelector('[data-y]').onclick=()=>{y=true;d.close()};d.querySelector('[data-n]').onclick=()=>d.close();d.addEventListener('close',()=>r(y))});
  o.on=A=>root.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b||!root.contains(b))return;const f=A[b.dataset.a];if(f)Promise.resolve().then(()=>f(b.dataset.v,b)).catch(e=>o.say(e.message))});
  o.loop=(f,ms)=>{const go=async()=>{if(o.dead)return;if(o.auth&&!document.hidden){try{await f()}catch(e){}}setTimeout(go,ms*(.85+Math.random()*.3))};go()};
  /* 사이트 보기: 격리된 창(sandbox)이라 학생 코드가 이 플랫폼에 손대지 못해요 */
  o.siteHtml=async w=>{const p=w.pack||Site.unpack(await o.pic(w.img)),m={};await Promise.all(Object.entries(p.map||{}).map(async([k,id])=>{try{m[k]=await o.pic(id)}catch(e){}}));return Site.build(p.html,{...m,...p.loc})};
  o.visit=(L,i,fb)=>{
    o.$('.vis')?.remove();const v=document.createElement('div');v.className='vis';v.setAttribute('role','dialog');v.setAttribute('aria-label','사이트 보기');root.append(v);let u='',n=0;
    const shut=()=>{URL.revokeObjectURL(u);removeEventListener('keydown',esc);v.remove()},esc=e=>{if(e.key==='Escape'&&!o.$('dialog'))shut()};addEventListener('keydown',esc);
    const show=async()=>{const w=L[i],k=++n;v.innerHTML=`<div class="vb"><b>${E(w.title)}</b><span>${E(w.nick||'')}</span><span class="sp"></span>${L.length>1?`<button data-p>이전</button><span>${i+1} / ${L.length}</span><button data-n>다음</button>`:''}${fb&&!w.mine&&w.id?'<button data-f>피드백 쓰기</button>':''}<button data-x class="gold">닫기</button></div><p class="vm">사이트를 여는 중…</p>`;
      const on=(s,f)=>{const b=v.querySelector(s);if(b)b.onclick=f};on('[data-x]',shut);on('[data-p]',()=>{i=(i+L.length-1)%L.length;show()});on('[data-n]',()=>{i=(i+1)%L.length;show()});on('[data-f]',()=>fb(w.id));v.querySelector('[data-x]').focus();
      try{const h=await o.siteHtml(w);if(k!==n||!v.isConnected)return;URL.revokeObjectURL(u);u=URL.createObjectURL(new Blob([h],{type:'text/html'}));const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.referrerPolicy='no-referrer';f.title=w.title;f.src=u;v.querySelector('.vm').replaceWith(f)}catch(e){if(k===n&&v.isConnected)v.querySelector('.vm').textContent='사이트를 열지 못했어요. '+e.message}};
    show();
  };
  o.lab=w=>`<div><h3>${E(w.title)}</h3><p class="m">${E(w.nick)} · ${E(LESSONS[w.lesson]?.[2]||'')}</p></div>${w.tool?`<p><b>도구</b> ${E(w.tool)}</p>`:''}${w.prompt?`<p><b>프롬프트</b> ${E(w.prompt)}</p>`:''}${w.desc?`<p>${E(w.desc)}</p>`:''}<p class="tag y" style="justify-self:start">AI로 생성한 이미지를 바탕으로 편집해 완성</p>`;
  return o;
}
const lessonOpts=(v,from=0)=>LESSONS.map((l,i)=>i<from?'':`<option value="${i}"${i==v?' selected':''}>${l[2]}</option>`).join('');
const hero=t=>`<div class="hero"><i>${['#EF6B5B','#1F8A84','#F2B84B','#6C7BE8','#C9A24B','#4A5F9E'].map(c=>`<s style="background:${c}"></s>`).join('')}</i><h1>AI 아트<br>스튜디오</h1><p>${t}</p></div>`;
const tint=(el,p)=>{const l=lessonOf(p);el.style.setProperty('--c',LESSONS[l][3]);el.style.setProperty('--ci',[1,3,4,5].includes(l)?'#0E1730':'#fff')};

/* ================= 학생 화면 ================= */
function Student(root,raw,opt={}){
  const o=Base(root,raw),key=opt.key||'aas_student';
  let me=null,S=null,page=1,ans={},view='class',hand='',handAt=0,mood='',seenV=-1,seenT=0,dirty={},cam=null,timers={},busy={},G=null;
  const draft=()=>LS.set(key+'_d',{num:me?.num,cls:me?.cls,dirty});
  o.auth=null;
  o.logout=()=>{if(!me)return;const c=me.cls;o.auth=me=S=null;LS.set(key,null);raw('leave').catch(()=>{}).then(()=>join('',{cls:c}))};
  let cls0=null;
  async function join(er='',d={}){
    let c=(d.cls??(location.hash.match(/^#(\d{6})$/)||[])[1])||'';
    if(c&&cls0?.code!==c){root.innerHTML='<p style="padding:24px">반을 찾는 중…</p>';try{cls0={code:c,name:(await raw('cls',{cls:c})).name}}catch(e){er=er||e.message;c='';cls0=null}}
    const known=c&&cls0?.code===c;
    root.innerHTML=`<div class="join">${hero('텍스트 한 줄로 그림을 만드는 6차시 창작 여정')}<div>${known?`<h2>${E(cls0.name)}</h2>`:'<h2>우리 반에 들어가기</h2>'}<form>${known?'':'<label>반 코드 6자리<input id="cls" name="cls" inputmode="numeric" maxlength="6" autocomplete="off" required></label>'}<label>닉네임<input id="nick" name="nick" maxlength="12" autocomplete="off" required value="${E(d.nick||'')}"></label><p class="m">실명은 쓰지 않아요. 다음 시간에도 같은 닉네임으로 이어서 해요.</p><p class="er2" role="alert">${E(er)}</p><button class="pri">들어가기</button></form>${known?'<button data-a="other" class="sm" style="justify-self:start">다른 반이에요</button>':''}</div></div>`;
    root.querySelector('form').onsubmit=async e=>{e.preventDefault();const f={cls:c,...Object.fromEntries(new FormData(e.target))},b=e.target.querySelector('button');b.disabled=true;b.textContent='들어가는 중…';try{await enter(await raw('join',f))}catch(x){x.message==='TAKEN'?taken(f):join(x.message,f)}};
  }
  function taken(f){
    root.innerHTML=`<div class="join">${hero('텍스트 한 줄로 그림을 만드는 6차시 창작 여정')}<div><h2>‘${E(f.nick)}’은 이미 쓰고 있는 닉네임이에요</h2><p>내가 전에 만든 닉네임이면 선생님 확인을 받고 이어서 할 수 있어요.</p><button class="pri" data-y style="justify-self:start">제 닉네임이에요</button><button data-n style="justify-self:start">다른 닉네임으로 할게요</button><p class="m w" role="status"></p></div></div>`;
    let stop=false;root.querySelector('[data-n]').onclick=()=>{stop=true;raw('unclaim',f).catch(()=>{});join('',{cls:f.cls})};
    root.querySelector('[data-y]').onclick=async e=>{e.target.disabled=true;root.querySelector('.w').textContent='선생님께 알렸어요. 허락하면 자동으로 들어가요.';try{const r=await raw('claim',f);if(!stop)await enter(r)}catch(x){if(!stop)join(x.message==='TAKEN'?'선생님이 허락하지 않았어요. 다른 닉네임을 써 주세요.':x.message,f)}};
  }
  async function enter(r){
    me=r;o.auth={cls:r.cls,num:r.num,token:r.token,nick:r.nick};LS.set(key,r);
    ans=await o.api('mine',{},4);
    const d=LS.get(key+'_d');dirty={};if(d&&d.num===r.num&&d.cls===r.cls)for(const p in d.dirty){ans[p]=d.dirty[p];touch(p)}
    seenV=-1;hand='';mood='';view='class';shell();await tick(true);
  }
  function shell(){
    root.innerHTML=`<div class="top"><b></b><span class="sp"></span><span class="tim" hidden></span><nav class="row"><button data-a="view" data-v="class">수업</button><button data-a="view" data-v="book">내 워크북</button><button data-a="view" data-v="gal">작품관</button><button data-a="out">나가기</button></nav></div><div class="bn" hidden></div><div class="scr"></div><div class="nav"><button data-a="go" data-v="-1">이전</button><button data-a="go" data-v="1">다음</button><span class="m pg"></span><span class="sp"></span><span class="row moods" role="group" aria-label="이해 정도"><button class="sm" data-a="mood" data-v="ok">이해했어요</button><button class="sm" data-a="mood" data-v="hm">헷갈려요</button></span><button data-a="hand" class="hb">손들기</button></div>`;
    draw();
  }
  const max=()=>S?S.follow?S.page:LESSONS[Math.max(lessonOf(S.page),0)][1]:1;
  let qk='',qpk=null;
  async function qpick(k){
    const z=S?.quiz;if(!z||z.ph!=='ask'||qpk!=null||o.now()<z.start||o.now()>z.start+z.len)return;qpk=k;qk='';quizUI();
    try{await o.api('qans',{q:z.i,run:z.run,a:k},4)}catch(e){o.say(e.message);if(S?.quiz?.i===z.i&&S.quiz.ph==='ask'){qpk=null;qk='';quizUI()}}
  }
  function quizUI(){
    const z=S?.quiz;let el=o.$('.qz1');if(!z){el?.remove();qk='';qpk=null;return}
    const id=z.run+'-'+z.i;if(quizUI.id!==id){quizUI.id=id;qpk=null;if(z.ph==='ask')o.api('qmine',{q:z.i,run:z.run}).then(a=>{if(quizUI.id===id&&qpk==null&&a!=null){qpk=a;qk='';quizUI()}}).catch(()=>{})}
    const now=o.now(),wait=z.ph==='ask'&&now<z.start,over=z.ph==='ask'&&now>z.start+z.len,k=[id,z.ph,wait,over,qpk].join();
    if(!el){el=document.createElement('div');el.className='qz1';root.append(el);qk=''}
    if(k!==qk){qk=k;const L=qrank(z.sc),me1=L.find(r=>r.id===me.num),Q=QUIZ[z.i],pt=z.last?.[me.num]||0,head=`<div class="qh"><span class="tag">${z.i+1} / ${QUIZ.length}</span><b>${E(me.nick)}</b><span class="sp"></span><b>${(me1?.score||0).toLocaleString()}점</b></div>`;
      if(z.ph==='lobby')el.innerHTML='<div class="qmid"><h2>AI 아트 퀴즈 대회</h2><p>모두 15문제예요. 빨리 맞힐수록 점수가 높아요.<br>선생님이 시작할 때까지 기다려 주세요.</p></div>';
      else if(wait)el.innerHTML=head+`<div class="qmid"><p>${z.i+1}번 문제</p><p class="n" data-cd></p></div>`;
      else if(z.ph==='ask')el.innerHTML=head+`<div class="qbar"><s></s></div><h2>${Q.q}</h2>${qopts(z,z.i,!over,over&&qpk==null?-1:qpk)}<p class="qw" role="status">${qpk!=null?'답을 보냈어요. 결과를 기다려요.':over?'시간이 끝났어요.':'답을 하나 골라요. 고르면 바꿀 수 없어요.'}</p>`;
      else if(z.ph==='show')el.innerHTML=head+`<h2>${pt?'맞았어요! +'+pt+'점':qpk==null?'답을 고르지 못했어요':'아쉬워요'}</h2>${qopts(z,z.i,false,qpk)}<p class="qw">${Q.w}</p>`;
      else{el.innerHTML=`<div class="qmid" style="flex:none;padding-top:10px"><h2>${z.ph==='end'?'퀴즈 대회 끝!':'지금까지 순위'}</h2><p style="font-size:22px">${me1?`나는 ${me1.rank}위, ${me1.score.toLocaleString()}점이에요.`:'아직 점수가 없어요.'}</p></div>${qboard(L,me.num,5)}`;qnames(el,L)}}
    const cd=el.querySelector('[data-cd]');if(cd)cd.textContent=Math.max(1,Math.ceil((z.start-now)/1000));const b=el.querySelector('.qbar s');if(b)b.style.width=Math.max(0,Math.min(100,(z.start+z.len-now)/z.len*100))+'%';
  }
  const shutVis=()=>o.$('.vis [data-x]')?.click();
  function bars(){
    quizUI();if(S?.lock||S?.quiz)shutVis();
    if(!me||!o.$('.top'))return;tint(o.$('.top'),page);
    o.$('.top b').textContent=LESSONS[lessonOf(page)][2];
    root.querySelectorAll('.top [data-a=view]').forEach(b=>b.classList.toggle('on',b.dataset.v===view));
    root.querySelectorAll('.moods button').forEach(b=>{b.classList.toggle('on',b.dataset.v===mood);b.setAttribute('aria-pressed',b.dataset.v===mood)});
    const h=o.$('.hb');h.textContent=hand?'손 내리기':'손들기';h.classList.toggle('warn',!!hand);
    o.$('.pg').textContent=no(page)+' / 111쪽';
    const g=root.querySelectorAll('.nav [data-a=go]');g[0].disabled=page<=1;g[1].disabled=ORDER.indexOf(page)>=ORDER.indexOf(max());
    const n=o.$('.bn'),away=S&&S.follow&&page!==S.page;let t='';
    if(S?.notice)t+=`<span>${E(S.notice)}</span>`;
    if(S?.spot)t+=`<span>함께 보는 생각: ${E(S.spot)}</span>`;
    if(away)t+=`<span>선생님은 ${no(S.page)}쪽을 보고 있어요.</span><button class="sm" data-a="back">선생님 쪽으로</button>`;
    if(n.dataset.t!==t){n.dataset.t=t;n.innerHTML=t}n.hidden=!t;
    const L=o.$('.lock');if(S?.lock&&!L)root.insertAdjacentHTML('beforeend','<div class="lock" role="alert"><p>선생님을 봐 주세요</p><span>곧 이어서 할 수 있어요. 쓰던 내용은 저장돼 있어요.</span></div>');if(!S?.lock)L?.remove();
  }
  function draw(){
    const el=o.$('.scr');if(!el)return;shutVis();el.scrollTop=0;cam?.stop();cam=null;
    if(view==='class'){
      const F=ACT[page]||[],l=lessonOf(page);
      el.innerHTML=`<div class="cols"><div style="display:grid;gap:10px"><div class="slide"></div>${HELP[l]?`<div class="row"><button class="sm" data-a="help" data-v="${HELP[l]}">막혔을 때 보는 해결표</button></div>`:''}</div><div class="card act"><div class="row"><h2>${E(title(page))}</h2><span class="tag">${E(badge(page))}</span><span class="sp"></span><span class="m sv" role="status"></span></div>${F.length?F.map((f,i)=>field(f,i)).join(''):`<p>${badge(page)==='문제 해결'?'지금 겪는 문제를 표에서 찾아보세요. 그래도 안 되면 손을 들어 주세요.':'이 쪽은 함께 보며 이야기해요. 이해한 정도를 아래 버튼으로 알려 주세요.'}</p>`}${fields(page).length?`<div><button class="sm" data-a="dl" data-v="p${page}">이 활동지 PDF로 받기</button></div>`:''}</div></div>${page===113?'<section class="card exh"><p class="m">전시회를 불러오는 중…</p></section>':''}`;
      if(page===113)exhibit(true);
      o.slide(o.$('.slide'),page);o.fill(el);F.forEach((f,i)=>wire(f,i));
    }else if(view==='book'){
      el.innerHTML=`<div class="wb"><div class="card"><div class="row"><h2>내 활동지</h2><span class="tag y">전체 진도율 ${overall(Object.fromEntries(PAGES.map(p=>[p,pct(p,ans[p]||{})])))}%</span><span class="sp"></span><button class="pri" data-a="dl" data-v="all">전체 PDF로 받기</button></div><p class="m">쓴 내용이 있는 활동만 담겨요. 전체로 받으면 작품관에 올린 내 작품도 함께 담겨요.</p></div>${LESSONS.map((l,i)=>{const P=pagesOf(i).filter(p=>fields(p).length);return`<section class="card" style="gap:2px"><div class="row" style="margin-bottom:6px"><h2>${E(l[2])}</h2><span class="sp"></span><button class="sm" data-a="dl" data-v="${i}"${Sheet.filled(ans,i).length?'':' disabled'}>PDF로 받기</button></div>${P.map(p=>{const v=pct(p,ans[p]||{});return`<button class="it" data-a="open" data-v="${p}"${l[0]>(LESSONS[lessonOf(max())][1])?' disabled':''}><u role="img" aria-label="${v}퍼센트 완료"><s style="width:${v}%"></s></u><span>${no(p)}쪽 ${E(title(p))}</span></button>`}).join('')}</section>`}).join('')}</div>`;
    }else gallery();
    bars();
  }
  const A=()=>ans[page]||(ans[page]={});
  function field(f,i){
    const v=A()[f.id],id=key+'-'+page+'-'+i,L=f.l?E(f.l):'';
    switch(f.t){
      case'say':return`<p class="m">${L}</p>`;
      case'lk':return`<div><a class="lk" href="${f.u}" target="_blank" rel="noopener">${L}</a></div>`;
      case'tx':return`<div class="f"><label for="${id}">${L}</label>${f.n===1?`<input id="${id}" data-f="${f.id}" maxlength="400" placeholder="${E(f.ph&&'예) '+f.ph)}" value="${E(v)}">`:`<textarea id="${id}" data-f="${f.id}" rows="${f.n}" maxlength="1500" placeholder="${E(f.ph&&'예) '+f.ph)}">${E(v)}</textarea>`}</div>`;
      case'ch':{const r=f.ans&&S?.reveal?.[page];return`<div class="f" data-ch="${i}"><div class="l">${L}</div><div class="opts${f.big?' big':''}" role="group">${f.o.map(x=>`<button data-a="pick" data-v="${E(x)}" data-k="${f.id}" aria-pressed="${v===x}" class="${v===x?'on':''}">${E(x)}</button>`).join('')}</div>${r?`<div class="why ${v===f.ans?'g':'b'}">${v?v===f.ans?'맞았어요. ':'다시 생각해 봐요. ':''}정답은 ${E(f.ans)}. ${E(f.why)}</div>`:''}</div>`}
      case'ck':return`<div class="f ckl"><div class="l">${L}</div>${f.o.map((x,j)=>`<label><input type="checkbox" data-c="${f.id}" data-j="${j}"${(v||[]).includes(j)?' checked':''}><span>${E(x)}</span></label>`).join('')}</div>`;
      case'tb':return`<div class="f"><div class="l">${L}</div><div class="scx"><table class="tb"><tr><th></th>${f.cols.map(c=>`<th>${E(c)}</th>`).join('')}${f.acc?'<th>정확도</th>':''}</tr>${f.rows.map((r,y)=>`<tr><th>${E(r)}</th>${f.cols.map((c,x)=>`<td><input aria-label="${E(r+' '+c)}" data-t="${f.id}" data-rc="${y}_${x}" maxlength="120"${f.num?.includes(x)?' inputmode="numeric"':''} value="${E(v?.[y+'_'+x])}"></td>`).join('')}${f.acc?`<td data-acc="${y}"></td>`:''}</tr>`).join('')}</table></div></div>`;
      case'im':return`<div class="f"><div class="l">${L}</div><div class="pic">${v?`<img data-i="${E(v)}" alt="${L}">`:'눌러서 이미지 고르기'}<input type="file" accept="image/*" aria-label="${L} 이미지 고르기" data-im="${f.id}"></div></div>`;
      case'sk':return`<div class="f"><div class="l">${L}</div><canvas width="260" height="360" data-sk="${f.id}" aria-label="${L} 그림판"></canvas><button class="sm" data-a="wipe" data-v="${f.id}" style="margin-top:6px">지우기</button></div>`;
      case'co':return`<div class="row"><input type="color" id="${id}" data-co="${f.id}" value="${E(v||f.d)}"><label for="${id}">${L}</label></div>`;
      case'bar':return'<div class="bar3" role="img" aria-label="내 색 비율 미리보기"></div>';
      case'pr':return`<div class="mk pr"><label for="${id}"><b>${L}</b></label><p class="m" style="color:#C9D4F0">위 칸을 채우면 자동으로 이어져요. 여기서 직접 고쳐도 돼요.</p><textarea id="${id}" data-f="${f.id}" data-pr="${i}" rows="5" maxlength="1500" placeholder="위 칸을 채우면 여기에 전체 프롬프트가 만들어져요.">${E(v)}</textarea><div class="row"><button data-a="prcp">전체 프롬프트 복사</button><button data-a="prre" data-v="${i}">위 칸으로 다시 만들기</button></div><p style="font-size:15px">복사한 뒤 Leonardo.ai의 프롬프트 칸에 붙여넣고(Ctrl+V) 생성해요. 이름은 닉네임처럼 지어낸 이름만 써요.</p></div>`;
      case'fs':return`<div class="f"><div class="l">${L}</div><p class="m" style="margin-bottom:8px">이미지와 PDF를 ${PF_MAX}개까지 넣을 수 있어요. PDF는 앞 ${PF_PAGES}쪽이 그림으로 들어가요.</p><div class="row"><label class="up">이미지·PDF 넣기<input type="file" multiple accept="image/*,application/pdf,.pdf" data-fs="${f.id}"></label><button data-a="fsold">올렸던 작품 불러오기</button></div><p class="m fsw" role="status"></p><div class="fsx">${fsList(v||[])}</div></div>`;
      case'pf':return`<div class="f"><div class="l">${L}</div><p class="m">HTML은 내용, CSS는 디자인, JavaScript는 움직임을 맡아요. 예시를 하나 골라 입력칸에 넣고, 대괄호 [ ] 안을 내 이야기로 바꿔요.</p>${PF_EX.map((x,j)=>`<details class="ex"><summary><b>${E(x[0])}</b><span class="m">${E(x[1])}</span></summary><p class="pv" data-ex="${j}"></p></details><div class="row"><button class="sm pri" data-a="pfuse" data-v="${j}">이 예시를 입력칸에 넣기</button><button class="sm" data-a="pfcp" data-v="${j}">예시 복사</button></div>`).join('')}</div><div class="mk pr"><div class="row"><label for="${id}"><b>나만의 프롬프트</b></label><span class="sp"></span><button class="sm" data-a="pfnew">직접 입력하기</button></div><textarea id="${id}" data-f="${f.id}" data-pf rows="14" maxlength="4000" placeholder="예시를 넣거나, ‘직접 입력하기’를 눌러 처음부터 써 보세요.">${E(v)}</textarea><p style="font-size:15px">눌러서 내용 더하기</p><div class="row">${PF_ADD.map((x,j)=>`<button class="sm" data-a="pfadd" data-v="${j}">+ ${E(x[0])}</button>`).join('')}</div><p class="pfw" role="status" style="font-size:15px"></p><button data-a="pfcopy" class="gold">내 프롬프트 복사하기</button></div>`;
      case'st':return`<div class="stx">${siteForm()}</div>`;
      case'mk':return`<div class="mk" data-mk="${i}"><b>${L}</b><p></p><button data-a="mk" data-v="${i}">복사하기</button></div>`;
      case'cr':{const t=carry(f);return`<div class="mk"><b>${L}</b><p>${t?E(t):f.p+'쪽을 먼저 채우면 여기에 나타나요.'}</p>${t?`<button data-a="cp" data-v="${E(t)}">복사하기</button>`:`<button data-a="open" data-v="${f.p}">${f.p}쪽 채우러 가기</button>`}</div>`}
      case'cp':return f.o.map(x=>`<div class="cpi"><b>${E(x[0])}</b><p>${E(x[1])}</p>${x[2]?`<p class="m">${E(x[2])}</p>`:''}<div class="row">${f.pre&&ans[40]?.dna?`<button class="sm pri" data-a="cp" data-v="${E(onlyDna(ans[40].dna)+', '+x[1])}">내 DNA와 합쳐서 복사</button>`:''}<button class="sm" data-a="cp" data-v="${E(x[1])}">${x[2]?'한국어 복사':'복사'}</button>${x[2]?`<button class="sm" data-a="cp" data-v="${E(x[2])}">영어 복사</button>`:''}</div></div>`).join('');
      case'gw':return`<div><button class="pri" data-a="${f.fb?'view':'work'}" data-v="${f.fb?'gal':''}">${L}</button></div>`;
      case'cam':return`<div class="cam"></div>`;
      case'rgb':return`<div class="f"><div class="l">숫자 세 개로 색을 만들어요</div><div class="rgbx" style="height:90px;border-radius:8px"></div>${['R 빨강','G 초록','B 파랑'].map((x,j)=>`<label class="row" style="margin-top:8px;flex-wrap:nowrap"><span style="width:60px">${x}</span><input type="range" min="0" max="255" value="${[239,107,91][j]}" data-rgb style="flex:1"><b style="width:36px"></b></label>`).join('')}</div>`;
      case'ac':{const R=ans[75]?.ex||{},P=[0,1,2].map(y=>R[y+'_0']===undefined||R[y+'_0']===''?null:Math.min(100,Number(R[y+'_0'])*10));return P.some(x=>x!==null&&!isNaN(x))?chart(P):`<div class="mk"><p>75쪽 실험 기록표를 채우면 그래프가 그려져요.</p><button data-a="open" data-v="75">75쪽 채우러 가기</button></div>`}
      case'qr':return`<div class="f"><label for="${id}">${L}</label><input id="${id}" data-f="${f.id}" type="url" placeholder="${E(f.ph||'https://www.canva.com/…')}" value="${E(v)}"><div class="qrx" style="margin-top:10px"></div></div>`;
      case'tm':return`<div class="mk"><b>1분 발표 연습</b><p class="tim" style="font-size:38px;line-height:1.1" data-tm>1:00</p><button data-a="tm">시작</button></div>`;
      case'qz':return`<div class="qz"></div>`;
    }return'';
  }
  /* 포트폴리오 화면 */
  const pfx=()=>({nick:me.nick,hero:String(ans[40]?.n||'').split(',')[0].trim(),files:ans[112]?.f||[]});
  const fsList=v=>v.length?`<div class="ths">${v.map((x,i)=>`<figure><img data-i="t:${E(x.i)}" alt=""><input data-fn="${i}" maxlength="60" aria-label="작품 이름" value="${E(x.n)}"><span class="row" style="gap:4px"><button class="sm" data-a="fsget" data-v="${i}">받기</button><button class="sm" data-a="fsrm" data-v="${i}">빼기</button></span></figure>`).join('')}</div>${v.length?'<button class="sm" data-a="fszip" style="margin-top:10px">images 폴더로 모두 받기 (압축 파일)</button>':''}`:'<p class="m">아직 모은 작품이 없어요.</p>';
  const fsDraw=()=>{const b=o.$('.fsx');if(b&&page===112){b.innerHTML=fsList(A().f||[]);o.fill(b)}derive()};
  const fsAdd=L=>{const a=ans[112]||(ans[112]={});a.f=[...(a.f||[]),...L].slice(0,PF_MAX);touch(112);fsDraw()};
  const fsSay=t=>{const e=o.$('.fsw');if(e)e.textContent=t};
  let fsBusy=false;
  async function fsUp(files){
    if(fsBusy)return o.say('앞에 넣은 파일을 올리고 있어요. 잠시만 기다려 주세요.');fsBusy=true;const bad=[];let note='';
    try{for(const [i,f] of files.entries()){
      const left=PF_MAX-(ans[112]?.f||[]).length;if(left<1){bad.push(`${PF_MAX}개까지만 넣을 수 있어요.`);break}
      fsSay(`${f.name} 넣는 중… (${i+1}/${files.length})`);const base=f.name.replace(/\.[^.]*$/,'').slice(0,48);
      try{
        const pdf=f.type==='application/pdf'||/\.pdf$/i.test(f.name);if(f.size>60e6)throw new Error('60MB보다 큰 파일은 넣을 수 없어요.');
        const r=pdf?await pdfPages(f,Math.min(PF_PAGES,left)):{out:[await shrink(f,1100).then(u=>u.length>680000?shrink(f,760):u)],total:1};
        for(const [k,u] of r.out.entries()){const id=await o.api('upload',{data:u},3);if(!me)return;o.imgs[id]=Promise.resolve(u);fsAdd([{n:pdf&&r.total>1?`${base} ${k+1}쪽`:base,i:id}])}
        if(pdf&&r.total>r.out.length)note=`PDF ${r.total}쪽 가운데 앞 ${r.out.length}쪽만 넣었어요. `;
      }catch(e){bad.push(f.name+': '+e.message)}
    }}finally{fsBusy=false;fsSay(note+bad.join(' ')||'작품을 넣었어요. 이름을 알기 쉽게 바꿔 보세요.')}
  }
  async function fsOld(){
    const have=new Set((ans[112]?.f||[]).map(x=>x.i)),L=[];
    for(const p of ORDER)if(p!==112)for(const f of ACT[p]||[]){const i=f.t==='im'&&ans[p]?.[f.id];if(i&&!have.has(i)){have.add(i);L.push({i,n:(p===44?'포즈 '+f.l:f.l).slice(0,60),w:LESSONS[lessonOf(p)][2]})}}
    for(const w of (await o.api('gallery',{},3)).works)if(w.mine&&!isSite(w)&&!have.has(w.img)){have.add(w.img);L.push({i:w.img,n:w.title,w:'작품관'})}
    if(!L.length)return o.say('불러올 이미지가 없어요. 이미지·PDF 넣기로 파일을 골라 주세요.');
    const d=o.dlg(`<h2>올렸던 작품 불러오기</h2><p class="m">포트폴리오에 넣을 작품을 골라요.</p><div class="ths pk">${L.map((x,i)=>`<label><img data-i="t:${E(x.i)}" alt=""><span><input type="checkbox" value="${i}"> ${E(x.n)}</span><span class="m">${E(x.w)}</span></label>`).join('')}</div><p class="er2" role="alert"></p><div class="row"><button class="pri" data-y>고른 작품 넣기</button><button data-n>닫기</button></div>`);
    d.querySelector('[data-n]').onclick=()=>d.close();d.querySelector('[data-y]').onclick=()=>{const S=[...d.querySelectorAll('input:checked')].map(c=>L[c.value]),left=PF_MAX-(ans[112]?.f||[]).length,e=d.querySelector('.er2');if(!S.length)return e.textContent='작품을 하나 이상 골라 주세요.';if(S.length>left)return e.textContent=`${left}개까지 더 넣을 수 있어요.`;fsAdd(S.map(({i,n})=>({i,n})));d.close()};
  }
  /* 온라인 전시회 */
  let SD={html:'',map:{},loc:{},css:{},need:[],title:null,desc:null},exS='';
  const mySite=()=>G?.works.find(w=>w.mine&&isSite(w));
  const siteMiss=()=>{const have=new Set([...Object.keys(SD.map),...Object.keys(SD.loc)]);return Site.refs(SD.html).filter(k=>!have.has(k))};
  function siteForm(){
    const w=mySite(),m=SD.html?siteMiss():[],n=Object.keys(SD.map).length+Object.keys(SD.loc).length;
    return`<div class="f"><div class="l">1. 사이트 파일 넣기</div><p class="m" style="margin-bottom:8px">index.html 파일을 고르거나, AI가 준 코드를 통째로 붙여 넣어요.</p><div class="row"><label class="up">HTML 파일 고르기<input type="file" multiple accept=".html,.htm,.txt,.css,.js,image/*" data-site></label><button data-a="sitepaste">코드 붙여 넣기</button></div><p class="m stm" role="status"></p></div>${SD.html?`<div class="why ${m.length||SD.need.length?'b':'g'}">${SD.need.length?`함께 넣어야 하는 파일이 있어요: ${E(SD.need.join(', '))}<br>`:''}${m.length?`그림 ${m.length}개를 찾지 못했어요: ${E(m.join(', '))}<br>107-1쪽에서 받은 이미지나 images 폴더의 파일을 ‘HTML 파일 고르기’로 더 넣어 주세요.`:SD.need.length?'':`사이트를 읽었어요. 연결된 그림 ${n}개.`}</div><div><button class="pri" data-a="siteprev">미리보기</button></div><div class="f"><label for="stt">2. 사이트 제목</label><input id="stt" data-st="title" maxlength="40" placeholder="예) 별을 모으는 나나의 전시관" value="${E(SD.title??w?.title??'')}"></div><div class="f"><label for="std">한 줄 소개</label><input id="std" data-st="desc" maxlength="200" placeholder="예) 여섯 번의 창작 이야기를 담았어요" value="${E(SD.desc??w?.desc??'')}"></div><label class="row" style="flex-wrap:nowrap;align-items:start"><input type="checkbox" class="stc"><span>실명·얼굴·연락처와 유명 캐릭터가 없고, AI로 만들었다고 밝혔어요.</span></label><p class="er2" role="alert"></p><div><button class="pri" data-a="siteup">${w?'새 사이트로 바꿔 올리기':'온라인 전시회에 올리기'}</button></div>`:''}${w?`<div class="mk"><b>${E(w.title)}</b><p>${w.shown?'우리 반 전시회에 전시 중이에요.':'올렸어요. 선생님이 확인하면 친구들에게 보여요.'}</p><div class="row"><button data-a="visit" data-v="${E(w.id)}">내 사이트 보기</button><button data-a="rm" data-v="${E(w.id)}">내리기</button></div></div>`:''}`;
  }
  const siteDraw=()=>{const e=o.$('.stx');if(e)e.innerHTML=siteForm()};
  function siteSet(html){
    html=Site.tidy(html);if(!Site.ok(html))throw new Error('HTML 코드가 아니에요. AI가 준 코드 전체를 넣어 주세요.');
    const r=Site.inline(html,SD.css),l=Site.lift(r.h);SD.src=html;SD.html=l.h;SD.need=r.need;SD.loc={...SD.loc,...l.loc};
    const F=ans[112]?.f||[],N=pfNames(F),R=new Set(Site.refs(SD.html));SD.map={};N.forEach((n,i)=>{const k=Site.key(n);if(R.has(k)&&!SD.loc[k])SD.map[k]=F[i].i});
  }
  async function siteFiles(L){
    const say=t=>{const e=o.$('.stm');if(e)e.textContent=t};say('파일을 읽는 중…');
    try{
      const H=L.filter(f=>/\.(html?|txt)$/i.test(f.name)),h=H.find(f=>/^index\./i.test(f.name))||H[0];if(!h&&!SD.html&&!L.some(f=>/\.(css|js)$/i.test(f.name)||Site.IMG.test(f.name)))throw new Error('HTML 파일을 골라 주세요.');
      if(h){if(h.size>30e6)throw new Error('HTML 파일이 너무 커요.');SD.loc={};SD.css={}}
      for(const f of L){if(/\.(css|js)$/i.test(f.name))SD.css[Site.key(f.name)]=await Site.text(f);else if(Site.IMG.test(f.name))SD.loc[Site.key(f.name)]=await Site.small(await Site.url(f))}
      const src=h?await Site.text(h):SD.src;if(src)siteSet(src);siteDraw();if(!src)o.$('.stm').textContent='이제 index.html 파일도 골라 주세요.';
    }catch(e){say(e.message)}
  }
  async function siteUp(b){
    const er=m=>{o.$('.stx .er2').textContent=m},t=o.$('#stt').value.trim(),dsc=o.$('#std').value.trim();if(!t)return er('사이트 제목을 적어 주세요.');if(!o.$('.stc').checked)return er('확인 칸에 표시해 주세요.');
    b.disabled=true;b.textContent='올리는 중…';
    try{
      const R=Site.refs(SD.html),map={};for(const k of R){if(SD.map[k])map[k]=SD.map[k];else if(SD.loc[k]){const u=await Site.small(SD.loc[k]),id=await o.api('upload',{data:u},3);o.imgs[id]=Promise.resolve(u);map[k]=id;delete SD.loc[k];SD.map[k]=id}}
      const first=Object.values(map)[0],data=Site.pack({html:SD.html,map}),th=await Site.card(t,first?await o.pic(first).catch(()=>''):'');
      const w=mySite(),r=await o.api('putSite',{data,th,w:{id:w?.id||A().s?.id,title:t,desc:dsc,tool:SITE_TOOL}},3);
      (ans[113]=ans[113]||{}).s={id:r.id,img:r.img,t};touch(113);SD={html:'',map:{},loc:{},css:{},need:[],title:null,desc:null};o.say('올렸어요. 선생님이 확인하면 전시돼요.');await exhibit(true);siteDraw();
    }catch(e){if(b.isConnected){er(e.message);b.disabled=false;b.textContent='온라인 전시회에 올리기'}else o.say(e.message)}
  }
  async function exhibit(force){
    let g;try{g=await o.api('gallery',{},3)}catch(e){const x=o.$('.exh');if(x&&force)x.innerHTML=`<p>${E(e.message)}</p>`;return}
    if(!me||view!=='class'||page!==113)return;const st0=JSON.stringify(mySite()||0);G=g;const x=o.$('.exh'),L=G.works.filter(w=>isSite(w)&&w.shown),k=JSON.stringify([L,G.sent.map(s=>s.work),G.got]);
    if(st0!==JSON.stringify(mySite()||0)&&!SD.html)siteDraw();if(!x||!force&&k===exS)return;exS=k;const mine=mySite(),got=mine?G.got.filter(f=>f.title===mine.title):[];
    x.innerHTML=`<div class="row"><h2>우리 반 온라인 전시회</h2><span class="tag y">${L.length}곳 전시 중</span><span class="sp"></span>${L.length?'<button class="pri" data-a="visit" data-v="">처음부터 둘러보기</button>':''}</div>${got.length?`<div><h3>내 사이트가 받은 피드백</h3>${got.map(f=>`<div class="an"><p><b>${E(f.nick)}</b>${f.a?'\n좋아요: '+E(f.a):''}${f.b?'\n궁금해요: '+E(f.b):''}${f.c?'\n제안해요: '+E(f.c):''}</p></div>`).join('')}</div>`:''}${L.length?`<div class="gal">${L.map(w=>`<article class="wk"><button class="im" data-a="visit" data-v="${E(w.id)}" aria-label="${E(w.title)} 사이트 보기"><img data-i="t:${E(w.img)}" alt=""></button><div class="tx"><h3>${E(w.title)}</h3><p class="m">${E(w.nick)}${w.desc?' · '+E(w.desc):''}</p><div class="row"><button class="sm" data-a="visit" data-v="${E(w.id)}">사이트 보기</button>${w.mine?'<span class="tag">내 사이트</span>':G.sent.some(s=>s.work===w.id)?'<span class="tag y">피드백 보냄</span>':`<button class="sm" data-a="see" data-v="${E(w.id)}">피드백 쓰기</button>`}</div></div></article>`).join('')}</div>`:'<p>아직 전시된 사이트가 없어요. 사이트를 올리고 선생님이 확인하면 여기에 걸려요.</p>'}`;o.fill(x);
  }
  const visit=v=>{o.$('dialog')?.close();const S=G.works.filter(isSite),L=S.filter(w=>w.shown),w=S.find(x=>x.id===v),A1=w&&!w.shown?[w]:L;o.visit(A1,Math.max(0,A1.indexOf(w)),id=>see(id))};
  const fsBlob=async x=>(await fetch(await o.pic(x.i))).blob();
  const pfSet=(t,top)=>{const e=o.$('[data-pf]');if(!e)return;t=t.slice(0,4000);A().p=t;e.value=t;derive();touch(page);e.focus();if(top)e.setSelectionRange(0,0);e.scrollTop=top?0:e.scrollHeight;e.scrollIntoView({block:'center'})};
  const pfOk=async()=>!String(A().p||'').trim()||await o.ask('지금 입력칸에 쓴 내용을 지우고 새로 넣을까요?','새로 넣기');
  const carry=f=>{const t=f.ids.map(k=>ans[f.p]?.[k]).filter(Boolean).join(', ');return f.cut?onlyDna(t):t};
  const chart=P=>{const X=[70,170,270],Y=v=>150-v*1.2,q=P.map((v,i)=>v===null||isNaN(v)?null:[X[i],Y(v),v]).filter(Boolean);return`<svg viewBox="0 0 320 190" role="img" aria-label="사진 수에 따른 정확도 그래프" style="width:100%;font-size:12px" fill="currentColor">${[0,50,100].map(v=>`<path d="M40 ${Y(v)}H310" stroke="var(--line)"/><text x="34" y="${Y(v)+4}" text-anchor="end">${v}</text>`).join('')}<polyline points="${q.map(p=>p[0]+','+p[1]).join(' ')}" fill="none" stroke="#6C7BE8" stroke-width="3"/>${q.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#6C7BE8"/><text x="${p[0]}" y="${p[1]-11}" text-anchor="middle" font-weight="700">${p[2]}%</text>`).join('')}${['5장','20장','50장'].map((t,i)=>`<text x="${X[i]}" y="172" text-anchor="middle">${t}</text>`).join('')}</svg>`};
  function derive(){
    const pr=o.$('[data-pr]');if(pr&&!A().dnaM){const t=compose(ACT[page][pr.dataset.pr],A());if(t||A().dna){A().dna=t;pr.value=t}}
    const pf=o.$('[data-pf]');if(pf){root.querySelectorAll('[data-ex]').forEach(e=>e.textContent=pfFill(PF_EX[e.dataset.ex][2],pfx()));const t=pf.value,n=(t.match(/\[[^\]\n]+\]/g)||[]).length;const miss=t.includes('images/')?pfNames(pfx().files).filter(x=>!t.includes('images/'+x)).length:0;o.$('.pfw').textContent=!t.trim()?'':miss?`모은 작품 ${miss}개가 프롬프트에 없어요. ‘+ 작품 목록’을 누르면 새 목록으로 바뀌어요.`:n?`아직 채울 빈칸 [ ]이 ${n}개 있어요.`:'빈칸을 모두 채웠어요. 복사해서 써 보세요.';o.$('[data-a=pfcopy]').disabled=!t.trim()}
    const pc=o.$('[data-a=prcp]');if(pc)pc.disabled=!A().dna;
    const F=ACT[page]||[];
    root.querySelectorAll('[data-mk]').forEach(el=>{const f=F[el.dataset.mk],t=f.ids.map(k=>A()[k]).filter(Boolean).join(', ');el.querySelector('p').textContent=t||'위 칸을 채우면 한 문장으로 합쳐져요.';el.querySelector('button').disabled=!t});
    root.querySelectorAll('[data-acc]').forEach(td=>{const x=A().ex?.[td.dataset.acc+'_0'];td.textContent=x!==undefined&&x!==''&&!isNaN(x)?Math.round(Number(x)*10)+'%':''});
    const b=o.$('.bar3');if(b){const f=F.find(f=>f.t==='bar');b.innerHTML=f.ids.map((k,i)=>`<div style="flex:${[6,3,1][i]};background:${E(A()[k]||F.find(z=>z.id===k).d)}"></div>`).join('')}
    const q=o.$('.qrx');if(q){const u=A().url||'';q.innerHTML=/^https:\/\/\S+$/.test(u)?qr(u):''}
    const c=o.$('.rgbx');if(c){const R=[...root.querySelectorAll('[data-rgb]')];c.style.background=`rgb(${R.map(r=>r.value)})`;R.forEach(r=>r.nextElementSibling.textContent=r.value)}
  }
  function wire(f){
    if(f.t==='sk'){
      const c=o.$(`[data-sk="${f.id}"]`),x=c.getContext('2d'),p=page;x.lineWidth=5;x.lineCap='round';x.strokeStyle='#14234B';let on=false,t;
      if(A()[f.id])o.pic(A()[f.id]).then(s=>{const i=new Image;i.onload=()=>x.drawImage(i,0,0);i.src=s}).catch(()=>{});
      const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
      c.onpointerdown=e=>{on=true;c.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...at(e));x.lineTo(...at(e));x.stroke()};
      c.onpointermove=e=>{if(on){x.lineTo(...at(e));x.stroke()}};
      c.onpointerup=c.onpointercancel=()=>{if(!on)return;on=false;clearTimeout(t);t=setTimeout(o.guard(async()=>{const d=c.toDataURL('image/png'),id=await o.api('upload',{data:d},3);o.imgs[id]=Promise.resolve(d);(ans[p]=ans[p]||{})[f.id]=id;touch(p)}),1500)};
    }
    if(f.t==='qz')quiz(f);
    if(f.t==='cam')cam=CameraView(o.$('.cam'),A()[f.k]);
    derive();
  }
  function quiz(f){
    const box=o.$('.qz'),T=[...f.terms].sort(()=>Math.random()-.5),p=page;let i=0,ok=0;
    const q=()=>{if(i>=T.length){box.innerHTML=`<h3>${T.length}개 가운데 ${ok}개를 맞혔어요</h3><p class="m">왼쪽 용어 사전을 다시 보고 한 번 더 해 보세요.</p><button class="pri" style="margin-top:10px">다시 풀기</button>`;box.querySelector('button').onclick=()=>quiz(f);const s=ok+' / '+T.length;(ans[p]=ans[p]||{}).score=s;touch(p);return}
      const O=[T[i],...f.terms.filter(t=>t!==T[i]).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);
      box.innerHTML=`<p class="m">용어 퀴즈 ${i+1} / ${T.length}${A().score?' · 지난 점수 '+E(A().score):''}</p><h3 style="margin:6px 0 12px">${E(T[i][1])}</h3><div class="opts">${O.map(t=>`<button>${E(t[0])}</button>`).join('')}</div><div class="r" role="status"></div>`;
      box.querySelectorAll('.opts button').forEach((b,j)=>b.onclick=()=>{const y=O[j]===T[i];ok+=y;box.querySelectorAll('.opts button').forEach((z,k)=>{z.disabled=true;if(O[k]===T[i]){z.style.opacity=1;z.classList.add('on')}});box.querySelector('.r').innerHTML=`<div class="why ${y?'g':'b'}">${y?'맞았어요.':'정답은 '+E(T[i][0])+'.'}</div><button class="pri" style="margin-top:10px">다음</button>`;box.querySelector('.r button').onclick=()=>{i++;q()}})};
    q();
  }
  const sv=t=>{const e=o.$('.sv');if(e)e.textContent=t};
  function touch(p){dirty[p]=ans[p];draft();sv('저장 중…');clearTimeout(timers[p]);timers[p]=setTimeout(()=>flush(p),1200)}
  async function flush(p){
    if(!me||!(p in dirty))return;if(busy[p]){clearTimeout(timers[p]);timers[p]=setTimeout(()=>flush(p),1500);return}busy[p]=1;const v=JSON.stringify(dirty[p]),x=JSON.parse(v);
    try{await o.api('save',{page:p,v:x,pct:pct(p,x),plain:plain(p,x)},3);if(p in dirty&&JSON.stringify(dirty[p])===v){delete dirty[p];draft()}else timers[p]=setTimeout(()=>flush(p),800);if(!Object.keys(dirty).length)sv('저장됐어요')}
    catch(e){sv('저장하지 못했어요. 다시 시도할게요.');if(me)timers[p]=setTimeout(()=>flush(p),6000)}finally{busy[p]=0}
  }
  root.addEventListener('input',e=>{const t=e.target,d=t.dataset,v=ans[page]||{};
    if(d.rgb!==undefined)return derive();
    if(d.st){SD[d.st]=t.value;return}
    if(d.fn!==undefined){if(!v.f?.[d.fn])return;v.f[d.fn].n=t.value.trim()||'작품 '+(+d.fn+1)}else if(d.f){v[d.f]=t.value;if(d.pr)v.dnaM=!!t.value.trim()}else if(d.t)(v[d.t]=v[d.t]||{})[d.rc]=t.value;else if(d.co)v[d.co]=t.value;else if(d.c){const s=new Set(v[d.c]||[]);t.checked?s.add(+d.j):s.delete(+d.j);v[d.c]=[...s].sort()}else return;
    ans[page]=v;derive();touch(page)});
  root.addEventListener('change',o.guard(async e=>{const t=e.target,d=t.dataset;if(d.site!==undefined){const L=[...t.files];t.value='';return L.length&&siteFiles(L)}if(d.fs){const L=[...t.files];t.value='';return L.length&&fsUp(L)}if(!d.im||!t.files[0])return;const p=page,box=t.closest('.pic');sv('이미지 올리는 중…');const data=await shrink(t.files[0]);t.value='';const id=await o.api('upload',{data},3);o.imgs[id]=Promise.resolve(data);(ans[p]=ans[p]||{})[d.im]=id;touch(p);if(p===page&&box.isConnected){[...box.childNodes].forEach(n=>n!==t&&n.remove());const i=new Image;i.src=data;i.alt='올린 이미지';box.prepend(i)}}));
  function go(p){p=Math.max(1,Math.min(LAST,p));page=p;mood='';view='class';draw();ping()}
  let pt;const ping=()=>{clearTimeout(pt);pt=setTimeout(()=>tick().catch(()=>{}),300)};
  async function tick(first){
    if(!me)return;const sent=hand;const r=await o.api('sync',{page,hand,handAt,mood},first?4:1);if(!me)return;
    o.off=r.now-Date.now();if(sent&&!r.hand&&hand===sent){hand='';o.say('선생님이 확인했어요.')}
    const old=S;S=r.st;
    if(first||(S.follow&&(!old||old.page!==S.page||!old.follow))){if(page!==S.page||first){page=S.page;mood='';view='class';draw()}}
    else if(old&&view==='class'&&JSON.stringify(old.reveal)!==JSON.stringify(S.reveal))(ACT[page]||[]).forEach((f,i)=>{if(f.ans){const e=o.$(`[data-ch="${i}"]`);if(e)e.outerHTML=field(f,i)}});
    bars();
  }
  async function gallery(){
    const el=o.$('.scr');el.innerHTML='<p class="m">작품을 불러오는 중…</p>';G=await o.api('gallery',{},3).catch(e=>{o.say(e.message);return null});if(view!=='gal'||!G)return;
    el.innerHTML=`<div style="max-width:1300px;margin:0 auto 14px" class="row"><h2>우리 반 작품관</h2><span class="m">보낸 피드백 ${G.sent.length}장</span><span class="sp"></span><button class="pri" data-a="work">작품 올리기</button></div>${G.got.length?`<div class="card" style="max-width:1300px;margin:0 auto 14px"><h3>내가 받은 피드백</h3>${G.got.map(f=>`<div class="an"><p><b>${E(f.nick)} → ${E(f.title)}</b>${f.a?'\n좋아요: '+E(f.a):''}${f.b?'\n궁금해요: '+E(f.b):''}${f.c?'\n제안해요: '+E(f.c):''}</p></div>`).join('')}</div>`:''}${G.works.length?`<div class="gal">${G.works.map(w=>`<article class="wk"><button class="im" data-a="see" data-v="${E(w.id)}" aria-label="${E(w.title)} 자세히 보기"><img data-i="t:${E(w.img)}" alt=""></button><div class="tx"><h3>${E(w.title)}</h3><p class="m">${E(w.nick)} · ${E(LESSONS[w.lesson]?.[2])}</p><div class="row">${w.mine?`<span class="tag${w.shown?' y':''}">${w.shown?'전시 중':'선생님 확인 전'}</span>`:G.sent.some(s=>s.work===w.id)?'<span class="tag y">피드백 보냄</span>':''}${w.fb==null?'':`<span class="m">피드백 ${w.fb}</span>`}</div></div></article>`).join('')}</div>`:'<div class="card" style="max-width:560px;margin:40px auto;text-align:center"><h2>아직 걸린 작품이 없어요</h2><p>작품을 올리면 선생님 확인 뒤에 모두에게 전시돼요.</p></div>'}`;
    o.fill(el);
  }
  function work(id){
    const w=G?.works.find(x=>x.id===id)||{lesson:Math.max(1,lessonOf(page))};let img=w.img||'';
    const d=o.dlg(`<h2>${id?'작품 고치기':'작품 올리기'}</h2><form style="display:grid;gap:12px"><div class="pic">${img?`<img data-i="${E(img)}" alt="작품">`:'눌러서 작품 이미지 고르기'}<input type="file" accept="image/*" aria-label="작품 이미지 고르기"></div><div class="g2"><label>차시<select name="lesson">${lessonOpts(w.lesson,1)}</select></label><label>작품 제목<input name="title" maxlength="40" required value="${E(w.title)}" placeholder="예) 노을 바다의 나나"></label></div><label>사용 도구<input name="tool" maxlength="60" value="${E(w.tool||'Leonardo.ai, Canva')}"></label><label>사용한 프롬프트 (핵심만)<textarea name="prompt" rows="2" maxlength="600">${E(w.prompt)}</textarea></label><label>작품 설명 한 줄<input name="desc" maxlength="200" value="${E(w.desc)}"></label><label class="row" style="flex-wrap:nowrap;align-items:start"><input type="checkbox" required><span>실제 인물·개인정보·유명 캐릭터가 없고, ‘AI 생성’ 표기에 동의해요.</span></label><p class="er2" role="alert"></p><div class="row"><button class="pri">올리기</button><button type="button" data-x>닫기</button></div></form>`);
    d.querySelector('[data-x]').onclick=()=>d.close();const er=m=>d.querySelector('.er2').textContent=m;
    d.querySelector('[type=file]').onchange=async e=>{try{const u=await shrink(e.target.files[0]);img={u};const b=d.querySelector('.pic');[...b.childNodes].forEach(n=>n!==e.target&&n.remove());const i=new Image;i.src=u;i.alt='고른 작품';b.prepend(i)}catch(x){er(x.message)}};
    d.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),b=e.target.querySelector('.pri');if(!img)return er('작품 이미지를 골라 주세요.');b.disabled=true;b.textContent='올리는 중…';try{if(img.u){const u=img.u;img=await o.api('upload',{data:u},3);o.imgs[img]=Promise.resolve(u)}await o.api('putWork',{w:{...f,id:id||undefined,img}});d.close();o.say('올렸어요. 선생님이 확인하면 전시돼요.');view='gal';draw()}catch(x){er(x.message);b.disabled=false;b.textContent='올리기'}};
  }
  function see(id){
    const w=G.works.find(x=>x.id===id),s=G.sent.find(x=>x.work===id)||{};
    const d=o.dlg(`<img class="w" data-i="${isSite(w)?'t:':''}${E(w.img)}" alt="${E(w.title)}">${isSite(w)?`<div><button class="pri" data-a="visit" data-v="${E(id)}">사이트 보기</button></div>`:''}${o.lab(w)}${w.mine?`<div class="row">${isSite(w)?'<button data-a="open" data-v="113">고치기</button>':`<button data-a="work" data-v="${E(id)}">고치기</button>`}<button class="warn" data-a="rm" data-v="${E(id)}">지우기</button><button data-x>닫기</button></div>`:`<form style="display:grid;gap:10px"><h3>${E(w.nick)}에게 피드백 카드</h3><label>좋아요<textarea name="a" rows="2" maxlength="300" placeholder="예) 프롬프트의 ‘역광’ 표현 덕분에 분위기가 살아요">${E(s.a)}</textarea></label><label>궁금해요<textarea name="b" rows="2" maxlength="300" placeholder="예) 배경 색은 왜 보라색으로 골랐나요?">${E(s.b)}</textarea></label><label>제안해요<textarea name="c" rows="2" maxlength="300" placeholder="예) 제목을 조금 더 크게 하면 어떨까요?">${E(s.c)}</textarea></label><p class="er2" role="alert"></p><div class="row"><button class="pri">보내기</button><button type="button" data-x>닫기</button></div></form>`}`);
    d.querySelector('[data-x]').onclick=()=>d.close();
    const f=d.querySelector('form');if(f)f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('.pri');b.disabled=true;try{await o.api('feedback',{work:id,...Object.fromEntries(new FormData(f))});d.close();o.say('피드백을 보냈어요.');view==='gal'?gallery():exhibit(true)}catch(x){d.querySelector('.er2').textContent=x.message;b.disabled=false}};
  }
  async function dl(v,b){
    const one=v[0]==='p',l=v==='all'||one?null:+v,pages=one?[+v.slice(1)]:Sheet.filled(ans,l);
    if(one&&!Sheet.filled(ans).includes(pages[0]))return o.say('먼저 활동지를 써 주세요.');
    const t=b.textContent;b.disabled=true;b.textContent='만드는 중…';
    try{const works=v==='all'?(await o.api('gallery',{},3)).works.filter(w=>w.mine):[];if(!pages.length&&!works.length)return o.say('아직 쓴 활동지가 없어요.');
      Sheet.save(await Sheet.pdf({nick:me.nick,cname:me.cname,ans,pages,works,pic:o.pic}),Sheet.clean(`AI아트_${me.nick}_${one?no(pages[0])+'쪽':Sheet.part(l)}`)+'.pdf');o.say('활동지를 내려받았어요.')}
    finally{b.disabled=false;b.textContent=t}
  }
  let tmr=0;
  o.on({other:()=>{cls0=null;join('',{cls:''})},view:v=>{view=v;draw()},open:v=>{o.$('dialog')?.close();page=+v;view='class';draw();ping()},go:v=>go(near(page,+v)),back:()=>go(S.page),
    out:async()=>{if(Object.keys(dirty).length&&!await o.ask('아직 저장되지 않은 내용이 있어요. 그래도 나갈까요?','나가기'))return;LS.set(key+'_d',null);dirty={};o.logout()},
    mood:v=>{mood=mood===v?'':v;bars();ping()},
    hand:()=>{if(hand){hand='';bars();return ping()}const d=o.dlg('<h2>무엇을 도와줄까요?</h2><form style="display:grid;gap:10px"><label>한 줄로 적으면 선생님이 더 빨리 도와줄 수 있어요<input name="t" maxlength="80" placeholder="예) 생성 버튼이 안 눌려요"></label><div class="row"><button class="pri">손들기</button><button type="button" data-x>취소</button></div></form>');d.querySelector('[data-x]').onclick=()=>d.close();d.querySelector('form').onsubmit=e=>{e.preventDefault();hand=e.target.t.value.trim()||'도와주세요';handAt=o.now();d.close();bars();ping()}},
    pick:(v,b)=>{const a=A();a[b.dataset.k]=a[b.dataset.k]===v?'':v;b.parentNode.querySelectorAll('button').forEach(z=>{const y=z.dataset.v===a[b.dataset.k];z.classList.toggle('on',y);z.setAttribute('aria-pressed',y)});if(b.dataset.k==='cam')cam?.set(v);touch(page)},
    wipe:v=>{const c=o.$(`[data-sk="${v}"]`);c.getContext('2d').clearRect(0,0,c.width,c.height);A()[v]='';touch(page)},
    visit,siteup:(v,b)=>siteUp(b),siteprev:()=>o.visit([{title:SD.title||'미리보기',nick:'미리보기',pack:{html:SD.html,map:SD.map,loc:SD.loc}}],0),
    sitepaste:()=>{const d=o.dlg('<h2>코드 붙여 넣기</h2><form style="display:grid;gap:10px"><label>AI가 준 코드를 처음부터 끝까지 복사해서 붙여 넣어요(Ctrl+V)<textarea name="t" rows="12" spellcheck="false" style="font-family:monospace;font-size:14px"></textarea></label><p class="er2" role="alert"></p><div class="row"><button class="pri">이 코드 넣기</button><button type="button" data-x>취소</button></div></form>');d.querySelector('[data-x]').onclick=()=>d.close();d.querySelector('form').onsubmit=e=>{e.preventDefault();try{SD.loc={};SD.css={};siteSet(e.target.t.value);d.close();siteDraw()}catch(x){d.querySelector('.er2').textContent=x.message}}},
    fsold:()=>fsOld(),fsrm:v=>{A().f=(A().f||[]).filter((_,i)=>i!=v);touch(page);fsDraw()},fsget:async v=>{Sheet.save(await fsBlob(A().f[v]),pfNames(A().f)[v])},
    fszip:async(v,b)=>{const t=b.textContent;b.disabled=true;b.textContent='묶는 중…';try{const L=[],N=pfNames(A().f);for(const [k,x] of A().f.entries())L.push(['images/'+N[k],await fsBlob(x)]);Sheet.save(await Sheet.zip(L),Sheet.clean(`포트폴리오_${me.nick}`)+'.zip')}finally{b.disabled=false;b.textContent=t}},
    pfuse:async v=>{if(await pfOk())pfSet(pfFill(PF_EX[v][2],pfx()),true)},pfcp:v=>o.copy(pfFill(PF_EX[v][2],pfx())),pfnew:async()=>{if(await pfOk())pfSet('')},pfadd:v=>{const t=String(A().p||''),I=/^- \[?images\/.*(?:\n- \[?images\/.*)*/m;if(v==0&&I.test(t)&&pfx().files.length)return pfSet(t.replace(I,()=>pfList(pfx().files)));pfSet((String(A().p||'').trimEnd()+'\n\n'+pfFill(PF_ADD[v][1],pfx())).trimStart())},pfcopy:()=>o.copy(A().p||''),
    dl,prcp:()=>o.copy(A().dna||''),prre:()=>{A().dnaM=false;derive();touch(page)},qpick:v=>qpick(+v),mk:(v,b)=>o.copy(b.parentNode.querySelector('p').textContent),cp:v=>o.copy(v),
    help:v=>{const d=o.dlg('<div class="slide"></div><div><button data-x>닫기</button></div>');d.style.width='min(1100px,calc(100vw - 24px))';o.slide(d.querySelector('.slide'),+v);d.querySelector('[data-x]').onclick=()=>d.close()},
    work:v=>work(v||''),see,rm:async v=>{if(await o.ask('이 작품을 지울까요? 되돌릴 수 없어요.','지우기')){const st=isSite(G?.works.find(w=>w.id===v));await o.api('delWork',{id:v});if(st&&ans[113]){delete ans[113].s;touch(113)}if(view==='gal')gallery();else{await exhibit(true);siteDraw()}}},
    tm:(v,b)=>{if(tmr){tmr=0;b.textContent='시작';o.$('[data-tm]').textContent='1:00'}else{tmr=Date.now()+60000;b.textContent='멈추기'}}});
  setInterval(()=>{if(me&&S?.quiz)quizUI();const e=o.$('.top .tim');if(!e)return;const T=S?.timer;e.hidden=!T;if(T){const r=T.end-o.now();e.textContent=r>0?'남은 시간 '+mmss(r):'시간이 끝났어요'}const m=o.$('[data-tm]');if(m&&tmr){m.textContent=mmss(tmr-Date.now());if(Date.now()>tmr){tmr=0;m.textContent='1분 끝!';m.nextElementSibling.textContent='다시 시작'}}},250);
  o.loop(tick,500);o.loop(async()=>{if(me&&S&&view==='class'&&page===113&&!o.$('.vis'))await exhibit()},7000);
  const saved=LS.get(key),h=(location.hash.match(/^#(\d{6})$/)||[])[1];
  if(saved&&(!h||h===saved.cls)){root.innerHTML='<p style="padding:24px">이어서 들어가는 중…</p>';raw('join',{cls:saved.cls,nick:saved.nick}).then(enter).catch(e=>e.message==='TAKEN'?taken(saved):join(e.message,saved))}else join();
  return o;
}

/* ================= 선생님 화면 ================= */
function Teacher(root,raw,opt={}){
  const o=Base(root,raw);
  let C=[],cls='',S=null,page=1,tab='live',L=null,names=true,pend=0,pt,W=null,big=false,matrix=null,cam=null;
  o.auth=null;o.logout=()=>{if(!o.auth)return;o.auth=null;cls='';raw('tout').catch(()=>{}).then(()=>login())};
  function login(er=''){
    root.innerHTML=`<div class="join">${hero('선생님 화면')}<div><h2>선생님 로그인</h2><p>구글 계정으로 들어와요. 가장 먼저 로그인한 계정이 이 플랫폼의 선생님으로 등록돼요.</p><p class="er2" role="alert">${E(er)}</p><button class="pri" data-g style="justify-self:start">구글 계정으로 로그인</button></div></div>`;
    root.querySelector('[data-g]').onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{enter(await raw('tlogin'))}catch(x){login(x.message)}};
  }
  function enter(r){o.auth={};C=r.classes;pick()}
  const ub=()=>location.href.replace(/[^/]*$/,'');
  function pick(){
    cls='';S=null;raw('tstop').catch(()=>{});const sc=LS.get('aas_school')||'';
    root.innerHTML=`<div class="top"><b>AI 아트 스튜디오 · 선생님</b><span class="sp"></span><button data-a="out">로그아웃</button></div><div class="scr"><div class="wb"><h2>우리 학교 반</h2>${C.map(c=>`<div class="card"><div class="row"><h3>${E(c[1])}</h3><span class="tag">반 코드 ${E(c[0])}</span><span class="sp"></span><button class="pri" data-a="choose" data-v="${E(c[0])}">수업 열기</button><button data-a="delc" data-v="${E(c[0])}">삭제</button></div></div>`).join('')||'<p>아직 반이 없어요. 아래에서 첫 반을 만들어 주세요.</p>'}<form class="card"><h3>새 반 만들기</h3><div class="g2"><label>학교<input id="school" name="s" maxlength="20" required value="${E(sc)}" placeholder="예) 광주자연과학고"></label><label>학년·반<input id="room" name="n" maxlength="20" required placeholder="예) 1학년 2반"></label></div><div><button class="pri">반 만들기</button></div></form></div></div>`;
    root.querySelector('form').onsubmit=o.guard(async e=>{e.preventDefault();const f=e.target;LS.set('aas_school',f.s.value.trim());C=await o.api('tnew',{name:f.s.value.trim()+' '+f.n.value.trim()});pick()});
  }
  async function choose(c){cls=c;L=null;W=null;matrix=null;tab='live';const r=await o.api('tpoll',{cls,page:1},3);S=r.st;page=S.page;shell();poll()}
  const cname=()=>C.find(c=>c[0]===cls)?.[1]||'';
  function shell(){
    cam?.stop();cam=null;root.innerHTML=`<div class="top"><b>${E(cname())}</b><button data-a="link">반 코드 ${E(cls)}</button><span class="sp"></span><span class="tim" hidden></span><button data-a="classes">반 바꾸기</button></div><div class="scr"><div class="cols"><div style="display:grid;gap:12px"><div class="slide"></div><div class="card" style="gap:10px"><div class="row"><button class="pri" data-a="go" data-v="-1">이전</button><button class="pri" data-a="go" data-v="1">다음</button><select aria-label="쪽 고르기" style="flex:1;min-width:190px">${LESSONS.map(l=>`<optgroup label="${E(l[2])}">${pagesOf(LESSONS.indexOf(l)).map(p=>`<option value="${p}">${no(p)} · ${E(title(p))}${fields(p).length?' (활동)':''}</option>`).join('')}</optgroup>`).join('')}</select><button data-a="big">크게 보기</button></div><div class="row"><button data-a="follow"></button><button data-a="lock"></button><button data-a="reveal" hidden></button></div><div class="row"><span class="m">타이머</span>${[1,3,5,10,15,20].map(m=>`<button class="sm" data-a="timer" data-v="${m}">${m}분</button>`).join('')}<button class="sm" data-a="timer" data-v="0">끄기</button></div><form class="row nt"><input aria-label="학생 화면에 띄울 안내" maxlength="120" placeholder="학생 화면에 띄울 안내" style="flex:1;width:auto"><button>띄우기</button><button type="button" data-a="nnote">내리기</button></form></div><div class="card tcam" hidden></div></div><div class="card"><div class="tabs">${[['live','실시간'],['say','대본'],['ans','이 쪽 응답'],['work','작품'],['prog','진도'],['quiz','퀴즈']].map(t=>`<button data-a="tab" data-v="${t[0]}">${t[1]}</button>`).join('')}</div><div class="pane"></div></div></div></div>`;
    o.$('select').onchange=e=>go(+e.target.value);o.$('.nt').onsubmit=e=>{e.preventDefault();set({notice:e.target[0].value.trim()})};o.$('.nt input').value=S.notice||'';
    paint();pane();
  }
  function paint(){
    if(!S||!o.$('.slide'))return;tint(o.$('.top'),page);if(o.$('.slide').dataset.n!=page)o.slide(o.$('.slide'),page);o.$('select').value=page;
    const f=o.$('[data-a=follow]');f.textContent=S.follow?'함께 보기 켜짐':'학생이 자유롭게 넘기는 중';f.classList.toggle('on',S.follow);f.setAttribute('aria-pressed',S.follow);
    const k=o.$('[data-a=lock]');k.textContent=S.lock?'학생 화면 다시 열기':'학생 화면 멈추기';k.classList.toggle('warn',S.lock);
    const v=o.$('[data-a=reveal]');v.hidden=!(ACT[page]||[]).some(x=>x.ans);v.textContent=S.reveal[page]?'정답 가리기':'학생에게 정답 공개';
    const tc=o.$('.tcam'),hc=(ACT[page]||[]).some(x=>x.t==='cam');if(tc.hidden===hc){tc.hidden=!hc;cam?.stop();cam=null;tc.innerHTML='';if(hc){tc.innerHTML=`<div class="cam"></div><div class="opts">${Object.keys(SHOTS).map(k=>`<button data-a="shot" data-v="${k}">${k}</button>`).join('')}</div>`;cam=CameraView(tc.firstChild)}}
    root.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===tab));
    const bg=o.$('.present');if(big&&!bg){const d=document.createElement('div');d.className='present';d.innerHTML='<img alt=""><span class="tim" hidden></span><div class="bx"><button data-a="go" data-v="-1">이전</button><button data-a="go" data-v="1">다음</button><button data-a="big">닫기</button></div>';root.append(d);d.requestFullscreen?.().catch(()=>{});d.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&big){big=false;paint()}})}if(!big&&bg){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});bg.remove()}
    if(big){const i=o.$('.present img'),n=page;i.alt=no(n)+'쪽 '+title(n);o.src(n).then(s=>{if(n===page)i.src=s}).catch(e=>o.say(e.message))}
  }
  async function set(patch,quiet){Object.assign(S,patch);delete S.timerMin;pend++;paint();try{const s=await o.api('tset',{cls,patch},4);if(pend===1&&!pt){S=s}}catch(e){o.say(e.message)}finally{pend--}paint()}
  function go(p){p=Math.max(1,Math.min(LAST,p));if(p===page)return;page=S.page=p;L&&(L.ans=[]);sayEd=false;paint();if(tab==='ans'||tab==='say')pane();clearTimeout(pt);pt=setTimeout(()=>{pt=0;const x={page};if(S.spot)x.spot=null;L=null;set(x).then(poll).catch(()=>{})},150)}
  async function poll(){
    if(!cls)return;const c=cls,q=page,r=await o.api('tpoll',{cls,page});if(c!==cls)return;o.off=r.now-Date.now();
    if(!pend&&!pt&&r.st.v>=S.v){S=r.st;page=S.page}
    if(q===page){L=r;matrix=L.prog;if(tab==='live'||tab==='ans'||tab==='say'||tab==='prog'&&document.activeElement?.id!=='dlpart'&&!o.$('.pane button:disabled'))pane()}paint();if(S.quiz)quizT();
  }
  const on=s=>s.on;
  const who=n=>{const s=L?.students.find(s=>s.num===n);return s?s.nick:n};
  let last='';
  function pane(force){
    const el=o.$('.pane');if(!el)return;let h='';const N=L?.students||[];
    if(tab==='live'){
      const K=(L?.claims||[]),H=N.filter(s=>s.hand&&on(s)),P=Object.fromEntries((L?.ans||[]).map(a=>[a.num,a.pct])),has=fields(page).length,O=N.filter(on);
      h=K.length?`<div class="card" style="background:var(--soft);margin-bottom:12px;gap:4px"><div class="row"><h3>다시 들어오려는 학생</h3><span class="sp"></span>${K.length>1?'<button class="sm pri" data-a="claimall">모두 허락</button>':''}</div>${K.map(c=>`<div class="an"><p><b>${E(c.nick)}</b></p><button class="sm pri" data-a="claim" data-v="${E(c.num)}">허락</button><button class="sm" data-a="deny" data-v="${E(c.num)}">거절</button></div>`).join('')}</div>`:'';h+=!L?'<p class="m">불러오는 중…</p>':!N.length?`<h3>아직 들어온 학생이 없어요</h3><p style="margin:6px 0 12px">학생들에게 접속 주소와 반 코드 <b>${E(cls)}</b>를 알려 주세요.</p><button class="pri" data-a="link">접속 안내 띄우기</button>`:`<div class="row" style="margin-bottom:10px"><b>접속 ${O.length} / ${N.length}명</b><span class="m">이해했어요 ${O.filter(s=>s.mood==='ok').length} · 헷갈려요 ${O.filter(s=>s.mood==='hm').length}${has?' · 활동 완료 '+N.filter(s=>P[s.num]===100).length:''}</span></div>${H.map(s=>`<div class="an"><p><b>${E(s.nick)}</b> ${E(s.hand)}</p><button class="sm pri" data-a="down" data-v="${E(s.num)}">확인</button></div>`).join('')}<div class="stu">${N.map(s=>`<button class="st1${on(s)?'':' off'}${s.hand&&on(s)?' hd':''}" data-a="stu" data-v="${E(s.num)}"><b>${E(s.nick)}</b>${on(s)?no(s.page)+'쪽'+(s.mood==='ok'?' · 이해':s.mood==='hm'?' · 헷갈림':''):'나감'}${has?`<br>이 활동 ${P[s.num]||0}%`:''}<br>전체 진도 ${overall(L.prog[s.num])}%<span class="prg"><s style="width:${overall(L.prog[s.num])}%"></s></span></button>`).join('')}</div><div class="row" style="margin-top:14px"><button class="sm" data-a="gate">${L.open?'새 닉네임 입장 닫기':'새 닉네임 입장 열기'}</button><span class="m">${L.open?'지금은 누구나 반 코드로 들어올 수 있어요.':'있던 학생만 들어올 수 있어요.'}</span></div>`;
    }else if(tab==='ans')h=answers();
    else if(tab==='work')h=!W?'<p class="m">불러오는 중…</p>':works();
    else if(tab==='say'){if(sayEd)return;h=sayPane()}
    else if(tab==='quiz')h=quizPane();
    else h=!matrix?'<p class="m">불러오는 중…</p>':progress();
    if(!force&&h===last&&el.innerHTML)return;last=h;const y=el.querySelector('.scx')?.scrollLeft;el.innerHTML=h;if(y)el.querySelector('.scx').scrollLeft=y;o.fill(el);
  }
  function answers(){
    const F=fields(page),R=(L?.ans||[]).filter(a=>a.pct>0||Object.values(a.v).some(Boolean));
    if(!F.length)return`<h3>이 쪽은 설명하는 쪽이에요</h3><p class="m" style="margin-top:6px">쪽 목록에서 ‘(활동)’이 붙은 쪽에 학생 응답이 모여요.</p>`;
    const nm=a=>names?`<b>${E(who(a.num))}</b> `:'';
    return`<div class="row" style="margin-bottom:10px"><b>${R.length}명이 답했어요</b><span class="sp"></span><button class="sm" data-a="names">${names?'이름 가리기':'이름 보기'}</button></div>${page===12?'<p class="why" style="margin-bottom:12px">정답보다 ‘왜’를 토론하게 이끌어 주세요. (교안 노트)</p>':''}${F.map(f=>{
      const V=R.map(a=>[a,a.v[f.id]]).filter(x=>x[1]!=null&&x[1]!==''),bar=(l,n,k)=>`<div class="br${k?' k':''}"><span>${E(l)}</span><u><s style="width:${R.length?n/R.length*100:0}%"></s></u><em>${n}</em></div>`;let b='';
      if(f.t==='ch')b=f.o.map(x=>bar(x+(f.ans===x?' (정답)':''),V.filter(v=>v[1]===x).length,f.ans===x)).join('');
      else if(f.t==='ck')b=f.o.map((x,i)=>bar(x,V.filter(v=>v[1].includes(i)).length)).join('');
      else if(f.t==='tx'||f.t==='pr'||f.t==='pf'||f.t==='qz'||f.t==='qr')b=V.map(v=>`<div class="an"><p>${nm(v[0])}${E(v[1])}</p>${f.t==='tx'||f.t==='pr'||f.t==='pf'?`<button class="sm${S.spot===v[1].slice(0,300)?' on':''}" data-a="spot" data-v="${E(v[1].slice(0,300))}">함께 보기</button>`:''}</div>`).join('');
      else if(f.t==='im'||f.t==='sk')b=V.length?`<div class="ths">${V.map(v=>`<figure><button style="padding:0;width:100%;height:auto" data-a="zoom" data-v="${E(v[1])}" aria-label="크게 보기"><img data-i="t:${E(v[1])}" alt=""></button>${nm(v[0])}</figure>`).join('')}</div>`:'';
      else if(f.t==='st')b=(V.length?`<div class="row" style="margin-bottom:8px"><button class="pri sm" data-a="tvisit" data-v="">올린 사이트 차례로 크게 보기</button><button class="sm" data-a="tab" data-v="work">작품 탭에서 전시하기</button></div>`:'')+V.map(v=>`<div class="an"><p>${nm(v[0])}${E(v[1].t)}</p><button class="sm" data-a="tvisit" data-v="${E(v[1].img)}">사이트 보기</button></div>`).join('');
      else if(f.t==='fs')b=V.filter(v=>v[1].length).map(v=>`<div style="margin-bottom:12px"><p>${nm(v[0])}<span class="m">${v[1].length}개</span></p><div class="ths">${v[1].map(x=>`<figure><button style="padding:0;width:100%;height:auto" data-a="zoom" data-v="${E(x.i)}" aria-label="${E(x.n)} 크게 보기"><img data-i="t:${E(x.i)}" alt=""></button>${E(x.n)}</figure>`).join('')}</div></div>`).join('');
      else if(f.t==='co')b=`<div class="row">${V.map(v=>`<span title="${E(who(v[0].num))}" style="width:40px;height:40px;border-radius:6px;border:1px solid var(--line);background:${/^#[0-9a-f]{6}$/i.test(v[1])?v[1]:'none'}"></span>`).join('')}</div>`;
      else if(f.t==='tb')b=V.length?`<div class="scx"><table><tr><th>학생</th>${f.rows.flatMap(r=>f.cols.map(c=>`<th>${E(r)}<br>${E(c)}</th>`)).join('')}</tr>${V.map(v=>`<tr><td>${names?E(who(v[0].num)):'·'}</td>${f.rows.flatMap((r,y)=>f.cols.map((c,x)=>`<td>${E(v[1][y+'_'+x])}</td>`)).join('')}</tr>`).join('')}</table></div>`:'';
      return`<section style="margin-bottom:18px"><h3 style="margin-bottom:6px">${E(f.l||'용어 퀴즈 점수')}</h3>${b||'<p class="m">아직 답이 없어요.</p>'}</section>`}).join('')}`;
  }
  function works(){
    const w=W.works,n=w.filter(x=>!x.shown);
    return`<div class="row" style="margin-bottom:10px"><b>작품 ${w.length}점</b><span class="m">확인 전 ${n.length}점</span><span class="sp"></span>${n.length?'<button class="sm" data-a="allshow">모두 전시하기</button>':''}<button class="sm" data-a="tab" data-v="work">새로고침</button></div>${w.length?`<div class="gal" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${w.map(x=>`<article class="wk" style="background:var(--soft)"><button class="im" data-a="tsee" data-v="${E(x.id)}" aria-label="${E(x.title)} 자세히 보기"><img data-i="t:${E(x.img)}" alt=""></button><div class="tx"><h3>${E(x.title)}</h3><p class="m">${E(x.nick)}${isSite(x)?' · 웹사이트':''}</p><button class="sm${x.shown?' on':''}" data-a="show" data-v="${E(x.id)}">${x.shown?'전시 중 (내리기)':'전시하기'}</button></div></article>`).join('')}</div>`:'<p class="m">학생이 작품을 올리면 여기에 모여요. 확인한 작품만 반 전체에 전시돼요.</p>'}${W.fb.length?`<h3 style="margin-top:18px">주고받은 피드백 ${W.fb.length}장</h3>${W.fb.map(f=>`<div class="an"><p><b>${E(f.d.nick)} → ${E(f.d.to)} ‘${E(f.d.title)}’</b>${f.d.a?'\n좋아요: '+E(f.d.a):''}${f.d.b?'\n궁금해요: '+E(f.d.b):''}${f.d.c?'\n제안해요: '+E(f.d.c):''}</p><button class="sm" data-a="delfb" data-v="${E(f.id)}">삭제</button></div>`).join('')}`:''}`;
  }
  const lp=(n,i)=>{let t=0,c=0;for(const p of pagesOf(i))if(fields(p).length){c++;t+=matrix[n]?.[p]||0}return Math.round(t/c)};
  const short=['준비','1차시','2차시','3차시','4차시','5차시','6차시'];
  function progress(){const N=L?.students||[],sel=o.$('#dlpart')?.value||'';return`<h3 style="margin-bottom:8px">활동지 내려받기</h3><label class="row" style="margin-bottom:8px"><span>받을 차시</span><select id="dlpart" style="width:auto;flex:1;min-width:150px"><option value="">전체 차시 + 작품</option>${short.map((x,i)=>`<option value="${i}"${sel===String(i)?' selected':''}>${i?x:'오리엔테이션'}</option>`).join('')}</select></label><div class="row"><button class="pri" data-a="dlall">반 전체 PDF 한 파일</button><button data-a="dlzip">학생별 PDF 압축 파일</button></div><p class="m" style="margin:6px 0 20px">한 명만 받으려면 아래 표에서 그 학생의 PDF 버튼을 누르세요.</p><div class="row" style="margin-bottom:10px"><b>워크북 완성도 (%)</b><span class="sp"></span><button class="sm" data-a="copyp">표 복사</button></div><div class="scx"><table class="mx"><tr><th>학생</th><th>활동지</th><th>전체</th>${short.map(s=>`<th>${s}</th>`).join('')}</tr>${N.map(s=>`<tr><td>${E(s.nick)}</td><td><button class="sm" data-a="dlone" data-v="${E(s.num)}" aria-label="${E(s.nick)} 활동지 PDF 받기">PDF</button></td><td style="min-width:74px"><b>${overall(matrix[s.num])}%</b><span class="prg"><s style="width:${overall(matrix[s.num])}%"></s></span></td>${short.map((_,i)=>{const v=lp(s.num,i);return`<td style="background:color-mix(in srgb,#1F8A84 ${v*.55}%,transparent)">${v}</td>`}).join('')}</tr>`).join('')}</table></div><p class="m" style="margin-top:8px">학생 이름은 ‘실시간’에서 누르면 쓴 내용을 모두 볼 수 있어요.</p>`}
  /* 강의 대본: 고친 대본과 글자 크기는 이 브라우저에 저장해요 */
  let sayEd=false,sayMy=LS.get('aas_say')||{},sayZ=LS.get('aas_sayz')||19;
  const sayOf=p=>sayMy[p]||SAY[p][0];
  const sayPane=()=>`<div class="row" style="margin-bottom:10px"><b>${no(page)}쪽 대본</b>${sayMy[page]?'<span class="tag y">내가 고침</span>':''}<span class="sp"></span><button class="sm" data-a="sayz" data-v="-2" aria-label="글자 작게">가−</button><button class="sm" data-a="sayz" data-v="2" aria-label="글자 크게">가+</button></div><div class="say" style="font-size:${sayZ}px"><p>${E(sayOf(page))}</p><div class="ask"><b>학생에게 묻기</b><p>${E(SAY[page][1])}</p></div><div class="how"><b>진행</b><p>${E(SAY[page][2])}</p></div></div><div class="row" style="margin-top:14px"><button class="sm" data-a="sayed">대본 고치기</button>${sayMy[page]?'<button class="sm" data-a="sayre">원래 대본으로</button>':''}<button class="sm" data-a="saycp">이 차시 대본 복사</button></div>${near(page,1)!==page?`<p class="m" style="margin-top:12px">다음 쪽: ${E(title(near(page,1)))}</p>`:''}`;
  const quizPane=()=>`<h3>마지막 수업 퀴즈 대회</h3><p style="margin:6px 0 12px">6차시 전체에서 뽑은 ${QUIZ.length}문제예요. 한 문제에 ${QSEC}초이고, 빨리 맞힐수록 점수가 높아요. 시작하면 학생 화면이 모두 퀴즈로 바뀌어요.</p><button class="pri" data-a="qopen">퀴즈 대회 열기</button><h3 style="margin:20px 0 4px">문제와 정답 미리 보기</h3>${QUIZ.map((q,i)=>`<div class="an"><p><b>${i+1}. ${q.q}</b>\n정답: ${q.o[q.a]}</p><span class="tag">${short[q.l]}</span></div>`).join('')}`;
  /* 퀴즈 진행 화면 */
  let qT='',qA={},qBusy=false;
  const setQ=(x,base)=>set({quiz:x&&{...(base||S.quiz),...x}});
  async function reveal(){
    const z=S.quiz;if(qBusy||z?.ph!=='ask')return;qBusy=true;
    try{await wait(500);const R=await o.api('tquiz',{cls,q:z.i},3);if(S.quiz?.ph!=='ask'||S.quiz.i!==z.i)return;const sc={...z.sc},last={},cnt=[0,0,0,0];
      for(const s of L.students){const r=R[s.num],c=sc[s.num]||[0,0,s.nick];let p=0;if(r){p=qpoint(z,z.i,r);try{const v=JSON.parse(r.v);if(v.r===z.run&&v.a in cnt)cnt[v.a]++}catch(e){}}sc[s.num]=[c[0]+p,c[1]+(p?1:0),s.nick];if(p)last[s.num]=p}
      await setQ({ph:'show',sc,last,cnt})}finally{qBusy=false}
  }
  const ask=i=>setQ({ph:'ask',i,start:o.now()+3500,len:QSEC*1000,last:{},cnt:null});
  async function quizT(){
    const z=S?.quiz;let el=o.$('.qz1');if(!z){el?.remove();qT='';return}
    if(z.ph==='ask'&&!qBusy){try{qA=await o.api('tquiz',{cls,q:z.i})}catch(e){}if(S.quiz!==z&&S.quiz?.ph!=='ask')return quizT()}
    const now=o.now(),wt=z.ph==='ask'&&now<z.start,k=[z.run,z.i,z.ph,wt].join();
    if(!el){el=document.createElement('div');el.className='qz1 full';root.append(el);qT=''}
    const N=L?L.students.filter(s=>s.on).length:0,n=Object.values(qA||{}).filter(r=>{try{return JSON.parse(r.v).r===z.run}catch(e){return false}}).length;
    if(k!==qT){qT=k;const Q=QUIZ[z.i],R=qrank(z.sc),end='<button data-a="qstop">대회 끝내기</button>',head=`<div class="qh"><span class="tag">${z.i+1} / ${QUIZ.length}</span><span class="tag">${short[Q.l]}</span><span class="sp"></span><span data-n></span><span class="qt" data-t></span></div>`;
      if(z.ph==='lobby')el.innerHTML=`<div class="qmid"><h2>AI 아트 퀴즈 대회</h2><p style="font-size:22px">${QUIZ.length}문제 · 한 문제에 ${QSEC}초</p><p class="n" data-c></p><p>명이 들어와 있어요</p><div class="row" style="justify-content:center"><button class="pri" data-a="qnext" data-v="0">1번 문제 시작</button>${end}</div></div>`;
      else if(wt)el.innerHTML=head+`<div class="qmid"><p style="font-size:26px">${z.i+1}번 문제</p><p class="n" data-cd></p></div>`;
      else if(z.ph==='ask')el.innerHTML=head+`<div class="qbar"><s></s></div><h2>${Q.q}</h2>${qopts(z,z.i,false)}<div class="row"><button class="pri" data-a="qshow">정답 공개</button>${end}</div>`;
      else if(z.ph==='show'){el.innerHTML=head+`<h2>${Q.q}</h2>${qopts(z,z.i,false)}<p class="qw">${Q.w}</p><div class="row"><button class="pri" data-a="qrank">${z.i+1<QUIZ.length?'순위 보기':'최종 순위 발표'}</button>${z.i+1<QUIZ.length?`<button data-a="qnext" data-v="${z.i+1}">다음 문제</button>`:''}${end}</div>`;el.querySelectorAll('.qo button').forEach((b,j)=>{const x=document.createElement('em');x.textContent=(z.cnt?.[j]||0)+'명';b.append(x)})}
      else{el.innerHTML=`<h2 style="text-align:center">${z.ph==='end'?'최종 순위':'지금까지 순위'}</h2>${R.length?qboard(R):'<p style="text-align:center">아직 점수가 없어요.</p>'}<div class="row" style="justify-content:center">${z.ph==='end'?'<button data-a="qcopy">순위표 복사</button>':`<button class="pri" data-a="qnext" data-v="${z.i+1}">다음 문제</button>`}${end}</div>`;qnames(el,R)}}
    const q=s=>el.querySelector(s);if(q('[data-c]'))q('[data-c]').textContent=N;if(q('[data-cd]'))q('[data-cd]').textContent=Math.max(1,Math.ceil((z.start-now)/1000));if(q('[data-n]'))q('[data-n]').textContent=z.ph==='ask'?`답한 학생 ${n} / ${N}명`:'';if(q('[data-t]'))q('[data-t]').textContent=z.ph==='ask'&&!wt?Math.max(0,Math.ceil((z.start+z.len-now)/1000)):'';if(q('.qbar s'))q('.qbar s').style.width=Math.max(0,Math.min(100,(z.start+z.len-now)/z.len*100))+'%';
    if(z.ph==='ask'&&!wt&&!qBusy&&(now>z.start+z.len+900||N&&n>=N&&now>z.start+1500))reveal().catch(e=>o.say(e.message));
  }
  setInterval(()=>{if(cls&&S?.quiz)quizT().catch(()=>{})},250);
  async function openTab(t){sayEd=false;tab=t;last='';paint();pane(true);if(t==='work'){W=await o.api('tworks',{cls},3);if(tab===t)pane(true)}if(t==='prog'){matrix=await o.api('tmatrix',{cls},3);if(tab===t)pane(true)}if(t==='ans'||t==='live')poll().catch(()=>{})}
  async function stu(n){
    const s=L.students.find(x=>x.num===n),v=await o.api('tstudent',{cls,num:n},3);const P=ORDER.filter(p=>v[p]&&plain(p,v[p]));
    o.dlg(`<h2>${E(s.nick)}</h2>${P.map(p=>`<section><h3>${no(p)}쪽 ${E(title(p))}</h3><p style="white-space:pre-wrap">${E(plain(p,v[p]))}</p></section>`).join('')||'<p>아직 쓴 내용이 없어요.</p>'}<div class="row"><button class="pri" data-a="dls" data-v="${E(n)}">활동지 PDF로 받기</button><button class="warn" data-a="drop" data-v="${E(n)}">학생 기록 삭제</button><button data-a="x">닫기</button></div>`);
  }
  /* 한 학생의 활동지 재료. 쓴 것이 없으면 null */
  async function sheetOf(num,l,W){
    const ans=await o.api('tstudent',{cls,num},3),pages=Sheet.filled(ans,l),works=l==null?W.filter(w=>w.num===num):[];
    return pages.length||works.length?{nick:who(num),cname:cname(),ans,pages,works,pic:id=>o.api('img',{id},3)}:null;
  }
  const part=()=>{const x=o.$('#dlpart')?.value;return x?+x:null},worksFor=async l=>l==null?(await o.api('tworks',{cls},3)).works:[];
  async function busy(b,f){const t=b.textContent;b.disabled=true;b.textContent='만드는 중…';try{await f()}finally{b.disabled=false;b.textContent=t}}
  const one=(v,b,l)=>busy(b,async()=>{const f=await sheetOf(v,l,await worksFor(l));if(!f)return o.say(who(v)+' 학생은 아직 쓴 활동지가 없어요.');Sheet.save(await Sheet.pdf(f),Sheet.clean(`AI아트_${f.nick}_${Sheet.part(l)}`)+'.pdf');o.say(f.nick+' 학생의 활동지를 내려받았어요.')});
  const all=(b,zip)=>busy(b,async()=>{
    const l=part(),c=cname(),N=[...L.students],W=await worksFor(l),files=[],d=zip?null:Sheet.book();let n=0;
    for(let i=0;i<N.length;i++){b.textContent=`만드는 중 ${i+1}/${N.length}`;const f=await sheetOf(N[i].num,l,W);if(!f)continue;n++;zip?files.push([Sheet.clean(f.nick)+'.pdf',await Sheet.pdf(f)]):await Sheet.draw(d,f)}
    if(!n)return o.say('아직 쓴 활동지가 없어요.');
    Sheet.save(zip?await Sheet.zip(files):await d.end(),Sheet.clean(`AI아트_${c}_${Sheet.part(l)}`)+(zip?'.zip':'.pdf'));o.say(`${n}명의 활동지를 내려받았어요.`)});
  const A={sayz:v=>{sayZ=Math.max(15,Math.min(33,sayZ+ +v));LS.set('aas_sayz',sayZ);pane(true)},
    sayed:()=>{sayEd=true;const el=o.$('.pane');el.innerHTML=`<label><b>${no(page)}쪽 대본 고치기</b><textarea id="sayt" rows="14" maxlength="3000" style="margin-top:8px;font-size:17px"></textarea></label><div class="row" style="margin-top:10px"><button class="pri" data-a="saysv">저장</button><button data-a="sayno">취소</button></div>`;const t=el.querySelector('textarea');t.value=sayOf(page);t.focus()},
    saysv:()=>{const v=o.$('#sayt').value.trim();if(!v||v===SAY[page][0])delete sayMy[page];else sayMy[page]=v;LS.set('aas_say',sayMy);sayEd=false;pane(true);o.say('저장했어요.')},sayno:()=>{sayEd=false;pane(true)},sayre:()=>{delete sayMy[page];LS.set('aas_say',sayMy);pane(true)},
    saycp:()=>{const k=lessonOf(page),T=[LESSONS[k][2]+' 강의 대본'];for(const p of pagesOf(k))T.push(`[${no(p)}쪽] ${title(p)}\n${sayOf(p)}\n- 학생에게 묻기: ${SAY[p][1]}\n- 진행: ${SAY[p][2]}`);o.copy(T.join('\n\n'))},
    qopen:async()=>{await o.api('tquizclear',{cls},3);qA={};setQ({run:Date.now().toString(36),ph:'lobby',i:0,start:0,len:QSEC*1000,sc:{},last:{}},{});quizT()},qnext:v=>{qA={};ask(+v);quizT()},qshow:()=>reveal(),qrank:()=>{setQ({ph:S.quiz.i+1<QUIZ.length?'board':'end'});quizT()},
    qstop:async()=>{if(S.quiz.ph==='lobby'||await o.ask('퀴즈 대회를 끝낼까요? 학생 화면이 수업으로 돌아가고 순위는 사라져요.','끝내기')){set({quiz:null});quizT()}},qcopy:()=>o.copy(['순위\t닉네임\t점수\t맞힌 문제',...qrank(S.quiz.sc).map(r=>[r.rank,r.nick,r.score,r.ok].join('\t'))].join('\n')),
    student:()=>opt.student(),
dls:(v,b)=>one(v,b,null),dlone:(v,b)=>one(v,b,part()),dlall:(v,b)=>all(b,false),dlzip:(v,b)=>all(b,true),
    out:()=>o.logout(),choose,classes:o.guard(async()=>{C=(await o.api('tclasses')).classes;pick()}),
    delc:async v=>{if(await o.ask('이 반의 학생, 기록, 작품이 모두 삭제돼요. 되돌릴 수 없어요.','모두 삭제')){C=await o.api('tdrop',{cls:v});pick()}},
    go:v=>go(near(page,+v)),big:()=>{big=!big;paint()},follow:()=>set({follow:!S.follow}),lock:()=>set({lock:!S.lock}),reveal:()=>set({reveal:{...S.reveal,[page]:!S.reveal[page]}}),
    timer:v=>+v?set({timerMin:+v}):set({timer:null}),nnote:()=>{o.$('.nt input').value='';set({notice:'',spot:null})},tab:openTab,names:()=>{names=!names;pane(true)},
    shot:(v,b)=>{cam?.set(v);b.parentNode.querySelectorAll('button').forEach(z=>z.classList.toggle('on',z===b))},
    spot:v=>{set({spot:S.spot===v?null:v});pane(true)},down:async v=>{await o.api('tdown',{cls,num:v});await poll()},stu,x:()=>o.$('dialog').close(),
    zoom:v=>{const d=o.dlg(`<img class="w" style="max-height:74vh" data-i="${E(v)}" alt="학생이 올린 이미지"><div><button data-a="x">닫기</button></div>`)},
    claim:async v=>{await o.api('tclaim',{cls,num:v,ok:true});await poll()},deny:async v=>{await o.api('tclaim',{cls,num:v,ok:false});await poll()},claimall:async()=>{for(const c of L.claims)await o.api('tclaim',{cls,num:c.num,ok:true});await poll()},
    gate:async()=>{await o.api('tgate',{cls,open:!L.open});await poll();o.say(L.open?'새 닉네임으로 들어올 수 있어요.':'새 닉네임은 막고, 있던 학생만 들어올 수 있어요.')},
    drop:async v=>{if(await o.ask('‘'+who(v)+'’ 학생의 기록과 작품을 모두 지울까요? 되돌릴 수 없어요.','삭제')){await o.api('tdrop',{cls,num:v});o.say('삭제했어요.');await poll()}},
    show:async v=>{const w=W.works.find(x=>x.id===v);await o.api('tshow',{cls,ids:[v],on:!w.shown});await openTab('work')},allshow:async()=>{await o.api('tshow',{cls,ids:W.works.filter(w=>!w.shown).map(w=>w.id),on:true});await openTab('work')},
    tvisit:v=>{const L1=(L?.ans||[]).filter(a=>a.v.s).map(a=>({title:a.v.s.t,nick:names?who(a.num):'',img:a.v.s.img}));o.visit(L1,Math.max(0,L1.findIndex(x=>x.img===v)))},tsite:v=>{o.$('dialog')?.close();o.visit([W.works.find(x=>x.id===v)],0)},
    tsee:v=>{const w=W.works.find(x=>x.id===v);o.dlg(`<img class="w" data-i="${isSite(w)?'t:':''}${E(w.img)}" alt="${E(w.title)}">${isSite(w)?`<div><button class="pri" data-a="tsite" data-v="${E(v)}">사이트 열어 확인하기</button></div>`:''}${o.lab(w)}<div class="row"><button class="warn" data-a="delw" data-v="${E(v)}">작품 삭제</button><button data-a="x">닫기</button></div>`)},
    delw:async v=>{if(await o.ask('이 작품을 지울까요? 되돌릴 수 없어요.','삭제')){await o.api('tdel',{table:'작품',id:v});await openTab('work')}},delfb:async v=>{if(await o.ask('이 피드백을 지울까요?','삭제')){await o.api('tdel',{table:'피드백',id:v});await openTab('work')}},
    copyp:()=>o.copy([['닉네임','전체',...short],...L.students.map(s=>[s.nick,overall(matrix[s.num]),...short.map((_,i)=>lp(s.num,i))])].map(r=>r.join('\t')).join('\n')),
    link:()=>{const u=ub()+'#'+cls;o.dlg(`<h2>${E(cname())} 접속 안내</h2><p style="font-size:64px;font-weight:700;line-height:1">${E(cls)}</p>${u?`${qr(u)}<p style="overflow-wrap:anywhere">${E(u)}</p><div class="row"><button class="pri" data-a="cpu" data-v="${E(u)}">주소 복사</button><button data-a="x">닫기</button></div>`:'<p>실제 수업용으로 설치하면 여기에 학생 접속 주소와 QR 코드가 나와요.</p><div><button data-a="x">닫기</button></div>'}`)},cpu:v=>o.copy(v)};
  o.on(A);
  document.addEventListener('keydown',e=>{if(!cls||!o.$('.slide')||o.$('dialog')||o.$('.vis')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||!(big||root.contains(e.target)||e.target===document.body))return;if(e.key==='ArrowRight'||e.key==='PageDown')go(near(page,1));else if(e.key==='ArrowLeft'||e.key==='PageUp')go(near(page,-1));else if(e.key==='Escape'&&big){big=false;paint()}else return;e.preventDefault()});
  setInterval(()=>{root.querySelectorAll('.top .tim,.present .tim').forEach(e=>{const T=S?.timer;e.hidden=!T;if(T){const r=T.end-o.now();e.textContent=r>0?mmss(r):'시간 끝'}})},250);
  o.loop(poll,600);
  root.innerHTML='<p style="padding:24px">확인하는 중…</p>';raw('tclasses').then(enter).catch(e=>login(e.message==='LOGIN'?'':e.message));
  return o;
}
