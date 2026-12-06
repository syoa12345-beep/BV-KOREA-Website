const OWNER='syoa12345-beep';
const REPO='BV-KOREA-Website';
const DATA_URL=`https://raw.githubusercontent.com/${OWNER}/${REPO}/main/site-data.json`;
// 기존 3개 프로그램의 기존 상세 페이지 주소 (주소가 바뀌지 않도록 유지)
const LEGACY_PAGES={'bv-player':'bv-player.html','bv-studio':'bv-studio.html','bv-panseo':'bv-panseo.html'};
const LEGACY_SYMBOLS={'bv-player':'BV','bv-studio':'ST','bv-panseo':'文'};

async function fetchJson(u){const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw new Error(String(r.status));return r.json()}
async function loadSiteData(){
// 관리자 미리보기: 저장하기 전 내용을 같은 사이트의 관리자 화면에서 받아 표시
if(new URLSearchParams(location.search).has('preview')&&window.parent!==window){try{if(window.parent.__bvPreview)return normalizeData(JSON.parse(window.parent.__bvPreview))}catch(_){}}
let d=null;try{d=await fetchJson(`${DATA_URL}?t=${Date.now()}`)}catch(e){try{d=await fetchJson(`site-data.json?t=${Date.now()}`)}catch(_){d=null}}return d?normalizeData(d):null}

/* 이전 형식(site-data.json v1)과 새 형식을 모두 지원 */
function normalizeData(d){d=d||{};const progs=d.programs&&typeof d.programs==='object'?d.programs:{};let i=0;for(const [id,p] of Object.entries(progs)){i++;if(!p||typeof p!=='object'){delete progs[id];continue}if(p.order===undefined||p.order===null||p.order==='')p.order=i;p.order=Number(p.order)||i;if(p.visible===undefined)p.visible=true;if(!p.symbol)p.symbol=LEGACY_SYMBOLS[id]||String(p.name||'BV').replace(/[^0-9A-Za-z가-힣一-龥]/g,'').slice(0,2).toUpperCase()||'BV';if(p.legacyPage===undefined&&LEGACY_PAGES[id])p.legacyPage=LEGACY_PAGES[id];p.versions=Array.isArray(p.versions)?p.versions:[];p.versions.forEach(v=>{if(!v.type)v.type=v.fileId?'file':'link'});p.features=Array.isArray(p.features)?p.features:[]}d.programs=progs;return d}
function sortedPrograms(data,includeHidden){return Object.entries(data.programs).filter(([,p])=>includeHidden||p.visible!==false).sort((a,b)=>(a[1].order-b[1].order)||a[0].localeCompare(b[0]))}
function programHref(id,p){const legacy=p&&p.legacyPage&&LEGACY_PAGES[id]===p.legacyPage?p.legacyPage:'';return legacy||`program.html?id=${encodeURIComponent(id)}`}

function safeUrl(u){try{const x=new URL(u);return ['https:','http:'].includes(x.protocol)?x.href:''}catch{return ''}}
function safeImg(u){if(!u)return '';if(/^assets\/[A-Za-z0-9_\-./]+$/.test(u)&&!u.includes('..'))return u;const x=safeUrl(u);return x.startsWith('https:')?x:''}
function linkButton(url,label){const u=safeUrl(url);return u?`<a class="pill" href="${u}" target="_blank" rel="noopener">${label} ↗</a>`:`<span class="pill disabled">링크 등록 대기</span>`}
function fileButton(v,idx){if(!v.fileId)return `<span class="pill disabled">파일 등록 대기</span>`;return `<button type="button" class="pill pill-btn" data-file-index="${idx}">${v.protected?'🔒 ':''}다운로드 ↓</button>`}
function symbolHtml(p){const img=safeImg(p.image);return img?`<div class="symbol has-img" data-fallback="${escapeHtml(p.symbol||'BV')}"><img src="${escapeHtml(img)}" alt="" loading="lazy"></div>`:`<div class="symbol">${escapeHtml(p.symbol||'BV')}</div>`}
function fmtSize(n){n=Number(n)||0;if(!n)return '';const u=['B','KB','MB','GB'];let i=0;while(n>=1024&&i<3){n/=1024;i++}return `${n.toFixed(i?1:0)}${u[i]}`}

function renderHome(data){const root=document.querySelector('#programCards');if(!root||!data)return;const list=sortedPrograms(data,false);root.innerHTML=list.length?list.map(([id,p])=>`<a class="program-card" href="${escapeHtml(programHref(id,p))}">${symbolHtml(p)}<div class="eyebrow">${escapeHtml(p.eyebrow||'SOFTWARE')}</div><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description)}</p>${p.version?`<div class="card-meta">v${escapeHtml(String(p.version).replace(/^v/i,''))}${p.platforms?` · ${escapeHtml(p.platforms)}`:''}</div>`:p.platforms?`<div class="card-meta">${escapeHtml(p.platforms)}</div>`:''}<div class="card-bottom"><span>프로그램 자세히 보기</span><span class="arrow">↗</span></div></a>`).join(''):`<p class="empty-note">등록된 프로그램이 없습니다.</p>`;document.querySelectorAll('[data-brand]').forEach(x=>x.textContent=data.brand||'BV KOREA');const intro=document.querySelector('[data-intro]');if(intro)intro.textContent=data.intro||''}

