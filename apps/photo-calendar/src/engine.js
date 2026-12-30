/* 달력 엔진: 날짜 데이터 → 사진 효과 → 템플릿 → 그리기 순서
   새 템플릿은 TEMPLATES 배열에 한 덩어리만 추가하면 화면에 자동으로 나온다. */
import { TEMPLATES } from './frames.js';
export { TEMPLATES };
export const YEAR = 2027;
/* 우주항공청 2027년 월력요항 기준 */
export const HOLIDAYS = {'1-1':'신정','2-6':'설 연휴','2-7':'설날','2-8':'설 연휴','2-9':'대체공휴일','3-1':'삼일절','5-1':'노동절','5-3':'대체공휴일','5-5':'어린이날','5-13':'부처님오신날','6-6':'현충일','7-17':'제헌절','7-19':'대체공휴일','8-15':'광복절','8-16':'대체공휴일','9-14':'추석 연휴','9-15':'추석','9-16':'추석 연휴','10-3':'개천절','10-4':'대체공휴일','10-9':'한글날','10-11':'대체공휴일','12-25':'성탄절','12-27':'대체공휴일'};
/* 음력 초하루의 양력 날짜: [음력 월, 양력 연, 월, 일] */
const LUNAR = [[11,2026,12,9],[12,2027,1,8],[1,2027,2,7],[2,2027,3,8],[3,2027,4,7],[4,2027,5,6],[5,2027,6,5],[6,2027,7,4],[7,2027,8,2],[8,2027,9,1],[9,2027,9,30],[10,2027,10,29],[11,2027,11,28],[12,2027,12,28]];
const DAY = 864e5, utc = (y,m,d) => Date.UTC(y,m-1,d)/DAY;
function toLunar(m,d){ const t=utc(YEAR,m,d); let r; for(const [lm,y,mm,dd] of LUNAR){const s=utc(y,mm,dd); if(t>=s) r=[lm,t-s+1];} return r; }
/* 음력 날짜 → 2027년 안의 양력 날짜들(해에 따라 0~2개) */
export function fromLunar(lm,ld){ const out=[]; LUNAR.forEach(([m,y,mm,dd],i)=>{ if(m!==lm) return; const s=utc(y,mm,dd), n=LUNAR[i+1]; const len=n?utc(n[1],n[2],n[3])-s:30; const t=new Date((s+Math.min(ld,len)-1)*DAY); if(t.getUTCFullYear()===YEAR) out.push([t.getUTCMonth()+1,t.getUTCDate()]); }); return out; }
const EN=['','January','February','March','April','May','June','July','August','September','October','November','December'];
const EWD=['SUN','MON','TUE','WED','THU','FRI','SAT'];
const WD=['일','월','화','수','목','금','토'];
export const daysIn=m=>new Date(YEAR,m,0).getDate(), firstDay=m=>new Date(YEAR,m-1,1).getDay();

const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const P2=Math.PI*2, clamp=v=>v<0?0:v>255?255:v, sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};

/* ───────── 사진 효과 (모두 브라우저 안에서 계산) ───────── */
function kuwahara(p,w,h,r){
  const W=w+1,N=W*(h+1),A=[0,1,2,3].map(()=>new Float64Array(N));
  for(let y=0;y<h;y++){let a=0,b=0,c=0,q=0;for(let x=0;x<w;x++){const i=(y*w+x)*4,R=p[i],G=p[i+1],B=p[i+2],l=(R*3+G*6+B)/10;a+=R;b+=G;c+=B;q+=l*l;const k=(y+1)*W+x+1;A[0][k]=A[0][k-W]+a;A[1][k]=A[1][k-W]+b;A[2][k]=A[2][k-W]+c;A[3][k]=A[3][k-W]+q;}}
  const o=new Uint8ClampedArray(p.length);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let best=1e18,m0=0,m1=0,m2=0;
    for(let s=0;s<4;s++){const x0=Math.max(0,s&1?x:x-r),x1=Math.min(w,(s&1?x+r:x)+1),y0=Math.max(0,s&2?y:y-r),y1=Math.min(h,(s&2?y+r:y)+1),n=(x1-x0)*(y1-y0),a=y0*W+x0,b=y0*W+x1,c=y1*W+x0,d=y1*W+x1;
      const R=(A[0][d]-A[0][b]-A[0][c]+A[0][a])/n,G=(A[1][d]-A[1][b]-A[1][c]+A[1][a])/n,B=(A[2][d]-A[2][b]-A[2][c]+A[2][a])/n,l=(R*3+G*6+B)/10,v=(A[3][d]-A[3][b]-A[3][c]+A[3][a])/n-l*l;
      if(v<best){best=v;m0=R;m1=G;m2=B}}
    const i=(y*w+x)*4;o[i]=m0;o[i+1]=m1;o[i+2]=m2;o[i+3]=255}
  return o}
