import { CARDS } from './data.js';
import { SPR, icon } from './sprites.js';
// 공유 카드: 기록 자랑과 오늘 공부한 용어. 이미지는 캔버스로 그리고, 글은 복사한다.
{
const $=i=>document.getElementById(i),URL_='https://yangsanghoon.github.io/services/debug-defense/',INK='#1f2338',F=(z,b=1)=>`${b?700:400} ${z}px Galmuri,"Apple SD Gothic Neo","Malgun Gothic",sans-serif`;
const useN=k=>['act','up'].includes(CARDS[k].k),term=k=>useN(k)?CARDS[k].n:CARDS[k].t,nick=k=>useN(k)?CARDS[k].t:CARDS[k].n,first=s=>s.split('. ')[0].replace(/\.$/,'')+'.';
const clean=s=>s.replaceAll('{앱}','[내 앱 이름]').replaceAll('{스택}','[기술 스택]');
let S,tab,ids=[],pick=[],withP=false,job=0;
const today=()=>{const d=new Date();return `${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일`};
const ORDER={boss:0,mob:1,event:2,hero:2,combo:3,up:4,act:5,unit:6,region:7,shop:8};
function wrap(x,s,w){const out=[];let l='';for(const a of s.split(' ')){const t=l?l+' '+a:a;if(x.measureText(t).width>w&&l){out.push(l);l=a}else l=t}if(l)out.push(l);return out}
function base(h,g,g2){const c=document.createElement('canvas');c.width=1080;c.height=h;const x=c.getContext('2d');x.fillStyle=g;x.fillRect(0,0,1080,h);x.fillStyle=g2;for(let j=0;j*90<h;j++)for(let i=j%2;i<12;i+=2)x.fillRect(i*90,j*90,90,90);x.imageSmoothingEnabled=false;return[c,x]}
function out(x,s,X,Y,z,col='#fff',al='center'){x.font=F(z);x.textAlign=al;x.lineJoin='round';x.lineWidth=z*.24;x.strokeStyle=INK;x.strokeText(s,X,Y);x.fillStyle=col;x.fillText(s,X,Y)}
function box(x,X,Y,w,h,col='#fff'){x.fillStyle=INK;x.fillRect(X-8,Y,w+16,h+8);x.fillRect(X,Y-8,w,h+24);x.fillStyle=col;x.fillRect(X,Y,w,h)}
function spr(x,n,cx,by,s){const p=SPR[n];x.fillStyle='rgba(30,20,70,.25)';x.beginPath();x.ellipse(cx,by-s,s*7,s*2.2,0,0,7);x.fill();x.drawImage(p.c,cx-p.w*s/2,by-p.h*s,p.w*s,p.h*s)}
const foot=(x,h)=>{x.fillStyle=INK;x.fillRect(0,h-120,1080,120);x.font=F(34);x.textAlign='left';x.fillStyle='#ffd23f';x.fillText('배포전야',50,h-48);x.font=F(28,0);x.textAlign='right';x.fillStyle='#fff';x.fillText('게임만 했는데, 개발 용어가 익숙해져요',1030,h-50)};
function record(){const l=S.last,h=1180,[c,x]=base(h,l.win?'#8ed3ff':'#8fd16f',l.win?'#7cc6f7':'#7cc25f');
 out(x,l.win?'배포 성공!':'나는 여기까지 버텼다',540,120,60);out(x,'웨이브 '+l.w,540,300,150,'#ffd23f');if(l.co)out(x,l.co,540,350,30);
 box(x,60,370,960,300,'#fff4d6');const n=l.team.length,s=n>5?6.6:8;l.team.forEach(([t,r],i)=>{const cx=540+(i-(n-1)/2)*Math.min(180,920/n);spr(x,t,cx,570,s);const v=Math.ceil(r/6);r=(r-1)%6+1;if(v>1)out(x,'v'+v,cx+58,430,34,'#ffd23f');for(let j=0;j<r;j++){x.fillStyle=INK;x.fillRect(cx-r*10+j*20,590,18,18);x.fillStyle='#ffd23f';x.fillRect(cx-r*10+j*20+4,594,10,10)}});
 x.textAlign='center';x.fillStyle=INK;x.font=F(28,0);x.fillText('끝까지 함께한 동료',540,648);
 box(x,60,720,960,300);const rows=[['해결한 버그',l.kills+'개'],['만난 개발 용어',l.n+'개'],l.win?['난이도',l.diff]:['서버를 멈춘 범인',l.killer?CARDS[l.killer].n:'알 수 없음']];rows.forEach(([a,b],i)=>{const y=785+i*88;x.textAlign='left';x.font=F(36,0);x.fillStyle=INK;x.fillText(a,100,y+10);x.textAlign='right';x.font=F(42);x.fillStyle='#b52b34';x.fillText(b,980,y+12)});
 foot(x,h);return c}
function study(){const n=pick.length,rh=n===1&&CARDS[pick[0]].d.length>62?280:196,h=300+n*rh+130,[c,x]=base(h,'#45b8b4','#3aa9a6');out(x,'나 오늘 이거 공부했어',540,120,74);x.font=F(32);x.textAlign='center';out(x,today()+' · 개발 용어 '+n+'개',540,195,34,'#ffd23f');
 pick.forEach((k,i)=>{const y=250+i*rh;box(x,50,y,980,rh-34);const im=imgs[k];x.fillStyle='#dff1ff';x.fillRect(66,y+16,130,130);if(im){const s=Math.min(114/im.width,114/im.height);x.drawImage(im,131-im.width*s/2,y+81-im.height*s/2,im.width*s,im.height*s)}
  x.textAlign='left';x.fillStyle=INK;let z=40;x.font=F(z);while(x.measureText(term(k)).width>780&&z>26)x.font=F(--z);x.fillText(term(k),222,y+54);x.font=F(28,0);const L=wrap(x,n===1?CARDS[k].d:first(CARDS[k].d),780),mx=n===1?5:2;L.slice(0,mx).forEach((s,j)=>x.fillText(j===mx-1&&L.length>mx?s+'…':s,222,y+98+j*38))});foot(x,h);return c}
const imgs={};const load=k=>imgs[k]?0:new Promise(r=>{const i=new Image();i.onload=()=>{imgs[k]=i;r()};i.onerror=r;i.src=icon(k)});
function text(){if(tab==='rec'){const l=S.last;return `${l.win?'배포 성공! 20웨이브를 지켜냈다.':'나는 '+(l.co?l.co+' ':'')+'웨이브 '+l.w+'까지 버텼다. 너는?'}\n해결한 버그 ${l.kills}개, 만난 개발 용어 ${l.n}개${!l.win&&l.killer?'\n서버를 멈춘 범인: '+CARDS[l.killer].n+' ('+CARDS[l.killer].t+')':''}\n\n배포전야: 게임만 했는데 개발 용어가 익숙해져요\n${URL_}?utm_source=share-record`}
 return `나 오늘 이거 공부했어 (${today()})\n\n${pick.map((k,i)=>{const c=CARDS[k];return `${i+1}. ${term(k)}\n${c.d}${c.fix?'\n막는 방법: '+c.fix:''}${withP?'\n[프롬프트]\n'+clean(c.p):''}`}).join('\n\n')}\n\n게임하면서 배웠어: 배포전야\n${URL_}?utm_source=share-study`}
async function render(){const me=++job;const im=$('shImg'),none=tab==='st'&&!pick.length;$('shNone').hidden=!none;im.hidden=none;$('shCopy').disabled=$('shSave').disabled=$('shGo').disabled=none;$('shHow').hidden=none;$('shTabs').querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.s===tab);if(b.dataset.s==='rec')b.disabled=!S.last});$('shPick').hidden=tab!=='st'||!ids.length;$('shCopy').textContent=tab==='rec'?'자랑 글 복사':'공부 내용 복사';$('shMsg').textContent='';
 $('shChips').innerHTML=ids.map(k=>`<button data-k="${k}" aria-pressed="${pick.includes(k)}">${term(k)}</button>`).join('');$('shChips').querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(pick.includes(k))pick=pick.filter(x=>x!==k);else{if(pick.length>=5){$('shMsg').textContent='이미지에는 5개까지 담을 수 있어요. 하나를 빼고 골라 주세요.';return}pick.push(k)}render()});
 if(none)return;try{await Promise.race([Promise.all([document.fonts.load(F(40)),document.fonts.load(F(40,0))]),new Promise(r=>setTimeout(r,2500))])}catch(e){}await Promise.all(pick.map(load));if(me!==job)return;im.src=(tab==='rec'?record():study()).toDataURL('image/png');im.alt=tab==='rec'?'내 기록 카드':'오늘 공부한 용어 카드'}
