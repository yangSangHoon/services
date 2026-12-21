import { CARDS, KINDS } from './data.js';
import { SPR, icon } from './sprites.js';
{
const $=i=>document.getElementById(i),R=Math.random,rnd=(a,b)=>a+R()*(b-a),pickOf=a=>a[R()*a.length|0];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ───────── 밸런스 표 (숫자만 바꿔도 게임이 달라집니다)
const U={
 react:{dmg:15,cd:.7,rg:104,col:'#6fe0f5'},ts:{dmg:22,cd:1.1,rg:108,crit:.25,col:'#4b8bf5'},
 node:{dmg:9,cd:.9,rg:128,chain:2,col:'#6fd06a'},redis:{dmg:7.5,cd:.28,rg:100,col:'#f0483e'},
 db:{dmg:9,cd:1.7,rg:136,splash:46,col:'#a57cf5'},auth:{dmg:13,cd:1,rg:118,slow:1.6,col:'#ffd23f'},
 docker:{dmg:17,cd:1.1,rg:108,aura:1,col:'#2aa3c4'}};
// 영웅: 합칠 수 없고, 가장 강한 동료를 따라 함께 강해진다. cd 는 특수 능력 대기 시간
const HERO={senior:40,hat:45,qa:40,devops:45,pm:45,pair:70,spag:35,cors:50,ddos:40,schema:50,bill:45},GACHA=['senior','hat','qa','devops','pm','pair'],DRAW=25;
const HU={senior:[16,.9,120,'#d3dce8'],hat:[13,.6,130,'#ffffff'],qa:[14,.8,120,'#2fcfa8'],devops:[15,.9,115,'#ff9a3c'],pm:[12,.8,115,'#ff7db8'],pair:[8,.35,120,'#2fcfa8'],spag:[12,.6,110,'#ffd23f'],cors:[26,1.5,105,'#f0483e'],ddos:[7,.3,125,'#f0483e'],schema:[13,1.6,140,'#2fcfa8',50],bill:[34,1.9,120,'#ffd23f',36]};
for(const k in HU){const [dmg,cd,rg,col,splash]=HU[k];U[k]={dmg,cd,rg,col,splash}}
const TIER=[0,1,2.3,5.2,11.5,25,55],MAXT=60;
// 별 6개를 넘으면 버전이 오른다: 7 = v2 별 1개
const pw=t=>t<=6&&Number.isInteger(t)?TIER[t]:55*2.2**(t-6),ver=t=>Math.ceil(t/6),star=t=>(t-1)%6+1;
const E={typo:{hp:26,sp:40},undef:{hp:26,sp:38},css:{hp:34,sp:44},rerender:{hp:24,sp:40},e404:{hp:34,sp:42},timeout:{hp:90,sp:24},
 n1:{hp:15,sp:50},inject:{hp:32,sp:66},leak:{hp:42,sp:34},key:{hp:34,sp:72},bot:{hp:12,sp:58,mini:1},noodle:{hp:40,sp:44,mini:1},
 spag:{hp:420,sp:23,boss:1},cors:{hp:470,sp:22,boss:1},ddos:{hp:480,sp:22,boss:1},schema:{hp:620,sp:21,boss:1},bill:{hp:720,sp:20,boss:1}};
let GROW=1.44;const WAVES=20;
// 회사(난이도): 클리어한 팀을 데리고 다음 회사로 간다. 다음 회사의 적은 START2 배에서 시작해 완만하게 강해진다
let START2=400,GROW2=1.23,STEP=11.8;
const NAMES=['스타트업','중견기업','대기업','글로벌 기업'],comp=i=>({i,n:NAMES[i]||NAMES[3]+' '+(i-2),c:i<3?[1,1.5,2.2][i]:2.2+.5*(i-2),sp:Math.min(1.15,1+.03*i)}),base=i=>1+3*i;
const scale=()=>.9**G.tries*(G.c?START2*STEP**(G.c-1)*GROW2**G.w:GROW**G.w);
const REG=[
 {m:['typo','undef'],boss:'spag',g:'#8fd16f',g2:'#7cc25f',path:'#f0d9a0',pe:'#c9a566',top:'#fff4d6',side:'#c98d54',key:0},
 {m:['css','rerender'],boss:'cors',g:'#ffe6a3',g2:'#f7d684',path:'#7fdcf0',pe:'#3fb0cf',top:'#ffffff',side:'#f08a6b',key:3},
 {m:['e404','timeout'],boss:'ddos',g:'#f2a469',g2:'#e5905a',path:'#ffd9a8',pe:'#b9603a',top:'#ffeedd',side:'#a5503a',key:-2},
 {m:['n1','inject'],boss:'schema',g:'#5a5f9e',g2:'#50548f',path:'#8f95d6',pe:'#393d73',top:'#c9cdf5',side:'#383c70',key:-4},
 {m:['leak','key'],boss:'bill',g:'#8ed3ff',g2:'#7cc6f7',path:'#ffffff',pe:'#9fc4e8',top:'#fdf6ff',side:'#8c9be0',key:5}];
const START=['react','ts','node'],UNLOCK=['','redis','db','auth','docker'];

// ───────── 저장
let S={k:{},app:'',stack:'',best:0,mute:false,commits:0,shop:{},gold:{},days:{},daily:{},study:{d:'',ids:[],fresh:[]},last:null,run:null,cp:null,teams:{},top:[0,0],heroes:{},hp:{},pick:[],freeDraw:1,auto:{on:0,sum:1,merge:1,skill:1},place:1,diff:0,open:0,runs:0};
try{S=Object.assign(S,JSON.parse(localStorage.getItem('debug-defense')||'{}'))}catch(e){}
if(S.best>=20&&!S.open)S.open=1;
const save=()=>{try{localStorage.setItem('debug-defense',JSON.stringify(S))}catch(e){}};

// ───────── 사운드: 파일 없이 WebAudio로 합성
let AC,master,mus,last={},combo=0,comboT=0;
function audio(){if(AC){AC.resume();return}try{AC=new (window.AudioContext||window.webkitAudioContext)();const cp=AC.createDynamicsCompressor();cp.connect(AC.destination);master=AC.createGain();master.gain.value=S.mute?0:.55;master.connect(cp);mus=AC.createGain();mus.gain.value=.2;mus.connect(master);nextN=AC.currentTime+.1}catch(e){AC=null}}
function tone(f,d,type='square',v=.2,to,at=0,out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(out||master);o.start(t);o.stop(t+d+.02)}
let nb;function noise(d,v,f,at=0){if(!AC)return;if(!nb){nb=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1}const t=AC.currentTime+at,s=AC.createBufferSource(),l=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;l.type='lowpass';l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(120,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(l).connect(g).connect(master);s.start(t);s.stop(t+d)}
const gate=(k,ms)=>{const n=performance.now();if(n-(last[k]||0)<ms)return 0;last[k]=n;return 1};
const sfx={
 hit(){if(gate('h',45)){tone(rnd(190,250),.07,'square',.1,70);noise(.05,.16,2600)}},
 weak(){if(gate('w',55)){tone(rnd(420,470),.09,'square',.13,160);noise(.07,.24,5200)}},
 crit(){if(gate('c',60)){tone(760,.12,'sawtooth',.13,130);noise(.12,.34,6500);tone(90,.14,'sine',.4,45)}},
 kill(){if(gate('k',40)){const s=[0,2,4,7,9,12,14,16,19,21,24][Math.min(10,combo>>1)];tone(392*2**(s/12),.1,'square',.13,392*2**((s+7)/12));noise(.1,.24,1800)}},
 sum(){[523,659,784].forEach((f,i)=>tone(f,.09,'square',.13,0,i*.05))},
 merge(){noise(.16,.3,3000);tone(110,.2,'sine',.45,55);[523,784,1047,1319].forEach((f,i)=>tone(f,.14,'triangle',.26,0,.05+i*.06))},
 jack(){[523,659,784,1047,1319,1568,2093].forEach((f,i)=>tone(f,.2,'square',.14,0,i*.07))},
 conf(){tone(330,.16,'sawtooth',.16);tone(233,.26,'sawtooth',.16,0,.16)},
 hurt(){tone(170,.3,'sawtooth',.26,45);noise(.25,.4,900)},
 boss(){[0,.32,.64].forEach(a=>{tone(98,.26,'sawtooth',.22,70,a);noise(.16,.24,500,a)})},
 siren(){for(let i=0;i<4;i++){tone(440,.24,'sawtooth',.2,880,i*.5);tone(880,.24,'sawtooth',.2,440,i*.5+.25);tone(55,.4,'sine',.5,32,i*.5);noise(.12,.3,700,i*.5)}tone(1320,.7,'square',.09,330,2)},
 beat(){tone(62,.16,'sine',.55,38);tone(54,.2,'sine',.42,32,.2);tone(988,.07,'square',.035,0,.45)},
 boom(){tone(120,.6,'sine',.6,28);noise(.55,.6,4500)},
 roll(){tone(900,.6,'triangle',.26,120);tone(700,.6,'square',.07,90)},
 card(){[1047,1397].forEach((f,i)=>tone(f,.13,'triangle',.18,0,i*.09))},
 click(){tone(620,.05,'square',.09)},no(){tone(150,.12,'square',.13,110)},
 win(){[523,523,523,698,880,1047].forEach((f,i)=>tone(f,.2,'square',.16,0,i*.12))},
 over(){[440,392,330,262,196].forEach((f,i)=>tone(f,.28,'triangle',.28,0,i*.18))}};
// 배경음: 16스텝 멜로디와 베이스
const LEAD=[12,0,16,0,19,0,16,12,14,0,17,0,21,17,14,0,12,0,16,19,24,0,19,0,17,0,16,0,14,0,0,0],BASS=[0,0,7,0,0,0,7,0,5,0,12,0,5,0,12,0,0,0,7,0,9,0,4,0,5,0,7,0,7,0,0,0];
let nextN=0,step=0;
setInterval(()=>{if(!AC||AC.state!=='running'||document.hidden)return;const boss=G&&G.en.some(e=>E[e.t].boss),sp=boss?.115:.15,key=G?REG[G.r].key:0;if(nextN<AC.currentTime)nextN=AC.currentTime+.05;
 while(nextN<AC.currentTime+.2){const at=nextN-AC.currentTime,l=LEAD[step%32],b=BASS[step%32],mi=boss&&l%12===4?-1:0;if(l)tone(262*2**((l+key-12+mi)/12),sp*1.7,'square',.2,0,at,mus);if(step%2===0)tone(65.4*2**((b+key)/12),sp*1.8,'triangle',.75,0,at,mus);if(!S.mute&&step%4===2)noise(.03,.05,7000,at);nextN+=sp;step++}},60);

// ───────── 맵
const W=360,H=400,cv=$('cv'),X=cv.getContext('2d');
const PATH=[[28,50],[332,50],[332,356],[28,356],[28,196]],SEG=[];let LEN=0;
for(let i=1;i<PATH.length;i++){const [a,b]=PATH[i-1],[c,d]=PATH[i],l=Math.hypot(c-a,d-b);SEG.push([a,b,c,d,l,LEN]);LEN+=l}
const pos=d=>{d=Math.max(0,Math.min(LEN,d));const s=SEG.find(s=>d<=s[5]+s[4])||SEG[3],k=(d-s[5])/s[4];return[s[0]+(s[2]-s[0])*k,s[1]+(s[3]-s[1])*k,s[2]-s[0]]};
const CX=60,CY=84,CW=48,CH=57,COLS=5,ROWS=4,cellXY=i=>[CX+CW*(i%COLS)+CW/2,CY+CH*(i/COLS|0)+44];
let sc=1,ox=0,oy=0,vw=W,vh=H,bg,DPR=1;
function resize(){const b=$('stage').getBoundingClientRect();DPR=Math.min(2,devicePixelRatio||1);cv.width=b.width*DPR;cv.height=b.height*DPR;sc=Math.min(b.width/W,b.height/(H+62));vw=b.width/sc;vh=b.height/sc;ox=(vw-W)/2;oy=(vh-H)/2+6;paintBg()}
function spr(c,n,x,y,s,sx=1,sy=1,fl=0,a=1){const p=SPR[n],w=p.w*s*sx,h=p.h*s*sy;if(a<1)c.globalAlpha=a;c.drawImage(p.c,x-w/2,y-h,w,h);if(fl>0){c.globalAlpha=Math.min(1,fl)*a;c.drawImage(p.f,x-w/2,y-h,w,h)}c.globalAlpha=1}
function paintBg(){
 const q=REG[G?G.r:0],i=G?G.r:0;document.documentElement.style.setProperty('--sky',q.g);
 bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const c=bg.getContext('2d');c.imageSmoothingEnabled=false;c.scale(sc*DPR,sc*DPR);
 c.fillStyle=q.g;c.fillRect(0,0,vw,vh);
 let s=7+i*31;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 c.fillStyle=q.g2;for(let y=0;y<vh;y+=24)for(let x=(y/24%2)*24;x<vw;x+=48)c.fillRect(x,y,24,24);
 for(let j=0;j<vw*vh/700;j++){const x=r()*vw|0,y=r()*vh|0;c.fillStyle=j%3?q.g2:'rgba(255,255,255,.45)';c.fillRect(x,y,3,3);c.fillRect(x+3,y-3,3,3)}
 c.translate(ox,oy);
 const road=(o,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.beginPath();PATH.forEach((p,k)=>c[k?'lineTo':'moveTo'](p[0],p[1]+o));c.stroke()};
 road(5,44,'rgba(30,20,70,.18)');road(3,42,q.pe);road(0,38,q.path);
 c.fillStyle=q.pe;for(let d=12;d<LEN;d+=19){const p=pos(d);c.fillRect((p[0]+r()*22-11)|0,(p[1]+r()*20-10)|0,4,2)}
 // 2.5D 배치판
 const bw=CW*COLS,bh=CH*ROWS;c.fillStyle='rgba(30,20,70,.22)';c.fillRect(CX-3,CY+10,bw+8,bh+6);
 c.fillStyle=q.side;c.fillRect(CX-3,CY+4,bw+6,bh+7);c.fillStyle='rgba(30,20,70,.22)';c.fillRect(CX-3,CY+bh+6,bw+6,5);
 c.fillStyle=q.top;c.fillRect(CX-3,CY-6,bw+6,bh+10);
 for(let k=0;k<20;k++){const x=CX+CW*(k%5),y=CY+CH*(k/5|0)-4;if((k+(k/5|0))%2)continue;c.fillStyle=q.side;c.globalAlpha=.16;c.fillRect(x+1,y+1,CW-2,CH-2);c.globalAlpha=1}
 // 소품
 const spots=[];for(let j=0;j<(vw*vh)/2600;j++){const x=r()*vw-ox,y=r()*(vh+20)-oy;if(x>-18&&x<W+18&&y>8&&y<H+26)continue;if(spots.some(p=>Math.hypot(p[0]-x,p[1]-y)<38))continue;spots.push([x,y,2+(r()*2|0)])}
 spots.sort((a,b)=>a[1]-b[1]).forEach(p=>{c.fillStyle='rgba(30,20,70,.2)';c.beginPath();c.ellipse(p[0],p[1]-1,p[2]*7,p[2]*2.4,0,0,7);c.fill();spr(c,'p'+i,p[0],p[1],p[2])});
}

// ───────── 게임 상태
let G=null,paused=true,speed=1,demo=true;
function fresh(){return{c:0,tries:0,bf:{},hcd:{},m:{},d:{},df:{},co:[],seen:{},max:20,mR:32,mF:22,paid:0,r:0,w:-1,hp:20,tok:60,sum:0,un:Array(20).fill(null),en:[],pr:[],fx:[],tx:[],q:[],qt:0,wait:0,live:false,up:{},cdR:0,cdF:0,shake:0,stop:0,rew:0,t:0,kills:0,met:[],pool:[...START],gap:1,tut:0,flash:0,over:false}}
const up=k=>G.up[k]||0,cost=()=>Math.round((20+G.sum*2)*(G.d.cost||1)*(hero('senior')?.9:1)*.85**up('oss'));
const put=(t,tier,i)=>{G.un[i]={t,tier,cd:R(),pop:1,i,rec:0,hero:HERO[t]?1:0};return G.un[i]};
const mkE=(t,d=0,hpk=1)=>{const s=E[t],h=s.hp*scale()*.92**up('test')*(hero('qa')?.95:1)*hpk*M('hp')*(s.boss&&G.m.bh||1);const e={t,d,hp:h,mx:h,sp:s.sp*rnd(.92,1.08)*M('sp'),slow:0,fl:0,kb:0,age:R()*9,off:s.boss?0:rnd(-9,9),cl:t==='rerender'?2:G.d.clone&&!s.boss&&!s.mini?1:0,ph:0,sk:1,tm:2.5,al:1};G.en.push(e);return e};
const weakOf=e=>e.t==='schema'?['db','ts','node','auth'][e.ph]:e.t==='bot'?'redis':e.t==='noodle'?'react':CARDS[e.t].weak;

// ───────── 난이도, 오늘의 버그
const DAILY=[{n:'복제 버그',s:'모든 적이 한 번씩 자기 복제',clone:1,hp:.75},{n:'레거시 코드',s:'적 체력 +35%, 시작 토큰 +120',hp:1.35,st:120},{n:'트래픽 폭주',s:'적 수 1.6배, 체력 -30%',cnt:1.6,hp:.7},{n:'서버비 절약',s:'서버 체력 10, 토큰 +50%',max:10,tok:1.5},{n:'핫픽스 데이',s:'스킬 대기 시간 절반, 적 속도 +20%',cdm:.5,sp:1.2},{n:'모노레포',s:'별 2개 동료 4명으로 시작, 소환 비용 1.5배',mono:1,cost:1.5}];
const M=k=>(G.m[k]||1)*(G.d[k]||1)*(G.df[k]||1),shop=k=>S.shop[k]||0,PRICE=[12,30,60];
let forceDay=-1;const dkey=(o=0)=>{const d=new Date();d.setDate(d.getDate()-o);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const daily=()=>{if(forceDay>=0)return DAILY[forceDay];const d=new Date();return DAILY[Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)%DAILY.length]};
const streak=()=>{let n=0,o=S.days[dkey()]?0:1;while(S.days[dkey(o)]){n++;o++}return n};
const hero=k=>!demo&&G.un.some(u=>u&&u.t===k),slots=()=>S.open?2:1,hlv=k=>S.heroes[k]||0,hx=k=>1+.2*(hlv(k)-1);
const topTier=()=>Math.max(base(G.c),...G.un.filter(u=>u&&!u.hero).map(u=>u.tier));
const heal=n=>{G.hp=Math.min(G.max,G.hp+n);float(180,200,'서버 +'+n,'#7fe9a0',18);hud()};
const lvUp=(u,n=1)=>{if(!u)return;u.tier=Math.min(MAXT,u.tier+n);u.pop=1.6;const [x,y]=cellXY(u.i);burst(x,y-16,'#ffd23f',26);ring(x,y-16,'#fff');float(x,y-46,'별 +'+n,'#ffd23f',16);sfx.merge()};
const weakest=()=>G.un.filter(u=>u&&!u.hero&&u.tier<MAXT).sort((a,b)=>a.tier-b.tier)[0];
const COMBO=Object.keys(CARDS).filter(k=>CARDS[k].k==='combo');
function combos(){const on=COMBO.filter(k=>CARDS[k].need.every(t=>G.un.some(u=>u&&u.t===t)));for(const k of on)if(!G.co.includes(k)&&!demo){if(!G.seen[k]){G.seen[k]=1;banner(CARDS[k].n+' 완성!',CARDS[k].fx);sfx.jack();learn(k)}}G.co=on}
const has=k=>G.co.includes(k);

// ───────── 카드 획득
let tq=[],tOn=0,tCut=null;
function studied(id,fresh){const d=dkey();if(S.study.d!==d)S.study={d,ids:[],fresh:[]};if(S.study.ids.includes(id))return;S.study.ids.push(id);if(fresh)S.study.fresh.push(id);save()}
function learn(id,quiet){const c=CARDS[id];if(!c)return;if(!demo)studied(id,!S.k[id]);S.k[id]=(S.k[id]||0)+1;if(G&&!demo&&!G.met.includes(id))G.met.push(id);
 if(S.k[id]===1){save();if(!quiet){if(c.y){tq.unshift([id,'새 카드']);if(tOn&&tCut)tCut()}else tq.push([id,'새 카드'])}}else if(c.k==='mob'&&S.k[id]===8){save();if(!quiet)tq.push([id,'프롬프트 열림'])}nextToast()}
function nextToast(){if(tOn||!tq.length)return;const [id,l]=tq.shift(),c=CARDS[id];tOn=1;$('toast').innerHTML=`<img src="${icon(id)}" alt=""><span>${c.y?`<b>${c.n} = ${c.t}</b>${c.y}`:`<b>${l}: ${c.n}</b>${c.t===c.n?'':c.t+' · '}${c.d.split('. ')[0].replace(/\.$/,'')}.`}</span>`;$('toast').onclick=()=>openCard(id);$('toast').classList.add('on');sfx.card();let tm;const off=()=>{clearTimeout(tm);tCut=null;$('toast').classList.remove('on');setTimeout(()=>{tOn=0;nextToast()},300)};tCut=c.y?null:off;tm=setTimeout(off,c.y?4500:tq.length>2?2200:3400)}

// ───────── 웨이브
function nextWave(){
 if(!demo)keepRun();
 G.w++;const w=G.w,k=w%4,r=(w/4|0)%5;
 if(k===0){G.r=r;paintBg();learn('r'+r);const n=UNLOCK[r];if(n&&!G.pool.includes(n)){G.pool.push(n);const f=free();if(f>=0){put(n,2,f);learn(n)}}}
 const [a,b]=REG[r].m,pv=r?REG[r-1].m:[a,b],q=[],add=(t,n)=>{n=t==='n1'?n*2:t==='timeout'?Math.ceil(n*.6):n;for(let i=0;i<n;i++)q.push(t)},x=(w/7|0);
 if(k===0)add(a,8+x);if(k===1){add(a,6+x);add(b,6)}if(k===2){add(a,6);add(b,7+x);add(pickOf(pv),4)}if(k===3){add(a,6);add(b,5)}
 if(G.c)for(let i=0;i<4;i++)add(pickOf(REG.flatMap(x=>x.m)),1);
 {const c=M('cnt'),n=Math.round(q.length*c);if(c<1)while(q.length>n)q.splice(R()*q.length|0,1);else while(q.length<n)q.push(pickOf(q))}
 for(let i=q.length;i-->1;){const j=R()*(i+1)|0;[q[i],q[j]]=[q[j],q[i]]}
 if(k===3){q.splice(4,0,REG[r].boss);if(G.c>1)q.push(REG[(r+1+(R()*4|0))%5].boss)}
 G.q=q;G.qt=w?1.6:.6;G.gap=Math.max(.42,1-.02*w)*(q.length>16?.65:1);G.live=true;
 for(let i=0;i<up('cicd');i++)summon(true);
 banner(k===3?CARDS[REG[r].boss].n:k===0?CARDS['r'+r].n:'웨이브 '+(w+1),k===3?'보스가 다가와요':k===0?CARDS['r'+r].t:'');if(k===3)sfx.boss();
 intel(q);hud()}
let ban=null;const banner=(a,b)=>ban={a,b,t:2};
function intel(q){const u=[...new Set(q)];$('intel').innerHTML='<b>2배 약점</b>'+u.map(t=>`<span><img src="${icon(t)}" alt="">${CARDS[t].n} ← <img src="${icon(CARDS[t].weak)}" alt="">${CARDS[CARDS[t].weak].n.split(' ')[0]}</span>`).join('')}
const free=()=>{const f=G.un.map((u,i)=>u?-1:i).filter(i=>i>=0);
 // 가장자리(길과 가까운 칸) 우선
 const edge=f.filter(i=>i<5||i>14||i%5===0||i%5===4);return f.length?pickOf(edge.length?edge:f):-1};
function summon(gift){
 const i=free();if(i<0){if(!gift){float(180,200,'자리가 없어요. 합쳐 보세요!','#fff',14);sfx.no()}return}
 if(!gift){const c=cost();if(G.tok<c){sfx.no();return}G.tok-=c;G.sum++;learn('npm')}
 const l=R(),luck=l<.03?3:l<.14?2:1,tier=luck+base(G.c)-1,t=pickOf(G.pool);put(t,tier,i);learn(t);const [x,y]=cellXY(i);burst(x,y-14,U[t].col,14);ring(x,y-14,U[t].col);if(luck>1){float(x,y-44,'★ +'+(luck-1)+' 행운!','#ffd23f',15);luck>2?sfx.jack():sfx.merge()}else sfx.sum();
 if(G.tut===1)tut(2);hud()}
function merge(a,b,keep){ // a: 끌어온 쪽, b: 놓인 쪽
 const j=R()<.08+.12*up('refactor')+(hero('spag')?.05:0)&&b.tier<MAXT-1,t=keep||b.t,i=b.i;G.un[a.i]=null;const o=b.tier,n=put(t,Math.min(MAXT,b.tier+(j?2:1)),i);if(ver(n.tier)>ver(o)){banner('v'+ver(n.tier)+'.0 버전업!',CARDS[t].n);learn('major');sfx.jack();G.flash=.6}n.pop=1.6;learn('merge');
 const [x,y]=cellXY(i);burst(x,y-16,U[t].col,28);burst(x,y-16,'#fff',12);ring(x,y-16,'#fff');G.shake=5;G.stop=.06;
 if(j){float(x,y-50,'클린 머지! 2단계 상승','#ffd23f',16);sfx.jack();G.flash=.5}else sfx.merge();if(G.tut===2||G.tut===1)tut(3);hud()}

// ───────── 전투
const burst=(x,y,c,n)=>{for(let i=0;i<n;i++){const a=R()*6.28,v=rnd(30,130);G.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,l:rnd(.25,.6),c,s:rnd(2,5)|0})}if(G.fx.length>420)G.fx.splice(0,G.fx.length-420)};
const ring=(x,y,c,r=34)=>G.fx.push({ring:1,x,y,c,l:.3,m:.3,r});
const float=(x,y,s,c,z=12)=>{G.tx.push({x,y,s,c,z,l:.8,vy:-34});if(G.tx.length>50)G.tx.shift()};
const near=(u,f)=>{let n=0;for(const v of G.un)if(v&&v!==u&&Math.abs(v.i%5-u.i%5)+Math.abs((v.i/5|0)-(u.i/5|0))===1&&f(v))n++;return n};
const exy=e=>{const p=pos(e.d),hor=Math.abs(p[2])>1;let o=e.off;if(e.t==='css')o=Math.sin(e.age*5)*13;return[p[0]+(hor?0:o),p[1]+(hor?o*.7:0)+9]};
function hurt(e,dmg,by,crit){
 if(e.dead)return;const b=E[e.t].boss,[x,y]=exy(e);
 if(e.t==='undef'&&by&&by!=='ts'&&by!=='fix'&&!HERO[by]&&R()<.28){float(x,y-30,'undefined! 빗나감','#d3dce8',11);return}
 const wk=by&&by!=='fix'&&(weakOf(e)===by||G.bf.weak>0);if(wk)dmg*=2;if(e.t==='cors'&&by!=='node'&&by!=='fix'&&!(G.bf.weak>0)){dmg*=.4;if(gate('sh'+e.age,500))float(x,y-60,'CORS! 방패에 막힘','#d3dce8',12)}
 if(b)dmg*=1+.3*up('monitor')+(hero('hat')?.15:0);
 e.hp-=dmg;e.fl=1;if(!b)e.kb=Math.min(6,e.kb+(crit?5:wk?2.5:1));
 if(crit||wk||R()<.45)float(x+rnd(-8,8),y-(b?56:32),Math.max(1,Math.round(dmg))+(crit?'!':''),crit?'#ff5a4d':wk?'#ffd23f':'#fff',crit?18:wk?15:11);
 burst(x,y-14,wk?'#ffd23f':'#fff',crit?9:wk?4:2);crit?sfx.crit():wk?sfx.weak():sfx.hit();if(crit){G.shake=Math.max(G.shake,3);G.stop=Math.max(G.stop,.025)}
 if(e.t==='e404'&&!e.ph&&e.hp<e.mx*.5&&e.hp>0){e.ph=1;burst(x,y-12,'#a57cf5',12);e.d=Math.min(LEN-60,e.d+75);float(x,y-34,'404! 순간이동','#e2d2ff',14)}
 if(e.t==='schema'){const p=Math.min(3,3-Math.ceil(e.hp/e.mx*4)+1);if(p>e.ph&&e.hp>0){e.ph=p;ring(x,y-30,'#2fcfa8',70);float(x,y-74,'마이그레이션! 약점 변경','#fff',14);sfx.conf();G.shake=6}}
 if(e.hp<=0)kill(e,x,y)}