const lum=(p,w,h)=>{const g=new Float32Array(w*h);for(let i=0;i<g.length;i++)g[i]=(p[i*4]*3+p[i*4+1]*6+p[i*4+2])/2550;return g};
function edges(g,w,h){const e=new Float32Array(w*h);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,a=g[i-w-1],b=g[i-w],c=g[i-w+1],d=g[i-1],f=g[i+1],j=g[i+w-1],k=g[i+w],l=g[i+w+1];e[i]=Math.hypot(c+2*f+l-a-2*d-j,j+2*k+l-a-2*b-c)}return e}
const each=(p,f)=>{for(let i=0;i<p.length;i+=4){const r=f(p[i],p[i+1],p[i+2],i>>2);p[i]=r[0];p[i+1]=r[1];p[i+2]=r[2]}return p};
const sat=(r,g,b,s,k=1,o=0)=>{const l=(r*3+g*6+b)/10;return[clamp((l+(r-l)*s-128)*k+128+o),clamp((l+(g-l)*s-128)*k+128+o),clamp((l+(b-l)*s-128)*k+128+o)]};
function blocks(p,w,h,s,f){for(let y=0;y<h;y+=s)for(let x=0;x<w;x+=s){let r=0,g=0,b=0,n=0;for(let v=y;v<Math.min(h,y+s);v++)for(let u=x;u<Math.min(w,x+s);u++){const i=(v*w+u)*4;r+=p[i];g+=p[i+1];b+=p[i+2];n++}const c=[r/n,g/n,b/n];for(let v=y;v<Math.min(h,y+s);v++)for(let u=x;u<Math.min(w,x+s);u++){const i=(v*w+u)*4,q=f(c,(u-x)/s,(v-y)/s);p[i]=q[0];p[i+1]=q[1];p[i+2]=q[2]}}return p}
/* 효과의 굵기는 화면 비율과 상관없이 비슷하게 */
const Z=(w,h)=>Math.min(w,h*.75);
const FX={
  ink(p,w,h){const k=kuwahara(p,w,h,Math.max(2,Z(w,h)/170|0)),g=lum(k,w,h),e=edges(g,w,h),R=rng(3);
    // 화면 밝기에 맞춰 농담을 늘린다
    const s=Array.from({length:4000},()=>g[R()*g.length|0]).sort((a,b)=>a-b),lo=s[80],hi=s[3700];
    return each(p,(r,q,b,i)=>{let t=sm(lo-.05,hi,g[i]);t=.25*t+.75*(Math.floor(t*5+.5)/5);t=.1+.9*t;t*=1-.75*sm(.18,.75,e[i]);t=Math.min(1,t+(R()-.5)*.05);return[32+t*214,34+t*207,40+t*190]})},
  oil(p,w,h){const k=kuwahara(p,w,h,Math.max(2,Z(w,h)/110|0)),R=rng(5),n=mk(w,h),c=n.getContext('2d');c.fillStyle='#808080';c.fillRect(0,0,w,h);
    for(let i=0;i<5200;i++){const x=R()*w,y=R()*h,a=Math.sin(x/w*5)+Math.cos(y/h*6),l=w*(.012+R()*.03);c.strokeStyle=`rgba(${R()<.5?'255,255,255':'0,0,0'},.13)`;c.lineWidth=Z(w,h)/420*(1+R()*2);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}
    const t=c.getImageData(0,0,w,h).data;return each(k,(r,g,b,i)=>sat(r,g,b,1.3,1.1,(t[i*4]-128)*.42))},
  comic(p,w,h){const k=kuwahara(p,w,h,Math.max(2,Z(w,h)/190|0)),g=lum(k,w,h),e=edges(g,w,h),s=Math.max(3,Z(w,h)/95);
    return each(k,(r,q,b,i)=>{const x=i%w,y=i/w|0,l=g[i];let c=sat(r,q,b,1.65,1.2,10).map(v=>Math.round(v/51)*51);const u=((x+y)/s%1)-.5,v=((x-y)/s%1+1)%1-.5,d=Math.hypot(u,v);if(l<.62&&d<.42*(1-l/.62))c=c.map(v=>v*.5);const z=sm(.3,.6,e[i]);return c.map(v=>v*(1-z))})},
  paint(p,w,h){const R=rng(8);let k=kuwahara(p,w,h,Math.max(2,Z(w,h)/150|0));k=kuwahara(k,w,h,Math.max(1,Z(w,h)/260|0));const e=edges(lum(k,w,h),w,h);return each(k,(r,g,b,i)=>{const c=sat(r,g,b,1.7,1.05,12),d=1-.28*sm(.05,.4,e[i]);return c.map(v=>Math.round(v/28)*28*d+(R()-.5)*8)})},
  paper(p,w,h){const k=kuwahara(p,w,h,Math.max(2,Z(w,h)/140|0)),g=lum(k,w,h),R=rng(2),o=Math.max(1,Z(w,h)/260|0);
    return each(k,(r,q,b,i)=>{const L=Math.floor(g[i]*9),j=i-o*w-o,s=j>0&&Math.floor(g[j]*9)>L?.72:1,t=(L+.6)/9/(g[i]+.03);return sat(r*t,q*t,b*t,1.15,1,10).map(v=>v*s+(R()-.5)*14)})},
  news(p,w,h){const g=lum(p,w,h),s=Math.max(2.4,Z(w,h)/210);return each(p,(r,q,b,i)=>{const x=i%w,y=i/w|0,u=((x+y)/s%1)-.5,v=((x-y)/s%1+1)%1-.5,l=(g[i]-.5)*1.25+.55,t=sm(-.16,.16,l-.5+(.5-Math.hypot(u,v)*1.15)*-.75+.12);return[38+t*192,36+t*186,34+t*172]})},
  pixel(p,w,h){const B=[[0,.5],[.75,.25]];let n=0;return blocks(p,w,h,Math.max(2,Math.round(Z(w,h)/96)),c=>sat(...c,1.45,1.12,4).map(v=>Math.round(v/36)*36))},
  stitch(p,w,h){const s=Math.max(4,Math.round(Z(w,h)/105));return blocks(p,w,h,s,(c,u,v)=>{const d=Math.min(Math.abs(u-v),Math.abs(u+v-1)),t=d<.2?1.08-d*.9:.62;const q=sat(...c,1.3,1.05,8);return d<.34?q.map(z=>z*t):[214*.9,204*.9,188*.9]})},
  glass(p,w,h){const s=Z(w,h)/21,nx=Math.ceil(w/s)+2,ny=Math.ceil(h/s)+2,R=rng(21),C=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)C.push([(i-1+R())*s,(j-1+R())*s,0,0,0,0]);
    const id=new Uint16Array(w*h),ed=new Float32Array(w*h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ci=(x/s|0)+1,cj=(y/s|0)+1;let a=1e9,b=1e9,k=0;for(let j=Math.max(0,cj-2);j<=Math.min(ny-1,cj+2);j++)for(let i=Math.max(0,ci-2);i<=Math.min(nx-1,ci+2);i++){const q=C[j*nx+i],d=Math.hypot(q[0]-x,q[1]-y);if(d<a){b=a;a=d;k=j*nx+i}else if(d<b)b=d}const n=y*w+x;id[n]=k;ed[n]=(b-a)/s;const c=C[k];c[2]+=p[n*4];c[3]+=p[n*4+1];c[4]+=p[n*4+2];c[5]++}
    return each(p,(r,g,b,i)=>{const c=C[id[i]],z=sm(.03,.08,ed[i]);const q=sat(c[2]/c[5]*.38+r*.62,c[3]/c[5]*.38+g*.62,c[4]/c[5]*.38+b*.62,1.75,1.12,16);return q.map((v,j)=>v*z*(1.12-.22*sm(.5,.1,ed[i]))+[24,22,28][j]*(1-z))})},
  chalk(p,w,h){const k=kuwahara(p,w,h,Math.max(2,Z(w,h)/170|0)),g=lum(k,w,h),e=edges(g,w,h),R=rng(9);return each(k,(r,q,b,i)=>{const n=R(),t=sm(.12,.6,e[i])*(.55+n*.45),l=g[i]*.62*(.55+n*.6),c=sat(r,q,b,1.2,1,30);return[c[0]*l+34*(1-l)+t*170,c[1]*l+52*(1-l)+t*170,c[2]*l+47*(1-l)+t*165]})},
  film(p){const R=rng(4);return each(p,(r,g,b)=>{const n=(R()-.5)*26;return[clamp(24+r*.9+n+6),clamp(20+g*.86+n),clamp(26+b*.74+n)]})},
  space(p){return each(p,(r,g,b)=>{const l=(r*3+g*6+b)/2550;return[clamp(r*.62+l*l*70+14),clamp(g*.56+l*l*50),clamp(b*.72+52)]})},
  bloom(p){return each(p,(r,g,b)=>[clamp(r*.88+38),clamp(g*.86+27),clamp(b*.86+32)])},
  warm(p){return each(p,(r,g,b)=>[clamp(r*1.02+8),clamp(g*.95+4),clamp(b*.8+4)])}
};

