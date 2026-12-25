(function(){
const A=window.ATLAS,NS='http://www.w3.org/2000/svg',fmt=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n);
function el(type,cls,text){const e=document.createElement(type);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function svg(tag,attrs={}){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
function color(n){let t=Math.max(0,Math.min(1,(n-244000)/575000));const a=[255,228,186],b=[151,54,9];return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function nativeMap(container,selectFn,initialName=''){
  const wrap=el('div','atlas-wrap'),head=el('div','atlas-heading'),canvas=el('div','atlas-canvas'),panel=el('aside','atlas-card');
  head.append(el('div','atlas-heading-label','Москва · медианная цена предложения, ₽/м²'));
  const search=el('input','atlas-search');search.type='search';search.placeholder='Найти район';search.setAttribute('aria-label','Найти район');
  const suggestions=el('div','atlas-suggestions');head.append(search,suggestions);
  const control=el('button','atlas-reset','Вся Москва');control.type='button';const center=el('button','atlas-reset','Ближе к центру');center.type='button';const newM=el('button','atlas-reset','Новая Москва');newM.type='button';head.append(control,center,newM);
  const root=svg('svg',{viewBox:A.coreBounds.join(' '),role:'group','aria-label':'Интерактивная карта 126 районов и округов Москвы',class:'atlas-svg'}),shapes=svg('g');root.append(shapes);canvas.append(root);
  const legend=el('div','atlas-legend');legend.append(el('span','','244 тыс.'),el('i'),el('span','','819 тыс. ₽/м²'));canvas.append(legend);
  wrap.append(head,canvas,panel);
  const credit=el('p','atlas-source');credit.innerHTML='Источники: <a href="https://getflip.ru/ceny/" target="_blank" rel="noopener">GetFlip</a>, <a href="https://sobroker.ru/ceny/moskva/vostochnyy/" target="_blank" rel="noopener">Sobroker (Восточный)</a>, <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>. <a href="https://public.flourish.studio/visualisation/31311890/" target="_blank" rel="noopener">Исходная интерактивная карта</a>. Автор: Панина Елизавета.';
  wrap.append(credit);const mapHost=el('div','atlas-map-host');mapHost.append(wrap);container.append(mapHost);
  originalEmbed(mapHost, 'https://flo.uri.sh/visualisation/31311890/embed', 'Медианная цена квадратного метра по районам Москвы', 720, {defaultOriginal:false, extraLinks:[['https://public.flourish.studio/visualisation/31323704/','Пиксельная карта (Flourish)']], caveat:'Карта выбора на сайте использует те же исходные данные GetFlip; для района Восточный добавлен отдельно подписанный источник Sobroker. Это адаптация для интерактивного выбора, не новый проект Flourish.'});
  let current=A.coreBounds.slice(),raf=0,selected=null;const nodes=new Map();
  function camera(box){cancelAnimationFrame(raf);const from=current.slice(),dest=box.slice(),start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;function anim(t){const u=reduced?1:Math.min(1,(t-start)/570),e=1-Math.pow(1-u,3);current=from.map((v,i)=>v+(dest[i]-v)*e);root.setAttribute('viewBox',current.join(' '));if(u<1)raf=requestAnimationFrame(anim)}raf=requestAnimationFrame(anim)}
  function reset(box=A.coreBounds){selected=null;nodes.forEach(n=>n.classList.remove('selected'));camera(box);panel.replaceChildren(el('p','atlas-kicker','Выбор района'),el('h3','','Где будет жить Женя?'),el('p','','Нажми на любой район на карте. Он приблизится, появятся медианная цена за метр и расстояние до Кремля.'),el('p','atlas-note','Новая Москва показана двумя округами. Расстояние по прямой от центра территории, а не время пути.'));search.value='';suggestions.replaceChildren()}
  function show(d){selected=d;nodes.forEach(n=>n.classList.remove('selected'));nodes.get(d.name)?.classList.add('selected');const [x0,y0,x1,y1]=d.bounds,w=Math.max(105,(x1-x0)*1.8,(y1-y0)*1.8*920/640),h=w*640/920;camera([(x0+x1-w)/2,(y0+y1-h)/2,w,h]);panel.replaceChildren(el('p','atlas-kicker',d.okrug),el('h3','',d.name),el('span','atlas-value',fmt(d.price)+' ₽'),el('p','atlas-label','Медианная цена 1 м²'),el('span','atlas-value','≈ '+d.distance.toLocaleString('ru-RU')+' км'),el('p','atlas-label','До Кремля по прямой'),el('p','atlas-note','35 м² по этой медиане: '+fmt(d.price*35)+' ₽. Условная оценка, не цена конкретной квартиры.'));if(selectFn){const btn=el('button','btn primary atlas-choose','Женя выбирает этот район');btn.type='button';btn.onclick=()=>selectFn(d);panel.append(btn)}search.value=d.name;suggestions.replaceChildren()}
  for(const d of A.districts){const p=svg('path',{d:d.pixelPath||d.path,fill:color(d.price),stroke:'#ae8155','stroke-width':0.65,'fill-rule':'evenodd',tabindex:'0',role:'button','aria-label':d.name+', '+fmt(d.price)+' рублей за квадратный метр','vector-effect':'non-scaling-stroke'});p.classList.add('atlas-district');p.append(svg('title'));p.firstChild.textContent=d.name+' · '+fmt(d.price)+' ₽/м²';p.onclick=()=>show(d);p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(d)}};shapes.append(p);nodes.set(d.name,p)}
  search.addEventListener('input',()=>{suggestions.replaceChildren();let v=search.value.trim().toLowerCase();if(!v)return;for(const d of A.districts.filter(q=>q.name.toLowerCase().includes(v)).slice(0,7)){const button=el('button','',d.name);button.onclick=()=>show(d);suggestions.append(button)}});
  control.onclick=()=>reset([0,0,920,640]);center.onclick=()=>reset(A.coreBounds);newM.onclick=()=>{reset([212,248,430,374]);};reset();if(initialName){let item=A.districts.find(d=>d.name===initialName);if(item)show(item)}return {reset,show}
}
const mortgageOriginal='https://flo.uri.sh/visualisation/31323843/embed', compareOriginal='https://flo.uri.sh/visualisation/31323716/embed', priceOriginal='https://datawrapper.dwcdn.net/aLeMW/1/';
function originalEmbed(node,src,title,height=560,opts={}){
 const isFlourish=src.includes('flo.uri.sh/'),id=isFlourish?src.match(/visualisation\/(\d+)\//)?.[1]:src.match(/dwcdn\.net\/([^/]+)\//)?.[1];
 const provider=isFlourish?'Flourish':'Datawrapper',publicUrl=isFlourish?'https://public.flourish.studio/visualisation/'+id+'/':src,editorUrl=isFlourish?'https://app.flourish.studio/visualisation/'+id+'/':'https://app.datawrapper.de/chart/'+id+'/visualize';
 const adaptation=el('div','atlas-vis-adaptation'),original=el('div','atlas-vis-original'),toolbar=el('div','atlas-vis-toolbar'),tabs=el('div','atlas-vis-tabs'),sources=el('div','atlas-vis-links');
 while(node.firstChild)adaptation.append(node.firstChild);
 const adaptationCredit=el('p','atlas-vis-provenance',opts.caveat||'Адаптация для сайта из тех же данных, не новый проект Flourish/Datawrapper.');
 adaptation.prepend(adaptationCredit);
 const heading=el('strong','atlas-vis-title',title+' · '+provider),btnOrig=el('button','atlas-vis-tab','Оригинал'),btnAdapt=el('button','atlas-vis-tab','Адаптация'),full=el('button','atlas-vis-full','На весь экран');
 for(const b of [btnOrig,btnAdapt,full])b.type='button';
 btnOrig.setAttribute('aria-pressed','false');btnAdapt.setAttribute('aria-pressed','false');
 tabs.append(btnOrig,btnAdapt,full);
 function mkLink(url,label){const a=el('a','',label);a.href=url;a.target='_blank';a.rel='noopener';return a}
 sources.append(mkLink(publicUrl,'Оригинал в '+provider));
 toolbar.append(heading,tabs,sources);
 if(opts.extraLinks)for(const [url,label] of opts.extraLinks)sources.append(el('span','',' · '),mkLink(url,label));
 if(opts.shared)sources.append(el('span','atlas-vis-shared','Один исходный график для средней и медианной цены.'));
 const frame=el('iframe','atlas-vis-frame');frame.title=title+' – оригинальный опубликованный проект';frame.height=height;frame.loading='lazy';frame.allowFullscreen=true;frame.setAttribute('allowfullscreen','');
 const foot=el('p','atlas-vis-provenance','Оригинальная публикация. Если внешняя диаграмма не загрузится, откройте ссылку выше или переключитесь на адаптацию.');
 original.append(frame,foot);node.classList.add('atlas-vis-shell');node.append(toolbar,original,adaptation);
 let isOriginal;
 function set(show){isOriginal=show;original.hidden=!show;adaptation.hidden=show;full.hidden=!show;btnOrig.setAttribute('aria-pressed',String(show));btnAdapt.setAttribute('aria-pressed',String(!show));if(show&&!frame.getAttribute('src'))frame.src=src}
 btnOrig.onclick=()=>set(true);btnAdapt.onclick=()=>set(false);
 full.onclick=async()=>{if(original.requestFullscreen){try{await original.requestFullscreen();return}catch(_){}}window.open(publicUrl,'_blank','noopener')};
 set(opts.defaultOriginal!==false);return {set,frame,original,adaptation};
}
function mortgageDonut(section){
 const names=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь'];
 const palette=['#A95700','#D56B00','#E88A29','#EF9B40','#F2A34E','#F4AC59','#F6B366','#F7BB73','#F8C281','#F9C98C','#FACF97'];
 section.append(el('h3','','Выдача ипотечных кредитов по регионам'),el('p','cube-desc','Январь–октябрь 2026 года. Сравнение 11 регионов исходной диаграммы. Кольцо показывает выдачи, а не заявки или число заёмщиков.'));
 const label=el('label','cube-select','Месяц '),select=el('select');names.forEach((m,i)=>{const o=el('option','',m+' 2026');o.value=i;select.append(o)});label.append(select);section.append(label);
 const body=el('div','atlas-donut-layout'),graphic=svg('svg',{viewBox:'0 0 310 310',role:'img',class:'atlas-donut-svg'}),ring=svg('g'),totalLabel=svg('text',{x:155,y:151,'text-anchor':'middle',fill:'#422914','font-size':25,'font-weight':700}),totalSub=svg('text',{x:155,y:174,'text-anchor':'middle',fill:'#67462c','font-size':12}),legend=el('ul','atlas-donut-legend');
 totalSub.textContent='в 11 регионах';graphic.append(ring,totalLabel,totalSub);body.append(graphic,legend);section.append(body);
 function arc(a,b){const point=(r,t)=>[155+r*Math.sin(t),155-r*Math.cos(t)].map(v=>v.toFixed(3)).join(',');const outer=132,inner=64,large=b-a>Math.PI?1:0;return 'M'+point(outer,a)+' A'+outer+','+outer+' 0 '+large+',1 '+point(outer,b)+' L'+point(inner,b)+' A'+inner+','+inner+' 0 '+large+',0 '+point(inner,a)+' Z'}
 function draw(i){
  const total=A.mortgages.reduce((n,r)=>n+r.months[i],0);let t=0;ring.replaceChildren();legend.replaceChildren();totalLabel.textContent=fmt(total);graphic.setAttribute('aria-label',names[i]+' 2026: '+fmt(total)+' выданных кредитов в 11 регионах');
  A.mortgages.forEach((r,j)=>{const n=r.months[i],a=t,b=t+n/total*Math.PI*2,col=palette[j];t=b;const wedge=svg('path',{d:arc(a+.007,b-.007),fill:col,stroke:'#785334','stroke-width':.45});const title=svg('title');title.textContent=r.name+': '+fmt(n);wedge.append(title);ring.append(wedge);
   const item=el('li',j===0?'atlas-donut-moscow':''),chip=el('i');chip.style.backgroundColor=col;item.append(chip,el('span','',r.name),el('strong','',fmt(n)));legend.append(item);
  });
 }
 select.onchange=()=>draw(+select.value);draw(0);
 const foot=el('p','atlas-source');foot.innerHTML='Источник: <a href="https://www.cbr.ru/vfs/statistics/BankSector/Mortgage/02_10_Quantity_mortgage.xlsx" target="_blank" rel="noopener">Банк России</a> · Автор исходной диаграммы: Панина Елизавета';section.append(foot);
 originalEmbed(section,mortgageOriginal,'Выдача ипотечных кредитов по регионам',760);
}
function regionalPriceChart(section,mode,selected){
 const mean=mode==='mean',median=mode==='median',max=900000;
 section.append(el('h3','',mean?'Средняя цена: оценки ИРН':median?'Медианная цена: оценки GetFlip':'Средняя и медианная цена метра'),el('p','cube-desc',mean?'Средняя цена предложения, ₽/м². Те же десять районов и та же шкала, что на графике медианы.':median?'Медианная цена предложения, ₽/м². Те же десять районов и та же шкала, что на графике средней цены.':'Средние ИРН и медианы GetFlip расположены на одной шкале, но выборки и методы источников отличаются.'));
 const chart=el('div','atlas-price-bars'),tick=el('div','atlas-price-ticks');
 tick.append(el('span'));const scale=el('div','atlas-price-scale');[0,300,600,900].forEach(v=>scale.append(el('span','',v===900?'900 тыс.':String(v))));tick.append(scale,el('span'));chart.append(tick);
 for(const d of A.compare){const row=el('div','atlas-price-row'+(d.name===selected?' selected-price':'')),track=el('div','atlas-price-track'),value=el('div','atlas-price-values');
  for(const key of (mean?['mean']:median?['median']:['mean','median'])){const bar=el('div','atlas-price-bar '+key);bar.style.width=(d[key]/max*100)+'%';bar.title=d.name+': '+fmt(d[key])+' ₽/м²';track.append(bar);value.append(el('strong','',fmt(d[key])+' ₽'))}
  row.append(el('span','atlas-price-name',d.name),track,value);chart.append(row)
 }
 section.append(chart);const foot=el('p','atlas-source');foot.innerHTML='Источники: <a href="https://www.irn.ru/kvartiry/moskva/ceny-po-rayonam/?prn=1" target="_blank" rel="noopener">ИРН (средняя)</a>, <a href="https://getflip.ru/ceny/" target="_blank" rel="noopener">GetFlip (медиана)</a> · Автор исходного сравнения: Панина Елизавета';section.append(foot);
 originalEmbed(section,compareOriginal,'Средняя и медианная цена метра по районам Москвы',740,{shared:true});
}
function cubeChart(container,mode='mortgages',selected=''){
 const section=el('section','cube-chart atlas-chart-v6');container.append(section);section.classList.add('in-view');
 if(mode==='mortgages')mortgageDonut(section);else regionalPriceChart(section,mode,selected);
 return section;
}
function pairedPrices(container){
 const ds=A.priceTimeline, sec=el('section','timeline-chart atlas-chart-v6');container.append(sec);
 sec.append(el('h3','','Средние цены жилья: 39 кварталов'),el('p','cube-desc','Москва, 2017–2026. Слева вторичное жильё, справа новостройки. Одинаковая шкала в ₽/м²; выбранный квартал отмечен на обоих графиках.'));
 const info=el('div','timeline-info'),panels=el('div','atlas-price-panels'),control=el('input','timeline-range');control.type='range';Object.assign(control,{min:0,max:ds.length-1,step:1,value:ds.length-1});control.setAttribute('aria-label','Выбрать квартал для обоих рынков');sec.append(info,panels,control);
 const width=400,x0=49,x1=387,y0=15,y1=175,max=550000,x=i=>x0+(x1-x0)*i/(ds.length-1),y=v=>y1-v/max*(y1-y0);
 const widgets=[];
 const addText=(g,text,attrs)=>{const t=svg('text',{fill:'#67482f','font-size':11,...attrs});t.textContent=text;g.append(t)};
 for(const [key,name,color] of [['s','Вторичное жильё','#bb6c29'],['p','Новостройки','#914717']]){
  const panel=el('figure','atlas-line-panel'),g=svg('svg',{viewBox:'0 0 '+width+' 204',class:'timeline-svg',role:'img','aria-label':name+', 39 кварталов'});panel.append(el('figcaption','',name),g);panels.append(panel);
  for(const value of [0,100000,200000,300000,400000,500000]){const yy=y(value);g.append(svg('line',{x1:x0,x2:x1,y1:yy,y2:yy,stroke:'#dfc6ad'}));addText(g,value?value/1000+' тыс.':'0',{x:x0-6,y:yy+4,'text-anchor':'end'})}
  for(const i of [0,8,16,24,32,38])addText(g,ds[i].q.slice(0,4),{x:x(i),y:193,'text-anchor':'middle'});
  const path=ds.map((d,i)=>(i?'L':'M')+x(i).toFixed(2)+','+y(d[key]).toFixed(2)).join(' ');
  g.append(svg('path',{d:path+' L'+x1+','+y1+' L'+x0+','+y1+' Z',fill:color,opacity:.11}),svg('path',{d:path,fill:'none',stroke:color,'stroke-width':3}));
  const cursor=svg('line',{y1:y0,y2:y1,stroke:'#6f4a2e','stroke-dasharray':'4 4'}),dot=svg('circle',{fill:color,stroke:'#fff8eb','stroke-width':2,r:5});g.append(cursor,dot);widgets.push({key,cursor,dot});
  const handle=ev=>{const r=g.getBoundingClientRect();const value=(ev.clientX-r.left)*width/r.width;set(Math.round((value-x0)*(ds.length-1)/(x1-x0)))};
  g.addEventListener('pointermove',ev=>{if(ev.pointerType!=='touch')handle(ev)});g.addEventListener('pointerdown',handle);
 }
 function set(i){i=Math.max(0,Math.min(ds.length-1,i));const d=ds[i],xx=x(i);control.value=i;control.setAttribute('aria-valuetext',d.q);for(const {key,cursor,dot} of widgets){cursor.setAttribute('x1',xx);cursor.setAttribute('x2',xx);dot.setAttribute('cx',xx);dot.setAttribute('cy',y(d[key]))}
  info.replaceChildren(el('strong','',d.q),el('span','light-series','Вторичное жильё: '+fmt(d.s)+' ₽/м²'),el('span','dark-series','Новостройки: '+fmt(d.p)+' ₽/м²'))}
 control.oninput=()=>set(+control.value);set(ds.length-1);
 const foot=el('p','atlas-source');foot.innerHTML='Источники: <a href="https://www.fedstat.ru/indicator/31452" target="_blank" rel="noopener">Росстат (ЕМИСС)</a>, <a href="https://www.cbr.ru/Collection/Collection/File/64584/mortgage_lending_market_2610_78.pdf#page=89" target="_blank" rel="noopener">Банк России</a>.';sec.append(foot);
 originalEmbed(sec,priceOriginal,'Как менялись цены на жильё в Москве',620);
}
function timeline(container,kind='prices'){
 if(kind!=='rates')return pairedPrices(container);
 const sec=el('section','timeline-chart'),rates=kind==='rates',R=window.MORTGAGE_RATES;
 const ds=rates?(R?.months||[]).map((q,i)=>({q,p:R.all[i],s:R.ddu[i]})):A.priceTimeline;
 if(!ds?.length){sec.append(el('p','','История показателя временно недоступна.'));container.append(sec);return}
 sec.append(el('h3','',rates?'Ставка по выданным ипотекам в Москве':'Динамика цен: 39 кварталов'),el('p','cube-desc',rates?'Москва, январь 2019 – октябрь 2026. Проценты годовых по фактически выданным кредитам, включая льготные. Шкала от 0 до 16%.':'Средние цены 1 м² в Москве, I квартал 2017 года – III квартал 2026 года; рубли.'));
 const info=el('div','timeline-info'),control=el('input','timeline-range');control.type='range';Object.assign(control,{min:0,max:ds.length-1,step:1,value:ds.length-1});control.setAttribute('aria-label','Выбрать период');const rateLabels=el('div','atlas-rate-labels');
 rateLabels.append(el('span','atlas-rate-all','Все ИЖК: ипотечные жилищные кредиты'),el('span','atlas-rate-ddu','ИЖК по ДДУ: ипотечные кредиты под залог прав по договорам участия в долевом строительстве'));
 sec.append(el('p','atlas-vis-provenance','Интерактивный график сайта по помесячным данным Банка России (можно наводить мышкой или двигать ползунок).'),rateLabels,info);
 const W=800,H=340,x0=58,x1=775,y0=20,y1=294,max=rates?16:550000,min=0,x=i=>x0+(x1-x0)*i/(ds.length-1),y=v=>y1-(v-min)/(max-min)*(y1-y0);
 const graphic=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':rates?'График ставок за 94 месяца':'График цен за 39 кварталов',class:'timeline-svg'});sec.append(graphic,control);container.append(sec);
 for(let i=0;i<=4;i++){const n=max*i/4,yy=y(n),line=svg('line',{x1:x0,x2:x1,y1:yy,y2:yy,stroke:'#d9b891','stroke-width':1});graphic.append(line);const t=svg('text',{x:x0-7,y:yy+4,'text-anchor':'end',fill:'#5c432c','font-size':11});t.textContent=rates?Math.round(n)+'%':Math.round(n/1000)+' тыс.';graphic.append(t)}
 for(let i=0;i<ds.length;i+=rates?12:4){const t=svg('text',{x:x(i),y:324,'text-anchor':'middle',fill:'#5c432c','font-size':11});t.textContent=ds[i].q.slice(0,4);graphic.append(t)}
 const path=(key)=>ds.map((d,i)=>(i?'L':'M')+x(i).toFixed(2)+','+y(d[key]).toFixed(2)).join(' ');
 if(rates){const area=svg('path',{d:path('p')+' L'+x1+','+y1+' L'+x0+','+y1+' Z',fill:'#e8bb82',opacity:.45});graphic.append(area)}
 for(const [key,col] of [['p','#a54e11'],['s','#dd9551']]){const l=svg('path',{d:path(key),fill:'none',stroke:col,'stroke-width':rates?3:4,'stroke-linecap':'square',class:'timeline-line'});graphic.append(l)}
 const cursor=svg('line',{x1:x1,x2:x1,y1:y0,y2:y1,stroke:'#684229','stroke-width':1,'stroke-dasharray':'4 4'}),points=['p','s'].map((k,i)=>svg('rect',{x:x1-4,y:y(ds.at(-1)[k])-4,width:8,height:8,fill:i?'#dd9551':'#a54e11',stroke:'#fff0cd','stroke-width':2}));graphic.append(cursor,...points);
 const value=v=>rates?Number(v).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+'%':fmt(v)+' ₽';
 const set=i=>{i=Math.max(0,Math.min(ds.length-1,i));const d=ds[i],xx=x(i);control.value=i;control.setAttribute('aria-valuetext',d.q);cursor.setAttribute('x1',xx);cursor.setAttribute('x2',xx);for(const [j,k] of ['p','s'].entries()){points[j].setAttribute('x',xx-4);points[j].setAttribute('y',y(d[k])-4)}info.replaceChildren(el('strong','',d.q),el('span','dark-series',(rates?'Все ИЖК: ':'Новостройки: ')+value(d.p)),el('span','light-series',(rates?'ИЖК по ДДУ: ':'Вторичное жильё: ')+value(d.s)))};
 control.oninput=()=>set(+control.value);graphic.addEventListener('pointermove',ev=>{const r=graphic.getBoundingClientRect();const xx=(ev.clientX-r.left)*W/r.width;set(Math.round((xx-x0)*(ds.length-1)/(x1-x0)))});set(ds.length-1);
 const foot=el('p','atlas-source');foot.innerHTML=rates?'Источники: <a href="https://www.cbr.ru/vfs/statistics/BankSector/Mortgage/02_13_Rates_mortgage.xlsx" target="_blank" rel="noopener">ЦБ: все ИЖК</a>, <a href="https://www.cbr.ru/vfs/statistics/BankSector/Mortgage/02_17_Rates_scpa_mortgage.xlsx" target="_blank" rel="noopener">ЦБ: ДДУ</a>.':'Источники: <a href="https://www.fedstat.ru/indicator/31452" target="_blank" rel="noopener">Росстат (ЕМИСС)</a>, <a href="https://www.cbr.ru/Collection/Collection/File/64584/mortgage_lending_market_2610_78.pdf#page=89" target="_blank" rel="noopener">Банк России</a> · <a href="https://datawrapper.dwcdn.net/aLeMW/1/" target="_blank" rel="noopener">Первоначальный график</a>.';sec.append(foot);
 const key=el('aside','atlas-key-rate');key.append(el('strong','','Ключевая ставка: 14% на 24 декабря 2026 года'),el('p','','Она влияет на стоимость привлечения денег для банков, а через неё на ставки по новым кредитам. Но 14% не равно ипотечной ставке: банк учитывает свои расходы и риски, а в льготных программах часть стоимости компенсирует государство.'));
 const decision=el('a','','Решение Банка России от 18 декабря');decision.href='https://www.cbr.ru/press/pr/?file=18122026_133000Key.htm';decision.target='_blank';decision.rel='noopener';key.append(decision);sec.append(key)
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
 const section=el('section','atlas-route');container.append(section);
 const from=routeDistrict(fromName||'центр'),to=routeDistrict(toName),fromMinutes=commuteMinutes(from?.name),toMinutes=commuteMinutes(to?.name);
 const minutes=to?.isCentre?fromMinutes:toMinutes,readout=el('div','atlas-route-readout');
 const result={minutes,fromMinutes,toMinutes,readout,from:from?.name??null,to:to?.name??null,replay:()=>{},cancel:()=>{}};
 if(!from||!to){section.append(el('p','atlas-note','Маршрут недоступен: район не найден на карте.'));readout.textContent='Время до центра не определено';section.append(readout);return result}
 section.append(el('h3','','Маршрут переезда'),el('p','atlas-vis-provenance','Игровая схема на основе карты сайта, не отдельный проект Flourish/Datawrapper.'),el('p','atlas-route-description','Схематичное движение между районами на карте Москвы. Линия соединяет условные точки и не является автомобильным или пешеходным маршрутом.'));
 const center=d=>d.point||[(d.bounds[0]+d.bounds[2])/2,(d.bounds[1]+d.bounds[3])/2],start=center(from),end=center(to),mid=routeCentre.point;
 const xs=[start[0],end[0],mid[0]],ys=[start[1],end[1],mid[1]],cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
 const w=Math.min(920,Math.max(145,Math.max(...xs)-Math.min(...xs)+100,(Math.max(...ys)-Math.min(...ys)+90)*1.62)),h=w/1.62;
 const left=Math.max(0,Math.min(920-w,cx-w/2)),top=Math.max(0,Math.min(640-h,cy-h/2)),unit=w/600;
 const g=svg('svg',{viewBox:[left,top,w,h].join(' '),role:'img','aria-label':'Схема движения: '+from.name+' → '+to.name,class:'atlas-route-map'}),map=svg('g'),overlay=svg('g');
 for(const d of A.districts){const isFrom=d.name===from.name,isTo=d.name===to.name,p=svg('path',{d:d.pixelPath||d.path,fill:isTo?'#E7B878':isFrom?'#D8C7A8':'#F4E9D1',stroke:isTo?'#A64F1D':'#BDAB8D','stroke-width':isTo?1.5:.65,'vector-effect':'non-scaling-stroke','fill-rule':'evenodd'});map.append(p)}
 const newLine=()=>svg('path',{d:'M'+start.join(',')+' L'+end.join(','),fill:'none',stroke:'#9E551D','stroke-width':3,'stroke-dasharray':'7 5','stroke-linecap':'round','vector-effect':'non-scaling-stroke'});
 const line=newLine(),marker=(pos,color,r)=>svg('circle',{cx:pos[0],cy:pos[1],r:r*unit,fill:color,stroke:'#fff8e9','stroke-width':1.6,'vector-effect':'non-scaling-stroke'});
 const dot=marker(start,'#452819',6),startPin=marker(start,'#8C6D40',7),endPin=marker(end,'#C35220',7.5),centrePin=marker(mid,'#6B7954',5);
 const centreTitle=svg('title');centreTitle.textContent='Условная точка работы в центре';centrePin.append(centreTitle);
 overlay.append(line,centrePin,startPin,endPin,dot);g.append(map,overlay);section.append(g);
 const labels=el('div','atlas-route-labels'),endpoint=(kind,d,minutes)=>{const card=el('div','atlas-route-endpoint '+kind),tag=el('small','',kind==='origin'?'Отправление':'Назначение');card.append(tag,el('strong','',d.name));if(!d.isCentre)card.append(el('span','',Number(d.distance).toLocaleString('ru-RU')+' км до Кремля по прямой · '+minutes+' мин. до центра (сценарий)'));else card.append(el('span','','Условная точка в центре города'));return card};
 labels.append(endpoint('origin',from,fromMinutes),endpoint('destination',to,toMinutes));section.append(labels);
 const home=to.isCentre?from:to,time=minutes===null?'Н/Д':minutes>=60?Math.floor(minutes/60)+' ч'+(minutes%60?' '+minutes%60+' мин':''):minutes+' мин';
 readout.setAttribute('role','status');readout.append(el('span','atlas-route-minutes',time),el('strong','','Условное время до работы в центре'),el('small','',home.isCentre?'Сценарий поездки в пределах центра':home.name+' · '+Number(home.distance).toLocaleString('ru-RU')+' км по прямой от центра территории до Кремля'));section.append(readout);
 const note=el('p','atlas-note','Это игровое допущение для сравнения вариантов, а не расчёт по расписанию транспорта, пробкам или GPS. Расстояния по прямой взяты с карты, минуты заданы сценарно: до 5 км – 30, до 10 км – 45, до 18 км – 60, до 30 км – 75, до 40 км – 85, дальше – 100.');section.append(note);
 const button=el('button','atlas-route-replay','Повторить движение');button.type='button';section.append(button);
 let anim=0,done=false;const complete=()=>{if(!done){done=true;if(typeof cb==='function')cb(result)}};
 function cancel(){if(anim){cancelAnimationFrame(anim);anim=0}}
 function replay(){cancel();const started=performance.now(),reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame=now=>{const t=reduced?1:Math.min(1,Math.max(0,(now-started)/1700)),e=t*t*(3-2*t);dot.setAttribute('cx',start[0]+(end[0]-start[0])*e);dot.setAttribute('cy',start[1]+(end[1]-start[1])*e);if(t<1&&section.isConnected)anim=requestAnimationFrame(frame);else{anim=0;if(t===1)complete()}};
  anim=requestAnimationFrame(frame);
 }
 result.replay=replay;result.cancel=cancel;button.onclick=replay;replay();return result;
}
window.Atlas={nativeMap,cubeChart,timeline,moveRoute,commuteMinutes};
})();
