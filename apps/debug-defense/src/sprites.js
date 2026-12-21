import { CARDS } from './data.js';
// 도트 스프라이트: 왼쪽 절반(8칸)만 그리고 거울로 뒤집는다. 외곽선과 명암은 자동.
const PAL={k:'#1b1d2e',w:'#ffffff',s:'#ffdcb8',p:'#ff9aa8',r:'#f0483e',R:'#b52b34',y:'#ffd23f',o:'#ff9a3c',O:'#d86a1e',g:'#6fd06a',G:'#3a9a55',b:'#4b8bf5',B:'#2c58b8',c:'#6fe0f5',C:'#2aa3c4',v:'#a57cf5',V:'#6b49c4',n:'#b07a45',N:'#74492b',e:'#d3dce8',E:'#8492a8',d:'#3b4663',m:'#ff7db8',t:'#2fcfa8',T:'#17917a',l:'#fff3a8'};
const FACE=['.hssskss','.hssskss','.hspssss','..ssssss'];
const unit=(hat,body,h,face)=>[...hat,...(face||FACE).map(r=>r.replace(/h/g,h)),...body];
const BODY=a=>['...aaaaa','..saaaaa','..saaaaa','...aaaaa','...kk...'].map(r=>r.replace(/a/g,a));
const ART={
react:unit(['....c..c','..cccccc','.ccccccc','.ccccccc','.wwwwwww'],['...bbbbb','..sbbwbb','..sbbbbb','...ddddd','...kk...'],'C'),
ts:unit(['.......r','....eerr','..eeeeee','.eeeeeee','.EEEEEEE'],['...BBBBB','..eBBBww','..eBBBwB','...BBBBB','...kk...'],'e'),
node:unit(['......gg','....gggg','...ggggg','..gggggg','.ggGGGGG'],BODY('G'),'g'),
redis:unit(['........','...rrrrr','..rrrrrr','.rrrrrrr','.RRRRRyR'],['...rrrrr','..srrrrr','..sRRRRR','...rrrrr','...kk...'],'r',['.hssskss','.hssskss','.hrrrrrr','..rrrrrr']),
db:unit(['......VV','.....VVV','....VVVV','...VVyyy','VVVVVVVV'],['..VVVVVV','..sVVVyy','..sVVVVV','..VVVVVV','..VVVVVV'],'e',['.hssskss','.hssskss','.hspssss','..eeeeee']),
auth:unit(['........','..dddddd','.ddddddd','.dddddyy','.kkkkkkk'],['...ddddd','..sddddy','..sddddd','...ddddd','...kk...'],'n'),
docker:['........','........','.CCCCCCC','.CcCcCcC','.CcCcCcC','.CCCCCCC','.cccwwcc','.cccwkcc','.cccwkcc','.cpccccc','.ccccckk','.CCCCCCC','..kk....','..kk....'],
typo:['........','........','......gg','....gggg','...ggwwg','..ggwggg','..gggggg','.gggkkgg','.gggkkgg','.gpggggg','.ggggggk','.GGGGGGG','..GGGGGG'],
undef:['........','....eeee','..eewwww','..ewwwww','.ewwwwww','.ewwkkww','.ewwkkww','.ewpwwww','.ewwwwkk','.ewwwwkk','.ewwwwww','.eewwwww','.ee.ew.e','.e...e..'],
css:['.o......','ooo...ww','o.o...wk','ooo...ww','.oo..oo.','..oooooo','.ooooooo','oooooooo','ooopoooo','.ooooook','..OOOOOO','.O.O.O..','O.O.O...'],
rerender:['..mm....','..mmm...','..mpm...','..mpm...','..mpmm..','..mmmmmm','.mmmmmmm','.mmmkkmm','.mmmkkmm','.mwwmmmm','.mmmmmmw','..mmmmmm','..mmwwww','..mmwwww','..mm..mm'],
e404:['........','....vvvv','..vvvvvv','.vvvvvvv','.vvwwwvv','.vvwkwvv','.vvwwwvv','.vvvvvvv','.vvvvkkk','.vvvkvvv','..vvvvvv','...VVVVV','...VV...','..VV....'],
timeout:['........','........','.....ttt','...tttTt','..ttTttt','.ttttTtt','.tTttttT','.TTTTTTT','.gggkggg','.gggkggg','.gpggggg','..gggggk','.gg.....','.gg.....'],
n1:['........','........','........','.EE.....','EppE....','EppEEEEE','.EEEEEEE','.EEEkEEE','.EEEkEEE','..EwwwEE','..EEEwpp','...EEEEE','..EE.EE.'],
inject:['........','...ggggg','..gggggg','..ggyygg','..ggykgg','..gggggg','...ggggg','.....grr','...GGGgr','..GGGggg','.gg.....','.ggggggg','..GGGGGG'],
leak:['........','...bbbbb','..bbwwbb','.bbwbbbb','.bbbbbbb','.bbbkkbb','.bbbkkbb','.bpbbbbb','.bbbbbkk','..bbbbbb','...BBBBB','.....BBB','......BB','.......w','.......w'],
key:['........','...ddddd','..dddddd','.ddddddd','.kkkkkkk','.kwwkkkk','.kwkkkkk','.kkkkkkk','..ssssss','...ddddd','..sddyyy','..sddyky','...ddyyy','...kk...'],
senior:['........','..eeeeee','.eeeeeee','.eesssss','.kkkkkss','.kwwkkkk','.kwkkwkk','.kkkkkss','.sspssss','..eeeeee','..dddwwr','.sdddwwr','.sddddwr','..dddddd','...kk...'],
hat:['....wwww','...wwwww','...wwwww','...kkkkk','wwwwwwww','..ssssss','..kkkkss','..skkkss','..spssss','...sssss','..wwwwwb','.swwwwwb','.swwwwww','..wwwwww','...dd...'],
qa:['........','..nnnnnn','.nnnnnnn','.nnnnnss','.nnsssss','.nsskkss','.nsskkss','.nspssss','..ssssss','..tttttt','.sttwwww','.sttwkkw','..ttwwww','..tttttt','...kk...'],
devops:['........','..oooooo','.ooooooo','.oooooyy','OOOOOOOO','.nsskkss','.nsskkss','.nspssss','..ssssss','..oooooo','.soyoyoy','.soooooo','..oooooo','..dddddd','...kk...'],
pm:['.....m..','..mmmmmm','.mmmmmmm','.mmmssss','.mmsssss','.msskkss','.msskkss','.mspssss','.mssssss','..bbbbbb','.sbbwwww','.sbbwggw','..bbwyyw','..bbwwww','...kk...'],
pair:['.......y','.......E','..wwwwww','.wwwwwww','.wkkkkkk','.wkttkkk','.wkttkkk','.wkkkktt','.wwwwwww','..wwwwww','...tttww','.wwttwww','.w.wwwww','...wwwww','...EE...'],
spag:['...yyy..','.yy..yyy','yyoyyyoy','.yyyoyyy','yoyyyyyy','yywwwyyo','oywkwyyy','yywwwyoy','.yyyyyyy','yyoykkkk','.yyyykkk','rryyoyyy','eeeeeeee','.eeeeeee','..EEEEEE'],
cors:['........','..eeeeee','.eeeeeee','.eEEEEEE','.eEkkkkk','.eEkrrkk','.eEkkkkk','.eeeeeee','..eeEeEe','RRRrrrrr','RrRrrrry','RyRrrryy','RrRrrrry','RRREEEEE','...EE...'],
ddos:['r......r','rr....rr','.rr.rrrr','..rrrrrr','.rrrrrrr','.rrkkrrr','.rryykrr','.rryyyrr','.rrrrrrr','.rkkkkkk','.rkwkwkw','..kkkkkk','..RRRRRR','.RR..RR.','.RR..RR.'],
schema:['y.......','yy...ttt','.y..tttt','...ttttt','T.tttttt','TTttwwtt','TTttwktt','TTTtwktt','TTTttttt','.TTttttt','..tttttk','..ttllll','.tttllll','..ttllll','..TT.TT.'],
bill:['......oy','......nn','.....nnd','...ddddd','..dddddd','.ddwwddd','.dwddddd','.dddkkdd','.ddyyydd','.ddykydd','.ddddddd','.ddkyyyy','..dkkkkk','..dddddd','..oo....'],
bot:['........','........','........','......rr','....eeee','...eeeee','...ekkkk','...ekrkk','...ekkkk','...eeeee','....EEEE','...EE...'],
noodle:['........','........','........','........','...yyy..','..yoyyyy','.yyyyyoy','.yykyyyy','.yykyyyy','.oyyyyyk','..yyoyyy','...yyyy.'],
server:['.eeeeeee','.eEEEEEE','.eddddkk','.eddgddd','.eEEEEEE','.edddwwd','.eddwkdd','.eddwkdd','.edpdddd','.eddddkk','.eEEEEEE','.eddgdyd','.eddddkk','.eEEEEEE','.eeeeeee','..kk....'],
portal:['...VVVVV','..VvvvvV','.Vvvmmmm','.Vvmmwww','.Vvmwkkk','.Vvmwkkk','.Vvmwkkk','.Vvmwkkk','.Vvmwkkk','.Vvmmwww','.Vvvmmmm','..Vvvvvv','.EEEEEEE'],
p0:['......GG','....GGgg','...Ggggg','..Gggggg','..Gggggg','.Gggggyg','.Ggrgggg','.Ggggggg','..GGgggg','....GGGG','......nN','......nN','.....nnN'],
p1:['..GGG...','.GggGG..','Gg..ggGg','G..ggggg','..gg.gnn','..g...nN','......nN','.....nN.','.....nN.','....llll','..llllll'],
p2:['........','.....OOO','...OOooo','..Ooooll','..Oooooo','.OOooOoo','.Ooooooo','.OOOOOOO','.OOOOOOO'],
p3:['..eeeeee','.ewwwwww','.eeeeeee','.VvvvvvV','.Vvvvvvv','.eeeeeee','.VvvvvvV','.Vvvvyvv','.eeeeeee','.VvvvvvV','..VVVVVV'],
p4:['........','......ww','....wwww','.ww.wwww','.wwwwwww','wwwwwwww','wwwwwwww','.eeeeeee']
};
export const SPR={};
function mk(name){
  const rows=ART[name],h=rows.length,S=18,c=document.createElement('canvas');c.width=S;c.height=h+2;
  const x=c.getContext('2d'),g=[];
  rows.forEach((r,j)=>{const a=(r+'........').slice(0,8).split('');g.push([...a,...a.slice().reverse()])});
  const at=(i,j)=>g[j]&&g[j][i]&&g[j][i]!=='.';
  for(let j=-1;j<=h;j++)for(let i=-1;i<=16;i++){
    if(at(i,j)){x.fillStyle=PAL[g[j][i]];x.fillRect(i+1,j+1,1,1);
      if(!'kw'.includes(g[j][i])){
        if(i>11||!at(i,j+1)){x.fillStyle='rgba(30,20,70,.16)';x.fillRect(i+1,j+1,1,1)}
        else if(!at(i,j-1)){x.fillStyle='rgba(255,255,255,.32)';x.fillRect(i+1,j+1,1,1)}}
    }else if(at(i-1,j)||at(i+1,j)||at(i,j-1)||at(i,j+1)){x.fillStyle=PAL.k;x.fillRect(i+1,j+1,1,1)}
  }
  const f=document.createElement('canvas');f.width=S;f.height=h+2;const y=f.getContext('2d');
  y.drawImage(c,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#fff';y.fillRect(0,0,S,h+2);
  SPR[name]={c,f,w:S,h:h+2,url:c.toDataURL()};
}
Object.keys(ART).forEach(mk);
// 업그레이드·조작 카드용 글자 타일
const ICON={r0:'p0',r1:'p1',r2:'p2',r3:'p3',r4:'p4'},TILE={npm:'npm',token:'T',merge:'><',conflict:'<<<',major:'v2',rollback:'<<',hotfix:'FIX',log:'>_',async:'...',index:'A-Z',cdn:'CDN',cache:'HIT',lb:'LB',cicd:'PIPE',auto:'CI',backup:'BAK',webhook:'HOOK',refactor:'{ }',test:'OK',monitor:'CPU',scale:'x2',oss:'OSS',friday:'FRI',stackof:'Q&A',debt:'-$',breaking:'v2',postm:'LOG',fullstack:'FULL',tsx:'TSX',caching:'HIT',rls:'RLS',micro:'MSA',seed:'$',scaleup:'+HP',boiler:'NEW',cron:'* *'},TU={};
function tile(id){if(TU[id])return TU[id];const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),[hi,lo]={act:'cC',up:'yo',event:'oO',combo:'gG',shop:'vV'}[CARDS[id].k];x.fillStyle=PAL.k;x.fillRect(6,0,84,96);x.fillRect(0,6,96,84);x.fillStyle=PAL[hi];x.fillRect(8,8,80,72);x.fillStyle=PAL[lo];x.fillRect(8,78,80,10);const s=TILE[id];x.fillStyle=PAL.k;x.font='900 '+[0,56,44,32,25][s.length]+'px ui-monospace,Menlo,Consolas,monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(s,48,46);return TU[id]=c.toDataURL()}
export const icon=id=>TILE[id]?tile(id):(SPR[id]||SPR[ICON[id]]).url;
