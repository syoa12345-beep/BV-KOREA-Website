/* 관리자 화면: 홈페이지 모양에서 눌러서 바로 고치기 (admin.html 의 data / setDirty / commit 을 사용) */
(()=>{
const previews={};
const box=document.createElement('div');box.id='visualPanel';box.hidden=true;
const style=document.createElement('style');
style.textContent='.pw-dialog input[type=color],.v-panel input[type=color]{display:block;width:64px;height:40px;min-height:40px;padding:3px;border:1px solid #8aa0bd;border-radius:10px;background:#fff;cursor:pointer;flex:none}#visualPanel{position:fixed;inset:0;z-index:50;overflow:auto;background:var(--bg,#080b12);padding-bottom:90px}#visualPanel[hidden]{display:none}#visualPanel main>section:not(.page-block):not(.free-block),#visualPanel .section-head,#visualPanel .cards{pointer-events:none}#visualPanel main>section:not(.page-block):not(.free-block) *{pointer-events:auto}#visualPanel main .section-head,#visualPanel main .cards{pointer-events:none}#visualPanel [data-edit]{cursor:pointer;outline:1px dashed #4b6284;outline-offset:4px}#visualPanel .v-add{align-items:center;justify-content:center;cursor:pointer;font:inherit;color:#edf3fb;border-style:dashed}#visualPanel .v-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}#visualPanel .v-bar{position:fixed;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;padding:12px;background:#101622f2;border-top:1px solid #253247}';
document.head.appendChild(style);
const opener=document.createElement('button');opener.type='button';opener.className='btn primary';opener.id='vOpen';opener.textContent='홈페이지 모양으로 고치기';
let shown=false,message='',bad=false,view='';
// 되돌리기 / 다시 실행: 바뀔 때마다 이전 상태를 기억
let last='',past=[],future=[];
function track(){const now=JSON.stringify(data);if(last&&now!==last){past.push(last);if(past.length>100)past.shift();future=[]}last=now}
function travel(from,to){if(!from.length)return;to.push(last);last=from.pop();data=JSON.parse(last);$('intro').value=data.intro||'';setDirty();message='저장을 눌러야 반영됩니다.';bad=false;window.renderList()}
const undo=()=>travel(past,future),redo=()=>travel(future,past);
document.addEventListener('keydown',e=>{if(box.hidden||!(e.ctrlKey||e.metaKey)||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable||box.ownerDocument.querySelector('dialog[open]'))return;const k=e.key.toLowerCase();if(k==='z'&&!e.shiftKey){e.preventDefault();undo()}else if(k==='y'||(k==='z'&&e.shiftKey)){e.preventDefault();redo()}});
const status=(t,isBad)=>{message=t;bad=!!isBad;const s=box.querySelector('#vStatus');if(s){s.textContent=t;s.className='status'+(bad?' danger':'')}};
const close=()=>{document.querySelectorAll('.pk-edit').forEach(x=>x.remove());box.hidden=true;document.body.style.overflow=''};
const open=()=>{render();box.hidden=false;document.body.style.overflow='hidden'};
function render(){
  if(!data)return;
  if(view&&data.programs[view])return renderDetailEditor(view);
  view='';box.querySelector('.v-panel')?.remove();
  box.dataset.view='home';
  botEditors();
  const top=box.scrollTop;
  box.innerHTML=`<header class="wrap topbar"><span class="brand">BV <span>KOREA</span></span><nav class="nav"><span>PROGRAMS</span><span>관리자 (고치는 중)</span></nav></header><main class="wrap"><section class="hero"><div class="kicker">INDEPENDENT SOFTWARE STUDIO</div><h1>Tools made for<br><span style="color:var(--cyan)">your workflow.</span></h1><p data-intro-edit data-edit="intro">${esc(data.intro||'소개 문구를 입력하세요')}</p></section><section><div class="section-head"><div><div class="kicker">OUR SOFTWARE</div><h2>프로그램</h2></div><p>제품을 선택해 상세 정보와 다운로드를 확인하세요.</p></div><div class="cards">${sortedPrograms(data,true).map(([id,p])=>{const img=previews[p.image]||safeImg(p.image);return `<div class="program-card" data-id="${esc(id)}"><div style="display:flex;justify-content:flex-end;gap:6px"><button type="button" class="pill pill-btn" data-move="-1" aria-label="앞으로 옮기기">◀</button><button type="button" class="pill pill-btn" data-move="1" aria-label="뒤로 옮기기">▶</button></div><div class="symbol${img?' has-img':''}" data-edit="image" title="아이콘 바꾸기">${img?`<img src="${esc(img)}" alt="">`:esc(p.symbol||'BV')}</div><div class="eyebrow">${esc(p.eyebrow||'SOFTWARE')}${p.visible===false?' · 비공개':''}</div><h3 data-edit="name">${esc(p.name)}</h3><p data-edit="description">${esc(p.description||'소개 문구를 입력하세요')}</p><button type="button" class="card-bottom btn" data-detail>${p.detail===false?'＋ 상세 페이지 만들기':'상세 페이지 꾸미기 ↗'}</button></div>`}).join('')}<button type="button" class="program-card v-add">＋ 새 프로그램</button></div></section></main><footer class="wrap footer"><span>© BV KOREA · SOFTWARE STUDIO</span><span>Independent tools. Thoughtful workflow.</span></footer><div class="v-bar"><button type="button" class="btn primary" id="vSave">저장</button><button type="button" class="btn" id="vPreview">👁 미리보기</button><button type="button" class="btn" id="vUndo" ${past.length?'':'disabled'}>↶ 되돌리기</button><button type="button" class="btn" id="vRedo" ${future.length?'':'disabled'}>↷ 다시 실행</button><button type="button" class="btn primary" id="vCard">＋ 빈 카드</button><button type="button" class="btn primary" id="vBot">🤖 판서봇 추가</button><button type="button" class="btn" data-addblock="text">＋ 글</button><button type="button" class="btn" data-addblock="image">＋ 사진</button><button type="button" class="btn" data-addblock="youtube">＋ 유튜브</button><button type="button" class="btn" id="vStyle">꾸미기</button><button type="button" class="btn" id="vBg">바탕</button><button type="button" class="btn" id="vMusic">🎵 배경음</button><button type="button" class="btn" id="vCards">카드 전체</button><button type="button" class="btn" id="vClose">자세한 관리 (삭제·상세 설명)</button><span id="vStatus" role="status" class="status${bad?' danger':''}">${esc(message)}</span></div><input type="file" id="vFile" accept="image/png,image/jpeg,image/webp,image/gif" hidden>`;
  decorate();
  box.querySelector('#vUndo').onclick=undo;box.querySelector('#vRedo').onclick=redo;box.querySelector('#vPreview').onclick=()=>preview();
  box.scrollTop=top;
  box.querySelectorAll('[data-id]').forEach(card=>{const id=card.dataset.id,p=data.programs[id];
    badgePicker(card,p,card.querySelector('[data-detail]'));
    card.querySelector('[data-edit=image]').onclick=()=>pickImage(id);card.querySelector('[data-detail]').onclick=()=>{view=id;selected='';message='';box.scrollTop=0;const p=data.programs[id];if(p.detail===false){p.detail=true;changed()}else render();box.scrollTop=0};
    card.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{const ids=sortedPrograms(data,true).map(x=>x[0]),to=ids.indexOf(id)+Number(b.dataset.move);if(to>=0&&to<ids.length)move(id,to)});
    for(const k of ['name','description'])card.querySelector(`[data-edit=${k}]`).onclick=e=>editText(e.currentTarget,p,k);
    card.querySelectorAll('[data-btn]').forEach(b=>b.onclick=()=>editButton(p,b.dataset.btn));
  });
  box.querySelector('[data-intro-edit]').onclick=e=>editText(e.currentTarget,data,'intro');
  box.querySelector('.v-add').onclick=addProgram;
  box.querySelector('#vClose').onclick=close;
  box.querySelector('#vSave').onclick=async()=>{try{status('저장 중…');await commit('Edit from visual editor');status('저장했습니다. 홈페이지 반영까지 몇 분 걸릴 수 있습니다.');renderList()}catch(e){status('저장 실패: '+e.message,true)}};
}
const blankProgram=()=>view&&data.programs[view]&&data.programs[view].blank?data.programs[view]:null;
const page=()=>{const bp=blankProgram();if(bp){bp.free=bp.free||[];bp.style=bp.style||{};return {blocks:bp.free,style:bp.style,texts:{}}}
  const p=(view&&data.programs[view])||data.page||(data.page={});p.texts=p.texts||{};p.blocks=p.blocks||[];p.style=p.style||{};return p};
function decorate(){
  applyPage(box,data,previews);
  for(const [key,sel] of Object.entries(PAGE_TEXTS)){const el=box.querySelector(sel);if(!el)continue;el.dataset.edit=key;el.onclick=()=>{const holder={[key]:el.textContent};editText(el,holder,key,v=>{page().texts[key]=v;changed()})}}
  box.querySelectorAll('.page-block').forEach(el=>{const i=Number(el.dataset.block),b=data.page.blocks[i];
    if(b.type==='card')return cardTools(el,b,i);
    if(b.mode==='background')el.textContent='🖼 배경 사진';const tools=document.createElement('div');tools.style.cssText='display:flex;gap:6px;justify-content:flex-end;margin-bottom:8px;font-size:12px';tools.innerHTML=`<button type="button" class="pill pill-btn" data-a="edit">고치기</button><button type="button" class="pill pill-btn" data-a="del">삭제</button>`;el.prepend(tools);
    tools.querySelector('[data-a=edit]').onclick=()=>editBlock(b.type,i);
    tools.querySelector('[data-a=del]').onclick=()=>{if(confirm('이 칸을 삭제할까요?')){page().blocks.splice(i,1);changed()}}});
  canvasTools();
  box.querySelectorAll('[data-addblock]').forEach(b=>b.onclick=()=>editBlock(b.dataset.addblock));
  const vc=box.querySelector('#vCard');if(vc)vc.onclick=addCard;const vb=box.querySelector('#vBot');if(vb)vb.onclick=addBot;box.querySelector('#vStyle').onclick=editStyle;box.querySelector('#vBg').onclick=editBackground;box.querySelector('#vMusic').onclick=editMusic;box.querySelector('#vCards').onclick=editCards;
}
// ---- 판서봇 아이템: 골라서 추가 → 끌어 옮기기·크기 조절·누르면 말풍선 글 수정 ----
function botList(){const pg=data.page;if(!Array.isArray(pg.bots)){pg.bots=BV_PK.items(data).map(x=>({...x}));delete pg.mascot}return pg.bots}
function addBot(){
  if(!window.BV_PK)return;
  const cards=Object.entries(BV_PK.bots).map(([k,b],i)=>`<label class="bot-pick"><input type="radio" name="bot" value="${k}" ${i===0?'checked':''}>${b.svg}<span>${esc(b.name)}</span></label>`).join('');
  modal(`<h2>판서봇 고르기</h2><div class="bot-grid">${cards}</div><p class="admin-note">고른 판서봇이 화면에 나옵니다. 끌어서 자리를 정하고, 누르면 말풍선 글을 고칠 수 있습니다.</p>`,async el=>{
    const k=el.bot.value,b=BV_PK.bots[k];if(!b)throw Error('판서봇을 골라 주세요.');
    botList().push({id:'bot'+Date.now().toString(36),bot:k,text:b.text,show:'home',mode:'page',x:34,y:Math.round(box.scrollTop+260),s:130});
    status('판서봇을 넣었습니다. 끌어서 자리를 정하고 「저장」을 누르세요.')});
}
function editBot(it){
  const list=botList();
  const dlg=modal(`<h2>${esc(BV_PK.bots[it.bot].name)} · 말풍선</h2><div class="field"><label>말풍선 글 (줄바꿈 가능, 비우면 말풍선 없음)</label><textarea name="text" rows="6" style="min-height:140px">${esc(it.text||'')}</textarea></div><div class="field"><label>어디에 보일까요</label><select name="show"><option value="home" ${it.show==='home'?'selected':''}>첫 화면에만</option><option value="all" ${it.show!=='home'?'selected':''}>모든 화면</option></select></div><div class="field"><label>판서봇 색</label><div class="pal-grid"><button type="button" class="pal" data-c="#ffffff" style="background:#ffffff" title="#ffffff"></button><button type="button" class="pal" data-c="#d1d5db" style="background:#d1d5db" title="#d1d5db"></button><button type="button" class="pal" data-c="#9ca3af" style="background:#9ca3af" title="#9ca3af"></button><button type="button" class="pal" data-c="#6b7280" style="background:#6b7280" title="#6b7280"></button><button type="button" class="pal" data-c="#4b5563" style="background:#4b5563" title="#4b5563"></button><button type="button" class="pal" data-c="#374151" style="background:#374151" title="#374151"></button><button type="button" class="pal" data-c="#1f2937" style="background:#1f2937" title="#1f2937"></button><button type="button" class="pal" data-c="#000000" style="background:#000000" title="#000000"></button><button type="button" class="pal" data-c="#ef4444" style="background:#ef4444" title="#ef4444"></button><button type="button" class="pal" data-c="#f97316" style="background:#f97316" title="#f97316"></button><button type="button" class="pal" data-c="#facc15" style="background:#facc15" title="#facc15"></button><button type="button" class="pal" data-c="#22c55e" style="background:#22c55e" title="#22c55e"></button><button type="button" class="pal" data-c="#06b6d4" style="background:#06b6d4" title="#06b6d4"></button><button type="button" class="pal" data-c="#3b82f6" style="background:#3b82f6" title="#3b82f6"></button><button type="button" class="pal" data-c="#8b5cf6" style="background:#8b5cf6" title="#8b5cf6"></button><button type="button" class="pal" data-c="#ec4899" style="background:#ec4899" title="#ec4899"></button><button type="button" class="pal" data-c="#fca5a5" style="background:#fca5a5" title="#fca5a5"></button><button type="button" class="pal" data-c="#fdba74" style="background:#fdba74" title="#fdba74"></button><button type="button" class="pal" data-c="#fde68a" style="background:#fde68a" title="#fde68a"></button><button type="button" class="pal" data-c="#86efac" style="background:#86efac" title="#86efac"></button><button type="button" class="pal" data-c="#a5f3fc" style="background:#a5f3fc" title="#a5f3fc"></button><button type="button" class="pal" data-c="#93c5fd" style="background:#93c5fd" title="#93c5fd"></button><button type="button" class="pal" data-c="#c4b5fd" style="background:#c4b5fd" title="#c4b5fd"></button><button type="button" class="pal" data-c="#f9a8d4" style="background:#f9a8d4" title="#f9a8d4"></button><button type="button" class="pal" data-c="#991b1b" style="background:#991b1b" title="#991b1b"></button><button type="button" class="pal" data-c="#9a3412" style="background:#9a3412" title="#9a3412"></button><button type="button" class="pal" data-c="#854d0e" style="background:#854d0e" title="#854d0e"></button><button type="button" class="pal" data-c="#166534" style="background:#166534" title="#166534"></button><button type="button" class="pal" data-c="#155e75" style="background:#155e75" title="#155e75"></button><button type="button" class="pal" data-c="#1e3a8a" style="background:#1e3a8a" title="#1e3a8a"></button><button type="button" class="pal" data-c="#5b21b6" style="background:#5b21b6" title="#5b21b6"></button><button type="button" class="pal" data-c="#9d174d" style="background:#9d174d" title="#9d174d"></button></div></div><div class="field"><label>밝기</label><input type="range" name="lite" min="0" max="100" value="50" class="lite"></div><div class="field"><label>최근 쓴 색</label><div class="pal-recent"></div></div><div class="field"><label>직접 고르기 · 색 코드</label><div class="swatches"><input type="color" name="color" value="${it.color||BV_PK.base[it.bot]||'#ff7ab8'}"><button type="button" class="pill pill-btn" data-reset>원래 색으로</button></div></div><input type="hidden" name="colorset" value="${it.color?1:''}"><label class="switch plain"><input type="checkbox" name="del" role="switch"><i></i><span>이 판서봇 삭제</span></label>`,async el=>{
    if(el.del.checked){list.splice(list.indexOf(it),1);return}
    it.text=el.text.value.replace(/\s+$/,'');it.show=el.show.value;if(el.colorset.value)it.color=el.color.value;else delete it.color});
  dlg.classList.add('bot-dlg');
  const f=dlg.querySelector('form'),E=f.elements;let base=E.color.value;
  const apply=()=>{const v=Number(E.lite.value),fac=v<50?v/50:1+(v-50)/50;E.color.value=BV_PK.shade(base,fac);E.colorset.value=1;f.querySelector('.lite').style.background=`linear-gradient(90deg,#000,${base},#fff)`};
  f.querySelector('.lite').style.background=`linear-gradient(90deg,#000,${base},#fff)`;
  dlg.querySelectorAll('.pal').forEach(x=>x.onclick=()=>{base=x.dataset.c;E.lite.value=50;apply()});
  E.lite.oninput=apply;E.color.oninput=()=>{base=E.color.value;E.lite.value=50;E.colorset.value=1;f.querySelector('.lite').style.background=`linear-gradient(90deg,#000,${base},#fff)`};
  dlg.querySelector('[data-reset]').onclick=()=>{E.colorset.value='';base=E.color.value=BV_PK.base[it.bot]||'#ff7ab8';E.lite.value=50};
  let recent=[];try{recent=JSON.parse(localStorage.getItem('bvbotRecent')||'[]')}catch(e){}
  const rc=f.querySelector('.pal-recent');rc.innerHTML=recent.length?recent.map(c=>`<button type="button" class="pal" data-r="${c}" style="background:${c}" title="${c}"></button>`).join(''):'<span class="admin-note">아직 없음</span>';
  rc.querySelectorAll('[data-r]').forEach(x=>x.onclick=()=>{base=x.dataset.r;E.lite.value=50;apply()});
  f.addEventListener('submit',()=>{if(E.colorset.value){try{localStorage.setItem('bvbotRecent',JSON.stringify([E.color.value,...recent.filter(c=>c!==E.color.value)].slice(0,3)))}catch(e){}}},true);
}
function botEditors(){
  document.querySelectorAll('.pk-edit').forEach(x=>x.remove());
  if(!window.BV_PK)return;
  if(!document.getElementById('pkCss')){const st=document.createElement('style');st.id='pkCss';st.textContent=BV_PK.css+'.bvbot.pk-edit{outline:2px dashed #7de3f4;outline-offset:6px;cursor:grab;touch-action:none;z-index:99999}.bvbot.pk-edit .pkt{display:block!important}.pal-grid{display:grid;grid-template-columns:repeat(8,1fr);gap:6px}.pal{aspect-ratio:1;border-radius:10px;border:2px solid #fff9;cursor:pointer;padding:0;min-height:0}.pal:hover,.pal:focus-visible{outline:2px solid #7de3f4}.pal-recent{display:flex;gap:8px;min-height:32px}.pal-recent .pal{width:40px;aspect-ratio:1}.lite{height:14px;border-radius:8px;-webkit-appearance:none;appearance:none}.lite::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;background:#fff;border:2px solid #000}.swatches{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.swatches input[type=color]{width:54px;height:36px;padding:2px}.swatch{width:28px;height:28px;border-radius:50%;border:2px solid #fff8;cursor:pointer;padding:0}.bot-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}.bot-pick{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px;border:2px solid #2c3b52;border-radius:12px;cursor:pointer;font-size:13px}.bot-pick svg{width:64px;height:auto}.bot-pick input{position:absolute;opacity:0}.bot-pick:has(input:checked){border-color:#7de3f4;background:#13263a}@media(max-width:600px){.bot-grid{grid-template-columns:repeat(3,1fr)}}';document.head.appendChild(st)}
  const list=botList();
  list.forEach(it=>{
    const k=BV_PK.make(it);k.classList.add('pk-edit');k.title='잡고 끌어서 옮기고, 누르면 말풍선 글을 고칩니다';
    const anchorEl=()=>{if(!it.at||!it.at.card)return null;const c=String(it.at.card);
      return c.startsWith('block:')?box.querySelector('[data-card="'+c.slice(6)+'"]'):box.querySelector('.program-card[data-id="'+c+'"]')};
    const put=()=>{const a=anchorEl();
      if(a){const r=a.getBoundingClientRect(),dx=Number(it.at.dx)||0,dy=Number(it.at.dy)||0,cn=it.at.corner||'tr';
        k.style.position='fixed';k.style.right='auto';k.style.bottom='auto';
        k.style.left=(cn[1]==='l'?r.left+dx:r.right-dx-k.offsetWidth)+'px';
        k.style.top=(cn[0]==='t'?r.top+dy:r.bottom-dy-k.offsetHeight)+'px';
        if(it.s)k.style.width='min('+it.s+'px,34vw)';return}
      if(it.mode==='page')BV_PK.place(k,it,it.y-box.scrollTop);else BV_PK.place(k,it)};
    put();box.addEventListener('scroll',put);addEventListener('resize',put);
    let moved=false,over=null;
    const cardAt=(x,y)=>{for(const el of box.querySelectorAll('.program-card[data-id],[data-card]')){const r=el.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return el}return null};
    k.onpointerdown=e=>{e.preventDefault();k.setPointerCapture(e.pointerId);moved=false;const x0=e.clientX,y0=e.clientY;
      const mv=ev=>{if(!moved&&Math.hypot(ev.clientX-x0,ev.clientY-y0)<5)return;moved=true;
        k.style.position='fixed';k.style.right='auto';k.style.bottom='auto';
        k.style.left=(ev.clientX-k.offsetWidth/2)+'px';k.style.top=(ev.clientY-k.offsetHeight/2)+'px';
        const el=cardAt(ev.clientX,ev.clientY);
        if(over&&over!==el)over.style.outline='';
        over=el;if(over)over.style.outline='3px solid #7de3f4'};
      const up=ev=>{k.removeEventListener('pointermove',mv);k.removeEventListener('pointerup',up);
        if(over)over.style.outline='';
        if(!moved){editBot(it);return}
        const el=cardAt(ev.clientX,ev.clientY);
        if(el){const r=el.getBoundingClientRect(),bl=ev.clientX-k.offsetWidth/2,bt=ev.clientY-k.offsetHeight/2;
          const cn=(ev.clientY<r.top+r.height/2?'t':'b')+(ev.clientX<r.left+r.width/2?'l':'r');
          it.at={card:el.dataset.card?'block:'+el.dataset.card:el.dataset.id,corner:cn,
            dx:Math.round(cn[1]==='l'?bl-r.left:r.right-(bl+k.offsetWidth)),
            dy:Math.round(cn[0]==='t'?bt-r.top:r.bottom-(bt+k.offsetHeight))};
          delete it.mode;delete it.x;delete it.y;delete it.r;delete it.b;
          setDirty();status('판서봇을 카드에 붙였습니다. 「저장」을 눌러 주세요.')}
        else{delete it.at;it.mode='page';delete it.r;delete it.b;
          it.x=Math.round(Math.max(0,Math.min(98,(ev.clientX-k.offsetWidth/2)/innerWidth*100))*10)/10;
          it.y=Math.round(Math.max(0,ev.clientY-k.offsetHeight/2+box.scrollTop));
          setDirty();status('판서봇 위치를 바꿨습니다. 카드 위에 놓으면 카드에 붙습니다. 「저장」을 눌러 주세요.')}
        over=null;put()};
      k.addEventListener('pointermove',mv);k.addEventListener('pointerup',up)};
    const g=document.createElement('span');g.textContent='⇲';g.title='끌어서 크기 조절 (판서봇 위에서 마우스 휠도 됩니다)';g.style.cssText='position:absolute;left:-16px;bottom:-16px;width:32px;height:32px;line-height:30px;text-align:center;font-size:18px;color:#06121a;border-radius:8px;background:#7de3f4;border:2px solid #fff;cursor:nesw-resize;z-index:5;touch-action:none';k.appendChild(g);
    g.onpointerdown=e=>{e.preventDefault();e.stopPropagation();g.setPointerCapture(e.pointerId);const w0=k.offsetWidth,x0=e.clientX;const mv=ev=>{it.s=Math.round(Math.max(50,Math.min(500,w0-(ev.clientX-x0))));put()};const up=()=>{g.removeEventListener('pointermove',mv);g.removeEventListener('pointerup',up);setDirty();status('판서봇 크기를 바꿨습니다. 「저장」을 눌러 주세요.')};g.addEventListener('pointermove',mv);g.addEventListener('pointerup',up)};
    k.onwheel=e=>{e.preventDefault();it.s=Math.round(Math.max(50,Math.min(500,k.offsetWidth*(e.deltaY<0?1.08:.92))));put();setDirty()};
    document.body.appendChild(k)});
}

// ---- 빈 카드: 글은 바로 쓰고, 위 손잡이로 옮기고, 모서리로 크기 조절 ----
function addCard(){
  // 한 줄에 3개씩 차례로 놓습니다
  const p=page(),cards=p.blocks.filter(b=>b.type==='card'&&b.pos),n=cards.length,col=n%3;
  const y=col?cards[n-1].pos.y:cards.reduce((m,b)=>Math.max(m,b.pos.y+(Number(b.h)||200)+20),0);
  const id='c'+Date.now().toString(36);p.blocks.push({type:'card',id,where:'bottom',text:'',imgPos:'top',h:220,pos:{x:col*34,y,w:32}});
  changed();const el=box.querySelector(`[data-card="${id}"]`);if(el){el.scrollIntoView({block:'center'});el.querySelector('.bcard-text').focus()}
  status('빈 카드를 만들었습니다. 카드를 눌러 글을 쓰고, 「저장」하세요.');
}
function cardTools(el,b,i){
  el.dataset.card=b.id;if(!b.pos)b.pos={x:0,y:0,w:32};
  const card=el.querySelector('.bcard'),text=el.querySelector('.bcard-text');
  text.dataset.hint='여기를 누르고 글을 쓰세요';live(text,()=>{b.text=readText(text).replace(/\s+$/,'')});
  const bar=document.createElement('div');bar.className='bcard-bar';
  bar.innerHTML=`<span class="bcard-move" title="잡고 끌면 카드가 움직입니다">✥ 잡고 끌기</span><button type="button" data-c="photo">${b.src?'사진 바꾸기':'＋ 사진'}</button>${b.src?`${[['top','위'],['left','왼쪽'],['right','오른쪽'],['bg','바탕']].map(([v,t])=>`<button type="button" data-at="${v}" class="${(b.imgPos||'top')===v?'on':''}">${t}</button>`).join('')}${b.imgPos==='bg'?'':`<label>사진 크기 <input type="range" min="10" max="100" step="5" value="${Number(b.imgW)||(b.imgPos==='left'||b.imgPos==='right'?40:100)}"></label>`}<button type="button" data-c="nophoto">사진 빼기</button>`:''}<button type="button" data-c="del">카드 삭제</button>`;
  el.prepend(bar);
  const grip=document.createElement('span');grip.className='bcard-grip';grip.title='끌어서 크기 조절';el.appendChild(grip);
  const again=()=>{const at=box.scrollTop;changed();box.scrollTop=at};
  const file=document.createElement('input');file.type='file';file.accept='image/png,image/jpeg,image/webp,image/gif';file.hidden=true;bar.appendChild(file);
  file.onchange=async()=>{const f=file.files[0];if(!f)return;status('사진 올리는 중…');try{b.src=await putImage(f,'card');again();status('사진을 넣었습니다. 「저장」을 눌러 주세요.')}catch(e){status('사진 올리기 실패: '+e.message,true)}};
  bar.querySelector('[data-c=photo]').onclick=()=>file.click();
  bar.querySelectorAll('[data-at]').forEach(x=>x.onclick=()=>{b.imgPos=x.dataset.at;delete b.imgW;again()});
  const range=bar.querySelector('input[type=range]');
  if(range){range.oninput=()=>{b.imgW=Number(range.value);const im=card.querySelector('img');if(im)im.style.width=b.imgW+'%';setDirty()};range.onchange=again}
  const no=bar.querySelector('[data-c=nophoto]');if(no)no.onclick=()=>{delete b.src;delete b.imgW;b.imgPos='top';again()};
  bar.querySelector('[data-c=del]').onclick=()=>{if(confirm('이 카드를 삭제할까요?')){page().blocks.splice(i,1);again()}};
  const drag=(e,resize)=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();
    if(innerWidth<900)return status('옮기기와 크기 조절은 PC처럼 넓은 화면에서 할 수 있습니다.',true);
    document.activeElement&&document.activeElement.blur();
    const m=el.parentNode.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,from={...b.pos},h=card.offsetHeight,r=v=>Math.round(v*10)/10;let next=null,nh=null;
    const mv=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;if(!next&&Math.hypot(dx,dy)<4)return;const px=dx/m.width*100;
      if(resize){next={...from,w:r(Math.min(100-from.x,Math.max(15,from.w+px)))};nh=Math.round(Math.min(2000,Math.max(80,h+dy)));card.style.minHeight=nh+'px'}
      else next={...from,x:r(Math.min(100-from.w,Math.max(0,from.x+px))),y:Math.round(Math.max(0,from.y+dy))};
      floatAt(el,next)};
    const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(next){b.pos=next;if(nh)b.h=nh;again()}};
    addEventListener('pointermove',mv);addEventListener('pointerup',up)};
  bar.querySelector('.bcard-move').onpointerdown=e=>drag(e,false);grip.onpointerdown=e=>drag(e,true);
}