function kill(e,x,y){
 e.dead=1;const b=E[e.t].boss,mini=E[e.t].mini;G.kills++;combo=comboT>0?combo+1:0;comboT=1.2;sfx.kill();
 burst(x,y-14,b?'#ffd23f':pickOf(['#ffd23f','#fff','#ff9a3c']),b?70:12);ring(x,y-14,'#fff',b?90:26);
 const t=Math.round((b?60+(G.m.bt||0):mini?0:e.t==="n1"?1:e.t==="key"?10:e.copy?1:3)*M('tok')*(1+(hero('pm')?.1:0)+(hero('bill')?.1:0))+R()*.98-.49)+up('webhook');G.tok+=t;if(t>3)float(x,y-18,'+'+t,'#ffe27a',12);
 if(!demo)learn(e.t);
 if(b&&!demo&&e.t===e.t)recruit(e.t);
 if(b){G.shake=14;G.stop=.22;G.flash=1;sfx.boom();if(e.t==='spag')for(let i=0;i<5;i++)mkE('noodle',Math.max(0,e.d-30+i*14))}
 hud()}
function fire(u){
 const s=U[u.t],[x,y]=cellXY(u.i),rg=s.rg*(1+.12*up('cdn')+(has('micro')?.1:0)+(hero('schema')?.06:0)),c=[];
 for(const e of G.en){if(e.dead)continue;const [a,b]=exy(e);if(Math.hypot(a-x,b-y)<rg)c.push(e)}
 if(!c.length)return false;c.sort((a,b)=>b.d-a.d);
 const crit=R()<(s.crit||.05)+.08*up('index')+(has('tsx')?.08:0)+(hero('pair')?.05:0),dmg=s.dmg*pw(u.tier)*(has('fullstack')?1.2:1)*(G.bf.atk>0?1+.5*hx('senior'):1)*(u.hero?hx(u.t):1)*(1+.25*near(u,v=>v.t==='docker'))*(crit?2.4:1);
 const shot=(e,k)=>G.pr.push({x,y:y-20,e,dmg:dmg*k,t:u.t,crit,ch:s.chain||0,tier:u.tier,hit:[]});
 shot(c[0],1);if(R()<.15*up('cache'))setTimeout(()=>G&&!c[0].dead&&shot(c[0],1),70);for(let i=1;i<=up('lb')&&c[i];i++)shot(c[i],.5);
 u.rec=1;u.dir=exy(c[0])[0]<x?-1:1;return true}