/* 사진 필터 목록: 달력 프레임과 따로 고른다 */
export const FILTERS=[['auto','프레임에 맞춤'],['none','원본'],['ink','수묵화'],['oil','유화'],['comic','만화'],['paint','페인트'],['paper','종이 오리기'],['chalk','분필'],['news','신문'],['pixel','픽셀'],['stitch','십자수'],['glass','스테인드글라스'],['film','필름'],['warm','햇살'],['bloom','꽃빛'],['space','우주빛']];
const GLYPHS=EWD.join('')+EN.join('').toUpperCase()+'0123456789.·년월일화수목금토달력음'+Object.values(HOLIDAYS).join('')+EN.join('')+'새해다설날이봄꽃놀러가자초여름휴바추석단풍쌀쌀벌써연말정미우리호사진면제특별판간컬러레벨!▷A';
const KR=['','일월','이월','삼월','사월','오월','유월','칠월','팔월','구월','시월','십일월','십이월'];
export const loadFont=(t,extra='')=>Promise.all([['400',t.f],t.fw&&[t.fw,t.f],t.fd,...(t.fonts||[])].filter(Boolean).map(([st,f])=>document.fonts.load(`${st} 20px "${f}"`,GLYPHS+KR.join('')+extra).catch(()=>0)));

/* ───────── 그리기 ───────── */
/* 가로 화면 + 세로 사진: 왼쪽에 사진, 나머지는 흐린 배경으로 채운다 */
function placeSide(g,img,W,h,o){const t=mk(28,Math.max(8,28*h/W)),tg=t.getContext('2d');tg.drawImage(img,img.width*.86,0,img.width*.14,img.height*.62,0,0,t.width,t.height);g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(t,-W*.03,-h*.03,W*1.06,h*1.06);g.restore();
  const rw=W*.6,c=mk(rw,h),cg=c.getContext('2d');placePhoto(cg,img,c.width,0,c.height,{...o,side:0});const q=cg.createLinearGradient(c.width*.8,0,c.width,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'#000');cg.globalCompositeOperation='destination-out';cg.fillStyle=q;cg.fillRect(c.width*.8,0,c.width*.2+1,c.height);g.drawImage(c,0,0)}