const hit=()=>window.labTrack?.(tab==='rec'?'share-record':'share-study');
const close=()=>{$('share').hidden=true};
// st: 저장 데이터, t: 'rec' | 'st', one: 카드 한 장만 공유할 때
window.openShare=(st,t,one)=>{S=st;ids=[...S.study.ids].filter(k=>CARDS[k]).sort((a,b)=>(S.study.fresh.includes(b)-S.study.fresh.includes(a))||ORDER[CARDS[a].k]-ORDER[CARDS[b].k]);if(one){ids=[one,...ids.filter(k=>k!==one)];pick=[one]}else pick=ids.slice(0,5);tab=t==='rec'&&S.last?'rec':'st';$('share').hidden=false;$('share').scrollTop=0;render();$('shX').focus({preventScroll:true})};
$('shSave').onclick=()=>{const a=document.createElement('a');a.href=$('shImg').src;a.download=tab==='rec'?'debug-defense-record.png':'debug-defense-study.png';a.click();hit()};
window.closeShare=close;$('shX').onclick=close;$('shTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.s;render()});$('shP').onchange=()=>{withP=$('shP').checked};
$('shCopy').onclick=()=>{const t=text(),ok=()=>{hit();$('shMsg').textContent='복사했어요. 원하는 곳에 붙여넣으세요.'},no=()=>{const a=$('shTxt');a.hidden=false;a.value=t;a.focus();a.select();$('shMsg').textContent='아래 글을 직접 복사해 주세요.'};$('shTxt').hidden=true;try{navigator.clipboard.writeText(t).then(ok,no)}catch(e){no()}};
// 자체 주소나 앱에서 열렸을 때만 휴대폰 공유 창을 쓴다
if(window.top===window.self&&navigator.share){$('shGo').hidden=false;$('shGo').onclick=async()=>{try{const f=new File([await(await fetch($('shImg').src)).blob()],'debug-defense.png',{type:'image/png'}),d={text:text()};if(navigator.canShare&&navigator.canShare({files:[f]}))d.files=[f];await navigator.share(d);hit()}catch(e){if(e.name!=='AbortError')$('shCopy').click()}}}
}
