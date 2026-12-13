// enFont font maker: turns Hershey centre-line skeletons into new outline fonts.
// A "pen" (weight, contrast, angle, caps) is drawn along each skeleton stroke, then the
// shape is stretched, slanted and spaced. The result is a list of glyphs whose contours
// use UFO point order (on-curve points typed line/curve, off-curve points untyped), so the
// same data can be written as a UFO for Fontra and compiled to TTF for the browser.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';

const here=dirname(fileURLToPath(import.meta.url));
export const SKELETONS={sans:'futural',serif:'timesr',script:'scripts',cursive:'cursive',blackletter:'gothiceng'};
export const GLYPH_NAMES=('space exclam quotedbl numbersign dollar percent ampersand quotesingle parenleft parenright asterisk plus comma hyphen period slash '+
  'zero one two three four five six seven eight nine colon semicolon less equal greater question at '+
  'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z bracketleft backslash bracketright asciicircum underscore grave '+
  'a b c d e f g h i j k l m n o p q r s t u v w x y z braceleft bar braceright asciitilde').split(' ');
export const glyphName=cp=>cp>=32&&cp<=126?GLYPH_NAMES[cp-32]:'uni'+cp.toString(16).toUpperCase().padStart(4,'0');

export const DEFAULTS={skeleton:'sans',weight:70,contrast:0,penAngle:30,width:1,slant:0,xHeight:null,roundness:1,caps:'round',spacing:0,capHeight:700};
export const LIMITS={weight:[8,220],contrast:[0,1],penAngle:[-90,90],width:[0.5,1.8],slant:[-25,25],xHeight:[0.4,0.85],roundness:[0,1],spacing:[-80,300],capHeight:[500,800]};

const cache={};
function loadSkeleton(id){
  const file=SKELETONS[id];
  if(!file)throw Error('Unknown skeleton "'+id+'". Use one of: '+Object.keys(SKELETONS).join(', '));
  if(cache[file])return cache[file];
  const lines=readFileSync(join(here,'hershey',file+'.jhf'),'latin1').split(/\r?\n/).filter(l=>l.length>=10);
  const glyphs={};
  lines.slice(0,95).forEach((line,i)=>{
    const data=line.slice(8),c=k=>data.charCodeAt(k)-82;
    const strokes=[];let cur=[];
    for(let k=2;k+1<data.length;k+=2){
      if(data[k]===' '&&data[k+1]==='R'){if(cur.length)strokes.push(cur);cur=[];continue}
      cur.push([c(k),c(k+1)])
    }
    if(cur.length)strokes.push(cur);
    glyphs[32+i]={left:c(0),right:c(1),strokes}
  });
  const ys=(ch,f)=>glyphs[ch.charCodeAt(0)].strokes.flat().map(p=>p[1]).reduce((a,b)=>f(a,b));
  const m={baseline:ys('H',Math.max),cap:ys('H',Math.min),x:ys('x',Math.min),asc:ys('l',Math.min),desc:ys('p',Math.max)};
  return cache[file]={glyphs,m}
}

const clamp=(v,[a,b])=>Math.min(b,Math.max(a,v));
export function normalize(spec={}){
  const s={...DEFAULTS,...spec};
  for(const [k,r] of Object.entries(LIMITS))if(s[k]!=null){s[k]=Number(s[k]);if(!Number.isFinite(s[k]))throw Error(k+' must be a number');s[k]=clamp(s[k],r)}
  if(!['round','flat','square'].includes(s.caps))throw Error('caps must be round, flat or square');
  s.name=String(s.name||'').replace(/[^\w .&+-]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
  if(!s.name)throw Error('Give the font a name');
  return s
}

// ---------- geometry helpers ----------
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,k)=>[a[0]*k,a[1]*k];
const len=a=>Math.hypot(a[0],a[1]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l]};
const left=t=>[-t[1],t[0]];
function area(pts){let s=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2}

function dedupe(pts){const out=[];for(const p of pts)if(!out.length||len(sub(p,out[out.length-1]))>1e-6)out.push(p);return out}
function turn(a,b,c){const u=unit(sub(b,a)),v=unit(sub(c,b));return Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1])))}