function placePhoto(g,img,W,H,h,o){if(o.side)return placeSide(g,img,W,h,o);const iw=img.width,ih=img.height,s=Math.max(W/iw,h/ih)*(o.zoom||1),w=iw*s,hh=ih*s;g.drawImage(img,(W-w)*(o.px??.5),(h-hh)*(o.py??.5),w,hh)}
export const fxCache=new Map();
export function photoFx(img,key,fx,W,H,h,o){if(!FX[fx])return null;const k=[key,fx,W,H,h|0,o.zoom,o.px,o.py,o.side,!!o.live].join();if(fxCache.has(k))return fxCache.get(k);const s=Math.min(1,(o.live?430:1300)/Math.max(W,h)),c=mk(W*s,h*s),g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);placePhoto(g,img,c.width,0,c.height,o);const d=g.getImageData(0,0,c.width,c.height),r=FX[fx](d.data,c.width,c.height);d.data.set(r);for(let i=3;i<d.data.length;i+=4)d.data[i]=255;g.putImageData(d,0,0);fxCache.set(k,c);if(fxCache.size>24)fxCache.delete(fxCache.keys().next().value);return c}

/* o: {T, month(0=연간), alpha, white, fx(0~1), fxn(사진 필터 이름, 'auto'면 프레임에 맞춤), fit:'full'|'top', mon(월요일 시작), lunar, names, marks:{'m-d':'라벨'}, zoom,px,py, phone, ah,aw(달력 높이·너비 배율)} */
export function render(cv,W,H,img,key,o){
  cv.width=W;cv.height=H;const g=cv.getContext('2d'),T=o.T,fxn=o.fxn===undefined||o.fxn==='auto'?T.fx:o.fxn,u=Math.min(W,H)/100,m=o.month,wide=W>H,side=o.side=!!(m&&W>H*1.15&&(T.mat||img.height>img.width)),land=wide&&!side,R=rng(m*97+T.id.length*31+7);
  const ins=(T.ins||0)*u,mat=(T.mat||0)*u,safe=o.phone?H*.045:0,ah=o.ah||1,aw=o.aw||1,ph=Math.min(H*(m?(land?.52:o.phone?.39:.42):(land?.64:.56))*ah,H*.88-2*ins-(o.phone?H*.06:0));
  const b={x:ins,w:W-2*ins,h:ph};b.y=H-ins-(ins?safe:0)-ph-(ins?0:safe*.6);
  if(side){b.w=W*.47-ins;b.x=W-ins-b.w;b.h=Math.min(H*(T.mat||T.over?.82:.76)*ah,H*.95)-ins;b.y=H-ins-b.h}
  {const w=b.w*aw;b.x+=side?b.w-w:(b.w-w)/2;b.w=w}
  if(!ins)b.h=H-b.y;cv.area=[b.x/W,b.y/H,b.w/W,b.h/H];
  const h=o.fit==='top'&&!side?b.y+u*2:H,k={W,H,m,side,R,mat,u};
  k.win=side?{x:mat,y:mat+(T.mt||0)*u,w:Math.max(u*20,b.x-mat*1.6),h:H-2*mat-(T.mt||0)*u}:{x:mat,y:mat+(T.mt||0)*u,w:W-2*mat,h:b.y-mat-(T.mt||0)*u};
  cv.photo={w:side?W*.6:W,h};
  g.fillStyle=T.base;g.fillRect(0,0,W,H);
  g.save();g.beginPath();g.rect(0,0,W,h);g.clip();placePhoto(g,img,W,0,h,o);const fc=o.fx>0&&photoFx(img,key,fxn,W,H,h,o);if(fc){g.globalAlpha=o.fx;g.imageSmoothingEnabled=fxn!=='pixel';g.drawImage(fc,0,0,W,h)}g.restore();
  // 바탕은 따로 그린 뒤 진하기만큼 얹는다
  if(o.alpha>0){const L=mk(W,H),l=L.getContext('2d');T.panel(l,b,u,k);if(o.white&&!T.over){l.globalCompositeOperation='source-atop';l.fillStyle='#fff';l.fillRect(0,0,W,H)}g.globalAlpha=o.alpha;g.drawImage(L,0,0);g.globalAlpha=1}
  if(T.deco){g.save();T.deco(g,b,u,k);g.restore()}
  const wd=o.white&&T.dark&&!T.over&&o.alpha>.45,C={ink:wd?'#1d1d22':T.ink,red:wd?'#cf3340':T.red,blue:wd?'#3569b8':T.blue};
  const halo=T.over?null:o.alpha<.75?(T.dark&&!wd?'#05060f':'#fff'):null;
  const sx=T.mat?mat+u*.6:(ins?5:6.5)*u,pt=(T.mat?3.4:5.5)*u+(T.top||0)*u,pb=(T.mat?T.mat*.75:4)*u+(T.low||0)*u+(ins?0:safe*.9);
  const a={x:b.x+(side&&T.mat?u*1.5:sx),y:b.y+pt,h:b.h-pt-pb};a.w=b.x+b.w-sx-a.x;
  g.lineCap='butt';g.setLineDash([]);if(halo){g.shadowColor=halo;g.shadowBlur=u*1.2}
  const big=T.big||1,D=T.fd||['400',T.f],fs=(st,n)=>px=>`${st} ${px}px "${n}","Gowun Dodum",sans-serif`,ff=fs(T.fw||'400',T.f),fd=fs(...D),fk=fs('400',T.fk||'Gowun Dodum');
  const txt=(s,x,y,px,col,al='center',f=ff,mw,base='middle')=>{g.font=f(px);if(mw){const w=g.measureText(s).width;if(w>mw)g.font=f(px*=mw/w)}g.fillStyle=col;g.textAlign=al;g.textBaseline=base;g.fillText(s,x,y);if(halo)g.fillText(s,x,y);return g.measureText(s).width};
  const two=String(m).padStart(2,'0'),ill=(x,y,s)=>{if(!T.ill)return;g.save();g.shadowColor='transparent';g.translate(x,y);g.scale(s,s);T.ill(g,k);g.restore()};
  if(!m){ // 1년 한 장
    const th=a.h*.12,cols=land?6:3,rows=12/cols;txt(`${YEAR}`,a.x,a.y+th*.78,th*1.1,C.ink,'left',fd,a.w*.6,'alphabetic');ill(a.x+a.w-u*6,a.y+th*.82,u*.62);
    const gx=u*4,cw=(a.w-gx*(cols-1))/cols,ch=(a.h-th*1.3)/rows;
    for(let k=1;k<=12;k++){const x=a.x+((k-1)%cols)*(cw+gx),y=a.y+th*1.3+Math.floor((k-1)/cols)*ch;const r=ch*.86/7.4,c=cw/7;txt(k,x+c*.2,y+r*.5,r*.95,C.ink,'left',fd);const f=(firstDay(k)-(o.mon?1:0)+7)%7;for(let d=1;d<=daysIn(k);d++){const i=f+d-1,wd=(firstDay(k)+d-1)%7,hol=HOLIDAYS[k+'-'+d],mk=o.marks[k+'-'+d],X=x+(i%7+.5)*c,Y=y+r*(1.85+Math.floor(i/7));if(mk){g.fillStyle=C.red;g.beginPath();g.arc(X,Y,Math.min(c,r)*.52,0,P2);g.fill()}txt(d,X,Y,Math.min(c*.6,r*.74)*big,mk?(T.dark&&!wd?T.base:'#fff'):hol||wd===0?C.red:wd===6?C.blue:C.ink)}}
    return cv}
  let G;
  if(land){const tw=a.w*.24;txt(m,a.x,a.y+a.h*.42,a.h*.5,C.ink,'left',fd,tw*.8,'alphabetic');txt(EN[m],a.x,a.y+a.h*.62,a.h*.12,C.ink,'left',fd,tw*.82,'alphabetic');txt(YEAR,a.x,a.y+a.h*.74,a.h*.06,C.ink,'left',ff,0,'alphabetic');G={x:a.x+tw,y:a.y,w:a.w-tw,h:a.h}}
  else{const th=a.h*(T.th||.25),y=a.y+th*.66,s=Math.min(th*.92,a.w*.24),sm=Math.max(th*.15,u*1.9),mw=a.w*(T.ill?.62:.7);
    if(T.title)T.title(g,{...a,h:th},m,u,k);
    else if(T.ti==='num'){const w=txt(m,a.x-s*.03,y+s*.06,s*1.1,C.ink,'left',fd,0,'alphabetic');txt(EN[m],a.x+a.w,y-sm*1.25,sm*1.25,C.ink,'right',ff,0,'alphabetic');txt(YEAR,a.x+a.w,y+s*.05,sm*1.25,C.ink,'right',ff,0,'alphabetic')}
    else if(T.ti==='kr'){const w=txt(KR[m],a.x,y,s*.74,C.ink,'left',fd,mw,'alphabetic');txt(`${YEAR}`,a.x+w+u*2.4,y,sm*1.15,C.ink,'left',ff,0,'alphabetic')}
    else if(T.ti==='center'){txt(EN[m],a.x+a.w/2,y-th*.06,s*.82,C.ink,'center',fd,a.w*.8,'alphabetic');txt(`${YEAR}.${two}`,a.x+a.w/2,y+th*.25,sm,C.ink,'center',ff,0,'alphabetic')}
    else if(T.ti==='spread'){const L=[...EN[m].toUpperCase()],px=Math.min(s*.42,a.w/L.length*.8),p=u*1.2;L.forEach((c,i)=>txt(c,a.x+p+(a.w-2*p)*(L.length>1?i/(L.length-1):.5),y-th*.12,px,C.ink,'center',fd,0,'alphabetic'));txt(two,a.x+p*.2,y+th*.17,sm,C.ink,'left',ff,0,'alphabetic');txt(YEAR,a.x+a.w-p*.2,y+th*.17,sm,C.ink,'right',ff,0,'alphabetic')}
    else{const w=txt(EN[m],a.x-s*.03,y,s*.86,C.ink,'left',fd,mw-(T.ill?u*4:0),'alphabetic');T.ill?txt(YEAR,a.x+w+u*1.8,y,sm*1.05,C.ink,'left',ff,0,'alphabetic'):txt(`${YEAR}.${two}`,a.x+a.w,y,sm*1.1,C.ink,'right',ff,0,'alphabetic')}
    ill(a.x+a.w-u*8*Math.min(1,a.w/(u*85)),y+th*.16,u*Math.min(1,a.w/(u*85),th/(u*13)));
    G={x:a.x,y:a.y+th,w:a.w,h:a.h-th}}
  // 첫 칸과 끝 칸이 제목·사진 가장자리에 맞도록 격자를 조금 넓힌다
  const f=(firstDay(m)-(o.mon?1:0)+7)%7,n=daysIn(m),rows=Math.ceil((f+n)/7),wh=G.h*.13,ex=T.grid?0:G.w/7*.27;G.x-=ex;G.w+=ex*2;const cw=G.w/7,rh=(G.h-wh)/rows;
  if(T.rule){g.save();g.shadowColor='transparent';g.globalAlpha=.55;g.fillStyle=C.ink;g.fillRect(G.x+ex,G.y+wh*.92,G.w-2*ex,Math.max(1,u*.14));g.restore()}
  const en=T.wd==='en',we=Math.min(wh*.46,cw*.21,u*2.6);
  for(let i=0;i<7;i++){const w=(i+(o.mon?1:0))%7;txt(en?EWD[w]:WD[w],G.x+(i+.5)*cw,G.y+wh*.42,en?we*.86:we,w===0?C.red:w===6?C.blue:C.ink,'center',ff)}
  if(T.grid){g.save();g.shadowColor='transparent';g.globalAlpha=.4;g.fillStyle=T.grid;for(let r=0;r<=rows;r++)g.fillRect(G.x,G.y+wh+r*rh-u*.07,G.w,u*.14);for(let c=1;c<7;c++)g.fillRect(G.x+c*cw-u*.07,G.y+wh,u*.14,rows*rh);g.restore()}
  const ns=Math.min(cw*.37,rh*.47),ss=Math.max(Math.min(rh*.2,cw*.165),u*1.35);
  for(let d=1;d<=n;d++){const i=f+d-1,x=G.x+(i%7+.5)*cw,y=G.y+wh+(Math.floor(i/7)+.5)*rh,w=(firstDay(m)+d-1)%7,k=m+'-'+d,hol=HOLIDAYS[k],mark=o.marks[k],col=hol||w===0?C.red:w===6?C.blue:C.ink;
    const lu=o.lunar&&toLunar(m,d),sub=mark||(o.names&&hol)||(lu&&(lu[1]===1||lu[1]===15)?`음 ${lu[0]}.${lu[1]}`:'');
    if(mark){g.save();g.shadowColor='transparent';g.fillStyle=C.red;g.beginPath();g.arc(x,y-rh*.1,Math.min(cw,rh)*.33,0,P2);g.fill();g.restore()}
    txt(d,x,y-rh*.1,ns*big,mark?(T.dark&&!wd?T.base:'#fff'):col);if(sub)txt(sub,x,y+rh*.31,ss,mark?C.red:hol?col:C.ink,'center',fk,cw*.94)}
  return cv}