function land(p){
 const s=U[p.t],[x,y]=exy(p.e);
 if(s.splash){ring(x,y-10,s.col,s.splash);burst(x,y-10,s.col,10);for(const e of [...G.en]){const [a,b]=exy(e);if(Math.hypot(a-x,b-y)<s.splash)hurt(e,p.dmg*(e===p.e?1:.7),p.t,p.crit&&e===p.e)}}
 else hurt(p.e,p.dmg,p.t,p.crit);
 if(s.slow&&!E[p.e.t].boss)p.e.slow=s.slow;else if(s.slow)p.e.slow=.4;
 if(p.ch>0){p.hit.push(p.e);let n=null,m=75;for(const e of G.en){if(e.dead||p.hit.includes(e))continue;const [a,b]=exy(e),d=Math.hypot(a-x,b-y);if(d<m){m=d;n=e}}if(n)G.pr.push({...p,x,y:y-12,e:n,dmg:p.dmg*.75,ch:p.ch-1})}}
// 자동 배치: 구성이 바뀌면 전체 피해량이 가장 커지는 자리로 옮긴다. 직접 옮긴 동료(pin)는 건드리지 않는다
const PTS=Array.from({length:Math.floor(LEN/12)},(_,i)=>{const p=pos(i*12+6);return[p[0],p[1]+9]}),COV={};
const cover=(rg,i)=>{const k=Math.round(rg)*100+i;if(COV[k]===undefined){const [x,y]=cellXY(i);COV[k]=PTS.filter(p=>Math.hypot(p[0]-x,p[1]-y)<rg).length}return COV[k]};
function arrange(){const mul=1+.12*up('cdn')+(has('micro')?.1:0)+(hero('schema')?.06:0),un=G.un.slice(),val=G.un.map(u=>u?U[u.t].dmg/U[u.t].cd*pw(u.tier)*(U[u.t].splash?2.2:1)*(U[u.t].chain?2:1)*(u.t==='auth'?1.3:1):0),nb=i=>[i%5?i-1:-1,i%5<4?i+1:-1,i-5,i+5].filter(j=>j>=0&&j<20);
 const v=new Map(G.un.map((u,i)=>[u,val[i]])),one=i=>{const u=un[i];if(!u)return 0;let d=0,r=0;for(const j of nb(i)){const w=un[j];if(!w)continue;if(w.t==='docker')d++;if(w.t==='react')r++}return v.get(u)*cover(U[u.t].rg*mul,i)*(1+.25*d)*(u.t==='react'?1+.15*r:1)},total=()=>{let s=0;for(let i=0;i<20;i++)s+=one(i);return s};
 let best=total();const first=best;for(let n=0,go=true;go&&n<6;n++){go=false;for(let a=0;a<20;a++)for(let b=a+1;b<20;b++){if(!un[a]&&!un[b]||un[a]?.pin||un[b]?.pin)continue;[un[a],un[b]]=[un[b],un[a]];const t=total();if(t>best*1.0005){best=t;go=true}else[un[a],un[b]]=[un[b],un[a]]}}
 if(best<first*1.02)return;un.forEach((u,i)=>{if(u&&u.i!==i){const [x,y]=cellXY(u.i);u.fx=x;u.fy=y;u.sl=1;u.i=i}});G.un=un}