// Light Laplacian smoothing evens out Hershey's integer grid without adding points.
function smooth(pts,closed,amount){
  let p=pts.map(q=>[...q]);
  for(let it=0;it<2;it++){
    const n=p.length,next=p.map(q=>[...q]);
    for(let i=0;i<n;i++){
      if(!closed&&(i===0||i===n-1))continue;
      const a=p[(i-1+n)%n],b=p[(i+1)%n];
      next[i]=[p[i][0]+amount*((a[0]+b[0])/2-p[i][0]),p[i][1]+amount*((a[1]+b[1])/2-p[i][1])]
    }
    p=next
  }
  return p
}

// node = {p:[x,y], hin:[dx,dy], hout:[dx,dy]}; zero handles mean straight segments.
const Z=[0,0];
function circleNodes(c,r){
  const k=0.5523*r;
  return [[r,0],[0,r],[-r,0],[0,-r]].map(([x,y])=>({p:[c[0]+x,c[1]+y],hin:mul(unit([y,-x]),k),hout:mul(unit([-y,x]),k)}))
}
function squareNodes(c,r){return [[r,-r],[r,r],[-r,r],[-r,-r]].map(([x,y])=>({p:[c[0]+x,c[1]+y],hin:Z,hout:Z}))}

function strokeContours(raw,s,hwOf){
  let pts=dedupe(raw);
  const base=s.weight/2;
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const extent=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
  if(pts.length<2||extent<base*1.6){
    const c=[(Math.max(...xs)+Math.min(...xs))/2,(Math.max(...ys)+Math.min(...ys))/2],r=base*1.12+extent/3;
    return [s.caps==='round'?circleNodes(c,r):squareNodes(c,r*0.9)]
  }
  const closed=pts.length>3&&len(sub(pts[0],pts[pts.length-1]))<1e-6;
  if(closed)pts.pop();
  // split at sharp corners so each run is a smooth stroke; runs overlap at the corner
  const corner=i=>turn(pts[(i-1+pts.length)%pts.length],pts[i],pts[(i+1)%pts.length])>0.9;
  let runs=[];
  if(closed){
    const cs=pts.map((_,i)=>i).filter(corner);
    if(!cs.length&&!selfCrossing(pts))return ring(smooth(pts,true,0.5*s.roundness),s,hwOf);
    // figure-eights and loops with corners become open runs that overlap at their ends
    if(!cs.length)cs.push(0,Math.floor(pts.length/2));
    const rot=[...pts.slice(cs[0]),...pts.slice(0,cs[0]),pts[cs[0]]];
    let start=0;
    for(let i=1;i<rot.length;i++)if(i===rot.length-1||cs.includes((i+cs[0])%pts.length)){runs.push(rot.slice(start,i+1));start=i}
  }else{
    let start=0;
    for(let i=1;i<pts.length;i++)if(i===pts.length-1||corner(i)){runs.push(pts.slice(start,i+1));start=i}
  }
  return runs.filter(r=>r.length>=2).map((r,i,all)=>openStroke(r.length>2?smooth(r,false,0.5*s.roundness):r,s,hwOf,{joinStart:i>0||closed,joinEnd:i<all.length-1||closed}))
}

function selfCrossing(p){
  const n=p.length,x=(a,b,c,d)=>{
    const o=(p1,p2,p3)=>Math.sign((p2[0]-p1[0])*(p3[1]-p1[1])-(p2[1]-p1[1])*(p3[0]-p1[0]));
    return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0
  };
  for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;if(x(p[i],p[(i+1)%n],p[j],p[(j+1)%n]))return true}
  return false
}

function offsets(pts,closed,hwOf){
  const n=pts.length,out=[];
  for(let i=0;i<n;i++){
    const prev=closed?pts[(i-1+n)%n]:pts[Math.max(0,i-1)],next=closed?pts[(i+1)%n]:pts[Math.min(n-1,i+1)];
    const tin=unit(sub(pts[i],prev===pts[i]?pts[i]:prev)),tout=unit(sub(next===pts[i]?pts[i]:next,pts[i]));
    const tIn=i===0&&!closed?tout:tin,tOut=i===n-1&&!closed?tin:tout;
    const t=unit(add(tIn,tOut)),nrm=left(t);
    const hw=(hwOf(tIn)+hwOf(tOut))/2;
    const cos=Math.max(0.55,tIn[0]*t[0]+tIn[1]*t[1]);
    out.push({t,n:nrm,hw,d:hw/cos})
  }
  return out
}