function renderDetail(data,id){const p=data?.programs?.[id];if(!p||p.visible===false){{document.title='프로그램을 찾을 수 없습니다 | BV KOREA';document.querySelector('[data-name]').textContent='프로그램을 찾을 수 없습니다';document.querySelector('[data-description]').textContent='삭제되었거나 현재 공개되지 않은 프로그램입니다.';const g=document.querySelector('.detail-grid');if(g)g.remove()}return}
document.title=`${p.name} | BV KOREA`;document.querySelector('[data-name]').textContent=p.name;document.querySelector('[data-eyebrow]').textContent=p.eyebrow||'BV KOREA SOFTWARE';document.querySelector('[data-description]').textContent=p.longDescription||p.description;
// 버전·지원 기기 / 대표 이미지 (기존 상세 페이지 HTML을 수정하지 않고 화면에 추가)
const desc=document.querySelector('[data-description]');let meta=document.querySelector('[data-meta]');if(!meta){meta=document.createElement('div');meta.className='meta-row';meta.dataset.meta='';desc.insertAdjacentElement('afterend',meta)}meta.innerHTML=[p.version?`<span class="meta-chip">버전 ${escapeHtml(p.version)}</span>`:'',p.platforms?`<span class="meta-chip">지원 ${escapeHtml(p.platforms)}</span>`:''].join('');const img=safeImg(p.image);let hero=document.querySelector('[data-hero-image]');if(img){if(!hero){hero=document.createElement('img');hero.className='hero-image';hero.dataset.heroImage='';hero.alt='';document.querySelector('.subhero').prepend(hero)}hero.src=img}else if(hero)hero.remove();
const versions=document.querySelector('[data-versions]');const items=p.versions||[];versions.innerHTML=items.length?items.map((v,i)=>{const extra=v.type==='file'&&v.fileId?[v.version?`버전 ${v.version}`:'',v.fileName||'',fmtSize(v.fileSize),v.protected?'비밀번호 필요':''].filter(Boolean).join(' · '):'';return `<div class="version"><div><strong>${escapeHtml(v.label)}</strong><small>${escapeHtml(v.note||'')}</small>${extra?`<small class="file-meta">${escapeHtml(extra)}</small>`:''}</div>${v.type==='file'?fileButton(v,i):v.lock?`<button type="button" class="pill pill-btn" data-lock-index="${i}">🔒 ${v.action==='open'?'바로가기 ↗':'다운로드 ↓'}</button>`:linkButton(v.url,v.action==='open'?'바로가기':'다운로드')}</div>`}).join(''):`<div class="version"><div><strong>다운로드 준비 중</strong><small>곧 다운로드 항목이 등록될 예정입니다.</small></div></div>`;
versions.querySelectorAll('[data-file-index]').forEach(b=>b.onclick=()=>startFileDownload(data,items[Number(b.dataset.fileIndex)],b));
versions.querySelectorAll('[data-lock-index]').forEach(b=>b.onclick=()=>openLockDialog(items[Number(b.dataset.lockIndex)]));
document.querySelector('[data-features]').innerHTML=(p.features||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join('');const repo=document.querySelector('[data-repository]');if(repo){const u=safeUrl(p.repository);repo.innerHTML=u?`<a class="btn" href="${u}" target="_blank" rel="noopener">GitHub 저장소 ↗</a>`:''}const yt=document.querySelector('[data-youtube]');if(yt){const u=safeUrl(p.youtube);yt.innerHTML=u?`<a class="btn primary" href="${u}" target="_blank" rel="noopener">사용법 영상 보기 ↗</a>`:''}}

/* ---------- 간단 잠금 링크: 다운로드 주소를 비밀번호로 암호화해 site-data.json에 저장 ---------- */
const toB64=u=>btoa(String.fromCharCode(...u)),fromB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function lockKey(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function lockUrl(url,pw){const s=crypto.getRandomValues(new Uint8Array(16)),i=crypto.getRandomValues(new Uint8Array(12));const d=await crypto.subtle.encrypt({name:'AES-GCM',iv:i},await lockKey(pw,s),new TextEncoder().encode(url));return {s:toB64(s),i:toB64(i),d:toB64(new Uint8Array(d))}}
async function unlockUrl(lock,pw){const d=await crypto.subtle.decrypt({name:'AES-GCM',iv:fromB64(lock.i)},await lockKey(pw,fromB64(lock.s)),fromB64(lock.d));return new TextDecoder().decode(d)}
// 비밀번호로 암호화해 둔 파일(lock.file): 받아서 브라우저 안에서 풀어 저장합니다
async function encryptFile(bytes,pw){const s=crypto.getRandomValues(new Uint8Array(16)),i=crypto.getRandomValues(new Uint8Array(12));const d=await crypto.subtle.encrypt({name:'AES-GCM',iv:i},await lockKey(pw,s),bytes);return {data:new Uint8Array(d),s:toB64(s),i:toB64(i)}}
async function openLockedFile(lock,pw){if(!/^assets\/files\/[\w./-]+$/.test(lock.file)||lock.file.includes('..'))throw Error('bad');const r=await fetch(lock.file);if(!r.ok)throw Error('missing');const enc=await r.arrayBuffer();
  let plain;try{plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:fromB64(lock.i)},await lockKey(pw,fromB64(lock.s)),enc)}catch(_){throw Error('password')}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([plain],{type:/\.apk$/i.test(lock.name)?'application/vnd.android.package-archive':'application/octet-stream'}));a.download=lock.name||'download';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function openLockDialog(v){const dlg=document.createElement('dialog');dlg.className='pw-dialog';dlg.innerHTML=`<form class="pw-form"><div class="kicker">PROTECTED DOWNLOAD</div><h2>비밀번호 입력</h2><p class="pw-file"></p><div class="field"><label>다운로드 비밀번호</label><input type="password" autocomplete="off" required><label class="switch plain"><input type="checkbox" data-show role="switch"><i></i><span>비밀번호 보기</span></label></div><div class="status danger" role="alert"></div><div class="admin-actions"><button class="btn primary" type="submit">${v.action==='open'?'확인 후 열기':'확인 후 다운로드'}</button><button class="btn" type="button">취소</button></div></form>`;document.body.appendChild(dlg);const input=dlg.querySelector('input');dlg.querySelector('[data-show]').onchange=e=>{input.type=e.target.checked?'text':'password'};const msg=dlg.querySelector('.status');dlg.querySelector('.pw-file').textContent=v.label||'';dlg.querySelector('[type=button]').onclick=()=>dlg.close();dlg.onclose=()=>dlg.remove();dlg.querySelector('form').onsubmit=async e=>{e.preventDefault();msg.textContent='확인 중…';if(v.lock.file){const ok=dlg.querySelector('[type=submit]');ok.disabled=true;msg.textContent='확인하고 받는 중…';try{await openLockedFile(v.lock,input.value);dlg.close()}catch(err){msg.textContent=err.message==='password'?'비밀번호가 올바르지 않습니다.':'파일을 아직 받을 수 없습니다. 몇 분 뒤 다시 시도하세요.';ok.disabled=false;input.select()}return}let u='';try{u=safeUrl(await unlockUrl(v.lock,input.value))}catch(_){}if(!u){msg.textContent='비밀번호가 올바르지 않습니다.';input.select();return}dlg.close();location.assign(u)};dlg.showModal();input.focus()}

