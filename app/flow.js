'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const svg = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const money = value => value.toLocaleString('ru-RU',{maximumFractionDigits:0}) + ' ₸';
const topbar = $('#guide'), phone = $('.phone'), meal = $('#meal'), desk = $('#desk'), modal = $('dialog');
const narrow = matchMedia('(max-width: 780px)');
const lang = {
  ru:{
    names:['Авокадо-тост','Шакшука','Сырники','Капучино'],table:'Стол 7',menu:'Завтраки',bag:'Корзина',add:'Добавить',less:'Убавить',close:'Закрыть',apply:'В корзину',sizes:['240 г','310 г','230 г','250 мл'],
    info:['Хрустящий хлеб, мякоть авокадо, яйцо пашот и свежая зелень.','Два яйца в тёплом томатном соусе со сладким перцем и зеленью.','Творожные сырники со свежей клубникой и сметаной.','Двойной эспрессо с подогретым молоком и нежной пеной.'],
    empty:'Корзина пуста',open:'В корзину',back:'К меню',note:'Пожелание к заказу',hint:'Без сахара, пожалуйста',sum:'Итого',send:'Передать в кабинет',pending:'Заказ передан',paid:'Заказ оплачен',cancel:'Заказ удалён',new:'Новый заказ',none:'Все блюда закончились.',ticket:'Заказ',admin:'Заказ увидит администратор.',deleted:'Сумма не попала в отчёт.',received:'Заказ уже в кабинете заведения.',thanks:'Спасибо за заказ!'
  },
  kk:{
    names:['Авокадо тосты','Шакшука','Сырники','Капучино'],table:'7-үстел',menu:'Таңғы ас',bag:'Себет',add:'Қосу',less:'Азайту',close:'Жабу',apply:'Себетке қосу',sizes:['240 г','310 г','230 г','250 мл'],
    info:['Қытырлақ нан, авокадо, пашот жұмыртқасы және көк шөп.','Қызанақ тұздығы, тәтті бұрыш пен көк шөп қосылған екі жұмыртқа.','Жаңа піскен құлпынай мен қаймақ қосылған сүзбе құймағы.','Жылы сүт пен жұмсақ көбігі бар қос эспрессо.'],
    empty:'Себет бос',open:'Себетке өту',back:'Мәзірге',note:'Тапсырысқа тілек',hint:'Қантсыз, өтінемін',sum:'Барлығы',send:'Кабинетке жіберу',pending:'Тапсырыс жіберілді',paid:'Төлем жасалды',cancel:'Тапсырыс жойылды',new:'Жаңа тапсырыс',none:'Тағамдар таусылды.',ticket:'Тапсырыс',admin:'Тапсырысты әкімші көреді.',deleted:'Сома есепке қосылмады.',received:'Тапсырыс мекеме кабинетіне түсті.',thanks:'Тапсырысыңызға рақмет!'
  },
  en:{
    names:['Avocado toast','Shakshuka','Cheese pancakes','Cappuccino'],table:'Table 7',menu:'Breakfast',bag:'Basket',add:'Add',less:'Less',close:'Close',apply:'Add to basket',sizes:['240 g','310 g','230 g','250 ml'],
    info:['Toasted sourdough, avocado, a poached egg and fresh greens.','Two eggs in a warm tomato sauce with sweet pepper and herbs.','Cottage cheese pancakes with fresh strawberries and sour cream.','A double espresso topped with steamed milk and soft foam.'],
    empty:'Basket is empty',open:'View basket',back:'Menu',note:'Order note',hint:'No sugar, please',sum:'Total',send:'Send to staff',pending:'Order sent',paid:'Order paid',cancel:'Order cancelled',new:'New order',none:'All dishes are sold out.',ticket:'Order',admin:'Staff will see your order.',deleted:'This order is excluded from sales.',received:'The restaurant has received your order.',thanks:'Thank you for your order!'
  }
};

const products = () => [2890,2690,2190,1190].map((price,id) => ({
  id, price, photo:'../media/dish-'+[0,1,2,7][id]+'.jpg', active:true, qty:0
}));
const styles = {night:'Вечер',milk:'Утро',cherry:'Вишня'};
let dishes=products(), t=lang.ru, note='', screen='menu', view='guest', tab='inbox';
let order=null, sequence=0, paid=[], feedback='';
const basket = () => dishes.filter(x => x.qty && x.active);
const total = lines => lines.reduce((s,x) => s+x.qty*x.price,0);
const announce = text => { $('#notice').textContent=text; };
const el = (name,caption,cls='',props='') =>
  `<button data-act="${name}" class="${cls}" ${props}>${caption}</button>`;
