(function(){
const A=window.ATLAS,NS='http://www.w3.org/2000/svg',fmt=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n);
function el(type,cls,text){const e=document.createElement(type);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function svg(tag,attrs={}){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
function color(n){let t=Math.max(0,Math.min(1,(n-244000)/575000));const a=[253,234,200],b=[166,60,12];return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')}

// 1. MOSCOW 126 DISTRICTS MAP (Story pixel mode + Longread editorial interactive explorer based on Flourish 31311890 & 31323704)
function nativeMap(container,selectFn,initialName='',opts={}){
 const isArticle=!!opts.article;
 let usePixel=!isArticle;
 const wrap=el('div','atlas-wrap '+(isArticle?'ed-infographic':'pixel-vis-card'));
 const head=el('div','atlas-heading'),canvas=el('div','atlas-canvas'),panel=el('aside','atlas-card');
 const titleBox=el('div','atlas-heading-label');
 if(isArticle){
  titleBox.innerHTML='<span class="ed-kicker">Интерактивная карта · 126 районов и округов Москвы</span><strong>Медианная цена квадратного метра по районам</strong>';
 }else{
  titleBox.textContent='Пиксельная карта Москвы · медиана цены, ₽/м²';
 }
 head.append(titleBox);
 const search=el('input','atlas-search');search.type='search';search.placeholder='Найти район...';search.setAttribute('aria-label','Найти район');
 const suggestions=el('div','atlas-suggestions');head.append(search,suggestions);
 const btnAll=el('button','atlas-reset','Вся Москва'),btnCore=el('button','atlas-reset','Старая Москва'),btnNew=el('button','atlas-reset','Новая Москва');
 btnAll.type='button';btnCore.type='button';btnNew.type='button';
 head.append(btnAll,btnCore,btnNew);

 let modeBtn=null;
 if(isArticle){
  modeBtn=el('button','atlas-reset atlas-mode-toggle','Пиксельная версия');
  modeBtn.type='button';
  head.append(modeBtn);
 }

 const quickRow=isArticle?el('div','ed-quick-chips'):null;
 const root=svg('svg',{viewBox:A.coreBounds.join(' '),role:'group','aria-label':'Интерактивная карта 126 районов и округов Москвы',class:'atlas-svg'}),shapes=svg('g');
 root.append(shapes);
 const tip=el('div','atlas-hover-tip');tip.hidden=true;
 canvas.append(root,tip);
 const legend=el('div','atlas-legend');legend.append(el('span','','244 тыс. ₽ (ТАО)'),el('i'),el('span','','819 тыс. ₽/м² (Хамовники)'));canvas.append(legend);
 if(quickRow)wrap.append(head,quickRow,canvas,panel);else wrap.append(head,canvas,panel);

 const credit=el('p',isArticle?'ed-chart-foot':'atlas-source');
 credit.innerHTML='<span>Интерактивная карта по данным автора: <strong>Панина Елизавета</strong> · Источники: GetFlip (21.12.2026), Sobroker (Восточный, 22.12.2026), OpenStreetMap.</span><span class="ed-orig-links"><a href="https://public.flourish.studio/visualisation/31311890/" target="_blank" rel="noopener">Оригинал карты во Flourish ↗</a> · <a href="https://public.flourish.studio/visualisation/31323704/" target="_blank" rel="noopener">Пиксельная карта во Flourish ↗</a></span>';
 wrap.append(credit);container.append(wrap);

 const CITY_MEDIAN=474000;
 let current=A.coreBounds.slice(),raf=0,selected=null;const nodes=new Map();
 function camera(box){
  cancelAnimationFrame(raf);const from=current.slice(),dest=box.slice(),start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function anim(t){const u=reduced?1:Math.min(1,(t-start)/480),e=1-Math.pow(1-u,3);current=from.map((v,i)=>v+(dest[i]-v)*e);root.setAttribute('viewBox',current.join(' '));if(u<1)raf=requestAnimationFrame(anim)}
  raf=requestAnimationFrame(anim);
 }
 function reset(box=A.coreBounds){
  selected=null;nodes.forEach(n=>n.classList.remove('selected'));camera(box);
  panel.replaceChildren(
   el('p','atlas-kicker',isArticle?'Выберите локацию':'Выбор района'),
   el('h3','',isArticle?'Нажмите на любой район Москвы':'Где будет жить Женя?'),
   el('p','',isArticle?'Наводите курсор или кликайте по районам: карта приблизит территорию, покажет цену 1 м², стоимость квартиры 35 м² и сравнение с медианой Москвы.':'Нажми на любой район на карте. Он приблизится, появятся медианная цена за метр и расстояние до центра.'),
   el('p','atlas-note','Разброс цен в одном городе – в 3,36 раза: от 244 тыс. ₽/м² в Троицком округе до 819 тыс. ₽/м² в Хамовниках.')
  );
  search.value='';suggestions.replaceChildren();
 }
 function show(d){
  selected=d;nodes.forEach(n=>n.classList.remove('selected'));nodes.get(d.name)?.classList.add('selected');
  const [x0,y0,x1,y1]=d.bounds,w=Math.max(105,(x1-x0)*1.8,(y1-y0)*1.8*920/640),h=w*640/920;
  camera([(x0+x1-w)/2,(y0+y1-h)/2,w,h]);
  const diffPct=Math.round((d.price/CITY_MEDIAN-1)*100);
  const diffText=diffPct===0?'На уровне медианы Москвы':(diffPct>0?'+'+diffPct+'% выше':'−'+Math.abs(diffPct)+'% ниже')+' медианы Москвы (474 тыс. ₽)';
  const srcNote=d.name==='Восточный'?'Отдельная оценка Sobroker (22.12.2026).':'Срез GetFlip (21.12.2026).';
  panel.replaceChildren(
   el('p','atlas-kicker',d.okrug+' · '+diffText),
   el('h3','',d.name),
   el('span','atlas-value',fmt(d.price)+' ₽'),
   el('p','atlas-label','Медианная цена 1 м²'),
   el('span','atlas-value','≈ '+d.distance.toLocaleString('ru-RU')+' км'),
   el('p','atlas-label','До Кремля по прямой'),
   el('p','atlas-note','Квартира 35 м² здесь: '+fmt(d.price*35)+' ₽ (25 м²: '+fmt(d.price*25)+' ₽). '+srcNote)
  );
  if(selectFn){
   const btn=el('button','btn primary atlas-choose','Выбрать этот район');
   btn.type='button';btn.onclick=()=>selectFn(d);panel.append(btn);
  }
  search.value=d.name;suggestions.replaceChildren();
 }

 for(const d of A.districts){
  const p=svg('path',{d:(usePixel?d.pixelPath:d.path)||d.path,fill:color(d.price),stroke:'#b7895c','stroke-width':0.7,'fill-rule':'evenodd',tabindex:'0',role:'button','aria-label':d.name+', '+fmt(d.price)+' рублей за квадратный метр','vector-effect':'non-scaling-stroke'});
  p.classList.add('atlas-district');
  p.onclick=()=>show(d);
  p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(d)}};
  p.addEventListener('pointerenter',()=>{tip.hidden=false;tip.innerHTML='<strong>'+d.name+'</strong><span>'+fmt(d.price)+' ₽/м² · '+d.distance.toLocaleString('ru-RU')+' км</span>'});
  p.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();tip.style.left=Math.min(r.width-150,Math.max(8,e.clientX-r.left+12))+'px';tip.style.top=Math.max(8,e.clientY-r.top-38)+'px'});
  p.addEventListener('pointerleave',()=>{tip.hidden=true});
  shapes.append(p);nodes.set(d.name,p);
 }

 if(modeBtn){
  modeBtn.onclick=()=>{
   usePixel=!usePixel;
   modeBtn.textContent=usePixel?'География районов':'Пиксельная версия';
   modeBtn.classList.toggle('active',usePixel);
   root.style.shapeRendering=usePixel?'crispEdges':'geometricPrecision';
   for(const d of A.districts){const node=nodes.get(d.name);if(node)node.setAttribute('d',(usePixel?d.pixelPath:d.path)||d.path)}
  };
  root.style.shapeRendering='geometricPrecision';
 }

 if(quickRow){
  const picks=[
   ['Самый доступный · ТАО','Троицкий административный округ'],
   ['Капотня · 277 тыс.','Капотня'],
   ['Рязанский','Рязанский'],
   ['Сокольники','Сокольники'],
   ['Якиманка · 812 тыс.','Якиманка'],
   ['Максимум · Хамовники','Хамовники']
  ];
  for(const [lbl,dname] of picks){
   const item=A.districts.find(x=>x.name===dname);
   if(!item)continue;
   const b=el('button','ed-chip',lbl);b.type='button';
   b.onclick=()=>show(item);quickRow.append(b);
  }
 }

 search.addEventListener('input',()=>{
  suggestions.replaceChildren();let v=search.value.trim().toLowerCase();if(!v)return;
  for(const d of A.districts.filter(q=>q.name.toLowerCase().includes(v)).slice(0,7)){
   const button=el('button','',d.name+' · '+fmt(d.price)+' ₽');button.type='button';button.onclick=()=>show(d);suggestions.append(button);
  }
 });
 btnAll.onclick=()=>reset([0,0,920,640]);btnCore.onclick=()=>reset(A.coreBounds);btnNew.onclick=()=>reset([212,248,430,374]);
 reset();
 if(initialName){const item=A.districts.find(d=>d.name===initialName);if(item)show(item)}
 return {reset,show};
}