function placeTick(dt){if(demo||!S.place||drag||sel)return;const k=G.un.map(u=>u?u.t+(u.hero?'':u.tier):'').sort().join()+up('cdn');if(k!==G.pk){G.pk=k;G.pT=.45}else if(G.pT>0&&(G.pT-=dt)<=0)arrange()}
// CI/CD 모드: 0.5초에 한 가지씩, 반복 작업과 위급할 때 스킬만 대신한다
const autoOn=()=>S.open>0&&S.auto.on;
function autoTick(dt){if(demo||!autoOn()||drag)return;G.aT=(G.aT||0)-dt;G.aS=(G.aS||0)-dt;G.aN=(G.aN||0)-dt;
 if(S.auto.skill&&G.aS<=0&&G.en.length){const far=G.en.reduce((m,e)=>Math.max(m,e.d),0),rdy=k=>G.un.some(u=>u&&u.t===k)&&!(G.hcd[k]>0),h=Object.keys(HERO).find(k=>rdy(k)&&(k==='devops'?G.hp<G.max*.6:k==='pm'||k==='pair'?1:k==='cors'?far>LEN-110:far>LEN*.66));
  if(h){cast(h);G.aS=1.5}else if(far>LEN*.8&&!G.cdF){skill('F');G.aS=1.5}else if(far>LEN*.88&&!G.cdR){skill('R');G.aS=1.5}}
 if(G.aT>0)return;G.aT=.5;const u=G.un.filter(x=>x&&!x.hero&&x!==sel&&x.tier<MAXT);
 if(S.auto.merge){u.sort((a,b)=>a.tier-b.tier);for(let i=0;i<u.length;i++)for(let j=i+1;j<u.length&&u[j].tier===u[i].tier;j++)if(u[i].t===u[j].t)return merge(u[i],u[j])}
 if(S.auto.sum&&G.tok>=cost()){if(free()>=0)return summon();if(G.aN<=0){G.aN=20;say('자리가 꽉 찼어요. 서로 다른 동료 중 누구를 합칠지 직접 골라 주세요',6000)}}}
function autoUI(){const b=$('bAuto');b.setAttribute('aria-pressed',!!autoOn());b.classList.toggle('lk',!S.open)}
function autoToggle(){if(demo)return;if(!S.open){sfx.no();return say('스타트업을 깨면 CI/CD 모드(자동)가 열려요',4000)}S.auto.on=S.auto.on?0:1;save();autoUI();sfx.click();if(S.auto.on){learn('auto');hit('auto-on');say('CI/CD 모드 켜짐. 기술과 머지 충돌은 직접 골라 주세요',4000)}else say('CI/CD 모드 꺼짐',2000)}
function autoSet(){const o=[['sum','자동 소환'],['merge','같은 동료 자동 합치기'],['skill','위급할 때 스킬과 영웅 능력']];modal(`<div class="menu"><h2>CI/CD 모드 설정</h2><p style="margin:0">맡길 일을 고르세요. 스킬은 직접 알맞은 때에 쓰는 편이 더 강해요.</p>${o.map(([k,n])=>`<button class="btn ${S.auto[k]?'hot':''}" data-a="${k}" aria-pressed="${!!S.auto[k]}">${n}: ${S.auto[k]?'켜짐':'꺼짐'}</button>`).join('')}<button class="btn" data-a="x">완료</button></div>`,k=>{if(k==='x')return menu();S.auto[k]=S.auto[k]?0:1;save();autoSet()},'',80)}
function update(dt){
 autoTick(dt);placeTick(dt);
 G.t+=dt;comboT-=dt;
 if(G.live&&G.q.length&&(G.qt-=dt)<=0){const t=G.q.shift();mkE(t);G.qt=E[t].boss?2:G.gap;if(E[t].boss&&!demo){if(t===REG[G.r].boss)return bossPop(t);const b=G.en[G.en.length-1];b.hp=b.mx*=.5;sfx.boss();banner(CARDS[t].n,'보스가 하나 더 왔어요')}}
 if(G.rew>0)G.rew-=dt;
 for(const k in G.bf)G.bf[k]-=dt;for(const k in G.hcd)G.hcd[k]=Math.max(0,G.hcd[k]-dt);
 {let hi=0;for(const u of G.un)if(u&&u.hero)u.tier=Math.max(base(G.c),topTier()-1)+(hi++?.25:.5)}
 const many=G.en.length>=10?1+.35*up('scale'):1,as=(1+.15*up('async')+(has('caching')?.1:0)+(hero('ddos')?.06:0))*many*(G.m.as||1);combos();
 for(const u of G.un){if(!u)continue;if(u.sl>0)u.sl-=dt*4;u.pop=Math.max(0,u.pop-dt*4);u.rec=Math.max(0,u.rec-dt*7);if(drag&&drag.u===u)continue;u.cd-=dt*as*(u.t==='react'?1+.15*near(u,v=>v.t==='react'):1);if(u.cd<=0)u.cd=fire(u)?U[u.t].cd:.06}
 for(const p of G.pr){const [a,b]=exy(p.e),dx=a-p.x,dy=b-14-p.y,d=Math.hypot(dx,dy),v=420*dt;if(p.e.dead&&!U[p.t].splash){p.done=1;continue}if(d<=v){land(p);p.done=1}else{p.x+=dx/d*v;p.y+=dy/d*v;p.a=Math.atan2(dy,dx)}}
 G.pr=G.pr.filter(p=>!p.done);
 for(const e of [...G.en]){if(e.dead)continue;e.age+=dt;e.fl=Math.max(0,e.fl-dt*9);e.slow-=dt;
  if(G.rew>0)e.d=Math.max(0,e.d-300*dt);else{{const v=e.sp*(e.slow>0?.5:1)*(has('rls')?.92:1)*(G.bf.stop>0?0:G.bf.slow>0?.4:1);e.d+=Math.max(v*.45,v-e.kb*16)*dt}e.kb=Math.max(0,e.kb-dt*26)}
  if(e.d<0)e.d=0;
  if(e.cl>0&&(e.tm-=dt)<0){e.tm=3;e.cl--;const c=mkE(e.t,Math.max(0,e.d-16),.6);c.cl=0;c.copy=1;const [x,y]=exy(e);ring(x,y-12,'#ff7db8')}
  if(e.t==='leak'&&e.sk<2.2){const g=1+.07*dt;e.hp*=g;e.mx*=g;e.sk=Math.min(2.2,e.sk+dt*.05)}
  if(e.t==='ddos'&&(e.tm-=dt)<0){e.tm=2.6;for(let i=0;i<3;i++)mkE('bot',e.d+i*10)}
  if(e.t==='bill'&&(e.tm-=dt)<0){e.tm=1;if(G.tok>0){const n=Math.min(G.tok,5);G.tok-=n;const [x,y]=exy(e);float(x,y-70,'-'+n+' 토큰','#ff8a80',13);hud()}}
  if(e.d>=LEN){e.dead=1;const b=E[e.t].boss;if(G.bf.guard>0){ring(332-304,166,'#6fe0f5',50);float(60,150,'접근 차단!','#6fe0f5',14);sfx.no();continue}G.hp-=b?8:1;if(e.t==='key'){const n=Math.min(G.tok,25);G.tok-=n;float(60,170,'토큰 '+n+' 도난!','#ff8a80',14)}G.shake=9;G.flash=.4;G.bad=1;burst(28,166,'#f0483e',20);sfx.hurt();hud();
   if(G.hp<=0){G.killer=e.t==='noodle'?'spag':e.t==='bot'?'ddos':e.t;if(up('backup')&&!G.used){G.used=1;G.hp=6;G.en.forEach(e=>e.d=Math.max(0,e.d-300));float(180,190,'백업으로 부활!','#fff',18);sfx.jack();hud()}else return end(false)}}}
 G.en=G.en.filter(e=>!e.dead);
 if(!demo&&!G.tipF&&!G.cdF&&G.en.some(e=>e.d>560)){G.tipF=1;$('sFix').classList.add('call');say('적이 서버에 다가와요! 핫픽스를 누르면 맨 앞 5마리에게 큰 피해를 줘요',7000)}
 if(!demo&&G.tipF&&!G.tipR&&!G.cdR&&G.en.some(e=>e.d>820)){G.tipR=1;$('sRoll').classList.add('call');say('위험해요! 롤백을 누르면 모든 적이 왔던 길로 물러나요',7000)}
 G.cdR=Math.max(0,G.cdR-dt);G.cdF=Math.max(0,G.cdF-dt);
 if(G.live&&!G.q.length&&!G.en.length){G.live=false;G.wait=1;G.tok+=20+G.w*2;hud()}
 if(!G.live&&G.wait>0&&(G.wait-=dt)<=0)cleared()}
function fxUp(dt){for(const p of G.fx){p.l-=dt;if(!p.ring){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt}}G.fx=G.fx.filter(p=>p.l>0);for(const t of G.tx){t.l-=dt;t.y+=t.vy*dt;t.vy*=.94}G.tx=G.tx.filter(t=>t.l>0);G.shake=Math.max(0,G.shake-dt*30);G.flash=Math.max(0,G.flash-dt*3);if(ban&&(ban.t-=dt)<0)ban=null}