// 요소를 잡고 끌면 이동, 누르면 색상창, 두 번 누르면 글 고치기
let selected='';
const itemOf=key=>{const it=page().items||(page().items={});return it[key]||(it[key]={})};
function textEditor(key,el){
  if(key.startsWith('card:')){const p=data.programs[key.slice(5)];return [['이름 고치기',()=>editText(el.querySelector('h3'),p,'name')],['소개 고치기',()=>editText(el.querySelector('p'),p,'description')],['아이콘 바꾸기',()=>pickImage(key.slice(5))],['설명 영상 넣기 (상세 페이지)',()=>detailVideo(p)],['다운로드 버튼 관리',()=>detailButtons(p)],...(p.detail===false?[]:[['상세 페이지 없애기',()=>{if(confirm('이 카드의 상세 페이지를 없앨까요? 써 둔 내용은 남아 있어 다시 만들면 돌아옵니다.')){p.detail=false;changed()}}]]),['상세 설명 쓰기',()=>detailText(p)],['상세 페이지 사진',()=>detailPhotos(p)]]}
  if(key.startsWith('block:')){const i=Number(el.dataset.block);return [['내용 고치기',()=>editBlock(page().blocks[i].type,i)]]}
  if(key==='intro')return [['글 고치기',()=>editText(el,data,'intro')]];
  return [['글 고치기',()=>editText(el,{[key]:el.textContent},key,v=>{page().texts[key]=v;changed()})]];
}
function canvasTools(){
  page().items=page().items||{};
  const list=pageItems(box,data);
  list.forEach(({key,el,name})=>{
    el.dataset.item=key;el.style.cursor='move';el.style.touchAction='none';el.style.userSelect='none';
    if(el.tagName==='SPAN')el.style.display='inline-block';
    if(el.matches('.hero .kicker,.hero h1 span,.section-head .kicker,.section-head h2,.footer span'))el.style.width='fit-content';
    el.querySelectorAll('[data-edit]').forEach(x=>{x.onclick=null});el.onclick=null;
    el.querySelectorAll('img,iframe').forEach(x=>{x.draggable=false;x.style.pointerEvents='none'});
    el.onpointerdown=e=>{
      if(e.button!==0||e.target.closest('button,input,textarea,.v-grip'))return;
      e.preventDefault();e.stopPropagation();document.activeElement&&document.activeElement.blur();
      if(!el.isConnected){el=box.querySelector(`[data-item="${key}"]`);if(!el)return}
      el.style.transition='none';const sx=e.clientX,sy=e.clientY,start={...(page().items[key]||{})},unit=Math.min(1160,innerWidth-40)/1160,target=el;let next=null;
      const mv=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;if(!next&&Math.hypot(dx,dy)<5)return;if(innerWidth<900){status('위치 옮기기는 PC처럼 넓은 화면에서 할 수 있습니다.',true);return}
        next={...start,x:Math.round((start.x||0)+dx/unit),y:Math.round((start.y||0)+dy)};itemStyle(target,next);const fix=snap(target);if(fix.dx||fix.dy){next={...next,x:Math.round(next.x+fix.dx/unit),y:Math.round(next.y+fix.dy)};itemStyle(target,next)}};
      const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);clearGuides();selected=key;if(next){page().items[key]=next;changed()}else showPanel()};
      addEventListener('pointermove',mv);addEventListener('pointerup',up);
    };
    el.ondblclick=e=>{if(e.target.closest('button,input,textarea'))return;const first=textEditor(key,el)[0];if(first)first[1]()};
  });
  box.querySelectorAll('.page-block').forEach(el=>{const b=data.page.blocks[Number(el.dataset.block)];if(b.mode==='free'&&b.pos)freePhoto(el,b)});
  showPanel();
}
// 자유 배치 사진: 끌면 이동, 오른쪽 아래 네모를 끌면 크기 조절
function freePhoto(el,b){
  const key='block:'+(b.id||'b'+el.dataset.block),bar=el.firstElementChild;
  bar.style.cssText='position:absolute;left:0;bottom:100%;display:flex;gap:6px;white-space:nowrap';
  const grip=document.createElement('span');grip.dataset.resize='';grip.title='끌어서 크기 조절';grip.style.cssText='position:absolute;right:-9px;bottom:-9px;width:20px;height:20px;border-radius:5px;background:#7de3f4;border:2px solid #fff;cursor:nwse-resize;touch-action:none';el.appendChild(grip);
  const start=(e,resize)=>{if(e.button!==0||e.target.closest('button'))return;e.preventDefault();e.stopPropagation();
    if(innerWidth<900)return status('사진 위치와 크기는 PC처럼 넓은 화면에서 바꿀 수 있습니다.',true);
    const m=el.parentNode.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,from={...b.pos};let next=null;
    const mv=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;if(!next&&Math.hypot(dx,dy)<4)return;const px=dx/m.width*100,r=v=>Math.round(v*10)/10;
      next=resize?{...from,w:r(Math.min(100-from.x,Math.max(10,from.w+px)))}:{...from,x:r(Math.min(90,Math.max(0,from.x+px))),y:Math.round(Math.max(0,from.y+dy))};floatAt(el,next);
      const fix=snap(el,resize),fx=fix.dx/m.width*100;if(fix.dx||fix.dy){next=resize?{...next,w:r(Math.min(100-from.x,Math.max(10,next.w+fx)))}:{...next,x:r(Math.min(90,Math.max(0,next.x+fx))),y:Math.round(Math.max(0,next.y+fix.dy))};floatAt(el,next)}};
    const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);clearGuides();selected=key;if(next){b.pos=next;changed()}else showPanel()};
    addEventListener('pointermove',mv);addEventListener('pointerup',up)};
  const img=el.querySelector('img');if(img){img.style.width='100%'}
  el.onpointerdown=e=>start(e,false);grip.onpointerdown=e=>start(e,true);
}
// 맞춤 점선: 끄는 동안 다른 요소의 가장자리·가운데와 맞으면 점선을 보이고 붙입니다
const clearGuides=()=>box.querySelectorAll('.v-guide').forEach(x=>x.remove());
function guide(css){const d=document.createElement('div');d.className='v-guide';d.style.cssText='position:fixed;z-index:55;pointer-events:none;'+css;box.appendChild(d)}
function snap(el,resize){
  clearGuides();const r=el.getBoundingClientRect(),others=[...box.querySelectorAll('main [data-item],main .cards>.program-card,main')].filter(o=>o!==el&&!el.contains(o)&&!o.contains(el)||o.tagName==='MAIN').map(o=>o.getBoundingClientRect()).filter(o=>o.width);
  const best=(mine,theirs)=>{let hit=null;for(const m of mine)for(const t of theirs){const d=t-m;if(Math.abs(d)<=8&&(!hit||Math.abs(d)<Math.abs(hit.d)))hit={d,at:t}}return hit};
  const x=best(resize?[r.right]:[r.left,r.left+r.width/2,r.right],others.flatMap(o=>[o.left,o.left+o.width/2,o.right]));
  const y=resize?null:best([r.top,r.top+r.height/2,r.bottom],others.flatMap(o=>[o.top,o.top+o.height/2,o.bottom]));
  if(x)guide(`left:${x.at}px;top:0;bottom:0;border-left:2px dashed #ffd166`);
  if(y)guide(`top:${y.at}px;left:0;right:0;border-top:2px dashed #ffd166`);
  return {dx:x?x.d:0,dy:y?y.d:0};
}
// 지금 보고 있는 화면 가운데쯤의 자리
function spot(){const m=box.querySelector('main').getBoundingClientRect();return {x:35,y:Math.max(0,Math.round(innerHeight*0.3-m.top))}}
const blockIndex=key=>page().blocks.findIndex((b,i)=>'block:'+(b.id||'b'+i)===key);
const isFree=key=>{const b=key.startsWith('block:')&&page().blocks[blockIndex(key)];return !!(b&&b.mode==='free'&&b.pos)};
function layer(key,dir){const z=Object.values(page().items).map(v=>v.z||0);itemOf(key).z=dir>0?Math.min(40,Math.max(0,...z)+1):0;if(dir<0)status('맨 뒤로 보냈습니다. 다시 고르려면 다른 것에 가려지지 않은 부분을 누르세요.');changed()}
function copyBlock(key){const i=blockIndex(key);if(i<0)return;const b=JSON.parse(JSON.stringify(page().blocks[i]));b.id='b'+Date.now().toString(36);if(b.pos){b.pos.x=Math.min(90,b.pos.x+3);b.pos.y+=30}page().blocks.push(b);selected='block:'+b.id;changed()}
function removeBlock(key){const i=blockIndex(key);if(i<0)return;const p=page();p.blocks.forEach((b,j)=>{if(!b.id)b.id='b'+j});p.blocks.splice(i,1);delete p.items[key];selected='';changed()}
function sizeGrip(key,el){
  if(isFree(key))return;
  if(!el.classList.contains('pg-moved'))el.style.position='relative';
  const grip=document.createElement('span');grip.className='v-grip';grip.title='끌어서 크기 조절';grip.style.cssText='position:absolute;right:-9px;bottom:-9px;width:18px;height:18px;border-radius:5px;background:#7de3f4;border:2px solid #fff;cursor:nwse-resize;touch-action:none;z-index:5';el.appendChild(grip);
  grip.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(innerWidth<900)return status('크기 조절은 PC처럼 넓은 화면에서 할 수 있습니다.',true);
    el.style.transition='none';const start={...(page().items[key]||{})},from=start.size||100,r=el.getBoundingClientRect(),base=Math.hypot(r.width,r.height)/2,cx=r.left+r.width/2,cy=r.top+r.height/2;let next=null;
    const mv=ev=>{const size=Math.round(Math.min(300,Math.max(30,from*Math.hypot(ev.clientX-cx,ev.clientY-cy)/base)));next={...start,size};itemStyle(el,next)};
    const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(next){page().items[key]=next;changed()}};
    addEventListener('pointermove',mv);addEventListener('pointerup',up)};
}
document.addEventListener('keydown',e=>{
  if(box.hidden||view||!selected||e.target.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||document.querySelector('dialog[open]'))return;
  const step=e.shiftKey?10:1,move={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
  if(move){e.preventDefault();if(isFree(selected)){const b=page().blocks[blockIndex(selected)];b.pos={...b.pos,x:Math.min(90,Math.max(0,Math.round((b.pos.x+move[0]/11.6)*10)/10)),y:Math.max(0,b.pos.y+move[1])}}else{const it=itemOf(selected);it.x=(it.x||0)+move[0];it.y=(it.y||0)+move[1]}changed()}
  else if(e.key==='Delete'&&selected.startsWith('block:')){e.preventDefault();removeBlock(selected)}
});
function detailVideo(p){modal(`<h2>${esc(p.name)} 설명 영상</h2><div class="field"><label>유튜브 영상 주소 (비우면 영상 없음)</label><input name="url" value="${esc(p.youtube||'')}" placeholder="https://youtu.be/..."></div>`,async el=>{const u=el.url.value.trim();if(u&&!ytId(u))throw Error('영상 하나의 주소를 넣어 주세요. (채널 주소는 안 됩니다)');p.youtube=u})}
// 상세 페이지에 나오는 버튼 목록
function detailButtons(p){const dlg=document.createElement('dialog');dlg.className='pw-dialog';dlg.innerHTML=`<div class="pw-form"><h2>${esc(p.name)} 다운로드 버튼</h2><div style="display:grid;gap:8px">${p.versions.map((v,i)=>`<button type="button" class="btn" data-btn="${i}">${v.lock?'🔒 ':''}${esc(v.label)} 고치기·삭제</button>`).join('')}<button type="button" class="btn" data-btn="new">＋ 버튼 추가</button></div><div class="admin-actions"><button type="button" class="btn" data-cancel>닫기</button></div></div>`;document.body.appendChild(dlg);dlg.onclose=()=>dlg.remove();dlg.querySelector('[data-cancel]').onclick=()=>dlg.close();dlg.querySelectorAll('[data-btn]').forEach(b=>b.onclick=()=>{dlg.close();editButton(p,b.dataset.btn)});dlg.showModal()}
function detailText(p){modal(`<h2>${esc(p.name)} 상세 설명</h2><div class="field"><label>상세 페이지 설명</label><textarea name="text" style="min-height:180px">${esc(p.longDescription||'')}</textarea></div>`,async el=>{p.longDescription=el.text.value.trim()})}
function detailPhotos(p){const list=p.gallery||[];const dlg=modal(`<h2>${esc(p.name)} 상세 페이지 사진</h2><div style="display:grid;gap:8px">${list.map((src,i)=>`<label class="check"><input type="checkbox" name="del${i}"> <img src="${esc(previews[src]||safeImg(src))}" alt="" style="height:56px;border-radius:8px"> 삭제</label>`).join('')}</div><div class="field"><label>사진 추가 (여러 장 선택 가능)</label><input type="file" name="files" multiple accept="image/png,image/jpeg,image/webp,image/gif"></div>`,async el=>{const kept=list.filter((x,i)=>!el['del'+i].checked);for(const [n,f] of [...el.files.files].entries())kept.push(await putImage(f,`detail-${n}`));p.gallery=kept})}
// 상세 페이지 편집 화면 (실제 상세 페이지와 같은 순서)
function renderDetailEditor(id){
  box.dataset.view='detail';
  document.querySelectorAll('.pk-edit').forEach(x=>x.remove());
  if(data.programs[id].blank)return renderBlankEditor(id);
  const p=data.programs[id],top=box.scrollTop,img=previews[p.image]||safeImg(p.image),vid=ytId(p.youtube);
  const b=(act,text)=>`<button type="button" class="pill pill-btn" data-d="${act}">${text}</button>`;
  box.innerHTML=`<header class="wrap topbar"><span class="brand">BV <span>KOREA</span></span><nav class="nav">${b('home','← 홈 화면으로')}</nav></header><div data-page-root><main class="wrap">
<section class="subhero" style="text-align:center;margin:28px 0 36px;padding:44px 20px;border:1px solid var(--line);border-radius:28px;background:#101a2a">${img?`<img src="${esc(img)}" alt="" style="width:120px;height:120px;object-fit:contain">`:`<div class="symbol" style="margin:auto">${esc(p.symbol||'BV')}</div>`}<div>${b('icon','아이콘 바꾸기')}</div><div class="kicker" data-live="eyebrow" data-hint="작은 제목">${esc(p.eyebrow||'')}</div><div data-badge-slot></div><h1 data-live="name">${esc(p.name)}</h1><div class="v-pill warn" data-live="notice" data-hint="노란 안내 (비우면 안 보임)">${esc(p.notice||'')}</div><div class="v-pill info" data-live="highlight" data-hint="파란 강조 (비우면 안 보임)">${esc(p.highlight||'')}</div><p data-live="desc" data-hint="여기를 누르고 설명을 쓰세요" style="white-space:pre-wrap;max-width:640px;margin:18px auto">${esc(p.longDescription||p.description||'')}</p><div class="v-fields"><span>버전</span><b data-live="version" data-hint="없으면 비움">${esc(p.version||'')}</b><span>지원 기기</span><b data-live="platforms" data-hint="없으면 비움">${esc(p.platforms||'')}</b></div><div class="v-fields"><span>첫 화면 카드의 한 줄 소개</span><b data-live="summary" data-hint="한 줄 소개">${esc(p.description||'')}</b></div></section>
<section style="max-width:920px;margin:0 auto 36px;text-align:center;display:grid;gap:14px">${vid?`<h3 data-live="videoTitle" data-hint="영상 제목 (비우면 없음)">${esc(p.videoTitle||'')}</h3>${blockHtml({type:'youtube',url:p.youtube})}`:''}<div>${b('video',vid?'영상 바꾸기':'＋ 설명 영상 넣기')}</div>${(p.moreVideos||[]).map((m,i)=>`<h3 data-more-title="${i}" data-hint="영상 제목">${esc(m.title||'')}</h3>${blockHtml({type:'youtube',url:m.url})}<div><button type="button" class="pill pill-btn" data-more-del="${i}">이 영상 빼기</button></div>`).join('')}${vid?`<div><button type="button" class="pill pill-btn" data-more-add>＋ 영상 하나 더</button></div>`:''}${(p.gallery||[]).map(src=>`<img src="${esc(previews[src]||safeImg(src))}" alt="" style="max-width:100%;margin:auto;border-radius:18px">`).join('')}<div>${b('photos','＋ 사진 올리기·삭제')}</div></section>
<section class="panel" style="max-width:920px;margin:0 auto 24px;text-align:center"><h2>버전 및 다운로드</h2><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">${p.versions.map((v,i)=>`<div class="v-version"><strong data-v-label="${i}">${esc(v.label)}</strong><small data-v-note="${i}" data-hint="버튼 아래 설명">${esc(v.note||'')}</small><button type="button" class="pill pill-btn" data-btn="${i}">${v.lock?'🔒 ':''}파일·주소·비밀번호</button></div>`).join('')}<button type="button" class="pill pill-btn" data-btn="new">＋ 다운로드 버튼 추가</button></div></section>
<section class="panel" style="max-width:920px;margin:0 auto 40px;text-align:center"><h2>주요 안내</h2><p class="admin-note">글을 누르면 바로 고칠 수 있습니다. 한 줄에 하나씩, 다 쓰면 아래 「저장」.</p><div data-live="features" data-hint="여기를 누르고 쓰세요" style="white-space:pre-wrap;line-height:2.1">${esc((p.features||[]).join('\n'))}</div></section>
<div class="${(p.blocks||[]).some(k=>k.col)?'blk-row':''}">${(p.blocks||[]).map((k,i)=>`<section data-col="${Number(k.col)||''}" style="max-width:920px;margin:0 auto 36px;text-align:center"><div class="v-cols"><span>칸 너비</span>${[[0,'전체'],[50,'반'],[33,'⅓'],[67,'⅔']].map(([v,t])=>`<button type="button" class="pill pill-btn${(Number(k.col)||0)===v?' on':''}" data-col-set="${v}" data-i="${i}">${t}</button>`).join('')}</div><div style="display:flex;gap:6px;justify-content:center;margin-bottom:8px">${[['edit','고치기'],['up','▲ 위로'],['down','▼ 아래로'],['del','삭제']].map(([a,t])=>`<button type="button" class="pill pill-btn" data-x="${a}" data-i="${i}">${t}</button>`).join('')}</div>${blockHtml(k,previews)}</section>`).join('')}</div>
</main></div><div class="v-bar"><button type="button" class="btn primary" id="vSave">저장</button><button type="button" class="btn" id="vPreview">👁 미리보기</button><button type="button" class="btn" id="vUndo" ${past.length?'':'disabled'}>↶ 되돌리기</button><button type="button" class="btn" id="vRedo" ${future.length?'':'disabled'}>↷ 다시 실행</button><button type="button" class="btn" data-add="text">＋ 글</button><button type="button" class="btn" data-add="image">＋ 사진</button><button type="button" class="btn" data-add="youtube">＋ 유튜브</button><button type="button" class="btn" id="vBg">바탕</button><button type="button" class="btn" id="vMusic">🎵 배경음</button><button type="button" class="btn primary" id="vBlank">🎨 자유롭게 고치기</button><button type="button" class="btn" data-d="home">← 홈 화면으로</button><span id="vStatus" role="status" class="status${bad?' danger':''}">${esc(message)}</span></div><input type="file" id="vFile" accept="image/png,image/jpeg,image/webp,image/gif" hidden>`;
  const st=p.style||{};box.style.color='';applyBackground(box,st,previews);box.querySelectorAll(':scope>.page-bg').forEach(x=>x.remove());wallPhoto(box,st,previews);
  box.querySelector('#vRedo').onclick=redo;box.querySelector('#vBg').onclick=editBackground;box.querySelector('#vMusic').onclick=editMusic;box.querySelector('#vBlank').onclick=()=>startBlank(p);
  box.querySelectorAll('[data-add]').forEach(x=>x.onclick=()=>editBlock(x.dataset.add));
  box.querySelectorAll('[data-x]').forEach(x=>x.onclick=()=>{const i=Number(x.dataset.i),a=x.dataset.x,list=page().blocks;
    if(a==='edit')return editBlock(list[i].type,i);
    if(a==='del'){if(!confirm('이 칸을 삭제할까요?'))return;list.splice(i,1)}else{const j=i+(a==='up'?-1:1);if(j<0||j>=list.length)return;[list[i],list[j]]=[list[j],list[i]]}
    changed()});
  liveEdit(p);
  const slot=box.querySelector('[data-badge-slot]');badgePicker(slot,p);
  box.querySelectorAll('[data-col-set]').forEach(x=>x.onclick=()=>{const k=page().blocks[Number(x.dataset.i)],v=Number(x.dataset.colSet);if(v)k.col=v;else delete k.col;const at=box.scrollTop;changed();box.scrollTop=at});
  box.scrollTop=top;
  const acts={home:()=>{view='';message='';render();box.scrollTop=0},icon:()=>pickImage(id),text:()=>detailText(p),video:()=>detailVideo(p),photos:()=>detailPhotos(p),
    name:()=>modal(`<h2>이름 바꾸기</h2><div class="field"><label>프로그램 이름</label><input name="v" value="${esc(p.name)}" required></div>`,async el=>{p.name=el.v.value.trim()||p.name}),
    features:()=>modal(`<h2>주요 안내</h2><div class="field"><label>한 줄에 하나씩</label><textarea name="v" style="min-height:140px">${esc((p.features||[]).join('\n'))}</textarea></div>`,async el=>{p.features=el.v.value.split('\n').map(x=>x.trim()).filter(Boolean)})};
  box.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>acts[x.dataset.d]());
  box.querySelectorAll('[data-btn]').forEach(x=>x.onclick=()=>editButton(p,x.dataset.btn));
  box.querySelector('#vUndo').onclick=undo;box.querySelector('#vPreview').onclick=()=>preview(id);
  box.querySelector('#vSave').onclick=async()=>{try{status('저장 중…');await commit(`Save detail page ${id}`);status('저장했습니다. 홈페이지 반영까지 몇 분 걸릴 수 있습니다.');renderList()}catch(e){status('저장 실패: '+e.message,true)}};
}
// ---- 회원전용 · 구독자 전용 배지 ----
function badgePicker(host,p,before){
  if(!host)return;
  let mark=null;
  if(p.badge){host.classList.add('has-badge');mark=badgeMark(p.badge,p.badgeShape);if(before)mark.classList.add('at-'+badgeAt(p.badgeAt));host.appendChild(mark)}
  const wrap=document.createElement('div');wrap.className='v-badge-pick';
  const opt=(list,now)=>list.map(([v,t])=>`<option value="${v}" ${now===v?'selected':''}>${t}</option>`).join('');
  wrap.innerHTML=`<span>배지</span><select data-shape aria-label="배지 모양">${opt([['','없음'],...BADGE_SHAPES],p.badge?badgeShape(p.badgeShape):'')}</select>${p.badge?`<input data-text maxlength="14" value="${esc(p.badge)}" placeholder="배지에 쓸 글" aria-label="배지 글">${before?`<select data-at-pick aria-label="배지 위치">${opt(BADGE_SPOTS,badgeAt(p.badgeAt))}</select>`:''}`:''}`;
  const again=()=>{const at=box.scrollTop;changed();box.scrollTop=at};
  wrap.querySelector('[data-shape]').onchange=e=>{const v=e.target.value,fresh=!p.badge;
    if(!v){delete p.badge;delete p.badgeShape;delete p.badgeAt;return again()}
    p.badgeShape=v;if(fresh)p.badge='회원전용';again();
    // 새로 만든 배지는 글을 바로 바꿀 수 있게 골라 둡니다
    if(fresh){const id=Object.keys(data.programs).find(k=>data.programs[k]===p),input=box.querySelector(before?`[data-id="${id}"] [data-text]`:'[data-badge-slot] [data-text]');if(input){input.focus();input.select()}}};
  // 글은 치는 대로 반영 (화면을 다시 그리지 않아 「저장」이 그대로 눌립니다)
  const input=wrap.querySelector('[data-text]');if(input){input.oninput=()=>{const t=input.value.trim();if(t){p.badge=t;mark.textContent=t;setDirty();status('저장을 눌러야 반영됩니다.')}};input.onchange=()=>{input.value=p.badge;track()}}
  const spot=wrap.querySelector('[data-at-pick]');if(spot)spot.onchange=e=>{p.badgeAt=e.target.value;again()};
  wrap.onclick=wrap.onpointerdown=wrap.ondblclick=e=>e.stopPropagation();
  if(before)before.before(wrap);else host.appendChild(wrap);
}