// 2. REGIONAL MORTGAGES (Story donut + Longread animated monthly explorer based on Flourish 31323843)
function mortgageDonut(section,isArticle=false){
 const names=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт'];
 const fullNames=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь'];
 const palette=['#983E0A','#B44E11','#CA651E','#DC7C2E','#E79142','#EEA358','#F2B46F','#F5C387','#F8D19F','#FAE0B8','#FCECD2'];
 section.classList.add(isArticle?'ed-infographic':'pixel-vis-card');
 if(isArticle){
  const head=el('div','ed-chart-head');
  head.innerHTML='<span class="ed-kicker">Интерактивная диаграмма · Январь–октябрь 2026 года</span><h3>Выдача ипотечных кредитов по 11 регионам России</h3><p>Переключайте месяцы, запустите анимацию с января по октябрь или наведите на сектор региона, чтобы сравнить объёмы выдач.</p>';
  section.append(head);
 }else{
  section.append(el('h3','','Выдача ипотек по 11 регионам · 2026'),el('p','cube-desc','Нажмите на месяц, чтобы увидеть, сколько кредитов выдали в Москве и других регионах.'));
 }

 const controls=el('div','px-month-pills');
 let playBtn=null,playTimer=0,curIdx=10; // 10 = Jan-Oct total in article, 9 = Oct in story
 if(isArticle){
  playBtn=el('button','px-pill ed-play-btn','▶ По месяцам');playBtn.type='button';
  controls.append(playBtn);
 }
 const btns=names.map((m,i)=>{const b=el('button','px-pill',m);b.type='button';b.onclick=()=>{stopPlay();draw(i)};controls.append(b);return b});
 let allBtn=null;
 if(isArticle){
  allBtn=el('button','px-pill','Янв–Окт всего');allBtn.type='button';
  allBtn.onclick=()=>{stopPlay();draw(10)};
  controls.append(allBtn);
 }
 section.append(controls);

 const spotlight=isArticle?el('div','ed-spotlight'):null;
 const body=el('div','atlas-donut-layout'),graphic=svg('svg',{viewBox:'0 0 310 310',role:'img',class:'atlas-donut-svg'}),ring=svg('g');
 const totalLabel=svg('text',{x:155,y:148,'text-anchor':'middle',fill:'#361f10','font-size':26,'font-weight':800});
 const totalSub=svg('text',{x:155,y:172,'text-anchor':'middle',fill:'#755136','font-size':12.5,'font-weight':600});
 const legend=el('ul','atlas-donut-legend');
 graphic.append(ring,totalLabel,totalSub);body.append(graphic,legend);
 if(spotlight)section.append(body,spotlight);else section.append(body);

 function arc(a,b,outer=130,inner=68){
  const point=(r,t)=>[155+r*Math.sin(t),155-r*Math.cos(t)].map(v=>v.toFixed(2)).join(',');
  const large=b-a>Math.PI?1:0;
  return 'M'+point(outer,a)+' A'+outer+','+outer+' 0 '+large+',1 '+point(outer,b)+' L'+point(inner,b)+' A'+inner+','+inner+' 0 '+large+',0 '+point(inner,a)+' Z';
 }

 let activeRegion=0;
 function valFor(r,i){return i===10?r.total:r.months[i]}
 function periodTitle(i){return i===10?'Январь–октябрь 2026':fullNames[i]+' 2026'}

 function updateSpotlight(i,regIdx){
  if(!spotlight)return;
  const r=A.mortgages[regIdx]||A.mortgages[0],n=valFor(r,i),total=A.mortgages.reduce((s,x)=>s+valFor(x,i),0);
  const share=(n/total*100).toFixed(1).replace('.',','),msk=valFor(A.mortgages[0],i);
  const vsMsk=regIdx===0?'Лидер выборки из 11 регионов':('В '+(msk/Math.max(1,n)).toFixed(2).replace('.',',')+' раза меньше выдач Москвы');
  spotlight.innerHTML='<div><span>Выбранный регион · '+periodTitle(i)+'</span><strong>'+r.name+': '+fmt(n)+' кредитов</strong></div><div><span>Доля среди 11 регионов</span><strong>'+share+'%</strong><small>'+vsMsk+'</small></div>';
 }

 function draw(i){
  curIdx=i;
  btns.forEach((b,idx)=>b.setAttribute('aria-pressed',String(idx===i)));
  if(allBtn)allBtn.setAttribute('aria-pressed',String(i===10));
  const total=A.mortgages.reduce((n,r)=>n+valFor(r,i),0),maxReg=Math.max(...A.mortgages.map(r=>valFor(r,i)));
  let t=0;ring.replaceChildren();legend.replaceChildren();
  totalLabel.textContent=fmt(total);totalSub.textContent=periodTitle(i);
  graphic.setAttribute('aria-label',periodTitle(i)+': '+fmt(total)+' выданных кредитов в 11 регионах');
  A.mortgages.forEach((r,j)=>{
   const n=valFor(r,i),a=t,b=t+n/total*Math.PI*2,col=palette[j],isHi=j===activeRegion;t=b;
   const wedge=svg('path',{d:arc(a+.012,b-.012,isHi?135:129,68),fill:col,stroke:'#fff8ee','stroke-width':isHi?2.5:1.5});
   wedge.style.cursor='pointer';
   const title=svg('title');title.textContent=r.name+': '+fmt(n)+' кредитов ('+(n/total*100).toFixed(1)+'%)';wedge.append(title);
   const pick=()=>{activeRegion=j;draw(curIdx)};
   wedge.addEventListener('pointerenter',()=>{if(isArticle){activeRegion=j;updateSpotlight(curIdx,j)}});
   wedge.onclick=pick;
   ring.append(wedge);
   const item=el('li',(j===0?'atlas-donut-moscow ':'')+(isHi?'is-active':'')),chip=el('i'),bar=el('span','px-mini-bar');
   item.style.cursor='pointer';item.onclick=pick;
   item.addEventListener('pointerenter',()=>{if(isArticle){activeRegion=j;updateSpotlight(curIdx,j)}});
   chip.style.backgroundColor=col;bar.style.setProperty('--bw',(n/maxReg*100).toFixed(1)+'%');bar.style.setProperty('--bc',col);
   const nameWrap=el('div','px-leg-name');nameWrap.append(el('span','',r.name),bar);
   item.append(chip,nameWrap,el('strong','',fmt(n)));legend.append(item);
  });
  updateSpotlight(i,activeRegion);
 }

 function stopPlay(){if(playTimer){clearInterval(playTimer);playTimer=0;if(playBtn)playBtn.textContent='▶ По месяцам'}}
 if(playBtn){
  playBtn.onclick=()=>{
   if(playTimer){stopPlay();return}
   let m=curIdx>=9?0:curIdx;
   playBtn.textContent='❚❚ Пауза';
   draw(m);
   playTimer=setInterval(()=>{m++;if(m>9){stopPlay();return}draw(m)},950);
  };
 }
 draw(isArticle?10:9);
 const foot=el('p',isArticle?'ed-chart-foot':'atlas-source');
 foot.innerHTML='<span>Диаграмма по данным автора: <strong>Панина Елизавета</strong> · Источник: Банк России (табл. 02_10).</span><a href="https://public.flourish.studio/visualisation/31323843/" target="_blank" rel="noopener">Оригинал инфографики во Flourish ↗</a>';
 section.append(foot);
}

