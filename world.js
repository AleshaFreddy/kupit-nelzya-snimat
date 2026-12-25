(function(){
const palette={ink:'#4f3327',line:'#81573a',wall:'#f7e5cd',floor:'#e7ba8a',light:'#fff8eb',orange:'#c16a25',shadow:'#a76a43',green:'#64825b',glass:'#9cb1b2',roof:'#a96334'};
const box=(c,x,y,w,h,fill,stroke)=>{c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.strokeRect(Math.round(x)+1,Math.round(y)+1,Math.round(w)-2,Math.round(h)-2)}};
function text(c,s,x,y,color='#4f3327',size=13){c.fillStyle=color;c.font='700 '+size+'px Roboto, sans-serif';c.fillText(s,Math.round(x),Math.round(y))}
function glow(c,x,y,r,color='rgba(255,232,185,0.28)'){c.save();c.fillStyle=color;c.beginPath();c.arc(Math.round(x),Math.round(y),r,0,Math.PI*2);c.fill();c.restore()}
function windowPane(c,x,y,w,h,night=false){box(c,x,y,w,h,palette.ink);box(c,x+3,y+3,w-6,h-6,night?'#4a5562':palette.glass);if(night){box(c,x+7,y+8,5,5,'#ffd88a');box(c,x+w-14,y+13,4,6,'#ffd88a')}box(c,x+w/2-1,y+3,2,h-6,palette.light);box(c,x+3,y+h/2-1,w-6,2,palette.light)}
function building(c,x,y,w,h,fill,night=false){box(c,x+6,y+7,w,h,night?'#3d291d':'#8f603c');box(c,x,y,w,h,fill,palette.ink);box(c,x-4,y-8,w+8,12,night?'#6e3e22':palette.roof,palette.ink);for(let yy=y+20;yy<y+h-22;yy+=27)for(let xx=x+12;xx<x+w-12;xx+=25){if(night){const lit=((xx+yy)%3)!==0;box(c,xx,yy,14,17,palette.ink);box(c,xx+2,yy+2,10,13,lit?'#ffcf7d':'#4d4644')}else windowPane(c,xx,yy,14,17)}box(c,x+w/2-9,y+h-22,18,22,palette.ink)}
function tree(c,x,y,night=false){box(c,x-4,y+12,8,22,palette.ink);box(c,x-18,y-5,36,22,night?'#465b42':palette.green,palette.ink);box(c,x-11,y-15,22,12,night?'#5b7050':'#8c9c6a',palette.ink);if(!night)box(c,x-9,y-4,9,7,'#b3b786')}
function streetLamp(c,x,y,on=false){box(c,x-2,y-56,4,58,'#4a3224');box(c,x-8,y-60,16,6,'#6a4630',palette.ink);box(c,x-5,y-54,10,5,on?'#ffe59e':'#e8d5b7');if(on){glow(c,x,y-46,34,'rgba(255,214,132,0.26)');glow(c,x,y-22,52,'rgba(255,196,102,0.14)')}}

function city(c,w,h,cover=false,night=false){
 box(c,0,0,w,h,night?'#3a2820':'#fcebd5');
 box(c,0,0,w,85,night?'#2c1f1a':'#fff5e5');
 if(night){for(const [sx,sy] of [[64,24],[152,38],[278,19],[412,31],[538,22],[650,40]])box(c,sx,sy,3,3,'#ffe3a8')}
 for(let i=0;i<8;i++){let x=i*108-12;building(c,x,70+(i%3)*16,78,138-(i%3)*8,night?['#6e503b','#5f4534','#785740'][i%3]:['#d7ad87','#dcba96','#e4bf96'][i%3],night)}
 box(c,0,210,w,55,night?'#5c4637':'#c7a17c');
 box(c,0,265,w,76,night?'#473b36':'#b39785');
 box(c,0,344,w,h-344,night?'#69513e':'#ead3b7');
 for(let x=14;x<w;x+=66)box(c,x,301,37,5,night?'#d9be8c':'#fff1c8');
 for(let x=0;x<w;x+=36)box(c,x,356,35,3,night?'#564030':'#d4b28d');
 for(let x=38;x<w;x+=160)tree(c,x,231,night);
 for(let x=95;x<w;x+=185)streetLamp(c,x,262,night);
 if(cover){
  box(c,363,238,122,46,'#d9823b',palette.ink);box(c,366,241,116,10,'#fff3dc');
  box(c,371,252,32,19,'#78969a',palette.ink);box(c,407,252,32,19,'#78969a',palette.ink);box(c,444,252,32,19,'#78969a',palette.ink);
  box(c,378,280,15,12,palette.ink);box(c,458,280,15,12,palette.ink);
  box(c,18,16,142,30,'#fff7e8',palette.ink);text(c,'МОСКВА · 2026',28,36,palette.ink,14);
 }
}

function station(c,w,h,t){
 box(c,0,0,w,h,'#e2af79');box(c,0,0,w,70,'#f9d1a2');box(c,0,70,w,12,'#8e4a2d');
 for(let i=0;i<8;i++){const x=i*102;box(c,x,4,10,75,'#985832');box(c,x,80,10,210,'#a9673a')}
 box(c,0,88,w,153,'#f2b77f');box(c,0,243,w,20,'#986746');box(c,0,263,w,50,'#745747');box(c,0,275,w,4,'#d7c0a5');box(c,0,299,w,4,'#d7c0a5');
 for(let i=5;i<w;i+=22)box(c,i,263,7,48,'#a48a74');
 const offset=Math.min(-30,-560+t*265);
 for(let car=0;car<4;car++){
  let x=offset+car*215;
  box(c,x,124,206,124,'#92543a',palette.ink);box(c,x+3,130,200,70,'#e8d0b8');box(c,x+3,203,200,23,'#c86428');box(c,x+12,232,180,13,'#6e594b');
  for(let j=0;j<4;j++)windowPane(c,x+16+j*44,141,34,32);
  box(c,x+160,180,30,51,'#aa785a',palette.ink);box(c,x+28,241,24,12,palette.ink);box(c,x+160,241,24,12,palette.ink);
 }
 box(c,0,314,w,h-314,'#e7bd90');box(c,0,315,w,7,'#fff2c9');for(let x=0;x<w;x+=52)box(c,x,370,50,2,'#c89465');box(c,0,416,w,16,'#a87049');
 // Station header & arrival board
 box(c,185,22,345,46,'#5c3420',palette.ink);text(c,'МОСКВА · ЛЕНИНГРАДСКИЙ ВОКЗАЛ',204,43,'#fff5df',13);text(c,'ТВЕРЬ -> МОСКВА · ПРИБЫЛ НА 1 ПУТЬ',218,59,'#f7be7c',10);
 // Station clock
 box(c,132,26,38,38,'#fff7e6',palette.ink);box(c,150,33,2,14,palette.ink);box(c,150,45,10,2,'#b8570c');
 // Passengers with luggage on platform
 npc(c,150+Math.sin(t*.5)*18,358,'#7c6a58','#4a3525',t);box(c,166+Math.sin(t*.5)*18,346,12,18,'#9c4e21',palette.ink);
 npc(c,438,352,'#849178','#5e412f',0);
 // Platform bench and EXIT/METRO direction sign
 box(c,540,313,125,22,'#774e35',palette.ink);box(c,548,335,12,17,palette.ink);box(c,645,335,12,17,palette.ink);
 box(c,558,90,132,30,'#663b25',palette.ink);text(c,'ВЫХОД · МЕТРО [М]',568,109,'#fff5e0',10);
}

function metroCar(c,w,h,t){
 const sway=Math.round(Math.sin(t*5.5));
 box(c,0,0,w,h,'#2a1e19');
 // Tunnel lights rushing outside
 for(let i=0;i<6;i++){const lx=720-((t*280+i*140)%840);box(c,lx,78,56,14,'#f3b86c');box(c,lx+8,98,34,6,'#c77735')}
 // Car interior shell
 box(c,16,22+sway,688,388,'#f3dfc3',palette.ink);
 box(c,22,28+sway,676,34,'#d9b48a');
 // Metro line diagram strip above windows
 box(c,70,37+sway,580,16,'#fffaf0',palette.ink);
 box(c,92,44+sway,536,3,'#c16a25');
 for(let s=0;s<9;s++)box(c,98+s*64,41+sway,9,9,s===3?'#c16a25':'#fffaf0',palette.ink);
 // Windows & sliding doors
 for(const wx of [58,195,435,572]){
  box(c,wx,72+sway,92,98,'#3a2c26',palette.ink);
  box(c,wx+5,77+sway,82,88,'#423738');
  const streak=wx+8+((720-Math.floor(t*220))%64);
  box(c,streak,94+sway,16,7,'#ffd596');
  box(c,wx+10,145+sway,72,3,'#8e7869');
 }
 // Double central metro doors
 box(c,312,66+sway,96,178,'#d7b089',palette.ink);
 box(c,359,68+sway,2,174,palette.ink);
 windowPane(c,322,80+sway,28,74,true);windowPane(c,370,80+sway,28,74,true);
 text(c,'НЕ ПРИСЛОНЯТЬСЯ',319,172+sway,'#6b452b',9);
 // Seats & passengers
 box(c,22,244+sway,676,160,'#d4ab82');
 for(let y=252+sway;y<402+sway;y+=18)box(c,24,y,672,2,'#c2986f');
 sofa(c,44,205+sway,242,'#b86328');sofa(c,434,205+sway,242,'#b86328');
 // Handrails
 for(const hx of [165,295,425,555]){box(c,hx,62+sway,4,195,'#b9ada1');box(c,hx-5,92+sway,14,12,'#8c6244',palette.ink)}
 npc(c,112,248+sway,'#72836b','#4d3728',0);
 npc(c,224,248+sway,'#9e7356','#694933',0);
 npc(c,505,248+sway,'#7f6e85','#3f2f27',0);
 npc(c,595,332+sway,'#a87b4f','#593c28',t*.3);
}

function plant(c,x,y){box(c,x-10,y+20,20,20,'#a8663d','#523325');box(c,x-2,y+7,4,16,'#4e6747');for(const [dx,dy] of [[-13,1],[-5,-10],[3,-5],[11,4],[-14,12]]){box(c,x+dx,y+dy,11,8,'#718656','#465d3d');box(c,x+dx+2,y+dy+1,4,2,'#9b9f61')}}
function furniture(c,x,y,w,h,top='#b87742',front='#86512c'){box(c,x+5,y+8,w,h,'#987454');box(c,x,y,w,h,front,'#634127');box(c,x+2,y+2,w-4,Math.max(4,h-16),top);if(h>18)box(c,x+2,y+h-14,w-4,2,'#dab184')}
function laptop(c,x,y){box(c,x,y,44,27,'#443e3d','#382b23');box(c,x+4,y+3,36,19,'#fff0d6');box(c,x+7,y+6,30,3,'#b97442');box(c,x+7,y+11,19,3,'#a2ad96');box(c,x+7,y+16,24,2,'#d5a77c');box(c,x-5,y+27,54,9,'#806f62','#4c352a');for(let j=0;j<6;j++)box(c,x+3+j*6,y+30,4,2,'#d6c6b6')}
function littlePerson(c,x,y,shirt,hair='#805331',tie=false){
 box(c,x-9,y-39,18,14,hair,'#513424');box(c,x-7,y-30,14,11,'#edc3a0');
 box(c,x-9,y-20,18,19,shirt,'#5b3e29');
 if(tie)box(c,x-1,y-19,3,11,'#b8570c');
 box(c,x-8,y-1,7,9,'#564334');box(c,x+1,y-1,7,9,'#564334');
 box(c,x-4,y-27,2,2,'#36291f');box(c,x+2,y-27,2,2,'#36291f');
}
function grandmaSprite(c,x,y,t){
 const nod=Math.sin(t*2.2)>0.5?1:0;
 box(c,x-13,y+2,26,4,'#9b7955');
 // Silver hair bun & head
 box(c,x-7,y-53+nod,14,7,'#d8cfc4',palette.ink);
 box(c,x-11,y-47+nod,22,15,'#cfc4b6',palette.ink);
 box(c,x-8,y-38+nod,16,13,'#f0c9a9');
 // Glasses & kind eyes
 box(c,x-6,y-34+nod,5,4,'#fff8eb','#6b4c38');box(c,x+1,y-34+nod,5,4,'#fff8eb','#6b4c38');box(c,x-1,y-33+nod,2,1,'#6b4c38');
 box(c,x-4,y-33+nod,2,2,'#352b29');box(c,x+3,y-33+nod,2,2,'#352b29');
 // Warm cardigan & shawl
 box(c,x-12,y-25,24,23,'#a96544',palette.ink);
 box(c,x-8,y-25,16,9,'#f3dfc1');
 box(c,x-3,y-16,6,14,'#d9b48f');
 // Hands (slight storytelling gesture)
 const g=Math.sin(t*3.2)>0?1:0;
 box(c,x-15,y-21-g,4,13,'#edc3a0');box(c,x+11,y-21+g,4,13,'#edc3a0');
 box(c,x-10,y-2,20,6,'#6e4d3b');
}

function npc(c,x,y,shirt,hair,t=0){const swing=t?Math.sin(t*7)>0?2:-2:0;box(c,x-10,y+6,21,3,'#9b7955');box(c,x-11,y-42,22,18,hair,palette.ink);box(c,x-8,y-33,16,13,'#edc3a0');box(c,x-5,y-29,3,3,'#352b29');box(c,x+3,y-29,3,3,'#352b29');box(c,x-10,y-21,20,20,shirt,palette.ink);box(c,x-14,y-19,4,14,'#e1ac88');box(c,x+10,y-19,4,14,'#e1ac88');box(c,x-9,y-1,8,7+swing,'#563f35');box(c,x+1,y-1,8,7-swing,'#563f35')}
function movingCity(c,t,night=false){
 if(!night){for(let j=0;j<4;j++){const x=Math.round((j*190+t*12)%790)-65;box(c,x,23+j%2*13,57,3,'#fff5df');box(c,x+12,20+j%2*13,35,3,'#fff5df')}}
 for(let i=0;i<3;i++){
  let x=((t*(30+i*12)+i*265)%820)-50,y=275+i*23;
  box(c,x,y,53,18,['#bd7740','#d3c4a4','#77908b'][i],palette.ink);box(c,x+10,y-9,31,10,'#b3c2c1',palette.ink);box(c,x+6,y+14,11,7,palette.ink);box(c,x+37,y+14,11,7,palette.ink);
  if(night)box(c,x+52,y+4,16,6,'rgba(255,230,150,0.45)');
 }
 const count=night?2:5;
 for(let i=0;i<count;i++){let x=((t*(12+i*2)+i*211)%790)-35;npc(c,x,370+(i%2)*25,['#876d91','#c38e59','#677c70','#b77964','#888765'][i],['#563d2b','#987048','#49372a'][i%3],t+i)}
}

function cafe(c,t){
 box(c,0,0,720,432,'#c99765');box(c,20,20,680,392,'#edd0a6',palette.ink);box(c,25,25,670,108,'#f3dab6');
 for(let x=52;x<660;x+=128){windowPane(c,x,42,76,68);glow(c,x+38,136,28,'rgba(255,226,170,0.25)')}
 // Hanging warm lamps
 for(const lx of [160,360,560]){box(c,lx-1,25,2,20,'#5e3b24');box(c,lx-11,44,22,8,'#b85e19',palette.ink);glow(c,lx,58,26)}
 for(let y=135;y<410;y+=26)for(let x=25;x<690;x+=44){box(c,x,y,42,24,((x+y)%3===0?'#ce9e70':'#dab081'))}
 // Espresso counter & menu chalkboard
 box(c,34,42,158,64,'#4a3428',palette.ink);text(c,'КОФЕ · ЧАЙ · ВАЙФАЙ',45,63,'#ffe8c2',11);text(c,'АМЕРИКАНО ... 220 ₽',45,82,'#e5bfa0',10);text(c,'КАПУЧИНО .... 280 ₽',45,96,'#e5bfa0',10);
 box(c,34,136,196,74,'#9c633c',palette.ink);box(c,40,140,184,47,'#d1a069');
 box(c,168,118,44,30,'#6d655f',palette.ink);box(c,174,124,14,10,'#d9843b');
 for(let x=48;x<150;x+=28){box(c,x,149,20,18,'#f1ddba',palette.ink);box(c,x+17,153,5,8,'#a8754a')}
 npc(c,115,143,'#b38858','#603f30',0);
 for(const [x,y] of [[288,205],[435,245],[595,315]]){
  furniture(c,x-45,y-12,90,39,'#b67d50');
  box(c,x-27,y,15,12,'#fff4d7',palette.ink);box(c,x+11,y,15,12,'#ffecce',palette.ink);
  // Subtle rising steam
  const st=Math.floor(t*2.5)%3;box(c,x-21,y-5-st*2,2,4,'#fff8eb');box(c,x+17,y-6-st*2,2,4,'#fff8eb');
  furniture(c,x-20,y+44,40,28,'#9e683d');
 }
 if(scene==='cafe'||scene==='meeting')actor(c,'anya',435,236,t,0.98,true);else npc(c,435,232,'#ba8266','#64412c',0);
 npc(c,286,187,'#868c61','#744d34',0);npc(c,595,302,'#8e7970','#3e312b',0);
 plant(c,660,154);plant(c,46,356);
}

function park(c,t){
 box(c,0,0,720,432,'#f6d4a4');for(let i=0;i<7;i++)building(c,i*110-12,68+i%3*13,82,112,['#d6a57b','#dbb58a','#c99d78'][i%3]);
 box(c,0,190,720,86,'#9eb1a1');for(let y=199;y<274;y+=15){for(let i=0;i<10;i++)box(c,(i*80+t*8)%720,y,23,2,'#d4d7b4')}
 box(c,0,276,720,8,'#7c6550');for(let rx=12;rx<720;rx+=28)box(c,rx,266,3,12,'#5e4636');box(c,0,265,720,3,'#5e4636');
 box(c,0,284,720,148,'#e3bf91');
 for(let i=16;i<720;i+=85){tree(c,i,303);box(c,i-14,337,36,3,'#916843')}
 for(let x=120;x<700;x+=220)streetLamp(c,x,340,true);
 for(let x=45;x<710;x+=155){box(c,x,345,57,9,'#895934',palette.ink);box(c,x+3,354,5,12,palette.ink);box(c,x+49,354,5,12,palette.ink)}
 actor(c,'anya',460+Math.round(Math.sin(t*.65)*8),362,t,0.98,true);
 for(let i=0;i<3;i++)npc(c,((t*(16+i*4)+i*241)%790)-35,395,['#74916e','#c89154','#987d83'][i],'#775337',t+i);
}

function officeRoom(c,w,h,t){
 box(c,0,0,w,h,'#8d603e');box(c,22,20,676,392,'#67442d');box(c,28,26,664,380,'#f4dfc0');
 box(c,32,30,656,96,'#ebd0aa');box(c,32,120,656,8,'#956846');
 floorZone(c,32,128,656,274,true);
 // Large office windows overlooking Moscow skyline
 for(const wx of [62,212]){
  windowPane(c,wx,40,126,70);
  for(let b=0;b<4;b++)box(c,wx+8+b*29,64+(b%2)*8,22,38,'#b5987e');
 }
 // Analytics whiteboard with sticky notes & chart
 box(c,376,38,164,72,'#fffdf8',palette.ink);
 box(c,388,88,136,2,'#8d6b53');
 for(let b=0;b<5;b++)box(c,396+b*24,88-(b+1)*8,14,(b+1)*8,b===4?'#c16a25':'#d8a16c');
 box(c,502,46,14,14,'#f8cf8b','#b07c49');box(c,520,46,14,14,'#e9b07e','#b07c49');
 // Office sign & water cooler
 box(c,564,42,104,40,'#7b4d2e',palette.ink);box(c,568,46,96,32,'#f2d6ae');text(c,'ОФИС',592,67,'#5d361d',14);
 box(c,58,142,28,54,'#e8dfd3',palette.ink);box(c,62,122,20,22,'#a7c4c9',palette.ink);
 // Three desks with clear walking aisle below y=260
 for(let j=0;j<3;j++){
  const x=116+j*186;
  furniture(c,x,144,136,54,'#c78d57');laptop(c,x+45,148);
  box(c,x+14,154,16,12,'#fff6e2','#8c6340');
  furniture(c,x+48,208,40,26,'#a37043','#7b5033');
  if(j===0)actor(c,'misha',x+68,146,t,1.02,true);
  else littlePerson(c,x+68,142,j===1?'#bc743c':'#71865e',j===1?'#593c28':'#3d2f28',true);
 }
 // Meeting table on left, clear corridor in centre/right
 furniture(c,88,286,154,64,'#cfa06c');box(c,108,296,96,30,'#f6e5c5');for(let i=0;i<4;i++)box(c,114,302+i*5,78,1,'#b5906b');
 plant(c,54,344);plant(c,652,340);
}

function bankRoom(c,w,h,t){
 box(c,0,0,w,h,'#784c2e');box(c,22,20,676,392,'#5b3a24');box(c,28,26,664,380,'#f6e6cd');
 box(c,32,30,656,96,'#efe0c6');box(c,32,120,656,8,'#9d6d47');
 floorZone(c,32,128,656,274,true);
 // Digital rate board & queue screen
 box(c,54,40,236,66,'#3a2518',palette.ink);
 text(c,'ИПОТЕЧНЫЙ ЦЕНТР · МОСКВА',68,60,'#ffd9a0',12);
 text(c,'КЛЮЧЕВАЯ СТАВКА ЦБ: 14,0%',68,79,'#fff6e6',12);
 text(c,'ТАЛОН А-024 -> ОКНО № 2',68,96,'#f3a85b',11);
 windowPane(c,326,42,154,66);
 box(c,518,42,148,46,'#9e4f19',palette.ink);text(c,'БАНК · ИПОТЕКА',534,70,'#fff7e8',14);
 // Three teller windows with glass partitions
 for(let j=0;j<3;j++){
  const x=106+j*188;
  littlePerson(c,x+70,142,'#f2e5d2','#5a3e2b',true);
  furniture(c,x,144,142,56,'#c2864e','#87542e');
  // Glass teller screen with slot
  box(c,x+10,118,122,30,'rgba(196,216,218,0.45)','#7d634d');
  box(c,x+54,138,34,10,'#efe0c6');
  laptop(c,x+18,148);
  box(c,x+56,104,30,14,'#5c3720');text(c,'№'+(j+1),x+63,115,'#ffdca8',10);
  furniture(c,x+50,212,42,26,'#b37846','#7e4f2e');
 }
 // Waiting lounge benches & brochure stand
 sofa(c,82,302,168,'#b56831');
 box(c,546,286,76,58,'#d7ae80',palette.ink);text(c,'ТАРИФЫ',558,306,'#5c3720',10);box(c,556,314,56,20,'#fff7e8');
 npc(c,135,342,'#7e8b74','#523a29',0);
 plant(c,54,344);plant(c,652,340);
}

function grandmaRoom(c,w,h,t){
 box(c,0,0,w,h,'#a86a38');box(c,24,22,672,388,'#6c432a');box(c,29,27,662,378,'#f4d9ae');
 box(c,35,34,650,94,'#eac18d');box(c,35,118,650,10,'#8d5b38');
 for(let x=45;x<680;x+=32){box(c,x,38,2,76,'#dfb27d');box(c,x+14,44,4,4,'#d59f6a')}
 floorZone(c,35,128,650,270,false);
 // Traditional patterned wall carpet!
 box(c,62,40,148,72,'#8f381d',palette.ink);box(c,68,46,136,60,'#b85427');box(c,76,54,120,44,'#df9d5c');
 for(let cx=88;cx<186;cx+=24){box(c,cx,64,12,24,'#8f381d');box(c,cx+4,60,4,32,'#fff0d1')}
 // Window with lace curtains & geranium pot
 windowPane(c,258,40,156,70);
 box(c,254,38,18,74,'#fff7e8','#cbb094');box(c,400,38,18,74,'#fff7e8','#cbb094');
 box(c,324,96,18,14,'#b55d35',palette.ink);box(c,327,88,12,9,'#638055');box(c,331,84,5,5,'#d95b38');
 // Wooden sideboard (сервант) with dishes & books
 furniture(c,466,38,180,82,'#9e6538','#784a28');
 box(c,476,46,78,34,'#d9e2df','#6c4529');
 for(let d=0;d<4;d++){box(c,483+d*18,58,12,18,'#fff8eb','#b58f6c');box(c,486+d*18,62,6,6,'#c96a2b')}
 for(let b=0;b<7;b++)box(c,564+b*10,50,8,28,['#9c4928','#b88f54','#6a8068'][b%3],'#5b3e2b');
 // Warm floor lamp (торшер)
 box(c,652,152,4,66,'#654127');box(c,640,134,28,20,'#e89a49',palette.ink);glow(c,654,154,36);
 // Cozy sofa & centre rug
 sofa(c,62,156,164,'#9d6c49');
 box(c,248,214,228,124,'#8d4c2b');box(c,256,222,212,108,'#c87d45');box(c,266,232,192,88,'#ecd7a6');
 // Tea table with tablecloth, teapot & cups
 furniture(c,272,182,182,62,'#b8814f','#855530');
 box(c,278,184,170,38,'#fff8ec','#d8be9e');
 // Teapot & teacups
 box(c,352,188,22,18,'#c95f24',palette.ink);box(c,359,184,8,4,'#fff4dc');
 box(c,308,194,14,11,'#fff2d6','#9e6d45');box(c,404,194,14,11,'#fff2d6','#9e6d45');
 box(c,334,204,24,10,'#e6be8a','#9e6d45');
 grandmaSprite(c,362,182,t);
 plant(c,64,344);
 box(c,586,342,84,56,'#9b6843','#69462e');
}

const actorAssets={};for(const name of ['anya','misha','child','baby']){const i=new Image();i.src='assets/'+name+'.png';actorAssets[name]=i}
function actor(c,name,x,y,t,scale=1.2,gesture=false){
 const pic=actorAssets[name];if(!pic.complete||!pic.naturalWidth)return;
 const q=(t+(name==='misha'?1.8:0))%6;
 const f=gesture&&q>2.65&&q<3.42?3:q>5.02&&q<5.2?1:q>1.3&&q<2.8?2:0;
 const sway=gesture&&f===3?1:0;const xx=Math.round(x+sway),yy=Math.round(y),sizeX=Math.round(44*scale),sizeY=Math.round(58*scale);
 box(c,xx-12,yy+1,24,3,'#9b7955');box(c,xx-9,yy+4,18,2,'#b4976d');
 c.imageSmoothingEnabled=false;c.drawImage(pic,44*f,0,44,58,xx-Math.floor(sizeX/2),yy-Math.round(54*scale),sizeX,sizeY);
}
function wallLamp(c,x,y){box(c,x-4,y,8,7,'#785841');box(c,x-10,y+6,21,4,'#9a681f');box(c,x-7,y+1,15,5,'#f2d89d');box(c,x-5,y+11,11,2,'#d7a977');glow(c,x,y+14,24,'rgba(255,226,168,0.22)')}
function sofa(c,x,y,w,fill){furniture(c,x,y+11,w,48,'#bb9c78','#7a5846');box(c,x,y,w,27,'#784a35');box(c,x+3,y+3,w-6,19,fill);box(c,x+9,y+20,w-18,12,fill,'#78523d');box(c,x+8,y+40,w-16,7,'#66503c');box(c,x+17,y+7,19,14,'#dcba90','#a17b5c');box(c,x+w-33,y+7,20,13,'#c6ba98','#a17b5c')}
function bed(c,x,y,w,pal){furniture(c,x,y,w,99,'#a77956','#805033');box(c,x,y,w,13,'#604533');box(c,x+4,y+2,w-8,8,'#a57550');box(c,x+5,y+14,w-10,23,'#f3e5cd','#bb9e7c');box(c,x+11,y+17,w-22,14,'#fff0cf','#e0c3a2');box(c,x+5,y+39,w-10,48,pal[0],pal[1]);for(let dx=11;dx<w-12;dx+=10)box(c,x+dx,y+45,3,33,pal[1]);box(c,x+7,y+41,w-14,4,pal[2]);box(c,x+7,y+78,w-14,3,pal[2]);box(c,x+4,y+87,w-8,5,'#5f4537')}
function floorZone(c,x,y,w,h,tile=false){for(let j=y;j<y+h;j+=16)for(let i=x;i<w+x;i+=tile?24:54){const odd=(Math.floor((i-x)/(tile?24:54))+Math.floor((j-y)/16))%2;box(c,i,j,Math.min(tile?23:53,x+w-i),Math.min(15,y+h-j),tile?(odd?'#c8aa8d':'#d6baa0'):(odd?'#d9aa7d':'#dfb183'));}}

function apt(c,kind,t){
 const two=kind==='roommate',shared=kind==='roomshare',owned=kind==='owned_single';
 box(c,0,0,720,432,'#544137');box(c,21,20,678,398,'#674a36');box(c,27,26,666,386,'#d4ad81');
 box(c,32,31,656,95,owned?'#f5dec0':'#ebc4a0');box(c,32,120,656,8,'#976648');floorZone(c,32,128,656,277);
 windowPane(c,61,50,87,57);windowPane(c,566,50,88,57);box(c,58,47,5,65,'#ae7358');box(c,145,47,5,65,'#ae7358');box(c,562,47,5,65,'#747f63');box(c,653,47,5,65,'#747f63');
 wallLamp(c,220,67);wallLamp(c,502,67);
 // Wall clock
 box(c,348,54,24,24,'#fff8eb',palette.ink);box(c,359,60,2,8,palette.ink);box(c,359,66,6,2,'#b8570c');
 if(two){
  box(c,284,32,13,210,'#6f4a35');box(c,288,32,3,210,'#c89a75');box(c,427,32,13,210,'#6f4a35');box(c,431,32,3,210,'#c89a75');
  floorZone(c,298,128,129,114,true);box(c,285,238,12,12,'#694631');box(c,427,238,13,12,'#694631');
  furniture(c,311,137,101,44,'#e1c4a1','#9d7960');box(c,320,143,28,21,'#606d71','#414846');box(c,325,148,18,9,'#a1aca4');for(let i=0;i<2;i++)box(c,368+i*18,148,10,9,'#504e49','#343536');box(c,350,137,2,12,'#8e9ba0');
  box(c,320,210,90,9,'#8c664a');box(c,325,210,80,3,'#e4bf90');
  bed(c,61,144,82,['#ab7654','#946044','#cca076']);bed(c,573,144,83,['#718875','#536957','#98a78b']);
  furniture(c,168,137,92,46,'#c59970');laptop(c,192,134);
  furniture(c,467,137,76,45,'#ad7957');box(c,484,139,23,17,'#e0c596','#8a633e');box(c,488,143,12,2,'#a9865f');
  box(c,73,280,189,78,'#a76c51');box(c,80,287,175,65,'#c18968');box(c,469,280,190,78,'#718779');box(c,476,287,176,65,'#94a193');
  sofa(c,469,291,126,'#788d7c');plant(c,63,269);plant(c,645,254);
  actor(c,'misha',518+Math.round(Math.sin(t*.7)*11),284,t,1.03,true);
 }else{
  box(c,32,126,235,233,'#b1856a');floorZone(c,36,128,229,226);
  bed(c,65,147,94,shared?['#a37562','#825b4d','#c69b81']:['#a97655','#925b41','#cb9f80']);
  if(shared){
   bed(c,173,147,76,['#7e8773','#626c59','#a4aa90']);
   npc(c,206+Math.round(Math.sin(t*.5)*5),294,'#7c8770','#523a29',0);
  }else{
   plant(c,220,245);
  }
  box(c,272,32,11,109,'#745340');box(c,274,31,3,108,'#b38b6c');
  // Desk positioned near x=520..620 so hero walking to (551,192) stands right at his laptop!
  furniture(c,492,138,154,54,'#c59970','#8a5c39');laptop(c,530,143);
  box(c,604,148,20,14,'#fff4d9','#8b623f');
  floorZone(c,292,128,176,104,true);
  furniture(c,300,137,156,52,'#e2c29f','#99745b');box(c,314,146,44,18,'#58686e','#4e5551');box(c,322,150,26,8,'#97aba4');
  for(let i=0;i<4;i++)box(c,396+i%2*14,145+Math.floor(i/2)*10,10,7,'#5a5149','#393632');
  sofa(c,498,284,152,shared?'#886f67':'#758c78');
  if(owned){
   // Moving boxes in newly purchased flat
   box(c,306,294,38,32,'#d49b5e',palette.ink);box(c,312,294,26,5,'#f3dfb9');
   box(c,350,302,32,24,'#c88e52',palette.ink);
  }else{
   furniture(c,330,294,104,40,'#ba8d68');box(c,356,297,32,16,'#f2e7c5','#a6886c');
  }
  plant(c,662,250);
 }
 box(c,32,402,656,6,'#7a5239');box(c,335,401,53,7,'#bb926f');
}

function cot(c,x,y,w=90){
 furniture(c,x,y,w,53,'#bf9166','#a87c59');box(c,x+3,y+1,w-6,32,'#eee0b9','#835b42');
 box(c,x+7,y+6,w-14,22,'#acb8a6','#9a9d8a');box(c,x+8,y+7,27,20,'#ede3be','#bdab91');
 box(c,x,y+34,w,4,'#825938');for(let dx=6;dx<w-5;dx+=10)box(c,x+dx,y+24,3,20,'#9b7954');
 box(c,x+3,y+39,5,21,'#704f39');box(c,x+w-8,y+39,5,21,'#704f39');
}
function familyApt(c,kind,t){
 const one=kind==='familyone'||kind==='familytwo',two=kind==='familytwo';
 box(c,0,0,720,432,'#544137');box(c,21,20,678,398,'#674a36');box(c,27,26,666,386,'#d4ad81');
 box(c,32,31,656,95,'#ebc4a0');box(c,32,120,656,8,'#976648');floorZone(c,32,128,656,277);
 windowPane(c,75,47,105,66);windowPane(c,523,45,126,69);
 box(c,69,45,7,70,'#7f9077');box(c,179,45,7,70,'#7f9077');box(c,515,43,8,74,'#b67b69');box(c,649,43,8,74,'#b67b69');
 wallLamp(c,213,67);wallLamp(c,494,67);
 bed(c,61,143,156,['#8d9a83','#71806e','#aab296']);
 box(c,72,160,60,22,'#f1e4c9','#ccb598');box(c,143,160,63,22,'#f1e4c9','#ccb598');box(c,136,188,2,41,'#677765');
 furniture(c,234,157,48,39,'#ba966e');box(c,241,158,14,17,'#e1c085','#9b7955');laptop(c,237,196);
 box(c,284,31,12,123,'#6f4a35');box(c,288,31,3,122,'#c89a75');
 floorZone(c,464,128,224,112,true);furniture(c,470,137,190,57,'#e1c29f','#99745b');
 box(c,485,146,49,20,'#58686e','#4e5551');box(c,495,150,29,9,'#97aba4');box(c,522,138,3,10,'#7c9090');
 for(let i=0;i<4;i++)box(c,584+i%2*14,145+Math.floor(i/2)*10,10,7,'#5a5149','#393632');
 sofa(c,474,267,166,'#788d7c');furniture(c,330,276,114,42,'#ba8d68');box(c,350,279,22,15,'#efe0c2','#ad8b66');box(c,403,276,9,13,'#cfa271','#8b6348');plant(c,660,241);
 box(c,65,278,229,79,'#96725b');box(c,72,285,215,65,'#bf9776');
 if(one){
  cot(c,75,270,99);box(c,204,290,13,10,'#b77a48','#784e37');box(c,221,303,10,10,'#869c79','#52664a');box(c,195,323,25,5,'#c49b58');
  actor(c,'child',626+Math.round(Math.sin(t*.8)*10),364,t,0.72,true);
 }else{furniture(c,106,291,106,38,'#a47952');box(c,118,293,25,15,'#e4d7b0','#8c694d');}
 if(two){
  cot(c,555,206,107);actor(c,'baby',608,236,t,0.56,false);
 }
 actor(c,'anya',565+Math.round(Math.sin(t*.51)*6),342,t,0.98,!two);
 box(c,32,402,656,6,'#7a5239');box(c,335,401,53,7,'#bb926f');
}
function rentSearch(c,t){
 cafe(c,t);
 furniture(c,269,273,184,57,'#ca9766','#8c583d');box(c,280,279,33,20,'#ede2c5','#7f5740');box(c,284,283,24,2,'#baa180');box(c,284,288,19,2,'#baa180');
 box(c,406,280,19,15,'#482f29');box(c,408,280,14,9,'#eadfc5');box(c,417,282,7,5,'#f3e5c4');
 const step=Math.floor(t*2)%4;
 box(c,333,278,35,47,'#462e2c','#674738');box(c,337,282,27,34,'#f0e2c9');box(c,341,287,18,7,'#acb19c');box(c,341,298,18,2,'#7e886f');box(c,341,304,14+step*2,2,'#bd875f');box(c,345,319,11,2,'#bc9d83');
}

const sprites={};for(const d of ['down','up','left','right','run','pose','zhenya']){const i=new Image();i.src='assets/'+d+'.png';sprites[d]=i}
function sprite(c,p,frame=0,d='down',scale=1){const i=sprites[d]||sprites.down;if(i.complete&&i.naturalWidth){c.imageSmoothingEnabled=false;c.drawImage(i,44*(frame%(d==='zhenya'?1:d==='pose'?4:8)),0,44,58,Math.round(p.x-22*scale),Math.round(p.y-52*scale),Math.round(44*scale),Math.round(58*scale))}}
const world=document.getElementById('world'),c=world.getContext('2d');const cover=document.getElementById('cover'),cc=cover.getContext('2d');
const p={x:360,y:345,face:'down'};let sceneTime=0;let objects=[],scene='home',active=false,waypoints=[],pendingId=null,keys={},last=0,tick=0,callback=()=>{};
const timings={talk:1.55,run:1.3,stumble:1.45,sad:2,wave:1.4};
let action=null;
const reducedMotion=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function beginAction(kind,duration){if(!Object.hasOwn(timings,kind))return false;action={kind,age:0,duration:Math.max(.15,Math.min(5,Number(duration)||timings[kind]))};return true}

// Build collision-free indoor path so Zhenya walks along clear floor aisles instead of cutting across beds/tables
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
 let px=p.x,py=p.y,d=p.face,k=dx||dy?Math.floor(tick):0,tilt=0,gesture=null;
 if(!dx&&!dy){d='down';const idle=sceneTime%9;if(!reducedMotion()){py-=idle>1.3&&idle<2.9?1:0;if(idle>4.5&&idle<5.4){d='right';k=0}if(idle>7&&idle<7.7){d='left';k=0}}}
 if(action&&!reducedMotion()){
  const n=action.age/action.duration,a=action.kind;
  if(a==='run'){d='run';k=Math.floor(action.age*16);px=Math.max(26,Math.min(694,p.x+(p.x>595?-1:1)*Math.sin(Math.PI*n)*46))}
  if(a==='talk'){d='pose';k=n%.35<.22?1:0;gesture='talk';py-=Math.sin(action.age*12)>0?1:0}
  if(a==='wave'){d='down';gesture='wave'}
  if(a==='sad'){d='zhenya';tilt=-.10*Math.sin(Math.PI*n);py+=3*Math.sin(Math.PI*n);gesture='sad'}
  if(a==='stumble'){d='zhenya';tilt=-Math.min(1.43,Math.sin(Math.PI*n)*1.6);px-=Math.sin(Math.PI*n)*25;py+=Math.sin(Math.PI*n)*8;gesture='stumble'}
 }
 px=Math.round(px);py=Math.round(py);
 if(!dx&&!dy&&dialogVisible()&&['couplehome','familyone','familytwo'].includes(scene)){px=Math.max(px,510)}
 box(c,px-13,py-2,26,4,'rgba(92,58,34,0.45)');
 if(tilt){c.save();c.translate(px,py);c.rotate(tilt);sprite(c,{x:0,y:0},k,d,1.04);c.restore()}
 else sprite(c,{x:px,y:py},k,d,1.04);
 if(gesture==='talk'){const by=py-66,xx=px+8,phase=Math.floor(action.age*7)%3;box(c,xx,by,23,11,'#fff2dc','#624632');for(let j=0;j<=phase;j++)box(c,xx+5+j*5,by+4,2,2,'#674b39');box(c,xx+3,by+10,3,3,'#fff2dc')}
 if(gesture==='wave'){const up=Math.sin(action.age*13)>0;box(c,px+12,py-34,6,9,'#35442d');box(c,px+16+(up?3:0),py-43+(up?0:4),6,9,'#708154','#3e4d35');box(c,px+17+(up?3:0),py-46+(up?0:4),5,5,'#ffb888');}
 if(gesture==='sad'){box(c,px+9,py-34,2,4,'#8eb6ce')}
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
  else if(scene==='nightstreet'){city(c,720,432,false,true);movingCity(c,sceneTime,true)}
  else if(scene==='street'||scene==='ending'){city(c,720,432,false,false);movingCity(c,sceneTime,false)}
  else if(scene==='rentsearch')rentSearch(c,sceneTime);
  else if(scene==='cafe'||scene==='meeting')cafe(c,sceneTime);
  else if(scene==='park'||scene==='relationship')park(c,sceneTime);
  else if(['couplehome','familyone','familytwo'].includes(scene))familyApt(c,scene,sceneTime);
  else if(['roommate','roomshare','single','owned_single','home'].includes(scene))apt(c,scene==='home'?'roommate':scene,sceneTime);
  else if(scene==='work')officeRoom(c,720,432,sceneTime);
  else if(scene==='bank')bankRoom(c,720,432,sceneTime);
  else if(scene==='family')grandmaRoom(c,720,432,sceneTime);
  else officeRoom(c,720,432,sceneTime);
  drawHero(c,dx,dy,dt);
 }
 requestAnimationFrame(frame);
}
function renderCover(){city(cc,600,460,true,false);sprite(cc,{x:220,y:426},0,'zhenya',2.45)}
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