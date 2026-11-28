const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY='youcom_store_v1', PASS='youcom_admin_pass_v1';
const statuses=['Новый заказ','Подтверждён','Собирается','Передан в доставку','В пути','Прибыл в город','Готов к получению','Доставка перенесена','Получен','Отменён'];
const seed=[
{id:'p1',title:'Футболка YOUCOM',category:'Одежда',price:799,description:'Фирменная футболка YOUCOM. Размер и наличие уточняются после заказа.',image:''},
{id:'p2',title:'Аксессуар YOUCOM',category:'Аксессуары',price:299,description:'Фирменный аксессуар. Подробности можно уточнить у магазина.',image:''},
{id:'p3',title:'Подарочный набор',category:'Другое',price:499,description:'Небольшой набор в стиле YOUCOM.',image:''}
];
let db=load(),cart=[],favorites=JSON.parse(localStorage.getItem('youcom_favorites_v1')||'[]'),category='Все',lastOrder='';
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{products:seed,orders:[]}}catch{return{products:seed,orders:[]}}}
function save(){localStorage.setItem(KEY,JSON.stringify(db))}
function money(n){return Number(n).toLocaleString('ru-RU')+' ₽'}
function open(id){$('#'+id).classList.remove('hidden')}
function close(id){$('#'+id).classList.add('hidden')}
$$('[data-close]').forEach(b=>b.onclick=()=>close(b.dataset.close));
$$('.overlay').forEach(o=>o.addEventListener('click',e=>{if(e.target===o)close(o.id)}));
function renderProducts(){
 let q=$('#searchInput').value.toLowerCase(),sort=$('#sortSelect').value;
 let list=db.products.filter(p=>(category==='Все'||p.category===category)&&(`${p.title} ${p.description}`.toLowerCase().includes(q)));
 if(sort==='cheap')list.sort((a,b)=>a.price-b.price);if(sort==='expensive')list.sort((a,b)=>b.price-a.price);
 $('#products').innerHTML=list.map(p=>`<article class="product"><button class="favorite-btn ${favorites.includes(p.id)?'is-favorite':''}" data-favorite="${p.id}" aria-label="Добавить в избранное">${favorites.includes(p.id)?'♥':'♡'}</button><div class="product-image">${p.image?`<img src="${esc(p.image)}" alt="${esc(p.title)}" onerror="this.remove()">`:`<div class="product-placeholder">YOUCOM</div>`}</div><div class="product-info"><span class="product-cat">${esc(p.category)}</span><h3>${esc(p.title)}</h3><p>${esc(p.description||'')}</p><div class="product-bottom"><b class="price">${money(p.price)}</b><button class="add-btn" data-add="${p.id}">В корзину +</button></div></div></article>`).join('');
 $('#emptyProducts').classList.toggle('hidden',list.length>0);
 $$('[data-add]').forEach(b=>b.onclick=()=>{let p=db.products.find(x=>x.id===b.dataset.add);cart.push(p.id);renderCart();b.textContent='Добавлено ✓';setTimeout(()=>b.textContent='В корзину +',900)});
 $$('[data-favorite]').forEach(b=>b.onclick=()=>toggleFavorite(b.dataset.favorite));
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toggleFavorite(id){
 favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];
 localStorage.setItem('youcom_favorites_v1',JSON.stringify(favorites));
 renderProducts();renderFavorites();
}
function renderFavorites(){
 favorites=favorites.filter(id=>db.products.some(p=>p.id===id));
 localStorage.setItem('youcom_favorites_v1',JSON.stringify(favorites));
 $('#favoriteCount').textContent=favorites.length;
 let list=favorites.map(id=>db.products.find(p=>p.id===id)).filter(Boolean);
 $('#favoriteProducts').innerHTML=list.map(p=>`<article class="product"><button class="favorite-btn is-favorite" data-unfavorite="${p.id}" aria-label="Убрать из избранного">♥</button><div class="product-image">${p.image?`<img src="${esc(p.image)}" alt="${esc(p.title)}" onerror="this.remove()">`:`<div class="product-placeholder">YOUCOM</div>`}</div><div class="product-info"><span class="product-cat">${esc(p.category)}</span><h3>${esc(p.title)}</h3><p>${esc(p.description||'')}</p><div class="product-bottom"><b class="price">${money(p.price)}</b><button class="add-btn" data-fav-add="${p.id}">В корзину +</button></div></div></article>`).join('');
 $('#emptyFavorites').classList.toggle('hidden',list.length>0);
 $$('[data-unfavorite]').forEach(b=>b.onclick=()=>toggleFavorite(b.dataset.unfavorite));
 $$('[data-fav-add]').forEach(b=>b.onclick=()=>{cart.push(b.dataset.favAdd);renderCart();b.textContent='Добавлено ✓';});
}
$('#favoritesOpen').onclick=()=>{$('#favoritesDrawer').classList.remove('hidden');renderFavorites();$('#favoritesDrawer').scrollIntoView({behavior:'smooth',block:'center'});};
$('#favoritesClose').onclick=()=>$('#favoritesDrawer').classList.add('hidden');
function renderCart(){
 $('#cartCount').textContent=cart.length;
 let counts={};cart.forEach(id=>counts[id]=(counts[id]||0)+1);
 let rows=Object.entries(counts).map(([id,n])=>{let p=db.products.find(x=>x.id===id);return p?`<div class="cart-line"><span>${esc(p.title)} × ${n}</span><b>${money(p.price*n)}</b><button data-remove="${id}">Убрать</button></div>`:''}).join('');
 $('#cartItems').innerHTML=rows||'<p class="muted">Корзина пока пуста.</p>';
 $('#cartTotal').textContent=money(cart.reduce((s,id)=>s+(db.products.find(p=>p.id===id)?.price||0),0));
 $$('[data-remove]').forEach(b=>b.onclick=()=>{cart.splice(cart.indexOf(b.dataset.remove),1);renderCart()});
 $('#checkoutStart').disabled=!cart.length;
}
$('#cartOpen').onclick=()=>{renderCart();open('cartModal')};
$('#checkoutStart').onclick=()=>{if(cart.length){close('cartModal');open('checkoutModal')}};
$('#searchInput').oninput=renderProducts;$('#sortSelect').onchange=renderProducts;
$$('.chip').forEach(b=>b.onclick=()=>{$$('.chip').forEach(x=>x.classList.remove('active'));b.classList.add('active');category=b.dataset.category;renderProducts()});
$('#checkoutForm').onsubmit=e=>{
 e.preventDefault();let f=new FormData(e.target),items=cart.map(id=>db.products.find(p=>p.id===id)).filter(Boolean);
 if(!items.length)return;
 let id='YC-'+Math.random().toString(36).slice(2,8).toUpperCase(),now=new Date().toISOString();
 let order={id,created:now,name:f.get('name').trim(),phone:f.get('phone').trim(),city:f.get('city').trim(),pickup:f.get('pickup').trim(),comment:f.get('comment').trim(),items:items.map(p=>({title:p.title,price:p.price})),total:items.reduce((s,p)=>s+p.price,0),status:statuses[0],history:[{status:statuses[0],date:now,note:'Заказ создан'}]};
 db.orders.unshift(order);save();lastOrder=id;cart=[];renderCart();e.target.reset();close('checkoutModal');$('#successOrderId').textContent=id;open('successModal');
};
$('#successDone').onclick=()=>{close('successModal');$('#trackId').value=lastOrder;track()};
function track(){
 let id=$('#trackId').value.trim().toUpperCase(),o=db.orders.find(x=>x.id.toUpperCase()===id);
 $('#trackResult').innerHTML=o?`<div class="order-card"><div class="order-top"><b>${esc(o.id)}</b><span class="status-pill">${esc(o.status)}</span></div><p>Товар: ${o.items.map(x=>esc(x.title)).join(', ')}</p><p>Город: ${esc(o.city)} · Пункт Ozon: ${esc(o.pickup)}</p>${o.deliveryDate?`<p>Новая дата доставки: <b>${esc(o.deliveryDate)}</b></p>`:''}<div class="timeline">${o.history.map(h=>`<div><b>${esc(h.status)}</b><br>${new Date(h.date).toLocaleString('ru-RU')} ${h.note?'— '+esc(h.note):''}</div>`).join('')}</div></div>`:'<p class="muted">Заказ не найден в этой версии магазина. Проверь номер или обратись в магазин.</p>';
}
$('#trackBtn').onclick=track;$('#trackId').addEventListener('keydown',e=>{if(e.key==='Enter')track()});
function adminAccess(){
 $('#passwordLabel').classList.toggle('hidden',!!localStorage.getItem(PASS));
 $('#passwordConfirmLabel').classList.toggle('hidden',!!localStorage.getItem(PASS));
 $('#loginSubmit').textContent=localStorage.getItem(PASS)?'Войти':'Создать пароль и войти';
 open('adminLogin');
}
$('#adminOpen').onclick=adminAccess;$('#footerAdmin').onclick=adminAccess;
$('#adminLoginForm').onsubmit=e=>{
 e.preventDefault();let p=$('#adminPassword').value,existing=localStorage.getItem(PASS);
 if(!existing){if(p.length<10||p!==$('#adminPasswordConfirm').value){alert('Пароли должны совпадать и содержать не менее 10 символов.');return}localStorage.setItem(PASS,p)}
 else if(p!==existing){alert('Неверный пароль.');return}
 e.target.reset();close('adminLogin');renderAdmin();open('adminPanel');
};
$('#adminLogout').onclick=()=>close('adminPanel');
$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');$$('.tab-content').forEach(x=>x.classList.add('hidden'));$('#'+b.dataset.tab).classList.remove('hidden')});
function renderAdmin(){
 $('#ordersBadge').textContent=db.orders.length;
 $('#adminOrders').innerHTML=db.orders.length?db.orders.map(o=>`<article class="order-card"><div class="order-top"><div><b>${esc(o.id)}</b><h3>${esc(o.name)} · ${esc(o.phone)}</h3></div><span class="status-pill">${esc(o.status)}</span></div><p>${o.items.map(x=>esc(x.title)).join(', ')} · <b>${money(o.total)}</b></p><p>Город: ${esc(o.city)} · Пункт Ozon: ${esc(o.pickup)}</p><p>Комментарий: ${esc(o.comment||'—')}</p><div class="order-controls"><select data-status="${o.id}">${statuses.map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join('')}</select><input type="date" data-date="${o.id}" value="${esc(o.deliveryDate||'')}"><input placeholder="Комментарий к статусу" data-note="${o.id}"><button class="add-btn" data-saveorder="${o.id}">Сохранить</button></div></article>`).join(''):'<div class="empty-admin">Новых заказов пока нет.</div>';
 $$('[data-saveorder]').forEach(b=>b.onclick=()=>{let o=db.orders.find(x=>x.id===b.dataset.saveorder),s=$(`[data-status="${o.id}"]`).value,d=$(`[data-date="${o.id}"]`).value,n=$(`[data-note="${o.id}"]`).value.trim(),now=new Date().toISOString();o.status=s;o.deliveryDate=d;if(!o.history)o.history=[];o.history.unshift({status:s,date:now,note:n||(d?'Дата доставки обновлена':'')});save();renderAdmin();});
 $('#adminProducts').innerHTML=db.products.map(p=>`<div class="admin-product"><span><b>${esc(p.title)}</b> · ${money(p.price)}</span><button data-deleteproduct="${p.id}">Удалить</button></div>`).join('');
 $$('[data-deleteproduct]').forEach(b=>b.onclick=()=>{if(confirm('Удалить товар?')){db.products=db.products.filter(p=>p.id!==b.dataset.deleteproduct);save();renderProducts();renderAdmin()}});
}
$('#productForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),p={id:'p'+Date.now(),title:f.get('title').trim(),category:f.get('category'),price:Number(f.get('price')),description:f.get('description').trim(),image:f.get('image').trim()};db.products.unshift(p);save();e.target.reset();renderProducts();renderAdmin();alert('Товар добавлен в каталог.')};
renderProducts();renderCart();renderFavorites();