// 3. MEAN (IRN) VS MEDIAN (GETFLIP) ACROSS 10 DISTRICTS (Flourish 31323716)
function regionalPriceChart(section,mode,selected,isArticle=false){
 const max=900000;
 section.classList.add(isArticle?'ed-infographic':'pixel-vis-card');
 if(isArticle){
  const head=el('div','ed-chart-head');
  head.innerHTML='<span class="ed-kicker">Интерактивное сравнение · 10 районов Москвы</span><h3>Средняя цена (ИРН) и медиана объявлений (GetFlip)</h3><p>Нажмите на любой район или отсортируйте список, чтобы увидеть, насколько расходятся две методики оценки квадратного метра.</p>';
  section.append(head);
 }else{
  section.append(
   el('h3','','Средняя и медианная цена по 10 районам'),
   el('p','cube-desc','Тёмная полоса – средняя цена ИРН (ноябрь 2026), светлая – медиана объявлений GetFlip (декабрь 2026), ₽/м².')
  );
 }

 const topRow=el('div','ed-bar-controls');
 const leg=el('div','ed-series-legend');
 leg.innerHTML='<span><i class="sw-mean"></i>Средняя (ИРН, нояб. 2026)</span><span><i class="sw-median"></i>Медиана (GetFlip, дек. 2026)</span>';
 topRow.append(leg);

 let sortKey='median';
 const sortWrap=isArticle?el('div','px-month-pills'):null;
 const chart=el('div','atlas-price-bars px-bars');
 const spotlight=el('div','ed-spotlight');
 let activeName=selected||A.compare[0]?.name||'Якиманка';

 if(sortWrap){
  for(const [k,lbl] of [['median','По медиане'],['mean','По средней'],['gap','По разнице, %']]){
   const b=el('button','px-pill',lbl);b.type='button';
   b.setAttribute('aria-pressed',String(k===sortKey));
   b.onclick=()=>{sortKey=k;[...sortWrap.children].forEach((x,idx)=>x.setAttribute('aria-pressed',String(['median','mean','gap'][idx]===k)));renderRows()};
   sortWrap.append(b);
  }
  topRow.append(sortWrap);
 }
 section.append(topRow,spotlight,chart);

 function updateSpot(d){
  if(!d)return;
  const diff=d.median-d.mean,pct=Math.round(diff/d.mean*100);
  spotlight.innerHTML='<div><span>Район · '+d.name+'</span><strong>ИРН: '+fmt(d.mean)+' ₽/м²  ·  GetFlip: '+fmt(d.median)+' ₽/м²</strong></div><div><span>Разница оценок</span><strong>+'+fmt(diff)+' ₽/м² (+'+pct+'%)</strong><small>За 35 м²: '+fmt(d.mean*35)+' ₽ против '+fmt(d.median*35)+' ₽</small></div>';
 }

 function renderRows(){
  chart.replaceChildren();
  const tick=el('div','atlas-price-ticks');
  tick.append(el('span'));const scale=el('div','atlas-price-scale');[0,300,600,900].forEach(v=>scale.append(el('span','',v===900?'900 тыс. ₽':String(v))));tick.append(scale,el('span'));chart.append(tick);
  const items=A.compare.slice().sort((a,b)=>sortKey==='mean'?b.mean-a.mean:sortKey==='gap'?(b.median/b.mean)-(a.median/a.mean):b.median-a.median);
  for(const d of items){
   const row=el('div','atlas-price-row'+(d.name===activeName?' selected-price':'')),track=el('div','atlas-price-track'),value=el('div','atlas-price-values');
   row.style.cursor='pointer';
   for(const key of ['mean','median']){
    const bar=el('div','atlas-price-bar '+(isArticle?'ed-bar ':'px-segmented ')+key);
    bar.style.width=(d[key]/max*100)+'%';
    bar.title=d.name+' ('+(key==='mean'?'ИРН':'GetFlip')+'): '+fmt(d[key])+' ₽/м²';
    track.append(bar);
   }
   value.innerHTML='<small class="val-mean">'+fmt(d.mean)+' ₽</small><strong class="val-median">'+fmt(d.median)+' ₽</strong>';
   const pick=()=>{activeName=d.name;updateSpot(d);[...chart.querySelectorAll('.atlas-price-row')].forEach(r=>r.classList.toggle('selected-price',r.dataset.name===d.name))};
   row.dataset.name=d.name;
   row.onclick=pick;
   row.addEventListener('pointerenter',()=>{if(isArticle)pick()});
   row.append(el('span','atlas-price-name',d.name),track,value);chart.append(row);
  }
  updateSpot(A.compare.find(x=>x.name===activeName)||items[0]);
 }
 renderRows();

 const foot=el('p',isArticle?'ed-chart-foot':'atlas-source');
 foot.innerHTML='<span>Диаграмма по данным автора: <strong>Панина Елизавета</strong> · Источники: ИРН (ноябрь 2026), GetFlip (декабрь 2026).</span><a href="https://public.flourish.studio/visualisation/31323716/" target="_blank" rel="noopener">Оригинал инфографики во Flourish ↗</a>';
 section.append(foot);
}