// ───────── 그리기
function txt(s,x,y,z,c,al='center'){X.font=`700 ${z}px Galmuri,sans-serif`;X.textAlign=al;X.lineJoin='round';X.lineWidth=Math.max(3,z*.28);X.strokeStyle='#1b1d2e';X.strokeText(s,x,y);X.fillStyle=c;X.fillText(s,x,y)}
function draw(){
 X.setTransform(1,0,0,1,0,0);X.imageSmoothingEnabled=false;
 const sh=calm?0:G.shake,k=sc*DPR;X.drawImage(bg,rnd(-sh,sh)*DPR*.6,rnd(-sh,sh)*DPR*.6);
 X.setTransform(k,0,0,k,(ox+rnd(-sh,sh)*.5)*k,(oy+rnd(-sh,sh)*.5)*k);
 const t=G.t;
 if(drag&&drag.mv)for(let i=0;i<20;i++){const u=G.un[i],x=CX+CW*(i%5),y=CY+CH*(i/5|0)-4;if(i===drag.over||(u&&u!==drag.u&&u.tier===drag.u.tier&&u.tier<MAXT)){X.fillStyle=u&&u!==drag.u&&u.tier===drag.u.tier?(u.t===drag.u.t?'rgba(95,224,138,.6)':'rgba(255,154,60,.45)'):'rgba(255,255,255,.55)';X.fillRect(x+2,y+2,CW-4,CH-4)}}
 const su=drag?drag.u:sel;if(su&&G.un.includes(su)){const [x,y]=drag&&drag.mv?[drag.x,drag.y+16]:cellXY(su.i);X.beginPath();X.arc(x,y,U[su.t].rg*(1+.12*up('cdn')),0,7);X.fillStyle='rgba(255,255,255,.16)';X.fill();X.strokeStyle='#fff';X.lineWidth=1.5;X.setLineDash([6,5]);X.stroke();X.setLineDash([])}
 const L=[];
 L.push([72,()=>spr(X,'portal',28,72,2.4)]);
 L.push([190,()=>{X.fillStyle='rgba(30,20,70,.25)';X.beginPath();X.ellipse(28,186,24,8,0,0,7);X.fill();const h=G.bad&&G.flash>0?1:0;spr(X,'server',28,190,2.7,1+Math.sin(t*3)*.015,1-Math.sin(t*3)*.02,h);if(G.hp<8&&t%.6<.3)txt('!',28,136,18,'#ff5a4d')}]);
 for(const u of G.un){if(!u)continue;const dr=drag&&drag.mv&&drag.u===u,[cx,cy]=cellXY(u.i),k=u.sl>0?u.sl**2:0,[x,y]=dr?[drag.x,drag.y+16]:[cx+(u.fx-cx)*k||cx,cy+(u.fy-cy)*k||cy];L.push([dr?999:y,()=>{
  X.fillStyle='rgba(30,20,70,.25)';X.beginPath();X.ellipse(x,y,15,5,0,0,7);X.fill();
  const b=Math.sin(t*4+u.i)*.035,po=u.pop*.35,rc=u.rec*.14;if(u.tier>=4){X.strokeStyle=U[u.t].col;X.lineWidth=2;X.beginPath();X.ellipse(x,y,17+Math.sin(t*5)*2,7,0,0,7);X.stroke()}
  if(u.hero){const g=.5+Math.sin(t*4)*.2;X.fillStyle=`rgba(255,210,63,${g})`;X.beginPath();X.ellipse(x,y,20,8,0,0,7);X.fill()}
  spr(X,u.t,x+(u.dir||1)*u.rec*4,y+1-(dr?6:0)-u.pop*10,2.15+Math.min(6,u.tier)*.07,1-b+rc+po,1+b-rc+po,u.pop>.6?.8:0);
  if(u.hero){txt((G.hcd[u.t]||0)>0?'영웅':'준비!',x,y+9,9,'#ffd23f');return}
  const n=star(u.tier),vv=ver(u.tier);if(vv>1)txt('v'+vv,x+15,y-30,10,['#ffd23f','#6fe0f5','#ffb3f0','#7fe9a0'][vv%4]);const cl=['','#fff','#7fe9a0','#6fe0f5','#ffb3f0','#ffd23f','#ff8a5c'][n];for(let i=0;i<n;i++){const a=x-(n-1)*3.2+i*6.4;X.fillStyle='#1b1d2e';X.fillRect(a-3.2,y+1,6.4,6.4);X.fillStyle=cl;X.fillRect(a-1.9,y+2.3,3.8,3.8)}}])}
 for(const e of G.en){const [x,y]=exy(e),b=E[e.t].boss,z=(b?4.1:E[e.t].mini||e.copy||e.t==='n1'?1.5:2)*e.sk**.5;L.push([y,()=>{
  const j=Math.abs(Math.sin(e.age*(b?4:8)))*(b?4:4),q=Math.sin(e.age*(b?8:16))*.06;X.fillStyle='rgba(30,20,70,.25)';X.beginPath();X.ellipse(x,y,z*7,z*2.3,0,0,7);X.fill();
  spr(X,e.t,x,y-j,z,1+q+e.fl*.12,1-q-e.fl*.1,e.fl*.9,e.t==='undef'?.78:1);if(e.slow>0){X.fillStyle='rgba(255,210,63,.45)';X.fillRect(x-z*6,y-3,z*12,4)}
  if(e.hp<e.mx||b){const w=b?70:24,h=b?6:3,yy=y-z*17-(b?6:3)-j;X.fillStyle='#1b1d2e';X.fillRect(x-w/2-1,yy-1,w+2,h+2);X.fillStyle=b?'#ff5a4d':'#7fe96a';X.fillRect(x-w/2,yy,w*Math.max(0,e.hp/e.mx),h);if(b){X.fillStyle='#fff';X.fillRect(x+w/2+3,yy-8,20,20);X.drawImage(SPR[weakOf(e)].c,x+w/2+4,yy-7,18,18)}}}])}
 L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
 for(const p of G.pr){const c=U[p.t].col,z=4+Math.min(6,p.tier);X.save();X.translate(p.x,p.y);X.rotate(p.t==='react'||p.t==='redis'?t*22:(p.a||0));X.fillStyle='#1b1d2e';
  if(p.t==='node'||p.t==='ts'){X.fillRect(-z*1.6-1,-3,z*3.2+2,6);X.fillStyle=c;X.fillRect(-z*1.6,-2,z*3.2,4);X.fillStyle='#fff';X.fillRect(z*.8,-2,z*.8,4)}
  else if(p.t==='redis'||p.t==='react'){X.fillRect(-z-1,-2.5,z*2+2,5);X.fillRect(-2.5,-z-1,5,z*2+2);X.fillStyle=c;X.fillRect(-z,-1.5,z*2,3);X.fillRect(-1.5,-z,3,z*2)}
  else{X.fillRect(-z-1,-z-1,z*2+2,z*2+2);X.fillStyle=c;X.fillRect(-z,-z,z*2,z*2);X.fillStyle='#fff';X.fillRect(-z+1,-z+1,z*.8,z*.8)}X.restore()}
 for(const p of G.fx){if(p.ring){const q=1-p.l/p.m;X.strokeStyle=p.c;X.globalAlpha=1-q;X.lineWidth=5*(1-q)+1;X.beginPath();X.ellipse(p.x,p.y,p.r*q,p.r*q*.8,0,0,7);X.stroke();X.globalAlpha=1}else{X.fillStyle=p.c;X.fillRect(p.x|0,p.y|0,p.s,p.s)}}
 for(const f of G.tx)txt(f.s,Math.max(30,Math.min(W-30,f.x)),f.y,f.z*(f.l>.7?1.3:1),f.c);
 if(combo>=6&&comboT>0&&!demo)txt(combo+' 연속 해결',180,28,15,'#ffd23f');
 if(!demo&&G.co.length)txt(G.co.map(k=>CARDS[k].n).join(' + '),180,331,11,'#b9f5c4');
 if(ban&&!demo){const a=ban.t>1.8?(2-ban.t)*5:1;X.globalAlpha=Math.min(1,ban.t*3);txt(ban.a,180,190+(1-a)*-30,30,'#fff');if(ban.b)txt(ban.b,180,216,16,'#ffd23f');X.globalAlpha=1}
 if(G.flash>0&&!calm){X.setTransform(1,0,0,1,0,0);X.fillStyle=G.bad?'#f0483e':'#fff';X.globalAlpha=Math.min(.45,G.flash*.45);X.fillRect(0,0,cv.width,cv.height);X.globalAlpha=1}else G.bad=0}

// ───────── 입력
let drag=null,sel=null;
const pt=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)/sc-ox,(e.clientY-b.top)/sc-oy]};
const cellAt=(x,y)=>{const c=Math.floor((x-CX)/CW),r=Math.floor((y-CY+4)/CH);return c<0||c>4||r<0||r>3?-1:r*5+c};
cv.onpointerdown=e=>{if(paused||demo)return;audio();const [x,y]=pt(e),i=cellAt(x,y),u=i>=0&&G.un[i];if(u){if(sel&&sel!==u&&G.un.includes(sel)&&sel.tier===u.tier&&sel.tier<MAXT){const s=sel;sel=null;join(s,u);return}drag={u,x,y,sx:x,sy:y,over:i};try{cv.setPointerCapture(e.pointerId)}catch(_){}return}
 if(i>=0&&sel&&G.un.includes(sel)){G.un[sel.i]=null;sel.i=i;sel.pin=1;G.un[i]=sel;sel=null;sfx.click();return}
 let b=null,m=34;for(const n of G.en){const [a,c]=exy(n),d=Math.hypot(a-x,c-14-y);if(d<m){m=d;b=n}}if(b){learn('log');float(x,y-16,'console.log 콕!','#6fe0f5',12);ring(x,y,'#6fe0f5',18);hurt(b,5*scale()**.92,'fix')}else sel=null};
cv.onpointermove=e=>{if(!drag)return;const [x,y]=pt(e);drag.x=x;drag.y=y;if(Math.hypot(x-drag.sx,y-drag.sy)>7)drag.mv=1;drag.over=cellAt(x,y)};
cv.onpointerup=()=>{if(!drag)return;const {u,over:i,mv}=drag;drag=null;if(!G.un.includes(u))return;if(!mv){sel=sel===u?null:u;sfx.click();if(sel){if(u.hero){say(`${CARDS[u.t].n}: ${CARDS[u.t].sk}, ${hfx(u.t)}`,5000);return}const m=Object.keys(CARDS).filter(k=>CARDS[k].weak===u.t&&S.k[k]).map(k=>CARDS[k].n);say(`${CARDS[u.t].n}: ${CARDS[u.t].role}${m.length?' · '+m.join(', ')+'에게 2배':''}`,5000)}return}
 sel=null;if(i<0||i===u.i)return;const v=G.un[i];if(v&&v.tier===u.tier&&u.tier<MAXT)return join(u,v);G.un[u.i]=v;if(v){v.i=u.i;v.pop=.5}u.i=i;G.un[i]=u;u.pop=.5;sfx.click();if(S.place){u.pin=1;if(!G.pinMsg){G.pinMsg=1;say('직접 옮긴 동료는 그 자리를 지켜요. 나머지는 자동으로 배치돼요',4500)}}};
cv.onpointercancel=()=>drag=null;
function join(a,b){if(a.t===b.t)return merge(a,b);
 learn('conflict',true);paused=true;sfx.conf();const o=u=>`<img src="${icon(u.t)}" alt="">${CARDS[u.t].n}<small>${CARDS[u.t].role}</small>`;
 modal(`<div class="conf"><h2>머지 충돌! 누구를 남길까요?</h2><p style="margin:0">서로 다른 동료를 합치면 한 명만 남고, 한 단계 강해져요.</p><pre>&lt;&lt;&lt;&lt;&lt;&lt;&lt; 현재\n  ${CARDS[b.t].n}\n=======\n  ${CARDS[a.t].n}\n&gt;&gt;&gt;&gt;&gt;&gt;&gt; 들어온 변경</pre><div class="two"><button class="btn" data-a="b">${o(b)}</button><button class="btn" data-a="a">${o(a)}</button></div><button class="btn" data-a="x">합치지 않기</button></div>`,k=>{paused=false;if(k!=='x')merge(a,b,k==='a'?a.t:b.t)})}
function skill(k){if(paused||demo)return;if(k==='R'){if(G.cdR>0||!G.en.length)return sfx.no();G.tipR=1;$('sRoll').classList.remove('call');G.cdR=G.mR;G.rew=.75;learn('rollback');sfx.roll();G.en.forEach(e=>{const [x,y]=exy(e);ring(x,y-12,'#6fe0f5')});float(180,200,'롤백! 적 후퇴','#6fe0f5',22)}
 else{if(G.cdF>0||!G.en.length)return sfx.no();G.tipF=1;$('sFix').classList.remove('call');G.cdF=G.mF;learn('hotfix');sfx.boom();G.shake=12;G.stop=.1;G.flash=.7;[...G.en].sort((a,b)=>b.d-a.d).slice(0,5).forEach(e=>{const [x,y]=exy(e);ring(x,y-12,'#ff9a3c',56);burst(x,y-12,'#ff9a3c',22);hurt(e,E[e.t].boss?e.mx*.09+30:e.mx*.7+10,'fix',true)})}}

