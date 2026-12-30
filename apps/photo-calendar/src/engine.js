/* 달력 엔진: 날짜 데이터 → 사진 효과 → 템플릿 → 그리기 순서
   새 템플릿은 TEMPLATES 배열에 한 덩어리만 추가하면 화면에 자동으로 나온다. */
import { SEASONS } from './seasons.js';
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
/* ───────── 그림 도구 ───────── */
function flower(g,x,y,r,col,n=5,mid='#f3c23c',rot=0){g.save();g.translate(x,y);g.rotate(rot);for(let i=0;i<n;i++){g.save();g.rotate(i*P2/n);const q=g.createLinearGradient(0,0,0,-r);q.addColorStop(0,'#ffffff');q.addColorStop(.75,col);g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-r*.75,-r*.35,-r*.5,-r*1.1,0,-r*.92);g.bezierCurveTo(r*.5,-r*1.1,r*.75,-r*.35,0,0);g.fill();g.restore()}g.fillStyle=mid;g.beginPath();g.arc(0,0,r*.2,0,P2);g.fill();g.restore()}
function leaf(g,x,y,l,a,col,w=.3){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.4,-l*w,l,0);g.quadraticCurveTo(l*.4,l*w,0,0);g.fill();g.restore()}
function splat(g,x,y,r,col,R){g.fillStyle=col;g.beginPath();const n=22;for(let i=0;i<=n;i++){const a=i/n*P2,k=r*(i%2?.62:.85+R()*.45);g[i?'lineTo':'moveTo'](x+Math.cos(a)*k,y+Math.sin(a)*k)}g.lineJoin='round';g.lineWidth=r*.22;g.strokeStyle=col;g.fill();g.stroke();for(let i=0;i<9;i++){const a=R()*P2,d=r*(1.2+R()*.9);g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,r*(.04+R()*.11),0,P2);g.fill()}}
function rough(g,b,j,R,step){g.beginPath();g.moveTo(b.x,b.y+b.h);const n=Math.ceil(b.w/step);for(let i=0;i<=n;i++)g.lineTo(b.x+b.w*i/n,b.y+(R()-.5)*j);g.lineTo(b.x+b.w,b.y+b.h);g.closePath()}
function specks(g,b,R,n,cols,s){g.save();g.clip();for(let i=0;i<n;i++){g.fillStyle=cols[R()*cols.length|0];g.fillRect(b.x+R()*b.w,b.y-s*4+R()*(b.h+s*4),s*(.4+R()),s*(.4+R()))}g.restore()}
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
const bez=(g,...a)=>{g.beginPath();g.moveTo(a[0],a[1]);g.bezierCurveTo(a[2],a[3],a[4],a[5],a[6],a[7]);g.stroke()};
const MONTHFL=['','#e9506b','#d8486a','#f7a8bd','#f9bccb','#e86a8c','#8f86d8','#5f9fd8','#f0a22c','#b678d0','#e8763a','#c9523a','#d23b45'];

/* ───────── 템플릿 ─────────
   f 글꼴 / ink 글자색 / red 휴일 / blue 토요일 / base 바탕색 / fx 사진 효과
   ins 바탕 여백(u) / fr 액자 두께(u) / panel 바탕 그리기 / deco 장식 / cell 날짜 칸 꾸미기 */