function cubeChart(container,mode='mortgages',selected=''){
 const section=el('section','cube-chart atlas-chart-v6');container.append(section);section.classList.add('in-view');
 if(mode==='mortgages')mortgageDonut(section,false);else regionalPriceChart(section,'both',selected,false);
 return section;
}

// 4. 39 QUARTERS OF PRICES: PRIMARY VS SECONDARY (Datawrapper aLeMW/1/)
function pairedPrices(container){
 const ds=A.priceTimeline,sec=el('section','timeline-chart atlas-chart-v6 pixel-vis-card');container.append(sec);
 sec.append(el('h3','','Как росли цены на жильё: 39 кварталов (2017–2026)'),el('p','cube-desc','Ведите мышкой по графику или двигайте ползунок, чтобы сравнить новостройки и вторичку в любом квартале.'));
 const info=el('div','timeline-info'),panels=el('div','atlas-price-panels'),control=el('input','timeline-range');
 control.type='range';Object.assign(control,{min:0,max:ds.length-1,step:1,value:ds.length-1});control.setAttribute('aria-label','Выбрать квартал для обоих рынков');
 sec.append(info,panels,control);
 const width=420,x0=52,x1=404,y0=16,y1=178,max=550000,x=i=>x0+(x1-x0)*i/(ds.length-1),y=v=>y1-v/max*(y1-y0);
 const widgets=[];
 const addText=(g,text,attrs)=>{const t=svg('text',{fill:'#6c4b32','font-size':11,...attrs});t.textContent=text;g.append(t)};
 for(const [key,name,col] of [['s','Вторичное жильё','#d4873a'],['p','Новостройки','#9e420e']]){
  const panel=el('figure','atlas-line-panel'),g=svg('svg',{viewBox:'0 0 '+width+' 206',class:'timeline-svg interactive-svg',role:'img','aria-label':name+', 39 кварталов'});
  panel.append(el('figcaption','',name),g);panels.append(panel);
  for(const value of [0,100000,200000,300000,400000,500000]){const yy=y(value);g.append(svg('line',{x1:x0,x2:x1,y1:yy,y2:yy,stroke:'#eddac4'}));addText(g,value?value/1000+' тыс.':'0',{x:x0-6,y:yy+4,'text-anchor':'end'})}
  for(const i of [0,8,16,24,32,38])addText(g,ds[i].q.slice(0,4),{x:x(i),y:195,'text-anchor':'middle'});
  let stepPath='';
  ds.forEach((d,i)=>{const xx=x(i).toFixed(1),yy=y(d[key]).toFixed(1);stepPath+=i?' H'+xx+' V'+yy:'M'+xx+','+yy});
  g.append(svg('path',{d:stepPath+' L'+x1+','+y1+' L'+x0+','+y1+' Z',fill:col,opacity:.14}),svg('path',{d:stepPath,fill:'none',stroke:col,'stroke-width':3.2,'shape-rendering':'crispEdges'}));
  const cursor=svg('line',{y1:y0,y2:y1,stroke:'#6f4a2e','stroke-dasharray':'4 4'}),dot=svg('rect',{width:10,height:10,fill:col,stroke:'#fff8eb','stroke-width':2});
  g.append(cursor,dot);widgets.push({key,cursor,dot});
  const handle=ev=>{const r=g.getBoundingClientRect();const value=(ev.clientX-r.left)*width/r.width;set(Math.round((value-x0)*(ds.length-1)/(x1-x0)))};
  g.addEventListener('pointermove',ev=>{if(ev.pointerType!=='touch')handle(ev)});g.addEventListener('pointerdown',handle);
 }
 function set(i){
  i=Math.max(0,Math.min(ds.length-1,i));const d=ds[i],xx=x(i);control.value=i;control.setAttribute('aria-valuetext',d.q);
  for(const {key,cursor,dot} of widgets){cursor.setAttribute('x1',xx);cursor.setAttribute('x2',xx);dot.setAttribute('x',xx-5);dot.setAttribute('y',y(d[key])-5)}
  info.replaceChildren(el('strong','',d.q),el('span','light-series','Вторичка: '+fmt(d.s)+' ₽/м²'),el('span','dark-series','Новостройки: '+fmt(d.p)+' ₽/м²'));
 }
 control.oninput=()=>set(+control.value);set(ds.length-1);
 const foot=el('p','atlas-source');
 foot.innerHTML='На основе <a href="https://datawrapper.dwcdn.net/aLeMW/1/" target="_blank" rel="noopener">оригинала в Datawrapper</a> · Росстат, Банк России · Автор: Панина Елизавета.';
 sec.append(foot);
}