// ---- 화면에서 바로 글쓰기 (창을 띄우지 않음) ----
// 치는 즉시 내용에 반영합니다. 화면을 다시 그리지 않아 커서와 「저장」 버튼이 그대로입니다.
const readText=el=>el.innerText.replace(/\u00a0/g,' ').replace(/\r/g,'').replace(/\n$/,'');
const oneLine=el=>readText(el).replace(/\s*\n\s*/g,' ').trim();
function live(el,apply,single){
  if(!el)return;
  el.setAttribute('contenteditable','plaintext-only');if(el.contentEditable!=='plaintext-only')el.setAttribute('contenteditable','true');
  el.classList.add('v-live');el.spellcheck=false;
  el.oninput=()=>{apply();setDirty();status('저장을 눌러야 반영됩니다.')};
  el.onblur=()=>{track();const u=box.querySelector('#vUndo');if(u)u.disabled=!past.length};
  if(single)el.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();el.blur()}};
}
function liveEdit(p){
  const q=k=>box.querySelector(`[data-live=${k}]`);
  live(q('eyebrow'),()=>{p.eyebrow=oneLine(q('eyebrow'))},true);
  for(const k of ['notice','highlight'])live(q(k),()=>{p[k]=readText(q(k)).trim()});
  for(const k of ['version','platforms','videoTitle'])live(q(k),()=>{p[k]=oneLine(q(k))},true);
  live(q('summary'),()=>{p.description=oneLine(q('summary'))},true);
  box.querySelectorAll('[data-more-title]').forEach(el=>live(el,()=>{p.moreVideos[el.dataset.moreTitle].title=oneLine(el)},true));
  box.querySelectorAll('[data-v-label]').forEach(el=>live(el,()=>{const t=oneLine(el);if(t)p.versions[el.dataset.vLabel].label=t},true));
  box.querySelectorAll('[data-v-note]').forEach(el=>live(el,()=>{p.versions[el.dataset.vNote].note=oneLine(el)},true));
  const again=()=>{const at=box.scrollTop;changed();box.scrollTop=at};
  box.querySelectorAll('[data-more-del]').forEach(x=>x.onclick=()=>{if(confirm('이 영상을 뺄까요?')){p.moreVideos.splice(Number(x.dataset.moreDel),1);again()}});
  const more=box.querySelector('[data-more-add]');if(more)more.onclick=()=>modal('<h2>영상 하나 더</h2><div class="field"><label>유튜브 영상 주소</label><input name="url" placeholder="https://youtu.be/..."></div><div class="field"><label>영상 제목</label><input name="title"></div>',async el=>{const u=el.url.value.trim();if(!ytId(u))throw Error('영상 하나의 주소를 넣어 주세요.');(p.moreVideos=p.moreVideos||[]).push({title:el.title.value.trim(),url:u})});
  live(q('name'),()=>{const v=oneLine(q('name'));if(v)p.name=v},true);
  live(q('desc'),()=>{p.longDescription=readText(q('desc')).trim()});
  live(q('features'),()=>{p.features=readText(q('features')).split('\n').map(x=>x.trim()).filter(Boolean)});
  box.querySelectorAll('[data-x=edit]').forEach(btn=>{
    const k=page().blocks[Number(btn.dataset.i)],sec=btn.closest('section');
    if(k.type==='text'){const el=btn.parentNode.nextElementSibling;live(el,()=>{k.text=readText(el).trim()})}
    if(k.type==='steps'){
      const title=sec.querySelector('.flow h2'),note=sec.querySelector('.flow-note'),steps=[...sec.querySelectorAll('.flow-step')];
      const join=()=>{k.text=steps.map(row=>{const h=row.querySelector('strong'),d=row.querySelector('p'),head=oneLine(h).replace(/\|/g,'/'),desc=d?oneLine(d):'';return desc?`${head}|${desc}`:head}).filter(Boolean).join('\n')};
      live(title,()=>{k.title=oneLine(title)},true);live(note,()=>{k.note=readText(note).trim()});
      steps.forEach(row=>{live(row.querySelector('strong'),join,true);live(row.querySelector('p'),join,true)});
      // 칸 사이에 순서 끼워 넣기 · 칸 지우기
      const lines=()=>String(k.text||'').split('\n').map(x=>x.trim()).filter(Boolean);
      const redraw=list=>{const at=box.scrollTop;k.text=list.join('\n');changed();box.scrollTop=at};
      const insert=n=>{const list=lines();list.splice(n,0,'새 순서|설명을 쓰세요');redraw(list);
        const el=box.querySelectorAll('[data-x=edit]')[Number(btn.dataset.i)].closest('section').querySelectorAll('.flow-step strong')[n];
        if(el){el.focus();getSelection().selectAllChildren(el)}};
      const adder=n=>{const x=document.createElement('button');x.type='button';x.className='pill pill-btn v-add-step';x.textContent='＋ 여기에 순서 넣기';x.onclick=()=>insert(n);return x};
      steps.forEach((row,n)=>{row.before(adder(n));
        const del=document.createElement('button');del.type='button';del.className='pill pill-btn v-del-step';del.textContent='✕';del.title='이 순서 지우기';
        del.onclick=()=>{if(!confirm(`${n+1}번 순서를 지울까요?`))return;const list=lines();list.splice(n,1);redraw(list)};row.appendChild(del)});
      if(steps.length)steps[steps.length-1].after(adder(steps.length));
    }
  });
}

