(function(){
 const D=window.HOUSING_YEARS,rows=D.rows,by=k=>rows.find(r=>r.periodLabel===k),now=by('2026 I полугодие'),baseH1=by('2017 I полугодие');
 const fmt=(n,d=0)=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:d,minimumFractionDigits:d}).format(n),cash=n=>fmt(n)+' ₽';
 const element=(tag,cls='',txt='')=>{let e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
 const pluralYear=n=>{if(!Number.isFinite(n))return 'Недоступно';let m=Math.ceil(n),y=Math.floor(m/12),r=m%12;return (y?fmt(y)+' г. ':'')+(r||!y?r+' мес.':'')};
 function savingsFor(r,market,mode,fixed,save,area){const wage=mode==='average'?r.net:fixed,p=r[market],month=wage*save/100;return {wage,p,one:p/wage,annual:wage*12/p,units:month*12/p,month,home:p*area,full:month>0?p*area/month:Infinity,down:month>0?p*area*.2/month:Infinity};}

 function monthCubes(months,maxShow=12){
  const wrap=element('div','tm-month-cubes');
  wrap.setAttribute('aria-label',fmt(months,2)+' мес. полной зарплаты за 1 м²');
  const count=Math.max(1,Math.min(maxShow,Math.ceil(months)));
  for(let i=0;i<count;i++){
   const cube=element('span','tm-month-cube'),fill=element('i');
   fill.style.width=(Math.max(0,Math.min(1,months-i))*100)+'%';
   cube.append(fill);wrap.append(cube);
  }
  if(months>maxShow)wrap.append(element('b','tm-more','+'+fmt(months-maxShow,1)+' мес.'));
  return wrap;
 }

 function heroMeter(container){
  if(!container||!now)return null;
  container.innerHTML='';
  container.classList.add('hero-meter-ready');
  const head=element('div','hm-head');
  head.append(element('p','eyebrow','Главная метрика · Сколько месяцев жизни стоит 1 м²?'),element('strong','hm-title','Переведите квадратный метр Москвы в своё рабочее время'));
  const marketRow=element('div','hm-markets'),btnP=element('button','hm-tab','Новостройки · '+cash(now.primary)+'/м²'),btnS=element('button','hm-tab','Вторичка · '+cash(now.secondary)+'/м²');
  btnP.type='button';btnS.type='button';
  marketRow.append(btnP,btnS);
  const presets=element('div','hm-presets');
  const sliderWrap=element('label','hm-slider-wrap');
  const sliderTop=element('div','hm-slider-top'),sliderLabel=element('span','','Чистый доход в месяц:'),sliderVal=element('strong','hm-income-val',cash(100000));
  sliderTop.append(sliderLabel,sliderVal);
  const rng=element('input','hm-range');
  Object.assign(rng,{type:'range',min:40000,max:300000,step:5000,value:100000});
  rng.setAttribute('aria-label','Ваш ежемесячный доход после налогов');
  sliderWrap.append(sliderTop,rng);
  for(const [val,txt] of [[60000,'60 тыс. · старт Жени'],[100000,'100 тыс. · ориентир'],[Math.round(now.net),'171 тыс. · средняя H1 2026']]){
   const b=element('button','hm-preset',txt);b.type='button';
   b.onclick=()=>{rng.value=val;draw()};
   presets.append(b);
  }
  const out=element('div','hm-out'),foot=element('div','hm-foot');
  const link=element('a','hm-link','Подробный расчёт за 2017–2026 годы →');
  link.href='#wages';
  link.onclick=e=>{e.preventDefault();const art=document.querySelector('[data-route="article"]');if(art)art.click();requestAnimationFrame(()=>document.getElementById('wages')?.scrollIntoView({behavior:'smooth',block:'start'}))};
  foot.append(element('span','hm-note','Цены I полугодия 2026 года (Росстат / ЦБ). Расчёт без инфляции и ставок.'),link);
  container.append(head,marketRow,sliderWrap,presets,out,foot);

  let mkt='primary';
  function setMkt(m){mkt=m;btnP.setAttribute('aria-pressed',String(m==='primary'));btnS.setAttribute('aria-pressed',String(m==='secondary'));draw()}
  btnP.onclick=()=>setMkt('primary');btnS.onclick=()=>setMkt('secondary');
  function draw(){
   const inc=+rng.value,price=now[mkt],fullMonths=price/inc,save30=inc*.3,downMonths=(price*35*.2)/save30;
   sliderVal.textContent=cash(inc);
   [...presets.children].forEach((b,idx)=>b.classList.toggle('active',[60000,100000,Math.round(now.net)][idx]===inc));
   const compare2017=mkt==='primary'?'Для средней зарплаты Москвы: 2,54 мес. (H1 2017) → 2,79 мес. (H1 2026)':'Для средней зарплаты Москвы: 2,88 мес. (H1 2017) → 2,26 мес. (H1 2026)';
   out.replaceChildren();
   const mainStat=element('div','hm-main');
   mainStat.append(element('b','',fmt(fullMonths,2)),element('span','','полных месячных дохода за 1 м² ('+(mkt==='primary'?'новостройка':'вторичка')+')'));
   const cubes=monthCubes(fullMonths,10);
   const sub=element('p','hm-sub','Если откладывать 30% дохода ('+cash(save30)+'/мес.), на взнос 20% за 35 м² ('+cash(price*35*.2)+') уйдёт '+pluralYear(downMonths)+'.');
   const bench=element('small','hm-bench',compare2017);
   out.append(mainStat,cubes,sub,bench);
  }
  rng.addEventListener('input',draw);
  setMkt('primary');
  return container;
 }

 function render(container,{game=false,income=100000}={}){
  const wrap=element('section','time-machine');wrap.innerHTML='<header class="tm-header"><p class="eyebrow">Машина времени · 2017–2026</p><h3>Сколько месяцев жизни стоит метр?</h3><p>Переместитесь в разные годы. Сначала сравним цены с зарплатой своего времени, затем посчитаем, сколько нужно откладывать для покупки квартиры. 2026 – только январь–июнь, не полный год.</p></header><div class="tm-controls"></div><div class="tm-results"></div><div class="tm-insight"></div><details class="tm-method"><summary>Как посчитано и откуда данные</summary><p>Среднее после НДФЛ – расчёт для получателя средней начисленной зарплаты работников организаций Москвы (× 0,87), а не наблюдаемая медиана доходов молодёжи. Цена метра – среднее квартальных цен первичного или вторичного жилья. Периоды 2017–2024 и 2025–2026 собраны из разных таблиц Росстата и ЦБ; для крайних точек взяты сопоставимые первые полугодия.</p><p>В режиме фиксированной зарплаты сравниваются номинальные суммы разных лет при неизменных ценах, доходах и доле накоплений, без процентов и инфляции. Не прогноз.</p><p><a href="https://www.fedstat.ru/indicator/57824" target="_blank" rel="noopener">Росстат / ЕМИСС: зарплата</a> · <a href="https://77.rosstat.gov.ru/folder/188598" target="_blank" rel="noopener">Мосстат</a> · <a href="https://www.fedstat.ru/indicator/31452" target="_blank" rel="noopener">ЕМИСС: цены</a> · <a href="https://www.cbr.ru/Collection/Collection/File/64584/mortgage_lending_market_2610_78.pdf#page=89" target="_blank" rel="noopener">Банк России: цены 2026</a> · <a href="https://www.nalog.gov.ru/rn77/news/tax_doc_news/15562179/" target="_blank" rel="noopener">ФНС: НДФЛ</a>.</p></details>';
  container.append(wrap);const ctrl=wrap.querySelector('.tm-controls'),out=wrap.querySelector('.tm-results'),insight=wrap.querySelector('.tm-insight');
  let yearsel=element('select'),newyear=element('select'),market=element('select'),mode=element('select');
  function opts(sel,items){for(const [v,t] of items){const o=element('option','',t);o.value=v;sel.append(o)}}
  opts(yearsel,rows.map(r=>[r.periodLabel,r.periodLabel]));yearsel.value='2017 I полугодие';opts(newyear,rows.map(r=>[r.periodLabel,r.periodLabel]));newyear.value=now.periodLabel;opts(market,[['primary','Новостройки'],['secondary','Вторичное жильё']]);opts(mode,[['average','Средняя зарплата своего года'],['fixed','Одинаковый доход (сценарий)']]);mode.value=game?'fixed':'average';
  function control(label,widget){const l=element('label','tm-field',label);widget.setAttribute('aria-label',label);l.append(widget);ctrl.append(l);return l}
  control('Тогда',yearsel);control('Сейчас / другой год',newyear);control('Рынок',market);control('Какой доход сравниваем?',mode);
  function slider(label,min,max,value,step,printer){const span=element('strong','tm-input-value',printer(value)),el=element('input','tm-slider');Object.assign(el,{type:'range',min,max,step,value});const l=control(label,el);l.insertBefore(span,el);return {el,span,printer,l}}
  const fixed=slider('Доход на руки в месяц',10000,300000,100000,5000,v=>cash(v));const area=slider('Площадь квартиры',18,70,35,1,v=>fmt(v)+' м²');const share=slider('Откладываем от дохода',5,100,30,5,v=>fmt(v)+'%');
  const tiles=(n)=>{const div=element('div','tm-tiles');div.setAttribute('aria-label',fmt(n,2)+' м² за год');for(let i=0;i<Math.max(1,Math.min(16,Math.ceil(n)));i++){const tile=element('span','tm-tile');const fill=element('i');fill.style.width=(Math.max(0,Math.min(1,n-i))*100)+'%';tile.append(fill);div.append(tile)}if(n>16)div.append(element('b','tm-more','+'+fmt(n-16,1)+' м²'));return div};
  function panel(r,c,tag){const p=element('div','tm-panel');p.append(element('div','tm-period',tag+' · '+r.periodLabel),element('strong','tm-wage',cash(c.wage)),element('span','tm-muted',mode.value==='average'?'Расчётная средняя зарплата на руки':'Условный ежемесячный доход'));const price=element('div','tm-fig');price.append(element('span','','Цена 1 м²'),element('strong','',cash(c.p)));p.append(price);const n=element('div','tm-hero-number');n.append(element('b','',fmt(c.one,2)),element('span','','полных зарплат за 1 м²'));p.append(n,element('p','tm-caption','Сколько метров можно накопить за год при выбранной доле:'),tiles(c.units),element('strong','tm-unit',fmt(c.units,2)+' м² за год'));const facts=element('div','tm-list');[['Квартира '+area.el.value+' м²',cash(c.home)],['Откладываем в месяц',cash(c.month)],['На взнос 20%',pluralYear(c.down)],['На полную цену',pluralYear(c.full)]].forEach(([a,b])=>{const row=element('div');row.append(element('span','',a),element('b','',b));facts.append(row)});p.append(facts);return p}
  function update(){[fixed,area,share].forEach(q=>q.span.textContent=q.printer(+q.el.value));fixed.l.hidden=mode.value==='average';const a=by(yearsel.value),b=by(newyear.value),m=market.value,x=savingsFor(a,m,mode.value,+fixed.el.value,+share.el.value,+area.el.value),y=savingsFor(b,m,mode.value,+fixed.el.value,+share.el.value,+area.el.value);out.replaceChildren(panel(a,x,'Тогда'),panel(b,y,'Сейчас'));const change=(y.one/x.one-1)*100,trend=Math.abs(change)<.05?'почти не изменилось':(change>0?'выросло':'снизилось')+' на '+fmt(Math.abs(change),1)+'%';insight.replaceChildren(element('strong','','Сколько полных зарплат стоит один метр: '+trend+'.'),element('p','','Полная зарплата не равна сбережениям. При выбранной доле накоплений срок покупки '+(y.full>x.full?'вырос':y.full<x.full?'сократился':'не изменился')+': '+pluralYear(x.full)+' → '+pluralYear(y.full).replace(/\.$/,'')+'. Это условный расчёт.'))}
  for(const a of [yearsel,newyear,market,mode,fixed.el,area.el,share.el])a.addEventListener('input',update);fixed.el.value=income;const preset=element('button','tm-preset','Проверить сценарий: 100 000 ₽');preset.type='button';preset.onclick=()=>{mode.value='fixed';fixed.el.value=100000;update()};ctrl.append(preset);update();return wrap;
 }

 const milestones={
  2017:'Вторичка дороже новостроек',
  2018:'Первичка догнала вторичку',
  2019:'Переход новостроек на эскроу-счета',
  2020:'Запуск массовой льготной ипотеки',
  2021:'Резкий рост спроса на новостройки',
  2022:'Пик разрыва: 3,37 зарплаты за 1 м²',
  2023:'Зарплаты начали догонять цены',
  2024:'Отмена массовой льготной программы',
  2025:'Смена источника ценового ряда',
  2026:'Январь–июнь 2026 (неполный год)'
 };

 function salaryChart(container){
  const section=element('section','tm-chart pixel-vis-card');
  section.append(element('h3','','Как выросла зарплата на руки в Москве (2017–2026)'),element('p','cube-desc','Пиксельная диаграмма по данным опубликованного графика Datawrapper. Нажмите на столбец года, чтобы увидеть точную сумму.'));
  const trend=rows.filter(r=>r.months===12||r.year===2026),max=Math.max(...trend.map(r=>r.net)),cols=element('div','px-wage-cols'),spot=element('div','timeline-info');
  let activeIdx=trend.length-1;
  function pick(idx){
   activeIdx=idx;const r=trend[idx],mult=(r.net/baseH1.net).toFixed(2).replace('.',',');
   [...cols.children].forEach((c,i)=>c.classList.toggle('active',i===idx));
   spot.replaceChildren(element('strong','',r.periodLabel),element('span','dark-series','На руки (−13% НДФЛ): '+cash(Math.round(r.net))),element('span','light-series','До налога: '+cash(Math.round(r.net/0.87))+' (×'+mult+' к H1 2017)'));
  }
  trend.forEach((r,idx)=>{
   const col=element('div','px-wage-col'+(r.months===6?' incomplete':''));
   col.style.cursor='pointer';
   const h=Math.max(12,Math.round(r.net/max*100));
   const val=element('span','px-wage-val',Math.round(r.net/1000)+' т.');
   const bar=element('div','px-wage-bar');bar.style.height=h+'%';bar.title=r.periodLabel+': '+cash(r.net);
   const yr=element('span','px-wage-yr',r.months===6?'2026*':String(r.year));
   col.onclick=()=>pick(idx);col.onmouseenter=()=>pick(idx);
   col.append(val,bar,yr);cols.append(col);
  });
  section.append(spot,cols);pick(activeIdx);
  const text=element('p','atlas-source');
  text.innerHTML='На основе <a href="https://datawrapper.dwcdn.net/oRHjb/1/" target="_blank" rel="noopener">оригинала в Datawrapper</a> · Росстат, Мосстат, ФНС · Автор: Панина Елизавета. *2026 – I полугодие.';
  section.append(text);container.append(section);return section;
 }

 function articleWageChart(container){
  if(!container)return null;
  const sec=element('section','ed-infographic ed-wage-card');
  const head=element('div','ed-chart-head');
  head.innerHTML='<span class="ed-kicker">Интерактивный график · 2017–2025 и I полугодие 2026 года</span><h3>Как выросла расчётная зарплата на руки в Москве</h3><p>Наводите курсор или нажимайте на любой год, чтобы сравнить зарплату после вычета 13% НДФЛ, сумму до налога и покупательную способность в квадратных метрах.</p>';
  const trend=rows.filter(r=>r.months===12||r.year===2026),max=Math.max(...trend.map(r=>r.net));
  const spot=element('div','ed-spotlight ed-triple-spot');
  const cols=element('div','ed-wage-bars');
  function pick(idx){
   const r=trend[idx],gross=Math.round(r.net/0.87),mult=(r.net/baseH1.net).toFixed(2).replace('.',',');
   const prev=idx>0?trend[idx-1]:null,yoy=prev?Math.round((r.net/prev.net-1)*100):null;
   [...cols.children].forEach((c,i)=>c.classList.toggle('is-active',i===idx));
   spot.innerHTML=
    '<div><span>Период'+(r.months===6?' · неполный год (янв–июн)':' · полный год')+'</span><strong>'+r.periodLabel+'</strong><small>'+(yoy!==null?'+'+yoy+'% к предыдущему периоду':'Точка отсчёта ряда')+'</small></div>'+
    '<div><span>На руки (−13% НДФЛ)</span><strong style="color:#983e0a">'+cash(Math.round(r.net))+'/мес.</strong><small>До НДФЛ: '+cash(gross)+'/мес. (×'+mult+' к H1 2017)</small></div>'+
    '<div><span>Покупательная способность</span><strong>'+fmt(1/r.monthsPrimary1,2)+' м² новостройки</strong><small>или '+fmt(1/r.monthsSecondary1,2)+' м² вторички за 1 зарплату</small></div>';
  }
  trend.forEach((r,idx)=>{
   const col=element('button','ed-wage-col'+(r.months===6?' is-half':''));col.type='button';
   const pct=Math.max(14,Math.round(r.net/max*100));
   col.innerHTML='<span class="ed-wage-num">'+fmt(Math.round(r.net/1000))+' тыс.</span><span class="ed-wage-track"><i style="height:'+pct+'%"></i></span><span class="ed-wage-lbl">'+(r.months===6?'2026<small>I пол.</small>':r.year)+'</span>';
   col.onclick=()=>pick(idx);
   col.addEventListener('pointerenter',()=>pick(idx));
   cols.append(col);
  });
  const foot=element('p','ed-chart-foot');
  foot.innerHTML='<span>Диаграмма по данным автора: <strong>Панина Елизавета</strong> · Источники: Росстат (ЕМИСС 57824), Мосстат, ФНС.</span><a href="https://datawrapper.dwcdn.net/oRHjb/1/" target="_blank" rel="noopener">Оригинал инфографики в Datawrapper ↗</a>';
  sec.append(head,spot,cols,foot);
  container.append(sec);
  pick(trend.length-1);
  return sec;
 }

 function ratioChart(container){
  const section=element('section','tm-chart');
  section.append(element('p','eyebrow','Интерактивный график · Ведите мышкой или двигайте ползунок'),element('h3','','Сколько полных зарплат стоит 1 м²: новостройки против вторички'),element('p','tm-muted','Чем ниже линия, тем доступнее квадратный метр для получателя средней зарплаты своего года. 2026 – только I полугодие.'));
  const trend=rows.filter(r=>r.months===12||r.year===2026),W=860,H=380,left=60,right=830,top=38,bottom=312,max=4,x=i=>left+(right-left)*i/(trend.length-1),y=v=>bottom-(v/max)*(bottom-top),NS='http://www.w3.org/2000/svg',svg=(tag,attrs={})=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el};

  const info=element('div','timeline-info ratio-live-info');
  const legend=element('div','tm-ratio-legend');
  legend.innerHTML='<span><i style="background:#98420f"></i>Новостройки (H1 2017: 2,54 → H1 2026: 2,79)</span><span><i style="background:#cf8c46"></i>Вторичное жильё (H1 2017: 2,88 → H1 2026: 2,26)</span>';

  const graph=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Интерактивный график: сколько полных зарплат стоит 1 м² по годам',class:'tm-ratio-plot interactive-svg'});
  for(let n=0;n<=4;n++){let yy=y(n);graph.append(svg('line',{x1:left,x2:right,y1:yy,y2:yy,stroke:'#e9d8c6','stroke-width':1}));let t=svg('text',{x:left-10,y:yy+5,'text-anchor':'end',fill:'#594537','font-size':15});t.textContent=n;graph.append(t)}
  for(const [yr,lbl] of [[2020,'Льготная ипотека'],[2022,'Пик: 3,37'],[2024,'Отмена массовой льготы']]){
   const idx=trend.findIndex(r=>r.year===yr);
   if(idx>=0){
    const xx=x(idx);
    graph.append(svg('line',{x1:xx,x2:xx,y1:top,y2:bottom,stroke:'#d8b896','stroke-width':1.2,'stroke-dasharray':'4 4'}));
    const tag=svg('text',{x:xx,y:top-12,'text-anchor':'middle',fill:'#8b4519','font-size':12,'font-weight':700});
    tag.textContent=lbl;graph.append(tag);
   }
  }
  trend.forEach((r,i)=>{const t=svg('text',{x:x(i),y:bottom+24,'text-anchor':'middle',fill:'#594537','font-size':14});t.textContent=r.year;graph.append(t);if(r.months===6){const b=svg('text',{x:x(i),y:bottom+42,'text-anchor':'middle',fill:'#9c4a12','font-size':13,'font-weight':700});b.textContent='I пол.';graph.append(b)}});
  for(const [key,color] of [['monthsPrimary1','#98420f'],['monthsSecondary1','#cf8c46']]){
   const path=trend.slice(0,-1).map((r,i)=>(i?'L':'M')+x(i)+','+y(r[key])).join(' ');
   graph.append(svg('path',{d:path,stroke:color,'stroke-width':4,fill:'none','stroke-linejoin':'round'}));
   const a=trend.at(-2),b=trend.at(-1);
   graph.append(svg('line',{x1:x(trend.length-2),y1:y(a[key]),x2:x(trend.length-1),y2:y(b[key]),stroke:color,'stroke-width':3,'stroke-dasharray':'7 5'}));
   trend.forEach((r,i)=>{
    const dot=svg(r.months===6?'rect':'circle',r.months===6?{x:x(i)-5,y:y(r[key])-5,width:10,height:10,fill:color}:{cx:x(i),cy:y(r[key]),r:5,fill:color});
    dot.style.cursor='pointer';
    dot.addEventListener('click',()=>select(i));
    graph.append(dot);
   });
  }
  const cursor=svg('line',{y1:top,y2:bottom,stroke:'#5c3419','stroke-width':1.5,'stroke-dasharray':'4 4'});
  const hiP=svg('circle',{r:8,fill:'#98420f',stroke:'#fff7eb','stroke-width':3});
  const hiS=svg('circle',{r:8,fill:'#cf8c46',stroke:'#fff7eb','stroke-width':3});
  graph.append(cursor,hiP,hiS);

  const range=element('input','timeline-range');
  range.type='range';Object.assign(range,{min:0,max:trend.length-1,step:1,value:trend.length-1});
  range.setAttribute('aria-label','Выбрать год на графике доступности жилья');

  function select(i){
   i=Math.max(0,Math.min(trend.length-1,i));
   const r=trend[i],xx=x(i);
   range.value=i;
   cursor.setAttribute('x1',xx);cursor.setAttribute('x2',xx);
   hiP.setAttribute('cx',xx);hiP.setAttribute('cy',y(r.monthsPrimary1));
   hiS.setAttribute('cx',xx);hiS.setAttribute('cy',y(r.monthsSecondary1));
   const note=milestones[r.year]||'';
   info.replaceChildren(
    element('strong','',r.periodLabel+(note?' · '+note:'')),
    element('span','dark-series','Новостройки: '+fmt(r.monthsPrimary1,2)+' зарп./м² ('+cash(r.primary)+')'),
    element('span','light-series','Вторичка: '+fmt(r.monthsSecondary1,2)+' зарп./м² ('+cash(r.secondary)+')'),
    element('span','wage-series','Зарплата на руки: '+cash(r.net))
   );
  }
  range.addEventListener('input',()=>select(+range.value));
  const hit=ev=>{const rect=graph.getBoundingClientRect();const xx=(ev.clientX-rect.left)*W/rect.width;select(Math.round((xx-left)*(trend.length-1)/(right-left)))};
  graph.addEventListener('pointermove',ev=>{if(ev.pointerType!=='touch')hit(ev)});
  graph.addEventListener('pointerdown',hit);

  section.append(legend,info,graph,range);
  select(trend.length-1);
  const note=element('p','note');note.innerHTML='Интерактивный расчёт сайта по данным базы проекта. Пунктир отделяет неполный 2026 год; с 2025 года сменился источник ценового ряда. <a href="assets/moscow-housing-affordability.csv" download>Скачать CSV</a>.';
  section.append(note);container.append(section);return section;
 }

 function areaWidget(container){
  if(!container)return null;
  const sec=element('section','tm-chart area-interactive');
  sec.append(element('p','eyebrow','Интерактивное сравнение метража · ЦИАН'),element('h3','','Квартиры в новостройках стали компактнее на 11,7 м²'));
  const tabs=element('div','hm-markets'),b1=element('button','hm-tab','2014 год · 60,1 м²'),b2=element('button','hm-tab','2023 год · 48,4 м²');
  b1.type='button';b2.type='button';tabs.append(b1,b2);
  const stage=element('div','area-stage'),outer=element('div','area-box-2014'),inner=element('div','area-box-2023'),caption=element('div','area-caption');
  outer.append(element('span','area-tag-14','2014 · 60,1 м²'),inner);
  inner.append(element('span','area-tag-23','2023 · 48,4 м²'));
  stage.append(outer,caption);
  sec.append(tabs,stage);
  const note=element('p','note');
  note.innerHTML='Сравнение двух исторических точек из <a href="https://corp.cian.ru/news/kolonka-chto-na-samom-dele-proiskhodit-s-metrazhami-kvartir-v-novostroykakh" target="_blank" rel="noopener">исследования ЦИАН</a> (не прогноз).';
  sec.append(note);container.append(sec);

  function show(yr){
   b1.setAttribute('aria-pressed',String(yr===2014));b2.setAttribute('aria-pressed',String(yr===2023));
   stage.dataset.year=String(yr);
   if(yr===2014){
    caption.innerHTML='<strong>60,1 м² – средняя купленная новостройка в Москве в 2014 году.</strong><p>Полноценная двухкомнатная или просторная однушка. Чтобы удержать итоговый бюджет сделки, за следующие годы покупатели стали чаще выбирать студии и компактные однушки.</p>';
   }else{
    caption.innerHTML='<strong>48,4 м² в 2023 году – на 11,7 м² (−19,5%) меньше, чем в 2014-м.</strong><p>Фактически из средней квартиры «исчезла» отдельная комната. По средней цене новостроек III квартала 2026 года (493 120 ₽/м²) эти 11,7 м² стоили бы около <strong>5,77 млн ₽</strong>.</p>';
   }
  }
  b1.onclick=()=>show(2014);b2.onclick=()=>show(2023);
  show(2023);
  return sec;
 }

 function budgetSwitcher(container){
  if(!container)return null;
  const sec=element('section','tm-chart budget-switcher');
  sec.append(element('p','eyebrow','Интерактивный тест бюджета · Выберите свой доход'),element('h3','','Что реально по карману в Москве при вашем доходе?'),element('p','tm-muted','Нажмите на доход или подвигайте ползунок – таблица сразу покажет остаток после жилья и обычных расходов на жизнь.'));
  const presets=element('div','hm-presets');
  const rngWrap=element('label','hm-slider-wrap'),top=element('div','hm-slider-top'),val=element('strong','hm-income-val','100 000 ₽');
  top.append(element('span','','Доход на руки в месяц:'),val);
  const rng=element('input','hm-range');Object.assign(rng,{type:'range',min:50000,max:350000,step:10000,value:100000});
  rngWrap.append(top,rng);
  for(const [inc,lbl] of [[60000,'60 тыс. · старт'],[100000,'100 тыс.'],[150000,'150 тыс.'],[250000,'250 тыс. · семья']]){
   const b=element('button','hm-preset',lbl);b.type='button';b.onclick=()=>{rng.value=inc;draw()};presets.append(b);
  }
  const list=element('div','bs-list'),verdict=element('div','tm-insight');
  const items=[
   {name:'Аренда комнаты с мебелью (объявления ЦИАН)',cost:28000,kind:'rent'},
   {name:'Аренда студии/однушки 20–40 м² (медиана Домклик, 24.12.2026)',cost:60100,kind:'rent'},
   {name:'Аренда однушки (среднее ЦИАН, декабрь 2026)',cost:69200,kind:'rent'},
   {name:'Ипотека: 25 м² в ТАО за 6,1 млн ₽ (взнос 20%, 18%, 25 лет)',cost:74051,kind:'buy'},
   {name:'Ипотека: 35 м² однушка 16,59 млн ₽ (14,44% ИЖК, 20 лет)',cost:169298,kind:'buy'},
   {name:'Ипотека: 35 м² средняя вторичка 14,29 млн ₽ (18%, 25 лет)',cost:173464,kind:'buy'},
   {name:'Ипотека: 35 м² однушка 16,59 млн ₽ (18% рынок, 25 лет)',cost:201393,kind:'buy'}
  ];
  const note=element('p','note');
  note.innerHTML='Обычные личные расходы заложены как 22 000 ₽ при доходе до 70 тыс. ₽ и 30 000 ₽ при более высоком доходе. Ипотека рассчитана без страховки, ремонта и налогов. Варианты сравнивают разные рыночные сегменты, а не одну и ту же квартиру.';
  sec.append(rngWrap,presets,list,verdict,note);container.append(sec);

  function draw(){
   const inc=+rng.value,living=inc<=70000?22000:30000;
   val.textContent=cash(inc)+' (личные расходы: '+cash(living)+')';
   [...presets.children].forEach((b,i)=>b.classList.toggle('active',[60000,100000,150000,250000][i]===inc));
   list.replaceChildren();
   let affordableBuy=0,affordableRent=0;
   for(const it of items){
    const rem=inc-living-it.cost,ok=rem>=0&&(it.kind==='rent'||it.cost<=inc*.5);
    if(ok&&it.kind==='buy')affordableBuy++;
    if(ok&&it.kind==='rent')affordableRent++;
    const row=element('div','bs-row '+(ok?'ok':'tight'));
    const barW=Math.min(100,Math.round(it.cost/Math.max(inc,1)*100));
    row.innerHTML='<div class="bs-top"><span>'+it.name+'</span><strong>'+cash(it.cost)+'/мес.</strong></div><div class="bs-bar"><i style="width:'+barW+'%"></i></div><div class="bs-bot"><span>'+(it.kind==='rent'?'Аренда':'Ипотека')+' · '+Math.round(it.cost/inc*100)+'% дохода</span><b>'+(rem>=0?'Остаток +'+cash(rem):'Дефицит −'+cash(-rem))+'</b></div>';
    list.append(row);
   }
   verdict.innerHTML=affordableBuy>0
    ?'<strong>При доходе '+cash(inc)+' доступны и аренда, и '+(affordableBuy===1?'самый компактный вариант ипотеки':'часть ипотечных вариантов')+'.</strong><p>Но кроме ежемесячного платежа всё ещё нужен первый взнос 20–30% и финансовая подушка.</p>'
    :affordableRent>0
     ?'<strong>При доходе '+cash(inc)+' по карману аренда, но рыночная ипотека создаёт дефицит.</strong><p>В этом бюджете ответ очевиден: «Купить нельзя, снимать» и копить запас.</p>'
     :'<strong>При доходе '+cash(inc)+' бюджет напряжён даже с арендой.</strong><p>Подходит только совместный съём или комната, пока не вырастет доход.</p>';
  }
  rng.addEventListener('input',draw);
  draw();
  return sec;
 }

 window.Affordability={render,salaryChart,articleWageChart,ratioChart,heroMeter,areaWidget,budgetSwitcher,savingsFor,rows};
})();