// ───────── 영웅
const NEED=[0,3,8,15,25];
function addHero(k){const was=hlv(k);S.hp[k]=(S.hp[k]||0)+1;const n=S.hp[k];if(!was)S.heroes[k]=1;else if(GACHA.includes(k))S.heroes[k]=Math.min(5,was+1);else S.heroes[k]=NEED.filter(x=>n>=Math.max(1,x)).length||1;if(!S.pick.includes(k)&&S.pick.length<slots()&&!was)S.pick.push(k);save();return[was,S.heroes[k]]}
function recruit(k){const [a,b]=addHero(k);if(!a){G.rec=k;float(180,150,CARDS[k].n+' 영입!','#ffd23f',20);sfx.jack();tq.unshift([k,'영웅 영입'])}else if(b>a)float(180,150,CARDS[k].n+' 레벨 '+b,'#ffd23f',18)}
const hname=k=>CARDS[k].n,hfx=k=>CARDS[k].hfx||CARDS[k].fx;
function heroBar(){autoUI();const hs=demo?[]:G.un.filter(u=>u&&u.hero).map(u=>u.t),b=$('heroes');b.hidden=!hs.length;b.innerHTML=hs.map((k,i)=>`<button data-h="${k}" title="${hfx(k)}"><i></i><img src="${icon(k)}" alt=""><span>${CARDS[k].sk}<small>${hname(k)}</small></span></button>`).join('');b.querySelectorAll('button').forEach(x=>x.onclick=()=>cast(x.dataset.h));resize()}
function cast(k){if(paused||demo)return;const u=G.un.find(u=>u&&u.t===k);if(!u||G.hcd[k]>0||(!G.en.length&&!['devops','pm','pair'].includes(k)))return sfx.no();
 const x=hx(k),big=c=>{banner(CARDS[k].sk+'!',hfx(k));const [a,b]=cellXY(u.i);ring(a,b-16,c,120);burst(a,b-16,c,40);G.shake=8;G.flash=.4;u.pop=1.6};G.hcd[k]=HERO[k]*(hero('devops')?.88:1);hit('hero-skill');learn(k,true);
 ({senior(){G.bf.atk=10;big('#ffd23f');sfx.jack()},hat(){G.bf.weak=8*x;big('#fff');sfx.siren()},qa(){G.bf.stop=4*x;big('#2fcfa8');sfx.roll()},devops(){big('#ff9a3c');heal(Math.round(4*x));sfx.jack()},pm(){big('#ff7db8');gain(Math.round((45+G.w*5)*x));sfx.jack()},pair(){big('#2fcfa8');for(let i=0;i<(x>=1.6?2:1);i++)lvUp(weakest())},
 spag(){G.bf.slow=6*x;big('#ffd23f');sfx.roll()},cors(){G.bf.guard=7*x;big('#6fe0f5');sfx.conf()},
 ddos(){big('#f0483e');const d=U.ddos.dmg*pw(u.tier)*2.2*x;for(let i=0;i<30;i++)setTimeout(()=>{const l=G&&G.en.filter(e=>!e.dead);if(!l||!l.length)return;const [a,b]=cellXY(u.i);G.pr.push({x:a+rnd(-20,20),y:b-30,e:pickOf(l),dmg:d,t:'ddos',crit:R()<.1,ch:0,tier:3,hit:[]})},i*70/speed)},
 schema(){big('#ff9a3c');sfx.boom();[...G.en].forEach(e=>{const [a,b]=exy(e);ring(a,b-12,'#ff9a3c',50);burst(a,b-12,'#ff5a4d',10);hurt(e,e.mx*(E[e.t].boss?.1:.35)*x,'fix',true)})},
 bill(){const t=Math.floor(G.tok*.3);G.tok-=t;big('#ffd23f');sfx.boom();const d=U.bill.dmg*pw(u.tier)*(4+t/12)*x;[...G.en].sort((a,b)=>b.d-a.d).slice(0,4).forEach(e=>{const [a,b]=exy(e);ring(a,b-12,'#ffd23f',70);burst(a,b-12,'#ffd23f',26);hurt(e,d,'fix',true)});hud()}})[k]()}
function heroUI(){const own=k=>hlv(k),n=slots(),free=S.freeDraw>0,can=free||S.commits>=DRAW,left=GACHA.some(k=>hlv(k)<5);S.pick=S.pick.filter(own).slice(0,n);
 modal(`<h2>영웅</h2><p style="margin:0">한 판에 ${n}명까지 데려갈 수 있어요${n<2?'. 스타트업을 깨면 2명':''}. 영웅은 합칠 수 없지만, 가장 강한 동료를 따라 함께 강해져요.</p><div class="row" style="margin-top:12px">${left?`<button class="btn hot" data-a="draw" ${can?'':'disabled'}>영웅 뽑기 (${free?'무료':DRAW+' 커밋'})</button>`:''}<button class="btn" data-a="x">완료</button></div><p style="margin:8px 0 0;font-size:14px">보유 커밋 ${S.commits}개. 이미 있는 영웅이 나오면 레벨이 올라 능력이 20% 강해져요.</p><div class="hs">${Object.keys(HERO).map(k=>{const c=CARDS[k],o=own(k);return `<button data-a="${k}" class="${o?'':'no'}" ${o?`aria-pressed="${S.pick.includes(k)}"`:'disabled'}><img src="${icon(k)}" alt=""><b>${o?c.n+' Lv.'+o:c.n}</b>${o?`<em>${c.sk}</em>${hfx(k)}<br>항상: ${c.ps}`:`<em>${c.sk}</em>${c.k==='boss'?'이 보스를 이기면 영입':'뽑기로 만날 수 있어요'}`}</button>`}).join('')}</div>`,k=>{if(k==='x')return homeUI();if(k==='draw')return pull();if(S.pick.includes(k))S.pick=S.pick.filter(x=>x!==k);else{S.pick.push(k);if(S.pick.length>n)S.pick.shift()}save();heroUI()},'',120)}
function pull(){if(S.freeDraw>0)S.freeDraw--;else S.commits-=DRAW;const fresh=GACHA.filter(k=>!hlv(k)),pool=GACHA.filter(k=>hlv(k)<5),k=fresh.length&&R()<.7?pickOf(fresh):pickOf(pool),[a,b]=addHero(k),c=CARDS[k];learn(k,true);hit('draw');sfx.jack();sfx.boom();
 modal(`<div class="draw"><h2>${a?'레벨 '+b+'!':'새 영웅 합류!'}</h2><img src="${icon(k)}" alt=""><h2>${c.n}</h2><p>${c.t}<br>${c.d}</p><p><b>${c.sk}</b>: ${c.fx}<br><b>항상</b>: ${c.ps}</p><button class="btn hot" data-a="ok">좋아요</button></div>`,()=>heroUI())}

// ───────── 화면(UI)
function hud(){if(!G)return;const p=Math.max(0,G.hp);$('hp').textContent=p+' / '+G.max;const b=$('bar').firstChild;b.style.width=p/G.max*100+'%';b.style.background=p<8?'#ff5a4d':'#5fe08a';$('wv').innerHTML=G.w<0?'':`${G.c?G.df.n:CARDS['r'+G.r].n}<br>웨이브 ${G.w+1} · ${Math.floor(G.tok)}토큰`;const c=cost();$('cost').textContent=`동료 소환 · ${c}토큰`;$('bSum').disabled=!demo&&G.tok<c}
function cds(){for(const b of $('heroes').children){const k=b.dataset.h,c=G.hcd[k]||0;b.firstChild.style.width=c/HERO[k]*100+'%';b.classList.toggle('rdy',!c);const t=c>0?Math.ceil(c)+'초':hname(k),s=b.querySelector('small');if(s.textContent!==t)s.textContent=t}for(const [k,b,t,m,l] of [['cdR','sRoll','tRoll',G.mR,'적 되돌리기'],['cdF','sFix','tFix',G.mF,'긴급 공격']]){$(b).firstChild.style.width=G[k]/m*100+'%';const s=G[k]>0?Math.ceil(G[k])+'초':l;if($(t).textContent!==s)$(t).textContent=s}}
function modal(h,cb,cls='',lock=350){const t0=performance.now();$('modal').className='ov '+cls;$('mb').innerHTML=h;$('mb').scrollTop=0;$('modal').hidden=false;$('mb').querySelectorAll('[data-a]').forEach(b=>b.onclick=e=>{if(e.isTrusted&&performance.now()-t0<lock)return;audio();$('modal').hidden=true;sfx.click();cb(b.dataset.a)});$('mb').querySelector('button')?.focus({preventScroll:true})}
let sayT=0;const say=(s,ms)=>{clearTimeout(sayT);$('hint').hidden=false;$('hint').textContent=s;sayT=setTimeout(()=>{$('hint').hidden=true},ms)};
function tut(n){clearTimeout(sayT);G.tut=n;const m=['','npm install을 눌러 동료를 소환하세요','같은 동료끼리 끌어다 겹치면 머지(합치기)! 더 강해져요','맨 위 2배 약점에서 이번 적에게 강한 동료를 확인하세요. 동료를 누르면 역할이 나와요'][n];$('hint').hidden=!m;$('hint').textContent=m||'';if(n===3)setTimeout(()=>G&&G.tut===3&&tut(4),6000)}
// 보스 경고: 게임을 멈추고, 사이렌과 심장 소리가 닫을 때까지 이어진다
function bossPop(t){const c=CARDS[t],w=CARDS[c.weak];paused=true;drag=null;sel=null;sfx.siren();if(mus)mus.gain.value=.05;const beat=setInterval(()=>{if(!document.hidden)sfx.beat()},900);
 modal(`<div class="tape"></div><div class="bhead"><img src="${icon(t)}" alt=""><div><strong>보스 경보</strong><h2>${c.n}</h2><span>${c.t}</span></div></div><div class="btxt"><p class="lead">${c.d}</p><div class="tip"><img src="${icon(c.weak)}" alt=""><p><b>공략: ${t==='schema'?'약점이 계속 바뀜':w.n+'가 2배 피해'}</b><br>${c.tip}</p></div><h3>이런 일이 생겨요</h3><p>${c.story}</p><h3>개발자는 이렇게 막아요</h3><p>${c.fix}</p></div><button class="btn red" data-a="fight">다 읽었어요, 맞서기</button><div class="tape"></div>`,()=>{clearInterval(beat);if(mus)mus.gain.value=.2;$('modal').className='ov';paused=false;G.shake=12;sfx.boom();banner(c.n,'전투 시작')},'boss',900)}
function cleared(){
 if([5,10,15].includes(G.w+1))hit('wave-'+(G.w+1));
 if(G.w===WAVES-1&&!G.end)return end(true);
 const y=dkey();if((S.days[y]||0)<G.w+1){S.days[y]=G.w+1;save()}
 G.m={};
 paused=true;drag=null;sel=null;sfx.win();const pool=Object.keys(CARDS).filter(k=>CARDS[k].k==='up'&&k!=='x'&&!(CARDS[k].once&&G.up[k])&&up(k)<4),c=[];while(c.length<3&&pool.length)c.push(pool.splice(R()*pool.length|0,1)[0]);if(!c.length){G.tok+=60;paused=false;return after()}
 modal(`<h2>웨이브 ${G.w+1} 해결!</h2><p>도입할 기술을 하나 고르면 팀이 바로 강해져요.</p><div class="pick">${c.map(k=>`<button data-a="${k}"><b>${CARDS[k].n}${up(k)?' '+(up(k)+1)+'단계':''}</b><em>${CARDS[k].fx}</em><span>${CARDS[k].d}</span></button>`).join('')}</div>`,k=>{G.up[k]=up(k)+1;learn(k,true);after()})}
