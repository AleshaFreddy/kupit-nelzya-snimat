(function(){
const A=window.ATLAS,NS='http://www.w3.org/2000/svg',fmt=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n);
function el(type,cls,text){const e=document.createElement(type);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function svg(tag,attrs={}){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
function color(n){let t=Math.max(0,Math.min(1,(n-244000)/575000));const a=[253,234,200],b=[166,60,12];return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')}

function nativeMap(container,selectFn,initialName=''){
  const wrap=el('div','atlas-wrap pixel-vis-card'),head=el('div','atlas-heading'),canvas=el('div','atlas-canvas'),panel=el('aside','atlas-card');
  head.append(el('div','atlas-heading-label','Пиксельная карта Москвы · медиана цены, ₽/м²'));
  const search=el('input','atlas-search');search.type='search';search.placeholder='Найти район...';search.setAttribute('aria-label','Найти район');
  const suggestions=el('div','atlas-suggestions');head.append(search,suggestions);
  const control=el('button','atlas-reset','Вся Москва');control.type='button';const center=el('button','atlas-reset','Основная Москва');center.type='button';const newM=el('button','atlas-reset','Новая Москва');newM.type='button';head.append(control,center,newM);
  const root=svg('svg',{viewBox:A.coreBounds.join(' '),role:'group','aria-label':'Пиксельная карта 126 районов и округов Москвы',class:'atlas-svg'}),shapes=svg('g');root.append(shapes);canvas.append(root);
  const legend=el('div','atlas-legend');legend.append(el('span','','244 тыс.'),el('i'),el('span','','819 тыс. ₽/м²'));canvas.append(legend);
  wrap.append(head,canvas,panel);
  const credit=el('p','atlas-source');
  credit.innerHTML='На основе <a href="https://public.flourish.studio/visualisation/31323704/" target="_blank" rel="noopener">пиксельной карты Flourish</a> и <a href="https://public.flourish.studio/visualisation/31311890/" target="_blank" rel="noopener">исходной карты районов</a> · GetFlip, Sobroker (Восточный), OSM · Автор: Панина Елизавета.';
  wrap.append(credit);container.append(wrap);
  let current=A.coreBounds.slice(),raf=0,selected=null;const nodes=new Map();
  function camera(box){cancelAnimationFrame(raf);const from=current.slice(),dest=box.slice(),start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;function anim(t){const u=reduced?1:Math.min(1,(t-start)/520),e=1-Math.pow(1-u,3);current=from.map((v,i)=>v+(dest[i]-v)*e);root.setAttribute('viewBox',current.join(' '));if(u<1)raf=requestAnimationFrame(anim)}raf=requestAnimationFrame(anim)}
  function reset(box=A.coreBounds){selected=null;nodes.forEach(n=>n.classList.remove('selected'));camera(box);panel.replaceChildren(el('p','atlas-kicker','Выбор района'),el('h3','','Где будет жить Женя?'),el('p','','Нажми на любой район на карте. Он приблизится, появятся медианная цена за метр и расстояние до центра.'),el('p','atlas-note','Новая Москва показана двумя округами (НАО и ТАО). Расстояние – по прямой до Кремля.'));search.value='';suggestions.replaceChildren()}
  function show(d){selected=d;nodes.forEach(n=>n.classList.remove('selected'));nodes.get(d.name)?.classList.add('selected');const [x0,y0,x1,y1]=d.bounds,w=Math.max(105,(x1-x0)*1.8,(y1-y0)*1.8*920/640),h=w*640/920;camera([(x0+x1-w)/2,(y0+y1-h)/2,w,h]);panel.replaceChildren(el('p','atlas-kicker',d.okrug),el('h3','',d.name),el('span','atlas-value',fmt(d.price)+' ₽'),el('p','atlas-label','Медианная цена 1 м²'),el('span','atlas-value','≈ '+d.distance.toLocaleString('ru-RU')+' км'),el('p','atlas-label','До Кремля по прямой'),el('p','atlas-note','Квартира 35 м² по этой цене: '+fmt(d.price*35)+' ₽.'));if(selectFn){const btn=el('button','btn primary atlas-choose','Выбрать этот район');btn.type='button';btn.onclick=()=>selectFn(d);panel.append(btn)}search.value=d.name;suggestions.replaceChildren()}
  for(const d of A.districts){const p=svg('path',{d:d.pixelPath||d.path,fill:color(d.price),stroke:'#b7895c','stroke-width':0.65,'fill-rule':'evenodd',tabindex:'0',role:'button','aria-label':d.name+', '+fmt(d.price)+' рублей за квадратный метр','vector-effect':'non-scaling-stroke'});p.classList.add('atlas-district');p.append(svg('title'));p.firstChild.textContent=d.name+' · '+fmt(d.price)+' ₽/м²';p.onclick=()=>show(d);p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(d)}};shapes.append(p);nodes.set(d.name,p)}
  search.addEventListener('input',()=>{suggestions.replaceChildren();let v=search.value.trim().toLowerCase();if(!v)return;for(const d of A.districts.filter(q=>q.name.toLowerCase().includes(v)).slice(0,7)){const button=el('button','',d.name);button.onclick=()=>show(d);suggestions.append(button)}});
  control.onclick=()=>reset([0,0,920,640]);center.onclick=()=>reset(A.coreBounds);newM.onclick=()=>{reset([212,248,430,374])};reset();if(initialName){let item=A.districts.find(d=>d.name===initialName);if(item)show(item)}return {reset,show}
}

function mortgageDonut(section){
 const names=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт'];
 const fullNames=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь'];
 const palette=['#983E0A','#B95312','#D16D22','#E18636','#EB9B4C','#F0AC62','#F3BC7A','#F6CA90','#F8D7A7','#FAE2BE','#FBEAD1'];
 section.classList.add('pixel-vis-card');
 section.append(el('h3','','Выдача ипотек по 11 регионам · 2026'),el('p','cube-desc','Нажмите на месяц, чтобы увидеть, сколько кредитов выдали в Москве и других регионах.'));
 const pills=el('div','px-month-pills');
 section.append(pills);
 const body=el('div','atlas-donut-layout'),graphic=svg('svg',{viewBox:'0 0 310 310',role:'img',class:'atlas-donut-svg'}),ring=svg('g'),totalLabel=svg('text',{x:155,y:150,'text-anchor':'middle',fill:'#361f10','font-size':26,'font-weight':800}),totalSub=svg('text',{x:155,y:174,'text-anchor':'middle',fill:'#755136','font-size':13}),legend=el('ul','atlas-donut-legend');
 totalSub.textContent='кредитов за месяц';graphic.append(ring,totalLabel,totalSub);body.append(graphic,legend);section.append(body);
 function arc(a,b){const point=(r,t)=>[155+r*Math.sin(t),155-r*Math.cos(t)].map(v=>v.toFixed(2)).join(',');const outer=130,inner=68,large=b-a>Math.PI?1:0;return 'M'+point(outer,a)+' A'+outer+','+outer+' 0 '+large+',1 '+point(outer,b)+' L'+point(inner,b)+' A'+inner+','+inner+' 0 '+large+',0 '+point(inner,a)+' Z'}
 const btns=names.map((m,i)=>{const b=el('button','px-pill',m);b.type='button';b.onclick=()=>draw(i);pills.append(b);return b});
 function draw(i){
  btns.forEach((b,idx)=>b.setAttribute('aria-pressed',String(idx===i)));
  const total=A.mortgages.reduce((n,r)=>n+r.months[i],0),maxReg=Math.max(...A.mortgages.map(r=>r.months[i]));
  let t=0;ring.replaceChildren();legend.replaceChildren();totalLabel.textContent=fmt(total);totalSub.textContent=fullNames[i]+' 2026';
  graphic.setAttribute('aria-label',fullNames[i]+' 2026: '+fmt(total)+' выданных кредитов в 11 регионах');
  A.mortgages.forEach((r,j)=>{
   const n=r.months[i],a=t,b=t+n/total*Math.PI*2,col=palette[j];t=b;
   const wedge=svg('path',{d:arc(a+.012,b-.012),fill:col,stroke:'#fff8ee','stroke-width':1.5});
   const title=svg('title');title.textContent=r.name+': '+fmt(n)+' кредитов';wedge.append(title);ring.append(wedge);
   const item=el('li',j===0?'atlas-donut-moscow':''),chip=el('i'),bar=el('span','px-mini-bar');
   chip.style.backgroundColor=col;bar.style.setProperty('--bw',(n/maxReg*100).toFixed(1)+'%');bar.style.setProperty('--bc',col);
   const nameWrap=el('div','px-leg-name');nameWrap.append(el('span','',r.name),bar);
   item.append(chip,nameWrap,el('strong','',fmt(n)));legend.append(item);
  });
 }
 draw(9);
 const foot=el('p','atlas-source');
 foot.innerHTML='На основе <a href="https://public.flourish.studio/visualisation/31323843/" target="_blank" rel="noopener">оригинала во Flourish</a> · Банк России · Автор: Панина Елизавета.';
 section.append(foot);
}

function regionalPriceChart(section,mode,selected){
 const mean=mode==='mean',median=mode==='median',max=900000;
 section.classList.add('pixel-vis-card');
 section.append(
  el('h3','',mean?'Средняя цена по 10 районам (ИРН)':median?'Медианная цена по 10 районам (GetFlip)':'Средняя и медианная цена по 10 районам'),
  el('p','cube-desc',mean?'Среднее арифметическое по базе ИРН (ноябрь 2026), ₽/м². Каждый пиксельный блок – шаг цены.':median?'Медиана объявлений GetFlip (декабрь 2026), ₽/м². Половина объявлений дешевле, половина дороже.':'Сравнение двух баз на общей шкале от 0 до 900 тыс. ₽/м².')
 );
 const chart=el('div','atlas-price-bars px-bars'),tick=el('div','atlas-price-ticks');
 tick.append(el('span'));const scale=el('div','atlas-price-scale');[0,300,600,900].forEach(v=>scale.append(el('span','',v===900?'900 тыс.':String(v))));tick.append(scale,el('span'));chart.append(tick);
 for(const d of A.compare){
  const row=el('div','atlas-price-row'+(d.name===selected?' selected-price':'')),track=el('div','atlas-price-track'),value=el('div','atlas-price-values');
  for(const key of (mean?['mean']:median?['median']:['mean','median'])){
   const bar=el('div','atlas-price-bar px-segmented '+key);
   bar.style.width=(d[key]/max*100)+'%';
   bar.title=d.name+': '+fmt(d[key])+' ₽/м²';
   track.append(bar);value.append(el('strong','',fmt(d[key])+' ₽'));
  }
  row.append(el('span','atlas-price-name',d.name),track,value);chart.append(row);
 }
 section.append(chart);
 const foot=el('p','atlas-source');
 foot.innerHTML='На основе <a href="https://public.flourish.studio/visualisation/31323716/" target="_blank" rel="noopener">оригинала во Flourish</a> · ИРН и GetFlip · Автор: Панина Елизавета.';
 section.append(foot);
}

function cubeChart(container,mode='mortgages',selected=''){
 const section=el('section','cube-chart atlas-chart-v6');container.append(section);section.classList.add('in-view');
 if(mode==='mortgages')mortgageDonut(section);else regionalPriceChart(section,mode,selected);
 return section;
}

function pairedPrices(container){
 const ds=A.priceTimeline, sec=el('section','timeline-chart atlas-chart-v6 pixel-vis-card');container.append(sec);
 sec.append(el('h3','','Как росли цены на жильё: 39 кварталов (2017–2026)'),el('p','cube-desc','Ведите мышкой по графику или двигайте ползунок, чтобы сравнить новостройки и вторичку в любом квартале.'));
 const info=el('div','timeline-info'),panels=el('div','atlas-price-panels'),control=el('input','timeline-range');
 control.type='range';Object.assign(control,{min:0,max:ds.length-1,step:1,value:ds.length-1});control.setAttribute('aria-label','Выбрать квартал для обоих рынков');
 sec.append(info,panels,control);
 const width=420,x0=52,x1=404,y0=16,y1=178,max=550000,x=i=>x0+(x1-x0)*i/(ds.length-1),y=v=>y1-v/max*(y1-y0);
 const widgets=[];
 const addText=(g,text,attrs)=>{const t=svg('text',{fill:'#6c4b32','font-size':11,...attrs});t.textContent=text;g.append(t)};
 for(const [key,name,color] of [['s','Вторичное жильё','#d4873a'],['p','Новостройки','#9e420e']]){
  const panel=el('figure','atlas-line-panel'),g=svg('svg',{viewBox:'0 0 '+width+' 206',class:'timeline-svg interactive-svg',role:'img','aria-label':name+', 39 кварталов'});
  panel.append(el('figcaption','',name),g);panels.append(panel);
  for(const value of [0,100000,200000,300000,400000,500000]){const yy=y(value);g.append(svg('line',{x1:x0,x2:x1,y1:yy,y2:yy,stroke:'#eddac4'}));addText(g,value?value/1000+' тыс.':'0',{x:x0-6,y:yy+4,'text-anchor':'end'})}
  for(const i of [0,8,16,24,32,38])addText(g,ds[i].q.slice(0,4),{x:x(i),y:195,'text-anchor':'middle'});
  // Stepped pixel-art polyline
  let stepPath='';
  ds.forEach((d,i)=>{const xx=x(i).toFixed(1),yy=y(d[key]).toFixed(1);stepPath+=i?' H'+xx+' V'+yy:'M'+xx+','+yy});
  g.append(svg('path',{d:stepPath+' L'+x1+','+y1+' L'+x0+','+y1+' Z',fill:color,opacity:.14}),svg('path',{d:stepPath,fill:'none',stroke:color,'stroke-width':3.2,'shape-rendering':'crispEdges'}));
  const cursor=svg('line',{y1:y0,y2:y1,stroke:'#6f4a2e','stroke-dasharray':'4 4'}),dot=svg('rect',{width:10,height:10,fill:color,stroke:'#fff8eb','stroke-width':2});
  g.append(cursor,dot);widgets.push({key,cursor,dot});
  const handle=ev=>{const r=g.getBoundingClientRect();const value=(ev.clientX-r.left)*width/r.width;set(Math.round((value-x0)*(ds.length-1)/(x1-x0)))};
  g.addEventListener('pointermove',ev=>{if(ev.pointerType!=='touch')handle(ev)});g.addEventListener('pointerdown',handle);
 }
 function set(i){i=Math.max(0,Math.min(ds.length-1,i));const d=ds[i],xx=x(i);control.value=i;control.setAttribute('aria-valuetext',d.q);for(const {key,cursor,dot} of widgets){cursor.setAttribute('x1',xx);cursor.setAttribute('x2',xx);dot.setAttribute('x',xx-5);dot.setAttribute('y',y(d[key])-5)}
  info.replaceChildren(el('strong','',d.q),el('span','light-series','Вторичка: '+fmt(d.s)+' ₽/м²'),el('span','dark-series','Новостройки: '+fmt(d.p)+' ₽/м²'))}
 control.oninput=()=>set(+control.value);set(ds.length-1);
 const foot=el('p','atlas-source');
 foot.innerHTML='На основе <a href="https://datawrapper.dwcdn.net/aLeMW/1/" target="_blank" rel="noopener">оригинала в Datawrapper</a> · Росстат, Банк России · Автор: Панина Елизавета.';
 sec.append(foot);
}

function timeline(container,kind='prices'){
 if(kind!=='rates')return pairedPrices(container);
 const sec=el('section','timeline-chart pixel-vis-card'),R=window.MORTGAGE_RATES;
 const ds=(R?.months||[]).map((q,i)=>({q,p:R.all[i],s:R.ddu[i]}));
 if(!ds?.length){sec.append(el('p','','История показателя временно недоступна.'));container.append(sec);return}
 sec.append(el('h3','','Ставки по выданным ипотекам в Москве (2019–2026)'),el('p','cube-desc','Январь 2019 – октябрь 2026 года, % годовых с учётом льготных выдач. Ведите мышкой или двигайте ползунок.'));
 const info=el('div','timeline-info'),control=el('input','timeline-range');
 control.type='range';Object.assign(control,{min:0,max:ds.length-1,step:1,value:ds.length-1});control.setAttribute('aria-label','Выбрать месяц');
 const rateLabels=el('div','atlas-rate-labels');
 rateLabels.append(el('span','atlas-rate-all','Все ипотеки (ИЖК)'),el('span','atlas-rate-ddu','Новостройки по ДДУ (льготный сегмент)'));
 sec.append(rateLabels,info);
 const W=800,H=330,x0=56,x1=776,y0=20,y1=284,max=16,x=i=>x0+(x1-x0)*i/(ds.length-1),y=v=>y1-(v/max)*(y1-y0);
 const graphic=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'График ставок ЦБ за 94 месяца',class:'timeline-svg interactive-svg'});
 sec.append(graphic,control);container.append(sec);
 for(let i=0;i<=4;i++){const n=max*i/4,yy=y(n);graphic.append(svg('line',{x1:x0,x2:x1,y1:yy,y2:yy,stroke:'#ebd7be','stroke-width':1}));const t=svg('text',{x:x0-8,y:yy+4,'text-anchor':'end',fill:'#694a30','font-size':12});t.textContent=Math.round(n)+'%';graphic.append(t)}
 for(let i=0;i<ds.length;i+=12){const t=svg('text',{x:x(i),y:312,'text-anchor':'middle',fill:'#694a30','font-size':12});t.textContent=ds[i].q.slice(0,4);graphic.append(t)}
 const stepPath=key=>{let s='';ds.forEach((d,i)=>{const xx=x(i).toFixed(1),yy=y(d[key]).toFixed(1);s+=i?' H'+xx+' V'+yy:'M'+xx+','+yy});return s};
 graphic.append(svg('path',{d:stepPath('p')+' L'+x1+','+y1+' L'+x0+','+y1+' Z',fill:'#ecc48e',opacity:.32}));
 for(const [key,col] of [['p','#a1450e'],['s','#de9245']]){graphic.append(svg('path',{d:stepPath(key),fill:'none',stroke:col,'stroke-width':3,'shape-rendering':'crispEdges'}))}
 const cursor=svg('line',{x1:x1,x2:x1,y1:y0,y2:y1,stroke:'#684229','stroke-width':1.5,'stroke-dasharray':'4 4'}),points=['p','s'].map((k,i)=>svg('rect',{x:x1-5,y:y(ds.at(-1)[k])-5,width:10,height:10,fill:i?'#de9245':'#a1450e',stroke:'#fff8eb','stroke-width':2}));
 graphic.append(cursor,...points);
 const value=v=>Number(v).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+'%';
 const set=i=>{i=Math.max(0,Math.min(ds.length-1,i));const d=ds[i],xx=x(i);control.value=i;control.setAttribute('aria-valuetext',d.q);cursor.setAttribute('x1',xx);cursor.setAttribute('x2',xx);for(const [j,k] of ['p','s'].entries()){points[j].setAttribute('x',xx-5);points[j].setAttribute('y',y(d[k])-5)}info.replaceChildren(el('strong','',d.q),el('span','dark-series','Все ИЖК: '+value(d.p)),el('span','light-series','По ДДУ: '+value(d.s)))};
 control.oninput=()=>set(+control.value);
 const move=ev=>{const r=graphic.getBoundingClientRect();const xx=(ev.clientX-r.left)*W/r.width;set(Math.round((xx-x0)*(ds.length-1)/(x1-x0)))};
 graphic.addEventListener('pointermove',ev=>{if(ev.pointerType!=='touch')move(ev)});graphic.addEventListener('pointerdown',move);
 set(ds.length-1);
 const foot=el('p','atlas-source');foot.innerHTML='Источники: <a href="https://www.cbr.ru/vfs/statistics/BankSector/Mortgage/02_13_Rates_mortgage.xlsx" target="_blank" rel="noopener">ЦБ: все ИЖК</a>, <a href="https://www.cbr.ru/vfs/statistics/BankSector/Mortgage/02_17_Rates_scpa_mortgage.xlsx" target="_blank" rel="noopener">ЦБ: ДДУ</a>.';sec.append(foot);
 const key=el('aside','atlas-key-rate');key.append(el('strong','','Ключевая ставка ЦБ: 14% (решение от 18.12.2026)'),el('p','','Ключевая ставка задаёт стоимость денег для банков, но коммерческая ипотека всегда выше неё, а льготные программы – ниже за счёт бюджета.'));
 const decision=el('a','','Пресс-релиз Банка России');decision.href='https://www.cbr.ru/press/pr/?file=18122026_133000Key.htm';decision.target='_blank';decision.rel='noopener';key.append(decision);sec.append(key);
}

