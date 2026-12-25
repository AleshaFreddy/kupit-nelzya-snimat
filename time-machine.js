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
  const wrap=element('section','time-machine');wrap.innerHTML='<header class="tm-header"><p class="eyebrow">Машина времени · 2017–2026</p><h3>Сколько месяцев жизни стоит метр?</h3><p>Переместитесь в разные годы. Сначала сравним цены с зарплатой своего времени, затем посчитаем, сколько нужно откладывать для покупки квартиры. 2026 – только январь–июнь, не полный год.</p></header><div class="tm-controls"></div><div class="tm-results"></div><div class="tm-insight"></div><details class="tm-method"><summary>Как посчитано и откуда данные</summary><p>Среднее после НДФЛ – условный расчёт для получателя средней начисленной зарплаты работников организаций Москвы, а не наблюдаемая чистая зарплата. Без налоговых вычетов. Для выбранных средних зарплат применена ставка 13%; расчёт на доходах за соответствующий период. Цена метра – среднее квартальных цен первичного или вторичного жилья. Показатель «полных зарплат за метр» относится к 100% месячного чистого дохода, а не к фактическому сроку накопления. Периоды 2017–2024 и 2025–2026 в Т02 представлены отдельными рядами; источники меняются, сравнение ориентировочное. Для сравнения 2017 и 2026 по умолчанию взяты одинаковые полугодия.</p><p>В режиме фиксированной зарплаты сравниваются номинальные суммы разных лет, а не реальная покупательная способность. Сроки рассчитаны при неизменных ценах, доходах и доле накоплений, без процентов и инфляции. Не прогноз.</p><p><a href="https://www.fedstat.ru/indicator/57824" target="_blank" rel="noopener">Росстат / ЕМИСС: зарплата</a> · <a href="https://77.rosstat.gov.ru/folder/188598" target="_blank" rel="noopener">Мосстат: заработная плата</a> · <a href="https://www.fedstat.ru/indicator/31452" target="_blank" rel="noopener">ЕМИСС: цены</a> · <a href="https://www.cbr.ru/Collection/Collection/File/64584/mortgage_lending_market_2610_78.pdf#page=89" target="_blank" rel="noopener">Банк России: цена (Росстат)</a> · <a href="https://www.nalog.gov.ru/rn77/news/tax_doc_news/15562179/" target="_blank" rel="noopener">ФНС: НДФЛ</a> · <a href="https://docs.google.com/spreadsheets/d/1rLHkasKEkZDp95ro2skcvMLz2wRYVqgDIczQUBPtBho/edit#gid=823457128" target="_blank" rel="noopener">Расчётная база Т02</a>.</p><p>Значения зарплаты за январь–июнь 2026 совпали с <a href="https://www.consultant.ru/document/cons_doc_LAW_460474/6c36911b38d618209230451af42bc28beaf73e62/">документальной копией ряда Росстата</a>. Среднее шести месячных значений 196 588,77 ₽ отличается от опубликованного агрегата Мосстата 196 860,5 ₽ (<a href="https://base.garant.ru/414881820/">копия доклада</a>): мы везде применили одинаковый способ, среднее месячных значений. Сентябрь 2026 в использованном ряду отсутствует, поэтому сравниваем H1.</p></details>';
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
  2018:'Первичка догнала вторичку',
  2020:'Запуск массовой льготной ипотеки',
  2022:'Пик новостроек: 3,37 зарплаты/м²',
  2024:'Отмена массовой льготной ипотеки',
  2026:'Январь–июнь (неполный год)'
 };

 function salaryChart(container){
  const section=element('section','tm-chart');
  section.append(element('p','eyebrow','Расчётная шкала сайта · лист Т02'),element('h3','','Зарплата на руки в Москве и поворотные годы рынка жилья'),element('p','tm-muted','2017–2025: полные годы; 2026 – I полугодие (выделено штриховкой). Справа от суммы показана цена 1 м² новостройки в зарплатах того же периода.'));
  const trend=rows.filter(r=>r.months===12||r.year===2026),max=Math.max(...trend.map(r=>r.net)),plot=element('div','tm-wage-plot');
  for(const r of trend){
   const note=milestones[r.year];
   const row=element('div','tm-wage-row'+(r.months===6?' incomplete':'')+(note?' milestone':''));
   const yWrap=element('div','tm-year-cell');
   yWrap.append(element('span','tm-plot-year',r.months===6?'2026 · I пол.':String(r.year)));
   if(note)yWrap.append(element('small','tm-milestone-tag',note));
   const bar=element('div','tm-wage-bar');bar.style.setProperty('--w',r.net/max*100+'%');
   const valWrap=element('div','tm-val-cell');
   valWrap.append(element('strong','',cash(r.net)),element('small','',fmt(r.monthsPrimary1,2)+' зарп./м²'));
   row.append(yWrap,bar,valWrap);plot.append(row);
  }
  if(baseH1&&now){
   const strip=element('div','tm-h1-compare');
   strip.innerHTML='<strong>Сопоставимые полугодия (январь–июнь):</strong> 2017 I пол. – <b>'+cash(baseH1.net)+'</b> (2,54 зарп./м² новостройки) → 2026 I пол. – <b>'+cash(now.net)+'</b> (2,79 зарп./м² новостройки).';
   section.append(plot,strip);
  }else section.append(plot);
  const text=element('p','note');
  text.innerHTML='Интерактивный расчёт сайта по данным листа Т02 (не отдельная публикация Datawrapper/Flourish). Источники: <a href="https://www.fedstat.ru/indicator/57824" target="_blank" rel="noopener">Росстат / ЕМИСС</a>, <a href="https://77.rosstat.gov.ru/folder/188598" target="_blank" rel="noopener">Мосстат</a>, <a href="https://www.nalog.gov.ru/rn77/news/tax_doc_news/15562179/" target="_blank" rel="noopener">ФНС</a>. Скачать данные: <a href="assets/moscow-wages-vs-sqm-timeline.csv" download>расширенный CSV с индексами</a> · <a href="assets/moscow-net-wages.csv" download>CSV зарплат</a>.';
  section.append(text);container.append(section);return section;
 }

 function ratioChart(container){
  const section=element('section','tm-chart');
  section.append(element('p','eyebrow','Расчётная шкала сайта · лист Т02'),element('h3','','Сколько полных зарплат стоит 1 м²: расхождение первички и вторички'),element('p','tm-muted','Отношение средней цены 1 м² к расчётной чистой зарплате того же периода. Чем ниже линия, тем доступнее метр для получателя средней зарплаты. 2026 – I полугодие.'));
  const trend=rows.filter(r=>r.months===12||r.year===2026),W=860,H=380,left=60,right=830,top=36,bottom=315,max=4,x=i=>left+(right-left)*i/(trend.length-1),y=v=>bottom-(v/max)*(bottom-top),NS='http://www.w3.org/2000/svg',svg=(tag,attrs={})=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el};
  const graph=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Полные зарплаты на квадратный метр в Москве по годам',class:'tm-ratio-plot'});
  for(let n=0;n<=4;n++){let yy=y(n);graph.append(svg('line',{x1:left,x2:right,y1:yy,y2:yy,stroke:'#e9d8c6','stroke-width':1}));let t=svg('text',{x:left-10,y:yy+5,'text-anchor':'end',fill:'#594537','font-size':15});t.textContent=n;graph.append(t)}
  // Vertical markers for turning points (2020 subsidy launch, 2022 peak, 2024 subsidy end)
  for(const [yr,lbl] of [[2020,'Льготная ипотека'],[2022,'Пик: 3,37'],[2024,'Отмена массовой льготы']]){
   const idx=trend.findIndex(r=>r.year===yr);
   if(idx>=0){
    const xx=x(idx);
    graph.append(svg('line',{x1:xx,x2:xx,y1:top,y2:bottom,stroke:'#d8b896','stroke-width':1.2,'stroke-dasharray':'4 4'}));
    const tag=svg('text',{x:xx,y:top-10,'text-anchor':'middle',fill:'#8b4519','font-size':12,'font-weight':700});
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
    const title=svg('title');title.textContent=r.periodLabel+': '+fmt(r[key],2)+' зарплаты';dot.append(title);graph.append(dot);
   });
  }
  const legend=element('div','tm-ratio-legend');legend.innerHTML='<span><i style="background:#98420f"></i>Новостройки (H1 2017: 2,54 → H1 2026: 2,79)</span><span><i style="background:#cf8c46"></i>Вторичное жильё (H1 2017: 2,88 → H1 2026: 2,26)</span>';
  section.append(legend,graph);
  const note=element('p','note');note.innerHTML='Интерактивный расчёт сайта по данным листа Т02 (не отдельная публикация Datawrapper/Flourish). Пунктир отделяет неполный 2026 год; с 2025 года сменился источник ценового ряда. <a href="assets/moscow-housing-affordability.csv" download>Исходный CSV</a>.';
  section.append(note);container.append(section);return section;
 }
 window.Affordability={render,salaryChart,ratioChart,heroMeter,savingsFor,rows};
})();