const forward = label => label+' '+svg('arrow');
const image = x => `<img src="${x.photo}" width="54" height="54" alt="">`;
const amount = (label,value) => `<div class="amount">${label}<strong>${money(value)}</strong></div>`;

// The phone and the counter share a draft. Sent checks are separate snapshots.
function adjuster(x){
  const control = (name,caption,icon,disabled=false) => el(name,svg(icon),'',
    `data-id="${x.id}" aria-label="${caption}, ${t.names[x.id]}" ${disabled?'disabled':''}`);
  return `<div class="quantity">${x.qty ? control('minus',t.less,'minus')+'<b>'+x.qty+'</b>' : ''}
    ${control('plus',t.add,'plus',x.qty>=9)}</div>`;
}
function menu(){
  const lines=basket();
  const list=dishes.filter(x=>x.active).map(x=>`<div class="product">
    <button data-act="inspect" data-id="${x.id}" aria-haspopup="dialog">
      ${image(x)}<b>${t.names[x.id]}</b><span>${money(x.price)}</span>
    </button>${adjuster(x)}</div>`).join('');
  const button=lines.length ? svg('bag')+t.open+'<strong>'+money(total(lines))+'</strong>'+svg('arrow') : svg('bag')+t.empty;
  return `<h2>${t.menu}</h2><div class="grid">${list || '<p>'+t.none+'</p>'}</div>`+
    el('cart',button,'main cart',lines.length?'':'disabled');
}
function items(lines,labels,editable=false){
  return lines.map(x=>`<div class="row">${image(x)}
    <div class="label"><b>${labels.names[x.id]}</b><small>${editable?'':x.qty+' × '}${money(x.price)}</small></div>
    ${editable?adjuster(x):'<b>'+money(x.qty*x.price)+'</b>'}</div>`).join('');
}
function cart(){
  const lines=basket();
  return el('menu',svg('back')+t.back,'return')+`<h2>${t.bag}</h2>`+
    items(lines,t,true)+`<label class="note">${t.note}
      <textarea id="message" placeholder="${t.hint}" maxlength="120" rows="2"></textarea></label>`+
    amount(t.sum,total(lines))+el('send',forward(t.send),'main');
}
function receipt(){
  const title={pending:t.pending,paid:t.paid,cancelled:t.cancel}[screen];
  const info={pending:t.received,paid:t.thanks,cancelled:t.deleted}[screen];
  return `<h2>${title}</h2><p>${t.ticket} № ${order.id} · ${info}</p>`+
    items(order.lines,t)+(order.note?'<p class="remark"><b>'+t.note+'</b><span dir="auto"></span></p>':'')+
    amount(t.sum,order.sum)+(screen!=='pending' ? el('new',forward(t.new),'main') : '');
}
function guest(){
  phone.lang=$('#loc').value;
  $('#table').textContent=t.table;
  meal.innerHTML=screen==='menu'? menu() : screen==='cart'?cart():receipt();
  if($('#message')) $('#message').value=note;
  if($('#meal .remark span')) $('#meal .remark span').textContent=order.note;
}
function stats(){
  const revenue=paid.reduce((s,o)=>s+o.sum,0);
  return `<dl class="stats">
    <div><dt>Выручка</dt><dd>${money(revenue)}</dd></div>
    <div><dt>Оплачено</dt><dd>${paid.length}</dd></div>
    <div><dt>Средний чек</dt><dd>${paid.length ? money(revenue/paid.length) : '—'}</dd></div>
  </dl>`;
}
function inbox(){
  if(screen==='pending'){
    return `<div class="slip"><h3>Стол 7 <span>Заказ № ${order.id}</span></h3>
      ${items(order.lines,lang.ru)}${order.note?'<p class="remark"><b>Пожелание гостя</b> <span dir="auto"></span></p>':''}
      ${amount('К оплате',order.sum)}
      <div class="pay">${el('pay',svg('check')+'Подтвердить оплату','main')}${el('delete','Удалить заказ','danger')}</div></div>`;
  }
  const [title,help]=({
    paid:['Заказ № '+sequence+' оплачен','Чек сохранён в разделе «Продажи».'],
    cancelled:['Заказ № '+sequence+' удалён','Сумма заказа не попала в выручку.'],
  })[screen] || ['Ждём заказ','Когда гость отправит заказ, здесь появятся номер стола, блюда и сумма.'];
  const action=screen==='paid'?el('sales',forward('К продажам'),'plain'):screen==='cancelled'?
    el('new',forward('Новый заказ'),'main'):el('guest',forward('К меню гостя'),'plain mobile');
  return `<div class="empty">
    <div class="paper" aria-hidden="true"><img width="25" height="25" src="../media/saffron.svg" alt=""><i></i><i></i><i></i></div>
    <h3>${title}</h3><p>${help}</p>${action}</div>${stats()}`;
}
function sales(){
  const history=paid.map(o=>`<details>
    <summary>${svg('receipt')}Заказ № ${o.id} <span>Стол 7</span> <b>${money(o.sum)}</b>${svg('next')}</summary>
    ${items(o.lines,lang.ru)}</details>`).join('');
  return `<h3>Продажи за сеанс</h3>${stats()}
    ${history ? '<div class="history">'+history+'</div>' : '<p>Здесь будут чеки, оплату которых подтвердил администратор.</p>'}
    ${screen==='paid' ? el('new',forward('Ещё один заказ'),'main') : screen==='pending' ?
      el('inbox',forward('К заказу со стола 7'),'main') : el('guest',forward('К меню гостя'),'plain')}
    ${screen==='paid' ? '<a class="join" href="../setup.html">Стоимость и подключение QR Menu'+svg('next')+'</a>' : ''}`;
}
function editor(){
  const themes=Object.entries(styles).map(([key,label])=>el('theme','<i></i>'+label,'',
    `data-theme="${key}" aria-pressed="${phone.dataset.skin===key}"`)).join('');
  const rows=dishes.map(x=>`<div class="row">
    ${image(x)}<div class="label"><b>${lang.ru.names[x.id]}</b>
    ${el('price',money(x.price)+svg('pencil'),'edit',`data-id="${x.id}" aria-label="Изменить цену, ${lang.ru.names[x.id]}, ${money(x.price)}" aria-haspopup="dialog"`)}
    </div>
    ${el('toggle','<i></i>','toggle',`role="switch" aria-checked="${x.active}" aria-label="В меню, ${lang.ru.names[x.id]}" data-id="${x.id}"`)}
  </div>`).join('');
  return `<div class="themes" role="group" aria-label="Оформление меню">${themes}</div>
    <div class="legend">Блюда <span>В меню</span></div>${rows}
    <p class="response" role="status">${feedback || 'Нажмите на цену, чтобы её изменить. Выключите блюдо, если оно закончилось.'}</p>`+
    el(screen==='pending'?'inbox':'guest',forward(screen==='pending'?'К заказу':'К меню гостя'),'plain');
}
function admin(){
  $$('.tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
  $('#waiting').hidden=screen!=='pending';
  desk.innerHTML=tab==='inbox'?inbox():tab==='editor'?editor():sales();
  if($('#desk .remark span')) $('#desk .remark span').textContent=order.note;
  desk.dataset.tab=tab;
}
function guidance(){
  const inOffice=view==='staff' || !narrow.matches;
  const step=['menu','cart','pending','paid','cancelled'].indexOf(screen);
  const [title,help]=(
    tab==='editor' && inOffice ? ['Настройте меню',narrow.matches?'Выберите стиль и откройте «Телефон гостя», чтобы увидеть изменения.':'Выберите оформление. Меню на телефоне изменится сразу.'] :
    !inOffice && screen==='pending' ? ['Заказ передан','Откройте «Кабинет», чтобы сверить заказ и отметить оплату.'] :
    !inOffice && screen==='paid' ? ['Оплата учтена','Гость видит статус заказа. В кабинете можно посмотреть продажи.'] :
    narrow.matches && view==='staff' && tab==='inbox' && !order ? ['Кабинет открыт','Перейдите на «Телефон гостя», чтобы отправить заказ.'] :
    tab==='inbox' && screen==='paid' ? ['Оплата учтена','В разделе «Продажи» можно открыть оплаченный чек.'] :
    tab==='sales' && inOffice && screen!=='paid' ? ['Как считаются продажи','В отчёте учитываются только оплаченные заказы.'] :
    screen==='menu' && !dishes.some(x=>x.active) ? ['Верните блюдо','Откройте раздел «Меню» в кабинете и включите хотя бы одно блюдо.'] :
    [
      ['Соберите заказ',basket().length?'Откройте корзину внизу меню, чтобы проверить заказ.':'Нажмите «+» на фото блюда в меню гостя.'],
      ['Проверьте заказ','Укажите пожелание, если нужно, и передайте заказ в кабинет.'],
      ['Заказ у администратора','Сверьте блюда и сумму. После расчёта с гостем отметьте оплату.'],
      ['Оплата учтена','Выручка выросла на '+money(order?.sum||0)+'. Откройте чек, чтобы увидеть состав заказа.'],
      ['Заказ удалён','Выручка не изменилась. Можно собрать новый заказ.']
    ][step]);
  if($('h1').textContent!==title) $('h1').textContent=title;
  if($('#instruction').textContent!==help) $('#instruction').textContent=help;
  $$('#progress li').forEach((li,i)=>{
    li.classList.toggle('done',i<Math.min(3,step));
    if(i===step) li.setAttribute('aria-current','step');
    else li.removeAttribute('aria-current');
  });
  $('#progress').hidden=step===4 || (inOffice && (tab==='editor' || (tab==='sales' && screen!=='paid')));
  $('#step').hidden=$('#progress').hidden;
  $('#step').textContent=(step+1)+' / 4';
  $('main').dataset.view=view;
  $$('.switcher button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.act===view)));
}
function focusHere(selector){
  const target=$(selector);
  if(target?.getClientRects().length)target.focus({preventScroll:true});
}
function show(viewName,section=tab){
  view=viewName;
  tab=section;
  const hash=tab==='editor'?'#editor':'';
  if(location.hash!==hash) history.replaceState(null,'',location.pathname+location.search+hash);
  guest();
  admin();
  guidance();
  focusHere('h1');
  if(topbar.getBoundingClientRect().top<0) window.scrollTo(0,0);
}

function fresh(){
  dishes.forEach(x=>x.qty=0);
  note='';
  order=null;
  screen='menu';
  show('guest','inbox');
}
function animateChange(element,offset=6){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches || !element?.animate)return;
  element.animate([{opacity:.28,transform:`translateY(${offset}px)`},{opacity:1,transform:'translateY(0)'}],
    {duration:220,easing:'cubic-bezier(.17,.8,.3,1)'});
}
function adjust(x,amount){
  if(!x?.active || order || x.qty+amount>9 || x.qty+amount<0)return;
  x.qty+=amount;
  if(screen==='cart' && basket().length===0) screen='menu';
  guest();
  guidance();
  const which=x.qty===9 || (amount<0 && x.qty>0)?'minus':'plus';
  focusHere(`[data-act="${which}"][data-id="${x.id}"]`);
  if(!meal.contains(document.activeElement))focusHere('.return');
  announce(lang.ru.names[x.id]+', '+x.qty+'. Сумма заказа '+money(total(basket())));
  animateChange($('.cart strong, #meal .amount strong'));
}
function ask(title,html,language='ru'){
  modal.lang=language;
  $('.close').setAttribute('aria-label',lang[language].close);
  $('#question').innerHTML='<h2 id="modal-title">'+title+'</h2>'+html;
  modal.showModal();
}
function confirmAction(act){
  const options={
    pay:['Подтвердить оплату?',`Стол 7 · ${money(order?.sum||0)}. После подтверждения сумма попадёт в отчёт о продажах.`,'Оплата получена'],
    delete:['Удалить заказ?', 'Заказ со стола 7 исчезнет из очереди. В отчёт он не попадёт.', 'Удалить'],
    reset:['Начать заново?', 'Корзина и отчёт очистятся. Меню вернётся к исходным ценам и оформлению.', 'Начать заново']
  };
  const [title,info,ok]=options[act];
  ask(title,`<p>${info}</p>`+el('confirm-'+act,ok,'main')+el('close','Отмена','plain'));
}
function inspect(x){
  ask(t.names[x.id],`<img class="large" src="${x.photo}" width="320" height="210" alt="">
    <b>${money(x.price)} · ${t.sizes[x.id]}</b><p>${t.info[x.id]}</p>`+
    el('apply',svg('plus')+t.apply,'main',`data-id="${x.id}" ${x.qty>=9?'disabled':''}`),phone.lang);
}
function changePrice(x){
  ask(lang.ru.names[x.id],`<label class="note">Цена, ₸
    <input id="new-price" type="text" inputmode="numeric" value="${x.price}" maxlength="12" autocomplete="off" aria-describedby="error" required>
    </label><p id="error" role="alert"></p>`+el('save','Сохранить','main',`data-id="${x.id}"`));
  $('#new-price').select();
}
function editResult(message,button){
  feedback=message;
  admin();
  guest();
  guidance();
  focusHere(button);
  announce(message);
}
function save(x){
  const input=$('#new-price');
  const value=input.value.trim();
  if(!/^[0-9]{1,6}$/.test(value)||Number(value)<1){
    input.setAttribute('aria-invalid','true');
    $('#error').textContent='Укажите целое число от 1 до 999 999.';
    input.focus();
    return;
  }
  x.price=Number(value);
  modal.close();
  const info=order ? ' В отправленном заказе цена осталась прежней.' :
    x.qty ? ' Сумма в корзине обновилась.' : '';
  editResult(lang.ru.names[x.id]+' — '+money(x.price)+'.'+info,`[data-act="price"][data-id="${x.id}"]`);
}
function toggle(x){
  x.active=!x.active;
  const removed=x.qty>0;
  x.qty=0;
  if(screen==='cart' && !basket().length) screen='menu';
  let text=x.active?'Блюдо снова в меню.':'Блюдо в стоп-листе. Его нет в меню гостя.';
  if(removed) text+=' Корзина обновилась.';
  if(!dishes.some(x=>x.active))text='Меню пустое. Включите любое блюдо, чтобы его можно было заказать.';
  editResult(text,`[data-act="toggle"][data-id="${x.id}"]`);
}
function send(){
  if(screen!=='cart' || !basket().length || order) return;
  const lines=basket().map(x=>({...x}));
  order={id:++sequence,lines,note:note.trim(),sum:total(lines)};
  dishes.forEach(x=>x.qty=0);
  note='';
  screen='pending';
  show('staff','inbox');
  animateChange($('.slip'),-22);
}
function complete(isPaid){
  modal.close();
  if(screen!=='pending')return;
  screen=isPaid?'paid':'cancelled';
  if(isPaid)paid.unshift(order);
  show('staff',isPaid?'sales':'inbox');
  animateChange($('#desk .stats'),10);
}
function reset(){
  modal.close();
  dishes=products();
  t=lang.ru;
  $('#loc').value='ru';
  phone.dataset.skin='milk';
  sequence=0;
  feedback='';
  paid=[];
  fresh();
}

document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button || button.disabled)return;
  if(button.dataset.tab){
    feedback='';
    show('staff',button.dataset.tab);
    focusHere('[data-tab="'+tab+'"]');
    return;
  }
  const x=dishes[Number(button.dataset.id)];
  switch(button.dataset.act){
    case 'plus': adjust(x,1); break;
    case 'minus': adjust(x,-1); break;
    case 'inspect': inspect(x); break;
    case 'apply': modal.close(); adjust(x,1); break;
    case 'menu':
    case 'cart':
      screen=button.dataset.act;
      show('guest','inbox');
      if(event.detail)animateChange(meal);
      break;
    case 'send': send(); break;
    case 'new': fresh(); break;
    case 'guest':
      if(button.closest('.switcher'))show('guest');
      else if(screen==='cancelled'||screen==='paid') fresh();
      else show('guest','inbox');
      break;
    case 'staff': show('staff'); break;
    case 'inbox': show('staff','inbox'); break;
    case 'sales': show('staff','sales'); break;
    case 'close': modal.close(); break;
    case 'delete':
    case 'pay':
    case 'reset': confirmAction(button.dataset.act); break;
    case 'confirm-pay': complete(true); break;
    case 'confirm-delete': complete(false); break;
    case 'confirm-reset': reset(); break;
    case 'price': changePrice(x); break;
    case 'save': save(x); break;
    case 'toggle': toggle(x); break;
    case 'theme': {
      const key=button.dataset.theme;
      phone.dataset.skin=key;
      editResult('Меню оформлено в стиле «'+styles[key]+'».','[data-theme="'+key+'"]');
      break;
    }
  }
});
$('#loc').addEventListener('change',()=>{
  t=lang[$('#loc').value];
  guest();
});
meal.addEventListener('input',event=>{
  if(event.target.id==='message')note=event.target.value;
});
modal.addEventListener('keydown',event=>{
  if(event.key==='Enter' && event.target.id==='new-price'){
    event.preventDefault();
    $('[data-act="save"]').click();
  }
});
modal.addEventListener('click',event=>{
  if(event.target!==modal || !event.detail) return;
  const rect=modal.getBoundingClientRect();
  if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom)modal.close();
});
function start(){
  if(['#editor','#styles'].includes(location.hash)){
    tab='editor';
    view='staff';
  }else{
    tab=screen==='paid'?'sales':'inbox';
    view=order?'staff':'guest';
  }
  guest();
  admin();
  guidance();
}
window.addEventListener('hashchange',start);
narrow.addEventListener('change',guidance);
start();