// Handles follow the skeleton's tangent, a third of the way to the neighbouring node.
function withHandles(points,tangents,s){
  const m=points.length;
  return points.map((p,i)=>{
    const a=points[(i-1+m)%m],b=points[(i+1)%m],t=tangents[i];
    return {p,hin:mul(t,-len(sub(p,a))/3*s.roundness),hout:mul(t,len(sub(b,p))/3*s.roundness)}
  })
}

function openStroke(pts,s,hwOf,{joinStart,joinEnd}){
  const o=offsets(pts,false,hwOf),n=pts.length;
  const L=pts.map((p,i)=>add(p,mul(o[i].n,o[i].d))),R=pts.map((p,i)=>sub(p,mul(o[i].n,o[i].d)));
  const Ln=withHandles(L,o.map(x=>x.t),s);
  const Rn=withHandles([...R].reverse(),o.map(x=>mul(x.t,-1)).reverse(),s);
  // ends of each side are corners where a cap attaches
  Ln[0].hin=Z;Ln[n-1].hout=Z;Rn[0].hin=Z;Rn[n-1].hout=Z;
  const cap=(end,from,to,tan)=>{
    const style=s.caps==='round'||((end==='start'?joinStart:joinEnd)&&s.caps!=='flat')?'round':s.caps;
    const hw=len(sub(from.p,to.p))/2,c=mul(add(from.p,to.p),0.5);
    if(style==='round'){
      const k=0.5523*hw,tip={p:add(c,mul(tan,hw)),hin:mul(unit(sub(from.p,to.p)),k),hout:mul(unit(sub(to.p,from.p)),k)};
      from.hout=mul(tan,k);to.hin=mul(tan,k);
      return [tip]
    }
    if(style==='square')return [{p:add(from.p,mul(tan,hw)),hin:Z,hout:Z},{p:add(to.p,mul(tan,hw)),hin:Z,hout:Z}];
    return []
  };
  const endCap=cap('end',Ln[n-1],Rn[0],o[n-1].t);
  const startCap=cap('start',Rn[n-1],Ln[0],mul(o[0].t,-1));
  return [...Ln,...endCap,...Rn,...startCap]
}

function ring(pts,s,hwOf){
  const o=offsets(pts,true,hwOf);
  const L=pts.map((p,i)=>add(p,mul(o[i].n,o[i].d))),R=pts.map((p,i)=>sub(p,mul(o[i].n,o[i].d)));
  const a=withHandles(L,o.map(x=>x.t),s),b=withHandles(R,o.map(x=>x.t),s);
  const outerFirst=Math.abs(nodeArea(a))>=Math.abs(nodeArea(b));
  a.ring=outerFirst?'outer':'inner';b.ring=outerFirst?'inner':'outer';
  return [a,b]
}

function nodeArea(nodes){return area(nodes.map(x=>x.p))}
function reverseNodes(nodes){return [...nodes].reverse().map(x=>({p:x.p,hin:x.hout,hout:x.hin}))}

// Convert nodes to UFO point order. The first on-curve point carries the closing segment's type.
function toPoints(nodes,tx){
  const m=nodes.length,pts=[],isLine=(a,b)=>len(a.hout)<0.01&&len(b.hin)<0.01;
  const P=(q,type)=>{const [x,y]=tx(q);return type?{x,y,type}:{x,y}};
  pts.push(P(nodes[0].p,isLine(nodes[m-1],nodes[0])?'line':'curve'));
  for(let i=0;i<m;i++){
    const a=nodes[i],b=nodes[(i+1)%m];
    if(!isLine(a,b))pts.push(P(add(a.p,a.hout)),P(add(b.p,b.hin)));
    if(i<m-1)pts.push(P(b.p,isLine(a,b)?'line':'curve'))
  }
  return pts
}