export const TEMPLATES=[
{id:'ink',name:'수묵화',f:'Nanum Brush Script',fk:'Gowun Batang',big:1.6,ink:'#1c1d20',red:'#b3261e',blue:'#3a4f6b',base:'#f6f2e7',fx:'ink',
 panel(g,b,u,R){g.fillStyle=this.base;rough(g,b,u*1.6,R,u*.8);g.fill();specks(g,b,R,500,['#e6dfcc','#fffdf6','#d9d0b8'],u*.25)},
 deco(g,W,H,b,u,R){const x0=W-u*9;g.lineCap='butt';
  [[0,1,.85],[-7,.6,.4]].forEach(([dx,s,a])=>{const seg=u*17*s;let y=b.y+u*2,i=0;while(y>-seg){const x=x0+dx*u+Math.sin(y/H*3)*u*2,w=u*2.6*s,q=g.createLinearGradient(x-w/2,0,x+w/2,0);q.addColorStop(0,`rgba(25,27,30,${a})`);q.addColorStop(.45,`rgba(25,27,30,${a*.35})`);q.addColorStop(1,`rgba(25,27,30,${a*.8})`);g.fillStyle=q;rr(g,x-w/2,y-seg+u*.35,w,seg-u*.7,w*.18);g.fill();
    if(i++%2===1||s<1)for(let k=0;k<5;k++)leaf(g,x,y-seg,u*(9+R()*8)*s,Math.PI*(.62+k*.13)+(R()-.5)*.3,`rgba(22,24,27,${a*(.5+R()*.5)})`,.13);y-=seg}});
  const s=u*8,x=b.x+u*5,y=b.y-s*1.35;g.fillStyle='#b3261e';rr(g,x,y,s,s,u*.7);g.fill();g.fillStyle='#fbf4e6';g.font=`700 ${s*.42}px "Gowun Batang",serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('정미',x+s/2,y+s*.3);g.fillText('새해',x+s/2,y+s*.74)}},
{id:'oil',name:'유화',f:'Song Myung',ink:'#3a2413',red:'#a82c1c',blue:'#2c5273',base:'#f2e3c4',fx:'oil',fr:5,
 panel(g,b,u,R){g.save();rough(g,b,u*3,R,u*2.5);g.fillStyle=this.base;g.fill();g.clip();const C=['#f8ecd2','#ecd9b2','#f5e6c8','#e8d2a6','#fbf2df'];for(let i=0;i<900;i++){const x=b.x+R()*b.w,y=b.y+R()*b.h;g.strokeStyle=C[R()*5|0];g.globalAlpha=.55;g.lineWidth=u*(.8+R()*1.6);g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+u*5,y+(R()-.5)*u*3,x+u*9,y+(R()-.5)*u*2);g.stroke()}g.restore()},
 deco(g,W,H,b,u){const t=u*5;[[0,0,W,0,W-t,t,t,t,'#e6bf62','#b98426'],[0,0,t,t,t,H-t,0,H,'#d9ab4b','#a87420'],[W,0,W-t,t,W-t,H-t,W,H,'#9a6718','#d0a145'],[0,H,t,H-t,W-t,H-t,W,H,'#8a5a14','#c8963a']].forEach(p=>{const v=p[1]===p[3]&&p[0]!==p[2]?1:0,q=v?g.createLinearGradient(0,p[1],0,p[5]):g.createLinearGradient(Math.min(p[0],p[2]),0,Math.max(p[0],p[2]),0);q.addColorStop(0,p[8]);q.addColorStop(.5,'#f7dc93');q.addColorStop(1,p[9]);g.fillStyle=q;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[2],p[3]);g.lineTo(p[4],p[5]);g.lineTo(p[6],p[7]);g.fill()});
  g.strokeStyle='#6d460f';g.lineWidth=u*.35;g.strokeRect(t,t,W-2*t,H-2*t);g.strokeStyle='rgba(255,240,190,.7)';g.strokeRect(t*.35,t*.35,W-.7*t,H-.7*t)}},
{id:'comic',name:'만화',f:'Black Han Sans',fk:'Do Hyeon',ink:'#111',red:'#e3171f',blue:'#1261c9',base:'#fff',fx:'comic',ins:3,
 panel(g,b,u,R){const p=()=>{g.beginPath();g.moveTo(b.x,b.y+u*3);g.lineTo(b.x+b.w,b.y-u*2);g.lineTo(b.x+b.w,b.y+b.h);g.lineTo(b.x,b.y+b.h);g.closePath()};p();g.fillStyle='#fff';g.fill();g.save();g.clip();g.fillStyle='#ffd21f';for(let y=0;y<16;y++)for(let x=0;x<26;x++){const r=u*(.95-y*.05-(25-x)*.03);if(r>0){g.beginPath();g.arc(b.x+b.w-(25-x)*u*2-(y%2)*u,b.y-u*2+y*u*1.9,r,0,P2);g.fill()}}g.restore();p();g.lineWidth=u*1.2;g.strokeStyle='#111';g.lineJoin='miter';g.stroke()},
 deco(g,W,H,b,u,R,m){g.fillStyle='#111';for(let i=0;i<46;i++){const a=R()*P2,d=Math.hypot(W,H)*.5,e=d*(.72+R()*.25),w=.008+R()*.012,cx=W/2,cy=H*.33;if(Math.sin(a)>.35)continue;g.beginPath();g.moveTo(cx+Math.cos(a)*e,cy+Math.sin(a)*e);g.lineTo(cx+Math.cos(a-w)*d*1.6,cy+Math.sin(a-w)*d*1.6);g.lineTo(cx+Math.cos(a+w)*d*1.6,cy+Math.sin(a+w)*d*1.6);g.fill()}
  const x=b.x+u*19,y=b.y-u*9,r=u*15;g.beginPath();for(let i=0;i<28;i++){const a=i/28*P2,k=i%2?.74:1.02;g[i?'lineTo':'moveTo'](x+Math.cos(a)*r*k*1.15,y+Math.sin(a)*r*k*.72)}g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=u*.9;g.strokeStyle='#111';g.stroke();g.fillStyle='#e3171f';g.textAlign='center';g.textBaseline='middle';g.font=`${u*8}px "Black Han Sans",sans-serif`;g.save();g.translate(x,y);g.rotate(-.08);g.fillText(['새해다!','1월이다!','설날이다!','봄이다!','꽃놀이!','놀러 가자!','초여름!','휴가다!','바다다!','추석이다!','단풍이다!','쌀쌀해!','벌써 연말!'][m],0,0,r*1.6);g.restore()}},
{id:'paint',name:'페인트',f:'Bagel Fat One',ink:'#23233a',red:'#ee2f5b',blue:'#1583e0',base:'#fff',fx:'paint',
 panel(g,b,u,R){g.fillStyle='#fff';g.beginPath();g.moveTo(b.x,b.y+b.h);let y=b.y;const n=9;g.lineTo(b.x,y);for(let i=0;i<n;i++){const x=b.x+b.w*(i+1)/n,q=b.y+(R()-.5)*u*5;g.lineTo(x-b.w/n*.9,q);g.lineTo(x,q+(R()-.5)*u)}g.lineTo(b.x+b.w,b.y+b.h);g.fill();g.save();g.clip();g.globalAlpha=.05;g.strokeStyle='#23233a';g.lineWidth=u*.2;for(let i=0;i<160;i++){const x=b.x+R()*b.w;g.beginPath();g.moveTo(x,b.y-u*4);g.lineTo(x,b.y+R()*b.h);g.stroke()}g.restore()},
 deco(g,W,H,b,u,R){const C=['#ff4d74','#ffb700','#19b8c9','#6a5cff'];const n=Math.round(W/u/7);let x=0;for(let i=0;i<n+1;i++){const w=u*7.4,l=u*(5+R()*20),c=C[Math.floor(i/n*3.99)%4];g.fillStyle=c;rr(g,x,-u*4,w,l+u*4,[0,0,w/2,w/2]);g.fill();g.fillStyle='rgba(255,255,255,.35)';rr(g,x+w*.2,Math.max(0,l-u*7),w*.14,u*4,u);g.fill();x+=u*7}
  splat(g,W-u*13,b.y-u*3,u*8,C[0],R);splat(g,b.x+u*9,b.y-u*6,u*5.5,C[2],R);splat(g,W-u*28,b.y+u*1,u*3.4,C[1],R)}},
{id:'paper',name:'종이글자',f:'Jua',ink:'#2b2520',red:'#c8321f',blue:'#205f9e',base:'#d9b98c',fx:'paper',
 panel(g,b,u,R){g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=u*2;g.fillStyle='#fffaf0';rough(g,{...b,y:b.y-u*1.4},u*2,R,u*1.1);g.fill();g.restore();g.fillStyle=this.base;rough(g,b,u*1.8,R,u*1.1);g.fill();specks(g,b,R,900,['#c7a271','#e6cba3','#b98f5b'],u*.3)},
 cell(g,x,y,w,h,d,R,u,c){const C=['#fff7e6','#ffd9cf','#cfe8e6','#ffe9a8','#e3dcf5'];g.save();g.translate(x,y);g.rotate((R()-.5)*.16);g.shadowColor='rgba(60,30,0,.4)';g.shadowBlur=u*.7;g.shadowOffsetY=u*.25;g.fillStyle=C[(d*7+3)%5];const s=Math.min(w*.86,h*.9),k=s*.5;g.beginPath();[[-1,-1],[1,-.92],[.95,1],[-.93,.95]].forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]*Math.min(w*.44,k*1.3)+(R()-.5)*s*.08,p[1]*k+(R()-.5)*s*.06));g.fill();g.restore()},
 title(g,b,m,u,R,h,ink){const s=[...`${YEAR}년${m?m+'월':'달력'}`],C=['#c8321f','#1f6f78','#f0b429','#2b2520','#7a4fa3'];let w=Math.min(h*.86,b.w/s.length*.92);s.forEach((t,i)=>{const x=b.x+w*.55+i*w*1.05+(i>4?w*.4:0)-(s.length>7?i*w*.1:0),y=b.y+h*.48;g.save();g.translate(x,y);g.rotate((R()-.5)*.28);g.shadowColor='rgba(60,30,0,.4)';g.shadowBlur=u*.8;g.shadowOffsetY=u*.3;const c=C[i%5];g.fillStyle=i%2?'#fffaf0':c;g.fillRect(-w*.46,-w*.46,w*.92,w*.92);g.shadowColor='transparent';g.fillStyle=i%2?c:'#fffaf0';g.font=`${w*.72}px "${['Jua','Black Han Sans','Song Myung'][i%3]}",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,w*.04);g.restore()})}},
{id:'wood',name:'나무',f:'Hahmlet',ink:'#3a1d0a',red:'#a3210f',blue:'#234a73',base:'#d8a566',fx:'warm',ins:3,
 panel(g,b,u,R){g.fillStyle='#7a4a22';rr(g,b.x+u*.4,b.y+u*.2,b.w-u*1.2,b.h-u*.6,u*.6);g.fill();const n=4,h=b.h/n,C=['#dcae70','#d3a05f','#e0b57a','#d6a566'];for(let i=0;i<n;i++){const y=b.y+i*h;g.save();rr(g,b.x+(i%2)*u*.6,y,b.w-u*.6,h-u*.35,u*.6);g.fillStyle=C[i];g.fill();g.clip();g.strokeStyle='rgba(110,60,20,.22)';const kx=b.x+b.w*(.15+R()*.7),ky=y+h*(.3+R()*.4);for(let k=0;k<20;k++){g.lineWidth=u*(.1+R()*.25);const yy=y+k*h/19,off=(yy-ky);g.beginPath();g.moveTo(b.x,yy);g.bezierCurveTo(kx-u*14,yy,kx-u*7,yy+Math.sign(off)*u*2.2,kx,yy+Math.sign(off)*u*2.2);g.bezierCurveTo(kx+u*7,yy+Math.sign(off)*u*2.2,kx+u*14,yy,b.x+b.w,yy+(R()-.5)*u);g.stroke()}g.fillStyle='rgba(120,65,22,.35)';g.beginPath();g.ellipse(kx,ky,u*2.4,u*1.1,0,0,P2);g.fill();g.fillStyle='rgba(255,240,210,.35)';g.fillRect(b.x,y,b.w,u*.35);g.restore()}
  for(let i=0;i<n;i++)[b.x+u*2.2,b.x+b.w-u*2.2].forEach(x=>{const y=b.y+i*h+h/2;g.fillStyle='#5e4430';g.beginPath();g.arc(x,y,u*.7,0,P2);g.fill();g.fillStyle='#b79c82';g.beginPath();g.arc(x-u*.2,y-u*.2,u*.25,0,P2);g.fill()})},
 deco(g,W,H,b,u,R){g.strokeStyle='#a88450';g.lineWidth=u*1.1;[[b.x+b.w*.18],[b.x+b.w*.82]].forEach(([x])=>{g.beginPath();g.moveTo(x,0);g.lineTo(x,b.y+u*2);g.stroke();g.save();g.strokeStyle='#7c5c2e';g.lineWidth=u*.25;for(let y=0;y<b.y+u*2;y+=u*1.3){g.beginPath();g.moveTo(x-u*.5,y+u*.6);g.lineTo(x+u*.5,y);g.stroke()}g.restore();g.fillStyle='#7c5c2e';g.beginPath();g.arc(x,b.y+u*2,u*1.5,0,P2);g.fill()});
  for(let i=0;i<7;i++)leaf(g,b.x+b.w-u*4,b.y+u*1.5,u*(9+R()*6),-Math.PI*(.25+i*.115),['#4e7a33','#6d9a45','#35602a'][i%3],.28)}},
{id:'flower',name:'꽃',f:'Gowun Batang',fk:'Gowun Dodum',ink:'#5b2a3c',red:'#d62f5c',blue:'#4a6fb5',base:'#fff6f5',fx:'bloom',ins:4,
 panel(g,b,u){g.fillStyle=this.base;rr(g,b.x,b.y,b.w,b.h,u*6);g.fill();g.strokeStyle='#efb4c0';g.lineWidth=u*.35;rr(g,b.x+u*1.3,b.y+u*1.3,b.w-u*2.6,b.h-u*2.6,u*5);g.stroke()},
 deco(g,W,H,b,u,R,m){const c=MONTHFL[m]||'#f08aa5',c2=MONTHFL[(m+5)%12+1];[[b.x+b.w-u*8,b.y-u*5,.95,1],[b.x+u*1.5,b.y+b.h-u*.5,.36,-1]].forEach(([x,y,s])=>{for(let i=0;i<16;i++)leaf(g,x,y,u*(12+R()*9)*s,Math.PI*(.92+R()*1.16),['#5f8f57','#86ad6c','#3f7050'][i%3],.24);[[-13,3,5],[8,-9,5],[-6,-9,6],[5,5,5],[-19,-3,3.6],[1,-15,4],[0,0,9.5]].forEach(([dx,dy,r],i)=>flower(g,x+dx*u*s,y+dy*u*s,r*u*s,i===6?c:i%2?c2:'#ffd3da',i===6?6:5,'#f0b83a',R()*6))});
  for(let i=0;i<16;i++){g.save();g.globalAlpha=.85;leaf(g,R()*W,R()*b.y,u*(2+R()*2),R()*6,c,.42);g.restore()}}},
{id:'space',name:'스페이스',f:'Orbit',ink:'#eef2ff',red:'#ff8fa0',blue:'#8fd0ff',base:'#0d1033',dark:1,fx:'space',ins:4,
 panel(g,b,u,R){const q=g.createLinearGradient(b.x,b.y,b.x+b.w,b.y+b.h);q.addColorStop(0,'#1c1b55');q.addColorStop(1,'#090b22');g.fillStyle=q;rr(g,b.x,b.y,b.w,b.h,u*4);g.fill();g.save();g.clip();for(let i=0;i<190;i++){g.fillStyle=`rgba(255,255,255,${R()*.5})`;g.beginPath();g.arc(b.x+R()*b.w,b.y+R()*b.h,u*(.08+R()*.2),0,P2);g.fill()}g.restore();g.strokeStyle='#7d8cff';g.lineWidth=u*.3;rr(g,b.x,b.y,b.w,b.h,u*4);g.stroke()},
 deco(g,W,H,b,u,R){for(let i=0;i<130;i++){const x=R()*W,y=R()*b.y,s=u*(.12+R()*.3);g.fillStyle=`rgba(255,255,255,${.4+R()*.6})`;g.beginPath();g.arc(x,y,s,0,P2);g.fill()}for(let i=0;i<7;i++){const x=R()*W,y=R()*b.y*.8,s=u*(1.2+R()*1.6);g.fillStyle='#fff';g.beginPath();for(let k=0;k<8;k++){const a=k/8*P2,l=k%2?s*.16:s;g[k?'lineTo':'moveTo'](x+Math.cos(a)*l,y+Math.sin(a)*l)}g.fill()}
  const x=W-u*17,y=b.y-u*9,r=u*10;const ring=(a0,a1)=>{[['#f7d9a5',2.1,1.2],['#c98f5e',1.75,.8]].forEach(([c,k,l])=>{g.strokeStyle=c;g.lineWidth=u*l;g.beginPath();g.ellipse(x,y,r*k*.95,r*k*.25,-.3,a0,a1);g.stroke()})};ring(Math.PI,P2);const q=g.createRadialGradient(x-r*.4,y-r*.4,r*.1,x,y,r*1.05);q.addColorStop(0,'#ffd9a0');q.addColorStop(.55,'#e8855a');q.addColorStop(1,'#6c2b57');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,P2);g.fill();ring(0,Math.PI);
  const p=g.createRadialGradient(u*13,u*15,u,u*15,u*17,u*7);p.addColorStop(0,'#c5f3ff');p.addColorStop(1,'#3a56b8');g.fillStyle=p;g.beginPath();g.arc(u*15,u*17,u*6,0,P2);g.fill()},
 cell(g,x,y,w,h,d,R,u,c){if(!c)return;const r=Math.min(w,h)*.34;g.strokeStyle=c;g.lineWidth=u*.3;g.beginPath();g.arc(x,y-h*.08,r,-.6,4.4);g.stroke();g.fillStyle=c;g.beginPath();g.arc(x+r*Math.cos(-.6),y-h*.08+r*Math.sin(-.6),u*.7,0,P2);g.fill()}},
{id:'mini',name:'미니멀',f:'Gothic A1',ink:'#17171a',red:'#e0322c',blue:'#2463c4',base:'#fff',fx:null,
 panel(g,b){g.fillStyle='#fff';g.fillRect(b.x,b.y,b.w,b.h)}},
{id:'film',name:'필름',f:'Do Hyeon',ink:'#ffd9a0',red:'#ff7a5c',blue:'#8cc7e8',base:'#17120f',dark:1,fx:'film',fr:0,sprk:1,
 panel(g,b,u){g.fillStyle=this.base;g.fillRect(b.x,b.y,b.w,b.h)},
 deco(g,W,H,b,u,R,m){const t=u*8.5;g.fillStyle='#17120f';g.fillRect(0,0,t,H);g.fillRect(W-t,0,t,H);g.fillRect(0,0,W,u*3);const n=Math.round(H/(u*9)),s=H/n;for(let i=0;i<n;i++)for(const x of[u*2.4,W-u*6.1]){g.fillStyle='#f4ede2';rr(g,x,i*s+s*.25,u*3.7,s*.5,u*.8);g.fill()}
  g.save();g.translate(W-u*1.2,H*.3);g.rotate(Math.PI/2);g.fillStyle='#ff9d3c';g.font=`${u*1.9}px "Do Hyeon",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(`▷ ${YEAR}   ${m||12}A   컬러 400`,0,0);g.restore()}},
{id:'news',name:'신문',f:'Song Myung',ink:'#23201c',red:'#a02018',blue:'#2f4a68',base:'#ece5d5',fx:'news',
 panel(g,b,u,R){g.fillStyle=this.base;g.fillRect(b.x,b.y,b.w,b.h);g.beginPath();g.rect(b.x,b.y,b.w,b.h);specks(g,b,R,700,['#dcd3be','#f7f2e6','#cfc5ae'],u*.22);g.fillStyle='#23201c';g.fillRect(b.x+u*4,b.y+u*1.6,b.w-u*8,u*.6);g.fillRect(b.x+u*4,b.y+u*2.7,b.w-u*8,u*.18)},
 deco(g,W,H,b,u,R,m){const h=u*21;g.fillStyle=this.base;g.fillRect(0,0,W,h);g.fillStyle='#23201c';g.textAlign='center';g.textBaseline='middle';g.font=`${u*11}px "Song Myung",serif`;g.fillText('우 리 달 력',W/2,u*9);g.fillRect(u*4,u*15.6,W-u*8,u*.4);g.fillRect(u*4,u*20,W-u*8,u*.2);g.font=`${u*2.5}px "Song Myung",serif`;g.textAlign='left';g.fillText(`${YEAR}년 ${m?m+'월호':'연간호'}`,u*4,u*18.1);g.textAlign='center';g.fillText('사진이 1면',W/2,u*18.1);g.textAlign='right';g.fillText(m?`제${m}호`:'특별판',W-u*4,u*18.1)}},
{id:'pixel',name:'픽셀 게임',f:'Cute Font',big:1.25,ink:'#fff',red:'#ff9a9a',blue:'#9fe0ff',base:'#23307a',dark:1,fx:'pixel',ins:4,
 panel(g,b,u){const s=u*1.1;g.fillStyle='#10163f';g.fillRect(b.x+s,b.y,b.w-2*s,b.h);g.fillRect(b.x,b.y+s,b.w,b.h-2*s);g.fillStyle='#fff';g.fillRect(b.x+2*s,b.y+s,b.w-4*s,b.h-2*s);g.fillRect(b.x+s,b.y+2*s,b.w-2*s,b.h-4*s);g.fillStyle='#23307a';g.fillRect(b.x+2*s,b.y+2*s,b.w-4*s,b.h-4*s)},
 deco(g,W,H,b,u,R,m){const s=u*1.05,H8=['0110110','1111111','1111111','0111110','0011100','0001000'];for(let k=0;k<3;k++)H8.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='1'){g.fillStyle=y===1&&x===1?'#fff':'#ff3b5c';g.fillRect(b.x+u+k*s*8.4+x*s,b.y-u*10+y*s,s+.6,s+.6)}}));
  const t=u*5;const bar=b.w*.42,x=b.x+b.w-bar-u;g.fillStyle='#10163f';g.fillRect(x-s,b.y-u*9.5-s,bar+2*s,t+2*s);g.fillStyle='#fff';g.fillRect(x,b.y-u*9.5,bar,t);g.fillStyle='#ffce3a';g.fillRect(x+s*.6,b.y-u*9.5+s*.6,(bar-s*1.2)*((m||12)/12),t-s*1.2);g.fillStyle='#10163f';g.font=`${u*5.4}px "Cute Font",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(`2027 레벨 ${m||12}`,x+bar/2,b.y-u*7)}},
{id:'stitch',name:'자수',f:'Gaegu',big:1.3,ink:'#4b3527',red:'#c22f3c',blue:'#2f5f9a',base:'#eee4d2',fx:'stitch',
 panel(g,b,u,R){g.fillStyle=this.base;g.fillRect(b.x,b.y,b.w,b.h);g.strokeStyle='rgba(150,125,90,.2)';g.lineWidth=u*.12;g.beginPath();for(let x=b.x;x<b.x+b.w;x+=u*.7){g.moveTo(x,b.y);g.lineTo(x,b.y+b.h)}for(let y=b.y;y<b.y+b.h;y+=u*.7){g.moveTo(b.x,y);g.lineTo(b.x+b.w,y)}g.stroke();const s=u*1.05,X=(x,y,c)=>{g.strokeStyle=c;g.lineWidth=s*.34;g.lineCap='round';g.beginPath();g.moveTo(x+s*.15,y+s*.15);g.lineTo(x+s*.85,y+s*.85);g.moveTo(x+s*.85,y+s*.15);g.lineTo(x+s*.15,y+s*.85);g.stroke()},P=['...r.r...','..rrrrr..','..rryrr..','...rrr...','g...g...g','.gg.g.gg.','...ggg...'],C={r:'#c22f3c',y:'#efb633',g:'#4b8052'};const n=Math.floor(b.w/s/11),o=(b.w-n*11*s)/2;for(let k=0;k<n;k++)P.forEach((r,y)=>[...r].forEach((c,x)=>C[c]&&X(b.x+o+(k*11+x+1)*s,b.y+(y+1)*s,k%2&&c==='r'?'#2f5f9a':C[c])))},top:8},
{id:'hanok',name:'한옥 창살',f:'Gowun Batang',ink:'#33241a',red:'#b02a1c',blue:'#2f5375',base:'#f8f1e0',fx:null,ins:3,grid:'#5d3a22',
 panel(g,b,u,R){g.fillStyle='#5d3a22';g.fillRect(b.x-u*.4,b.y-u*.4,b.w+u*.8,b.h+u*.8);g.fillStyle=this.base;g.fillRect(b.x+u*1.4,b.y+u*1.4,b.w-u*2.8,b.h-u*2.8);g.strokeStyle='rgba(190,170,130,.4)';g.lineWidth=u*.1;for(let i=0;i<130;i++){const x=b.x+u*2+R()*(b.w-u*8),y=b.y+u*3+R()*(b.h-u*7);bez(g,x,y,x+u*2,y+(R()-.5)*u*2,x+u*3,y,x+u*4,y+(R()-.5)*u*2)}},
 deco(g,W,H,b,u){const L=(x,y,w,h)=>{g.fillStyle='#5d3a22';g.fillRect(x,y,w,h);g.fillStyle='rgba(255,220,170,.22)';w>h?g.fillRect(x,y,w,h*.25):g.fillRect(x,y,w*.25,h)};const t=u*1.1,top=u*2,bot=b.y-u*2,s=u*13;L(0,0,W,u*3);L(0,0,u*2.6,H);L(W-u*2.6,0,u*2.6,H);L(0,H-u*2.6,W,u*2.6);L(0,bot,W,u*2.2);
  for(const e of bot>H?[0]:[0,1]){const x0=e?W-u*2.6-s:u*2.6;L(e?x0:x0+s-t,top,t,bot-top);const n=Math.round((bot-top)/(s*.62));for(let i=1;i<n;i++)L(x0,top+(bot-top)*i/n,s,t*.8);L(x0+s/2,top,t*.8,bot-top)}}},
{id:'chalk',name:'칠판',f:'Nanum Pen Script',big:1.55,ink:'#f6f6ee',red:'#ffb0ab',blue:'#a9dcf5',base:'#23453c',dark:1,fx:'chalk',fr:3.4,
 panel(g,b,u,R){g.fillStyle=this.base;g.fillRect(b.x,b.y,b.w,b.h);g.save();for(let i=0;i<26;i++){g.strokeStyle=`rgba(255,255,255,${.015+R()*.03})`;g.lineWidth=u*(4+R()*7);const x=b.x+R()*b.w,y=b.y+R()*b.h;g.beginPath();g.moveTo(x,y);g.lineTo(x+u*(10+R()*25),y+(R()-.5)*u*12);g.stroke()}g.restore();g.setLineDash([u*1.6,u*.8]);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=u*.35;g.beginPath();g.moveTo(b.x+u*5,b.y+u*.6);g.lineTo(b.x+b.w-u*5,b.y+u*.6);g.stroke();g.setLineDash([])},
 deco(g,W,H,b,u){const t=u*3.4;g.fillStyle='#a06a35';g.fillRect(0,0,W,t);g.fillRect(0,H-t,W,t);g.fillRect(0,0,t,H);g.fillRect(W-t,0,t,H);g.fillStyle='rgba(255,230,190,.4)';g.fillRect(0,0,W,t*.2);g.fillRect(0,H-t,W,t*.2);g.strokeStyle='rgba(60,30,10,.5)';g.lineWidth=u*.3;g.strokeRect(t,t,W-2*t,H-2*t);
  g.strokeStyle='rgba(255,255,240,.92)';g.lineWidth=u*.55;g.lineCap='round';const x=u*16,y=u*16,r=u*5;g.beginPath();g.arc(x,y,r,0,P2);for(let i=0;i<10;i++){const a=i/10*P2;g.moveTo(x+Math.cos(a)*r*1.35,y+Math.sin(a)*r*1.35);g.lineTo(x+Math.cos(a)*r*1.8,y+Math.sin(a)*r*1.8)}g.stroke();g.beginPath();g.arc(x,y+u*.4,r*.5,.3,2.8);g.stroke();
  g.strokeStyle='#ffd76b';const cx=W-u*16,cy=u*15;g.beginPath();for(let i=0;i<=5;i++){const a=-Math.PI/2+i*P2*2/5;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*u*6,cy+Math.sin(a)*u*6)}g.stroke()}},
{id:'glass',name:'스테인드글라스',f:'Diphylleia',ink:'#1c1a2b',red:'#b4203a',blue:'#1f4fa3',base:'#fbf6e9',fx:'glass',ins:3,top:4,
 panel(g,b,u,R){const C=['#d8324a','#f2a531','#2b8f8a','#2f5fc0','#8a49b5','#f0d04a'],t=u*4.4;g.fillStyle='#1b1a20';g.fillRect(b.x-u*.5,b.y-u*.5,b.w+u,b.h+u);const nx=Math.round(b.w/(u*8)),ny=Math.round(b.h/(u*8)),cw=b.w/nx,ch=b.h/ny,p=u*.5;let k=0;for(let i=0;i<nx;i++)for(const y of[b.y,b.y+b.h-t]){g.fillStyle=C[(k++*5+i)%6];g.fillRect(b.x+i*cw+p/2,y+p/2,cw-p,t-p)}for(let j=0;j<ny;j++)for(const x of[b.x,b.x+b.w-t]){g.fillStyle=C[(k++*5+j)%6];g.fillRect(x+p/2,b.y+j*ch+p/2,t-p,ch-p)}g.fillStyle='#1b1a20';g.fillRect(b.x+t-p,b.y+t-p,b.w-2*t+2*p,b.h-2*t+2*p);g.fillStyle=this.base;g.fillRect(b.x+t,b.y+t,b.w-2*t,b.h-2*t)},bot:4},
