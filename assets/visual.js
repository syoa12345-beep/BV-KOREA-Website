/* 관리자 화면: 홈페이지 모양에서 눌러서 바로 고치기 (admin.html 의 data / setDirty / commit 을 사용) */
(()=>{
const previews={};
const box=document.createElement('div');box.id='visualPanel';box.hidden=true;
const style=document.createElement('style');
style.textContent='#visualPanel{position:fixed;inset:0;z-index:50;overflow:auto;background:var(--bg,#080b12);padding-bottom:90px}#visualPanel[hidden]{display:none}#visualPanel [data-edit]{cursor:pointer;outline:1px dashed #4b6284;outline-offset:4px}#visualPanel .v-add{align-items:center;justify-content:center;cursor:pointer;font:inherit;color:#edf3fb;border-style:dashed}#visualPanel .v-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}#visualPanel .v-bar{position:fixed;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;padding:12px;background:#101622f2;border-top:1px solid #253247}';
document.head.appendChild(style);
const opener=document.createElement('button');opener.type='button';opener.className='btn primary';opener.id='vOpen';opener.textContent='홈페이지 모양으로 고치기';
let shown=false,message='',bad=false;
// 되돌리기 / 다시 실행: 바뀔 때마다 이전 상태를 기억
let last='',past=[],future=[];
function track(){const now=JSON.stringify(data);if(last&&now!==last){past.push(last);if(past.length>100)past.shift();future=[]}last=now}
function travel(from,to){if(!from.length)return;to.push(last);last=from.pop();data=JSON.parse(last);$('intro').value=data.intro||'';setDirty();message='저장을 눌러야 반영됩니다.';bad=false;window.renderList()}
const undo=()=>travel(past,future),redo=()=>travel(future,past);
document.addEventListener('keydown',e=>{if(box.hidden||!(e.ctrlKey||e.metaKey)||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||box.ownerDocument.querySelector('dialog[open]'))return;const k=e.key.toLowerCase();if(k==='z'&&!e.shiftKey){e.preventDefault();undo()}else if(k==='y'||(k==='z'&&e.shiftKey)){e.preventDefault();redo()}});
const status=(t,isBad)=>{message=t;bad=!!isBad;const s=box.querySelector('#vStatus');if(s){s.textContent=t;s.className='status'+(bad?' danger':'')}};
const close=()=>{box.hidden=true;document.body.style.overflow=''};
const open=()=>{render();box.hidden=false;document.body.style.overflow='hidden'};
function render(){
  if(!data)return;
  const top=box.scrollTop;
  box.innerHTML=`<header class="wrap topbar"><span class="brand">BV <span>KOREA</span></span><nav class="nav"><span>PROGRAMS</span><span>관리자 (고치는 중)</span></nav></header><main class="wrap"><section class="hero"><div class="kicker">INDEPENDENT SOFTWARE STUDIO</div><h1>Tools made for<br><span style="color:var(--cyan)">your workflow.</span></h1><p data-intro-edit data-edit="intro">${esc(data.intro||'소개 문구를 입력하세요')}</p></section><section><div class="section-head"><div><div class="kicker">OUR SOFTWARE</div><h2>프로그램</h2></div><p>제품을 선택해 상세 정보와 다운로드를 확인하세요.</p></div><div class="cards">${sortedPrograms(data,true).map(([id,p])=>{const img=previews[p.image]||safeImg(p.image);return `<div class="program-card" draggable="true" data-id="${esc(id)}"><div style="display:flex;justify-content:flex-end;gap:6px"><span style="margin-right:auto;cursor:grab;font-size:12px;color:#7de3f4">⠿ 끌어서 옮기기</span><button type="button" class="pill pill-btn" data-move="-1" aria-label="앞으로 옮기기">◀</button><button type="button" class="pill pill-btn" data-move="1" aria-label="뒤로 옮기기">▶</button></div><div class="symbol${img?' has-img':''}" data-edit="image" title="아이콘 바꾸기">${img?`<img src="${esc(img)}" alt="">`:esc(p.symbol||'BV')}</div><div class="eyebrow">${esc(p.eyebrow||'SOFTWARE')}${p.visible===false?' · 비공개':''}</div><h3 data-edit="name">${esc(p.name)}</h3><p data-edit="description">${esc(p.description||'소개 문구를 입력하세요')}</p><div class="v-btns">${p.versions.map((v,i)=>`<button type="button" class="pill pill-btn" data-btn="${i}">${v.lock?'🔒 ':''}${esc(v.label)}</button>`).join('')}<button type="button" class="pill pill-btn" data-btn="new">＋ 버튼</button></div></div>`}).join('')}<button type="button" class="program-card v-add">＋ 새 프로그램</button></div></section></main><footer class="wrap footer"><span>© BV KOREA · SOFTWARE STUDIO</span><span>Independent tools. Thoughtful workflow.</span></footer><div class="v-bar"><button type="button" class="btn primary" id="vSave">저장</button><button type="button" class="btn" id="vUndo" ${past.length?'':'disabled'}>↶ 되돌리기</button><button type="button" class="btn" id="vRedo" ${future.length?'':'disabled'}>↷ 다시 실행</button><button type="button" class="btn" data-addblock="text">＋ 글</button><button type="button" class="btn" data-addblock="image">＋ 사진</button><button type="button" class="btn" data-addblock="youtube">＋ 유튜브</button><button type="button" class="btn" id="vStyle">꾸미기</button><button type="button" class="btn" id="vClose">자세한 관리 (삭제·상세 설명)</button><span id="vStatus" role="status" class="status${bad?' danger':''}">${esc(message)}</span></div><input type="file" id="vFile" accept="image/png,image/jpeg,image/webp,image/gif" hidden>`;
  decorate();
  box.querySelector('#vUndo').onclick=undo;box.querySelector('#vRedo').onclick=redo;
  box.scrollTop=top;
  box.querySelectorAll('[data-id]').forEach(card=>{const id=card.dataset.id,p=data.programs[id];
    card.querySelector('[data-edit=image]').onclick=()=>pickImage(id);
    card.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{const ids=sortedPrograms(data,true).map(x=>x[0]),to=ids.indexOf(id)+Number(b.dataset.move);if(to>=0&&to<ids.length)move(id,to)});
    card.ondragstart=e=>e.dataTransfer.setData('text/plain',id);
    card.style.cursor='grab';card.ondragover=e=>{if(e.dataTransfer.types.includes('application/x-sec'))return;e.preventDefault();card.style.borderColor='#7de3f4'};card.ondragleave=()=>card.style.borderColor='';
    card.ondrop=e=>{e.preventDefault();const from=e.dataTransfer.getData('text/plain');if(from!==id&&data.programs[from])move(from,sortedPrograms(data,true).map(x=>x[0]).indexOf(id))};
    for(const k of ['name','description'])card.querySelector(`[data-edit=${k}]`).onclick=e=>editText(e.currentTarget,p,k);
    card.querySelectorAll('[data-btn]').forEach(b=>b.onclick=()=>editButton(p,b.dataset.btn));
  });
  box.querySelector('[data-intro-edit]').onclick=e=>editText(e.currentTarget,data,'intro');
  box.querySelector('.v-add').onclick=addProgram;
  const end=box.querySelector('.v-add');end.ondragover=e=>{if(!e.dataTransfer.types.includes('application/x-sec'))e.preventDefault()};end.ondrop=e=>{e.preventDefault();const from=e.dataTransfer.getData('text/plain');if(data.programs[from])move(from,Object.keys(data.programs).length-1)};
  box.querySelector('#vClose').onclick=close;
  box.querySelector('#vSave').onclick=async()=>{try{status('저장 중…');await commit('Edit from visual editor');status('저장했습니다. 홈페이지 반영까지 몇 분 걸릴 수 있습니다.');renderList()}catch(e){status('저장 실패: '+e.message,true)}};
}
const page=()=>{const p=data.page||(data.page={});p.texts=p.texts||{};p.blocks=p.blocks||[];p.style=p.style||{};return p};
function decorate(){
  applyPage(box,data,previews);
  for(const [key,sel] of Object.entries(PAGE_TEXTS)){const el=box.querySelector(sel);if(!el)continue;el.dataset.edit=key;el.onclick=()=>{const holder={[key]:el.textContent};editText(el,holder,key,v=>{page().texts[key]=v;changed()})}}
  box.querySelectorAll('.page-block').forEach(el=>{const i=Number(el.dataset.block),b=data.page.blocks[i];const tools=document.createElement('div');tools.style.cssText='display:flex;gap:6px;justify-content:flex-end;margin-bottom:8px;font-size:12px';tools.innerHTML=`<span class="pill pill-btn" data-a="free" style="cursor:move;touch-action:none">✥ 자유 이동</span>${b.pos?'<button type="button" class="pill pill-btn" data-a="dock">제자리로</button>':''}<button type="button" class="pill pill-btn" data-a="edit">고치기</button><button type="button" class="pill pill-btn" data-a="del">삭제</button>`;el.prepend(tools);
    freeDrag(el,tools.querySelector('[data-a=free]'),i);const dock=tools.querySelector('[data-a=dock]');if(dock)dock.onclick=()=>{delete page().blocks[i].pos;changed()};
    tools.querySelector('[data-a=edit]').onclick=()=>editBlock(b.type,i);
    tools.querySelector('[data-a=del]').onclick=()=>{if(confirm('이 칸을 삭제할까요?')){page().blocks.splice(i,1);changed()}}});
  sectionTools();
  box.querySelectorAll('[data-addblock]').forEach(b=>b.onclick=()=>editBlock(b.dataset.addblock));
  box.querySelector('#vStyle').onclick=editStyle;
}
function freeDrag(el,handle,i){
  handle.onpointerdown=e=>{e.preventDefault();if(innerWidth<900)return status('자유 이동은 PC처럼 넓은 화면에서 할 수 있습니다.',true);
    const main=el.parentNode,m=main.getBoundingClientRect(),r=el.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
    const w=page().blocks[i].pos?.w||(page().blocks[i].type==='text'?35:40);let pos=null;
    const moveTo=ev=>{const now=main.getBoundingClientRect();pos={x:Math.round(Math.min(100-w,Math.max(0,(ev.clientX-Math.min(dx,now.width*w/100-20)-now.left)/now.width*100))*10)/10,y:Math.round(Math.max(0,ev.clientY-dy-now.top)),w};main.style.position='relative';floatAt(el,pos);
      if(ev.clientY<80)box.scrollBy(0,-14);else if(ev.clientY>innerHeight-130)box.scrollBy(0,14)};
    const up=()=>{removeEventListener('pointermove',moveTo);removeEventListener('pointerup',up);if(pos){page().blocks[i].pos=pos;changed()}};
    addEventListener('pointermove',moveTo);addEventListener('pointerup',up)};
}
// 큰 제목 / 프로그램 목록 / 추가한 칸의 순서
function layout(){const p=page();p.blocks.forEach((b,i)=>{if(!b.id)b.id='b'+i});return pageOrder(p)}
function placeSection(id,target,after){if(id===target)return;const o=layout().filter(x=>x!==id);const at=o.indexOf(target);if(at<0)return;o.splice(after?at+1:at,0,id);data.page.order=o;changed()}
function stepSection(id,dir){const o=layout(),i=o.indexOf(id),t=o[i+dir];if(t)placeSection(id,t,dir>0)}
function sectionTools(){
  box.querySelectorAll('[data-sec]').forEach(el=>{const id=el.dataset.sec,bar=document.createElement('div');bar.className='v-sec';bar.style.cssText='display:flex;gap:6px;justify-content:flex-start;align-items:center;margin:8px 0;font-size:12px';
    bar.innerHTML=`<span class="pill pill-btn" draggable="true" style="cursor:grab">⠿ 끌어서 옮기기 · ${id==='hero'?'큰 제목':id==='programs'?'프로그램 목록':'칸'}</span><button type="button" class="pill pill-btn" data-s="-1" aria-label="위로">▲</button><button type="button" class="pill pill-btn" data-s="1" aria-label="아래로">▼</button>`;
    el.prepend(bar);
    const handle=bar.querySelector('[draggable]');handle.ondragstart=e=>{e.dataTransfer.setData('application/x-sec',id);e.dataTransfer.setDragImage(handle,10,10)};
    bar.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>stepSection(id,Number(b.dataset.s)));
    const isSec=e=>e.dataTransfer.types.includes('application/x-sec');
    const mark=v=>{el.style.boxShadow=v};
    el.ondragover=e=>{if(!isSec(e))return;e.preventDefault();const r=el.getBoundingClientRect();mark(e.clientY>r.top+r.height/2?'0 4px 0 #7de3f4':'0 -4px 0 #7de3f4');
      if(e.clientY<90)box.scrollBy(0,-18);else if(e.clientY>innerHeight-150)box.scrollBy(0,18)};
    el.ondragleave=()=>mark('');
    el.ondrop=e=>{if(!isSec(e))return;e.preventDefault();mark('');const r=el.getBoundingClientRect();placeSection(e.dataTransfer.getData('application/x-sec'),id,e.clientY>r.top+r.height/2)};
  });
}
function modal(html,onOk){const dlg=document.createElement('dialog');dlg.className='pw-dialog';dlg.innerHTML=`<form class="pw-form">${html}<div class="status danger" role="alert"></div><div class="admin-actions"><button class="btn primary" type="submit">확인</button><button class="btn" type="button" data-cancel>취소</button></div></form>`;document.body.appendChild(dlg);dlg.onclose=()=>dlg.remove();const f=dlg.querySelector('form'),msg=dlg.querySelector('.status');dlg.querySelector('[data-cancel]').onclick=()=>dlg.close();f.onsubmit=async e=>{e.preventDefault();const ok=f.querySelector('[type=submit]');ok.disabled=true;try{await onOk(f.elements);dlg.close();changed()}catch(err){msg.textContent=err.message;ok.disabled=false}};dlg.showModal();return dlg}
async function putImage(f,prefix){const ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'}[f.type];if(!ext||f.size>2*1024*1024)throw Error('PNG, JPG, WEBP, GIF 그림을 2MB 이하로 올려 주세요.');const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});const path=`assets/programs/${prefix}-${Date.now()}.${ext}`;await api(`/repos/${owner}/${repo}/contents/${path}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:`Upload image ${path}`,content:url.split(',')[1]})});previews[path]=url;return path}
function editBlock(type,index){
  const old=index===undefined?null:page().blocks[index],b=old?{...old}:{type,where:'bottom'};
  const fields=type==='text'?`<div class="field"><label>글</label><textarea name="text" style="min-height:160px">${esc(b.text||'')}</textarea></div><label class="check"><input type="checkbox" name="center" ${b.align==='center'?'checked':''}> 가운데 정렬</label>`:type==='image'?`<div class="field"><label>사진 (2MB 이하)</label><input type="file" name="file" accept="image/png,image/jpeg,image/webp,image/gif"></div>`:`<div class="field"><label>유튜브 영상 주소</label><input name="url" value="${esc(b.url||'')}" placeholder="https://youtu.be/..."></div>`;
  modal(`<h2>${old?'고치기':'새 칸 넣기'}</h2>${fields}${old?'':'<div class="field"><label>넣을 위치</label><select name="where"><option value="bottom">프로그램 아래</option><option value="top">프로그램 위</option></select></div>'}`,async el=>{
    if(type==='text'){b.text=el.text.value.trim();if(!b.text)throw Error('글을 입력하세요.');b.align=el.center.checked?'center':'left'}
    else if(type==='image'){const f=el.file.files[0];if(f)b.src=await putImage(f,'page');if(!b.src)throw Error('사진을 선택하세요.')}
    else{b.url=el.url.value.trim();if(!ytId(b.url))throw Error('영상 하나의 주소를 넣어 주세요. (채널 주소는 안 됩니다)')}
    if(old)page().blocks[index]=b;else{layout();b.where=el.where.value;b.id='b'+Date.now().toString(36);page().blocks.push(b)}});
}
function editStyle(){
  const st=page().style;
  const color=(n,label,def)=>`<div class="field"><label>${label}</label><input type="color" name="${n}" value="${okColor(st[n])||def}" data-def="${def}"></div>`;
  const dlg=modal(`<h2>꾸미기</h2>${color('accent','강조 색','#7de3f4')}${color('background','배경 색','#080b12')}${color('text','글자 색','#edf3fb')}<div class="field"><label>큰 제목 크기 (24~120, 비우면 기본)</label><input type="number" name="titleSize" min="24" max="120" value="${esc(st.titleSize||'')}"></div><div class="field"><label>소개·글 크기 (11~28, 비우면 기본)</label><input type="number" name="textSize" min="11" max="28" value="${esc(st.textSize||'')}"></div><button type="button" class="btn" data-reset>처음 모양으로 되돌리기</button>`,async el=>{
    for(const n of ['accent','background','text']){const v=el[n].value;if(v!==el[n].dataset.def)st[n]=v;else delete st[n]}
    for(const n of ['titleSize','textSize']){if(el[n].value)st[n]=Number(el[n].value);else delete st[n]}});
  dlg.querySelector('[data-reset]').onclick=()=>{data.page.style={};dlg.close();changed()};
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
  file.onchange=async()=>{const f=file.files[0];if(!f)return;
    const ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'}[f.type];
    if(!ext||f.size>2*1024*1024)return status('PNG, JPG, WEBP, GIF 그림을 2MB 이하로 올려 주세요.',true);
    status('아이콘 올리는 중…');
    try{const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});
      const path=`assets/programs/${id}-${Date.now()}.${ext}`;
      await api(`/repos/${owner}/${repo}/contents/${path}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:`Upload image for ${id}`,content:url.split(',')[1]})});
      previews[path]=url;data.programs[id].image=path;changed();status('아이콘을 바꿨습니다. 저장을 눌러 주세요.');
    }catch(e){status('아이콘 올리기 실패: '+e.message,true)}};
  file.click();
}
function editButton(p,index){
  const isNew=index==='new';
  const v=isNew?{type:'link',label:'다운로드',url:'',note:''}:p.versions[Number(index)];
  if(v.type==='file')return alert('직접 업로드한 파일 항목은 아래 프로그램 관리의 "수정"에서 바꿔 주세요.');
  const dlg=document.createElement('dialog');dlg.className='pw-dialog';
  dlg.innerHTML=`<form class="pw-form"><h2>${isNew?'버튼 추가':'버튼 고치기'}</h2><div class="field"><label>버튼 이름</label><input name="label" value="${esc(v.label)}" required></div><div class="field"><label>버튼 종류</label><select name="action"><option value="download">파일 다운로드</option><option value="open" ${v.action==='open'?'selected':''}>페이지 연결 (사이트 열기)</option></select></div><div class="field"><label>주소</label><input name="url" value="${esc(v.url||'')}" placeholder="${v.lock?'잠긴 주소 (바꿀 때만 입력)':'https://...'}"></div><div class="field"><label>비밀번호 (걸 때만 입력, 8자 이상)</label><input name="pw" type="password" autocomplete="new-password"></div>${v.lock?'<label class="check"><input type="checkbox" name="unlock"> 잠금 지우기 (주소를 다시 입력해야 함)</label>':''}<div class="status danger" role="alert"></div><div class="admin-actions"><button class="btn primary" type="submit">확인</button><button class="btn" type="button" data-cancel>취소</button>${isNew?'':'<button class="btn warn" type="button" data-del>버튼 삭제</button>'}</div></form>`;
  document.body.appendChild(dlg);dlg.onclose=()=>dlg.remove();
  const f=dlg.querySelector('form'),msg=dlg.querySelector('.status');
  dlg.querySelector('[data-cancel]').onclick=()=>dlg.close();
  const del=dlg.querySelector('[data-del]');if(del)del.onclick=()=>{if(!confirm('이 버튼을 삭제할까요?'))return;p.versions.splice(Number(index),1);dlg.close();changed()};
  f.onsubmit=async e=>{e.preventDefault();
    const url=f.elements.url.value.trim(),pw=f.elements.pw.value,unlock=f.elements.unlock&&f.elements.unlock.checked;
    if(url&&!isUrl(url))return msg.textContent='주소는 http:// 또는 https:// 로 시작해야 합니다.';
    if(pw&&pw.length<8)return msg.textContent='비밀번호는 8자 이상으로 입력하세요.';
    if(pw&&!url)return msg.textContent='비밀번호를 걸려면 주소도 입력하세요.';
    if(v.lock&&url&&!pw&&!unlock)return msg.textContent='잠긴 버튼입니다. 비밀번호를 함께 입력하거나 "잠금 지우기"를 체크하세요.';
    const next={...v,label:f.elements.label.value.trim()||'다운로드'};
    if(f.elements.action.value==='open')next.action='open';else delete next.action;
    if(pw){next.lock=await lockUrl(url,pw);next.url=''}else if(unlock){delete next.lock;next.url=url}else if(!v.lock)next.url=url;
    if(isNew)p.versions.push(next);else p.versions[Number(index)]=next;
    dlg.close();changed()};
  dlg.showModal();
}
function addProgram(){
  const name=(prompt('새 프로그램 이름')||'').trim();if(!name)return;
  let base=slugify(name);if(!ID_RE.test(base))base='app';
  let id=base,n=2;while(data.programs[id]||(id==='app'))id=`${base}-${n++}`;
  const order=Math.max(0,...Object.values(data.programs).map(p=>p.order||0))+1;
  data.programs[id]={name,eyebrow:'SOFTWARE',symbol:name.slice(0,2).toUpperCase(),image:'',order,visible:true,version:'',platforms:'',description:'',longDescription:'',repository:'',youtube:'',features:[],versions:[]};
  changed();
}
const oldList=window.renderList;
window.renderList=function(...a){const r=oldList.apply(this,a);
  if(!box.isConnected){document.body.appendChild(box);document.getElementById('editor').prepend(opener);opener.onclick=open;document.getElementById('logoutBtn').addEventListener('click',()=>{if(!data){shown=false;close();box.innerHTML=''}})}
  if(!shown){shown=true;last='';past=[];future=[];track();open()}else{track();render()}return r};
})();
