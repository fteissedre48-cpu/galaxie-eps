/* ==================== QR codes (fabriqués hors ligne) et format des échanges PC ↔ téléphone ====================
   Ce fichier est inclus à la fois dans le logiciel et dans la page du téléphone. */
/* ---------- fabrication d’un QR code (modèle 2, correction L ou M, octets ou chiffres) ---------- */
const QRX=(()=>{
const ECW={L:[7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
 M:[10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28]};
const NBL={L:[1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],
 M:[1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49]};
const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
const dataCw=(v,e)=>Math.floor(raw(v)/8)-ECW[e][v-1]*NBL[e][v-1];
const EXP=[],LOG=[];{let x=1;for(let i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11d}for(let i=255;i<512;i++)EXP[i]=EXP[i-255]}
const mul=(a,b)=>a&&b?EXP[LOG[a]+LOG[b]]:0;
function gen(n){let g=[1];for(let i=0;i<n;i++){const h=new Array(g.length+1).fill(0);g.forEach((c,j)=>{h[j]^=c;h[j+1]^=mul(c,EXP[i])});g=h}return g}
function ecc(data,n){const g=gen(n),r=new Array(n).fill(0);data.forEach(d=>{const f=d^r.shift();r.push(0);for(let i=0;i<n;i++)r[i]^=mul(g[i+1],f)});return r}
function bits(text,v,num,bytes){const b=[],put=(x,n)=>{for(let i=n-1;i>=0;i--)b.push((x>>>i)&1)};
  if(num){put(1,4);put(text.length,v<10?10:v<27?12:14);for(let i=0;i<text.length;i+=3){const s=text.slice(i,i+3);put(+s,s.length*3+1)}}
  else{put(4,4);put(bytes.length,v<10?8:16);bytes.forEach(x=>put(x,8))}return b}
function align(v){if(v===1)return[];const n=Math.floor(v/7)+2,st=v===32?26:Math.ceil((v*4+4)/(n*2-2))*2,a=[6];for(let p=v*4+10;a.length<n;p-=st)a.splice(1,0,p);return a}
function codewords(text,ec){const num=/^[0-9]+$/.test(text),bytes=num?null:[...new TextEncoder().encode(text)];let v=1,b;
  for(;;v++){if(v>40)throw new Error("trop de données pour un QR code");b=bits(text,v,num,bytes);if(b.length<=dataCw(v,ec)*8)break}
  const cap=dataCw(v,ec)*8;for(let i=0;i<4&&b.length<cap;i++)b.push(0);while(b.length%8)b.push(0);
  const d=[];for(let i=0;i<b.length;i+=8)d.push(b.slice(i,i+8).reduce((a,x)=>a*2+x,0));for(let p=0xEC;d.length<cap/8;p^=0xFD)d.push(p);
  const nb=NBL[ec][v-1],ne=ECW[ec][v-1],tot=Math.floor(raw(v)/8),short=nb-tot%nb,sl=Math.floor(tot/nb)-ne;const B=[];let k=0;
  for(let i=0;i<nb;i++){const x=d.slice(k,k+sl+(i<short?0:1));k+=x.length;B.push({x,e:ecc(x,ne)})}
  const out=[];for(let i=0;i<=sl;i++)B.forEach(o=>{if(i<o.x.length)out.push(o.x[i])});for(let i=0;i<ne;i++)B.forEach(o=>out.push(o.e[i]));
  return {v,out,d}}
const MASK=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x,y)=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
function fmt(ec,m){const d=(ec==="L"?1:0)<<3|m;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);return (d<<10|r)^0x5412}
function make(text,ec){ec=ec||"L";const {v,out}=codewords(text,ec),n=v*4+17;const M=[...Array(n)].map(()=>new Uint8Array(n)),F=[...Array(n)].map(()=>new Uint8Array(n));
  const set=(x,y,d)=>{M[y][x]=d?1:0;F[y][x]=1};
  for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  [[3,3],[n-4,3],[3,n-4]].forEach(([cx,cy])=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const x=cx+dx,y=cy+dy,r=Math.max(Math.abs(dx),Math.abs(dy));if(x>=0&&x<n&&y>=0&&y<n)set(x,y,r!==2&&r!==4)}});
  const A=align(v),L=A.length-1;A.forEach((y,i)=>A.forEach((x,j)=>{if((i===0&&j===0)||(i===0&&j===L)||(i===L&&j===0))return;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(x+dx,y+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}));
  const drawF=m=>{const f=fmt(ec,m),g=i=>(f>>>i)&1;for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));for(let i=0;i<8;i++)set(n-1-i,8,g(i));for(let i=8;i<15;i++)set(8,n-15+i,g(i));set(8,n-8,1)};
  drawF(0);
  if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=v<<12|r;for(let i=0;i<18;i++){const a=n-11+i%3,c=Math.floor(i/3);set(a,c,(b>>>i)&1);set(c,a,(b>>>i)&1)}}
  let i=0;for(let r=n-1;r>=1;r-=2){if(r===6)r=5;for(let k=0;k<n;k++)for(let j=0;j<2;j++){const x=r-j,up=((r+1)&2)===0,y=up?n-1-k:k;if(!F[y][x]&&i<out.length*8){M[y][x]=(out[i>>>3]>>>(7-(i&7)))&1;i++}}}
  const mask=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&MASK[m](x,y)===0)M[y][x]^=1};
  const pen=()=>{let p=0,dark=0;const line=g=>{let run=1;for(let k=1;k<=n;k++){if(k<n&&g(k)===g(k-1))run++;else{if(run>=5)p+=run-2;run=1}}
      for(let k=0;k+6<n;k++)if(g(k)&&!g(k+1)&&g(k+2)&&g(k+3)&&g(k+4)&&!g(k+5)&&g(k+6)){const w=(a,b)=>{for(let q=a;q<=b;q++)if(q>=0&&q<n&&g(q))return false;return true};if(w(k-4,k-1)||w(k+7,k+10))p+=40}};
    for(let a=0;a<n;a++){line(k=>M[a][k]);line(k=>M[k][a]);for(let b=0;b<n;b++){dark+=M[a][b];if(a<n-1&&b<n-1&&M[a][b]===M[a][b+1]&&M[a][b]===M[a+1][b]&&M[a][b]===M[a+1][b+1])p+=3}}
    return p+10*Math.floor(Math.abs(dark*20-n*n*10)/(n*n))};
  let best=0,bp=1/0;for(let m=0;m<8;m++){drawF(m);mask(m);const p=pen();if(p<bp){bp=p;best=m}mask(m)}
  drawF(best);mask(best);return {n,v,m:M,mask:best}}