function end(win){
 paused=true;hit(win?'clear':'finish');G.end=1;S.run=null;const got=pay(win),news=[];if(!G.daily){const t=[G.c,G.w+1];if(t[0]>S.top[0]||t[0]===S.top[0]&&t[1]>S.top[1])S.top=t}
 if(!win&&!G.daily&&S.cp){S.cp.tries++;S.run=JSON.parse(JSON.stringify(S.cp));S.run.paid=Math.max(S.run.paid||0,G.paid);S.run.tok+=30*S.cp.tries;news.push('팀은 그대로예요. '+(S.cp.w+2)+'웨이브부터 다시 도전할 수 있어요. 재도전할수록 적은 약해지고 토큰을 더 받아요')}
 if(win){if(!G.daily){keepTeam(G.c+1);S.cp=null;S.diff=G.c+1;news.push('팀 그대로 '+comp(G.c+1).n+'에 도전할 수 있어요');if(!S.open)news.push('CI/CD 모드(자동)가 열렸어요');if(S.open<=G.c)S.open=G.c+1;for(const k in S.heroes)if(S.pick.length<slots()&&!S.pick.includes(k))S.pick.push(k)}S.freeDraw++;news.push('영웅 뽑기 1회 무료');const g=[...new Set(G.un.filter(u=>u&&!u.hero).map(u=>u.t))].filter(t=>!S.gold[t]);g.forEach(t=>S.gold[t]=1);if(g.length)news.push('황금 카드 획득: '+g.map(t=>CARDS[t].n).join(', '))}if(G.bonus){news.push('오늘의 버그 보너스 커밋 +'+G.bonus);G.bonus=0}save();win?sfx.jack():sfx.over();const l=[...new Set(G.met)];S.last={w:G.w+1,kills:G.kills,win:!!win,n:l.length,killer:win?null:G.killer,diff:G.df.n,co:G.df.n,team:Object.values(G.un.filter(u=>u&&!u.hero).reduce((o,u)=>{if(!o[u.t]||o[u.t][1]<u.tier)o[u.t]=[u.t,u.tier];return o},{})).sort((a,b)=>b[1]-a[1])};save();
 modal(`<div class="end"><h2>${G.df.n} ${win?'배포 성공!':'서버가 멈췄습니다'}</h2><div class="big">웨이브 ${G.w+1}</div><p>버그 ${G.kills}개 해결, 최고 기록 ${comp(S.top[0]).n} 웨이브 ${S.top[1]||S.best}<br><b>커밋 +${got}</b> (보유 ${S.commits}개)${news.map(n=>'<br><b>'+n+'</b>').join('')}</p><div class="row">${win&&!G.daily?`<button class="btn hot" data-a="next">팀 그대로 ${comp(G.c+1).n}로</button>`:S.run?'<button class="btn hot" data-a="retry">팀 그대로 다시 도전</button>':`<button class="btn hot" data-a="re">다시 하기</button>`}<button class="btn" data-a="home">홈으로</button><button class="btn red" data-share>자랑하기</button></div><br><b>이번 판에서 만난 용어 ${l.length}개</b><div class="chips">${l.map(k=>`<button data-c="${k}">${CARDS[k].y?CARDS[k].n:CARDS[k].t}</button>`).join('')}</div></div>`,k=>{if(k==='next'){hit('next-company');start(false,G.c+1)}else if(k==='retry'){hit('retry');loadRun()}else if(k==='home')home();else start(G.daily)});
 $('mb').querySelector('[data-share]').onclick=()=>openShare(S,'rec');
 $('mb').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>openCard(b.dataset.c))}
document.querySelectorAll('#title [data-i]').forEach(i=>i.src=icon(i.dataset.i));
// 커밋 정산: 깬 웨이브 + 보스 3 + 클리어 15, 난이도 배율
function pay(win){const w=G.w+(win?1:0),n=Math.round((w+3*(w/4|0)+(w>=WAVES?15:0))*G.df.c),got=Math.max(0,n-G.paid);G.paid=Math.max(n,G.paid);S.commits+=got;S.best=Math.max(S.best,G.w+1);
 if(G.daily){const k=dkey(),o=S.daily.d===k?S.daily:{d:k,b:0,r:0};o.b=Math.max(o.b,G.w+1);if(w>=8&&!o.r){o.r=1;S.commits+=15;G.bonus=15}S.daily=o}save();return got}
// 이어하기: 웨이브가 시작될 때마다 판을 저장해 두고, 다시 켜면 그 웨이브의 처음부터 시작한다
const RUN=['c','tries','w','hp','max','tok','sum','up','m','r','pool','seen','used','kills','met','paid','end','daily','mR','mF','cdR','cdF','tipF','tipR'];
function keepRun(){const r={dk:dkey(),dd:DAILY.indexOf(G.d),un:G.un.map(u=>u&&[u.t,u.tier])};for(const k of RUN)r[k]=G[k];S.run=JSON.parse(JSON.stringify(r));if((G.w+1)%4===0&&!G.daily){const t=S.cp&&S.cp.c===G.c&&S.cp.w===G.w?S.cp.tries:0;S.cp=JSON.parse(JSON.stringify(r));S.cp.tries=t}save()}
function payRun(){const r=S.run;if(!r)return;const w=r.w+1,n=Math.round((w+3*(w/4|0)+(w>=WAVES?15:0))*comp(r.c).c);S.commits+=Math.max(0,n-(r.paid||0));S.best=Math.max(S.best,w);S.run=S.cp=null;save()}
function loadRun(){const r=S.run;hit('resume');enter();G=fresh();for(const k of RUN)if(r[k]!==undefined)G[k]=r[k];G.df=comp(G.c);G.d=DAILY[r.dd]||{};G.un=Array(20).fill(null);r.un.forEach((u,i)=>u&&(put(u[0],u[1],i)));G.tut=4;$('hint').hidden=true;paused=false;resize();nextWave();heroBar()}
function askStart(day){if(!S.run)return start(day);modal(`<h2>하던 판이 있어요</h2><p>웨이브 ${S.run.w+2}부터 이어서 할 수 있어요. 새로 시작하면 하던 판은 끝나고, 모은 커밋은 받아요.</p><div class="row"><button class="btn hot" data-a="go">이어하기</button><button class="btn" data-a="new">새로 시작</button></div>`,k=>k==='go'?loadRun():start(day))}
function enter(){document.body.classList.remove('intro');$('sRoll').classList.remove('call');$('sFix').classList.remove('call');demo=false;drag=sel=null;tq=[];combo=0;$('title').hidden=true;$('modal').hidden=true}
function home(){demo=true;drag=sel=null;tq=[];clearTimeout(sayT);$('hint').hidden=true;$('modal').hidden=true;$('sRoll').classList.remove('call');$('sFix').classList.remove('call');document.body.classList.add('intro');$('title').hidden=false;paused=true;demoOn();heroBar();resize();homeUI()}
function homeUI(){const c=[],wd=new Date().getDay(),n=14*7;for(let o=n-1-(6-wd);o>=-(6-wd);o--){const v=o<0?0:S.days[dkey(o)]||0;c.push(`<i class="${v?'l'+(v>=16?3:v>=8?2:1):''}${o===0?' now':''}"></i>`)}$('grass').innerHTML=c.join('');
 $('bGo').innerHTML=S.run?`이어하기<small>웨이브 ${S.run.w+2} · ${comp(S.run.c).n}</small>`:'게임 시작';$('bNew').hidden=!S.run;$('bGo').classList.toggle('wide',!!S.run);
 const s=streak();$('streak').innerHTML=`<b>${s?s+'일 연속 플레이':'오늘 첫 잔디를 심어 보세요'}</b><br>${s>1?'시작 토큰 +'+bonusTok():'이틀 연속이면 시작 토큰 보너스'}<br>커밋 ${S.commits}개`;
 $('lv').innerHTML=Array.from({length:Math.max(3,S.open+2)},(_,i)=>comp(i)).map((d,i)=>`<button data-l="${i}" aria-pressed="${S.diff===i}" ${i>S.open?'disabled':''}>${d.n}<br>${i>S.open?'앞 회사 클리어 시':i?'키운 팀으로 시작':'새 팀으로 시작'}</button>`).join('');$('lv').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});$('lv').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.diff=+b.dataset.l;save();sfx.click();homeUI()});
 const t=daily();$('today').textContent=`오늘의 버그: ${t.n}. ${t.s}${S.daily.d===dkey()?' (오늘 최고 웨이브 '+S.daily.b+')':''}`}
const bonusTok=()=>Math.min(30,Math.max(0,streak()-1)*5);
function openShop(){modal(`<h2>커밋 상점</h2><p>커밋은 작업을 저장한 기록이에요. 판이 끝날 때마다 쌓이고, 여기서 산 것은 영원히 남아요.<br><b>보유 커밋 ${S.commits}개</b></p><div class="shop">${Object.keys(CARDS).filter(k=>CARDS[k].k==='shop').map(k=>{const l=shop(k),c=PRICE[l];return `<button data-a="${k}" ${!c||S.commits<c?'disabled':''}><img src="${icon(k)}" alt=""><span><b>${CARDS[k].n} ${l}/3</b><br>${CARDS[k].fx}</span><b>${c?c+' 커밋':'완료'}</b></button>`}).join('')}</div><button class="btn hot" data-a="x">닫기</button>`,k=>{if(k==='x')return homeUI();S.commits-=PRICE[shop(k)];S.shop[k]=shop(k)+1;learn(k,true);save();sfx.jack();openShop()})}
// 돌발 이벤트
function event(){const ks=Object.keys(CARDS).filter(k=>CARDS[k].k==='event'&&!G.seen[k]&&(k!=='postm'||G.hp<G.max-4)&&(k!=='breaking'||G.un.filter(u=>u).length>3)),k=pickOf(ks.length?ks:['friday']),c=CARDS[k];G.seen[k]=1;learn(k,true);sfx.conf();
 const poor=k==='stackof'&&G.tok<40;
 modal(`<h2>돌발! ${c.n}</h2><p><b>${c.t}</b><br>${c.d}</p><div class="pick two"><button data-a="a" ${poor?'disabled':''}><b>${c.a[0]}</b><em>${c.a[1]}</em></button><button data-a="b"><b>${c.b[0]}</b><em>${c.b[1]}</em></button></div>`,x=>{EV[k][x]();hud();go()})}
