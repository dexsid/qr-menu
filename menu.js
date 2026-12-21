'use strict';
const one=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const format=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₸';
const icon=id=>'<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>';
const isMobile=()=>matchMedia('(max-width:760px)').matches;
const menu=one('#navigation'), opener=one('.nav-toggle');
function toggle(open){
  menu.classList.toggle('open',open);
  opener.setAttribute('aria-expanded',String(open));
  opener.setAttribute('aria-label',open?'Закрыть меню':'Меню сайта');
}
opener.onclick=()=>toggle(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!opener.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.classList.contains('open')){toggle(false);opener.focus()}
});
const consentKey='qr-menu:ss:v1:allow', statKey='qr-menu:ss:v1:stats';
const consent=one('#consent');
function read(key){try{return localStorage.getItem(key)}catch{return null}}
let choice=read(consentKey);
function track(key){
  if(choice!=='yes')return;
  try{
    const stats=JSON.parse(read(statKey))||{};
    stats[key]=(Number.isSafeInteger(stats[key])?stats[key]:0)+1;
    localStorage.setItem(statKey,JSON.stringify(stats));
  }catch{}
}
one('#cookies').onclick=()=>{consent.hidden=false;one('[data-allow]').focus()};
all('[data-allow]').forEach(b=>b.onclick=()=>{
  choice=b.dataset.allow;
  try{
    localStorage.setItem(consentKey,choice);
    if(choice==='no') localStorage.removeItem(statKey);
  }catch{}
  consent.hidden=true;
  track('visits');
});
window.addEventListener('storage',e=>{if(e.key===consentKey||!e.key){choice=read(consentKey);consent.hidden=!!choice}});
window.addEventListener('pageshow',()=>{choice=read(consentKey);if(choice)consent.hidden=true});
window.addEventListener('error',()=>track('errors'));
window.addEventListener('unhandledrejection',()=>track('errors'));
track('visits');
if(!choice)window.addEventListener('scroll',function ask(){
  if(window.scrollY>one('.hero').offsetHeight*.85){
    if(!choice)consent.hidden=false;
    window.removeEventListener('scroll',ask);
  }
},{passive:true});
// The demo lives entirely in this tab. Copy to a separate order at checkout.
const live=one('#announce'), flow=one('#flow'), loc=one('#loc');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const ease='cubic-bezier(.2,.85,.27,1)';
const animations=new WeakMap();
function animate(el,frames,duration=260,options={}){
  if(!el||reduced.matches||!el.animate)return;
  animations.get(el)?.cancel();
  const animation=el.animate(frames,{duration,easing:ease,...options});
  animations.set(el,animation);
  return animation;
}
function swap(el,sign=1){
  animate(el,[{opacity:.18,transform:'translateY('+sign*7+'px)'},{opacity:1,transform:'translateY(0)'}],210);
}
function flight(photo){
  if(reduced.matches)return;
  const from=photo.getBoundingClientRect(), to=one('.phone-bag').getBoundingClientRect();
  if(from.bottom<0||to.top>innerHeight+30||!from.width)return;
  const token=new Image(42,42);token.src=photo.src;token.alt='';token.className='flying-item';
  document.body.append(token);
  const fx=from.left+from.width/2-21,fy=from.top+from.height/2-21;
  const dx=to.left+to.width*.23-21,dy=to.top+to.height/2-21;
  const at=(x,y,size)=>'translate('+x+'px,'+y+'px) scale('+size+')';
  const a=animate(token,[
    {transform:at(fx,fy,.9),opacity:.85},
    {transform:at(fx+(dx-fx)*.55+37,fy-19,1),opacity:1,offset:.32},
    {transform:at(dx,dy,.4),opacity:0}
  ],460,{easing:'cubic-bezier(.42,0,.47,1)'});
  if(a){a.onfinish=a.oncancel=()=>token.remove()}else token.remove();
}
function ensurePhoto(frame){
  for(const tag of frame.querySelectorAll('[data-src]')){
    if(tag.tagName==='SOURCE')tag.srcset=tag.dataset.src;else tag.src=tag.dataset.src;
    delete tag.dataset.src;
  }
  return frame.querySelector('img');
}
let skinRequest=0;
let standPersonalized=false;
one('.stand-themes')?.addEventListener('change',e=>{if(e.isTrusted)standPersonalized=true});
async function chooseSkin(b){
  const key=b.dataset.skin,id=++skinRequest;
  const frame=one('[data-frame="'+key+'"]');
  all('[data-skin]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  const photo=ensurePhoto(frame);
  if(!photo.complete){
    try{await photo.decode()}catch{/* Keep the previous scene on a network error. */}
  }
  if(id!==skinRequest)return;
  if(!photo.naturalWidth){
    all('[data-skin]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.skin===document.documentElement.dataset.palette));
    live.textContent='Фото не загрузилось. Проверьте интернет и повторите.';return;
  }
  if(key===document.documentElement.dataset.palette)return;
  const matching=one('input[name="stand-theme"][value="'+key+'"]');
  if(matching&&!standPersonalized){
    matching.checked=true;
    matching.dispatchEvent(new Event('change',{bubbles:true}));
  }
  document.documentElement.dataset.palette=key;
  one('meta[name="theme-color"]').content={night:'#0a1529',milk:'#fcf7ee',cherry:'#30111f'}[key];
  all('[data-frame]').forEach(x=>x.classList.toggle('visible',x===frame));
  animate(one('.device'),[{rotate:'0deg'},{rotate:'-3deg',offset:.46},{rotate:'0deg'}],560);
  animate(one('.signature path'),[{strokeDashoffset:'1'},{strokeDashoffset:'0'}],470);
  live.textContent='Выбрано оформление «'+b.textContent.trim()+'».';
}
all('[data-skin]').forEach(b=>{
  b.onclick=()=>chooseSkin(b);
  b.onpointerenter=e=>{if(e.pointerType==='mouse')ensurePhoto(one('[data-frame="'+b.dataset.skin+'"]'))};
});

const languages={
  ru:{names:['Авокадо-тост','Шакшука','Сырники','Капучино'],subtitle:'Завтраки весь день',table:'Стол 7',menu:'Меню',bag:'Мой заказ',add:'Добавить',less:'Убавить',close:'Закрыть',apply:'В заказ',replace:'Готово',remove:'Убрать',sizes:['240 г','310 г','230 г','250 мл'],
  info:['Хрустящий хлеб, мякоть авокадо, яйцо пашот и свежая зелень.','Два яйца в тёплом томатном соусе со сладким перцем и зеленью.','Творожные сырники со свежей клубникой и сметаной.','Двойной эспрессо с подогретым молоком и нежной пеной.']},
  kk:{names:['Авокадо тосты','Шакшука','Сырники','Капучино'],subtitle:'Күні бойы таңғы ас',table:'7-үстел',menu:'Мәзір',bag:'Тапсырыс',add:'Қосу',less:'Азайту',close:'Жабу',apply:'Қосу',replace:'Дайын',remove:'Алып тастау',sizes:['240 г','310 г','230 г','250 мл'],
  info:['Қытырлақ нан, авокадо, пашот жұмыртқасы және көк шөп.','Қызанақ тұздығы, тәтті бұрыш пен көк шөп қосылған екі жұмыртқа.','Балғын құлпынай мен қаймақ қосылған сүзбе құймағы.','Жылы сүт пен жұмсақ көбігі бар қос эспрессо.']},
  en:{names:['Avocado toast','Shakshuka','Cheese pancakes','Cappuccino'],subtitle:'All-day breakfast',table:'Table 7',menu:'Menu',bag:'My order',add:'Add',less:'Less',close:'Close',apply:'Add',replace:'Done',remove:'Remove',sizes:['240 g','310 g','230 g','250 ml'],
  info:['Toasted sourdough, avocado, a poached egg and fresh greens.','Two eggs in a warm tomato sauce with sweet pepper and herbs.','Cottage cheese pancakes with fresh strawberries and sour cream.','A double espresso topped with steamed milk and soft foam.']}
};
let t=languages.ru;
const products=all('.product').map((el,i)=>({
  el,i,price:Number(el.dataset.price),name:el.querySelector('b').textContent,
  photo:el.querySelector('img').getAttribute('src'),qty:Number(el.dataset.qty),active:true
}));
const total=lines=>lines.reduce((n,x)=>n+x.price*x.qty,0);
const basket=()=>products.filter(x=>x.qty>0&&x.active);
let phase=0,order=[],noteIndex=0;
const notes=['Без пожеланий','Принести всё вместе','Напиток подать первым','Без столовых приборов'];

function updatePhone(){
  const previous=one('[data-sum]').textContent;
  for(const x of products){
    const counter=x.el.querySelector('.counter');
    x.el.hidden=!x.active;
    counter.querySelector('span').textContent=x.qty;
    counter.firstElementChild.hidden=counter.querySelector('span').hidden=x.qty===0;
    counter.lastElementChild.disabled=x.qty>=9;
    counter.firstElementChild.setAttribute('aria-label',t.less+', '+t.names[x.i]+' ('+x.qty+')');
    counter.lastElementChild.setAttribute('aria-label',t.add+', '+t.names[x.i]+' ('+x.qty+')');
    x.el.querySelector('b').textContent=t.names[x.i];
    x.el.querySelector('small').textContent=format(x.price);
    x.el.querySelector('img').alt=t.names[x.i];
  }
  const sum=format(total(basket()));
  if(sum!==previous){
    one('[data-sum]').textContent=sum;
    if(phase===0)swap(one('[data-sum]'));
  }
}
loc.onchange=()=>{
  t=languages[loc.value]||languages.ru;
  one('.screen').lang=loc.value;
  one('.resto small').textContent=t.subtitle;one('.resto span').textContent=t.table;
  one('.foodhead b').textContent=t.menu;one('.phone-bag span').textContent=t.bag;
  updatePhone();swap(one('.dishes'));
};
function row(x,editable){
  const control='<div class="controls"><button data-unit="-1" data-item="'+x.i+'" aria-label="Убавить, '+x.name+'">'+icon('minus')+'</button><span>'+x.qty+'</span><button data-unit="1" data-item="'+x.i+'" aria-label="Добавить, '+x.name+'" '+(x.qty>=9?'disabled':'')+'>'+icon('plus')+'</button></div>';
  return '<div class="entry"><img alt="" src="'+x.photo+'" width="61" height="61"><div><b>'+x.name+'</b><small>'+(editable?'':x.qty+' × ')+format(x.price)+'</small></div>'+(editable?control:'<b>'+format(x.qty*x.price)+'</b>')+'</div>';
}
function renderReceipt(transition=false){
  all('[data-step]').forEach((el,i)=>{if(i===phase)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
  const items=phase===0?basket():order,amount=format(total(items));
  const label=['Гость','Администратор','Владелец'][phase];
  let html='<div class="role"><b>Saffron · '+label+'</b><span>Демо</span></div>';
  html+='<div class="ticket-head"><h3 tabindex="-1">'+['Мой заказ','Заказ № 1','Продажи'][phase]+'</h3><small>'+(phase===2?'Сегодня':'Стол 7')+'</small></div>';
  if(phase===2){
    html+='<div class="report"><div class="stamp">'+icon('tick')+'Оплата подтверждена</div><dl><dt>Выручка</dt><dd>'+amount+'</dd></dl><dl><dt>Оплачено заказов</dt><dd>1</dd></dl><dl><dt>Средний чек</dt><dd>'+amount+'</dd></dl><dl><dt>Порций</dt><dd>'+items.reduce((a,x)=>a+x.qty,0)+'</dd></dl></div><a class="btn hot" href="#contact">Обсудить подключение '+icon('ne')+'</a><button class="clear-btn" data-flow="reset">Пройти ещё раз</button>';
  }else if(!items.length){
    html+='<p class="zero">Корзина пуста. Выберите блюда на экране телефона в начале страницы.</p><a href="#top" class="btn ink">Выбрать блюда '+icon('ne')+'</a><button class="clear-btn" data-flow="reset">Вернуть пример завтрака</button>';
  }else{
    html+=items.map(x=>row(x,phase===0)).join('');
    if(!phase)html+='<label class="choices">Пожелание<select id="note-choice">'+notes.map((v,i)=>'<option value="'+i+'" '+(i===noteIndex?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
    else if(noteIndex)html+='<p class="kitchen-note">'+notes[noteIndex]+'</p>';
    html+='<div class="line-total">Итого<b>'+amount+'</b></div>';
    html+=phase===0?'<button class="btn hot" data-flow="send">Отправить заказ '+icon('forward')+'</button>':'<button class="btn hot" data-flow="pay">'+icon('tick')+' Подтвердить оплату</button><button class="clear-btn" data-flow="delete">Удалить демо-заказ</button>';
  }
  flow.innerHTML=html;
  if(transition){
    animate(flow,[{opacity:0,transform:'translateY(-15px) scale(.988)'},{opacity:1,transform:'translateY(0) scale(1)'}],330);
    animate(one('#receipt'),[{transform:'rotate(-1deg) scale(.97)'},{transform:'rotate(.4deg) scale(1.008)',offset:.6},{transform:'none'}],410);
    flow.querySelectorAll('.entry,.report dl').forEach((e,i)=>animate(e,[{transform:'translateY(12px)',opacity:.1},{transform:'none',opacity:1}],310,{delay:35+i*47,fill:'backwards'}));
    if(phase===2)animate(flow.querySelector('.stamp'),[{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)'}],400);
  }
}
function change(x,delta){
  if(!x?.active)return;
  x.qty=Math.max(0,Math.min(9,x.qty+delta));
  if(delta>0)track('adds');
  phase=0;order=[];
  updatePhone();renderReceipt();
  swap(flow.querySelector('.line-total b'),Math.sign(delta)||1);
  live.textContent=x.name+' — '+x.qty+'. Итого '+format(total(basket()));
}
all('[data-add]').forEach(b=>b.addEventListener('click',()=>{
  const x=products[Number(b.closest('.product').dataset.index)];
  const delta=Number(b.dataset.add);
  if(delta>0)flight(x.el.querySelector('img'));
  change(x,delta);
  if(b.hidden||b.disabled)b.parentElement.querySelector('button:not([hidden]):not(:disabled)')?.focus({preventScroll:true});
}));

const detail=one('#dishinfo');
let picked,portion;
function updateDetail(){
  one('#portion').value=String(portion);
  detail.querySelector('[data-choice="-1"]').disabled=portion<=(picked.qty?0:1);
  detail.querySelector('[data-choice="1"]').disabled=portion>=9;
  one('#apply-dish').textContent=portion?(picked.qty?t.replace:t.apply)+' · '+format(portion*picked.price):t.remove;
}
function preview(x){
  if(!x.active)return;
  picked=x;portion=x.qty||1;detail.lang=loc.value;
  one('#dish-picture').src=x.photo;
  one('#dish-title').textContent=t.names[x.i];one('#dish-size').textContent=t.sizes[x.i];one('#dish-detail').textContent=t.info[x.i];
  detail.querySelector('.close').setAttribute('aria-label',t.close);
  detail.querySelector('[data-choice="-1"]').setAttribute('aria-label',t.less);
  detail.querySelector('[data-choice="1"]').setAttribute('aria-label',t.add);
  updateDetail();detail.showModal();
  const old=x.el.querySelector('img').getBoundingClientRect(),current=detail.getBoundingClientRect();
  const dx=(old.x+old.width/2-current.x-current.width/2)*.16,dy=(old.y+old.height/2-current.y-current.height/2)*.16;
  animate(detail,[{transform:'translate('+dx+'px,'+dy+'px) scale(.92)',opacity:0},{transform:'none',opacity:1}],300);
}
products.forEach(x=>x.el.addEventListener('click',e=>{if(!e.target.closest('.counter'))preview(x)}));
detail.querySelector('.close').onclick=()=>detail.close();
detail.onclick=e=>{if(e.target===detail&&e.clientX&&(e.clientX<detail.getBoundingClientRect().left||e.clientX>detail.getBoundingClientRect().right||e.clientY<detail.getBoundingClientRect().top||e.clientY>detail.getBoundingClientRect().bottom))detail.close()};
all('[data-choice]').forEach(b=>b.onclick=()=>{portion=Math.min(9,Math.max(picked.qty?0:1,portion+Number(b.dataset.choice)));updateDetail();swap(one('#portion'))});
one('#apply-dish').onclick=()=>{
  detail.close();
  const delta=portion-picked.qty;
  if(delta>0)flight(picked.el.querySelector('img'));
  if(delta)change(picked,delta);
};
function reset(){
  phase=0;order=[];noteIndex=0;
  for(const x of products){x.qty=Number(x.el.dataset.qty);x.price=Number(x.el.dataset.price);x.active=true}
  makeStock();updatePhone();one('#note').textContent='В меню гостя все 4 позиции.';
}
function present(){
  renderReceipt(true);flow.querySelector('h3').focus({preventScroll:true});
  if(isMobile()||flow.getBoundingClientRect().top<0) one('.demo-board').scrollIntoView({block:'center'});
}
function makeStock(){
  one('#inventory').innerHTML=products.map(x=>'<div class="stock"><img loading="lazy" src="'+x.photo+'" alt="" width="50" height="50"><div><b>'+x.name+'</b><div class="cost"></div></div><button role="switch" data-stock="'+x.i+'" aria-label="'+x.name+' в меню" aria-checked="'+x.active+'"></button></div>').join('');
  products.forEach(x=>displayCost(x));
}
const cost=x=>all('#inventory .cost')[x.i];
function displayCost(x,focus=false){
  const container=cost(x);
  container.innerHTML='<button class="price-edit" data-price-edit="'+x.i+'" aria-label="'+format(x.price)+', изменить цену, '+x.name+'">'+format(x.price)+icon('pencil')+'</button>';
  if(focus)container.firstChild.focus({preventScroll:true});
}
function editPrice(x){
  const container=cost(x);
  container.innerHTML='<form novalidate><input type="text" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="Цена в тенге, '+x.name+'" value="'+x.price+'"><button aria-label="Сохранить цену" class="price-accept">'+icon('tick')+'</button><button aria-label="Отменить" type="button" class="price-accept">'+icon('dismiss')+'</button></form><small role="alert"></small>';
  const input=container.querySelector('input');
  input.focus({preventScroll:true});input.select();
  container.querySelector('[type=button]').onclick=()=>displayCost(x,true);
  container.querySelector('form').onkeydown=e=>{if(e.key==='Escape')displayCost(x,true)};
  container.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const val=input.value.trim();
    if(!/^[1-9][0-9]{0,5}$/.test(val)){
      container.querySelector('small').textContent='Введите целое число от 1 до 999 999 ₸.';
      input.setAttribute('aria-invalid','true');input.focus();return;
    }
    x.price=Number(val);displayCost(x,true);updatePhone();
    if(!phase)renderReceipt();
    one('#note').textContent=x.name+' теперь стоит '+format(x.price)+'.'+(phase?' Отправленный заказ сохранил прежнюю цену.':'');
    swap(cost(x));
  };
}
one('#inventory').addEventListener('click',e=>{
  const edit=e.target.closest('[data-price-edit]');
  if(edit){editPrice(products[Number(edit.dataset.priceEdit)]);return}
  const b=e.target.closest('[data-stock]');if(!b)return;
  const x=products[Number(b.dataset.stock)];
  if(x.active&&products.filter(x=>x.active).length===1){
    one('#note').textContent='Оставьте в примере хотя бы одно блюдо. Сначала включите другое блюдо.';return;
  }
  x.active=!x.active;
  if(!x.active)x.qty=0;
  one('#note').textContent=x.name+(x.active?' снова в меню гостя.':' в стоп-листе. Гости больше не видят это блюдо.');
  b.setAttribute('aria-checked',x.active);
  updatePhone();if(!phase)renderReceipt();
  swap(one('#note'));
});
const restore=document.createElement('button');
restore.className='restore';restore.innerHTML=icon('rotate')+'Вернуть исходное меню';one('.workbench').append(restore);
restore.onclick=()=>{reset();renderReceipt();swap(one('#inventory'))};
flow.addEventListener('change',e=>{if(e.target.id==='note-choice')noteIndex=e.target.selectedIndex});
flow.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.unit){
    change(products[Number(d.item)],Number(d.unit));
    const target=flow.querySelector('[data-item="'+d.item+'"][data-unit="'+d.unit+'"]:not(:disabled)')||flow.querySelector('button:not(:disabled),a');
    target?.focus({preventScroll:true});return;
  }
  if(d.flow==='send'&&phase===0&&basket().length){
    order=basket().map(({i,photo,name,qty,price})=>({i,photo,name,qty,price}));
    phase=1;track('orders');
  }else if(d.flow==='pay'&&phase===1){phase=2}
  else if(d.flow==='delete'&&phase===1){
    order=[];phase=0;noteIndex=0;products.forEach(x=>x.qty=0);updatePhone();
    live.textContent='Демо-заказ удалён. Выручка не изменилась.';
  }else if(d.flow==='reset')reset();
  present();
});
one('.phone-bag').onclick=e=>{
  e.preventDefault();phase=0;order=[];renderReceipt();one('.demo-board').scrollIntoView({block:'center'});flow.querySelector('h3').focus({preventScroll:true});
};
one('#copy').onclick=async()=>{
  const email=one('.address a');
  try{
    await navigator.clipboard.writeText(email.textContent);one('#copied').textContent='Адрес скопирован.';
  }catch{
    const range=document.createRange();range.selectNodeContents(email);const s=getSelection();s.removeAllRanges();s.addRange(range);
    one('#copied').textContent='Адрес выделен. Скопируйте его вручную.';
  }
};
all('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)swap(d.querySelector('p'))}));
makeStock();updatePhone();renderReceipt();

// One pass through the restaurant: the ticket prints and the counter sign settles.
if(!reduced.matches && 'IntersectionObserver' in window){
  const seen=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      seen.unobserve(entry.target);
      if(reduced.matches||entry.target.matches(':focus-within'))continue;
      if(entry.target.id==='receipt'){
        animate(entry.target,[
          {clipPath:'inset(0 0 78% 0 round 22px)',transform:'translateY(-10px)'},
          {clipPath:'inset(0 0 39% 0 round 22px)',offset:.46},
          {clipPath:'inset(-15% -15% -15% -15% round 22px)',transform:'none'}
        ],560);
      }else{
        animate(entry.target,[
          {transform:'rotate(1deg) translate(8%, 8%) scale(.93)',opacity:.45},
          {transform:'rotate(-7deg) translate(0,0) scale(1)',opacity:1}
        ],620);
      }
    }
  },{threshold:.24});
  seen.observe(one('#receipt'));seen.observe(one('.stand-sheet'));
}
reduced.addEventListener('change',()=>{
  if(reduced.matches)document.getAnimations().forEach(a=>a.cancel());
});


;
;(() => {
  const section = document.querySelector('#stand-preview');
  if (!section) return;
  const card = section.querySelector('#stand-card');
  const ctx = card.getContext('2d');
  const qr = section.querySelector('#stand-qr');
  const editor = section.querySelector('.stand-editor');
  const input = editor.querySelector('#stand-name');
  const name = section.querySelector('#stand-current');
  const count = editor.querySelector('#stand-count');
  const download = editor.querySelector('#stand-download');
  const status = editor.querySelector('.stand-message');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!ctx || !ctx.roundRect || !card.toBlob) return;

  // Same geometry as mark.svg, printed in the selected ink.
  const mark = new Path2D('M7 1h8q6 0 6 6v14H7q-6 0-6-6V7q0-6 6-6Zm2 6q-2 0-2 2v4q0 2 2 2h6V9q0-2-2-2ZM29 1h8q6 0 6 6v8q0 6-6 6H23V7q0-6 6-6Zm2 6q-2 0-2 2v6h6q2 0 2-2V9q0-2-2-2ZM7 23h14v14q0 6-6 6H7q-6 0-6-6v-8q0-6 6-6Zm2 6q-2 0-2 2v4q0 2 2 2h4q2 0 2-2v-6ZM23 23h7v7h-7zm13 0h7v7h-7zm-6 7h6v6h-6zm-7 6h7v7h-7zm13 0h7v7h-7z');

  function printName(text) {
    const face = size => 'italic 600 '+size+'px Playfair, Georgia, serif';
    ctx.font = face(146);
    const width = line => ctx.measureText(line).width;
    let lines = [text];
    if (width(text) > 1510) {
      // Balance both lines, keeping words intact when the title permits it.
      const words = text.split(' ');
      const parts = words.length > 1 ? words : Array.from(text);
      const sep = words.length > 1 ? ' ' : '';
      let best = Infinity;
      for (let i=1; i<parts.length; i++) {
        const pair = [parts.slice(0,i).join(sep),parts.slice(i).join(sep)];
        const longest = Math.max(...pair.map(width));
        if (longest < best) { lines = pair; best = longest; }
      }
    }
    const size = Math.min(lines.length > 1 ? 106 : 146, Math.floor(146*964 / Math.max(...lines.map(width))));
    ctx.font = face(size);
    ctx.save();
    ctx.beginPath();
    ctx.rect(76,250,1048,322);
    ctx.clip();
    lines.forEach((line,i) => {
      const y = 408 + (i - (lines.length-1)/2)*size*1.25;
      const m = ctx.measureText(line);
      ctx.fillText(line,600,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,964);
    });
    ctx.restore();
  }

  function render() {
    const swatch = editor.querySelector(':checked + .stand-swatch');
    const style = getComputedStyle(swatch);
    const paper = style.getPropertyValue('--stand-paper').trim();
    const accent = style.getPropertyValue('--stand-accent').trim();
    const ink = style.getPropertyValue('--stand-ink').trim();
    ctx.clearRect(0,0,1200,1800);
    ctx.textAlign = 'center';
    ctx.fillStyle = paper;
    ctx.beginPath();
    ctx.roundRect(0,0,1200,1800,96);
    ctx.fill();
    const light = ctx.createLinearGradient(0,0,790,1800);
    light.addColorStop(0,'#ffffff12');
    light.addColorStop(.52,'#ffffff00');
    light.addColorStop(1,'#0000000a');
    ctx.fillStyle = light;
    ctx.fill();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(42,42,1116,1716,60);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.save();
    ctx.translate(534,110);
    ctx.scale(3,3);
    ctx.fill(mark,'evenodd');
    ctx.restore();
    ctx.lineCap = 'round';
    ctx.lineWidth = 5;
    for (const side of [-1,1]) {
      ctx.save();
      ctx.translate(600,176);
      ctx.scale(side,1);
      for (let i=-2; i<=2; i++) {
        ctx.beginPath();
        ctx.moveTo(120,i*14);
        ctx.bezierCurveTo(182,i*14,213,i*32,295-Math.abs(i)*29,i*32);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.fillStyle = ink;
    printName(name.textContent);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(230,596,740,740,60);
    ctx.clip();
    ctx.drawImage(qr,230,596,740,740);
    ctx.restore();

    ctx.font = '600 96px Onest, Arial, sans-serif';
    ctx.fillText('Откройте меню',600,1510);
    ctx.fillStyle = accent;
    ctx.font = '550 54px Onest, Arial, sans-serif';
    ctx.fillText('Демо QR Menu',600,1654);
    ctx.fillRect(230,1634,130,5);
    ctx.fillRect(840,1634,130,5);
  }

  function update(event) {
    status.textContent = '';
    count.textContent = input.value.length + ' / ' + input.maxLength;
    name.textContent = input.value.trim().replace(/\s+/g,' ') || input.placeholder;
    section.querySelector('.stand-outgoing')?.remove();
    if (event?.type === 'change' && !reduced.matches && card.animate) {
      const overlay = document.createElement('canvas');
      overlay.className = 'stand-outgoing';
      overlay.width = card.width;
      overlay.height = card.height;
      overlay.setAttribute('aria-hidden','true');
      overlay.getContext('2d').drawImage(card,0,0);
      card.after(overlay);
      const fade = overlay.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-out',fill:'forwards'});
      fade.onfinish = fade.oncancel = () => overlay.remove();
    }
    render();
  }

  download.addEventListener('click', () => {
    function failed() { status.textContent = 'Не удалось создать PNG. Попробуйте ещё раз.'; }
    try {
      card.toBlob(blob => {
        if (!blob) return failed();
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'qr-menu-demo.png';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href),30000);
        status.textContent = 'Табличка готова. PNG, 1200 × 1800 пикселей.';
      },'image/png');
    } catch { failed(); }
  });

  async function init() {
    try { await qr.decode(); } catch { return; }
    await Promise.allSettled([
      document.fonts.load('italic 600 146px Playfair','Seoul Street Кафе'),
      document.fonts.load('600 96px Onest','Откройте меню QR')
    ]);
    update();
    qr.hidden = true;
    card.hidden = false;
    editor.hidden = false;
    input.addEventListener('input',update);
    editor.querySelector('.stand-themes').addEventListener('change',update);
  }
  init();
})();

document.documentElement.dataset.ready='true';