export function makeFont(spec){
  const s=normalize(spec);
  const {glyphs:src,m}=loadSkeleton(s.skeleton);
  const scale=s.capHeight/(m.baseline-m.cap);
  const pen=s.penAngle*Math.PI/180,shear=Math.tan(-s.slant*Math.PI/180);
  // Hershey's serif draws thick stems as parallel lines one unit apart; keep the pen wide enough to merge them.
  const minHw=s.skeleton==='serif'||s.skeleton==='blackletter'?scale*0.55:4;
  const hwOf=t=>{const ang=Math.atan2(t[1],t[0]);return Math.max(minHw,s.weight/2*(1-s.contrast+s.contrast*Math.abs(Math.sin(ang-pen))))};
  const xh0=(m.baseline-m.x)*scale,asc0=(m.baseline-m.asc)*scale,xhT=s.xHeight?s.xHeight*s.capHeight:xh0;
  const mapLower=y=>y<=0?y:y<=xh0?y*xhT/xh0:xhT+(y-xh0)*(asc0-xhT)/(asc0-xh0);
  const joined=s.skeleton==='script'||s.skeleton==='cursive';
  const glyphs=[];
  for(let cp=32;cp<=126;cp++){
    const g=src[cp],lower=cp>=97&&cp<=122,xs=g.strokes.flat().map(p=>p[0]);
    // Joined scripts keep Hershey's own spacing so strokes meet; the others get tighter,
    // weight-aware side bearings: a share of Hershey's spacing plus room for the pen.
    let shift,advance,off=0;
    if(joined||!xs.length){
      shift=-g.left;advance=(g.right-g.left)*scale*s.width+(joined?s.spacing:s.spacing*0.5);
      if(!xs.length&&!joined)advance*=0.8
    }else{
      const lo=Math.min(...xs),hi=Math.max(...xs),side=k=>k*scale*s.width*0.55+s.weight*0.22+s.capHeight*0.012+s.spacing/2;
      const lsb=side(lo-g.left),rsb=side(g.right-hi);
      shift=-lo;advance=lsb+(hi-lo)*scale*s.width+rsb+s.weight;
      off=lsb+s.weight/2
    }
    const tx=([x,y])=>{let Y=(m.baseline-y)*scale;if(lower)Y=mapLower(Y);return [(x+shift)*scale*s.width+off,Y]};
    const contours=[];
    for(const stroke of g.strokes){
      for(const nodes of strokeContours(stroke.map(tx),s,hwOf))contours.push(nodes)
    }
    // outer shapes counter-clockwise (UFO/PostScript convention); ring counters clockwise
    const fixed=[];
    for(const c0 of contours){
      let c=c0;
      if((nodeArea(c)<0)!==(c.ring==='inner'))c=reverseNodes(c);
      fixed.push(c)
    }
    const slantTx=([x,y])=>[Math.round(x+y*shear),Math.round(y)];
    glyphs.push({name:glyphName(cp),unicodes:[cp],advance:Math.max(0,Math.round(advance)),contours:fixed.map(c=>toPoints(c,slantTx))})
  }
  const pad=s.weight*0.35+s.spacing/2;
  for(const [ch,custom] of Object.entries(spec.glyphs||{}))applyCustom(glyphs,ch,custom,s);
  return {spec:s,info:metrics(s,glyphs,xhT,asc0,(m.desc-m.baseline)*scale,pad),glyphs}
}

function inside(p,poly){
  let c=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const a=poly[i],b=poly[j];
    if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c
  }
  return c
}

function metrics(s,glyphs,xh,asc,desc,pad){
  const ys=glyphs.flatMap(g=>g.contours.flat().map(p=>p.y));
  const ascender=Math.round(Math.max(asc,s.capHeight)+s.weight/2),descender=-Math.round(desc+s.weight/2);
  const ratio=s.weight/s.capHeight;
  const weightClass=Math.min(900,Math.max(100,Math.round((100+(ratio-0.03)/0.2*800)/100)*100));
  return {unitsPerEm:1000,ascender,descender,capHeight:s.capHeight,xHeight:Math.round(xh),italicAngle:-s.slant,weightClass,
    yMax:Math.max(ascender,...ys),yMin:Math.min(descender,...ys)}
}

