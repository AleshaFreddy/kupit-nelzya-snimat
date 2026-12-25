(function(){
const P={
 ink:'#3d2418',dark:'#543322',line:'#7d5135',wood:'#9e653b',woodHi:'#c68b59',woodLo:'#734527',
 wall:'#f5e2c6',wallWarm:'#edd0a8',floor:'#daa979',floorAlt:'#cf9c6b',light:'#fff8eb',
 orange:'#c2611e',orangeHi:'#e58c42',amber:'#ffd584',shadow:'rgba(61,36,24,0.22)',
 green:'#5f7f54',greenHi:'#8ca36b',greenLo:'#435c3c',glass:'#98b2b6',glassHi:'#c6dbdc',roof:'#9e562b'
};

// Crisp integer-snapped pixel primitives (no blurry subpixels or vector-looking smooth circles)
const px=(c,x,y,w,h,fill)=>{if(w<=0||h<=0)return;c.fillStyle=fill;c.fillRect(x|0,y|0,w|0,h|0)};
function box(c,x,y,w,h,fill,stroke){
 x|=0;y|=0;w|=0;h|=0;if(w<=0||h<=0)return;
 c.fillStyle=fill;c.fillRect(x,y,w,h);
 if(stroke){
  c.fillStyle=stroke;
  c.fillRect(x,y,w,2);c.fillRect(x,y+h-2,w,2);
  c.fillRect(x,y,2,h);c.fillRect(x+w-2,y,2,h);
 }
}
function ppanel(c,x,y,w,h,fill,hi='#fff3dc',lo='#8c5b3c',edge=P.ink){
 x|=0;y|=0;w|=0;h|=0;
 box(c,x,y,w,h,fill,edge);
 if(w>6&&h>6){px(c,x+2,y+2,w-4,2,hi);px(c,x+2,y+2,2,h-4,hi);px(c,x+2,y+h-4,w-4,2,lo);px(c,x+w-4,y+2,2,h-4,lo)}
}
function text(c,s,x,y,color=P.ink,size=12){c.fillStyle=color;c.font='700 '+size+'px Roboto, sans-serif';c.fillText(s,x|0,y|0)}

// Stepped octagonal pixel light halo (replaces smooth vector radial arcs)
function pixelGlow(c,x,y,r,rgba='rgba(255,218,145,0.16)'){
 x|=0;y|=0;r|=0;c.fillStyle=rgba;
 for(const [wf,hf] of [[1,.46],[.86,.72],[.72,.86],[.46,1]]){
  const rw=(r*wf)|0,rh=(r*hf)|0;
  c.fillRect(x-rw,y-rh,rw*2,rh*2);
 }
}
function ditherBand(c,x,y,w,h,colA,colB,step=4){
 px(c,x,y,w,h,colA);c.fillStyle=colB;
 for(let yy=y|0;yy<(y+h)|0;yy+=step){
  const shift=((yy/step)|0)%2?step:0;
  for(let xx=(x|0)+shift;xx<(x+w)|0;xx+=step*2)c.fillRect(xx,yy,step,step);
 }
}
function steam(c,x,y,t,col='rgba(255,248,235,0.82)'){
 const p0=((t*3.2)|0)%4;
 c.fillStyle=col;
 c.fillRect((x+((p0%2)?1:-1))|0,(y-3-p0*2)|0,2,3);
 c.fillRect((x+((p0%2)?-1:2))|0,(y-8-p0*2)|0,2,2);
}

function windowPane(c,x,y,w,h,night=false,curtain=null){
 x|=0;y|=0;w|=0;h|=0;
 px(c,x+3,y+4,w,h,P.shadow);
 box(c,x,y,w,h,P.ink);
 box(c,x+3,y+3,w-6,h-6,night?'#353f4d':P.glass);
 if(night){
  px(c,x+7,y+7,w-14,Math.max(6,((h-14)*.45)|0),'#2a3240');
  if((x+y)%2===0)px(c,x+9,y+9,3,3,'#ffe3a1');
  px(c,x+w-16,y+h-18,6,8,'#ffcf78');
  if(w>44)px(c,x+12,y+h-15,5,6,'#f3b35e');
 }else{
  px(c,x+5,y+5,Math.max(6,((w-12)*.35)|0),h-10,P.glassHi);
  px(c,x+5,y+h-14,w-10,9,'#b9a089');
 }
 // Mullions & windowsill
 px(c,x+(w>>1)-1,y+3,2,h-6,P.light);
 px(c,x+3,y+(h>>1)-1,w-6,2,P.light);
 box(c,x-4,y+h-2,w+8,6,'#efe0c8',P.ink);
 if(curtain){
  box(c,x-6,y-3,12,h+4,curtain,P.ink);
  box(c,x+w-6,y-3,12,h+4,curtain,P.ink);
  px(c,x-8,y-5,w+16,4,P.woodLo);
 }
}

function sunbeam(c,x,y,w,h,night=false){
 c.fillStyle=night?'rgba(130,158,192,0.08)':'rgba(255,236,188,0.19)';
 for(let i=0;i<5;i++)c.fillRect((x+i*5)|0,(y+i*9)|0,w|0,10);
}

function building(c,x,y,w,h,fill,night=false,shop=null,t=0){
 x|=0;y|=0;w|=0;h|=0;
 px(c,x+6,y+7,w,h,night?'#231712':'#8a5c3a');
 box(c,x,y,w,h,fill,P.ink);
 // Pixel cornice & roof
 box(c,x-4,y-8,w+8,10,night?'#5c331c':P.roof,P.ink);
 for(let cx=x;cx<x+w-4;cx+=8)px(c,cx,y+2,4,3,night?'#4a3225':'#b58963');
 // Brick texture hints
 for(let by=y+14;by<y+h-36;by+=18)px(c,x+4+((by%36)?12:0),by,10,2,night?'#4d372a':'#c59b74');
 // Windows + occasional pixel balconies
 const maxY=shop?y+h-44:y+h-26;
 for(let yy=y+18;yy<maxY;yy+=26){
  for(let xx=x+10;xx<x+w-16;xx+=23){
   if(night){
    const flicker=((xx*7+yy*3+((t*.4)|0))%11)!==0;
    const lit=((xx+yy)%3)!==0&&flicker;
    box(c,xx,yy,14,17,P.ink);
    px(c,xx+2,yy+2,10,13,lit?'#ffd27d':'#3c383b');
    if(lit){px(c,xx+2,yy+2,4,13,'#ffe6ad');px(c,xx+2,yy+9,10,2,P.ink)}
   }else{
    windowPane(c,xx,yy,14,17);
   }
   if((xx+yy)%5===0&&yy>y+30){
    px(c,xx-2,yy+15,18,5,P.ink);px(c,xx,yy+16,14,2,'#9c7a5c');
   }
  }
 }
 if(shop){
  box(c,x+4,y+h-36,w-8,34,night?'#4b3224':'#7d4a2b',P.ink);
  box(c,x+8,y+h-33,w-16,12,shop.bg,P.ink);
  text(c,shop.label,x+12,y+h-23,shop.fg||'#fff7e8',9);
  box(c,x+10,y+h-19,w-38,16,night?'#ffd98e':'#cde0df',P.ink);
  if(night)pixelGlow(c,x+(w>>1),y+h-12,26,'rgba(255,212,128,0.16)');
  box(c,x+w-24,y+h-20,14,20,'#4e3120',P.ink);
 }else{
  box(c,x+(w>>1)-10,y+h-24,20,24,'#4e3120',P.ink);
  px(c,x+(w>>1)+4,y+h-12,3,3,'#e0b06c');
 }
}

function tree(c,x,y,night=false){
 x|=0;y|=0;
 px(c,x-14,y+31,28,5,P.shadow);
 box(c,x-5,y+10,10,24,'#5e3c28',P.ink);px(c,x-2,y+12,2,20,'#7d5339');
 box(c,x-20,y-6,40,22,night?'#384d37':P.green,P.ink);
 box(c,x-14,y-18,28,15,night?'#496144':'#759460',P.ink);
 box(c,x-8,y-25,16,9,night?'#597351':P.greenHi,P.ink);
 if(!night){px(c,x-14,y-3,10,5,P.greenHi);px(c,x+3,y-14,8,4,'#a9b87c')}
}

function streetLamp(c,x,y,on=false){
 x|=0;y|=0;
 if(on){
  pixelGlow(c,x,y-52,32,'rgba(255,218,136,0.24)');
  pixelGlow(c,x,y-20,48,'rgba(255,198,104,0.12)');
  px(c,x-20,y,40,6,'rgba(255,214,132,0.22)');
 }
 box(c,x-3,y-58,6,60,'#432d21',P.ink);
 box(c,x-10,y-64,20,8,'#6a4630',P.ink);
 box(c,x-6,y-57,12,7,on?'#ffe8a3':'#dfd2bd',P.ink);
}

function plant(c,x,y,big=false){
 x|=0;y|=0;
 px(c,x-11,y+38,22,4,P.shadow);
 box(c,x-10,y+20,20,20,'#b06437',P.ink);px(c,x-12,y+18,24,5,'#c97947');px(c,x-8,y+23,4,14,'#d48f5e');
 px(c,x-2,y+5,4,15,'#486340');
 const leaves=big?[[-16,0],[-7,-14],[3,-10],[12,1],[-15,11],[8,11],[0,-19]]:[[-13,2],[-5,-10],[4,-6],[11,4],[-13,11]];
 for(const [dx,dy] of leaves){
  box(c,x+dx,y+dy,12,9,'#688550',P.ink);
  px(c,x+dx+2,y+dy+2,5,2,'#9ab06d');
 }
}

function furniture(c,x,y,w,h,top='#c4854c',front='#8c5530'){
 x|=0;y|=0;w|=0;h|=0;
 px(c,x+4,y+6,w,h,P.shadow);
 box(c,x,y,w,h,front,P.ink);
 px(c,x+2,y+2,w-4,Math.max(4,h-15),top);
 px(c,x+2,y+2,w-4,2,'#e5b98a');
 if(h>18){px(c,x+2,y+h-13,w-4,2,'#5e371e');px(c,x+(w>>1)-5,y+h-8,10,2,'#e0b483')}
}

function laptop(c,x,y,t=0){
 x|=0;y|=0;
 box(c,x,y,44,27,'#3d3736',P.ink);
 px(c,x+3,y+3,38,20,'#fff3dc');
 px(c,x+6,y+6,32,3,'#c26727');
 px(c,x+6,y+11,20,3,'#8e9e82');
 px(c,x+6,y+16,25,2,'#d4a273');
 if(((t*2.4)|0)%2===0)px(c,x+28,y+11,4,3,'#c26727');
 box(c,x-4,y+26,52,8,'#7d6b5d',P.ink);
 for(let j=0;j<7;j++)px(c,x+2+j*6,y+29,4,2,'#dfd0c0');
}

function sofa(c,x,y,w,fill){
 x|=0;y|=0;w|=0;
 furniture(c,x,y+12,w,46,'#b89470','#75503b');
 box(c,x,y,w,26,fill,P.ink);
 px(c,x+3,y+3,w-6,4,'rgba(255,245,228,0.28)');
 box(c,x,y+14,12,38,fill,P.ink);box(c,x+w-12,y+14,12,38,fill,P.ink);
 box(c,x+10,y+20,w-20,16,fill,P.ink);
 box(c,x+16,y+7,20,14,'#e6c49a',P.ink);
 box(c,x+w-36,y+7,20,14,'#cbd1b8',P.ink);
}

function bed(c,x,y,w,pal,doubleBed=false){
 x|=0;y|=0;w|=0;
 furniture(c,x,y,w,100,'#a97852','#7c4d30');
 box(c,x,y,w,15,'#5c3d2b',P.ink);px(c,x+4,y+3,w-8,7,'#9f6e49');
 box(c,x+4,y+15,w-8,24,'#f5e8d0',P.ink);
 if(doubleBed){
  box(c,x+10,y+18,(w>>1)-14,14,'#fff7e8','#cbb092');
  box(c,x+(w>>1)+4,y+18,(w>>1)-14,14,'#fff7e8','#cbb092');
 }else{
  box(c,x+10,y+18,w-20,14,'#fff7e8','#cbb092');
 }
 box(c,x+4,y+38,w-8,52,pal[0],P.ink);
 for(let dx=12;dx<w-12;dx+=12)px(c,x+dx,y+44,3,38,pal[1]);
 px(c,x+6,y+40,w-12,5,pal[2]);
 px(c,x+6,y+81,w-12,4,pal[2]);
}

function rug(c,x,y,w,h,main='#b55b2c',inner='#df9b5c',core='#f2deb4'){
 x|=0;y|=0;w|=0;h|=0;
 box(c,x,y,w,h,main,P.ink);
 box(c,x+6,y+6,w-12,h-12,inner,'#6e3419');
 px(c,x+14,y+14,w-28,h-28,core);
 for(let fx=x+4;fx<x+w-4;fx+=6){px(c,fx,y-2,3,2,'#e8d2b0');px(c,fx,y+h,3,2,'#e8d2b0')}
}

function floorZone(c,x,y,w,h,tile=false,lightWood=false){
 const stepX=tile?24:48,stepY=16;
 for(let j=y|0;j<(y+h)|0;j+=stepY){
  const rowShift=(!tile&&((j/stepY)|0)%2)?24:0;
  for(let i=x|0;i<(x+w)|0;i+=stepX){
   const odd=(((i+rowShift-x)/stepX|0)+((j-y)/stepY|0))%2;
   const col=tile?(odd?'#ccb094':'#dcc2a8'):lightWood?(odd?'#e6be8e':'#deb380'):(odd?'#d7a676':'#dfaf80');
   px(c,i,j,Math.min(stepX-1,x+w-i),Math.min(stepY-1,y+h-j),col);
  }
  px(c,x,j+stepY-1,w,1,tile?'#b5987c':'#ba885b');
 }
}

function roomShell(c,wallCol='#edd0ab',wallPat='#e2c097',tileFloor=false,lightWood=false){
 px(c,0,0,720,432,'#452c1f');
 box(c,18,16,684,402,'#66432d',P.ink);
 box(c,26,24,668,386,'#d8ab7c',P.ink);
 px(c,30,28,660,96,wallCol);
 for(let x=42;x<684;x+=28){px(c,x,30,2,88,wallPat);if(x%56===14)px(c,x+12,48,4,4,wallPat)}
 // Ceiling molding & wooden baseboard
 px(c,30,28,660,5,'#fff4e0');px(c,30,33,660,2,'#c79e74');
 box(c,30,118,660,10,'#8c5a38',P.ink);
 floorZone(c,30,128,660,276,tileFloor,lightWood);
 // Entry threshold mat at bottom
 box(c,30,402,660,7,'#6e472d');
 box(c,330,394,60,12,'#9c5a32',P.ink);px(c,334,397,52,6,'#c98955');
}

function wallLamp(c,x,y,on=true){
 x|=0;y|=0;
 if(on)pixelGlow(c,x,y+12,26,'rgba(255,222,152,0.22)');
 box(c,x-5,y,10,8,'#6c4a33',P.ink);
 box(c,x-11,y-8,22,10,'#f5d28c',P.ink);
 px(c,x-7,y-6,14,4,'#fff7e2');
}

function littlePerson(c,x,y,shirt,hair='#7a4e2d',tie=false,t=0){
 x|=0;y|=0;const bob=((t*2)|0)%2;
 box(c,x-10,y-40+bob,20,14,hair,P.ink);
 px(c,x-7,y-30+bob,14,11,'#efc4a1');
 box(c,x-10,y-20,20,20,shirt,P.ink);
 if(tie)px(c,x-1,y-18,3,11,'#b8570c');
 px(c,x-8,y,7,8,'#4f3b2f');px(c,x+1,y,7,8,'#4f3b2f');
 px(c,x-4,y-27+bob,2,2,'#2f2219');px(c,x+2,y-27+bob,2,2,'#2f2219');
}

function npc(c,x,y,shirt,hair,t=0,bag=null){
 x|=0;y|=0;
 const swing=t?(Math.sin(t*7)>0?2:-2):0;
 px(c,x-11,y+5,22,4,P.shadow);
 box(c,x-11,y-43,22,17,hair,P.ink);
 px(c,x-8,y-33,16,12,'#efc4a1');
 px(c,x-5,y-29,2,3,'#2f2219');px(c,x+3,y-29,2,3,'#2f2219');
 box(c,x-10,y-21,20,20,shirt,P.ink);
 px(c,x-14,y-19,4,13,'#e2ae8a');px(c,x+10,y-19,4,13,'#e2ae8a');
 px(c,x-9,y-1,8,7+swing,'#4d372c');px(c,x+1,y-1,8,7-swing,'#4d372c');
 if(bag){box(c,x+13,y-9,12,16,bag,P.ink);px(c,x+16,y-14,6,5,P.ink)}
}

function grandmaSprite(c,x,y,t){
 x|=0;y|=0;const nod=Math.sin(t*2.2)>0.5?1:0;
 px(c,x-13,y+2,26,4,P.shadow);
 box(c,x-7,y-53+nod,14,7,'#dfd7cc',P.ink);
 box(c,x-11,y-47+nod,22,15,'#d2c7b8',P.ink);
 px(c,x-8,y-38+nod,16,13,'#f0c9a9');
 box(c,x-7,y-34+nod,6,5,'#fff8eb','#6b4c38');box(c,x+1,y-34+nod,6,5,'#fff8eb','#6b4c38');px(c,x-1,y-32+nod,2,1,'#6b4c38');
 px(c,x-4,y-32+nod,2,2,'#352b29');px(c,x+3,y-32+nod,2,2,'#352b29');
 box(c,x-13,y-25,26,23,'#a95c3c',P.ink);
 px(c,x-9,y-25,18,10,'#f5e1c3');px(c,x-5,y-21,10,4,'#d69456');
 px(c,x-3,y-15,6,13,'#d9b48f');
 const g=Math.sin(t*3.2)>0?1:0;
 px(c,x-16,y-21-g,4,13,'#edc3a0');px(c,x+12,y-21+g,4,13,'#edc3a0');
 px(c,x-10,y-2,20,6,'#654534');
}

// 1. MOSCOW STREET (Day golden-hour & Night twilight)
function city(c,w,h,cover=false,night=false,t=0){
 px(c,0,0,w,h,night?'#231a24':'#fde6c4');
 ditherBand(c,0,0,w,56,night?'#1b1520':'#fff4df',night?'#261d29':'#fde6c4',4);
 ditherBand(c,0,56,w,42,night?'#261d29':'#fde6c4',night?'#38282b':'#f8cfa0',4);
 if(night){
  // Pixel crescent moon & twinkling stars
  box(c,636,18,18,18,'#ffe6a3');px(c,643,18,12,14,'#1b1520');
  for(const [sx,sy,sp] of [[54,20,0],[138,34,1],[236,16,2],[338,28,0],[452,18,1],[548,32,2],[684,26,0]]){
   const br=((t*2+sp)|0)%3===0?4:2;
   px(c,sx,sy,br,br,'#ffe8ad');
  }
 }else{
  // Distant Moscow silhouette (Stalinist high-rise & towers on horizon)
  c.fillStyle='#e8be92';
  c.fillRect(240,46,56,48);c.fillRect(254,30,28,18);c.fillRect(264,16,8,15);c.fillRect(267,8,2,9);
  c.fillRect(496,52,44,42);c.fillRect(508,38,20,16);
 }
 const shops=[
  {label:'КОФЕ 24',bg:'#8f3f14'},
  null,
  {label:'ПРОДУКТЫ',bg:'#557049'},
  null,
  {label:'АПТЕКА +',bg:'#4c6d73'},
  {label:'МЕТРО [М]',bg:'#a83c1e'},
  null
 ];
 for(let i=0;i<7;i++){
  const x=i*106-8,bh=138-(i%3)*12,by=74+(i%3)*12;
  const dayCols=['#d8ab82','#e2bc95','#cfa07a'],nightCols=['#5b4234','#4f392d','#674a39'];
  building(c,x,by,84,bh,night?nightCols[i%3]:dayCols[i%3],night,shops[i],t);
 }
 // Upper sidewalk, asphalt road, foreground tiled Moscow promenade
 px(c,0,212,w,52,night?'#4e3c31':'#cfa882');px(c,0,262,w,4,P.ink);
 px(c,0,266,w,74,night?'#322b2b':'#9c8576');
 // Crosswalk & lane dashes
 for(let x=18;x<w;x+=68)px(c,x,301,36,4,night?'#c8b082':'#fff2cf');
 for(let y=272;y<336;y+=12)px(c,322,y,38,6,night?'#b8a178':'#f5e4c3');
 // Foreground paved sidewalk with pixel curb & tile grid
 box(c,0,340,w,8,night?'#634d3e':'#bfa082',P.ink);
 px(c,0,348,w,h-348,night?'#574335':'#ead1b2');
 for(let y=360;y<h;y+=18){
  px(c,0,y,w,2,night?'#47362a':'#d6b692');
  for(let x=((y%36)?22:0);x<w;x+=44)px(c,x,y-16,2,16,night?'#4a392d':'#dcc09e');
 }
 for(let x=42;x<w;x+=166)tree(c,x,230,night);
 for(let x=104;x<w;x+=182)streetLamp(c,x,262,night);
 if(cover){
  // Orange Moscow tram/bus on cover
  box(c,358,236,132,48,'#d6782e',P.ink);px(c,362,240,124,10,'#fff3dc');
  for(let wx=368;wx<468;wx+=34)windowPane(c,wx,252,28,19);
  box(c,376,280,16,12,P.ink);box(c,462,280,16,12,P.ink);
  ppanel(c,18,16,152,32,'#fff7e8','#ffffff','#d9b894');
  text(c,'МОСКВА · 2026',30,37,P.ink,14);
 }
}

function movingCity(c,t,night=false){
 if(!night){
  for(let j=0;j<4;j++){
   const x=(((j*196+t*11)%800)-70)|0,y=18+(j%2)*14;
   px(c,x,y+4,58,5,'#fff7e6');px(c,x+12,y,34,5,'#fff7e6');
  }
 }
 for(let i=0;i<3;i++){
  const dir=i===1?-1:1;
  const raw=((t*(34+i*11)+i*260)%840);
  const x=(dir>0?raw-60:780-raw)|0,y=273+i*22;
  px(c,x+3,y+17,52,4,P.shadow);
  box(c,x,y,56,18,['#c46f33','#dfd0b4','#698582'][i],P.ink);
  box(c,x+11,y-9,33,11,night?'#4f5e69':'#b9CECF',P.ink);
  box(c,x+7,y+14,12,7,P.ink);box(c,x+38,y+14,12,7,P.ink);
  if(night){
   const hx=dir>0?x+55:x-22;
   px(c,hx,y+4,22,7,'rgba(255,230,152,0.42)');
   px(c,dir>0?x-3:x+55,y+5,3,5,'#e0482d');
  }
 }
 const count=night?2:5;
 for(let i=0;i<count;i++){
  const x=(((t*(13+i*3)+i*197)%790)-35)|0;
  npc(c,x,372+(i%2)*22,['#84688e','#c4884d','#637c6e','#b86e58','#8a8760'][i],['#523928','#946b43','#3f2f24'][i%3],t+i,i===0?'#8c4a27':null);
 }
}

// 2. LENINGRADSKY RAILWAY STATION
function station(c,w,h,t){
 px(c,0,0,w,92,'#fbe1ba');
 ditherBand(c,0,0,w,44,'#fff2da','#fbe1ba',4);
 // Historic Leningradsky station arches & clock tower in background
 box(c,0,58,w,186,'#e8b482',P.ink);
 for(let ax=28;ax<w;ax+=96){
  box(c,ax,98,64,96,'#c98f5d',P.ink);
  windowPane(c,ax+10,110,44,72);
 }
 // Canopy roof & riveted steel pillars
 box(c,0,66,w,18,'#7c4327',P.ink);
 for(let i=0;i<8;i++){
  const x=i*102+10;
  box(c,x,68,12,188,'#5f3b2b',P.ink);
  for(let ry=84;ry<245;ry+=24)px(c,x+4,ry,4,4,'#9e7356');
 }
 // Overhead catenary wires & rail bed
 px(c,0,104,w,2,'#5e4637');
 px(c,0,244,w,18,'#8c5e3f');
 px(c,0,262,w,52,'#5e493d');
 for(let i=4;i<w;i+=20)px(c,i,264,8,48,'#8c7360');
 px(c,0,274,w,4,'#d9c5ab');px(c,0,298,w,4,'#d9c5ab');

 // Arriving Tver -> Moscow commuter train (ЭП2Д warm livery)
 const offset=Math.min(-24,(-560+t*260)|0);
 for(let car=0;car<4;car++){
  const x=offset+car*216;
  px(c,x+6,246,204,8,P.shadow);
  box(c,x,122,208,126,'#ebe0d1',P.ink);
  px(c,x+3,125,202,16,'#8f4929');
  px(c,x+3,198,202,24,'#c96024');
  px(c,x+3,222,202,8,'#6c3920');
  for(let j=0;j<3;j++)windowPane(c,x+16+j*46,146,36,38);
  // Sliding train doors
  box(c,x+156,144,36,84,'#d5bea5',P.ink);px(c,x+173,146,2,80,P.ink);
  windowPane(c,x+160,152,12,30);windowPane(c,x+176,152,12,30);
  if(offset>=-28)px(c,x+170,138,8,4,'#7ad46c');
  box(c,x+24,242,28,12,P.ink);box(c,x+154,242,28,12,P.ink);
 }
 // Platform pavement + yellow safety strip
 box(c,0,314,w,h-314,'#e4bc92',P.ink);
 ditherBand(c,0,316,w,8,'#ffe48f','#f2be5c',4);
 for(let y=346;y<h;y+=24){
  px(c,0,y,w,2,'#cca074');
  for(let x=(y%48)?26:0;x<w;x+=52)px(c,x,y-22,2,22,'#d4a97e');
 }
 // Electronic arrival board & station clock
 ppanel(c,184,16,352,50,'#3b2317','#784b33','#24140c');
 text(c,'МОСКВА · ЛЕНИНГРАДСКИЙ ВОКЗАЛ',202,36,'#fff4dc',13);
 const colon=((t*2)|0)%2?':':' ';
 text(c,'08'+colon+'14  ТВЕРЬ – МОСКВА · 1 ПУТЬ · ПРИБЫЛ',206,55,'#ffb861',10);
 ppanel(c,128,20,42,42,'#fff7e8','#ffffff','#cfb08c');
 px(c,148,28,2,14,P.ink);px(c,148,40,11,2,'#c2611e');
 // Bench, luggage, passengers & Metro sign
 furniture(c,536,314,126,24,'#8c5938','#633d26');
 ppanel(c,556,84,138,32,'#8f381c','#c95e38','#59200e');
 text(c,'[М] КОМСОМОЛЬСКАЯ',566,104,'#fff7e8',11);
 const px1=(146+Math.sin(t*.5)*20)|0;
 npc(c,px1,360,'#6e7d68','#4a3525',t,'#a34e24');
 npc(c,442,354,'#8a6d5b','#5c3e2c',0,'#6b5344');
}

// 3. MOSCOW METRO CAR
function metroCar(c,w,h,t){
 const sway=Math.round(Math.sin(t*5.5));
 px(c,0,0,w,h,'#1e1614');
 // Tunnel cables & rushing amber/station lights outside
 px(c,0,104,w,3,'#3c2e29');px(c,0,132,w,4,'#3c2e29');
 for(let i=0;i<6;i++){
  const lx=(760-((t*310+i*145)%880))|0;
  px(c,lx,82,62,14,'#f5be73');px(c,lx+10,100,40,6,'#c97632');
  pixelGlow(c,lx+30,90,26,'rgba(255,204,122,0.16)');
 }
 // Carriage body
 ppanel(c,14,18+sway,692,394,'#f2dec2','#fff4e2','#c9a47b');
 box(c,22,26+sway,676,36,'#d8b38a',P.ink);
 // Illuminated Moscow Metro route strip above windows
 box(c,66,34+sway,588,20,'#fffaf0',P.ink);
 px(c,88,43+sway,544,4,'#c2611e');
 for(let s=0;s<10;s++){
  const blink=s===4&&(((t*4)|0)%2===0);
  box(c,92+s*58,39+sway,11,11,s<4?'#c2611e':blink?'#ff9d3b':'#fffaf0',P.ink);
 }
 // Windows + Central double sliding doors
 for(const wx of [52,188,438,574]){
  box(c,wx,70+sway,94,102,'#2d221e',P.ink);
  px(c,wx+5,75+sway,84,92,'#362d30');
  const streak=wx+8+((720-((t*240)|0))%66);
  px(c,streak,92+sway,18,7,'#ffd796');
  px(c,wx+8,118+sway,78,2,'#6b5a50');
 }
 box(c,308,64+sway,104,184,'#d5ae84',P.ink);
 px(c,359,66+sway,2,180,P.ink);
 windowPane(c,318,78+sway,32,78,true);windowPane(c,370,78+sway,32,78,true);
 text(c,'НЕ ПРИСЛОНЯТЬСЯ',318,176+sway,'#633d24',9);
 // Ribbed metro floor
 box(c,22,246+sway,676,158,'#caa178',P.ink);
 for(let y=254+sway;y<400+sway;y+=14)px(c,26,y,668,2,'#b08860');
 // Metro bench seats
 sofa(c,42,204+sway,246,'#b35c22');
 sofa(c,432,204+sway,246,'#b35c22');
 // Overhead handrail + swaying grab straps + vertical poles
 px(c,40,64+sway,640,4,'#c7beb5');
 for(let sx=76;sx<650;sx+=56){
  if(sx>295&&sx<425)continue;
  const tilt=((Math.sin(t*5.5+sx)*.8)|0);
  px(c,sx+tilt,68+sway,2,14,'#7a563c');box(c,sx-3+tilt,81+sway,8,9,'#d8cfc4',P.ink);
 }
 for(const hx of [164,292,428,556]){
  px(c,hx,64+sway,5,196,'#cfc6bc');px(c,hx+1,64+sway,2,196,'#fff8ee');
 }
 npc(c,108,248+sway,'#6b7e63','#4a3425',0);
 npc(c,218,248+sway,'#9e6e4e','#63432d',0);
 px(c,212,232+sway,10,8,'#fff4d8'); // reading book
 npc(c,502,248+sway,'#7b6b84','#3d2d25',0);
 npc(c,604,334+sway,'#a6784b','#573a27',t*.25);
}

// 4. COZY MOSCOW CAFE BY METRO
function cafe(c,t){
 px(c,0,0,720,432,'#4a2f20');
 box(c,18,16,684,400,'#e8c79b',P.ink);
 // Exposed warm pixel brick upper wall
 ditherBand(c,24,22,672,106,'#c98759','#be7b4e',6);
 for(let by=28;by<124;by+=12)for(let bx=28+((by%24)?12:0);bx<688;bx+=26)px(c,bx,by,22,9,'#d69668');
 box(c,24,122,672,8,'#7d4e2f',P.ink);
 // Checkered warm cafe tile floor
 floorZone(c,24,130,672,280,true);
 // Street windows + glowing КОФЕ sign
 for(const wx of [236,396,556]){
  windowPane(c,wx,34,96,76,false,'#8f4a28');
  sunbeam(c,wx+8,130,80,44);
 }
 box(c,246,44,44,16,'#3d2418');text(c,'КОФЕ',253,56,'#ffb963',10);
 // Chalkboard menu & barista counter
 ppanel(c,36,34,174,76,'#34261f','#6e4d38','#221712');
 text(c,'КОФЕ · ЧАЙ · ВЫПЕЧКА',48,53,'#ffe7bf',11);
 text(c,'КАПУЧИНО ...... 280 ₽',48,72,'#e7c29f',10);
 text(c,'РАФ ЦИТРУС .... 320 ₽',48,87,'#e7c29f',10);
 text(c,'КРУАССАН ...... 190 ₽',48,101,'#f2b272',10);
 npc(c,116,144,'#556b52','#5c3c2b',0);
 furniture(c,34,138,198,74,'#c98e58','#875230');
 // Chrome espresso machine + glass pastry display
 box(c,166,114,48,34,'#7a726c',P.ink);px(c,172,120,16,10,'#d97a32');steam(c,196,114,t);
 box(c,46,120,76,28,'#d6e6e5',P.ink);
 for(let k=0;k<3;k++){box(c,54+k*22,132,14,10,'#d98a3c',P.ink);px(c,56+k*22,134,10,3,'#ffe7bf')}
 // Hanging copper pendant lamps
 for(const lx of [300,455,610]){
  px(c,lx-1,22,2,22,'#4a2f20');
  box(c,lx-13,42,26,11,'#c25f1d',P.ink);
  pixelGlow(c,lx,60,30,'rgba(255,222,152,0.22)');
 }
 // Cafe tables with steaming mugs
 for(const [x,y] of [[292,206],[442,246],[602,314]]){
  furniture(c,x-46,y-12,92,40,'#be8250','#82502e');
  box(c,x-28,y-2,14,12,'#fff5dc',P.ink);steam(c,x-22,y-2,t);
  box(c,x+12,y-2,14,12,'#ffebd0',P.ink);steam(c,x+18,y-2,t+1.1);
  furniture(c,x-20,y+42,40,26,'#9c643b','#6e4427');
 }
 if(scene==='cafe'||scene==='meeting')actor(c,'anya',442,236,t,0.98,true);
 else npc(c,442,232,'#b87c5e','#613e2a',0);
 npc(c,290,188,'#7c875e','#704a32',0);
 npc(c,602,300,'#8a736a','#3d2f28',0);
 plant(c,664,158,true);plant(c,48,354,true);
}

function rentSearch(c,t){
 cafe(c,t);
 // Foreground table with glowing phone listings, notebook & coffee
 furniture(c,266,274,188,58,'#c9935f','#875436');
 box(c,278,281,36,24,'#f5ebd2',P.ink);px(c,283,286,26,2,'#b39472');px(c,283,291,20,2,'#b39472');
 box(c,412,282,18,14,'#fff4dc',P.ink);steam(c,419,281,t);
 const step=((t*2)|0)%4;
 box(c,334,277,36,48,'#3a2521',P.ink);
 px(c,338,281,28,36,'#fff1d8');
 px(c,341,285,22,8,'#c96a2b');
 px(c,341,296,20,3,'#7d8c6e');
 px(c,341,303,14+step*2,3,'#bd8254');
}

// 5. MOSKVA RIVER EMBANKMENT PARK
function park(c,t){
 px(c,0,0,720,188,'#fbd39e');
 ditherBand(c,0,0,720,54,'#ffecd0','#fbd39e',4);
 ditherBand(c,0,132,720,56,'#fbd39e','#f2b679',4);
 // Distant Moscow skyline & stone bridge arches
 for(let i=0;i<7;i++)building(c,i*108-10,66+(i%3)*12,82,118,['#d4a176','#dfb489','#c7966f'][i%3]);
 box(c,468,158,252,32,'#8d6951',P.ink);
 for(let bx=492;bx<700;bx+=58)box(c,bx,170,38,22,'#7c9898',P.ink);
 // Animated shimmering Moskva river
 px(c,0,188,720,86,'#6e8f94');
 ditherBand(c,0,188,720,20,'#82a3a6','#6e8f94',4);
 for(let y=198;y<270;y+=14){
  for(let i=0;i<9;i++){
   const wx=((i*86+t*(10+(y%3)*3))%740)-20;
   px(c,wx,y,26,3,y%28===2?'#ffe2a8':'#b8d0c8');
  }
 }
 // Granite embankment parapet & wrought-iron railing
 box(c,0,272,720,14,'#8f7866',P.ink);
 px(c,0,261,720,4,'#3f2b20');
 for(let rx=10;rx<720;rx+=22){px(c,rx,264,3,9,'#3f2b20');if(rx%66===10)box(c,rx-3,259,9,15,'#755f4f',P.ink)}
 // Paved embankment walk, linden alley, lamps & benches
 floorZone(c,0,286,720,146,true);
 for(let i=24;i<720;i+=96)tree(c,i,302);
 for(let x=116;x<700;x+=216)streetLamp(c,x,336,true);
 for(let x=52;x<700;x+=168){
  px(c,x+2,364,60,4,P.shadow);
  box(c,x,342,62,11,'#966038',P.ink);box(c,x,351,62,6,'#784a2a',P.ink);
  px(c,x+5,357,5,10,P.ink);px(c,x+52,357,5,10,P.ink);
 }
 actor(c,'anya',460+Math.round(Math.sin(t*.65)*8),362,t,0.98,true);
 for(let i=0;i<3;i++)npc(c,(((t*(15+i*4)+i*241)%790)-35)|0,396,['#6e8c69','#c78c4e','#94767d'][i],'#6e4b31',t+i);
}

// 6. MOSCOW OFFICE
function officeRoom(c,w,h,t){
 roomShell(c,'#ecD2ae','#e2c49c',true);
 // Panoramic windows showing Moscow towers & crane
 for(const wx of [54,204]){
  windowPane(c,wx,36,132,74);
  for(let b=0;b<4;b++)px(c,wx+10+b*30,62+(b%2)*9,22,40,'#b3977d');
  sunbeam(c,wx+8,128,110,42);
 }
 // Analytics whiteboard with pixel bar chart & sticky notes
 ppanel(c,366,36,174,74,'#fffdf8','#ffffff','#d9cbb8');
 px(c,380,92,144,2,'#85644d');
 for(let b=0;b<6;b++)box(c,386+b*21,92-(b+1)*8,14,(b+1)*8,b>=4?'#c2611e':'#dfa36a',P.ink);
 box(c,514,44,15,15,'#ffd685','#a87542');box(c,514,63,15,15,'#f0a875','#a87542');
 // Office plaque, bookshelves & bubbling water cooler
 ppanel(c,562,40,110,42,'#7c4b2b','#a86c44','#52301b');
 text(c,'ОФИС · ОТДЕЛ',574,66,'#fff6e5',12);
 box(c,56,142,30,56,'#efe6da',P.ink);box(c,60,118,22,26,'#9ec8cf',P.ink);
 if(((t*3)|0)%3===0)px(c,69,126,4,4,'#e8fafa');
 // Three workstations
 for(let j=0;j<3;j++){
  const x=114+j*186;
  if(j===0)actor(c,'misha',x+68,146,t,1.02,true);
  else littlePerson(c,x+68,143,j===1?'#bd7238':'#6d855b',j===1?'#593c28':'#3b2d26',true,t+j);
  furniture(c,x,144,140,54,'#c98e56','#8a5733');
  laptop(c,x+48,147,t+j);
  box(c,x+14,154,14,12,'#fff5dc',P.ink);steam(c,x+19,153,t+j);
  box(c,x+110,150,18,16,'#f5e8d0','#8c6543');
  furniture(c,x+48,208,44,26,'#9e6a3e','#70482b');
 }
 // Meeting table with reports
 furniture(c,84,288,162,64,'#cf9f6b','#8f5e39');
 box(c,106,298,104,32,'#fff7e6','#b5906b');
 for(let i=0;i<4;i++)px(c,114,305+i*6,84,2,'#b5906b');
 plant(c,54,342,true);plant(c,654,340,true);
}

// 7. BANK MORTGAGE CENTER
function bankRoom(c,w,h,t){
 roomShell(c,'#f2e3CA','#e6d4b5',true);
 // Digital LED Key Rate & Queue display
 ppanel(c,48,36,252,74,'#2d1c13','#5c3b28','#1a0f0a');
 text(c,'ИПОТЕЧНЫЙ ЦЕНТР · МОСКВА',62,56,'#ffd89c',12);
 text(c,'КЛЮЧЕВАЯ СТАВКА ЦБ: 14,0%',62,76,'#fff7e8',12);
 const blink=((t*2.2)|0)%2===0;
 text(c,'ТАЛОН А-024  ->  ОКНО № 2',62,96,blink?'#ffad57':'#d98236',11);
 windowPane(c,326,38,156,70);
 ppanel(c,508,40,164,48,'#9e4816','#cf6a2d','#692d0b');
 text(c,'БАНК · ИПОТЕКА',528,69,'#fff7e8',14);
 // Three glass teller windows
 for(let j=0;j<3;j++){
  const x=104+j*188;
  littlePerson(c,x+72,142,'#f5ead8','#543928',true,t*.5+j);
  furniture(c,x,144,144,56,'#c4874e','#85522d');
  box(c,x+8,116,128,32,'rgba(192,218,220,0.48)',P.ink);
  px(c,x+14,120,24,22,'rgba(255,255,255,0.35)');
  box(c,x+54,138,36,10,'#f2e3ca',P.ink);
  laptop(c,x+16,148,t+j);
  ppanel(c,x+54,99,36,17,'#4a2c1b','#7a4b30','#2b180e');
  text(c,'№'+(j+1),x+63,112,j===1?'#ffb861':'#ffe3b8',10);
  furniture(c,x+50,212,44,26,'#b37846','#7a4d2c');
 }
 // Ticket kiosk, waiting sofa & tariff rack
 ppanel(c,626,204,42,72,'#d9cbb8','#fff6e8','#998673');
 box(c,633,214,28,22,'#35474d',P.ink);px(c,637,220,20,4,'#ffad57');
 sofa(c,80,302,172,'#b5642b');
 ppanel(c,542,288,82,60,'#d9af82','#f5d7b3','#966942');
 text(c,'ТАРИФЫ',556,307,'#59341d',10);
 box(c,554,314,26,24,'#fff7e8','#9c724b');box(c,584,314,26,24,'#fff7e8','#9c724b');
 npc(c,138,342,'#78876e','#4f3828',0);
 plant(c,52,342,true);plant(c,654,342,true);
}

// 8. GRANDMA'S SOVIET MOSCOW APARTMENT
function grandmaRoom(c,w,h,t){
 roomShell(c,'#edd09d','#dfc08a',false);
 // Iconic patterned Soviet wall carpet (ковёр на стене!)
 box(c,54,36,162,78,'#7d2916',P.ink);
 box(c,60,42,150,66,'#b34822','#54190c');
 box(c,70,50,130,50,'#df9953','#7d2916');
 for(let cx=82;cx<188;cx+=26){
  box(c,cx,58,16,34,'#8c3019',P.ink);
  px(c,cx+6,54,4,42,'#fff0cf');px(c,cx+2,73,12,4,'#fff0cf');
 }
 // Lace-curtained window with blooming red geraniums
 windowPane(c,254,38,158,72,false,'#fff8ec');
 sunbeam(c,266,128,130,52);
 for(const gx of [296,352]){
  box(c,gx,94,18,14,'#b55a32',P.ink);
  box(c,gx+2,84,14,11,'#5b7d4e',P.ink);
  px(c,gx+4,80,5,5,'#d9462f');px(c,gx+11,82,4,4,'#e8644a');
 }
 // Pendulum wall clock
 ppanel(c,424,42,26,38,'#784828','#a86b43','#4d2c17');
 box(c,429,47,16,16,'#fff7e6',P.ink);px(c,436,51,2,6,P.ink);
 px(c,435+(((t*2)|0)%2*2-1),66,3,10,'#e6b86a');
 // Wooden sideboard (сервант) with porcelain tea service & classic books
 furniture(c,462,36,192,84,'#9c6236','#734423');
 box(c,472,44,84,36,'#d6e3e0',P.ink);
 for(let d=0;d<4;d++){box(c,479+d*19,56,13,19,'#fff8eb','#ad8560');px(c,483+d*19,61,5,5,'#c95f24')}
 for(let b=0;b<8;b++)box(c,564+b*10,48,9,32,['#9e4224','#c2934c','#5e7860','#7d5260'][b%4],P.ink);
 // Warm fringed floor lamp (торшер)
 pixelGlow(c,652,152,38,'rgba(255,214,132,0.25)');
 px(c,650,152,5,68,'#5e3b22');px(c,642,218,20,5,P.ink);
 box(c,636,132,32,22,'#e8943c',P.ink);
 for(let fx=638;fx<666;fx+=4)px(c,fx,154,2,4,'#ffdca1');
 // Cozy sofa & patterned floor rug
 sofa(c,56,156,168,'#9c6543');
 rug(c,242,212,238,128,'#8c3d22','#c9783e','#efd9a8');
 // Tea table with white lace tablecloth, steaming teapot, cups & jam bowl
 grandmaSprite(c,362,182,t);
 furniture(c,268,182,188,64,'#b57d4a','#80502b');
 box(c,274,184,176,40,'#fff9ee','#d6bc9c');
 for(let lx=278;lx<446;lx+=8)px(c,lx,224,4,3,'#fff9ee');
 box(c,350,187,24,19,'#c95820',P.ink);px(c,358,183,8,4,'#fff4dc');steam(c,361,182,t);
 box(c,306,194,14,11,'#fff2d6',P.ink);steam(c,312,193,t+.7);
 box(c,404,194,14,11,'#fff2d6',P.ink);steam(c,410,193,t+1.4);
 box(c,330,204,22,10,'#9e3428',P.ink); // berry jam bowl
 plant(c,60,342,true);
 furniture(c,584,340,86,56,'#9c6740','#6b452a');
}

// 9. SOLO / SHARED / OWNED APARTMENT VARIANTS
function apt(c,kind,t){
 const two=kind==='roommate',shared=kind==='roomshare',ownedNew=kind==='owned_new'||kind==='owned_single',ownedSettled=kind==='owned_settled';
 const isOwned=ownedNew||ownedSettled;
 roomShell(c,isOwned?'#f7e4c8':shared?'#e2c29f':'#ecd0ab',isOwned?'#ecd4b0':'#dfb992',false,isOwned);
 windowPane(c,58,44,92,62,false,isOwned?'#c97842':shared?'#8f7b6a':'#a86e52');
 windowPane(c,562,44,94,62,false,isOwned?'#6d8764':'#748063');
 sunbeam(c,68,128,84,48);sunbeam(c,572,128,84,48);
 wallLamp(c,220,64,true);wallLamp(c,502,64,true);
 box(c,348,50,24,24,'#fff8eb',P.ink);px(c,359,56,2,8,P.ink);px(c,359,62,6,2,'#c2611e');

 if(two){
  // 2-room apartment with Misha: Zhenya's room (left), tiled shared kitchen (center), Misha's room (right)
  box(c,282,28,14,214,'#6b4631',P.ink);px(c,287,30,3,210,'#c79972');
  box(c,426,28,14,214,'#6b4631',P.ink);px(c,431,30,3,210,'#c79972');
  floorZone(c,296,128,130,114,true);
  furniture(c,308,136,106,46,'#e3c6a3','#9c765a');
  box(c,316,142,30,20,'#5b696e',P.ink);px(c,321,146,20,10,'#9eb0a9');
  box(c,386,140,16,15,'#c95e25',P.ink);steam(c,393,139,t);
  furniture(c,318,206,86,18,'#9c6c46','#6e4a2f');
  // Zhenya's room (left): bed, desk + laptop, backpack, rug
  bed(c,56,144,86,['#b07650','#8f5b3c','#d4a47a']);
  box(c,148,208,18,22,'#6e7d5c',P.ink); // Zhenya's backpack
  furniture(c,166,136,96,48,'#c79668','#875937');laptop(c,192,135,t);
  rug(c,68,280,192,78,'#a35f43','#c78866','#edd2ae');
  // Misha's room (right): bed, bookshelf, guitar, sofa, Misha
  bed(c,572,144,86,['#6d8772','#4f6654','#99ab90']);
  furniture(c,462,136,84,48,'#ab7752','#784e32');
  for(let b=0;b<5;b++)box(c,470+b*13,140,10,18,['#b5542b','#d49b4b','#5f7a61'][b%3],P.ink);
  // Acoustic guitar leaning by Misha's desk
  box(c,552,158,14,22,'#c77d3b',P.ink);px(c,557,140,4,20,'#5c3a24');
  rug(c,466,280,194,78,'#657d6e','#8ca191','#dce3d5');
  sofa(c,468,290,130,'#748c79');
  plant(c,58,266);plant(c,648,252);
  actor(c,'misha',520+Math.round(Math.sin(t*.7)*11),284,t,1.03,true);
 }else{
  // Shared room / Solo 1-room / Newly bought flat / Settled owned flat
  box(c,272,28,12,114,'#6e4b36',P.ink);px(c,276,30,3,110,'#b58b68');
  // Kitchenette in center-top
  floorZone(c,286,128,186,104,true);
  furniture(c,296,136,124,52,'#e3c4a0','#967156');
  box(c,308,145,42,18,'#56666c',P.ink);px(c,314,149,28,9,'#9ab0a8');
  for(let i=0;i<4;i++)px(c,374+(i%2)*14,145+((i/2)|0)*10,10,7,'#473f3a');
  box(c,426,126,38,64,'#efe7dc',P.ink);px(c,429,156,32,2,'#b8ada0'); // Fridge

  if(shared){
   // Cramped shared room: two beds, curtain divider, drying rack, roommate
   bed(c,54,146,88,['#a3725e','#805647','#c99b80']);
   box(c,152,136,4,132,'#8c6649');box(c,150,140,10,84,'#d9bfa3',P.ink); // divider curtain
   bed(c,170,146,82,['#7b8570','#5e6854','#a3ad92']);
   // Folding laundry drying rack
   box(c,74,278,56,34,'#c7beb5',P.ink);
   px(c,82,282,14,18,'#d97e4a');px(c,102,282,16,20,'#7b969c');
   npc(c,210+Math.round(Math.sin(t*.5)*5),296,'#79856d','#4f3828',0);
  }else{
   // Spacious solo bed + wardrobe/bookcase + rug
   bed(c,62,144,114,isOwned?['#b86735','#8f4b22','#e09a63']:['#9e7356','#7d563d','#c79e7e'],true);
   if(ownedSettled){
    // Tall filled bookcase & framed Moscow map in settled owned home!
    furniture(c,192,132,68,76,'#9e653b','#6e4325');
    for(let row=0;row<2;row++)for(let b=0;b<5;b++)box(c,198+b*11,140+row*26,9,20,['#c25927','#d99b43','#5f7d5c','#7a5b6e'][((row+b)%4)],P.ink);
    ppanel(c,194,44,58,42,'#fff7e6','#ffffff','#c9aa84');
    px(c,204,52,38,26,'#dfbe95');px(c,218,60,10,10,'#c2611e');
   }else{
    furniture(c,194,136,64,72,'#b07d54','#7c5233');
    px(c,225,140,2,64,P.ink);
   }
   rug(c,66,274,196,86,isOwned?'#a84b24':'#8f6548',isOwned?'#d98648':'#b88c6b','#f2dfc0');
   plant(c,232,240,isOwned);
  }

  // Work desk at right (aligns with Zhenya's laptop target x=551, y=225)
  furniture(c,490,138,158,54,'#c79564','#875835');
  laptop(c,528,142,t);
  box(c,604,147,16,13,'#fff4dc',P.ink);steam(c,611,146,t);
  sofa(c,496,284,156,shared?'#876e66':isOwned?'#a85d2e':'#708a75');

  if(ownedNew){
   // Moving-day cardboard boxes, packing tape & keys!
   box(c,296,286,46,38,'#d49757',P.ink);px(c,298,300,42,4,'#f5e0b8');
   box(c,348,296,38,30,'#c48849',P.ink);px(c,350,307,34,4,'#f5e0b8');
   box(c,318,260,34,28,'#dea364',P.ink);plant(c,335,236);
  }else{
   furniture(c,322,294,116,42,'#bd8c61','#855a38');
   box(c,352,298,36,18,'#fff4dc','#a38262');
   if(ownedSettled){
    pixelGlow(c,662,252,30,'rgba(255,216,136,0.24)');
    px(c,660,256,4,52,'#5e3b22');box(c,648,238,28,18,'#e8943c',P.ink);
   }
  }
  plant(c,662,336,true);
 }
}

function cot(c,x,y,w=92){
 x|=0;y|=0;w|=0;
 furniture(c,x,y,w,54,'#c49468','#9c6e49');
 box(c,x+4,y+4,w-8,30,'#f5e8c8',P.ink);
 px(c,x+8,y+8,26,22,'#fff8eb');
 px(c,x+36,y+8,w-44,22,'#a8bfa2');
 for(let dx=8;dx<w-6;dx+=10)px(c,x+dx,y+18,3,24,'#7d5335');
 box(c,x,y+16,w,4,'#7d5335',P.ink);
}

// 10. COUPLE & FAMILY APARTMENTS (with Anya, Masha, baby Petya)
function familyApt(c,kind,t){
 const one=kind==='familyone'||kind==='familytwo',two=kind==='familytwo';
 roomShell(c,'#f2d6b3','#e5c49c',false,true);
 // Warm string of pixel fairy lights along upper wall!
 px(c,46,36,628,2,'#7d553a');
 for(let lx=58;lx<668;lx+=34){
  const glowOn=((lx+((t*3)|0))%2)===0;
  px(c,lx,38,5,5,glowOn?'#ffe699':'#f0b865');
 }
 windowPane(c,68,46,108,64,false,'#7c9173');
 windowPane(c,522,46,128,64,false,'#bf7962');
 sunbeam(c,76,128,96,46);sunbeam(c,532,128,110,46);
 // Framed family photo on wall
 ppanel(c,206,52,44,36,'#fff7e8','#ffffff','#bd9a74');
 px(c,214,60,12,18,'#c2672e');px(c,228,62,12,16,'#768c70');
 wallLamp(c,492,64,true);

 // Double bed with two pillows
 bed(c,56,142,160,['#88997e','#6b7d63','#aebaa0'],true);
 furniture(c,230,154,52,42,'#bf956a','#855c3b');laptop(c,234,196,t);
 box(c,284,28,12,124,'#6e4a35',P.ink);px(c,288,30,3,120,'#c79a74');

 // Family kitchen
 floorZone(c,462,128,226,112,true);
 furniture(c,470,136,192,58,'#e3c4a0','#967156');
 box(c,484,145,48,20,'#56666c',P.ink);px(c,492,149,30,10,'#9ab0a8');
 for(let i=0;i<4;i++)px(c,582+(i%2)*14,145+((i/2)|0)*10,10,7,'#473f3a');
 box(c,628,138,18,16,'#c95e25',P.ink);steam(c,636,137,t);

 sofa(c,472,268,170,'#748c79');
 furniture(c,326,278,120,44,'#bd8c61','#855a38');
 box(c,348,281,14,12,'#fff4dc',P.ink);steam(c,354,280,t);
 box(c,396,281,14,12,'#ffebd0',P.ink);steam(c,402,280,t+1.2);
 plant(c,662,336,true);

 // Left rug / nursery zone
 rug(c,60,274,238,84,'#9e684e','#c79272','#f0dcc0');
 if(one){
  cot(c,70,268,100);
  // Pixel toys & ABC blocks on playmat + folded stroller
  box(c,198,292,12,12,'#d96236',P.ink);box(c,214,302,12,12,'#6c9466',P.ink);box(c,204,316,12,12,'#e3a946',P.ink);
  box(c,312,144,32,36,'#5c6e78',P.ink);box(c,314,178,10,10,P.ink);box(c,332,178,10,10,P.ink); // stroller
  actor(c,'child',626+Math.round(Math.sin(t*.8)*10),364,t,0.72,true);
 }else{
  furniture(c,104,290,112,40,'#ab7c52','#785032');
  box(c,122,294,28,16,'#fff5dc','#9c7856');
 }
 if(two){
  // Children's drawings taped to wall + second crib for baby Petya
  box(c,362,48,28,22,'#fffdf7',P.ink);px(c,368,56,16,8,'#e0703c');
  box(c,396,52,26,20,'#fffdf7',P.ink);px(c,402,58,12,10,'#6e9668');
  cot(c,554,204,108);
  actor(c,'baby',608,236,t,0.56,false);
 }
 actor(c,'anya',565+Math.round(Math.sin(t*.51)*6),342,t,0.98,!two);
}

const actorAssets={};for(const name of ['anya','misha','child','baby']){const i=new Image();i.src='assets/'+name+'.png';actorAssets[name]=i}
function actor(c,name,x,y,t,scale=1.0,gesture=false){
 const pic=actorAssets[name];if(!pic.complete||!pic.naturalWidth)return;
 const q=(t+(name==='misha'?1.8:0))%6;
 const f=gesture&&q>2.65&&q<3.42?3:q>5.02&&q<5.2?1:q>1.3&&q<2.8?2:0;
 const sway=gesture&&f===3?1:0;const xx=Math.round(x+sway),yy=Math.round(y),sizeX=Math.round(44*scale),sizeY=Math.round(58*scale);
 px(c,xx-12,yy+1,24,4,P.shadow);
 c.imageSmoothingEnabled=false;c.drawImage(pic,44*f,0,44,58,xx-Math.floor(sizeX/2),yy-Math.round(54*scale),sizeX,sizeY);
}

const sprites={};for(const d of ['down','up','left','right','run','pose','zhenya']){const i=new Image();i.src='assets/'+d+'.png';sprites[d]=i}
function sprite(c,p,frame=0,d='down',scale=1){const i=sprites[d]||sprites.down;if(i.complete&&i.naturalWidth){c.imageSmoothingEnabled=false;c.drawImage(i,44*(frame%(d==='zhenya'?1:d==='pose'?4:8)),0,44,58,Math.round(p.x-22*scale),Math.round(p.y-52*scale),Math.round(44*scale),Math.round(58*scale))}}
const world=document.getElementById('world'),c=world.getContext('2d');const cover=document.getElementById('cover'),cc=cover.getContext('2d');
const p={x:360,y:345,face:'down'};let sceneTime=0;let objects=[],scene='home',active=false,waypoints=[],pendingId=null,keys={},last=0,tick=0,callback=()=>{};
const timings={talk:1.55,run:1.3,stumble:1.45,sad:2,wave:1.4};
let action=null;
const reducedMotion=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function beginAction(kind,duration){if(!Object.hasOwn(timings,kind))return false;action={kind,age:0,duration:Math.max(.15,Math.min(5,Number(duration)||timings[kind]))};return true}

function buildPath(dest){
 const indoor=!['arrival','street','nightstreet','ending','park','relationship','metro'].includes(scene);
 const pts=[];
 if(indoor&&Math.abs(dest.x-p.x)>45&&Math.abs(dest.y-p.y)>35){
  const aisleY=358;
  if(Math.abs(p.y-aisleY)>18)pts.push({x:p.x,y:aisleY});
  pts.push({x:dest.x,y:aisleY});
 }
 pts.push({x:dest.x,y:dest.y});
 return pts;
}

function drawHero(c,dx,dy,dt){
 if(action){action.age+=dt;if(action.age>=action.duration)action=null}
 let px0=p.x,py0=p.y,d=p.face,k=dx||dy?Math.floor(tick):0,tilt=0,gesture=null;
 if(!dx&&!dy){d='down';const idle=sceneTime%9;if(!reducedMotion()){py0-=idle>1.3&&idle<2.9?1:0;if(idle>4.5&&idle<5.4){d='right';k=0}if(idle>7&&idle<7.7){d='left';k=0}}}
 if(action&&!reducedMotion()){
  const n=action.age/action.duration,a=action.kind;
  if(a==='run'){d='run';k=Math.floor(action.age*16);px0=Math.max(26,Math.min(694,p.x+(p.x>595?-1:1)*Math.sin(Math.PI*n)*46))}
  if(a==='talk'){d='pose';k=n%.35<.22?1:0;gesture='talk';py0-=Math.sin(action.age*12)>0?1:0}
  if(a==='wave'){d='down';gesture='wave'}
  if(a==='sad'){d='zhenya';tilt=-.10*Math.sin(Math.PI*n);py0+=3*Math.sin(Math.PI*n);gesture='sad'}
  if(a==='stumble'){d='zhenya';tilt=-Math.min(1.43,Math.sin(Math.PI*n)*1.6);px0-=Math.sin(Math.PI*n)*25;py0+=Math.sin(Math.PI*n)*8;gesture='stumble'}
 }
 px0=Math.round(px0);py0=Math.round(py0);
 if(!dx&&!dy&&dialogVisible()&&['couplehome','familyone','familytwo'].includes(scene)){px0=Math.max(px0,510)}
 px(c,px0-13,py0-2,26,4,'rgba(61,36,24,0.38)');
 if(tilt){c.save();c.translate(px0,py0);c.rotate(tilt);sprite(c,{x:0,y:0},k,d,1.04);c.restore()}
 else sprite(c,{x:px0,y:py0},k,d,1.04);
 if(gesture==='talk'){const by=py0-66,xx=px0+8,phase=Math.floor(action.age*7)%3;box(c,xx,by,24,12,'#fff4dc',P.ink);for(let j=0;j<=phase;j++)px(c,xx+5+j*5,by+5,2,2,P.ink);px(c,xx+3,by+11,3,3,'#fff4dc')}
 if(gesture==='wave'){const up=Math.sin(action.age*13)>0;px(c,px0+12,py0-34,6,9,'#35442d');box(c,px0+16+(up?3:0),py0-43+(up?0:4),6,9,'#708154','#3e4d35');px(c,px0+17+(up?3:0),py0-46+(up?0:4),5,5,'#ffb888')}
 if(gesture==='sad'){px(c,px0+9,py0-34,2,4,'#8eb6ce')}
}
function dialogVisible(){const el=document.getElementById('dialog');return el&&el.hidden===false}

function frame(ts){
 let dt=Math.min((ts-last)/1000||0,.05);last=ts;
 if(active){
  sceneTime+=dt;let dx=0,dy=0;
  if(waypoints.length){
   const cur=waypoints[0],vx=cur.x-p.x,vy=cur.y-p.y,dis=Math.hypot(vx,vy);
   if(dis<8){
    p.x=cur.x;p.y=cur.y;waypoints.shift();
    if(!waypoints.length&&pendingId){const id=pendingId;pendingId=null;p.face='down';callback(id)}
   }else{dx=vx/dis;dy=vy/dis}
  }
  if(dx||dy){
   p.face=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
   const len=Math.hypot(dx,dy);
   p.x=Math.max(25,Math.min(695,p.x+dx/len*168*dt));
   p.y=Math.max(85,Math.min(403,p.y+dy/len*168*dt));
   tick+=dt*12;
  }
  c.imageSmoothingEnabled=false;
  if(scene==='arrival')station(c,720,432,sceneTime);
  else if(scene==='metro')metroCar(c,720,432,sceneTime);
  else if(scene==='nightstreet'){city(c,720,432,false,true,sceneTime);movingCity(c,sceneTime,true)}
  else if(scene==='street'||scene==='ending'){city(c,720,432,false,false,sceneTime);movingCity(c,sceneTime,false)}
  else if(scene==='rentsearch')rentSearch(c,sceneTime);
  else if(scene==='cafe'||scene==='meeting')cafe(c,sceneTime);
  else if(scene==='park'||scene==='relationship')park(c,sceneTime);
  else if(['couplehome','familyone','familytwo'].includes(scene))familyApt(c,scene,sceneTime);
  else if(['roommate','roomshare','single','owned_single','owned_new','owned_settled','home'].includes(scene))apt(c,scene==='home'?'roommate':scene,sceneTime);
  else if(scene==='work')officeRoom(c,720,432,sceneTime);
  else if(scene==='bank')bankRoom(c,720,432,sceneTime);
  else if(scene==='family')grandmaRoom(c,720,432,sceneTime);
  else officeRoom(c,720,432,sceneTime);
  drawHero(c,dx,dy,dt);
 }
 requestAnimationFrame(frame);
}
function renderCover(){city(cc,600,460,true,false,0);sprite(cc,{x:220,y:426},0,'zhenya',2.45)}
sprites.zhenya.onload=renderCover;renderCover();requestAnimationFrame(frame);

window.World={
 start(s,os,cb){
  const changed=scene!==s||!active;scene=s;
  if(changed){
   action=null;sceneTime=0;
   p.x=s==='street'||s==='nightstreet'?100:s==='metro'?358:s==='rentsearch'?374:['couplehome','familyone','familytwo'].includes(s)?510:355;
   p.y=s==='metro'?328:s==='rentsearch'?362:['couplehome','familyone','familytwo'].includes(s)?344:372;
   p.face=s==='metro'?'down':'up';
  }
  objects=os;callback=id=>{if(id)cb(id)};active=true;waypoints=[];pendingId=null;keys={};
 },
 stop(){active=false;keys={};waypoints=[];pendingId=null;action=null},
 animate(kind,duration){return beginAction(kind,duration)},
 walkTo(id){
  const obj=objects.find(o=>o.id===id);
  if(!obj){waypoints=[];pendingId=null;return}
  pendingId=obj.id;waypoints=buildPath(obj);
 },
 clear(){keys={};waypoints=[];pendingId=null}
};
})();