// ---- 배경음 (지금 보고 있는 페이지에 적용) ----
async function putMusic(f){const ext=(f.name.match(/\.([a-z0-9]{2,5})$/i)||[])[1];if(!ext||!(f.type.startsWith('audio/')||/^(mp3|m4a|aac|ogg|oga|opus|wav|flac|weba|webm|mp4|wma|aif|aiff|amr|mid|ape)$/i.test(ext)))throw Error('음원 파일을 골라 주세요.');if(f.size>50*1024*1024)throw Error(`이 곡은 ${Math.ceil(f.size/1048576)}MB입니다. 50MB 이하만 올릴 수 있습니다. MP3로 바꾸면 10분의 1로 작아집니다.`);
  // 인터넷 브라우저가 실제로 재생할 수 있는지 먼저 확인
  const test=URL.createObjectURL(f),can=await new Promise(ok=>{const a=new Audio();a.onloadedmetadata=()=>ok(true);a.onerror=()=>ok(false);setTimeout(()=>ok(true),8000);a.src=test});URL.revokeObjectURL(test);
  if(!can)throw Error(`이 파일(.${ext})은 인터넷 브라우저에서 소리가 나지 않습니다. MP3로 바꿔서 올려 주세요.`);
  const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});const path=`assets/music/bgm-${Date.now()}-${Math.random().toString(36).slice(2,6)}.${ext.toLowerCase()}`;await api(`/repos/${owner}/${repo}/contents/${path}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:`Upload music ${path}`,content:url.split(',')[1]})});previews[path]=url;return path}
function editMusic(){
  const home=()=>data.page||(data.page={}),prog=()=>view?data.programs[view]:null,shared=home().music?.all?home().music:null,m=(prog()?prog().music||shared:home().music)||{};
  const songs=songList(m).map(x=>({...x}));let uploading=Promise.resolve(),failed=[];
  const dlg=modal(`<h2>${view?'이 상세 페이지':'첫 화면'} 배경음</h2><div data-songs style="display:grid;gap:8px;margin-bottom:10px"></div><div class="field"><label>곡 추가 (여러 개를 한 번에 골라도 됩니다 · 한 곡 50MB 이하 · MP3 권장)</label><input type="file" data-add-songs multiple accept="audio/*,.mp3,.m4a,.aac,.ogg,.opus,.wav,.flac,.wma,.aif,.aiff,.amr"></div><div data-note role="status" class="admin-note"></div><div class="field"><label>재생 방법</label><select name="how"><option value="click">「음악 듣기」를 눌러야 재생</option><option value="auto" ${m.auto?'selected':''}>들어오면 자동 재생</option></select></div><label class="check"><input type="checkbox" name="all" ${m.all?'checked':''}> 모든 페이지에 이 목록 사용 (페이지마다 따로 넣은 곡은 빠집니다)</label><p class="admin-note">위에서부터 차례로 나오고, 끝나면 처음부터 반복합니다. 휴대폰과 대부분의 브라우저는 소리 자동 재생을 막습니다. 그때는 방문자가 화면을 처음 누를 때 시작됩니다. 올린 음원은 누구나 받을 수 있습니다.</p>`,async el=>{
    await uploading;
    if(failed.length){const t=failed.join(' / ');failed=[];throw Error(t+' (한 번 더 「확인」을 누르면 올라간 곡만 저장합니다.)')}
    if(!songs.length){if(prog()&&prog().music)delete prog().music;else delete home().music;return}
    const next={list:songs.map(x=>({...x})),auto:el.how.value==='auto'};
    if(el.all.checked){home().music={...next,all:true};for(const p of Object.values(data.programs))delete p.music}
    else if(prog())prog().music=next;else home().music=next});
  const listBox=dlg.querySelector('[data-songs]'),note=dlg.querySelector('[data-note]');
  const draw=()=>{listBox.innerHTML=songs.length?'':'<p class="admin-note">아직 곡이 없습니다. 아래에서 골라 주세요.</p>';
    songs.forEach((x,i)=>{const row=document.createElement('div');row.dataset.song=i;row.style.cssText='display:flex;gap:6px;align-items:center';
      row.innerHTML=`<b>${i+1}</b><input aria-label="곡 제목" placeholder="곡 제목" style="flex:1;min-width:0;padding:8px">${[['up','▲'],['down','▼'],['del','✕']].map(([a,t])=>`<button type="button" class="pill pill-btn" data-s="${a}">${t}</button>`).join('')}`;
      const title=row.querySelector('input');title.value=x.title||'';title.oninput=()=>x.title=title.value;
      row.querySelectorAll('[data-s]').forEach(btn=>btn.onclick=()=>{const a=btn.dataset.s,j=i+(a==='up'?-1:1);if(a==='del')songs.splice(i,1);else if(j>=0&&j<songs.length)[songs[i],songs[j]]=[songs[j],songs[i]];draw()});
      listBox.appendChild(row)})};
  draw();
  const picker=dlg.querySelector('[data-add-songs]');picker.onchange=()=>{const files=[...picker.files];picker.disabled=true;failed=[];
    uploading=(async()=>{for(const [i,f] of files.entries()){note.textContent=`올리는 중… ${i+1}/${files.length} ${f.name} (큰 곡은 1분쯤 걸릴 수 있습니다)`;try{songs.push({src:await putMusic(f),title:f.name.replace(/\.[^.]+$/,'')});draw()}catch(e){failed.push(`${f.name}: ${e.message}`)}}
      picker.disabled=false;picker.value='';note.textContent=failed.length?failed.join(' / '):'올렸습니다. 「확인」을 누른 뒤 「저장」하세요.'})()};
}

// ---- 빈 바탕 상세 페이지 ----
const newId=()=>'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
// 지금 상세 페이지 내용을 움직일 수 있는 조각으로 만듭니다
function pieces(p){const out=[];let y=20;const add=(b,x,w,h)=>{out.push({id:newId(),...b,pos:{x,y,w}});y+=h};
  if(p.image)add({type:'image',src:p.image},44,12,160);
  add({type:'text',text:p.name,align:'center',size:48},10,80,100);
  const desc=p.longDescription||p.description;if(desc)add({type:'text',text:desc,align:'center',size:16},15,70,110);
  if(ytId(p.youtube))add({type:'youtube',url:p.youtube},15,70,480);
  for(const src of p.gallery||[])add({type:'image',src},15,70,480);
  (p.versions||[]).forEach((v,i)=>add({type:'download',i,size:16},35,30,72));
  if((p.features||[]).length)add({type:'text',text:p.features.map(x=>'✦ '+x).join('\n'),align:'center',size:15},15,70,40+p.features.length*30);
  for(const k of p.blocks||[]){const {id,pos,mode,...rest}=k;add(rest,15,70,k.type==='text'?100:480)}
  return out}
function bringContent(p){const low=Math.max(0,...p.free.map(b=>(b.pos?.y||0)+160));const add=pieces(p);add.forEach(b=>b.pos.y+=p.free.length?low:0);p.free.push(...add);selected='';changed();status('지금 내용을 가져왔습니다. 하나씩 눌러서 고치고 옮기세요.')}
function startBlank(p){
  if(p.free&&p.free.length){p.blank=true;selected='';return changed()}
  modal(`<h2>자유롭게 꾸미기</h2><p class="admin-note">끌어서 옮기고, 크기와 색을 마음대로 바꿀 수 있습니다. 언제든 기본 모양으로 돌아갈 수 있습니다.</p><div class="field"><label>어떻게 시작할까요?</label><select name="how"><option value="copy">지금 내용을 그대로 가져와서 고치기</option><option value="empty">아무것도 없는 빈 바탕</option></select></div>`,async el=>{p.free=el.how.value==='copy'?pieces(p):[];p.blank=true;selected=''})}
function addDownload(p){
  if(!p.versions.length)return editButton(p,'new');
  modal(`<h2>다운로드 버튼 놓기</h2><div class="field"><label>어느 버튼을 놓을까요?</label><select name="i">${p.versions.map((v,i)=>`<option value="${i}">${esc(v.label)}</option>`).join('')}</select></div>`,async el=>{const b={id:newId(),type:'download',i:Number(el.i.value),size:16,pos:{...spot(),w:30}};p.free.push(b);selected=b.id})}
function renderBlankEditor(id){
  const p=data.programs[id],top=box.scrollTop;p.free=p.free||[];const st=p.style||{};
  p.free.forEach(b=>{if(!b.id)b.id=newId()});
  box.innerHTML=`<header class="wrap topbar"><span class="brand">BV <span>KOREA</span></span><nav class="nav"><span>${esc(p.name)} · 빈 바탕 꾸미기</span></nav></header><main class="wrap" style="min-height:70vh">${p.free.length?'':'<p data-hint style="text-align:center;padding-top:120px;color:var(--muted)">아래의 ＋ 버튼으로 글, 사진, 영상, 다운로드 버튼을 올려 놓으세요.</p>'}</main><div class="v-bar"><button type="button" class="btn primary" id="vSave">저장</button><button type="button" class="btn" id="vPreview">👁 미리보기</button><button type="button" class="btn" id="vUndo" ${past.length?'':'disabled'}>↶ 되돌리기</button><button type="button" class="btn" id="vRedo" ${future.length?'':'disabled'}>↷ 다시 실행</button><button type="button" class="btn" data-add="text">＋ 글</button><button type="button" class="btn" data-add="image">＋ 사진</button><button type="button" class="btn" data-add="youtube">＋ 유튜브</button><button type="button" class="btn" id="vDown">＋ 다운로드 버튼</button><button type="button" class="btn" id="vBtns">버튼 주소 관리</button><button type="button" class="btn" id="vBring">지금 내용 가져오기</button><button type="button" class="btn" id="vBg">바탕</button><button type="button" class="btn" id="vMusic">🎵 배경음</button><button type="button" class="btn" id="vPlain">기본 모양으로</button><button type="button" class="btn" id="vHome">← 홈 화면으로</button><span id="vStatus" role="status" class="status${bad?' danger':''}">${esc(message)}</span></div>`;
  box.style.color='';applyBackground(box,st,previews);wallPhoto(box,st,previews);
  const main=box.querySelector('main');let next=20;
  for(const b of p.free){if(!b.pos)b.pos={x:15,y:next,w:70};next=Math.max(next,b.pos.y+120);const el=freeEl(p,b,previews);if(!el)continue;main.appendChild(el);el.dataset.item=b.id;blankDrag(el,b,main)}
  fitFree(main);box.scrollTop=top;
  const on=(sel,fn)=>box.querySelector(sel).onclick=fn;
  on('#vUndo',undo);on('#vRedo',redo);on('#vBg',editBackground);on('#vMusic',editMusic);on('#vPreview',()=>preview(id));on('#vDown',()=>addDownload(p));on('#vBtns',()=>detailButtons(p));on('#vBring',()=>{if(!p.free.length||confirm('지금 상세 페이지 내용을 아래쪽에 한 번 더 가져올까요?'))bringContent(p)});
  on('#vPlain',()=>{p.blank=false;selected='';changed()});on('#vHome',()=>{view='';selected='';message='';render();box.scrollTop=0});
  on('#vSave',async()=>{try{status('저장 중…');await commit(`Save detail page ${id}`);status('저장했습니다. 홈페이지 반영까지 몇 분 걸릴 수 있습니다.');renderList()}catch(e){status('저장 실패: '+e.message,true)}});
  box.querySelectorAll('[data-add]').forEach(x=>x.onclick=()=>editBlock(x.dataset.add));
  blankPanel(p);
}
function blankDrag(el,b,main){
  el.style.cursor='move';el.style.touchAction='none';el.style.userSelect='none';if(!el.style.position)el.style.position='';
  el.querySelectorAll('iframe,a,button,img').forEach(x=>{x.style.pointerEvents='none';x.draggable=false});
  const grip=document.createElement('span');grip.dataset.grip='';grip.title='끌어서 크기 조절';grip.style.cssText='position:absolute;right:-9px;bottom:-9px;width:20px;height:20px;border-radius:5px;background:#7de3f4;border:2px solid #fff;cursor:nwse-resize';
  const start=(e,resize)=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();
    const m=main.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,from={...b.pos},r=v=>Math.round(v*10)/10,wide=innerWidth>=900;let next=null;
    const mv=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;if(!wide||(!next&&Math.hypot(dx,dy)<4))return;const px=dx/m.width*100;
      next=resize?{...from,w:r(Math.min(100-from.x,Math.max(10,from.w+px)))}:{...from,x:r(Math.min(90,Math.max(0,from.x+px))),y:Math.round(Math.max(0,from.y+dy))};floatAt(el,next);
      const fix=snap(el,resize),fx=fix.dx/m.width*100;if(fix.dx||fix.dy){next=resize?{...next,w:r(Math.min(100-from.x,Math.max(10,next.w+fx)))}:{...next,x:r(Math.min(90,Math.max(0,next.x+fx))),y:Math.round(Math.max(0,next.y+fix.dy))};floatAt(el,next)}};
    const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);clearGuides();selected=b.id;if(next){b.pos=next;changed()}else render()};
    addEventListener('pointermove',mv);addEventListener('pointerup',up)};
  el.onpointerdown=e=>start(e,false);grip.onpointerdown=e=>start(e,true);
  el.ondblclick=()=>{const p=blankProgram();if(b.type==='download')editButton(p,String(b.i));else editBlock(b.type,p.free.indexOf(b))};
  if(selected===b.id){el.style.outline='2px solid #7de3f4';if(innerWidth<900||!el.classList.contains('page-float'))el.style.position='relative';el.appendChild(grip)}
}
function blankPanel(p){
  box.querySelector('.v-panel')?.remove();const b=p.free.find(x=>x.id===selected);if(!b)return;
  const panel=document.createElement('div');panel.className='v-panel';
  panel.style.cssText='position:fixed;right:14px;top:86px;z-index:60;width:230px;max-width:calc(100% - 28px);padding:14px;border:1px solid #7de3f4;border-radius:16px;background:#101622;color:#edf3fb;font-size:13px;display:grid;gap:7px;max-height:calc(100% - 200px);overflow:auto';
  const words=b.type==='text'||b.type==='download',btn=(a,t)=>`<button type="button" class="pill pill-btn" data-a="${a}">${t}</button>`,row=(k,t,def)=>`<label style="display:flex;justify-content:space-between;align-items:center">${t}<input type="color" data-c="${k}" value="${okColor(b[k])||def}"></label>`;
  panel.innerHTML=`<b>${{text:'글',image:'사진',youtube:'유튜브 영상',download:'다운로드 버튼',steps:'설치 순서도'}[b.type]}</b>${words?row('color','글자 색','#edf3fb')+`<label>글자 크기 <input type="range" min="11" max="120" value="${Number(b.size)||16}" data-size style="width:100%"></label>`:''}${row('bg','배경 색','#101622')}${btn('edit',b.type==='download'?'이름·주소 고치기':'내용 고치기')}${btn('front','맨 앞으로')}${btn('back','맨 뒤로')}${btn('copy','복제')}${btn('del','삭제')}${btn('plain','색·크기 처음대로')}${btn('x','닫기')}`;
  box.appendChild(panel);
  panel.querySelectorAll('[data-c]').forEach(i=>i.onchange=()=>{b[i.dataset.c]=i.value;changed()});
  const range=panel.querySelector('[data-size]');if(range)range.onchange=()=>{b.size=Number(range.value);changed()};
  const acts={edit:()=>b.type==='download'?editButton(p,String(b.i)):editBlock(b.type,p.free.indexOf(b)),front:()=>{b.z=Math.min(40,Math.max(0,...p.free.map(x=>x.z||0))+1);changed()},back:()=>{b.z=-1;changed()},
    copy:()=>{const c={...b,id:newId(),pos:{...b.pos,x:Math.min(90,b.pos.x+3),y:b.pos.y+30}};p.free.push(c);selected=c.id;changed()},
    del:()=>{p.free.splice(p.free.indexOf(b),1);selected='';changed()},plain:()=>{delete b.color;delete b.bg;delete b.z;if(b.size)b.size=16;changed()},x:()=>{selected='';render()}};
  panel.querySelectorAll('[data-a]').forEach(x=>x.onclick=()=>acts[x.dataset.a]());
}
document.addEventListener('keydown',e=>{const p=blankProgram();if(box.hidden||!p||!selected||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||document.querySelector('dialog[open]'))return;
  const b=(p.free||[]).find(x=>x.id===selected);if(!b)return;const step=e.shiftKey?10:1,move={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
  if(move){e.preventDefault();b.pos={...b.pos,x:Math.min(90,Math.max(0,Math.round((b.pos.x+move[0]/11.6)*10)/10)),y:Math.max(0,b.pos.y+move[1])};changed()}
  else if(e.key==='Delete'){e.preventDefault();p.free.splice(p.free.indexOf(b),1);selected='';changed()}});

// 저장하기 전 미리보기: 실제 홈페이지 파일에 지금 내용을 넣어 보여줍니다
function preview(id){
  window.__bvPreview=JSON.stringify({...data,intro:$('intro').value});
  const first=id?programHref(id,data.programs[id]):'index.html',addFlag=u=>u+(u.includes('?')?'&':'?')+'preview=1';
  const dlg=document.createElement('dialog');dlg.id='vPrev';dlg.style.cssText='width:100%;max-width:100%;height:100%;max-height:100%;margin:0;padding:0;border:0;background:#05070b;color:#edf3fb';
  dlg.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:10px;height:64px"><b style="font-size:13px">미리보기 (아직 저장 전)</b><button type="button" class="btn small" data-w="100%">PC</button><button type="button" class="btn small" data-w="390px">스마트폰</button><button type="button" class="btn small" data-home>첫 화면</button><button type="button" class="btn small primary" data-close>편집으로 돌아가기</button></div><iframe title="미리보기" style="display:block;margin:auto;width:100%;height:calc(100% - 64px);border:0"></iframe>`;
  document.body.appendChild(dlg);const frame=dlg.querySelector('iframe');
  frame.onload=()=>{const doc=frame.contentDocument;if(!doc||!doc.body)return;
    // 방금 올려 아직 배포 전인 사진도 보이게
    const fix=()=>{doc.querySelectorAll('audio[data-path]').forEach(a=>{const u=previews[a.dataset.path];if(u&&a.getAttribute('src')!==u)a.src=u});doc.querySelectorAll('img').forEach(im=>{const u=previews[im.getAttribute('src')];if(u)im.src=u});doc.querySelectorAll('.page-bg').forEach(el=>{for(const [k,u] of Object.entries(previews))if(el.style.backgroundImage.includes(k))el.style.backgroundImage=el.style.backgroundImage.replace(/url\([^)]*\)/,`url("${u}")`)})};
    new MutationObserver(fix).observe(doc.body,{childList:true,subtree:true});fix();
    doc.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const href=a.getAttribute('href');if(/^(index|program|bv-[a-z]+)\.html/.test(href)){e.preventDefault();frame.src=addFlag(href)}else if(href.startsWith('admin.html'))e.preventDefault();else if(!href.startsWith('#')){a.target='_blank';a.rel='noopener'}},true)};
  frame.src=addFlag(first);
  dlg.querySelectorAll('[data-w]').forEach(x=>x.onclick=()=>frame.style.width=x.dataset.w);
  dlg.querySelector('[data-home]').onclick=()=>frame.src=addFlag('index.html');
  dlg.querySelector('[data-close]').onclick=()=>dlg.close();
  dlg.onclose=()=>{delete window.__bvPreview;dlg.remove()};dlg.showModal();
}
function showPanel(){
  box.querySelector('.v-panel')?.remove();box.querySelectorAll('.v-grip').forEach(x=>x.remove());
  box.querySelectorAll('[data-item]').forEach(x=>x.style.outline='');
  const found=pageItems(box,data).find(x=>x.key===selected);if(!found)return;
  const {key,el,name}=found,st=page().items[key]||{};el.style.outline='2px solid #7de3f4';sizeGrip(key,el);
  const panel=document.createElement('div');panel.className='v-panel';
  panel.style.cssText='position:fixed;right:14px;top:86px;z-index:60;width:230px;max-width:calc(100% - 28px);padding:14px;border:1px solid #7de3f4;border-radius:16px;background:#101622;color:#edf3fb;font-size:13px;display:grid;gap:7px;max-height:calc(100% - 180px);overflow:auto';
  const actions=textEditor(key,el);
  panel.innerHTML=`<b>${esc(name)}</b><label style="display:flex;justify-content:space-between;align-items:center">글자 색<input type="color" data-c="color" value="${okColor(st.color)||'#edf3fb'}"></label><label style="display:flex;justify-content:space-between;align-items:center">배경 색<input type="color" data-c="bg" value="${okColor(st.bg)||'#101622'}"></label><label>크기 <span data-sv>${st.size||100}%</span><input type="range" min="30" max="300" step="5" value="${st.size||100}" data-size style="width:100%"></label>${actions.map((a,i)=>`<button type="button" class="pill pill-btn" data-act="${i}">${a[0]}</button>`).join('')}<button type="button" class="pill pill-btn" data-z="1">맨 앞으로</button><button type="button" class="pill pill-btn" data-z="-1">맨 뒤로</button>${key.startsWith('block:')&&page().blocks[Number(el.dataset.block)].type==='image'?'<button type="button" class="pill pill-btn" data-tobg>페이지 바탕으로 깔기</button>':''}${key.startsWith('block:')?'<button type="button" class="pill pill-btn" data-copy>복제</button><button type="button" class="pill pill-btn" data-remove>삭제</button>':''}<button type="button" class="pill pill-btn" data-reset>처음 모양으로</button><button type="button" class="pill pill-btn" data-x>닫기</button>`;
  box.appendChild(panel);
  panel.querySelectorAll('[data-c]').forEach(i=>i.onchange=()=>{itemOf(key)[i.dataset.c]=i.value;changed()});
  const range=panel.querySelector('[data-size]');range.oninput=()=>{panel.querySelector('[data-sv]').textContent=range.value+'%';itemStyle(el,{...st,size:Number(range.value)})};range.onchange=()=>{itemOf(key).size=Number(range.value);changed()};
  panel.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>actions[Number(b.dataset.act)][1]());
  panel.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>layer(key,Number(b.dataset.z)));
  const tb=panel.querySelector('[data-tobg]');if(tb)tb.onclick=()=>toBackground(key);
  const cp=panel.querySelector('[data-copy]');if(cp)cp.onclick=()=>copyBlock(key);const rm=panel.querySelector('[data-remove]');if(rm)rm.onclick=()=>removeBlock(key);
  panel.querySelector('[data-reset]').onclick=()=>{delete page().items[key];if(key.startsWith('block:'))delete page().blocks[Number(el.dataset.block)].pos;changed()};
  panel.querySelector('[data-x]').onclick=()=>{selected='';showPanel()};
}
function modal(html,onOk){const dlg=document.createElement('dialog');dlg.className='pw-dialog';dlg.innerHTML=`<form class="pw-form">${html}<div class="status danger" role="alert"></div><div class="admin-actions"><button class="btn primary" type="submit">확인</button><button class="btn" type="button" data-cancel>취소</button></div></form>`;document.body.appendChild(dlg);dlg.onclose=()=>dlg.remove();const f=dlg.querySelector('form'),msg=dlg.querySelector('.status');dlg.querySelector('[data-cancel]').onclick=()=>dlg.close();f.onsubmit=async e=>{e.preventDefault();const ok=f.querySelector('[type=submit]');ok.disabled=true;ok.textContent='처리 중…';msg.textContent='';try{await onOk(f.elements);dlg.close();changed()}catch(err){msg.textContent=err.message;ok.disabled=false;ok.textContent='확인'}};dlg.showModal();return dlg}
// 큰 사진은 자동으로 줄여서 올립니다 (투명 배경 유지)
async function shrink(f){
  if(!/^image\/(png|jpeg|webp|gif)$/.test(f.type))throw Error('PNG, JPG, WEBP, GIF 그림만 올릴 수 있습니다.');
  if(f.size<=2*1024*1024)return f;
  if(f.type==='image/gif')throw Error('움직이는 GIF는 2MB 이하만 올릴 수 있습니다.');
  const bmp=await createImageBitmap(f);
  for(const side of [1920,1600,1280,960]){const k=Math.min(1,side/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
    const out=await new Promise(ok=>c.toBlob(ok,'image/webp',0.88));if(out&&out.size<=2*1024*1024)return out}
  throw Error('사진을 충분히 줄이지 못했습니다. 더 작은 사진을 골라 주세요.');
}
async function putImage(file,prefix){const f=await shrink(file);const ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'}[f.type];const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});const path=`assets/programs/${prefix}-${Date.now()}.${ext}`;await api(`/repos/${owner}/${repo}/contents/${path}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:`Upload image ${path}`,content:url.split(',')[1]})});previews[path]=url;return path}
function editBlock(type,index){
  const old=index===undefined?null:page().blocks[index],b=old?{...old}:{type,where:'bottom'};
  const fields=type==='steps'?`<div class="field"><label>제목</label><input name="title" value="${esc(b.title||'')}"></div><div class="field"><label>순서 (한 줄에 한 단계 · "제목 | 설명")</label><textarea name="text" style="min-height:260px">${esc(b.text||'')}</textarea></div><div class="field"><label>아래 참고 글</label><textarea name="note" style="min-height:90px">${esc(b.note||'')}</textarea></div>`:type==='text'?`<div class="field"><label>글</label><textarea name="text" style="min-height:160px">${esc(b.text||'')}</textarea></div><label class="check"><input type="checkbox" name="center" ${b.align==='center'?'checked':''}> 가운데 정렬</label>`:type==='image'?`<div class="field"><label>사진 ${b.src?'(바꿀 때만 선택)':''}</label><input type="file" name="file" accept="image/png,image/jpeg,image/webp,image/gif"></div><div class="field"><label>넣는 방식</label><select name="mode"><option value="free" ${!old||b.mode==='free'?'selected':''}>원하는 곳에 놓기 (끌어서 이동·크기 조절)</option><option value="normal" ${old&&(b.mode||'normal')==='normal'?'selected':''}>글처럼 한 칸 차지</option><option value="background" ${b.mode==='background'?'selected':''}>화면 배경으로 깔기</option><option value="pip" ${b.mode==='pip'?'selected':''}>한쪽에 띄우기 (PIP)</option></select></div><div class="field"><label>PIP 위치</label><select name="corner">${[['rb','오른쪽 아래'],['lb','왼쪽 아래'],['rt','오른쪽 위'],['lt','왼쪽 위']].map(([v,t])=>`<option value="${v}" ${b.corner===v?'selected':''}>${t}</option>`).join('')}</select></div><div class="field"><label>PIP 크기 (10~60%)</label><input type="range" name="width" min="10" max="60" value="${Number(b.width)||25}"></div><div class="field"><label>배경 진하기 (연하게 ↔ 진하게)</label><input type="range" name="opacity" min="5" max="100" value="${Number(b.opacity)||35}"></div>`:`<div class="field"><label>유튜브 영상 주소</label><input name="url" value="${esc(b.url||'')}" placeholder="https://youtu.be/..."></div><label class="check"><input type="checkbox" name="autoplay" ${b.autoplay?'checked':''}> 들어오면 자동 재생 (소리 끔, 반복)</label>`;
  const dlg=modal(`<h2>${old?'고치기':'새 칸 넣기'}</h2>${fields}`,async el=>{
    if(type==='steps'){b.text=el.text.value.trim();if(!b.text)throw Error('순서를 한 줄 이상 입력하세요.');b.title=el.title.value.trim();b.note=el.note.value.trim()}
    else if(type==='text'){b.text=el.text.value.trim();if(!b.text)throw Error('글을 입력하세요.');b.align=el.center.checked?'center':'left'}
    else if(type==='image'){const f=el.file.files[0];if(f)b.src=await putImage(f,'page');if(!b.src)throw Error('사진을 선택하세요.');
      const mode=view?'normal':el.mode.value;if(mode!==(b.mode||'normal')){delete b.pos;if(old&&page().items)delete page().items['block:'+(b.id||'b'+index)]}
      b.mode=mode;b.corner=el.corner.value;
      if(mode==='free'&&!b.pos)b.pos={...spot(),w:30};b.width=Number(el.width.value);b.opacity=Number(el.opacity.value)}
    else{b.url=el.url.value.trim();if(!ytId(b.url))throw Error('영상 하나의 주소를 넣어 주세요. (채널 주소는 안 됩니다)');b.autoplay=el.autoplay.checked}
    if(old)page().blocks[index]=b;else{b.where='bottom';b.id='b'+Date.now().toString(36);if(type!=='image'&&!view){b.mode='free';b.pos={...spot(),w:type==='text'?35:40}}page().blocks.push(b)}});
  if(view)dlg.querySelectorAll('[name=mode],[name=corner],[name=width],[name=opacity]').forEach(x=>x.closest('.field').hidden=true);
}
function editStyle(){
  const st=page().style;
  const color=(n,label,def)=>`<div class="field"><label>${label}</label><input type="color" name="${n}" value="${okColor(st[n])||def}" data-def="${def}"></div>`;
  const dlg=modal(`<h2>홈페이지 전체 꾸미기</h2><p class="admin-note">색 네모를 누르면 색상표가 열립니다. 글 하나만 바꾸려면 이 창을 닫고 그 글을 누르세요.</p>${color('accent','포인트 색 (파란 글씨 부분)','#7de3f4')}${color('text','기본 글자 색','#edf3fb')}<div class="field"><label>맨 위 큰 글씨 크기 (숫자, 안 바꾸려면 비워 두기)</label><input type="number" name="titleSize" min="24" max="120" value="${esc(st.titleSize||'')}"></div><div class="field"><label>작은 설명 글씨 크기 (숫자, 안 바꾸려면 비워 두기)</label><input type="number" name="textSize" min="11" max="28" value="${esc(st.textSize||'')}"></div><button type="button" class="btn" data-reset>처음 모양으로 되돌리기</button>`,async el=>{
    for(const n of ['accent','text']){const v=el[n].value;if(v!==el[n].dataset.def)st[n]=v;else delete st[n]}
    for(const n of ['titleSize','textSize']){if(el[n].value)st[n]=Number(el[n].value);else delete st[n]}});
  dlg.querySelector('[data-reset]').onclick=()=>{data.page.style={};dlg.close();changed()};
}
function editBackground(){
  const st=page().style,mode=bgMode(st);
  const opts=[['','기본 (어두운 모드)'],['light','밝은 모드'],['color','한 가지 색'],['gradient','두 색이 번지는 바탕'],['image','사진 바탕']];
  const color=(n,label,def)=>`<div class="field"><label>${label}</label><input type="color" name="${n}" value="${okColor(st[n])||def}"></div>`;
  const dlg=modal(`<h2>페이지 전체 바탕</h2><div class="field"><label>모드</label><select name="mode">${opts.map(([v,t])=>`<option value="${v}" ${mode===v?'selected':''}>${t}</option>`).join('')}</select></div><div data-for="color gradient">${color('background','바탕 색','#1b3150')}</div><div data-for="gradient">${color('background2','아래쪽 색','#080b12')}</div><div data-for="image"><div class="field"><label>PC용 사진 (가로 16:9가 좋음) ${st.bgImage?'· 바꿀 때만 선택':''}</label><input type="file" name="file" accept="image/png,image/jpeg,image/webp,image/gif"></div><div class="field"><label>PC에서 보이는 방식</label><select name="fit"><option value="cover">화면 꽉 채우기 (일부 잘릴 수 있음)</option><option value="contain" ${st.bgFit==='contain'?'selected':''}>사진 전체 보이기 (남는 곳은 어둡게)</option></select></div><div class="field"><label>스마트폰용 사진 (세로 9:16, 없으면 PC용 사용) ${st.bgImageMobile?'· 바꿀 때만 선택':''}</label><input type="file" name="phone" accept="image/png,image/jpeg,image/webp,image/gif"></div>${st.bgImageMobile?'<label class="check"><input type="checkbox" name="nophone"> 스마트폰용 사진 빼기</label>':''}<div class="field"><label>사진 진하기 (어둡게 ↔ 또렷하게)</label><input type="range" name="opacity" min="10" max="100" value="${Number(st.bgOpacity)||50}"></div></div>`,async el=>{
    const m=el.mode.value;
    if(m==='image'){const f=el.file.files[0];if(f)st.bgImage=await putImage(f,'background');if(!st.bgImage)throw Error('사진을 선택하세요.');st.bgOpacity=Number(el.opacity.value);const ph=el.phone.files[0];if(ph)st.bgImageMobile=await putImage(ph,'background-phone');else if(el.nophone?.checked)delete st.bgImageMobile;if(el.fit.value==='contain')st.bgFit='contain';else delete st.bgFit}
    if(m==='color'||m==='gradient')st.background=el.background.value;else delete st.background;
    if(m==='gradient')st.background2=el.background2.value;
    if(m)st.bgMode=m;else delete st.bgMode});
  const sel=dlg.querySelector('[name=mode]'),show=()=>dlg.querySelectorAll('[data-for]').forEach(x=>x.hidden=!x.dataset.for.split(' ').includes(sel.value));sel.onchange=show;show();
}
// 올려 둔 사진 칸을 페이지 바탕으로 바꾸기
function toBackground(key){const i=blockIndex(key),b=page().blocks[i];if(!b)return;const st=page().style;st.bgMode='image';st.bgImage=b.src;st.bgOpacity=st.bgOpacity||60;delete st.background;removeBlock(key);status('사진을 페이지 바탕으로 깔았습니다. 진하기는 아래 「바탕」에서 바꿉니다.')}
// 카드 전체: 크기 한꺼번에, 정렬, 흩어진 카드 가지런히
function tidyCards(){for(const k of Object.keys(page().items||{}))if(k.startsWith('card:')){delete page().items[k].x;delete page().items[k].y;delete page().items[k].size}}
function editCards(){
  const st=page().style;
  const dlg=modal(`<h2>카드 전체</h2><p class="admin-note">카드는 끌면 놓은 자리에 남습니다. 순서만 바꾸려면 ◀ ▶ 를 쓰세요.</p><div class="field"><label>모든 카드 크기 <span data-v>${st.cardSize||100}%</span></label><input type="range" name="size" min="60" max="140" step="5" value="${st.cardSize||100}"></div><div class="field"><label>정렬</label><select name="align">${[['left','왼쪽'],['center','가운데'],['right','오른쪽']].map(([v,t])=>`<option value="${v}" ${(st.cardAlign||'left')===v?'selected':''}>${t}</option>`).join('')}</select></div><label class="check"><input type="checkbox" name="tidy"> 하나씩 옮기거나 키운 카드도 똑같이 맞추기</label><button type="button" class="btn" data-tidy>지금 가지런히 정렬</button>`,async el=>{
    const n=Number(el.size.value);if(n!==100)st.cardSize=n;else delete st.cardSize;
    if(el.align.value!=='left')st.cardAlign=el.align.value;else delete st.cardAlign;
    if(el.tidy.checked)tidyCards()});
  const range=dlg.querySelector('[name=size]');range.oninput=()=>dlg.querySelector('[data-v]').textContent=range.value+'%';
  dlg.querySelector('[data-tidy]').onclick=()=>{tidyCards();dlg.close();changed()};
}
function move(id,to){const ids=sortedPrograms(data,true).map(x=>x[0]);ids.splice(ids.indexOf(id),1);ids.splice(to,0,id);ids.forEach((k,i)=>data.programs[k].order=i+1);changed()}
function changed(){setDirty();$('intro').value=data.intro||'';message='저장을 눌러야 반영됩니다.';bad=false;renderList()}
function editText(el,p,key,onSave){
  if(el.querySelector('input'))return;
  const input=document.createElement('input');input.value=p[key]||'';input.style.width='100%';el.textContent='';el.appendChild(input);input.focus();
  let done=false;
  const finish=save=>{if(done)return;done=true;const v=input.value.trim();if(save&&v&&v!==p[key]){if(onSave)onSave(v);else{p[key]=v;changed()}}else render()};
  input.onblur=()=>finish(true);
  input.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Enter')finish(true);if(e.key==='Escape')finish(false)};
}
function pickImage(id){
  const file=box.querySelector('#vFile');
  file.onchange=async()=>{const f=file.files[0];if(!f)return;status('아이콘 올리는 중…');
    try{data.programs[id].image=await putImage(f,id);changed();status('아이콘을 바꿨습니다. 저장을 눌러 주세요.')}catch(e){status('아이콘 올리기 실패: '+e.message,true)}};
  file.click();
}
// 파일(APK 등)을 홈페이지 저장소에 올리고 받는 주소를 돌려줍니다
async function putFile(f,bytes){if(f.size>50*1024*1024)throw Error(`이 파일은 ${Math.ceil(f.size/1048576)}MB입니다. 50MB 이하만 올릴 수 있습니다.`);if(!f.size)throw Error('빈 파일입니다.');
  const dot=f.name.lastIndexOf('.'),clean=t=>t.replace(/[^A-Za-z0-9_-]+/g,'_').replace(/^_+|_+$/g,''),ext=dot>0?clean(f.name.slice(dot+1)).toLowerCase():'',name=(clean(dot>0?f.name.slice(0,dot):f.name)||'download')+(ext?'.'+ext:'');
  const content=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(bytes?new Blob([bytes]):f)});const path=`assets/files/${Date.now()}/${name}${bytes?'.locked':''}`;
  await api(`/repos/${owner}/${repo}/contents/${path}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:`Upload file ${path}`,content})});return bytes?{path,name}:new URL(path,location.href).href}
// 파일을 암호화해서 올리고 버튼의 lock 정보를 돌려줍니다
async function putLockedFile(f,pw){const enc=await encryptFile(await f.arrayBuffer(),pw),up=await putFile(f,enc.data);return {file:up.path,name:up.name,s:enc.s,i:enc.i}}
function editButton(p,index){
  const isNew=index==='new';
  const v=isNew?{type:'link',label:'다운로드',url:'',note:''}:p.versions[Number(index)];
  if(v.type==='file')return alert('직접 업로드한 파일 항목은 아래 프로그램 관리의 "수정"에서 바꿔 주세요.');
  const dlg=document.createElement('dialog');dlg.className='pw-dialog';
  dlg.innerHTML=`<form class="pw-form"><h2>${isNew?'버튼 추가':'버튼 고치기'}</h2><div class="field"><label>버튼 이름</label><input name="label" value="${esc(v.label)}" required></div><div class="field"><label>버튼 종류</label><select name="action"><option value="download">파일 다운로드</option><option value="open" ${v.action==='open'?'selected':''}>페이지 연결 (사이트 열기)</option></select></div><div class="field"><label>📁 파일 직접 올리기 (APK 등 · 50MB 이하 · 고르면 링크 주소는 비워 두세요)</label><input type="file" name="upload"></div><div class="field"><label>링크 주소 (파일을 직접 올리면 비워 두세요)</label><input name="url" value="${esc(v.url||'')}" placeholder="${v.lock?'비밀번호로 잠겨 있음 · 비워 두세요':'https://...'}"></div><label class="switch"><input type="checkbox" name="locked" role="switch" ${v.lock?'checked':''}><i></i><span>비밀번호 잠금</span></label><div class="field" data-pwbox><label>${v.lock?'새 비밀번호 (바꾸거나 파일을 새로 올릴 때만 입력)':'비밀번호'} · 파일은 4자, 링크 주소는 8자 이상</label><input name="pw" type="password" autocomplete="new-password"><label class="switch plain"><input type="checkbox" data-show role="switch"><i></i><span>비밀번호 보기</span></label></div><div class="status danger" role="alert"></div><div class="admin-actions"><button class="btn primary" type="submit">확인</button><button class="btn" type="button" data-cancel>취소</button>${isNew?'':'<button class="btn warn" type="button" data-del>버튼 삭제</button>'}</div></form>`;
  document.body.appendChild(dlg);dlg.onclose=()=>dlg.remove();
  const f=dlg.querySelector('form'),msg=dlg.querySelector('.status');
  const sw=f.elements.locked,pwbox=dlg.querySelector('[data-pwbox]'),sync=()=>{pwbox.hidden=!sw.checked;if(!sw.checked)f.elements.pw.value=''};sw.onchange=sync;sync();
  dlg.querySelector('[data-show]').onchange=e=>{f.elements.pw.type=e.target.checked?'text':'password'};
  dlg.querySelector('[data-cancel]').onclick=()=>dlg.close();
  const del=dlg.querySelector('[data-del]');if(del)del.onclick=()=>{if(!confirm('이 버튼을 삭제할까요?'))return;p.versions.splice(Number(index),1);if(p.free){const n=Number(index);p.free=p.free.filter(b=>b.type!=='download'||b.i!==n);p.free.forEach(b=>{if(b.type==='download'&&b.i>n)b.i--})}dlg.close();changed()};
  f.onsubmit=async e=>{e.preventDefault();
    const file=f.elements.upload.files[0],pw=f.elements.pw.value,unlock=!!v.lock&&!sw.checked;let url=f.elements.url.value.trim();
    msg.textContent='';
    let locked=null;
    if(sw.checked&&!v.lock&&!pw)return msg.textContent='비밀번호를 입력하거나 「비밀번호 잠금」 스위치를 끄세요.';
    if(unlock&&!file&&!url)return msg.textContent='잠금을 풀려면 파일을 다시 올리거나 링크 주소를 넣으세요.';
    if(file&&v.lock&&!pw&&!unlock)return msg.textContent='잠긴 버튼입니다. 비밀번호를 함께 입력하거나 「비밀번호 잠금」 스위치를 끄세요.';
    if(file){if(pw&&pw.length<4)return msg.textContent='비밀번호는 4자 이상으로 입력하세요.';
      const ok=f.querySelector('[type=submit]');ok.disabled=true;ok.textContent='올리는 중…';msg.textContent='파일을 올리는 중입니다. 큰 파일은 1~2분 걸릴 수 있습니다.';
      try{if(pw)locked=await putLockedFile(file,pw);else url=await putFile(file)}catch(err){ok.disabled=false;ok.textContent='확인';return msg.textContent=err.message}
      f.elements.action.value='download'}
    if(url&&!isUrl(url))return msg.textContent='주소는 http:// 또는 https:// 로 시작해야 합니다.';
    if(!file&&pw&&pw.length<8)return msg.textContent='비밀번호는 8자 이상으로 입력하세요.';
    if(!file&&pw&&!url)return msg.textContent='비밀번호를 걸려면 주소도 입력하세요.';
    if(!file&&v.lock&&url&&!pw&&!unlock)return msg.textContent='잠긴 버튼입니다. 비밀번호를 함께 입력하거나 「비밀번호 잠금」 스위치를 끄세요.';
    const next={...v,label:f.elements.label.value.trim()||'다운로드'};
    if(f.elements.action.value==='open')next.action='open';else delete next.action;
    if(locked){next.lock=locked;next.url=''}else if(file){delete next.lock;next.url=url}else if(pw){next.lock=await lockUrl(url,pw);next.url=''}else if(unlock){delete next.lock;next.url=url}else if(!v.lock)next.url=url;
    if(file&&/준비 중|비밀번호/.test(next.note||''))next.note='';if(locked)next.note=next.note||'다운로드 비밀번호가 필요합니다.';
    if(isNew)p.versions.push(next);else p.versions[Number(index)]=next;
    dlg.close();changed();if(file)status('파일을 올렸습니다. 아래 「저장」을 눌러야 버튼에 연결됩니다. 받기는 몇 분 뒤부터 됩니다.')};
  dlg.showModal();
}
function addProgram(){
  const name=(prompt('새 프로그램 이름')||'').trim();if(!name)return;
  let base=slugify(name);if(!ID_RE.test(base))base='app';
  let id=base,n=2;while(data.programs[id]||(id==='app'))id=`${base}-${n++}`;
  const order=Math.max(0,...Object.values(data.programs).map(p=>p.order||0))+1;
  data.programs[id]={name,eyebrow:'SOFTWARE',symbol:name.slice(0,2).toUpperCase(),image:'',order,visible:true,detail:true,version:'',platforms:'',description:'한 줄 소개를 쓰세요',longDescription:'이 프로그램이 무엇을 해 주는지 두세 줄로 쓰세요.',repository:'',youtube:'',features:['첫 번째 기능을 쓰세요','두 번째 기능을 쓰세요','세 번째 기능을 쓰세요'],versions:[{type:'link',label:'다운로드',url:'',note:'버튼 아래에 보일 설명',version:''}],
    blocks:[{type:'steps',id:'b'+Date.now().toString(36),title:'설치 방법',text:'파일 받기|다운로드 버튼을 눌러 파일을 받습니다.\n실행하기|받은 파일을 눌러 설치합니다.\n사용하기|처음에 할 일을 쓰세요.',note:'※ 알아둘 점이 있으면 여기에 쓰세요.'},
      {type:'text',id:'u'+Date.now().toString(36),col:50,align:'left',text:'■ 사용 방법\n- 여기에 쓰는 방법을 쓰세요'},
      {type:'text',id:'k'+Date.now().toString(36),col:50,align:'left',text:'■ 알아두세요\n- 여기에 주의할 점을 쓰세요'}]};
  // 만들자마자 기본 틀이 채워진 상세 페이지를 엽니다
  view=id;selected='';box.scrollTop=0;changed();box.scrollTop=0;
  status('기본 틀을 만들었습니다. 글을 눌러 바꾸고, 「파일·주소·비밀번호」에서 파일을 넣은 뒤 「저장」하세요.');
}
const oldList=window.renderList;
window.renderList=function(...a){const r=oldList.apply(this,a);
  if(!box.isConnected){document.body.appendChild(box);document.getElementById('editor').prepend(opener);opener.onclick=open;document.getElementById('logoutBtn').addEventListener('click',()=>{if(!data){shown=false;close();box.innerHTML=''}})}
  if(!shown){view='';shown=true;last='';past=[];future=[];track();open()}else{track();render()}return r};
})();
