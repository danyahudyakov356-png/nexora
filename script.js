const $ = (s) => document.querySelector(s);
const menuToggle = $('#menuToggle');
const nav = $('#mainNav');
menuToggle.addEventListener('click', () => nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

const backdrop = $('#modalBackdrop');
const form = $('#collabForm');
const toast = $('#toast');
let toastTimer;
function notify(message){
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.classList.remove('show'), 3300);
}
function openModal(){
  backdrop.classList.add('show');
  backdrop.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
}
function closeModal(){
  backdrop.classList.remove('show');
  backdrop.setAttribute('aria-hidden','true');
  document.body.style.overflow='';
}
['#openCollab','#openCollab2','#openCollab3','#openProject'].forEach(id=>{
  const el=$(id); if(el) el.addEventListener('click', openModal);
});
$('#closeModal').addEventListener('click', closeModal);
backdrop.addEventListener('click', e=>{if(e.target===backdrop) closeModal();});
document.addEventListener('keydown', e=>{if(e.key==='Escape') closeModal();});

const STORAGE_KEY='nexora_collab_proposals_v1';
function loadItems(){
  try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]')}catch{return []}
}
function saveItems(items){localStorage.setItem(STORAGE_KEY,JSON.stringify(items))}
function safeUrl(value){
  try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u.href:null}catch{return null}
}
function platformIcon(platform){
  return ({Telegram:'➤',YouTube:'▶',VK:'ᴠκ',Сайт:'⌘',Другое:'✦'})[platform]||'✦';
}
function renderItems(){
  const grid=$('#collabGrid');
  const search=$('#collabSearch').value.trim().toLowerCase();
  const filter=$('#collabFilter').value;
  const items=loadItems().filter(x=>(filter==='all'||x.platform===filter) &&
    (x.name.toLowerCase().includes(search)||x.description.toLowerCase().includes(search)||x.category.toLowerCase().includes(search)));
  grid.innerHTML='';
  if(!items.length){
    grid.innerHTML='<article class="collab-placeholder"><div class="placeholder-icon">＋</div><b>Пока нет предложений в этом списке</b><p>Предложите публичный проект или измените фильтр.</p><button class="text-button" id="emptyAdd">Добавить партнёра ↗</button></article>';
    $('#emptyAdd').addEventListener('click',openModal);
    return;
  }
  items.forEach(item=>{
    const card=document.createElement('article'); card.className='collab-card';
    const top=document.createElement('div');top.className='collab-card-top';
    const avatar=document.createElement('div');avatar.className='collab-avatar';
    const iconUrl=item.icon? safeUrl(item.icon):null;
    if(iconUrl){const img=document.createElement('img');img.src=iconUrl;img.alt='';img.onerror=()=>{avatar.textContent=platformIcon(item.platform)};avatar.append(img)}
    else avatar.textContent=platformIcon(item.platform);
    const info=document.createElement('div');
    const title=document.createElement('h4');title.textContent=item.name;
    const meta=document.createElement('div');meta.className='collab-meta';meta.textContent=item.platform+' · '+item.category+' · Предложено';
    info.append(title,meta);top.append(avatar,info);
    const desc=document.createElement('p');desc.textContent=item.description||'Публичный проект, предложенный для возможного сотрудничества.';
    const link=document.createElement('a');link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Открыть канал или сайт ↗';
    card.append(top,desc,link);grid.append(card);
  });
}
form.addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(form);
  const url=safeUrl(String(data.get('url')||''));
  const iconRaw=String(data.get('icon')||'').trim();
  const icon=iconRaw?safeUrl(iconRaw):'';
  if(!url){notify('Проверь ссылку: нужен адрес, начинающийся с https://');return}
  if(iconRaw&&!icon){notify('Ссылка на иконку выглядит некорректно.');return}
  const items=loadItems();
  items.unshift({
    id:Date.now(),name:String(data.get('name')).trim(),platform:String(data.get('platform')),
    category:String(data.get('category')),url,icon:icon||'',
    description:String(data.get('description')||'').trim()
  });
  saveItems(items);
  form.reset();closeModal();renderItems();
  notify('Предложение сохранено в этом браузере.');
});
$('#collabSearch').addEventListener('input',renderItems);
$('#collabFilter').addEventListener('change',renderItems);
renderItems();
