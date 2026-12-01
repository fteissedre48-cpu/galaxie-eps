/* ==================== Module Excel intégré (remplace SheetJS, fonctionne hors ligne) ====================
   Lecture : .xlsx / .xlsm / .ods / .csv / .txt   ·   Écriture : .xlsx
   Même interface que SheetJS pour les fonctions utilisées par l’application :
   XLSX.read, XLSX.write, XLSX.utils.sheet_to_json, json_to_sheet, book_new, book_append_sheet */
(function(){
"use strict";
const ERR = m => new Error(m);

/* ---------- décompression DEFLATE (RFC 1951) ---------- */
const LBASE=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
const LEXT =[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
const DBASE=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
const DEXT =[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
const CLORD=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
function huff(lengths){
  const count=new Uint16Array(16), offs=new Uint16Array(16), sym=new Uint16Array(lengths.length);
  for(let i=0;i<lengths.length;i++) count[lengths[i]]++;
  count[0]=0;
  for(let i=1;i<16;i++) offs[i]=offs[i-1]+count[i-1];
  for(let i=0;i<lengths.length;i++) if(lengths[i]) sym[offs[lengths[i]]++]=i;
  return {count,sym};
}
let FIXED=null;
function inflate(data, sizeHint){
  let pos=0, buf=0, cnt=0, ol=0;
  let out=new Uint8Array(Math.max(1024, sizeHint||data.length*4));
  const need=n=>{ if(ol+n>out.length){ let L=out.length*2; while(L<ol+n) L*=2; const o=new Uint8Array(L); o.set(out.subarray(0,ol)); out=o; } };
  const bits=n=>{ while(cnt<n){ if(pos>=data.length) throw ERR("données compressées tronquées"); buf|=data[pos++]<<cnt; cnt+=8; } const v=buf&((1<<n)-1); buf>>>=n; cnt-=n; return v; };
  const decode=h=>{ let code=0, first=0, index=0;
    for(let len=1;len<16;len++){ code|=bits(1); const c=h.count[len]; if(code-c<first) return h.sym[index+(code-first)]; index+=c; first+=c; first<<=1; code<<=1; }
    throw ERR("fichier compressé invalide"); };
  let last;
  do{
    last=bits(1); const type=bits(2);
    if(type===0){
      buf=0; cnt=0;
      if(pos+4>data.length) throw ERR("données compressées tronquées");
      const len=data[pos]|(data[pos+1]<<8); pos+=4;
      if(pos+len>data.length) throw ERR("données compressées tronquées");
      need(len); out.set(data.subarray(pos,pos+len),ol); ol+=len; pos+=len;
      continue;
    }
    let lit, dist;
    if(type===1){
      if(!FIXED){ const l=new Uint8Array(288); l.fill(8,0,144); l.fill(9,144,256); l.fill(7,256,280); l.fill(8,280,288);
        FIXED={lit:huff(l), dist:huff(new Uint8Array(30).fill(5))}; }
      lit=FIXED.lit; dist=FIXED.dist;
    } else if(type===2){
      const nlen=bits(5)+257, ndist=bits(5)+1, ncode=bits(4)+4;
      const cl=new Uint8Array(19); for(let i=0;i<ncode;i++) cl[CLORD[i]]=bits(3);
      const ch=huff(cl); const lens=new Uint8Array(nlen+ndist);
      for(let i=0;i<nlen+ndist;){
        const s=decode(ch);
        if(s<16){ lens[i++]=s; continue; }
        let v=0, r;
        if(s===16){ if(!i) throw ERR("fichier compressé invalide"); v=lens[i-1]; r=3+bits(2); }
        else if(s===17) r=3+bits(3); else r=11+bits(7);
        if(i+r>nlen+ndist) throw ERR("fichier compressé invalide");
        while(r--) lens[i++]=v;
      }
      lit=huff(lens.subarray(0,nlen)); dist=huff(lens.subarray(nlen));
    } else throw ERR("fichier compressé invalide");
    for(;;){
      let s=decode(lit);
      if(s<256){ need(1); out[ol++]=s; continue; }
      if(s===256) break;
      s-=257; if(s>=29) throw ERR("fichier compressé invalide");
      const len=LBASE[s]+bits(LEXT[s]);
      const d=decode(dist); if(d>=30) throw ERR("fichier compressé invalide");
      const back=DBASE[d]+bits(DEXT[d]);
      if(back>ol) throw ERR("fichier compressé invalide");
      need(len); for(let k=0;k<len;k++){ out[ol]=out[ol-back]; ol++; }
    }
  } while(!last);
  return out.subarray(0,ol);
}

/* ---------- ZIP ---------- */
const UTF8=new TextDecoder("utf-8");
function unzip(u8){
  const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength); let e=-1;
  for(let i=u8.length-22;i>=Math.max(0,u8.length-65557);i--) if(dv.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0) throw ERR("fichier endommagé (archive illisible)");
  const n=dv.getUint16(e+10,true); let p=dv.getUint32(e+16,true); const files={};
  for(let k=0;k<n;k++){
    if(p+46>u8.length||dv.getUint32(p,true)!==0x02014b50) break;
    const meth=dv.getUint16(p+10,true), csize=dv.getUint32(p+20,true), usize=dv.getUint32(p+24,true),
          nl=dv.getUint16(p+28,true), xl=dv.getUint16(p+30,true), cl=dv.getUint16(p+32,true), off=dv.getUint32(p+42,true);
    files[UTF8.decode(u8.subarray(p+46,p+46+nl)).replace(/\\/g,"/")]={meth,csize,usize,off};
    p+=46+nl+xl+cl;
  }
  const find=name=>{ name=name.replace(/^\//,""); if(files[name]) return files[name]; const l=name.toLowerCase(); for(const k in files) if(k.toLowerCase()===l) return files[k]; return null; };
  return {
    has:name=>!!find(name),
    bytes(name){ const f=find(name); if(!f) return null; const o=f.off;
      if(dv.getUint32(o,true)!==0x04034b50) throw ERR("fichier endommagé");
      const st=o+30+dv.getUint16(o+26,true)+dv.getUint16(o+28,true), d=u8.subarray(st,st+f.csize);
      if(f.meth===0) return d; if(f.meth===8) return inflate(d,f.usize);
      throw ERR("compression non prise en charge"); },
    text(name){ const b=this.bytes(name); return b?UTF8.decode(b):null; }
  };
}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function zip(entries){ /* entries: [[nom, Uint8Array]] — stockage sans compression, lu par Excel, LibreOffice, Numbers, Google Sheets */
  const enc=new TextEncoder(), parts=[], cen=[]; let off=0;
  const d=new Date(), dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate(), tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1);
  for(const [name,data] of entries){
    const nm=enc.encode(name), crc=crc32(data);
    const h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);
    h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
    const c=new DataView(new ArrayBuffer(46));
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint16(12,tm,true);c.setUint16(14,dt,true);
    c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
    parts.push(new Uint8Array(h.buffer),nm,data); cen.push(new Uint8Array(c.buffer),nm);
    off+=30+nm.length+data.length;
  }
  const csz=cen.reduce((s,x)=>s+x.length,0), e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true);e.setUint16(8,entries.length,true);e.setUint16(10,entries.length,true);e.setUint32(12,csz,true);e.setUint32(16,off,true);
  const all=[...parts,...cen,new Uint8Array(e.buffer)], out=new Uint8Array(all.reduce((s,x)=>s+x.length,0));
  let p=0; for(const x of all){ out.set(x,p); p+=x.length; } return out;
}

/* ---------- utilitaires XML / dates ---------- */
function xml(s){ const d=new DOMParser().parseFromString(s,"application/xml"); if(d.getElementsByTagName("parsererror").length) throw ERR("contenu du fichier illisible"); return d; }
const kids=(el,name)=>Array.from(el.children).filter(c=>c.localName===name);
const all=(el,name)=>Array.from(el.getElementsByTagNameNS("*",name));
const attrL=(el,local)=>{ for(const a of el.attributes) if(a.localName===local) return a.value; return null; };
function serialToDate(v,d1904){ const u=new Date(Math.round((v+(d1904?1462:0)-25569)*86400000));
  return new Date(u.getUTCFullYear(),u.getUTCMonth(),u.getUTCDate(),u.getUTCHours(),u.getUTCMinutes(),u.getUTCSeconds()); }
function dateToSerial(d){ return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),d.getHours(),d.getMinutes(),d.getSeconds())/86400000+25569; }
function isoToDate(s){ const m=String(s).match(/^(-?\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?/); return m?new Date(+m[1],m[2]-1,+m[3],+(m[4]||0),+(m[5]||0),+(m[6]||0)):String(s); }
function colIdx(ref){ let n=0; for(const ch of ref){ const c=ch.charCodeAt(0); if(c<65||c>90) break; n=n*26+c-64; } return n-1; }
function colName(i){ let s=""; i++; while(i>0){ const m=(i-1)%26; s=String.fromCharCode(65+m)+s; i=(i-m-1)/26; } return s; }
function compact(cells){ /* cells: Map "r,c" → valeur ; renvoie un tableau de lignes commençant à la 1re cellule remplie */
  let r0=Infinity,c0=Infinity,r1=-1,c1=-1;
  for(const [r,c] of cells.keys()){ if(r<r0)r0=r; if(r>r1)r1=r; if(c<c0)c0=c; if(c>c1)c1=c; }
  if(r1<0) return [];
  const rows=Array.from({length:r1-r0+1},()=>[]);
  for(const [[r,c],v] of cells) rows[r-r0][c-c0]=v;
  rows.width=c1-c0+1; return rows;
}
class Cells extends Map{ set(k,v){ return super.set(k,v); } }
function put(cells,r,c,v){ if(v===""||v==null) return; cells.set([r,c],v); }

/* ---------- lecture .xlsx ---------- */
const DATE_IDS=new Set([14,15,16,17,18,19,20,21,22,27,30,36,45,46,47,50,57]);
function isDateCode(code){ const s=String(code).replace(/"[^"]*"/g,"").replace(/\\./g,"").replace(/\[[^\]]*\]/g,"").replace(/_.|\*./g,"");
  return /[dmyhs]/i.test(s) && !/^general$/i.test(s.trim()); }
function readXlsx(z,opts){
  const relsOf=path=>{ const dir=path.replace(/[^/]*$/,""), rp=dir+"_rels/"+path.slice(dir.length)+".rels", t=z.text(rp), m={};
    if(t) for(const r of all(xml(t),"Relationship")){ let tg=r.getAttribute("Target")||"";
      if(r.getAttribute("TargetMode")==="External") continue;
      tg=tg.startsWith("/")?tg.slice(1):dir+tg; const seg=[]; for(const x of tg.split("/")){ if(x==="..")seg.pop(); else if(x&&x!==".")seg.push(x); }
      m[r.getAttribute("Id")]={target:seg.join("/"),type:r.getAttribute("Type")||""}; }
    return m; };
  let wbPath="xl/workbook.xml";
  for(const r of Object.values(relsOf(""))) if(/officeDocument$/.test(r.type)){ wbPath=r.target; break; }
  const wbx=z.text(wbPath); if(!wbx) throw ERR("ce fichier ne contient pas de classeur Excel");
  const wb=xml(wbx), rels=relsOf(wbPath);
  const pr=all(wb,"workbookPr")[0], d1904=pr&&/^(1|true)$/.test(pr.getAttribute("date1904")||"");
  let sst=[], fmts=[], custom={};
  for(const r of Object.values(rels)){
    if(/sharedStrings$/.test(r.type)&&z.has(r.target)){
      sst=all(xml(z.text(r.target)),"si").map(si=>all(si,"t").filter(t=>t.parentNode.localName!=="rPh").map(t=>t.textContent).join(""));
    }
    if(/styles$/.test(r.type)&&z.has(r.target)){
      const st=xml(z.text(r.target));
      for(const f of all(st,"numFmt")) custom[+f.getAttribute("numFmtId")]=f.getAttribute("formatCode");
      const cx=all(st,"cellXfs")[0];
      if(cx) fmts=kids(cx,"xf").map(x=>{ const id=+(x.getAttribute("numFmtId")||0); return DATE_IDS.has(id)||(custom[id]!=null&&isDateCode(custom[id])); });
    }
  }
  const out={SheetNames:[],Sheets:{}};
  for(const sh of all(wb,"sheet")){
    const name=sh.getAttribute("name")||("Feuille"+(out.SheetNames.length+1)), rel=rels[attrL(sh,"id")];
    if(!rel||!z.has(rel.target)) continue;
    const doc=xml(z.text(rel.target)), cells=new Cells();
    let ri=-1;
    for(const row of all(doc,"row")){
      ri=row.getAttribute("r")?+row.getAttribute("r")-1:ri+1; let ci=-1;
      for(const c of kids(row,"c")){
        const ref=c.getAttribute("r"); ci=ref?colIdx(ref):ci+1;
        const t=c.getAttribute("t")||"n", vEl=kids(c,"v")[0], v=vEl?vEl.textContent:null;
        let val;
        if(t==="inlineStr"){ const is=kids(c,"is")[0]; val=is?all(is,"t").filter(x=>x.parentNode.localName!=="rPh").map(x=>x.textContent).join(""):""; }
        else if(v==null) continue;
        else if(t==="s") val=sst[+v]??"";
        else if(t==="str") val=v;
        else if(t==="b") val=v==="1"||v==="true";
        else if(t==="e") val="";
        else if(t==="d") val=opts.cellDates?isoToDate(v):v;
        else { val=parseFloat(v); if(isNaN(val)) val=v;
          else if(opts.cellDates&&fmts[+(c.getAttribute("s")||0)]) val=serialToDate(val,d1904); }
        put(cells,ri,ci,val);
      }
    }
    out.SheetNames.push(name); out.Sheets[name]={_rows:compact(cells)};
  }
  if(!out.SheetNames.length) throw ERR("aucune feuille lisible dans ce classeur");
  return out;
}

/* ---------- lecture .ods (LibreOffice) ---------- */
function readOds(z,opts){
  const t=z.text("content.xml"); if(!t) throw ERR("ce fichier ne contient pas de tableur");
  const doc=xml(t), out={SheetNames:[],Sheets:{}};
  for(const tb of all(doc,"table")){
    if(tb.parentNode&&tb.parentNode.localName==="table-cell") continue;
    const name=attrL(tb,"name")||("Feuille"+(out.SheetNames.length+1)), cells=new Cells();
    let ri=0;
    const rowsOf=el=>{ const r=[]; for(const c of el.children){ if(c.localName==="table-row") r.push(c); else if(/^table-(rows|header-rows|row-group)$/.test(c.localName)) r.push(...rowsOf(c)); } return r; };
    for(const row of rowsOf(tb)){
      const rrep=Math.max(1,+(attrL(row,"number-rows-repeated")||1)); let ci=0; const line=[];
      for(const c of row.children){
        if(c.localName!=="table-cell"&&c.localName!=="covered-table-cell") continue;
        const rep=Math.max(1,+(attrL(c,"number-columns-repeated")||1)), ty=attrL(c,"value-type");
        let val="";
        if(ty==="float"||ty==="percentage"||ty==="currency") val=parseFloat(attrL(c,"value"));
        else if(ty==="date"){ const dv=attrL(c,"date-value"); val=opts.cellDates?isoToDate(dv):dv; }
        else if(ty==="boolean") val=attrL(c,"boolean-value")==="true";
        else if(ty) val=kids(c,"p").map(p=>p.textContent).join("\n");
        if(val!==""&&!(typeof val==="number"&&isNaN(val))) for(let k=0;k<Math.min(rep,1000);k++) line.push([ci+k,val]);
        ci+=rep;
      }
      if(line.length) for(let k=0;k<Math.min(rrep,1000);k++) for(const [c,v] of line) put(cells,ri+k,c,v);
      ri+=rrep;
    }
    out.SheetNames.push(name); out.Sheets[name]={_rows:compact(cells)};
  }
  if(!out.SheetNames.length) throw ERR("aucune feuille lisible dans ce fichier");
  return out;
}

/* ---------- lecture .csv / .txt ---------- */
function readText(u8){
  let s; try{ s=new TextDecoder("utf-8",{fatal:true}).decode(u8); }catch(e){ s=new TextDecoder("windows-1252").decode(u8); }
  s=s.replace(/^﻿/,"");
  const first=s.split(/\r?\n/).find(l=>l.trim())||"";
  const cnt=ch=>first.split(ch).length-1, sep=["\t",";",","].reduce((a,b)=>cnt(b)>cnt(a)?b:a,";");
  const rows=[]; let row=[], f="", q=false;
  for(let i=0;i<s.length;i++){
    const ch=s[i];
    if(q){ if(ch==='"'){ if(s[i+1]==='"'){ f+='"'; i++; } else q=false; } else f+=ch; continue; }
    if(ch==='"'&&f==="") q=true;
    else if(ch===sep){ row.push(f); f=""; }
    else if(ch==="\n"||ch==="\r"){ if(ch==="\r"&&s[i+1]==="\n") i++; row.push(f); rows.push(row); row=[]; f=""; }
    else f+=ch;
  }
  if(f!==""||row.length){ row.push(f); rows.push(row); }
  const conv=rows.map(r=>r.map(v=>{ const t=v.trim(); return /^-?\d+([.,]\d+)?$/.test(t)&&!/^0\d/.test(t)?parseFloat(t.replace(",",".")):v; }));
  return {SheetNames:["Feuille1"],Sheets:{Feuille1:{_rows:conv}}};
}

function read(data,opts){
  opts=opts||{};
  const u8=data instanceof Uint8Array?data:new Uint8Array(data.buffer||data);
  if(u8[0]===0xD0&&u8[1]===0xCF&&u8[2]===0x11&&u8[3]===0xE0)
    throw ERR("ancien format Excel (.xls) — dans Excel, faites « Enregistrer sous » au format .xlsx ou CSV, puis réimportez");
  if(u8[0]===0x50&&u8[1]===0x4B){
    const z=unzip(u8);
    if(z.has("content.xml")&&!z.has("[Content_Types].xml")) return readOds(z,opts);
    return readXlsx(z,opts);
  }
  return readText(u8);
}

/* ---------- conversion feuille ↔ tableau ---------- */
function sheet_to_json(ws,opts){
  opts=opts||{}; const rows=(ws&&ws._rows)||[], def=("defval" in opts)?opts.defval:undefined;
  const w=rows.reduce((m,r)=>Math.max(m,r.length),0);
  const grid=rows.map(r=>{ const o=new Array(w); for(let i=0;i<w;i++) o[i]=r[i]===undefined?def:r[i]; return o; });
  if(opts.header===1) return grid.map(r=>def===undefined?r.filter((_,i)=>i<w):r);
  if(!grid.length) return [];
  const keys=grid[0].map((h,i)=>h==null||h===""?"__EMPTY"+(i?"_"+i:""):String(h));
  return grid.slice(1).filter(r=>r.some(v=>v!==undefined&&v!=="")).map(r=>{ const o={}; keys.forEach((k,i)=>{ if(r[i]!==undefined) o[k]=r[i]; }); return o; });
}
function json_to_sheet(arr){
  const keys=[]; for(const o of arr||[]) for(const k of Object.keys(o)) if(!keys.includes(k)) keys.push(k);
  return {_rows:[keys,...(arr||[]).map(o=>keys.map(k=>o[k]))],_header:true};
}
function book_new(){ return {SheetNames:[],Sheets:{}}; }
function book_append_sheet(wb,ws,name){
  let base=String(name||"Feuille"+(wb.SheetNames.length+1)).replace(/[\\/?*[\]:]/g,"_").replace(/^'+|'+$/g,"").slice(0,31)||"Feuille";
  let n=base, k=2; while(wb.SheetNames.some(s=>s.toLowerCase()===n.toLowerCase())){ const suf=" ("+(k++)+")"; n=base.slice(0,31-suf.length)+suf; }
  wb.SheetNames.push(n); wb.Sheets[n]=ws; return n;
}

/* ---------- écriture .xlsx ---------- */
const X=s=>String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F￾￿]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const HEAD='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main', RNS='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
function sheetXml(ws){
  const rows=ws._rows||[], widths=[]; let body="";
  rows.forEach((r,ri)=>{
    let cs="";
    (r||[]).forEach((v,ci)=>{
      if(v==null||v==="") return;
      const ref=colName(ci)+(ri+1), hd=ws._header&&ri===0, s=hd?' s="1"':"";
      let len;
      if(typeof v==="number"&&isFinite(v)){ cs+=`<c r="${ref}"${s}><v>${v}</v></c>`; len=String(Math.round(v*100)/100).length; }
      else if(typeof v==="boolean"){ cs+=`<c r="${ref}" t="b"${s}><v>${v?1:0}</v></c>`; len=4; }
      else if(v instanceof Date&&!isNaN(v)){ cs+=`<c r="${ref}" s="2"><v>${dateToSerial(v)}</v></c>`; len=10; }
      else { const t=String(v); cs+=`<c r="${ref}" t="inlineStr"${s}><is><t xml:space="preserve">${X(t)}</t></is></c>`; len=Math.max(...t.split("\n").map(x=>x.length)); }
      widths[ci]=Math.max(widths[ci]||0,len+(hd?2:0));
    });
    body+=`<row r="${ri+1}">${cs}</row>`;
  });
  const cols=widths.length?"<cols>"+widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${Math.min(60,Math.max(8,(w||0)+2))}" customWidth="1"/>`).join("")+"</cols>":"";
  const pane=ws._header&&rows.length>1?'<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>':"";
  return `${HEAD}<worksheet xmlns="${NS}">${pane}${cols}<sheetData>${body}</sheetData></worksheet>`;
}
function write(wb){
  const enc=new TextEncoder(), n=wb.SheetNames.length; if(!n) throw ERR("classeur vide");
  const files=[
    ["[Content_Types].xml",`${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${wb.SheetNames.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`],
    ["_rels/.rels",`${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RNS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml",`${HEAD}<workbook xmlns="${NS}" xmlns:r="${RNS}"><sheets>${wb.SheetNames.map((s,i)=>`<sheet name="${X(s)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")}</sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels",`${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${wb.SheetNames.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${RNS}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")}<Relationship Id="rId${n+1}" Type="${RNS}/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml",`${HEAD}<styleSheet xmlns="${NS}"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...wb.SheetNames.map((s,i)=>[`xl/worksheets/sheet${i+1}.xml`,sheetXml(wb.Sheets[s])])
  ];
  const z=zip(files.map(([nm,t])=>[nm,enc.encode(t)]));
  return z.buffer.slice(z.byteOffset,z.byteOffset+z.byteLength);
}

window.XLSX={version:"galaxie-mini-1",read,write,utils:{sheet_to_json,json_to_sheet,book_new,book_append_sheet},_inflate:inflate};
})();
