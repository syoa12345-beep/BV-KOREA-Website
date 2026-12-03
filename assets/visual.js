/* 관리자 화면: 홈페이지 모양에서 눌러서 바로 고치기 (admin.html 의 data / setDirty / commit 을 사용) */
(()=>{
const previews={};
const box=document.createElement('section');box.className='admin-panel';box.id='visualPanel';
const style=document.createElement('style');
style.textContent='#visualPanel .program-card [data-edit]{cursor:pointer;outline:1px dashed #4b6284;outline-offset:4px;min-height:1.2em}#visualPanel .v-add{display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:1.1rem;color:#edf3fb;font-family:inherit;width:100%;min-height:120px}#visualPanel .v-btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}';
document.head.appendChild(style);
const status=(t,bad)=>{const s=box.querySelector('#vStatus');s.textContent=t;s.className='status'+(bad?' danger':'')};
function render(){
  if(!data)return;
  box.innerHTML=`<h2>화면에서 바로 고치기</h2><p class="admin-note">점선 부분을 누르면 고칠 수 있습니다. 다 고친 뒤 <b>저장</b>을 눌러야 홈페이지에 반영됩니다.</p><div class="program-grid">${sortedPrograms(data,true).map(([id,p])=>{const img=previews[p.image]||safeImg(p.image);return `<div class="program-card" data-id="${esc(id)}"><div class="symbol${img?' has-img':''}" data-edit="image" title="아이콘 바꾸기">${img?`<img src="${esc(img)}" alt="">`:esc(p.symbol||'BV')}</div><h3 data-edit="name">${esc(p.name)}</h3><p data-edit="description">${esc(p.description||'소개 문구를 입력하세요')}</p><div class="v-btns">${p.versions.map((v,i)=>`<button type="button" class="pill pill-btn" data-btn="${i}">${v.lock?'🔒 ':''}${esc(v.label)}</button>`).join('')}<button type="button" class="pill pill-btn" data-btn="new">＋ 버튼</button></div></div>`}).join('')}<button type="button" class="program-card v-add">＋ 새 프로그램</button></div><div class="admin-actions"><button type="button" class="btn primary" id="vSave">저장</button></div><div class="status" id="vStatus" role="status"></div><input type="file" id="vFile" accept="image/png,image/jpeg,image/webp,image/gif" hidden>`;
  box.querySelectorAll('[data-id]').forEach(card=>{const id=card.dataset.id,p=data.programs[id];
    card.querySelector('[data-edit=image]').onclick=()=>pickImage(id);
    for(const k of ['name','description'])card.querySelector(`[data-edit=${k}]`).onclick=e=>editText(e.currentTarget,p,k);
    card.querySelectorAll('[data-btn]').forEach(b=>b.onclick=()=>editButton(p,b.dataset.btn));
  });
  box.querySelector('.v-add').onclick=addProgram;
  box.querySelector('#vSave').onclick=async()=>{try{await commit('Edit from visual editor');renderList();status('저장했습니다. 홈페이지 반영까지 몇 분 걸릴 수 있습니다.')}catch(e){status('저장 실패: '+e.message,true)}};
}
function changed(){setDirty();renderList()}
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
window.renderList=function(...a){const r=oldList.apply(this,a);if(!box.isConnected)document.getElementById('editor').prepend(box);render();return r};
})();
