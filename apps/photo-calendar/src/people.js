/* 예시용 가상 인물. 실제 사람이 아니라 코드로 그린 그림이다. */
import { sampleScene } from './engine.js';
const P2=Math.PI*2;
const E=(g,x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,P2);g.fill()};
const path=(g,c,f)=>{g.fillStyle=c;g.beginPath();f(g);g.fill()};
function person(g,x,y,s,o){
  g.save();g.translate(x,y);g.scale(s,s);if(o.tilt)g.rotate(o.tilt);
  const skin=o.skin||'#f6d3bb',sh='#e5b196',hair=o.hair||'#2a1d1c',hl='#54403c';
  // 뒷머리
  if(o.long){path(g,hair,g=>{g.moveTo(-112,-20);g.bezierCurveTo(-140,-170,140,-170,112,-20);g.bezierCurveTo(130,70,150,150,118,215);g.bezierCurveTo(60,240,-60,240,-118,215);g.bezierCurveTo(-150,150,-130,70,-112,-20)})}
  else if(o.bun){E(g,0,-135,48,42,hair);E(g,-10,-148,18,10,hl)}
  // 목과 몸
  path(g,sh,g=>g.roundRect(-36,70,72,95,20));
  path(g,o.top,g=>{g.moveTo(-250,720);g.bezierCurveTo(-262,360,-236,196,-108,158);g.quadraticCurveTo(0,200,108,158);g.bezierCurveTo(236,196,262,360,250,720)});
  g.save();g.clip();path(g,'rgba(0,0,0,.09)',g=>{g.moveTo(60,150);g.bezierCurveTo(130,330,110,520,150,720);g.lineTo(300,720);g.lineTo(300,150)});
  if(o.knit){g.strokeStyle='rgba(120,90,60,.16)';g.lineWidth=5;for(let i=-250;i<260;i+=26){g.beginPath();g.moveTo(i,150);g.lineTo(i*1.05,720);g.stroke()}}g.restore();
  if(o.hanbok){path(g,'#fffaf2',g=>{g.moveTo(-60,142);g.lineTo(30,300);g.lineTo(62,284);g.lineTo(-22,140)});path(g,'#fffaf2',g=>{g.moveTo(60,142);g.lineTo(-20,292);g.lineTo(-48,272);g.lineTo(26,140)});path(g,o.rib,g=>{g.moveTo(20,280);g.bezierCurveTo(60,330,30,470,66,600);g.lineTo(24,606);g.bezierCurveTo(2,480,20,380,0,296)});path(g,o.rib,g=>{g.moveTo(14,276);g.quadraticCurveTo(-90,250,-92,300);g.quadraticCurveTo(-40,322,14,296)})}
  if(o.shirt){path(g,'#fff',g=>{g.moveTo(-62,142);g.lineTo(0,250);g.lineTo(62,142);g.lineTo(0,176)});path(g,sh,g=>{g.moveTo(-32,140);g.lineTo(0,196);g.lineTo(32,140)})}
  if(o.scarf){path(g,o.scarf,g=>{g.moveTo(30,170);g.lineTo(98,180);g.lineTo(116,430);g.lineTo(46,440)});path(g,'rgba(0,0,0,.13)',g=>{g.moveTo(30,170);g.lineTo(52,170);g.lineTo(68,438);g.lineTo(46,440)});path(g,o.scarf,g=>{g.moveTo(-104,112);g.bezierCurveTo(-60,164,60,164,104,112);g.bezierCurveTo(138,164,120,216,60,226);g.quadraticCurveTo(0,238,-60,226);g.bezierCurveTo(-120,216,-138,164,-104,112)});g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(-98,160);g.quadraticCurveTo(0,212,98,158);g.stroke()}
  // 얼굴
  E(g,-94,12,16,24,sh);E(g,94,12,16,24,sh);
  path(g,skin,g=>{g.moveTo(-94,-30);g.bezierCurveTo(-100,60,-58,116,0,120);g.bezierCurveTo(58,116,100,60,94,-30);g.bezierCurveTo(88,-120,-88,-120,-94,-30)});
  E(g,-56,42,21,12,'rgba(240,120,110,.32)');E(g,56,42,21,12,'rgba(240,120,110,.32)');
  g.lineCap='round';g.lineJoin='round';g.strokeStyle=o.brow||hair;g.lineWidth=o.man?9:6;
  for(const d of[-1,1]){g.beginPath();g.moveTo(d*22,-20);g.quadraticCurveTo(d*42,-31,d*62,-20);g.stroke()}
  for(const d of[-1,1]){if(o.smile){g.strokeStyle='#2a1a18';g.lineWidth=7;g.beginPath();g.arc(d*42,16,17,Math.PI*1.12,Math.PI*1.88);g.stroke()}else{E(g,d*42,8,18,11,'#fff');E(g,d*41,8,10.5,11.5,'#3a2420');E(g,d*41+3,4,3.4,3.4,'#fff');g.strokeStyle='#2a1a18';g.lineWidth=5.5;g.beginPath();g.moveTo(d*22,7);g.quadraticCurveTo(d*42,-10,d*62,3);g.stroke()}}
  if(o.glass){g.strokeStyle='#3b3230';g.lineWidth=5;for(const d of[-1,1]){g.beginPath();g.ellipse(d*42,9,30,26,0,0,P2);g.stroke()}g.beginPath();g.moveTo(-12,6);g.quadraticCurveTo(0,0,12,6);g.stroke()}
  g.strokeStyle='#d9977c';g.lineWidth=5;g.beginPath();g.moveTo(-3,26);g.quadraticCurveTo(9,40,-5,43);g.stroke();
  path(g,o.man?'#b8574c':'#cf4a4f',g=>{g.moveTo(-26,64);g.quadraticCurveTo(0,72,26,64);g.quadraticCurveTo(0,102,-26,64)});path(g,'#fff',g=>{g.moveTo(-19,67.5);g.quadraticCurveTo(0,73,19,67.5);g.quadraticCurveTo(0,80,-19,67.5)});
  // 앞머리
  if(o.man){path(g,hair,g=>{g.moveTo(-100,4);g.bezierCurveTo(-132,-120,-60,-158,14,-148);g.bezierCurveTo(100,-146,120,-70,100,4);g.bezierCurveTo(98,-30,88,-52,74,-62);g.quadraticCurveTo(20,-42,-38,-74);g.quadraticCurveTo(-78,-58,-86,-30)})}
  else if(o.bun){path(g,hair,g=>{g.moveTo(-100,10);g.bezierCurveTo(-124,-128,-44,-136,0,-132);g.bezierCurveTo(44,-136,124,-128,100,10);g.bezierCurveTo(92,-46,50,-72,0,-92);g.bezierCurveTo(-50,-72,-92,-46,-100,10)})}
  else{path(g,hair,g=>{g.moveTo(-98,70);g.bezierCurveTo(-142,-110,-60,-152,0,-146);g.bezierCurveTo(64,-152,142,-110,98,70);g.bezierCurveTo(104,0,86,-34,70,-56);g.quadraticCurveTo(46,-34,18,-40);g.quadraticCurveTo(22,-54,16,-66);g.quadraticCurveTo(-8,-36,-72,-38);g.bezierCurveTo(-88,-16,-102,20,-98,70)})}
  g.strokeStyle=hl;g.lineWidth=8;g.beginPath();g.moveTo(-62,-104);g.quadraticCurveTo(-28,-128,18,-124);g.stroke();
  g.restore()}
const W=1200,H=1600;
export const PEOPLE={
  woman(m){const c=sampleScene(m),g=c.getContext('2d');person(g,W*.56,H*.3,1.75,{long:1,top:'#f4ead9',knit:1,scarf:'#cf2f2c'});return c},
  man(m){const c=sampleScene(m),g=c.getContext('2d');person(g,W*.48,H*.3,1.75,{man:1,top:'#24466b',shirt:1,glass:1});return c},
  couple(m){const c=sampleScene(m),g=c.getContext('2d');person(g,W*.68,H*.29,1.4,{man:1,top:'#5a7a4c',shirt:1,tilt:-.05});person(g,W*.34,H*.34,1.4,{long:1,top:'#f3b13c',knit:1,smile:1,hair:'#4a2f25',tilt:.07});return c},
  hanbok(m){const c=sampleScene(m),g=c.getContext('2d');person(g,W*.54,H*.32,1.75,{bun:1,top:'#f08aa0',hanbok:1,rib:'#b3243c',smile:1});return c},
  scene:sampleScene
};
