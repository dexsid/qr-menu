(() => {
  'use strict';
  const id = name => document.getElementById(name);
  const form = id('designer'), card = id('card'), ctx = card.getContext('2d');
  const palettes = {
    sun: ['#0e1e38', '#fff8e9', '#ff9269'],
    wheat: ['#f8efd6', '#123e2c', '#337851'],
    cherry: ['#ffced1', '#8f1236', '#b90e37'],
    plain: ['#ffffff', '#18191d', '#18191d']
  };
  const theme = () => form.elements.theme.value;
  const clean = key => id(key).value.trim().replace(/\s+/g, ' ');
  let logo = null, fileToken = 0, loading = false;
  let code = null, lastAddress = '', qrError = '';
  const faces = Promise.allSettled([
    document.fonts.load('italic 600 160px Playfair', 'Saffron Вишня'),
    document.fonts.load('700 94px Onest', 'Бидай Saffron')
  ]);
  const round = (x,y,w,h,r) => {
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
  };
  const stroke = (path, width = 6) => {
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(path));
  };
  const shape = path => ctx.fill(new Path2D(path));
  const dot = (x,y,r) => {
    ctx.beginPath();
    ctx.arc(x,y,r,0,2*Math.PI); ctx.fill();
  };
  const star = (x,y,r) => {
    ctx.save();
    ctx.translate(x,y); ctx.scale(r/50,r/50);
    shape('M0 -50 Q5 -5 40 0 Q5 5 0 50 Q-5 5 -40 0 Q-5 -5 0 -50');
    ctx.restore();
  };

  // The decorative art stays outside the solid white scan area.
  function sunset() {
    round(44,44,1112,1712,88);
    ctx.lineWidth=4; ctx.stroke();
    for(const x of [132,1068]) {
      star(x,132,32);
      star(x,1668,32);
    }
    if (logo) return;
    ctx.save(); ctx.translate(600,230);
    ctx.beginPath(); ctx.arc(0,0,85,Math.PI,Math.PI*2); ctx.fill();
    ctx.lineWidth=6;
    for(let i=0;i<=28;i++) {
      const angle = Math.PI*i/28;
      const x=Math.cos(angle), y=-Math.sin(angle), r=i%2 ? 114 : 142;
      ctx.beginPath(); ctx.moveTo(99*x,99*y); ctx.lineTo(r*x,r*y); ctx.stroke();
    }
    stroke('M-198 0H198 M-146 18H146 M-94 36H94 M-38 54H38',6);
    ctx.restore();
  }

  function wheat() {
    const sprig = (x,y,angle,scale) => {
      ctx.save(); ctx.translate(x,y); ctx.rotate(angle); ctx.scale(scale,scale);
      stroke('M0 0V-150',6);
      shape('M0 -118 Q-25 -146 0 -180 Q25 -146 0 -118');
      for(let i=0;i<3;i++) {
        const y = -87 + i*31;
        ctx.save(); ctx.translate(0,y);
        for(const side of [-1,1]) {
          ctx.save(); ctx.scale(side,1);
          shape('M0 0 Q-38 -7 -41 -48 Q-2 -39 0 0');
          ctx.restore();
        }
        ctx.restore();
      }
      ctx.restore();
    };
    for(const side of [-1,1]) {
      ctx.save();
      ctx.translate(600,0); ctx.scale(side,1);
      stroke('M-275 66H-420Q-538 66 -538 184V1616Q-538 1734 -420 1734H-275',5);
      sprig(-503,252,.82,1.06);
      sprig(-499,1548,2.45,1.06);
      ctx.restore();
    }
    if (!logo) {
      sprig(600,290,0,1.25);
      sprig(564,290,-.72,.96);
      sprig(636,290,.72,.96);
    }
  }

  function cherry() {
    const top = new Path2D('M60 120Q60 60 120 60');
    for(let i=0;i<12;i++)top.quadraticCurveTo(165+i*80,20,200+i*80,60);
    top.quadraticCurveTo(1140,60,1140,120);
    ctx.lineWidth=7;
    ctx.stroke(top);
    ctx.save(); ctx.translate(1200,1800); ctx.rotate(Math.PI); ctx.stroke(top); ctx.restore();
    for(const x of [60,1140]) {
      ctx.beginPath(); ctx.moveTo(x,120);
      for(let i=0;i<20;i++)ctx.quadraticCurveTo(x===60?20:1180,159+78*i,x,198+78*i);
      ctx.stroke();
    }
    if(logo)return;
    stroke('M537 216 Q593 208 641 97 Q607 181 656 232',10);
    shape('M641 97 C594 54 515 73 498 115 Q567 153 641 97 M641 97 Q731 67 761 144 Q681 160 641 97');
    dot(533,244,56); dot(665,252,60);
    star(404,183,33); star(815,220,42); star(380,246,13);
    ctx.fillStyle=id('paper').value;
    strokeHighlight(533,244); strokeHighlight(665,252);
    function strokeHighlight(x,y) {
      ctx.save(); ctx.translate(x,y); ctx.rotate(-.76);
      ctx.beginPath(); ctx.ellipse(0,-34,17,8,0,0,Math.PI*2);ctx.fill();ctx.restore();
    }
  }

  function textLine(label, y, size, maxWidth, italic = false, weight = 650) {
    if(!label) return;
    const font = n => italic ? 'italic 600 '+n+'px Playfair, Georgia, serif'
      : weight+' '+n+'px Onest,Arial,sans-serif';
    ctx.font = font(size);
    const fit = Math.min(size, size*maxWidth/ctx.measureText(label).width);
    ctx.font = font(fit);
    const m=ctx.measureText(label);
    ctx.fillText(label,600,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,maxWidth);
  }
  function title(label, center, italic) {
    ctx.font = italic ? 'italic 600 150px Playfair,Georgia,serif' : '750 150px Onest,Arial,sans-serif';
    const width = s => ctx.measureText(s).width;
    if(width(label)<1590 || Array.from(label).length<2) return textLine(label,center,171,960,italic,755);
    const sep = label.includes(' ') ? ' ' : '';
    const words = sep ? label.split(sep) : Array.from(label);
    let best = Infinity, lines;
    for(let i=1;i<words.length;i++) {
      const pair=[words.slice(0,i).join(sep),words.slice(i).join(sep)];
      const max=Math.max(...pair.map(width));
      if(max<best){best=max;lines=pair;}
    }
    const size = Math.min(90,150*966/best);
    lines.forEach((line,i)=>textLine(line,center+(i-.5)*size*1.19,size,966,italic,755));
  }

  function drawCode(context, qr, left, top, box) {
    // Use whole pixels for every module and retain at least four quiet modules.
    const step = Math.floor(box/(qr.size+8));
    const inset = Math.floor((box-step*qr.size)/2);
    context.fillStyle='#000';
    for(let y=0;y<qr.size;y++)for(let x=0;x<qr.size;x++) {
      if(qr.getModule(x,y))context.fillRect(left+inset+x*step,top+inset+y*step,step,step);
    }
  }
  function placeholder(y) {
    ctx.save();ctx.translate(600,y+377);
    ctx.strokeStyle='#d3dae3';ctx.lineWidth=19;
    for(const x of [-1,1])for(const y of [-1,1]){
      ctx.save();ctx.scale(x,y);
      stroke('M282 172V236Q282 282 236 282H172',19);
      ctx.restore();
    }
    ctx.fillStyle='#8b99a9';
    for(const x of [-77,-5])for(const y of [-125,-53]) {
      if(x===-5&&y===-53){ctx.fillRect(x+20,y,26,26);ctx.fillRect(x+50,y+30,26,26);}
      else {round(x+20,y,58,58,11);ctx.fill();}
    }
    ctx.restore();
    ctx.fillStyle='#43536a';
    textLine('Место для QR-кода',y+462,52,548);
  }
  function render() {
    const style=theme(), plain=style==='plain', number=clean('table');
    const label=clean('name') || 'Название', caption=clean('caption');
    const ink=id('ink').value, accent=id('accent').value;
    ctx.fillStyle=id('paper').value;ctx.fillRect(0,0,1200,1800);
    ctx.save();
    ctx.textAlign='center'; ctx.lineCap='round';ctx.lineJoin='round';
    ctx.strokeStyle=ctx.fillStyle=accent;
    if(style==='sun')sunset();
    if(style==='wheat')wheat();
    if(style==='cherry')cherry();
    if(logo) {
      const ratio=Math.min(532/logo.width,206/logo.height);
      const w=logo.width*ratio, h=logo.height*ratio;
      ctx.drawImage(logo,(1200-w)/2,193-h/2,w,h);
    }
    ctx.fillStyle=ink;
    title(label,plain&&!logo?302:444,style==='sun'||style==='cherry');
    const top=plain&&!logo ? 480 : 569;
    ctx.fillStyle='white';round(223,top,754,754,style==='plain'?0:50);ctx.fill();
    if(code)drawCode(ctx,code,223,top,754);
    else placeholder(top);
    ctx.fillStyle=ink;
    if(caption)textLine(caption,number ? top+866 : top+918,88,943);
    if(number) {
      const row=caption ? top+1038 : top+916;
      textLine('Стол '+number,row,61,505,false,580);
      if(!plain){
        for(const s of [-1,1]) {
          ctx.save();ctx.translate(600,row);ctx.scale(s,1);
          ctx.fillStyle=accent;
          stroke('M274 0H357',5);
          if(style==='cherry')dot(383,0,11);
          else star(388,0,21);
          ctx.restore();
        }
      }
    }
    ctx.restore();
    card.setAttribute('aria-label',[label,number && 'Стол '+number,caption,code?'QR-код меню':'Без QR-кода'].filter(Boolean).join('. '));
  }

  function updateQR() {
    const address = clean('url');
    if(lastAddress === address) return;
    lastAddress=address;code=null;qrError='';
    const error='Вставьте полный адрес меню, который начинается с https:// или http://.';
    if(address) {
      let url;
      try { url=new URL(address); } catch { qrError=error; }
      if(!url || !/^https?:\/\/[^/]/i.test(address) || !url.hostname ||
        url.username || url.password || /[\s\\]/.test(address)) qrError=error;
      else if(url.href.length>512) qrError='Для печати нужна ссылка короче 513 символов.';
      else {
        try {
          const QR = window.qrcodegen.QrCode;
          code=QR.encodeText(url.href, QR.Ecc.QUARTILE);
        } catch {
          qrError='Не удалось создать QR-код. Обновите страницу или попробуйте более короткую ссылку.';
        }
      }
    }
    id('preview').textContent=code ? 'Перед печатью наведите камеру на код и проверьте, что открылось меню вашего заведения.'
      : 'Здесь появится QR-код, когда вы добавите ссылку.';
  }
  function contrast() {
    const lightness = key => {
      const rgb=id(key).value.slice(1).match(/../g).map(s=>parseInt(s,16)/255)
        .map(v=>v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
      return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
    };
    const a=lightness('ink')+.05, b=lightness('paper')+.05;
    id('contrast').textContent=Math.max(a,b)/Math.min(a,b) < 4.5
      ? 'Надписи могут сливаться с фоном. Выберите более контрастные цвета.' : '';
  }
  function update() {
    id('result').textContent='';
    id('result').classList.remove('success');
    id('accent').closest('label').hidden = theme()==='plain';
    id('url-error').textContent='';
    id('url').removeAttribute('aria-invalid');
    updateQR();contrast();render();
  }
  form.addEventListener('input',e=>{
    if (e.target.name==='theme'){
      const palette=palettes[theme()];
      ['paper','ink','accent'].forEach((key,i)=>id(key).value=palette[i]);
      if(card.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        card.animate([{opacity:.78},{opacity:1}],{duration:180,easing:'ease-out'});
      }
    }
    if(e.target!==id('logo'))update();
  });
  id('url').addEventListener('blur',()=>{
    if(qrError){
      id('url-error').textContent=qrError;
      id('url').setAttribute('aria-invalid','true');
    }
  });

  function resetUpload() {
    id('logo').value='';id('file-label').textContent='Свой логотип';
    id('file-info').textContent='PNG, JPG, WebP до 5 МБ';
    id('remove').hidden=true;
  }
  id('logo').addEventListener('change', async e=>{
    const file=e.target.files[0];
    if(!file)return;
    const token=++fileToken;
    let src;
    loading=true; id('file-error').textContent='';
    id('file-label').textContent='Открываем…';
    try {
      if(file.size>5*1024*1024)throw new Error('Файл больше 5 МБ. Выберите изображение меньшего размера.');
      const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
      const magic=String.fromCharCode(...bytes);
      if(!((file.type==='image/png'&&magic.startsWith('\x89PNG\r\n\x1a\n')) ||
          (file.type==='image/jpeg'&&magic.startsWith('\xff\xd8\xff')) ||
          (file.type==='image/webp'&&magic.startsWith('RIFF')&&magic.endsWith('WEBP'))))
        throw new Error('Выберите изображение PNG, JPG или WebP.');
      src=URL.createObjectURL(file);
      const image=new Image();image.src=src;
      await image.decode();
      if(token!==fileToken)return;
      if(image.naturalWidth*image.naturalHeight>25000000)
        throw new Error('Выберите изображение до 25 мегапикселей.');
      const ratio=Math.min(1,1024/Math.max(image.naturalWidth,image.naturalHeight));
      const bitmap=document.createElement('canvas');
      bitmap.width=Math.max(1,Math.round(image.naturalWidth*ratio));
      bitmap.height=Math.max(1,Math.round(image.naturalHeight*ratio));
      bitmap.getContext('2d').drawImage(image,0,0,bitmap.width,bitmap.height);
      logo=bitmap;
      id('file-label').textContent='Сменить логотип';
      id('file-info').textContent='Логотип добавлен';
      id('remove').hidden=false;
    } catch (err) {
      if(token!==fileToken)return;
      id('file-error').textContent=err instanceof DOMException ?
        'Не удалось открыть изображение. Выберите другой файл.' : err.message;
      id('logo').value='';
      if(!logo) resetUpload();
      else id('file-label').textContent='Сменить логотип';
    } finally {
      if(src)URL.revokeObjectURL(src);
      if(token===fileToken){loading=false; update();}
    }
  });
  id('remove').onclick=()=>{
    ++fileToken;loading=false;logo=null;resetUpload();
    id('file-error').textContent=''; update();id('logo').focus();
  };

  async function save(onlyCode) {
    await faces;update();
    if(!code) {
      id('url-error').textContent=qrError||'Сначала вставьте ссылку на меню, чтобы создать QR-код.';
      id('url').setAttribute('aria-invalid','true');id('url').focus();return;
    }
    if(!onlyCode && !clean('name')){
      id('result').textContent='Укажите название заведения.';
      id('name').focus();return;
    }
    if(!onlyCode && loading){id('result').textContent='Дождитесь загрузки логотипа.';return;}
    let output=card;
    if(onlyCode) {
      output=document.createElement('canvas');
      output.width=output.height=1200;
      const print=output.getContext('2d');
      print.fillStyle='#fff'; print.fillRect(0,0,1200,1200);
      drawCode(print,code,0,0,1200);
    }
    try {
      const blob=await new Promise(resolve=>output.toBlob(resolve,'image/png'));
      if(!blob)throw new Error('PNG');
      const link=document.createElement('a');
      link.href=URL.createObjectURL(blob);
      const number=clean('table').replace(/[^\p{L}\p{N}-]/gu,'');
      link.download=onlyCode ? 'qr-menu.png' : 'table-sign'+(number?'-'+number:'')+'.png';
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      id('result').classList.add('success');
      id('result').textContent= (onlyCode ? 'QR-код' : 'Макет')+' готов. Проверьте ссылку камерой телефона перед печатью.';
    }catch {
      id('result').textContent='Не удалось сохранить файл. Попробуйте ещё раз.';
    }
  }
  const large=id('large');
  id('zoom').onclick=document.querySelector('.paper').onclick=()=>{
    const copy=id('large-card');
    copy.getContext('2d').drawImage(card,0,0);
    copy.setAttribute('aria-label',card.getAttribute('aria-label'));
    large.showModal();
  };
  id('close').onclick=()=>large.close();
  large.onclick=e=>{if(e.target===large)large.close();};
  id('qr-only').onclick=()=>save(true);
  form.addEventListener('submit',e=>{e.preventDefault();save(false);});
  const preset=new URLSearchParams(location.search).get('style');
  if(Object.prototype.hasOwnProperty.call(palettes,preset)) {
    form.elements.theme.value=preset;
    ['paper','ink','accent'].forEach((key,i)=>id(key).value=palettes[preset][i]);
    if(preset==='wheat'){id('name').value='Бидай';id('table').value='12';}
    if(preset==='cherry'){id('name').value='Вишня';id('table').value='4';}
  }
  if (!window.qrcodegen?.QrCode) {
    id('result').classList.remove('loading');
    id('result').textContent='Не удалось загрузить генератор QR-кода. Проверьте соединение и обновите страницу.';
    return;
  }
  // Only enable inputs after the generator and submit handler are available.
  form.querySelectorAll('fieldset, #save, #qr-only').forEach(control=>{ control.disabled=false; });
  id('result').classList.remove('loading');
  update();
  faces.then(render);
  window.addEventListener('pageshow',event=>{ if(event.persisted)update(); });
})();
