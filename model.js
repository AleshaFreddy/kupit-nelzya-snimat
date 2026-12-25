(function(root){
  const money=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n)+' ₽';
  const charts={
    map:{title:'Медианная цена квадратного метра по районам Москвы',url:'https://public.flourish.studio/visualisation/31311890/',height:650},
    pixel:{title:'Пиксельная карта Москвы',url:'https://public.flourish.studio/visualisation/31323704/',height:650},
    prices:{title:'Динамика средней цены жилья, 2017–2026',url:'https://datawrapper.dwcdn.net/aLeMW/1/',height:460},
    compare:{title:'Средняя и медианная цена за м²',url:'https://public.flourish.studio/visualisation/31323716/',height:630},
    wages:{title:'Как выросла зарплата на руки в Москве',url:'https://datawrapper.dwcdn.net/oRHjb/1/',height:520},
    mortgage:{title:'Выдача ипотечных кредитов по регионам',url:'https://public.flourish.studio/visualisation/31323843/',height:600}
  };
  const regions={
    center:{name:'Центр',price:18000000,area:35},
    outskirts:{name:'Окраина',price:9200000,area:30},
    newmoscow:{name:'Новая Москва',price:7200000,area:28}
  };
  const initial=()=>({version:10,scene:'arrival',savings:600000,income:60000,employment:"employed",rent:0,rentPaid:0,rentalChoice:null,homeDistrict:'Рязанский',commute:60,expenses:22000,health:80,month:0,visited:[],bankEvaluated:false,pending:null,region:null,price:0,distance:null,family:false,married:false,children:0,matcap:0,primaryEligible:false,fraud:false,loan:0,arrears:0,owned:false,payment:0,paid:0,interestPaid:0,term:0,rate:0,ending:null,history:['Приезд из Твери с 600 000 ₽ накоплений'],log:['Женя приехал в Москву из Твери.']});
  function mortgage(price,down,rate,years){
    const p=Math.max(0,price-down),n=Math.max(1,Math.round(years*12)),r=rate/1200;
    const payment=r===0?p/n:p*r/(1-Math.pow(1+r,-n));
    return {loan:p,payment,total:payment*n,overpay:Math.max(0,payment*n-p),months:n};
  }
  function firstMonthSplit(price,down,rate,years){
    const m=mortgage(price,down,rate,years);
    if(m.loan<=0||m.payment<=0)return {payment:0,interest:0,principal:0,interestPct:0,principalPct:0};
    const interest=Math.min(m.payment,m.loan*(rate/1200)),principal=Math.max(0,m.payment-interest);
    const interestPct=m.payment>0?interest/m.payment*100:0;
    return {payment:m.payment,interest,principal,interestPct,principalPct:Math.max(0,100-interestPct)};
  }
  function surplus(s){return s.income-s.expenses-(s.owned?(s.loan>0?s.payment:0):s.rent)}
  function advance(s,months){for(let i=0;i<months;i++){s.month++;if(s.owned&&s.loan>0){const interest=s.loan*s.rate/1200;const available=Math.max(0,s.savings+s.income-s.expenses);const amount=Math.min(s.payment,available,s.loan+interest);s.savings+=s.income-s.expenses-amount;s.arrears=(s.arrears||0)+Math.max(0,s.payment-amount);s.loan=Math.max(0,s.loan+interest-amount);s.paid+=amount;s.ownedMonths=(s.ownedMonths||0)+1;s.interestPaid=(s.interestPaid||0)+Math.min(interest,amount);s.taxPaidSincePurchase=(s.taxPaidSincePurchase||0)+Math.max(0,s.income)*13/87;if(s.loan<.005){s.loan=0;s.payment=0;s.arrears=0}}else{if(!s.owned&&s.rent>0)s.rentPaid=(s.rentPaid||0)+s.rent;s.savings+=surplus(s)}}return s}
  function wellbeing(s,amount){s.health=Math.max(0,Math.min(100,(s.health??80)+amount));return s.health}
  function record(s,t){s.log.unshift(t);s.log=s.log.slice(0,8);s.history=[...(s.history||[]),t].slice(-16)}
  function chooseRegion(s,key){const r=regions[key];s.region=key;s.price=r.price;record(s,r.name+': условная квартира '+money(r.price));s.scene='street';return s}
  function ending(s,type){s.ending=type;s.scene='ending';return s}
  const endings={
    rent:{title:'У Жени пока съёмное жильё',text:'Женя сравнил стоимость аренды и ипотечного платежа. Он решил остаться в Москве, снимать и не загонять бюджет в дефицит ради раннего кредита.'},
    rentstrain:{title:'Даже аренда даётся с трудом',text:'Женя отказался от кредита, но нынешней зарплаты не хватает и на съём с личными расходами. Сначала нужно укрепить доход или снизить расходы на жильё.'},
    saving:{title:'Покупка отложена ради взноса',text:'Женя решил продолжить копить первоначальный взнос и финансовую подушку. В будущем цена, условия кредита и доход могут измениться.'},
    fraud:{title:'Слишком выгодное предложение',text:'Часть накоплений потеряна на непроверенном авансе. Женя делает паузу и пересматривает план: документы важнее срочности.'},
    safe:{title:'У Жени есть свой угол',text:'Платёж укладывается в бюджет, остаётся запас на жизнь. В этом сценарии покупка состоялась без разрушения финансовой устойчивости.'},
    stress:{title:'Кредит стал тяжёлым испытанием',text:'Доход сократился, а платёж остался прежним. Женя ищет способы восстановить бюджет и договориться с банком, чтобы избежать взыскания.'},
    homeless:{title:'Без крыши над головой',text:'Женя остался без постоянного жилья в Москве. Непосильный долг или исчерпание накоплений привели к потере жилья после длительных трудностей.'},
    temporary:{title:'Временно у знакомых',text:'У Жени пока нет собственного или постоянного съёмного жилья. Помощь друзей или социальных служб дала время восстановить заработок в Москве.'}
  };
  const bankOffers=[{id:'a',name:'Банк А',rate:17.5,minDown:30},{id:'b',name:'Банк Б',rate:18,minDown:25},{id:'c',name:'Банк В',rate:22,minDown:0,risky:true}];
  function compareCosts(s,quote=null){const q=quote||{price:s.price||9000000,down:Math.max(0,Math.round((s.price||9000000)*.2)),rate:18,years:25};const r=mortgage(q.price,q.down,q.rate,q.years);return {quote:q,payment:r.payment,rent:s.rent,delta:r.payment-s.rent,remainingRent:s.income-s.expenses-s.rent,remainingMortgage:s.income-s.expenses-r.payment,overpay:r.overpay,firstYearRent:s.rent*12,firstYearMortgage:r.payment*12+q.down}}
  const MATCAP={first:728921.90,secondTopUp:234321.27,total:963243.17};
  function familyOffer(s){if(!s.married||!s.children||!s.primaryEligible)return null;return {id:'family',name:'Семейная ипотека',rate:s.children===1?12:10,minDown:20,maxLoan:s.children===1?12000000:15000000,family:true}}
  function offersFor(s){return [...bankOffers,...(familyOffer(s)?[familyOffer(s)]:[])]}
  function downBreakdown(s,v){const capital=Math.min(Math.max(0,s.matcap||0),Math.max(0,v.capital||0),v.down);return {capital,cash:Math.max(0,v.down-capital)}}
  function loanCanProceed(s,o,v){const r=mortgage(v.price,v.down,o.rate,v.years),parts=downBreakdown(s,v);if(v.down>v.price||parts.cash>Math.max(0,s.savings)+.01||v.down+1<v.price*o.minDown/100||o.family&&(!familyOffer(s)||v.years>15||r.loan>o.maxLoan))return false;if(r.loan<=0)return true;return !!o.risky||(s.income-s.expenses-r.payment>=0&&r.payment<=s.income*.65)}
  const jobOutcome=r=>r<.3?'none':r<.75?80000:120000;
  const lifeOutcome=r=>r<.25?'cut':r<.4?'layoff':r<.7?'expense':'steady';
  const employmentOutcome=(kind,r)=>kind==='temporary'?(r<.25?0:45000):(r<.4?0:r<.85?80000:120000);
  const shelterOutcome=(kind,r)=>kind==='friend'?r<.55:r<.65;
  function refundIllustration(s){if(!s.owned||s.taxClaimed)return 0;const eligible=Math.max(0,(s.purchasePrice||s.price||0)-(s.matcapUsed||0));return Math.max(0,Math.min((Math.min(2000000,eligible)+Math.min(3000000,s.interestPaid||0))*.13,s.taxPaidSincePurchase||0))}
  function commaVerdict(s){
    const safeBuy=s.ending==='safe'||(s.owned&&surplus(s)>=0&&s.savings>=0&&!(s.arrears>0));
    return safeBuy
      ? {recommended:'buy',label:'Купить, нельзя снимать',reason:'В маршруте Жени совпали устойчивый доход, достаточный первый взнос'+(s.familyLoan?' и семейная ставка':'')+'. После платежа и расходов остаётся положительный баланс '+money(surplus(s))+' в месяц.'}
      : {recommended:'rent',label:'Купить нельзя, снимать',reason:s.owned||s.lostHome?'Кредитная нагрузка превысила запас прочности бюджета Жени. Аренда и накопление подушки безопасности уберегли бы его от кассового разрыва.':'При текущем доходе '+money(s.income)+' и рыночных ставках аренда защищает бюджет от дефицита и позволяет копить взнос без риска потери жилья.'};
  }
  function ageYears(month){return 25+Math.floor((month||0)/12)}
  function ageLabel(month){const y=ageYears(month),m10=y%10,m100=y%100;const unit=m10===1&&m100!==11?'год':m10>=2&&m10<=4&&(m100<12||m100>14)?'года':'лет';return y+' '+unit}
  const M={refundIllustration,firstMonthSplit,commaVerdict,ageYears,ageLabel,money,charts,regions,initial,mortgage,surplus,advance,wellbeing,record,chooseRegion,ending,endings,bankOffers,jobOutcome,lifeOutcome,employmentOutcome,shelterOutcome,compareCosts,loanCanProceed,MATCAP,offersFor,downBreakdown};
  if(typeof module!=='undefined')module.exports=M;else root.Model=M;
})(typeof globalThis==='undefined'?window:globalThis);