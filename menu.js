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
const products=all('.product').map((el,i)=>({
  el,i,price:Number(el.dataset.price),name:el.querySelector('b').textContent,
  photo:el.querySelector('img').getAttribute('src'),qty:Number(el.dataset.qty),active:true
}));
const total=lines=>lines.reduce((n,x)=>n+x.price*x.qty,0);
const basket=()=>products.filter(x=>x.qty>0&&x.active);
let phase=0, order=[];
const flow=one('#flow');
const live=one('#announce');
function updatePhone(){
  for(const x of products){
    const counter=x.el.querySelector('.counter');
    x.el.hidden=!x.active;
    counter.querySelector('span').textContent=x.qty;
    counter.firstElementChild.hidden=counter.querySelector('span').hidden=x.qty===0;
    counter.lastElementChild.disabled=x.qty>=9;
    counter.firstElementChild.setAttribute('aria-label','Убавить, '+x.name+'. В заказе '+x.qty);
    counter.lastElementChild.setAttribute('aria-label','Добавить, '+x.name+'. В заказе '+x.qty);
  }
  one('[data-sum]').textContent=format(total(basket()));
}
function row(x,editable){
  const control='<div class="controls"><button data-unit="-1" data-item="'+x.i+'" aria-label="Убавить, '+x.name+'">'+icon('minus')+'</button><span>'+x.qty+'</span><button data-unit="1" data-item="'+x.i+'" aria-label="Добавить, '+x.name+'" '+(x.qty>=9?'disabled':'')+'>'+icon('plus')+'</button></div>';
  return '<div class="entry"><img alt="" src="'+x.photo+'" width="61" height="61"><div><b>'+x.name+'</b><small>'+(editable?'':x.qty+' × ')+format(x.price)+'</small></div>'+(editable?control:'<b>'+format(x.qty*x.price)+'</b>')+'</div>';
}
function renderReceipt(){
  all('[data-step]').forEach((el,i)=>{if(i===phase)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
  const items=phase===0?basket():order, amount=format(total(items));
  const label=['Гость','Администратор','Владелец'][phase];
  let html='<div class="role"><b>Saffron · '+label+'</b><span>Демо</span></div>';
  html+='<div class="ticket-head"><h3 tabindex="-1">'+['Мой заказ','Заказ № 1','Продажи'][phase]+'</h3><small>'+(phase===2?'Сегодня':'Стол 7')+'</small></div>';
  if(phase===2){
    html+='<div class="report"><dl><dt>Выручка</dt><dd>'+amount+'</dd></dl><dl><dt>Оплачено заказов</dt><dd>1</dd></dl><dl><dt>Средний чек</dt><dd>'+amount+'</dd></dl><dl><dt>Порций</dt><dd>'+items.reduce((a,x)=>a+x.qty,0)+'</dd></dl></div><a class="btn hot" href="#contact">Обсудить подключение '+icon('ne')+'</a><button class="clear-btn" data-flow="reset">Пройти ещё раз</button>';
  }else if(!items.length){
    html+='<p class="zero">Корзина пока пуста. Выберите блюда на экране телефона выше.</p><a href="#top" class="btn ink">Выбрать блюда '+icon('ne')+'</a><button class="clear-btn" data-flow="reset">Вернуть пример завтрака</button>';
  }else{
    html+=items.map(x=>row(x,phase===0)).join('')+'<div class="line-total">Итого<b>'+amount+'</b></div>';
    html+=phase===0?'<button class="btn hot" data-flow="send">Отправить заказ '+icon('forward')+'</button>':'<button class="btn hot" data-flow="pay">'+icon('tick')+' Подтвердить оплату</button><button class="clear-btn" data-flow="delete">Удалить демо-заказ</button>';
  }
  flow.innerHTML=html;
}
function change(x,delta){
  if(!x?.active)return;
  x.qty=Math.max(0,Math.min(9,x.qty+delta));
  if(delta>0)track('adds');
  phase=0;order=[];
  updatePhone();renderReceipt();
  live.textContent=x.name+' — '+x.qty+'. Итого '+format(total(basket()));
}
all('[data-add]').forEach(b=>b.addEventListener('click',()=>{
  const x=products[Number(b.closest('.product').dataset.index)];
  change(x,Number(b.dataset.add));
  if(b.hidden||b.disabled)b.parentElement.querySelector('button:not([hidden]):not(:disabled)')?.focus({preventScroll:true});
}));
function reset(){
  phase=0;order=[];
  for(const x of products){x.qty=Number(x.el.dataset.qty);x.active=true}
  updateStock();updatePhone();
}
function present(){
  renderReceipt();flow.querySelector('h3').focus({preventScroll:true});
  if(isMobile()||flow.getBoundingClientRect().top<0) one('.demo-board').scrollIntoView({block:'center'});
}
function updateStock(){
  all('[data-stock]').forEach((b,i)=>b.setAttribute('aria-checked',String(products[i].active)));
}
one('#inventory').innerHTML=products.map(x=>'<div class="stock"><img loading="lazy" src="'+x.photo+'" alt="" width="50" height="50"><div><b>'+x.name+'</b><span>'+format(x.price)+'</span></div><button role="switch" data-stock="'+x.i+'" aria-label="'+x.name+' в меню" aria-checked="true"></button></div>').join('');
one('#inventory').addEventListener('click',e=>{
  const b=e.target.closest('[data-stock]');if(!b)return;
  const x=products[Number(b.dataset.stock)];
  if(x.active&&products.filter(x=>x.active).length===1){
    one('#note').textContent='В этом примере нужно оставить хотя бы одно блюдо. Включите другое блюдо, чтобы скрыть это.';return;
  }
  x.active=!x.active;
  if(!x.active)x.qty=0;
  one('#note').textContent=x.name+(x.active?' снова в меню гостя.':' в стоп-листе. Гости больше не видят это блюдо.');
  updateStock();updatePhone();if(phase===0)renderReceipt();
});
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
    order=[];phase=0;products.forEach(x=>x.qty=0);updatePhone();
    live.textContent='Демо-заказ удалён. Выручка не изменилась.';
  }else if(d.flow==='reset'){reset();one('#note').textContent='Сейчас в меню гостя все 4 позиции.'}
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
updatePhone();renderReceipt();document.documentElement.dataset.ready='true';