function svg(text,ec){const q=make(text,ec),w=q.n+8;let d="";q.m.forEach((r,y)=>{for(let x=0;x<q.n;x++)if(r[x]){let l=1;while(x+l<q.n&&r[x+l])l++;d+=`M${x+4} ${y+4}h${l}v1h-${l}z`;x+=l}});
  return `<svg class="qrsvg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${w}" shape-rendering="crispEdges" role="img" aria-label="QR code"><path fill="#fff" d="M0 0h${w}v${w}H0z"/><path fill="#000" d="${d}"/></svg>`}
return {make,svg,codewords,ecc,fmt}})();

/* ---------- format des échanges ----------
   PC → téléphone : texte placé après le # du lien (jamais envoyé à l’hébergeur).
   téléphone → PC : uniquement des chiffres, pour être lisible par toutes les douchettes. */
const QP=(()=>{
const hash=(s,n)=>{let h=0x811c9dc5;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,0x01000193)>>>0}h^=h>>>15;h=Math.imul(h,0x2c1b3c6d)>>>0;h^=h>>>13;return String((h>>>0)%10**n).padStart(n,"0")};
const E=s=>encodeURIComponent(String(s??"")).replace(/[~.!'()*]/g,c=>"%"+c.charCodeAt(0).toString(16).toUpperCase()),D=s=>decodeURIComponent(s||"");
const q4=v=>v>0?Math.round(v*4):"",f4=s=>s?(+s||0)/4:0;
/* o : {sid, pid, plan, name, cls, n, goal, n1, n2, mach:[{i,k,kg,inc,max:[[variante,kg]…],name}], items:[{slot,cardio,min,sets,reps,kg}]} */
function pack(o){const t=a=>{while(a.length&&a[a.length-1]==="")a.pop();return a.join(".")};
  return ["1",o.sid,o.pid,o.plan,E(o.name),E(o.cls),o.n,o.goal||"",o.n1,o.n2,o.mach.map(m=>t([m.i,m.k,q4(m.kg),q4(m.inc),m.max.map(x=>x[0]+"-"+q4(x[1])).join("_"),E(m.name)])).join(";"),
    o.items.map(x=>x.cardio?`${x.slot}.${x.min}`:`${x.slot}.${x.sets}.${x.reps}.${q4(x.kg)}`).join(";")].join("~")}
function unpack(s){const a=String(s).split("~");if(a[0]!=="1"||a.length<12||!/^\d{5}$/.test(a[1])||!/^\d{6}$/.test(a[2])||!/^\d{3}$/.test(a[3]))throw new Error("QR code non reconnu");
  const n=(x,lo,hi)=>Math.max(lo,Math.min(hi,Math.round(+x)||0));
  const o={sid:a[1],pid:a[2],plan:a[3],name:D(a[4]).slice(0,80),cls:D(a[5]).slice(0,60),n:n(a[6],0,999),goal:GOALS[a[7]]?a[7]:"",n1:n(a[8],1,40),n2:n(a[9],1,40),mach:[],items:[]};
  a[10].split(";").filter(Boolean).forEach(m=>{const p=m.split("."),i=+p[0];if(!/^\d{1,3}$/.test(p[0])||i>139||!CAT[p[1]]||o.mach.some(x=>x.i===i))return;
    o.mach.push({i,k:p[1],kg:f4(p[2]),inc:f4(p[3])||2.5,max:(p[4]||"").split("_").filter(Boolean).map(x=>x.split("-")).map(x=>[n(x[0],0,99),f4(x[1])]),name:D(p[5]).slice(0,80)})});
  a[11].split(";").filter(Boolean).forEach(m=>{const p=m.split("."),i=+p[0];if(!o.mach.some(x=>x.i===i))return;o.items.push(p.length===2?{slot:i,cardio:true,min:n(p[1],1,99)}:{slot:i,sets:n(p[1],1,20),reps:n(p[2],1,200),kg:f4(p[3])})});
  return o}
const crc=s=>{let h=7;for(const c of s)h=(h*31+ +c+1)%9973;return String(h).padStart(4,"0")};
const FE=["facile","moyen","dur"],p=(v,n)=>{const s=String(Math.max(0,Math.min(10**n-1,Math.round(+v)||0)));return s.padStart(n,"0")};
/* entrées : t = 1 séries, 2 minutes, 3 coups de bras, 4 charge maximale ; q = numéro de l’entrée sur ce téléphone */
function packR(o){let s="771"+o.sid+o.pid+o.plan+p(o.tok,4)+p(o.L.length,2);
  o.L.forEach(e=>{const h=e.t+p(e.slot,3),f=String(Math.max(0,FE.indexOf(e.feel)));s+=e.t===1?h+p(e.v,2)+p(e.sets,2)+p(e.reps,3)+p(e.kg*4,4)+f+(e.prog?1:0)+p(e.q,2):e.t===4?h+p(e.v,2)+p(e.kg*4,4)+p(e.reps,1)+p(e.q,2):h+p(e.n,3)+f+(e.prog?1:0)+p(e.q,2)});
  return s+crc(s)}
/* certaines douchettes réglées en clavier américain tapent & é " ' ( - è _ ç à à la place de 1 2 3… sur un PC français */
const AZ={"&":1,"é":2,"É":2,'"':3,"'":4,"(":5,"-":6,"§":6,"è":7,"È":7,"_":8,"!":8,"ç":9,"Ç":9,"à":0,"À":0};
const clean=s=>[...String(s)].map(c=>c>="0"&&c<="9"?c:AZ[c]!=null?AZ[c]:"").join("");
function unpackR(txt){const s=clean(txt);if(!s.startsWith("771")||s.length<27)throw new Error("Ce code ne vient pas d’un téléphone d’élève");
  if(crc(s.slice(0,-4))!==s.slice(-4))throw new Error("Lecture incomplète ou erronée : repasse le QR code");
  let i=3;const g=n=>{const x=s.slice(i,i+n);i+=n;if(x.length<n||i>s.length-4)throw new Error("Code incomplet");return x};
  const o={sid:g(5),pid:g(6),plan:g(3),tok:g(4),L:[]};const n=+g(2);
  for(let k=0;k<n;k++){const t=+g(1),slot=+g(3);if(t===1){const e={t,slot,v:+g(2),sets:+g(2),reps:+g(3),kg:+g(4)/4,feel:FE[+g(1)]||"moyen",prog:g(1)==="1",q:+g(2)};o.L.push(e)}
    else if(t===4)o.L.push({t,slot,v:+g(2),kg:+g(4)/4,reps:+g(1),q:+g(2)});else if(t===2||t===3)o.L.push({t,slot,n:+g(3),feel:FE[+g(1)]||"moyen",prog:g(1)==="1",q:+g(2)});else throw new Error("Code illisible")}
  if(i!==s.length-4)throw new Error("Code illisible");return o}
return {hash,pack,unpack,packR,unpackR,clean}})();