const routeCentre={name:'Условный центр',okrug:'ЦАО',distance:0,point:[547,210],isCentre:true};
function routeDistrict(name){
 if(name&&typeof name==='object')name=name.name||name.okrug;
 const n=String(name??'').trim().toLowerCase().replace(/ё/g,'е');
 if(['центр','условный центр','работа в центре','центр москвы','кремль','center','centre','цao','цао'].includes(n))return routeCentre;
 if(n==='нао')return A.districts.find(d=>d.okrug==='НАО')||null;
 if(n==='тао')return A.districts.find(d=>d.okrug==='ТАО')||null;
 return A.districts.find(d=>d.name.toLowerCase().replace(/ё/g,'е')===n)||null;
}
function commuteMinutes(districtName){
 const d=routeDistrict(districtName);if(!d||!Number.isFinite(d.distance))return null;
 const n=d.distance;
 return n<=5?30:n<=10?45:n<=18?60:n<=30?75:n<=40?85:100;
}
function moveRoute(container,fromName,toName,cb){
 const section=el('section','atlas-route pixel-vis-card');container.append(section);
 const from=routeDistrict(fromName||'центр'),to=routeDistrict(toName),fromMinutes=commuteMinutes(from?.name),toMinutes=commuteMinutes(to?.name);
 const minutes=to?.isCentre?fromMinutes:toMinutes,readout=el('div','atlas-route-readout');
 const result={minutes,fromMinutes,toMinutes,readout,from:from?.name??null,to:to?.name??null,replay:()=>{},cancel:()=>{}};
 if(!from||!to){section.append(el('p','atlas-note','Маршрут недоступен: район не найден на карте.'));readout.textContent='Время до центра не определено';section.append(readout);return result}
 section.append(el('h3','','Маршрут по пиксельной карте'),el('p','atlas-route-description','Схематичное перемещение между районами Москвы.'));
 const center=d=>d.point||[(d.bounds[0]+d.bounds[2])/2,(d.bounds[1]+d.bounds[3])/2],start=center(from),end=center(to),mid=routeCentre.point;
 const xs=[start[0],end[0],mid[0]],ys=[start[1],end[1],mid[1]],cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
 const w=Math.min(920,Math.max(145,Math.max(...xs)-Math.min(...xs)+100,(Math.max(...ys)-Math.min(...ys)+90)*1.62)),h=w/1.62;
 const left=Math.max(0,Math.min(920-w,cx-w/2)),top=Math.max(0,Math.min(640-h,cy-h/2)),unit=w/600;
 const g=svg('svg',{viewBox:[left,top,w,h].join(' '),role:'img','aria-label':'Схема движения: '+from.name+' → '+to.name,class:'atlas-route-map'}),map=svg('g'),overlay=svg('g');
 for(const d of A.districts){const isFrom=d.name===from.name,isTo=d.name===to.name,p=svg('path',{d:d.pixelPath||d.path,fill:isTo?'#E7B878':isFrom?'#D8C7A8':'#F4E9D1',stroke:isTo?'#A64F1D':'#BDAB8D','stroke-width':isTo?1.5:.65,'vector-effect':'non-scaling-stroke','fill-rule':'evenodd'});map.append(p)}
 const line=svg('path',{d:'M'+start.join(',')+' L'+end.join(','),fill:'none',stroke:'#9E551D','stroke-width':3,'stroke-dasharray':'7 5','stroke-linecap':'round','vector-effect':'non-scaling-stroke'});
 const marker=(pos,color,r)=>svg('circle',{cx:pos[0],cy:pos[1],r:r*unit,fill:color,stroke:'#fff8e9','stroke-width':1.6,'vector-effect':'non-scaling-stroke'});
 const dot=marker(start,'#452819',6),startPin=marker(start,'#8C6D40',7),endPin=marker(end,'#C35220',7.5),centrePin=marker(mid,'#6B7954',5);
 const centreTitle=svg('title');centreTitle.textContent='Условная точка работы в центре';centrePin.append(centreTitle);
 overlay.append(line,centrePin,startPin,endPin,dot);g.append(map,overlay);section.append(g);
 const labels=el('div','atlas-route-labels'),endpoint=(kind,d,minutes)=>{const card=el('div','atlas-route-endpoint '+kind),tag=el('small','',kind==='origin'?'Отправление':'Назначение');card.append(tag,el('strong','',d.name));if(!d.isCentre)card.append(el('span','',Number(d.distance).toLocaleString('ru-RU')+' км до Кремля · '+minutes+' мин. до центра (сценарий)'));else card.append(el('span','','Условная точка в центре города'));return card};
 labels.append(endpoint('origin',from,fromMinutes),endpoint('destination',to,toMinutes));section.append(labels);
 const home=to.isCentre?from:to,time=minutes===null?'Н/Д':minutes>=60?Math.floor(minutes/60)+' ч'+(minutes%60?' '+minutes%60+' мин':''):minutes+' мин';
 readout.setAttribute('role','status');readout.append(el('span','atlas-route-minutes',time),el('strong','','Условное время до работы в центре'),el('small','',home.isCentre?'Поездка в пределах центра':home.name+' · '+Number(home.distance).toLocaleString('ru-RU')+' км до Кремля по прямой'));section.append(readout);
 const button=el('button','atlas-route-replay','Повторить маршрут');button.type='button';section.append(button);
 let anim=0,done=false;const complete=()=>{if(!done){done=true;if(typeof cb==='function')cb(result)}};
 function cancel(){if(anim){cancelAnimationFrame(anim);anim=0}}
 function replay(){cancel();const started=performance.now(),reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame=now=>{const t=reduced?1:Math.min(1,Math.max(0,(now-started)/1600)),e=t*t*(3-2*t);dot.setAttribute('cx',start[0]+(end[0]-start[0])*e);dot.setAttribute('cy',start[1]+(end[1]-start[1])*e);if(t<1&&section.isConnected)anim=requestAnimationFrame(frame);else{anim=0;if(t===1)complete()}};
  anim=requestAnimationFrame(frame);
 }
 result.replay=replay;result.cancel=cancel;button.onclick=replay;replay();return result;
}
window.Atlas={nativeMap,cubeChart,timeline,moveRoute,commuteMinutes};
})();