/* ---------- 보안 다운로드 (비밀번호는 서버에서만 확인) ---------- */
async function requestDownload(api,fileId,password){const body={fileId};if(password!==undefined)body.password=password;const r=await fetch(api.replace(/\/+$/,'')+'/api/download/request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));return {status:r.status,...j}}
async function startFileDownload(data,v,btn){const api=safeUrl(data.downloadApi||'');if(!api){alert('다운로드 서버가 아직 연결되지 않았습니다. 관리자에게 문의하세요.');return}btn.disabled=true;try{const r=await requestDownload(api,v.fileId);if(r.url){location.assign(r.url);return}if(r.requiresPassword&&r.status!==503){openPasswordDialog(api,v);return}alert(r.error||'다운로드를 시작할 수 없습니다.')}catch(e){alert('다운로드 서버에 연결할 수 없습니다. 잠시 후 다시 시도하세요.')}finally{btn.disabled=false}}
function openPasswordDialog(api,v){let dlg=document.getElementById('pwDialog');if(!dlg){dlg=document.createElement('dialog');dlg.id='pwDialog';dlg.className='pw-dialog';dlg.innerHTML=`<form method="dialog" class="pw-form"><div class="kicker">PROTECTED DOWNLOAD</div><h2>비밀번호 입력</h2><p class="pw-file"></p><div class="field"><label for="pwInput">다운로드 비밀번호</label><input id="pwInput" type="password" autocomplete="off" required></div><div class="status danger pw-msg" role="alert"></div><div class="admin-actions"><button class="btn primary" value="ok" type="submit">확인 후 다운로드</button><button class="btn" value="cancel" type="button" data-cancel>취소</button></div></form>`;document.body.appendChild(dlg);dlg.querySelector('[data-cancel]').onclick=()=>dlg.close()}
const form=dlg.querySelector('form'),input=dlg.querySelector('#pwInput'),msg=dlg.querySelector('.pw-msg'),ok=dlg.querySelector('[type=submit]');dlg.querySelector('.pw-file').textContent=[v.label,v.fileName].filter(Boolean).join(' · ');input.value='';msg.textContent='';
form.onsubmit=async e=>{e.preventDefault();if(!input.value)return;ok.disabled=true;msg.textContent='확인 중…';try{const r=await requestDownload(api,v.fileId,input.value);if(r.url){msg.textContent='';input.value='';dlg.close();location.assign(r.url);return}msg.textContent=r.error||'비밀번호가 올바르지 않습니다.';input.select()}catch(_){msg.textContent='다운로드 서버에 연결할 수 없습니다.'}finally{ok.disabled=false}};
dlg.showModal();input.focus()}

// 이미지가 아직 배포 전이거나 주소가 잘못된 경우 글자 아이콘으로 대체
document.addEventListener('error',e=>{const t=e.target;if(!t||t.tagName!=='IMG')return;const box=t.parentNode;if(box&&box.classList&&box.classList.contains('has-img')){box.classList.remove('has-img');box.textContent=box.dataset.fallback||'BV'}else if(t.dataset&&t.dataset.heroImage!==undefined)t.remove()},true);
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
(async()=>{const b=document.body.dataset;if(b.page===undefined&&b.program===undefined&&b.programTemplate===undefined)return;const data=await loadSiteData();if(document.body.dataset.page==='home')renderHome(data);let id=document.body.dataset.program;if(document.body.dataset.programTemplate!==undefined)id=new URLSearchParams(location.search).get('id')||'';if(id&&data)renderDetail(data,id);else if(id&&!data&&document.body.dataset.programTemplate!==undefined){document.querySelector('[data-name]').textContent='정보를 불러올 수 없습니다';document.querySelector('[data-description]').textContent='잠시 후 다시 시도해 주세요.'}})();

// 상단 유튜브 채널 바로가기 (기존 HTML을 수정하지 않고 화면에 추가)
(()=>{const bar=document.querySelector('header nav')||document.querySelector('header')||document.querySelector('nav');if(!bar||bar.querySelector('[data-channel]'))return;const a=document.createElement('a');a.href='https://www.youtube.com/@BV_korea';a.target='_blank';a.rel='noopener';a.dataset.channel='';a.title='BV_korea 유튜브 채널';a.setAttribute('aria-label','BV_korea 유튜브 채널');a.style.cssText='display:inline-flex;align-items:center';a.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5a1 1 0 0 0 1 1H10v-5.5h4v5.5h3.5a1 1 0 0 0 1-1V10"/></svg>';bar.appendChild(a)})();

/* ---------- 첫 화면 꾸미기: 문구, 추가 칸(글·사진·유튜브), 색·글자 크기 ---------- */
const PAGE_TEXTS={heroKicker:'.hero .kicker',heroTitle:'.hero h1 [data-t1]',heroAccent:'.hero h1 [data-t2]',secKicker:'.section-head .kicker',secTitle:'.section-head h2',secNote:'.section-head p',footLeft:'.footer span:first-child',footRight:'.footer span:last-child'};
document.head.insertAdjacentHTML('beforeend','<style>.flow{text-align:left}.flow h2{text-align:center;margin:0 0 18px}.flow-step{display:flex;gap:14px;align-items:flex-start;padding:16px 18px;border:1px solid var(--line);border-radius:16px;background:#101722e6;color:#edf3fb}.flow-step p{margin:6px 0 0;line-height:1.7;color:#b6c4d8;white-space:pre-wrap}.flow-no{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#7de3f4;color:#07101c;font-weight:900}.flow-arrow{text-align:center;color:var(--cyan);margin:6px 0;font-size:13px}.flow-note{margin:16px 0 0;font-size:13px;line-height:1.8;color:var(--muted);white-space:pre-wrap}</style>');
const okColor=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'';
// 페이지 전체 바탕: 기본(어두움) / 밝게 / 한 가지 색 / 두 색 / 사진
const bgMode=style=>style.bgMode||(okColor(style.background)?'color':'');
function applyBackground(target,style,previews={}){const mode=bgMode(style);target.classList.toggle('pg-light',mode==='light');let css='';
  if(mode==='color')css=okColor(style.background);
  if(mode==='gradient')css=`linear-gradient(160deg,${okColor(style.background)||'#1b3150'},${okColor(style.background2)||'#080b12'}) fixed`;
  if(mode==='image')css='#080b12';
  target.style.background=css}
// 사진 바탕: 화면에 고정해서 깔기. 좁은 화면(스마트폰)은 따로 넣은 사진을 사용
function wallPhoto(root,style,previews={}){if(bgMode(style)!=='image')return;
  const d=1-Math.min(100,Math.max(10,Number(style.bgOpacity)||50))/100;
  for(const [kind,path,fit] of [['pc',style.bgImage,style.bgFit==='contain'?'contain':'cover'],['phone',style.bgImageMobile||style.bgImage,'cover']]){const src=previews[path]||safeImg(path);if(!src)continue;const wall=document.createElement('div');wall.className='page-bg wall-'+kind;
    wall.style.cssText=`position:fixed;inset:0;z-index:-1;pointer-events:none;background:center/${fit} no-repeat #080b12`;wall.style.backgroundImage=`linear-gradient(rgba(8,11,18,${d}),rgba(8,11,18,${d})), url("${src.replace(/["\\]/g,'')}")`;(root===document?document.body:root).prepend(wall)}}
document.head.insertAdjacentHTML('beforeend','<style>.wall-phone{display:none}@media(max-width:899px){.wall-pc{display:none}.wall-phone{display:block}}</style>');
document.head.insertAdjacentHTML('beforeend','<style>.pg-light{--bg:#f3f6fb;--text:#152033;--muted:#51607a;--line:#d3dcea;--cyan:#0b7285;background:#f3f6fb!important;color:#152033}.pg-light .program-card,.pg-light .panel{background:#fff}.pg-light .symbol{background:#e4eef7}.pg-light .topbar,.pg-light .footer{border-color:#0000001a}#visualPanel.pg-light .v-bar,.pg-light .v-panel{--text:#edf3fb;--cyan:#7de3f4;color:#edf3fb}.pg-light .v-add{color:#152033!important}</style>');
function ytId(u){const m=String(u||'').match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);return m?m[1]:''}
function blockHtml(b,previews={}){if(b.type==='card'){const n=(v,min,max,d)=>{const x=Number(v);return x?Math.min(max,Math.max(min,x)):d},src=b.src?previews[b.src]||safeImg(b.src):'',at=['top','left','right','bg'].includes(b.imgPos)?b.imgPos:'top';return `<div class="bcard bcard-${at}" style="min-height:${n(b.h,80,2000,200)}px">${src?`<img src="${escapeHtml(src)}" alt="" ${at==='bg'?'':`style="width:${n(b.imgW,10,100,at==='top'?100:40)}%"`}>`:''}<div class="bcard-text">${escapeHtml(b.text||'')}</div></div>`}if(b.type==='steps'){const lines=String(b.text||'').split('\n').map(x=>x.trim()).filter(Boolean);return `<div class="flow">${b.title?`<h2>${escapeHtml(b.title)}</h2>`:''}${lines.map((l,i)=>{const [head,...rest]=l.split('|');return `<div class="flow-step">${b.plain?'':`<span class="flow-no">${i+1}</span>`}<div><strong>${escapeHtml(head.trim())}</strong>${rest.length?`<p>${escapeHtml(rest.join('|').trim())}</p>`:''}</div></div>`}).join(b.plain?'<div style="height:10px"></div>':'<div class="flow-arrow" aria-hidden="true">▼</div>')}${b.note?`<p class="flow-note">${escapeHtml(b.note)}</p>`:''}</div>`}if(b.type==='text')return `<div style="white-space:pre-wrap;line-height:1.9;text-align:${b.align==='center'?'center':'left'}">${escapeHtml(b.text||'')}</div>`;if(b.type==='image'){const src=previews[b.src]||safeImg(b.src);return src?`<img src="${escapeHtml(src)}" alt="" style="display:block;max-width:100%;margin:auto;border-radius:18px">`:''}if(b.type==='youtube'){const id=ytId(b.url);return id?`<iframe src="https://www.youtube-nocookie.com/embed/${id}${b.autoplay?`?autoplay=1&mute=1&loop=1&playlist=${id}&playsinline=1`:''}" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen style="display:block;width:100%;max-width:800px;aspect-ratio:16/9;border:0;border-radius:18px;margin:auto"></iframe>`:''}return ''}
function applyPage(root,data,previews={}){const page=data.page||{},texts=page.texts||{},style=page.style||{};
  const h1=root.querySelector('.hero h1');if(h1&&!h1.querySelector('[data-t1]')){const accent=h1.querySelector('span');const t1=document.createElement('span');t1.dataset.t1='';t1.textContent=[...h1.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();if(accent)accent.dataset.t2='';h1.textContent='';h1.append(t1,document.createElement('br'));if(accent)h1.append(accent)}
  for(const [k,sel] of Object.entries(PAGE_TEXTS)){const el=root.querySelector(sel);if(el&&typeof texts[k]==='string')el.textContent=texts[k]}
  const target=root===document?document.body:root,vars=root===document?document.documentElement:root;
  if(okColor(style.accent))vars.style.setProperty('--cyan',style.accent);else vars.style.removeProperty('--cyan');
  applyBackground(target,style,previews);target.style.color=okColor(style.text);
  const size=(sel,v,min,max)=>root.querySelectorAll(sel).forEach(el=>{const n=Number(v);el.style.fontSize=n>=min&&n<=max?(sel==='.hero h1'?`min(${n}px,11vw)`:`${n}px`):''});
  size('.hero h1',style.titleSize,24,120);size('.hero p, .page-block',style.textSize,11,28);
  root.querySelectorAll('.page-block,.page-bg,.card-board').forEach(x=>x.remove());wallPhoto(root,style,previews);
  const programs=root.querySelector('.cards')?.closest('section');if(!programs)return;
  const main=programs.parentNode,els={hero:main.querySelector('.hero'),programs};
  (page.blocks||[]).forEach((b,i)=>{const el=document.createElement('section');el.className='page-block';el.dataset.block=i;el.style.margin='36px 0';el.innerHTML=blockHtml(b,previews);const n=Number(style.textSize);if(n>=11&&n<=28)el.style.fontSize=n+'px';els[b.id||'b'+i]=el;if(b.type==='card'){el.classList.add('page-card');el.style.margin='0';if(b.pos)floatAt(el,b.pos);let board=main.querySelector(':scope>.card-board');if(!board){board=document.createElement('div');board.className='card-board';main.appendChild(board)}board.appendChild(el);delete els[b.id||'b'+i];return}if(b.type==='image'&&(b.mode==='background'||b.mode==='pip'))imageMode(root,el,b,previews);else if(b.pos)floatAt(el,b.pos)});
  fitCards(main);
  pageOrder(page).forEach(id=>{const el=els[id];if(el){el.dataset.sec=id;main.appendChild(el)}});
  const board=main.querySelector(':scope>.card-board');if(board)main.appendChild(board);
  applyCards(root,style);applyItems(root,data);
}
// 빈 카드 놓는 자리: 카드 위치는 이 자리 기준이라 편집 화면과 홈페이지가 같습니다
function fitCards(main){const board=main.querySelector(':scope>.card-board');if(!board)return;const run=()=>{if(!board.isConnected)return;board.style.height='';if(innerWidth<900)return;let low=0;board.querySelectorAll(':scope>.page-float').forEach(c=>low=Math.max(low,c.offsetTop+c.offsetHeight));board.style.height=low+'px'};requestAnimationFrame(run);board.querySelectorAll('img').forEach(i=>i.addEventListener('load',run))}
// 자유 배치: 넓은 화면에서는 지정한 자리에, 좁은 화면(스마트폰)에서는 순서대로 표시
function floatAt(el,pos){const num=(v,min,max)=>Math.min(max,Math.max(min,Number(v)||0));el.classList.add('page-float');el.style.setProperty('--x',num(pos.x,0,90)+'%');el.style.setProperty('--y',num(pos.y,0,20000)+'px');el.style.setProperty('--w',num(pos.w,10,100)+'%')}
document.head.insertAdjacentHTML('beforeend','<style>@media(min-width:900px){main:has(>.page-float){position:relative}main>.page-float{position:absolute;left:var(--x);top:var(--y);width:var(--w);margin:0!important;z-index:2}}</style>');
// 화면의 요소 하나하나: 위치(PC 화면), 크기, 글자색, 배경색
function pageItems(root,data){const out=[];const add=(k,el,name)=>{if(el)out.push({key:k,el,name})};
  const names={heroKicker:'작은 제목',heroTitle:'큰 제목 첫 줄',heroAccent:'큰 제목 둘째 줄',secKicker:'목록 작은 제목',secTitle:'목록 제목',secNote:'목록 설명',footLeft:'맨 아래 왼쪽 글',footRight:'맨 아래 오른쪽 글'};
  for(const [k,sel] of Object.entries(PAGE_TEXTS))add(k,root.querySelector(sel),names[k]);
  add('intro',root.querySelector('.hero p'),'소개 문구');
  const ids=sortedPrograms(data,false).map(x=>x[0]);
  root.querySelectorAll('.cards .program-card:not(.v-add)').forEach((el,i)=>{const id=el.dataset.id||ids[i];if(id)add('card:'+id,el,'프로그램 카드')});
  root.querySelectorAll('.page-block:not(.page-isbg):not(.page-card)').forEach(el=>{const i=Number(el.dataset.block),b=data.page.blocks[i];add('block:'+(b.id||'b'+i),el,{text:'글',image:'사진',youtube:'유튜브 영상'}[b.type]||'칸')});
  return out}
function itemStyle(el,s={}){const num=(v,min,max)=>Math.min(max,Math.max(min,Number(v)||0));
  const moved=!!(s.x||s.y),sized=!!s.size&&s.size!==100;
  el.classList.toggle('pg-moved',moved);el.classList.toggle('pg-sized',sized);
  if(el.tagName==='SPAN'&&(moved||sized))el.style.display='inline-block';
  el.style.setProperty('--mx',num(s.x,-1500,1500)/1160);el.style.setProperty('--my',num(s.y,-5000,20000)+'px');el.style.setProperty('--ms',sized?num(s.size,30,300)/100:1);
  el.classList.toggle('pg-color',!!okColor(s.color));if(okColor(s.color))el.style.setProperty('--ic',s.color);
  if(okColor(s.bg))el.style.background=s.bg;
  const z=num(s.z,0,40);if(s.z!==undefined){el.style.zIndex=z?z+1:-1;if(!el.matches('.page-float,.page-pip,.pg-moved'))el.style.position='relative'}}
document.head.insertAdjacentHTML('beforeend','<style>main{position:relative;isolation:isolate}</style>');
function applyItems(root,data){const items=data.page?.items||{};pageItems(root,data).forEach(({key,el})=>{if(items[key])itemStyle(el,items[key])})}
document.head.insertAdjacentHTML('beforeend','<style>.pg-color,.pg-color *:not(button):not(input){color:var(--ic)!important}@media(min-width:900px){.pg-sized{scale:var(--ms)}.pg-moved{position:relative;z-index:3;translate:calc(min(1160px,100vw - 40px) * var(--mx)) var(--my)}}</style>');
// 사진 넣는 방식: 화면 전체 배경 / 한쪽 모서리에 띄우기(PIP)
function imageMode(root,el,b,previews){const num=(v,min,max,d)=>{const n=Number(v);return n?Math.min(max,Math.max(min,n)):d};const src=previews[b.src]||safeImg(b.src);el.style.margin='0';
  if(b.mode==='background'){el.classList.add('page-isbg');el.innerHTML='';if(!src)return;const bg=document.createElement('div');bg.className='page-bg';bg.style.cssText=`position:fixed;inset:0;z-index:-1;pointer-events:none;background:center/cover no-repeat;opacity:${num(b.opacity,5,100,35)/100}`;bg.style.backgroundImage=`url("${src.replace(/["\\]/g,'')}")`;(root===document?document.body:root).prepend(bg);return}
  el.classList.add('page-pip','pip-'+(['lt','rt','lb','rb'].includes(b.corner)?b.corner:'rb'));el.style.width=num(b.width,10,60,25)+'%'}
document.head.insertAdjacentHTML('beforeend','<style>.page-block.page-pip,.page-block.page-pip.pg-moved{position:fixed;z-index:20;min-width:110px;max-width:60vw}.page-block.page-pip img{width:100%}.pip-lt{left:14px;top:90px}.pip-rt{right:14px;top:90px}.pip-lb{left:14px;bottom:14px}.pip-rb{right:14px;bottom:14px}#visualPanel .pip-lb,#visualPanel .pip-rb{bottom:90px}@media(max-width:899px){.page-block.page-pip{max-width:40vw}}</style>');
// 카드 전체 크기와 정렬 (PC 화면)
function applyCards(root,style){const grid=root.querySelector('.cards');if(!grid)return;const n=Number(style.cardSize),size=n>=60&&n<=140?n:100,align={left:'start',center:'center',right:'end'}[style.cardAlign];
  grid.classList.toggle('pg-cards',size!==100||!!align);grid.style.setProperty('--cs',size/100);grid.style.setProperty('--cj',align||'start')}
document.head.insertAdjacentHTML('beforeend','<style>@media(min-width:900px){.cards.pg-cards{grid-template-columns:repeat(auto-fit,minmax(0,calc(360px * var(--cs))));justify-content:var(--cj)}.cards.pg-cards>.program-card{zoom:var(--cs)}}</style>');
// 화면 위에서 아래로 놓이는 순서: 'hero'(큰 제목), 'programs'(목록), 추가한 칸들
function pageOrder(page){const blocks=page.blocks||[],ids=blocks.map((b,i)=>b.id||'b'+i);
  let order=(page.order||[]).filter(x=>x==='hero'||x==='programs'||ids.includes(x));
  if(!order.includes('hero'))order.unshift('hero');if(!order.includes('programs'))order.splice(order.indexOf('hero')+1,0,'programs');
  blocks.forEach((b,i)=>{if(order.includes(ids[i]))return;if(b.where==='top')order.splice(order.indexOf('programs'),0,ids[i]);else order.push(ids[i])});
  return order}
const baseRenderHome=renderHome;
renderHome=function(data){baseRenderHome(data);if(data)applyPage(document,data)};

// 상세 페이지: 설명 영상(유튜브)을 페이지 안에서 바로 재생
const baseRenderDetail=renderDetail;
renderDetail=function(data,id){baseRenderDetail(data,id);const p=data?.programs?.[id],grid=document.querySelector('.detail-grid');document.querySelector('[data-video]')?.remove();
  const vid=p&&p.visible!==false?ytId(p.youtube):'';if(!vid||!grid)return;
  const box=document.createElement('section');box.dataset.video='';box.className='wrap';box.style.cssText='margin:0 auto 36px;width:100%';box.innerHTML=(p.videoTitle?`<h3 style="text-align:center">${escapeHtml(p.videoTitle)}</h3>`:'')+blockHtml({type:'youtube',url:p.youtube});grid.before(box)};

// 상세 페이지: 설명 사진들
const baseRenderDetail2=renderDetail;
renderDetail=function(data,id){baseRenderDetail2(data,id);const p=data?.programs?.[id],grid=document.querySelector('.detail-grid');document.querySelector('[data-gallery]')?.remove();
  const list=p&&p.visible!==false?(p.gallery||[]).map(safeImg).filter(Boolean):[];if(!list.length||!grid)return;
  const box=document.createElement('section');box.dataset.gallery='';box.style.cssText='display:grid;gap:18px;max-width:920px;margin:0 auto 36px';box.innerHTML=list.map(src=>blockHtml({type:'image',src})).join('');grid.before(box)};

// 상세 페이지에 추가한 글·사진·영상과 바탕
const baseRenderDetail3=renderDetail;
renderDetail=function(data,id){baseRenderDetail3(data,id);document.querySelectorAll('[data-extra],.page-bg').forEach(x=>x.remove());
  const p=data?.programs?.[id],main=document.querySelector('main'),shown=p&&p.visible!==false,style=(shown&&p.style)||{};
  applyBackground(document.body,style);wallPhoto(document,style);if(!shown||!main||p.blank)return;
  let row=null;if((p.blocks||[]).some(b=>b.col)){row=document.createElement('div');row.dataset.extra='';row.className='blk-row';main.appendChild(row)}for(const b of p.blocks||[]){const el=document.createElement('section');if(row){if(b.col)el.dataset.col=b.col}else{el.dataset.extra='';el.style.cssText='max-width:920px;margin:0 auto 36px'}el.innerHTML=blockHtml(b);(row||main).appendChild(el)}};

// 빈 바탕 상세 페이지: p.free 의 조각들을 정한 자리에 놓습니다 (스마트폰은 위에서부터 차례로)
function freeEl(p,b,previews={}){const el=document.createElement('section'),num=(v,min,max)=>Math.min(max,Math.max(min,Number(v)||0));el.className='free-block';el.style.margin='0 0 18px';
  if(b.type==='download'){const v=(p.versions||[])[b.i];if(!v)return null;const u=safeUrl(v.url),text=`${v.lock?'🔒 ':''}${escapeHtml(v.label)}`;
    el.innerHTML=u&&!v.lock&&v.type!=='file'?`<a class="free-btn" href="${u}" target="_blank" rel="noopener">${text}</a>`:`<button type="button" class="free-btn" ${v.lock||v.type==='file'?'':'disabled'}>${text}${v.lock||v.type==='file'?'':' (준비 중)'}</button>`}
  else el.innerHTML=blockHtml(b,previews);
  const media=el.querySelector('img,iframe');if(media){media.style.width='100%';media.style.maxWidth='100%'}
  if(b.size)el.style.fontSize=num(b.size,11,120)+'px';
  if(okColor(b.color)){el.style.color=b.color;const btn=el.querySelector('.free-btn');if(btn)btn.style.color=b.color}
  if(okColor(b.bg)){const t=el.querySelector('.free-btn');if(t)t.style.background=b.bg;else{el.style.background=b.bg;el.style.padding='14px';el.style.borderRadius='16px'}}
  if(b.z!==undefined){el.style.zIndex=b.z<0?-1:num(b.z,0,40)+2;el.style.position='relative'}
  if(b.pos){floatAt(el,b.pos);if(b.z!==undefined)el.style.position=''}
  return el}
document.head.insertAdjacentHTML('beforeend','<style>.free-btn{display:block;width:100%;padding:.9em 1em;border:0;border-radius:99px;background:linear-gradient(90deg,#7de3f4,#779cff);color:#07101c;font:inherit;font-weight:800;text-align:center;cursor:pointer}.free-btn:disabled{opacity:.55;cursor:default}</style>');
document.head.insertAdjacentHTML('beforeend','<style>@media(max-width:899px){.free-main{display:flex;flex-direction:column}}</style>');
function fitFree(main){const fit=()=>{main.style.minHeight='';if(innerWidth<900)return;let h=500;main.querySelectorAll(':scope>.free-block').forEach(el=>h=Math.max(h,el.offsetTop+el.offsetHeight));main.style.minHeight=h+60+'px'};
  fit();main.querySelectorAll('img').forEach(im=>im.addEventListener('load',fit))}
const baseRenderDetail4=renderDetail;
renderDetail=function(data,id){const main=document.querySelector('main');main?.querySelectorAll('[data-hidden-by-blank]').forEach(x=>{x.style.display='';delete x.dataset.hiddenByBlank});main?.querySelectorAll('.free-block').forEach(x=>x.remove());if(main){main.style.minHeight='';main.classList.remove('free-main')}
  baseRenderDetail4(data,id);const p=data?.programs?.[id];if(!main||!p||p.visible===false||!p.blank)return;
  [...main.children].forEach(x=>{x.style.display='none';x.dataset.hiddenByBlank=''});main.style.position='relative';
  main.classList.add('free-main');const rank=[...(p.free||[])].sort((a,b)=>(a.pos?.y||0)-(b.pos?.y||0));
  for(const b of p.free||[]){const el=freeEl(p,b);if(!el)continue;el.style.order=rank.indexOf(b);main.appendChild(el);const v=b.type==='download'&&p.versions[b.i],btn=el.querySelector('button.free-btn');
    if(btn&&v&&v.lock)btn.onclick=()=>openLockDialog(v);else if(btn&&v&&v.type==='file')btn.onclick=()=>startFileDownload(data,v,btn)}
  fitFree(main)};

// 상세 페이지가 없는 프로그램(detail:false): 카드에서 바로 첫 번째 버튼 주소로 이동
const baseRenderHome2=renderHome;
renderHome=function(data){baseRenderHome2(data);if(!data)return;const cards=[...document.querySelectorAll('#programCards>.program-card')];
  sortedPrograms(data,false).forEach(([id,p],i)=>{const old=cards[i];if(!old||p.detail!==false)return;const v=(p.versions||[]).find(x=>x.lock||safeUrl(x.url));
    const el=document.createElement(v?'a':'div');el.className=old.className;el.style.cssText=old.style.cssText;el.innerHTML=old.innerHTML;
    el.querySelector('.card-bottom').innerHTML=v?`<span>${v.lock?'🔒 ':''}${escapeHtml(v.label)}</span><span class="arrow">↗</span>`:'<span>준비 중</span>';
    if(v&&v.lock){el.href='#';el.onclick=e=>{e.preventDefault();openLockDialog(v)}}else if(v){el.href=safeUrl(v.url);el.target='_blank';el.rel='noopener'}
    old.replaceWith(el)});
  applyPage(document,data)};

// 배경음: { list:[{src,title}], auto, all }. 위에서부터 차례로 재생하고 끝나면 처음부터. 자동 재생이 막히면 화면을 처음 누를 때 시작
const songList=m=>((m&&(m.list||(m.src?[{src:m.src}]:[])))||[]).filter(x=>x&&/^assets\/music\/[\w.-]+$/.test(x.src||''));
const isPreview=()=>/[?&]preview=/.test(location.search);
function musicPlayer(m){const list=songList(m),old=document.querySelector('[data-music]'),key=list.length?JSON.stringify([list,!!m.auto]):'';
  if(old&&old.dataset.music===key)return;if(old){old.stopWaiting?.();old.querySelector('audio').pause();old.remove()}if(!list.length)return;
  const wrap=document.createElement('div');wrap.dataset.music=key;wrap.style.cssText='position:fixed;left:14px;bottom:14px;z-index:40;display:flex;flex-wrap:wrap;gap:8px;align-items:center;max-width:calc(100% - 28px);padding:6px 10px 6px 6px;border:1px solid #7de3f4;border-radius:99px;background:#101622eb;color:#edf3fb;font-size:12px';
  const css='padding:8px 12px;border:0;border-radius:99px;background:#1f2c40;color:#edf3fb;font:700 13px inherit;cursor:pointer';
  wrap.innerHTML=`<audio preload="none"></audio><button type="button" data-play style="${css}"></button>${list.length>1?`<button type="button" data-next aria-label="다음 곡" title="다음 곡" style="${css}">⏭</button>`:''}<span data-title style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span><input type="range" min="0" max="100" aria-label="소리 크기" title="소리 크기" style="width:70px">`;
  const audio=wrap.querySelector('audio'),btn=wrap.querySelector('[data-play]'),vol=wrap.querySelector('input');
  let keep=null;try{const k=JSON.parse(sessionStorage.getItem('bvMusic'));if(k&&!isPreview())keep=k}catch(_){}
  let at=keep?list.findIndex(x=>x.src===keep.src):-1;const resume=at>=0;if(!resume)at=0;
  const load=i=>{at=(i+list.length)%list.length;audio.dataset.path=list[at].src;audio.src=list[at].src;wrap.querySelector('[data-title]').textContent=list[at].title||''};
  const volume=Number.isFinite(keep?.volume)?Math.min(1,Math.max(0,keep.volume)):.6;audio.volume=volume;vol.value=Math.round(volume*100);vol.oninput=()=>audio.volume=vol.value/100;
  audio.loop=list.length===1;load(at);
  const label=()=>btn.textContent=audio.paused?'🎵 음악 듣기':'⏸ 음악 끄기';audio.onplay=()=>{wrap.wanted=true;label()};audio.onpause=label;label();
  const play=()=>audio.play().catch(()=>{});
  audio.onended=()=>{load(at+1);play()};
  const first=e=>{if(wrap.contains(e.target))return;stop();play()},stop=()=>{for(const t of ['pointerdown','keydown'])removeEventListener(t,first,true)};wrap.stopWaiting=stop;
  btn.onclick=()=>{stop();if(audio.paused)audio.play().catch(()=>btn.textContent='음악을 재생할 수 없습니다');else{wrap.wanted=false;audio.pause()}};
  const next=wrap.querySelector('[data-next]');if(next)next.onclick=()=>{stop();load(at+1);play()};
  document.body.appendChild(wrap);
  if(resume){audio.preload='metadata';audio.addEventListener('loadedmetadata',()=>{if(keep.time<audio.duration)audio.currentTime=keep.time},{once:true});audio.load()}
  wrap.wanted=resume?!!keep.playing:!!m.auto;
  if(wrap.wanted)audio.play().catch(()=>{for(const t of ['pointerdown','keydown'])addEventListener(t,first,true)})}
addEventListener('pagehide',()=>{const w=document.querySelector('[data-music]'),a=w?.querySelector('audio');if(!a||isPreview())return;try{sessionStorage.setItem('bvMusic',JSON.stringify({src:a.dataset.path,time:a.currentTime,playing:!!w.wanted,volume:a.volume}))}catch(_){}});
const baseRenderHomeMusic=renderHome;
renderHome=function(data){baseRenderHomeMusic(data);if(data)musicPlayer(data.page?.music)};
const baseRenderDetailMusic=renderDetail;
renderDetail=function(data,id){baseRenderDetailMusic(data,id);const p=data?.programs?.[id];musicPlayer(p&&p.visible!==false?(p.music||(data.page?.music?.all?data.page.music:null)):null)};

// 상세 페이지: 눈에 띄는 안내 띠 (프로그램의 notice 값)
const baseRenderDetailNotice=renderDetail;
renderDetail=function(data,id){baseRenderDetailNotice(data,id);document.querySelector('[data-notice]')?.remove();
  const p=data?.programs?.[id],title=document.querySelector('[data-name]');if(!p||p.visible===false||!p.notice||!title)return;
  const n=document.createElement('div');n.dataset.notice='';n.textContent=p.notice;
  n.style.cssText='display:table;margin:14px auto;padding:12px 26px;border-radius:99px;background:#ffd23f;color:#1a1200;font-size:clamp(18px,5vw,24px);font-weight:900;line-height:1.4;text-align:center;white-space:pre-line';
  title.after(n)};

// 상세 페이지: 대표 기능 강조 띠 (프로그램의 highlight 값)
const baseRenderDetailHighlight=renderDetail;
renderDetail=function(data,id){baseRenderDetailHighlight(data,id);document.querySelector('[data-highlight]')?.remove();
  const p=data?.programs?.[id],title=document.querySelector('[data-name]');if(!p||p.visible===false||!p.highlight||!title)return;
  const h=document.createElement('div');h.dataset.highlight='';h.textContent=p.highlight;
  h.style.cssText='display:table;margin:0 auto 14px;padding:12px 26px;border-radius:99px;background:linear-gradient(90deg,#7de3f4,#779cff);color:#07101c;font-size:clamp(17px,4.6vw,22px);font-weight:900;line-height:1.4;text-align:center;white-space:pre-line';
  (document.querySelector('[data-notice]')||title).after(h)};

/* 상세 페이지: 안내 문구 단어 단위 줄바꿈 */
document.head.insertAdjacentHTML('beforeend','<style>[data-notice],[data-highlight]{word-break:keep-all}</style>');

/* 상세 페이지: 넓은 화면에서는 옆으로 펼치기 */
if(document.querySelector('.footer a[href="index.html"]'))document.head.insertAdjacentHTML('beforeend','<style>@media(min-width:900px){.wrap{width:min(1400px,calc(100% - 64px))}.detail-grid{max-width:none!important}.flow{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;align-items:stretch}.flow>h2,.flow>.flow-note{grid-column:1/-1}.flow>.flow-arrow,.flow>div:not([class]){display:none}.flow>.flow-step{margin:0}}</style>');

/* 상세 페이지: 유튜브는 작은 썸네일, 누르면 새 창에서 재생 */
function ytCard(id,title){return `<div style="width:min(300px,100%)">${title?`<h3 style="text-align:center;margin:0 0 8px">${escapeHtml(title)}</h3>`:''}<a class="ytc" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener" aria-label="${escapeHtml(title||'설명 영상')} 새 창에서 재생"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy"><span>▶</span></a></div>`}
if(document.querySelector('.footer a[href="index.html"]')){
  document.head.insertAdjacentHTML('beforeend','<style>.ytc{display:block;position:relative;max-width:300px;margin:0 auto;border-radius:14px;overflow:hidden;border:1px solid #253247}.ytc img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}.ytc span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:54px;height:38px;border-radius:10px;background:#e62117;color:#fff;font-size:18px;line-height:38px;text-align:center}</style>');
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a.ytc');if(!a)return;const w=window.open(a.href,'bvvideo','width=960,height=620');if(w){w.opener=null;e.preventDefault()}});
  const baseRenderDetailYt=renderDetail;
  renderDetail=function(data,id){baseRenderDetailYt(data,id);const p=data?.programs?.[id];
    const box=document.querySelector('[data-video]');
    if(box&&p){const list=[{title:p.videoTitle,url:p.youtube},...(p.moreVideos||[])].filter(v=>ytId(v.url));box.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;gap:24px;margin:0 auto 36px';box.innerHTML=list.map(v=>ytCard(ytId(v.url),v.title)).join('')}
    document.querySelectorAll('.page-block:not(.page-pip):not(.page-isbg) iframe[src*="youtube-nocookie.com/embed/"]').forEach(f=>{const m=f.src.match(/embed\/([\w-]{11})/);if(m&&!f.src.includes('autoplay=1')){const t=document.createElement('div');t.style.cssText='display:flex;justify-content:center';t.innerHTML=ytCard(m[1],'');f.replaceWith(t)}})};
}

/* 상세 페이지: PC에서는 두 칸 배치 */
if(document.querySelector('.footer a[href="index.html"]'))document.head.insertAdjacentHTML('beforeend','<style>@media(min-width:1000px){.wrap{width:min(1600px,calc(100% - 48px))}main.wrap{column-count:2;column-gap:20px}main.wrap>.subhero,main.wrap>[data-video],main.wrap>.detail-grid,main.wrap>[data-gallery]{column-span:all}main.wrap>.subhero{padding:24px 20px;margin-bottom:20px}main.wrap>.subhero .symbol{width:90px;height:90px}main.wrap>.detail-grid{grid-template-columns:1fr 1fr!important;padding-bottom:20px}main.wrap>.page-block:not(.page-pip):not(.page-isbg){break-inside:avoid;display:inline-block;width:100%;margin:0 0 24px!important}}</style>');

/* 카카오톡·삼성 인터넷으로 들어오면 크롬으로 넘겨 줍니다 */
(function(){
  const ua=navigator.userAgent,kakao=/KAKAOTALK/i.test(ua),android=/Android/i.test(ua),samsung=/SamsungBrowser/i.test(ua);
  if(!(kakao||(android&&samsung&&/bv-player/.test(location.search+location.pathname)))||location.pathname.endsWith('admin.html'))return;
  const outer='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href);
  const chrome='intent://'+location.host+location.pathname+location.search+'#Intent;scheme=https;package=com.android.chrome;end';
  const btn='display:inline-block;margin-top:8px;padding:10px 18px;border-radius:999px;background:#1a1200;color:#fff;text-decoration:none';
  const head=kakao?'카카오톡에서는 다운로드가 되지 않습니다.':'삼성 인터넷에서는 홈 화면에 아이콘이 안 생길 수 있습니다.';
  const link=android?`<a href="${chrome}" style="${btn}">크롬으로 열기</a>`+(kakao?`<br><a href="${outer}" style="display:inline-block;margin-top:8px;font-size:13px;color:#1a1200">크롬이 없으면 여기를 누르세요</a>`:''):`<a href="${outer}" style="${btn}">인터넷 브라우저로 열기</a>`;
  document.body.insertAdjacentHTML('afterbegin',`<div style="position:sticky;top:0;z-index:9999;background:#ffd33d;color:#1a1200;text-align:center;padding:12px;font-weight:800;line-height:1.5;word-break:keep-all">${head}<br>${link}</div>`);
})();

/* BV KOREA 옆 주소 복사 버튼 */
(function(){
  const brand=document.querySelector('.topbar .brand');if(!brand)return;
  const b=document.createElement('button');b.type='button';b.textContent='🔗 주소 복사';b.setAttribute('data-copy-url','');
  b.style.cssText='margin:0 auto 0 12px;padding:6px 12px;border-radius:999px;border:1px solid #3a4a66;background:#172033;color:#edf3fb;font-size:12px;font-weight:700;letter-spacing:0;cursor:pointer;white-space:nowrap;vertical-align:middle';
  b.onclick=async()=>{const u='https://syoa12345-beep.github.io/BV-KOREA-Website/';try{await navigator.clipboard.writeText(u)}catch(e){const t=document.createElement('textarea');t.value=u;document.body.appendChild(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok){prompt('아래 주소를 길게 눌러 복사하세요',u);return}}b.textContent='✔ 복사됨';setTimeout(()=>b.textContent='🔗 주소 복사',1500)};
  brand.insertAdjacentElement('afterend',b);
  b.style.marginRight='0';
  const r=document.createElement('button');r.type='button';r.textContent='QR';r.setAttribute('data-qr','');r.setAttribute('aria-label','홈페이지 QR 코드 보기');
  r.style.cssText=b.style.cssText;r.style.marginLeft='6px';r.style.marginRight='auto';
  r.onclick=()=>{const o=document.createElement('div');o.setAttribute('data-qr-box','');o.style.cssText='position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;font-weight:800;text-align:center;cursor:pointer';o.innerHTML='<img src="https://syoa12345-beep.github.io/BV-KOREA-Website/assets/share/qr.png" alt="BV KOREA 홈페이지 QR 코드" style="width:min(320px,80vw);border-radius:14px;background:#fff"><div>휴대폰 카메라로 찍으면 BV KOREA 홈페이지가 열립니다</div><div style="font-size:13px;opacity:.7">화면을 누르면 닫힙니다</div>';o.onclick=()=>o.remove();document.body.appendChild(o)};
  b.insertAdjacentElement('afterend',r);
})();
/* 휴대폰에서 윗줄 글자가 두 줄로 꺾이지 않게 */
document.head.insertAdjacentHTML('beforeend','<style>.topbar{flex-wrap:wrap;row-gap:8px}.topbar .brand,.topbar nav,.topbar nav a{white-space:nowrap}@media(max-width:520px){.topbar nav{width:100%;justify-content:flex-end}}</style>');

/* 회원전용 · 구독자 전용 배지 (프로그램의 badge 값) */
const BADGE_SHAPES=[['pill','둥근 모양'],['ribbon','리본 모양'],['seal','동그란 도장']];
const badgeShape=v=>BADGE_SHAPES.some(x=>x[0]===v)?v:'pill';
const BADGE_SPOTS=[['rt','오른쪽 위'],['lt','왼쪽 위 모서리'],['ct','위 가운데'],['rb','오른쪽 아래'],['cb','아래 가운데']];
const badgeAt=v=>BADGE_SPOTS.some(x=>x[0]===v)?v:'rt';
function badgeMark(text,shape){const el=document.createElement('span');el.className='bv-badge '+badgeShape(shape);el.textContent=text;return el}
const baseRenderHomeBadge=renderHome;
renderHome=function(data){baseRenderHomeBadge(data);if(!data)return;const cards=document.querySelectorAll('#programCards .program-card');sortedPrograms(data,false).forEach(([,p],i)=>{if(p.badge&&cards[i]){cards[i].classList.add('has-badge');const m=badgeMark(p.badge,p.badgeShape);m.classList.add('at-'+badgeAt(p.badgeAt));cards[i].appendChild(m)}})};
const baseRenderDetailBadge=renderDetail;
renderDetail=function(data,id){baseRenderDetailBadge(data,id);document.querySelectorAll('.subhero>.bv-badge').forEach(x=>x.remove());const p=data?.programs?.[id],h=document.querySelector('.subhero [data-name]');if(p&&p.visible!==false&&p.badge&&h)h.before(badgeMark(p.badge,p.badgeShape))};

var PKCSS='#pk{position:fixed;right:24px;bottom:24px;width:120px;z-index:9999;cursor:pointer;user-select:none}\n#pk svg{width:100%;display:block;overflow:visible;animation:pkf 3s ease-in-out infinite}\n#pk .eyes{animation:pkl 7s ease-in-out infinite}\n#pk .eye{transform-box:fill-box;transform-origin:center;animation:pkb 4.5s infinite}\n#pk .rb{transform-box:fill-box;transform-origin:center;animation:pkr 2.4s ease-in-out infinite}\n#pk .sh{animation:pks 3s ease-in-out infinite;transform-box:fill-box;transform-origin:center}\n#pkt{position:absolute;right:50%;bottom:112%;transform:translateX(35%);width:210px;background:#fff;color:#3a1030;border:2px solid #ff7ab8;border-radius:16px;padding:10px 12px;font-size:14px;line-height:1.5;box-shadow:0 4px 14px rgba(0,0,0,.12)}\n#pkt:after{content:"";position:absolute;right:46px;bottom:-9px;width:14px;height:14px;background:#fff;border-right:2px solid #ff7ab8;border-bottom:2px solid #ff7ab8;transform:rotate(45deg)}\n#pk.off #pkt{display:none}\n@keyframes pkf{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}\n@keyframes pks{0%,100%{transform:scale(1)}50%{transform:scale(.86)}}\n@keyframes pkb{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}\n@keyframes pkl{0%,20%{transform:translate(0,0)}30%,45%{transform:translate(-2.5px,0)}55%,70%{transform:translate(2.5px,0)}80%,100%{transform:translate(0,0)}}\n@keyframes pkr{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}\n@media (prefers-reduced-motion:reduce){#pk *{animation:none!important}}\n@media(max-width:600px){#pk{width:84px;right:10px;bottom:10px}#pkt{width:170px;font-size:13px}}\n';
var PKHTML='<div id="pk" title="분홍이">\n  <div id="pkt">안녕하세요, BV korea 안내양 분홍이예요 🎀</div>\n  <svg viewBox="-14 -18 74 80" role="img" aria-label="분홍이">\n    <ellipse class="sh" cx="23" cy="56" rx="19" ry="3" fill="#000" opacity=".12"/>\n    <rect x="0" y="0" width="46" height="44" rx="15" fill="#ff7ab8" stroke="#d94f93" stroke-width="1.2"/>\n    <rect x="6" y="4" width="18" height="4" rx="2" fill="#fff" opacity=".28"/>\n    <ellipse cx="8" cy="32" rx="4.6" ry="2.8" fill="#ff5a8c" opacity=".47"/>\n    <ellipse cx="38" cy="32" rx="4.6" ry="2.8" fill="#ff5a8c" opacity=".47"/>\n    <g class="eyes">\n      <ellipse class="eye" cx="14.5" cy="23" rx="4.4" ry="8" fill="#3a1030"/>\n      <ellipse class="eye" cx="31.5" cy="23" rx="4.4" ry="8" fill="#3a1030"/>\n      <g stroke="#3a1030" stroke-width="1.6" stroke-linecap="round">\n        <path d="M12 16L8 13M10.7 19L6.5 17.5"/><path d="M34 16L38 13M35.3 19L39.5 17.5"/>\n      </g>\n    </g>\n    <g class="rb"><g fill="#e8294f">\n      <path d="M36 1Q49 -11 48 0Q48 10 36 1Z"/><path d="M36 1Q23 -11 24 0Q24 10 36 1Z"/>\n      <circle cx="36" cy="1" r="3.4"/></g></g>\n  </svg>\n</div>';
/* 분홍이 안내양 (모든 홈페이지 화면, 관리자 화면 제외) */
(function(){const place=(el,m,fixedY)=>{if(m&&m.mode==='page'){el.style.position=fixedY===undefined?'absolute':'fixed';el.style.right='auto';el.style.bottom='auto';el.style.left=m.x+'%';el.style.top=(fixedY===undefined?m.y:fixedY)+'px'}else if(m&&typeof m.r==='number'){el.style.right=m.r+'vw';el.style.bottom=m.b+'vh'}if(m&&m.s)el.style.width='min('+m.s+'px,34vw)'};const mk=()=>{const w=document.createElement('div');w.innerHTML=PKHTML;return w.firstElementChild};window.BV_PK={css:PKCSS,make:mk,place};if(/admin/.test(location.pathname)||document.getElementById('pk'))return;const go=()=>{const s=document.createElement('style');s.textContent=PKCSS;document.head.appendChild(s);const k=mk();document.body.appendChild(k);k.onclick=()=>k.classList.toggle('off');fetch('site-data.json',{cache:'no-store'}).then(r=>r.json()).then(d=>place(k,d.page&&d.page.mascot)).catch(()=>{})};document.body?go():addEventListener('DOMContentLoaded',go)})();