/* 예시 사진: 달마다 계절이 바뀌는 호수 풍경을 직접 그린다 */
export function sampleScene(m){const W=1200,H=1600,c=mk(W,H),g=c.getContext('2d'),R=rng(40+m),s=m<=2||m===12?3:m<=5?0:m<=8?1:2;
  const K=[{sky:['#8fc6ea','#fbe3e4'],r:['#a9b9d6','#8aa9b5','#6d9a7c','#4d7f55'],t:['#f4a9c0','#f9c6d3','#e98aaa'],w:'#7fb3c8'},{sky:['#2f8fd8','#c8ecf7'],r:['#8fb8d8','#5f9bb0','#3f8a68','#256b45'],t:['#2f7d3e','#4a9b45','#1f6236'],w:'#2f9ab5'},{sky:['#e98f5a','#fde2ac'],r:['#c79aa0','#b0705f','#9c4f37','#6f3325'],t:['#d8541f','#eb8a22','#b8321c'],w:'#c98a6a'},{sky:['#6f86b8','#f3dbe2'],r:['#c5cfe4','#a7b6d2','#7f92b5','#4f6488'],t:['#eef4fb','#cddbea','#dfe9f4'],w:'#8fa6c6'}][s];
  let q=g.createLinearGradient(0,0,0,H*.55);q.addColorStop(0,K.sky[0]);q.addColorStop(1,K.sky[1]);g.fillStyle=q;g.fillRect(0,0,W,H);
  const sx=W*(.25+m*.035);q=g.createRadialGradient(sx,H*.17,20,sx,H*.17,330);q.addColorStop(0,'rgba(255,250,225,1)');q.addColorStop(.2,'rgba(255,246,214,.95)');q.addColorStop(.22,'rgba(255,240,200,.45)');q.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=q;g.fillRect(0,0,W,H*.6);
  for(let i=0;i<5;i++){const x=R()*W,y=H*(.05+R()*.2);g.fillStyle='rgba(255,255,255,.75)';for(let k=0;k<6;k++){g.beginPath();g.ellipse(x+k*42-100,y+Math.sin(k*1.6)*12,60,22+R()*16,0,0,P2);g.fill()}}
  const hz=H*.56;K.r.forEach((col,k)=>{const base=H*(.3+k*.065),amp=H*(.12-k*.018),p=R()*9;const pts=[];for(let x=0;x<=W;x+=12)pts.push([x,base-Math.abs(Math.sin(x/W*(3+k)+p))*amp-Math.sin(x/70+p)*9-R()*7]);q=g.createLinearGradient(0,base-amp,0,hz);q.addColorStop(0,col);q.addColorStop(1,K.r[Math.max(0,k-1)]);g.fillStyle=q;g.beginPath();g.moveTo(0,hz);pts.forEach(p=>g.lineTo(...p));g.lineTo(W,hz);g.fill();
    if(k===0||s===3&&k<3){g.fillStyle='rgba(255,255,255,.85)';g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));for(let i=pts.length-1;i>=0;i--)g.lineTo(pts[i][0],Math.max(pts[i][1],base-amp*.62+Math.sin(i*.5)*9));g.fill()}});
  g.save();g.translate(0,hz*2);g.scale(1,-1);g.globalAlpha=1;g.drawImage(c,0,0,W,hz,0,0,W,hz);g.restore();q=g.createLinearGradient(0,hz,0,H);q.addColorStop(0,K.w+'55');q.addColorStop(1,K.w+'ee');g.fillStyle=q;g.fillRect(0,hz,W,H-hz);
  for(let i=0;i<150;i++){const y=hz+R()*R()*(H-hz);g.fillStyle=`rgba(255,255,255,${.12+R()*.3})`;g.fillRect(R()*W,y,30+R()*150*(y/H),2+R()*3)}
  const tree=(x,y,z)=>{g.fillStyle=s===3?'#584a50':'#5a3a28';g.beginPath();g.moveTo(x-14*z,y);g.quadraticCurveTo(x-4*z,y-120*z,x-7*z,y-250*z);g.lineTo(x+7*z,y-250*z);g.quadraticCurveTo(x+6*z,y-110*z,x+16*z,y);g.fill();for(let i=0;i<230;i++){const a=R()*P2,d=Math.sqrt(R())*150*z,X=x+Math.cos(a)*d,Y=y-300*z+Math.sin(a)*d*.85;g.fillStyle=K.t[Y<y-330*z?1:R()<.6?0:2];g.beginPath();g.arc(X,Y,(9+R()*17)*z,0,P2);g.fill()}};
  g.fillStyle=K.r[3];g.beginPath();g.moveTo(0,H*.6);g.bezierCurveTo(W*.18,H*.56,W*.34,H*.61,W*.4,H*.66);g.bezierCurveTo(W*.2,H*.7,W*.1,H*.74,0,H*.74);g.fill();tree(W*.2,H*.61,1.35);tree(W*.05,H*.62,1.0);tree(W*.34,H*.635,.62);
  g.fillStyle='#7a3b22';const bx=W*.72,by=H*.6;g.beginPath();g.moveTo(bx-95,by);g.quadraticCurveTo(bx,by+52,bx+105,by-8);g.quadraticCurveTo(bx,by+16,bx-95,by);g.fill();g.fillStyle='#fff6e6';g.beginPath();g.moveTo(bx,by);g.lineTo(bx,by-150);g.quadraticCurveTo(bx+80,by-70,bx+72,by-8);g.fill();g.fillStyle='#d8402b';g.beginPath();g.moveTo(bx-8,by);g.lineTo(bx-8,by-120);g.quadraticCurveTo(bx-60,by-50,bx-62,by-4);g.fill();
  return c}