...SEASONS
];
const FONTS=[...new Set(TEMPLATES.flatMap(t=>[t.f,t.fk]).filter(Boolean))];
const GLYPHS='0123456789.·년월일화수목금토달력음'+Object.values(HOLIDAYS).join('')+EN.join('')+'새해다설날이봄꽃놀러가자초여름휴바추석단풍쌀쌀벌써연말정미우리호사진면제특별판간컬러레벨!▷A';
export const loadFont=(t,extra='')=>Promise.all([t.f,t.fk,...(t.id==='paper'?['Black Han Sans','Song Myung']:[])].filter(Boolean).map(f=>document.fonts.load(`20px "${f}"`,GLYPHS+extra).catch(()=>0)));

/* ───────── 그리기 ───────── */
/* 가로 화면 + 세로 사진: 왼쪽에 사진, 나머지는 흐린 배경으로 채운다 */
function placeSide(g,img,W,h,o){const t=mk(28,Math.max(8,28*h/W)),tg=t.getContext('2d');tg.drawImage(img,img.width*.86,0,img.width*.14,img.height*.62,0,0,t.width,t.height);g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(t,-W*.03,-h*.03,W*1.06,h*1.06);g.restore();
  const rw=W*.6,c=mk(rw,h),cg=c.getContext('2d');placePhoto(cg,img,c.width,0,c.height,{...o,side:0});const q=cg.createLinearGradient(c.width*.8,0,c.width,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'#000');cg.globalCompositeOperation='destination-out';cg.fillStyle=q;cg.fillRect(c.width*.8,0,c.width*.2+1,c.height);g.drawImage(c,0,0)}