// Longread editorial interactive 39-quarter dual-line chart (strictly based on Datawrapper aLeMW/1/)
function articlePriceTimeline(container){
 if(!container)return null;
 const ds=A.priceTimeline,base=ds[0];
 const sec=el('section','ed-infographic ed-timeline-card');
 const head=el('div','ed-chart-head');
 head.innerHTML='<span class="ed-kicker">Интерактивный график · 39 кварталов (I кв. 2017 – III кв. 2026)</span><h3>Как новостройки обогнали вторичку в Москве</h3><p>Наводите мышку на любую точку, двигайте ползунок или нажимайте на ключевые повороты рынка.</p>';
 sec.append(head);

 const chips=el('div','ed-quick-chips');
 const milestones=[
  [0,'2017 I кв. · Вторичка дороже'],
  [10,'2019 III кв. · Эскроу-счета'],
  [13,'2020 II кв. · Льготная ипотека'],
  [21,'2022 II кв. · Резкий отрыв'],
  [30,'2024 III кв. · Отмена массовой льготы'],
  [38,'2026 III кв. · 493 тыс. ₽/м²']
 ];
 const chipBtns=milestones.map(([idx,lbl])=>{const b=el('button','ed-chip',lbl);b.type='button';b.onclick=()=>select(idx);chips.append(b);return {idx,b}});

 const leg=el('div','ed-series-legend');
 leg.innerHTML='<span><i class="sw-mean"></i>Новостройки (первичный рынок)</span><span><i class="sw-median"></i>Вторичное жильё</span>';

 const readout=el('div','ed-spotlight ed-triple-spot');
 const W=860,H=350,x0=66,x1=832,y0=24,y1=302,max=550000;
 const x=i=>x0+(x1-x0)*i/(ds.length-1),y=v=>y1-v/max*(y1-y0);
 const g=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Средняя цена 1 м² в новостройках и на вторичном рынке Москвы за 39 кварталов',class:'ed-line-svg interactive-svg'});

 for(const v of [0,100000,200000,300000,400000,500000]){
  const yy=y(v);
  g.append(svg('line',{x1:x0,x2:x1,y1:yy,y2:yy,stroke:'#eadbc9','stroke-width':1}));
  const t=svg('text',{x:x0-10,y:yy+4,'text-anchor':'end',fill:'#6d523b','font-size':12.5,'font-weight':600});
  t.textContent=v?v/1000+' тыс.':'0';g.append(t);
 }
 for(let i=0;i<ds.length;i+=4){
  const t=svg('text',{x:x(i),y:328,'text-anchor':'middle',fill:'#6d523b','font-size':12.5,'font-weight':600});
  t.textContent=ds[i].q.slice(0,4);g.append(t);
 }
 // Subtle vertical seam marker at 2025 Q1 (index 32) where data table source changes
 const seamX=x(32);
 g.append(svg('line',{x1:seamX,x2:seamX,y1:y0,y2:y1,stroke:'#cbb296','stroke-dasharray':'4 4','stroke-width':1.2}));

 const buildSmooth=key=>ds.map((d,i)=>(i?'L':'M')+x(i).toFixed(1)+','+y(d[key]).toFixed(1)).join(' ');
 const pPath=buildSmooth('p'),sPath=buildSmooth('s');
 // Shaded gap between primary and secondary
 const areaD=pPath+' '+ds.slice().reverse().map((d,ri)=>'L'+x(ds.length-1-ri).toFixed(1)+','+y(d.s).toFixed(1)).join(' ')+' Z';
 g.append(svg('path',{d:areaD,fill:'#e99b56',opacity:.15}));
 g.append(svg('path',{d:sPath,fill:'none',stroke:'#d48335','stroke-width':3.4,'stroke-linejoin':'round','stroke-linecap':'round'}));
 g.append(svg('path',{d:pPath,fill:'none',stroke:'#983e0a','stroke-width':3.8,'stroke-linejoin':'round','stroke-linecap':'round'}));

 for(const [idx] of milestones){
  g.append(svg('circle',{cx:x(idx),cy:y(ds[idx].p),r:4,fill:'#fff8ef',stroke:'#983e0a','stroke-width':2}));
 }

 const cursor=svg('line',{y1:y0,y2:y1,stroke:'#5c3820','stroke-width':1.5,'stroke-dasharray':'5 4'});
 const dotP=svg('circle',{r:7,fill:'#983e0a',stroke:'#fff8ef','stroke-width':2.5});
 const dotS=svg('circle',{r:7,fill:'#d48335',stroke:'#fff8ef','stroke-width':2.5});
 g.append(cursor,dotS,dotP);

 const slider=el('input','timeline-range');
 slider.type='range';Object.assign(slider,{min:0,max:ds.length-1,step:1,value:ds.length-1});
 slider.setAttribute('aria-label','Выбрать квартал с 2017 по 2026 год');

 function select(i){
  i=Math.max(0,Math.min(ds.length-1,i));
  const d=ds[i],xx=x(i),gap=Math.round(d.p-d.s);
  slider.value=i;
  chipBtns.forEach(c=>c.b.classList.toggle('active',c.idx===i));
  cursor.setAttribute('x1',xx);cursor.setAttribute('x2',xx);
  dotP.setAttribute('cx',xx);dotP.setAttribute('cy',y(d.p));
  dotS.setAttribute('cx',xx);dotS.setAttribute('cy',y(d.s));
  const multP=(d.p/base.p).toFixed(2).replace('.',','),multS=(d.s/base.s).toFixed(2).replace('.',',');
  readout.innerHTML=
   '<div><span>Период · '+(i+1)+'-й квартал из 39</span><strong>'+d.q+'</strong><small>'+(i>=32?'Данные Росстата / обзора ЦБ':'Данные ЕМИСС Росстата')+'</small></div>'+
   '<div><span>Новостройки</span><strong style="color:#983e0a">'+fmt(d.p)+' ₽/м²</strong><small>×'+multP+' к I кв. 2017</small></div>'+
   '<div><span>Вторичное жильё</span><strong style="color:#b8681e">'+fmt(d.s)+' ₽/м²</strong><small>×'+multS+' к I кв. 2017 · '+(gap>=0?'первичка +'+fmt(gap)+' ₽':'вторичка +'+fmt(-gap)+' ₽')+'</small></div>';
 }

 const hit=ev=>{const r=g.getBoundingClientRect();const xx=(ev.clientX-r.left)*W/r.width;select(Math.round((xx-x0)*(ds.length-1)/(x1-x0)))};
 g.addEventListener('pointermove',ev=>{if(ev.pointerType!=='touch')hit(ev)});
 g.addEventListener('pointerdown',hit);
 slider.oninput=()=>select(+slider.value);

 const foot=el('p','ed-chart-foot');
 foot.innerHTML='<span>Диаграмма по данным автора: <strong>Панина Елизавета</strong> · Источники: Росстат (ЕМИСС 31452), Банк России (табл. 34).</span><a href="https://datawrapper.dwcdn.net/aLeMW/1/" target="_blank" rel="noopener">Оригинал инфографики в Datawrapper ↗</a>';
 sec.append(chips,leg,readout,g,slider,foot);
 container.append(sec);
 select(ds.length-1);
 return sec;
}