// ---------- custom glyphs drawn by the AI as SVG path data (font units, y up, baseline 0) ----------
function applyCustom(glyphs,ch,custom,s){
  const cp=[...ch][0]?.codePointAt(0);
  if(!cp)return;
  const d=typeof custom==='string'?custom:custom.d,contours=parsePath(String(d||''));
  if(!contours.length)throw Error('Custom glyph "'+ch+'" has no drawable path');
  const shear=Math.tan(-s.slant*Math.PI/180);
  const flat=contours.map(c=>c.filter(p=>p.type).map(p=>[p.x,p.y]));
  const out=contours.map((c,i)=>{
    const depth=flat.filter((o,j)=>j!==i&&inside(flat[i][0],o)).length;
    const ccw=area(flat[i])>0;
    if(ccw===(depth%2===1))c=reversePoints(c);
    return c.map(p=>({...p,x:Math.round(p.x+(custom.slanted?0:p.y*shear)),y:Math.round(p.y)}))
  });
  const xs=out.flat().map(p=>p.x);
  const g={name:glyphName(cp),unicodes:[cp],advance:Math.round(custom.advance??(Math.max(...xs)+s.weight*0.35+s.spacing/2)),contours:out};
  const i=glyphs.findIndex(x=>x.unicodes.includes(cp));
  if(i>=0)glyphs[i]=g;else glyphs.push(g)
}

export function reversePoints(c){
  // reverse a closed UFO contour, moving each segment type to the new segment end
  const ons=c.map((p,i)=>p.type?i:-1).filter(i=>i>=0);
  if(!ons.length)return [...c].reverse();
  const rot=[...c.slice(ons[0]),...c.slice(0,ons[0])];
  const types=rot.map(p=>p.type);
  const r=[rot[0],...rot.slice(1).reverse()].map(p=>({x:p.x,y:p.y}));
  // segment ending at original on-curve i (type types[i]) now ends at the previous on-curve point
  const onIdx=rot.map((p,i)=>p.type?i:-1).filter(i=>i>=0);
  for(let k=0;k<onIdx.length;k++){
    const orig=onIdx[k],nextOrig=onIdx[(k+1)%onIdx.length];
    const ri=orig===0?0:rot.length-orig;
    r[ri].type=types[nextOrig===0?0:nextOrig]
  }
  return r
}

export function parsePath(d){
  const tok=d.match(/[MmLlHhVvCcSsQqTtZz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g)||[];
  const contours=[];let cur=null,i=0,cmd='',x=0,y=0,sx=0,sy=0,lc=null,lq=null;
  const num=()=>parseFloat(tok[i++]);
  const close=()=>{
    if(cur&&cur.length>1){
      const f=cur[0],l=cur[cur.length-1];
      if(Math.abs(f.x-l.x)<0.01&&Math.abs(f.y-l.y)<0.01){f.type=l.type;cur.pop()}else f.type='line';
      contours.push(cur)
    }
    cur=null
  };
  while(i<tok.length){
    if(/[a-z]/i.test(tok[i]))cmd=tok[i++];
    const rel=cmd===cmd.toLowerCase(),C=cmd.toUpperCase(),ox=rel?x:0,oy=rel?y:0;
    if(C==='Z'){close();x=sx;y=sy;lc=lq=null;continue}
    if(C==='M'){close();x=ox+num();y=oy+num();sx=x;sy=y;cur=[{x,y,type:'line'}];cmd=rel?'l':'L';lc=lq=null;continue}
    if(!cur)cur=[{x,y,type:'line'}];
    if(C==='L'){x=ox+num();y=oy+num();cur.push({x,y,type:'line'});lc=lq=null}
    else if(C==='H'){x=ox+num();cur.push({x,y,type:'line'});lc=lq=null}
    else if(C==='V'){y=oy+num();cur.push({x,y,type:'line'});lc=lq=null}
    else if(C==='C'||C==='S'){
      let c1;
      if(C==='C')c1=[ox+num(),oy+num()];else c1=lc?[2*x-lc[0],2*y-lc[1]]:[x,y];
      const c2=[ox+num(),oy+num()];x=ox+num();y=oy+num();
      cur.push({x:c1[0],y:c1[1]},{x:c2[0],y:c2[1]},{x,y,type:'curve'});lc=c2;lq=null
    }else if(C==='Q'||C==='T'){
      let c;
      if(C==='Q')c=[ox+num(),oy+num()];else c=lq?[2*x-lq[0],2*y-lq[1]]:[x,y];
      x=ox+num();y=oy+num();
      cur.push({x:c[0],y:c[1]},{x,y,type:'qcurve'});lq=c;lc=null
    }else{i++}
  }
  close();
  return contours.filter(c=>c.filter(p=>p.type).length>=2)
}