function placePhoto(g,img,W,H,h,o){if(o.side)return placeSide(g,img,W,h,o);const iw=img.width,ih=img.height,s=Math.max(W/iw,h/ih)*(o.zoom||1),w=iw*s,hh=ih*s;g.drawImage(img,(W-w)*(o.px??.5),(h-hh)*(o.py??.5),w,hh)}
export const fxCache=new Map();
export function photoFx(img,key,fx,W,H,h,o){if(!FX[fx])return null;const k=[key,fx,W,H,h|0,o.zoom,o.px,o.py,o.side].join();if(fxCache.has(k))return fxCache.get(k);const s=Math.min(1,1300/Math.max(W,h)),c=mk(W*s,h*s),g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);placePhoto(g,img,c.width,0,c.height,o);const d=g.getImageData(0,0,c.width,c.height),r=FX[fx](d.data,c.width,c.height);d.data.set(r);for(let i=3;i<d.data.length;i+=4)d.data[i]=255;g.putImageData(d,0,0);fxCache.set(k,c);if(fxCache.size>24)fxCache.delete(fxCache.keys().next().value);return c}

/* o: {T, month(0=연간), alpha, white, fx(0~1), fxn(사진 필터 이름, 'auto'면 프레임에 맞춤), fit:'full'|'top', mon(월요일 시작), lunar, names, marks:{'m-d':'라벨'}, zoom,px,py, phone} */
export function render(cv,W,H,img,key,o){
  cv.width=W;cv.height=H;const g=cv.getContext('2d'),T=o.T,fxn=o.fxn===undefined||o.fxn==='auto'?T.fx:o.fxn,u=Math.min(W,H)/100,m=o.month,wide=W>H,side=o.side=!!(m&&W>H*1.15&&img.height>img.width),land=wide&&!side,R=rng(m*97+T.id.length*31+7);
  const ins=(T.ins||0)*u,fr=(T.fr||0)*u,safe=o.phone?H*.045:0,ah=o.ah||1,aw=o.aw||1,ph=Math.min(H*(m?(land?.52:o.phone?.4:.45):(land?.62:.58))*ah,H*.9-2*(fr+ins)-(o.phone?H*.08:0));
  const b={x:fr+ins,w:W-2*(fr+ins),h:ph};b.y=H-fr-ins-(ins?safe:0)-ph-(ins?0:safe*.6);if(side){b.w=W*.48-fr-ins;b.x=W-fr-ins-b.w;b.h=Math.min(H*.74*ah,H*.94)-fr-ins;b.y=H-fr-ins-b.h}
  {const w=b.w*aw;b.x+=side?b.w-w:(b.w-w)/2;b.w=w}
  if(!ins)b.h=H-fr-b.y;cv.area=[b.x/W,b.y/H,b.w/W,b.h/H];
  const h=o.fit==='top'&&!side?b.y+u*5:H;
  g.fillStyle=T.base;g.fillRect(0,0,W,H);
  g.save();g.beginPath();g.rect(0,0,W,h);g.clip();placePhoto(g,img,W,0,h,o);const fc=o.fx>0&&photoFx(img,key,fxn,W,H,h,o);if(fc){g.globalAlpha=o.fx;g.imageSmoothingEnabled=fxn!=='pixel';g.drawImage(fc,0,0,W,h)}g.restore();
  // 바탕은 따로 그린 뒤 진하기만큼 얹는다
  if(o.alpha>0){const L=mk(W,H),l=L.getContext('2d');T.panel(l,b,u,R);if(o.white){l.globalCompositeOperation='source-atop';l.fillStyle='rgba(255,255,255,.94)';l.fillRect(0,0,W,H)}g.globalAlpha=o.alpha;g.drawImage(L,0,0);g.globalAlpha=1}
  g.save();T.deco&&T.deco(g,W,H,side&&T.grid?{...b,y:H+u*4}:b,u,rng(m*13+5),m);g.restore();
  const wd=o.white&&T.dark&&o.alpha>.45,C={ink:wd?'#1c1d2b':T.ink,red:wd?'#d62a35':T.red,blue:wd?'#1f63c4':T.blue};
  const halo=o.alpha<.8?(wd||(o.white&&!T.dark)?'#fff':T.dark?'#05060f':'#fff'):null;
  const sx=(T.sprk?9:4)*u,pt=(4.5+(T.top||0))*u,pb=(2.5+(T.bot||0)+(T.low||0))*u+(ins?0:safe*.9),lr=sx+(T.bot||0)*u*.7,a={x:b.x+lr,y:b.y+pt,w:b.w-2*lr,h:b.h-pt-pb};
  g.lineCap='butt';g.setLineDash([]);if(halo){g.shadowColor=halo;g.shadowBlur=u*1.2}
  const ff=`"${T.f}","Gowun Dodum",sans-serif`,fk=`"${T.fk||T.f}","Gowun Dodum",sans-serif`,big=T.big||1;
  const txt=(s,x,y,px,col,al='center',f=ff,mw)=>{g.font=`${px}px ${f}`;if(mw){const w=g.measureText(s).width;if(w>mw)g.font=`${px*mw/w}px ${f}`}g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y);if(halo)g.fillText(s,x,y)};
  if(!m){ // 1년 한 장
    const th=a.h*.09,cols=land?6:3,rows=12/cols;T.title?T.title(g,{...a,h:th},0,u,R,th*1.1,C.ink):txt(`${YEAR}`,a.x,a.y+th*.4,th*1.1*big,C.ink,'left');
    const gx=u*3,cw=(a.w-gx*(cols-1))/cols,ch=(a.h-th*1.25)/rows;
    for(let k=1;k<=12;k++){const x=a.x+((k-1)%cols)*(cw+gx),y=a.y+th*1.25+Math.floor((k-1)/cols)*ch;const r=ch*.86/7.4,c=cw/7;txt(`${k}월`,x+c*.15,y+r*.5,r*.95*big,C.ink,'left',ff);const f=(firstDay(k)-(o.mon?1:0)+7)%7;for(let d=1;d<=daysIn(k);d++){const i=f+d-1,wd=(firstDay(k)+d-1)%7,hol=HOLIDAYS[k+'-'+d],mk=o.marks[k+'-'+d],X=x+(i%7+.5)*c,Y=y+r*(1.75+Math.floor(i/7));if(mk){g.fillStyle=C.red;g.beginPath();g.arc(X,Y,Math.min(c,r)*.52,0,P2);g.fill()}txt(d,X,Y,Math.min(c*.66,r*.86)*big,mk?(T.dark&&!wd?T.base:'#fff'):hol||wd===0?C.red:wd===6?C.blue:C.ink)}}
    return cv}
  let G=a,th;if(land){const tw=a.w*.2;th=a.h*.3;if(T.title)T.title(g,{...a,w:tw*.95},m,u,R,th*.55,C.ink);else{txt(m,a.x,a.y+a.h*.22,a.h*.42*big,C.ink,'left');txt(EN[m],a.x,a.y+a.h*.54,a.h*.095*big,C.ink,'left',ff,tw*.85);txt(YEAR,a.x,a.y+a.h*.67,a.h*.085*big,C.ink,'left')}G={x:a.x+tw,y:a.y,w:a.w-tw,h:a.h}}
  else{th=a.h*.19;if(T.title)T.title(g,a,m,u,R,th*.92,C.ink);else{const s=th*1.0*big;txt(m,a.x+u*.5,a.y+th*.42,s,C.ink,'left');const nw=g.measureText(m).width;txt(EN[m],a.x+nw+u*2.6,a.y+th*.36,th*.36*big,C.ink,'left');txt(YEAR,a.x+nw+u*2.6,a.y+th*.72,th*.27*big,C.ink,'left',ff)}G={x:a.x,y:a.y+th,w:a.w,h:a.h-th}}
  const f=(firstDay(m)-(o.mon?1:0)+7)%7,n=daysIn(m),rows=Math.ceil((f+n)/7),wh=G.h*.1,cw=G.w/7,rh=(G.h-wh)/rows;
  for(let i=0;i<7;i++){const w=(i+(o.mon?1:0))%7;txt(WD[w],G.x+(i+.5)*cw,G.y+wh*.45,Math.min(wh*.56,cw*.3)*(big>1?1.25:1),w===0?C.red:w===6?C.blue:C.ink,'center',ff)}
  if(T.grid){g.save();g.shadowColor='transparent';g.globalAlpha=.6;g.fillStyle=T.grid;for(let r=0;r<=rows;r++)g.fillRect(G.x,G.y+wh+r*rh-u*.15,G.w,u*.3);for(let c=0;c<=7;c++)g.fillRect(G.x+c*cw-u*.15,G.y+wh,u*.3,rows*rh);g.restore()}
  const ns=Math.min(cw*.5,rh*.5),ss=Math.max(Math.min(rh*.2,cw*.19),u*1.25);
  for(let d=1;d<=n;d++){const i=f+d-1,x=G.x+(i%7+.5)*cw,y=G.y+wh+(Math.floor(i/7)+.5)*rh,w=(firstDay(m)+d-1)%7,k=m+'-'+d,hol=HOLIDAYS[k],mark=o.marks[k],col=hol||w===0?C.red:w===6?C.blue:C.ink;
    if(T.cell){g.save();T.cell(g,x,y,cw,rh,d,R,u,mark?C.red:hol?C.red:null);g.restore()}
    const lu=o.lunar&&toLunar(m,d),sub=mark||(o.names&&hol)||(lu&&(lu[1]===1||lu[1]===15)?`음 ${lu[0]}.${lu[1]}`:'');
    if(mark&&!T.cell){g.save();g.shadowColor='transparent';g.globalAlpha=.2;g.fillStyle=C.red;g.beginPath();g.arc(x,y-rh*.12,Math.min(cw,rh)*.36,0,P2);g.fill();g.restore()}
    txt(d,x,y-rh*.12,ns*big,col);if(sub)txt(sub,x,y+rh*.29,ss,mark?C.red:hol?col:C.ink,'center',fk,cw*(T.cell?.78:.96))}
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