function articleAtlas(container){if(!container)return null;return nativeMap(container,null,'',{article:true})}
function articleMeanMedian(container){if(!container)return null;const sec=el('section','ed-chart-wrap');container.append(sec);regionalPriceChart(sec,'both','Якиманка',true);return sec}
function articleMortgages(container){if(!container)return null;const sec=el('section','ed-chart-wrap');container.append(sec);mortgageDonut(sec,true);return sec}

function timeline(container){return pairedPrices(container)}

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
 const marker=(pos,col,r)=>svg('circle',{cx:pos[0],cy:pos[1],r:r*unit,fill:col,stroke:'#fff8e9','stroke-width':1.6,'vector-effect':'non-scaling-stroke'});
 const dot=marker(start,'#452819',6),startPin=marker(start,'#8C6D40',7),endPin=marker(end,'#C35220',7.5),centrePin=marker(mid,'#6B7954',5);
 const centreTitle=svg('title');centreTitle.textContent='Условная точка работы в центре';centrePin.append(centreTitle);
 overlay.append(line,centrePin,startPin,endPin,dot);g.append(map,overlay);section.append(g);
 const labels=el('div','atlas-route-labels'),endpoint=(kind,d,mins)=>{const card=el('div','atlas-route-endpoint '+kind),tag=el('small','',kind==='origin'?'Отправление':'Назначение');card.append(tag,el('strong','',d.name));if(!d.isCentre)card.append(el('span','',Number(d.distance).toLocaleString('ru-RU')+' км до Кремля · '+mins+' мин. до центра (сценарий)'));else card.append(el('span','','Условная точка в центре города'));return card};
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

window.Atlas={nativeMap,cubeChart,timeline,moveRoute,commuteMinutes,articleAtlas,articlePriceTimeline,articleMeanMedian,articleMortgages};
})();