const gain=n=>{G.tok+=n;float(180,200,'토큰 +'+n,'#ffe27a',18)},two=()=>{summon(true);summon(true)};
const EV={friday:{a(){G.m={bh:1.3,bt:130}},b(){heal(2)}},stackof:{a(){G.tok-=40;const k=pickOf(Object.keys(CARDS).filter(k=>CARDS[k].k==='up'&&!(CARDS[k].once&&G.up[k])&&up(k)<4));if(!k)return gain(80);G.up[k]=up(k)+1;learn(k);float(180,200,CARDS[k].n+' 획득!','#ffd23f',20)},b(){gain(25)}},debt:{a(){two();G.m={sp:1.2}},b(){lvUp(weakest())}},breaking:{a(){const l=G.un.filter(u=>u&&!u.hero).sort((a,b)=>a.tier-b.tier),out=l[0],up2=pickOf(l.slice(1).filter(u=>u.tier<MAXT));if(!up2)return gain(25);G.un[out.i]=null;const [x,y]=cellXY(out.i);burst(x,y-16,'#8492a8',24);lvUp(up2,2)},b(){gain(25)}},postm:{a(){heal(5)},b(){gain(45)}}};
function go(){paused=false;nextWave()}
function after(){const k=G.w%4;k===2?event():go()}
const hit=e=>window.labTrack?.(e);
// 팀 저장: 회사를 클리어한 순간의 동료와 기술. 다음 회사는 이 팀으로 시작한다
const power=un=>un.reduce((a,u)=>a+(u?pw(u[1]):0),0);
function keepTeam(c){const un=G.un.map(u=>u&&!u.hero?[u.t,u.tier]:null),o=S.teams[c];if(!o||power(un)>=power(o.un))S.teams[c]={un,up:{...G.up,backup:0}}}
// 예전 버전에서 클리어해 저장된 팀이 없으면 기본 팀을 준다
const stock=c=>{const b=base(c)-3,un=Array(20).fill(null);[['db',5],['node',5],['ts',5],['react',5],['redis',5],['auth',4],['docker',4],['node',4],['react',4],['ts',3],['redis',3],['db',4]].forEach(([t,n],i)=>un[[0,1,2,3,4,5,9,10,14,15,17,19][i]]=[t,n+b-1]);return{un,up:{async:2,index:2,cdn:1,cache:2,lb:2,test:2,monitor:1,scale:1,webhook:1}}};
function start(day,co){payRun();hit(day===true?'daily':'start');document.body.classList.remove('intro');$('sRoll').classList.remove('call');$('sFix').classList.remove('call');demo=false;drag=sel=null;tq=[];combo=0;G=fresh();G.daily=day===true;G.d=G.daily?daily():{};G.c=G.daily?0:co===undefined?S.diff:co;G.df=comp(G.c);G.max=G.hp=(G.d.max||20)+2*shop('scaleup');G.tok+=15*shop('seed')+bonusTok()+(G.d.st||0);const dv=S.pick.slice(0,slots()).includes('devops')?.88:1;G.mR=32*(1-.08*shop('cron'))*(G.d.cdm||1)*dv;G.mF=22*(1-.08*shop('cron'))*(G.d.cdm||1)*dv;S.runs++;if(G.c){const t=S.teams[G.c]||stock(G.c);G.up={...t.up};t.un.forEach((u,i)=>u&&put(u[0],u[1],i));G.pool=Object.keys(U).filter(k=>!HERO[k]);G.tut=4}else{put('react',1,6);put('react',1,8);put('ts',1,1)}if(G.d.mono){put('node',2,3);G.un[6].tier=G.un[8].tier=G.un[1].tier=2}[15,17,19].slice(0,shop('boiler')).forEach(i=>G.un[i]||put(pickOf(START),base(G.c),i));
 S.pick.filter(hlv).slice(0,slots()).forEach((k,j)=>{let i=[2,12][j];if(G.un[i])i=free();if(i<0){const w=weakest();i=w.i}put(k,base(G.c)+.5,i);learn(k,true)});if(hero('cors'))G.hp=G.max=G.max+2;learn('react');learn('ts');$('title').hidden=true;$('modal').hidden=true;paused=false;resize();learn('token',true);nextWave();G.c?tut(4):tut(1);heroBar()}
// 도감
let tab='all',back=null;
function openDex(){$('dex').hidden=false;if(back===null){back=paused;paused=true}dex();$('xDex').focus({preventScroll:true})}
function dex(){const ids=Object.keys(CARDS);$('cnt').textContent=`${ids.filter(k=>S.k[k]).length} / ${ids.length}장 수집, 황금 동료 ${Object.keys(S.gold).length} / 7`;
 $('tabs').innerHTML=[['all','전체'],...KINDS].map(([k,n])=>`<button data-t="${k}" aria-pressed="${tab===k}">${n}</button>`).join('');$('tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;dex()});
 $('grid').innerHTML=ids.filter(k=>tab==='all'||CARDS[k].k===tab).map(k=>{const c=CARDS[k],h=S.k[k];return h?`<button data-c="${k}" class="${S.gold[k]?'gold':''}"><img src="${icon(k)}" alt=""><b>${c.n}</b>${c.t===c.n?'':c.t}</button>`:`<button class="no" disabled><img src="${icon(k)}" alt=""><b>???</b>${KINDS.find(x=>x[0]===c.k)[1]}</button>`}).join('');
 $('grid').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>openCard(b.dataset.c))}
const fill=s=>s.replaceAll('{앱}',S.app.trim()||'[내 앱 이름]').replaceAll('{스택}',S.stack.trim()||'[기술 스택]');
function openCard(id){studied(id);const c=CARDS[id],n=S.k[id]||0,lock=c.k==='mob'&&n<8;if(!paused||back===null){if(back===null){back=paused;paused=true}}
 $('db').innerHTML=`<div class="top"><img src="${icon(id)}" alt=""><div><h2>${c.n}</h2>${c.t}${c.guild?' · '+c.guild:''}${c.k==='mob'||c.k==='boss'?`<br>${n}번 해결 · 약점 ${CARDS[c.weak].n}`:''}</div></div><h3>게임에서는</h3><p>${c.role?c.role+'. ':''}${c.sk?'특수 능력 '+c.sk+': '+hfx(id)+'. 항상 '+c.ps+'. ':''}${c.fx&&!c.sk?c.fx+(c.bad?', 대신 '+c.bad:'')+'. ':''}${c.g}${c.a?`<br>${c.a[0]}: ${c.a[1]}<br>${c.b[0]}: ${c.b[1]}`:''}</p><h3>실제 개발에서는</h3><p>${c.d}</p>${c.story?`<h3>이런 일이 생겨요</h3><p>${c.story}</p><h3>개발자는 이렇게 막아요</h3><p>${c.fix}</p>`:''}<h3>바이브 코딩 프롬프트</h3>${lock?`<div class="lock">${8-n}마리 더 잡으면 이 문제를 해결하는 프롬프트가 열립니다.</div>`:'<pre></pre>'}<div class="row">${lock?'':'<button class="btn hot" id="cp">프롬프트 복사</button>'}<button class="btn" id="sc">이 카드 공유</button><button class="btn" id="xc">닫기</button></div>`;
 const p=$('db').querySelector('pre');if(p){p.textContent=fill(c.p);$('cp').onclick=()=>{const ok=()=>{hit('copy-prompt');$('cp').textContent='복사했어요';sfx.card()},sel=()=>{const r=document.createRange();r.selectNodeContents(p);getSelection().removeAllRanges();getSelection().addRange(r);$('cp').textContent='선택된 글을 복사하세요'};try{navigator.clipboard.writeText(p.textContent).then(ok,sel)}catch(e){sel()}}}
 $('sc').onclick=()=>openShare(S,'st',id);$('xc').onclick=closeCard;$('detail').hidden=false;$('xc').focus({preventScroll:true})}
function resume(){if($('dex').hidden&&$('detail').hidden&&back!==null){paused=back;back=null}}
const closeCard=()=>{$('detail').hidden=true;resume()},closeDex=()=>{$('dex').hidden=true;resume()};
$('xDex').onclick=closeDex;$('detail').onclick=e=>{if(e.target===$('detail'))closeCard()};
for(const [i,k] of [['inApp','app'],['inStack','stack']]){$(i).value=S[k];$(i).oninput=()=>{S[k]=$(i).value;save()}}
const mute=()=>{if(master)master.gain.value=S.mute?0:.55};mute();
$('bGo').onclick=()=>{audio();S.run?loadRun():start()};$('bNew').onclick=()=>{audio();askStart()};$('bDaily').onclick=()=>{audio();askStart(true)};$('bShare').onclick=()=>{audio();if(S.study.d!==dkey())S.study={d:dkey(),ids:[],fresh:[]};openShare(S,'st')};$('bShop').onclick=()=>{audio();openShop()};$('bHero').onclick=()=>{audio();heroUI()};$('bAuto').onclick=()=>{if(paused)return;audio();autoToggle()};$('bDex2').onclick=()=>{audio();openDex()};
$('bMenu').onclick=()=>{if(paused||demo)return;audio();paused=true;drag=null;menu()};
function menu(){modal(`<div class="menu"><h2>잠시 멈춤</h2><button class="btn hot" data-a="go">계속하기</button><button class="btn" data-a="dex">용어 도감</button><button class="btn" data-a="place">자동 배치 ${S.place?'끄기':'켜기'}</button>${S.open?'<button class="btn" data-a="auto">CI/CD 모드 설정</button>':''}<button class="btn" data-a="snd">소리 ${S.mute?'켜기':'끄기'}</button><button class="btn" data-a="home">홈으로 나가기</button><p style="margin:0;font-size:14px">나갔다가 이 웨이브의 처음부터 이어서 할 수 있어요.</p></div>`,k=>{if(k==='snd'){S.mute=!S.mute;save();mute();return menu()}if(k==='dex'){paused=false;return openDex()}if(k==='place'){S.place=S.place?0:1;G.pk='';G.un.forEach(u=>u&&(u.pin=0));save();return menu()}if(k==='auto')return autoSet();if(k==='home'){pay(false);if(S.run){S.run.paid=G.paid;save()}return home()}paused=false})}
$('bSpeed').onclick=()=>{speed=speed===1?2:1;$('bSpeed').textContent=speed+'배'};
$('bSum').onclick=()=>{if(!paused&&!demo){audio();summon()}};$('sRoll').onclick=()=>skill('R');$('sFix').onclick=()=>skill('F');
addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key==='Escape'){if(!$('share').hidden)return closeShare();if(!$('detail').hidden)closeCard();else if(!$('dex').hidden)closeDex();return}if(paused||demo||e.repeat)return;if(e.code==='Space'){e.preventDefault();summon()}if(e.key==='a'||e.key==='ㅁ')autoToggle();if(e.key==='1')skill('R');if(e.key==='2')skill('F');if(e.key==='3'||e.key==='4'){const b=$('heroes').children[+e.key-3];if(b)cast(b.dataset.h)}});
addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();if(AC)document.hidden?AC.suspend():AC.resume()});

// ───────── 타이틀 뒤 시연 화면
function demoOn(){G=fresh();G.w=0;['react','ts','node','redis','db','auth','docker','react','ts'].forEach((t,i)=>put(t,[1,2,1,3,2,1,2,1,1][i],[10,11,12,13,14,15,17,19,16][i]));G.live=true;G.q=Array.from({length:400},()=>pickOf(['typo','undef','css','rerender','e404','n1','key','leak']));G.gap=.8;for(let i=0;i<9;i++)mkE(G.q.shift(),60+i*70).hp*=3;$('intel').innerHTML='<b>동료를 부르고, 합치고, 약점을 찌르세요</b>'}
if(S.run&&S.run.daily&&S.run.dk!==dkey())payRun();
demoOn();homeUI();new ResizeObserver(resize).observe($('stage'));resize();hud();if(document.fonts)document.fonts.load('700 16px Galmuri').catch(()=>{});
let lt=performance.now();
function frame(n){let dt=Math.min(.05,(n-lt)/1000);lt=n;
 if(!paused||demo&&back===null){if(G.stop>0)G.stop-=dt;else for(let i=0;i<(demo?1:speed)&&(!paused||demo);i++)update(dt);if(demo&&G.hp<G.max)G.hp=G.max}
 if(!paused||demo||ban)fxUp(dt);draw();if(!demo)cds();requestAnimationFrame(frame)}
requestAnimationFrame(frame);
// 개발용 훅: 자동 밸런스 테스트에서 사용
window.__dd={set GROW(v){GROW=v},tune(a,b,c){START2=a;GROW2=b;STEP=c},set day(v){forceDay=v},get G(){return G},get paused(){return paused},get S(){return S},cast,heroUI,addHero,home,event,update,summon,merge,skill,hurt,cost,start};
}
