/* 관리자 화면: 홈페이지 모양에서 눌러서 바로 고치기 (admin.html 의 data / setDirty / commit 을 사용) */
(()=>{
const previews={};
const box=document.createElement('div');box.id='visualPanel';box.hidden=true;
const style=document.createElement('style');
style.textContent='#visualPanel{position:fixed;inset:0;z-index:50;overflow:auto;background:var(--bg,#080b12);padding-bottom:90px}#visualPanel[hidden]{display:none}#visualPanel [data-edit]{cursor:pointer;outline:1px dashed #4b6284;outline-offset:4px}#visualPanel .v-add{align-items:center;justify-content:center;cursor:pointer;font:inherit;color:#edf3fb;border-style:dashed}#visualPanel .v-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}#visualPanel .v-bar{position:fixed;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;padding:12px;background:#101622f2;border-top:1px solid #253247}';
document.head.appendChild(style);
const opener=document.createElement('button');opener.type='button';opener.className='btn primary';opener.id='vOpen';opener.textContent='홈페이지 모양으로 고치기';
let shown=false,message='',bad=false;
const status=(t,isBad)=>{message=t;bad=!!isBad;const s=box.querySelector('#vStatus');if(s){s.textContent=t;s.className='status'+(bad?' danger':'')}};
const close=()=>{box.hidden=true;document.body.style.overflow=''};
const open=()=>{render();box.hidden=false;document.body.style.overflow='hidden'};
function render(){
  if(!data)return;
  const top=box.scrollTop;
  box.innerHTML=`<header class="wrap topbar"><span class="brand">BV <span>KOREA</span></span><nav class="nav"><span>PROGRAMS</span><span>관리자 (고치는 중)</span></nav></header><main class="wrap"><section class="hero"><div class="kicker">INDEPENDENT SOFTWARE STUDIO</div><h1>Tools made for<br><span style="color:var(--cyan)">your workflow.</span></h1><p data-intro-edit data-edit="intro">${esc(data.intro||'소개 문구를 입력하세요')}</p></section><section><div class="section-head"><div><div class="kicker">OUR SOFTWARE</div><h2>프로그램</h2></div><p>점선과 버튼을 눌러 고치고, 카드를 끌거나 ◀ ▶ 로 순서를 바꾸세요.</p></div><div class="cards">${sortedPrograms(data,true).map(([id,p])=>{const img=previews[p.image]||safeImg(p.image);return `<div class="program-card" draggable="true" data-id="${esc(id)}"><div style="display:flex;justify-content:flex-end;gap:6px"><button type="button" class="pill pill-btn" data-move="-1" aria-label="앞으로 옮기기">◀</button><button type="button" class="pill pill-btn" data-move="1" aria-label="뒤로 옮기기">▶</button></div><div class="symbol${img?' has-img':''}" data-edit="image" title="아이콘 바꾸기">${img?`<img src="${esc(img)}" alt="">`:esc(p.symbol||'BV')}</div><div class="eyebrow">${esc(p.eyebrow||'SOFTWARE')}${p.visible===false?' · 비공개':''}</div><h3 data-edit="name">${esc(p.name)}</h3><p data-edit="description">${esc(p.description||'소개 문구를 입력하세요')}</p><div class="v-btns">${p.versions.map((v,i)=>`<button type="button" class="pill pill-btn" data-btn="${i}">${v.lock?'🔒 ':''}${esc(v.label)}</button>`).join('')}<button type="button" class="pill pill-btn" data-btn="new">＋ 버튼</button></div></div>`}).join('')}<button type="button" class="program-card v-add">＋ 새 프로그램</button></div></section></main><footer class="wrap footer"><span>© BV KOREA · SOFTWARE STUDIO</span><span>Independent tools. Thoughtful workflow.</span></footer><div class="v-bar"><button type="button" class="btn primary" id="vSave">저장</button><button type="button" class="btn" id="vClose">자세한 관리 (삭제·상세 설명)</button><span id="vStatus" role="status" class="status${bad?' danger':''}">${esc(message)}</span></div><input type="file" id="vFile" accept="image/png,image/jpeg,image/webp,image/gif" hidden>`;
  box.scrollTop=top;
  box.querySelectorAll('[data-id]').forEach(card=>{const id=card.dataset.id,p=data.programs[id];
    card.querySelector('[data-edit=image]').onclick=()=>pickImage(id);
    card.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{const ids=sortedPrograms(data,true).map(x=>x[0]),to=ids.indexOf(id)+Number(b.dataset.move);if(to>=0&&to<ids.length)move(id,to)});
    card.ondragstart=e=>e.dataTransfer.setData('text/plain',id);
    card.ondragover=e=>e.preventDefault();
    card.ondrop=e=>{e.preventDefault();const from=e.dataTransfer.getData('text/plain');if(from!==id&&data.programs[from])move(from,sortedPrograms(data,true).map(x=>x[0]).indexOf(id))};
    for(const k of ['name','description'])card.querySelector(`[data-edit=${k}]`).onclick=e=>editText(e.currentTarget,p,k);
    card.querySelectorAll('[data-btn]').forEach(b=>b.onclick=()=>editButton(p,b.dataset.btn));
  });
  box.querySelector('[data-intro-edit]').onclick=e=>editText(e.currentTarget,data,'intro');
  box.querySelector('.v-add').onclick=addProgram;
  box.querySelector('#vClose').onclick=close;
  box.querySelector('#vSave').onclick=async()=>{try{status('저장 중…');await commit('Edit from visual editor');status('저장했습니다. 홈페이지 반영까지 몇 분 걸릴 수 있습니다.');renderList()}catch(e){status('저장 실패: '+e.message,true)}};
}
function move(id,to){const ids=sortedPrograms(data,true).map(x=>x[0]);ids.splice(ids.indexOf(id),1);ids.splice(to,0,id);ids.forEach((k,i)=>data.programs[k].order=i+1);changed()}
function changed(){setDirty();$('intro').value=data.intro||'';message='저장을 눌러야 반영됩니다.';bad=false;renderList()}
function editText(el,p,key){
  if(el.querySelector('input'))return;
  const input=document.createElement('input');input.value=p[key]||'';input.style.width='100%';el.textContent='';el.appendChild(input);input.focus();
  let done=false;
  const finish=save=>{if(done)return;done=true;const v=input.value.trim();if(save&&v&&v!==p[key]){p[key]=v;changed()}else render()};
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
  if(!shown){shown=true;open()}else render();return r};
})();
