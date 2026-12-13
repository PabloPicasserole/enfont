// Minimal TrueType writer: glyphs with UFO-ordered contours in, a valid .ttf out.
// Cubic curves are split into quadratic pieces; overlapping contours are flagged so
// renderers fill their union. No hinting, no kerning: enough for previews and the web.

function cubicToQuads(p0,c1,c2,p3){
  const L=Math.hypot(p3.x-p0.x,p3.y-p0.y)+Math.hypot(c1.x-p0.x,c1.y-p0.y)+Math.hypot(c2.x-p3.x,c2.y-p3.y);
  const n=Math.max(1,Math.min(6,Math.ceil(L/180)));
  const at=(t)=>{const u=1-t;return {x:u*u*u*p0.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*p3.x,y:u*u*u*p0.y+3*u*u*t*c1.y+3*u*t*t*c2.y+t*t*t*p3.y}};
  const d=(t)=>{const u=1-t;return {x:3*(u*u*(c1.x-p0.x)+2*u*t*(c2.x-c1.x)+t*t*(p3.x-c2.x)),y:3*(u*u*(c1.y-p0.y)+2*u*t*(c2.y-c1.y)+t*t*(p3.y-c2.y))}};
  const out=[];
  for(let i=0;i<n;i++){
    const t0=i/n,t1=(i+1)/n,a=at(t0),b=at(t1),da=d(t0),db=d(t1),h=t1-t0;
    // control point where the two end tangents meet (falls back to the midpoint)
    const ax={x:a.x+da.x*h/3,y:a.y+da.y*h/3},bx={x:b.x-db.x*h/3,y:b.y-db.y*h/3};
    out.push({c:{x:(3*(ax.x+bx.x)-a.x-b.x)/4,y:(3*(ax.y+bx.y)-a.y-b.y)/4},p:b})
  }
  return out
}

// UFO contour -> TrueType points [{x,y,on}], reversed to TrueType's clockwise convention.
export function contourToTT(c){
  const first=c.findIndex(p=>p.type);
  if(first<0)return c.map(p=>({x:p.x,y:p.y,on:false}));
  const rot=[...c.slice(first),...c.slice(0,first),c[first]];
  const out=[{x:rot[0].x,y:rot[0].y,on:true}];
  let prev=rot[0],offs=[];
  for(let i=1;i<rot.length;i++){
    const p=rot[i];
    if(!p.type){offs.push(p);continue}
    const last=i===rot.length-1;
    if(p.type==='curve'&&offs.length>=2){
      const q=cubicToQuads(prev,offs[0],offs[offs.length-1],p);
      q.forEach((s,k)=>{out.push({...s.c,on:false});if(!(last&&k===q.length-1))out.push({...s.p,on:true})})
    }else if(offs.length){
      offs.forEach(o=>out.push({x:o.x,y:o.y,on:false}));
      if(!last)out.push({x:p.x,y:p.y,on:true})
    }else if(!last)out.push({x:p.x,y:p.y,on:true});
    prev=p;offs=[]
  }
  const r=out.map(p=>({x:Math.round(p.x),y:Math.round(p.y),on:p.on}));
  return [r[0],...r.slice(1).reverse()]
}

class W{
  constructor(){this.b=[]}
  u8(v){this.b.push(v&255);return this}
  u16(v){return this.u8(v>>8).u8(v)}
  i16(v){return this.u16(v<0?v+65536:v)}
  u32(v){return this.u16(v>>>16).u16(v&65535)}
  tag(s){for(const ch of s)this.u8(ch.charCodeAt(0));return this}
  bytes(a){for(const x of a)this.u8(x);return this}
  pad(){while(this.b.length%4)this.u8(0);return this}
  get length(){return this.b.length}
  out(){return Uint8Array.from(this.b)}
}
const utf16=s=>{const a=[];for(const ch of s){const c=ch.charCodeAt(0);a.push(c>>8,c&255)}return a};
const checksum=a=>{let s=0;for(let i=0;i<a.length;i+=4)s=(s+((a[i]<<24)|((a[i+1]||0)<<16)|((a[i+2]||0)<<8)|(a[i+3]||0)))>>>0;return s};

export function buildTTF({info,glyphs,family,version='1.000',copyright='',description=''}){
  const upm=info.unitsPerEm||1000;
  const notdef={name:'.notdef',unicodes:[],advance:500,tt:[[{x:50,y:0,on:true},{x:50,y:700,on:true},{x:450,y:700,on:true},{x:450,y:0,on:true}],[{x:100,y:50,on:true},{x:400,y:50,on:true},{x:400,y:650,on:true},{x:100,y:650,on:true}]]};
  const list=[notdef,...[...glyphs].sort((a,b)=>(a.unicodes[0]??1e9)-(b.unicodes[0]??1e9)).map(g=>({...g,tt:g.contours.map(contourToTT).filter(c=>c.length>=2)}))];
  // glyf + loca
  const glyf=new W(),loca=[];
  let maxPts=0,maxCtr=0,xMin=1e9,yMin=1e9,xMax=-1e9,yMax=-1e9;
  for(const g of list){
    loca.push(glyf.length);
    const pts=g.tt.flat();
    if(!pts.length){g.xMin=0;g.xMax=0;continue}
    const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
    g.xMin=Math.min(...xs);g.xMax=Math.max(...xs);const gyMin=Math.min(...ys),gyMax=Math.max(...ys);
    xMin=Math.min(xMin,g.xMin);xMax=Math.max(xMax,g.xMax);yMin=Math.min(yMin,gyMin);yMax=Math.max(yMax,gyMax);
    maxPts=Math.max(maxPts,pts.length);maxCtr=Math.max(maxCtr,g.tt.length);
    glyf.i16(g.tt.length).i16(g.xMin).i16(gyMin).i16(g.xMax).i16(gyMax);
    let end=-1;for(const c of g.tt){end+=c.length;glyf.u16(end)}
    glyf.u16(0);
    pts.forEach((p,i)=>glyf.u8((p.on?1:0)|(i===0?0x40:0)));
    let px=0;for(const p of pts){glyf.i16(p.x-px);px=p.x}
    let py=0;for(const p of pts){glyf.i16(p.y-py);py=p.y}
    glyf.pad()
  }
  loca.push(glyf.length);
  if(xMin>xMax){xMin=yMin=0;xMax=yMax=0}
  const n=list.length;
  const locaT=new W();for(const o of loca)locaT.u32(o);
  // hmtx
  const hmtx=new W();for(const g of list)hmtx.u16(Math.max(0,g.advance)).i16(g.xMin||0);
  const advMax=Math.max(...list.map(g=>g.advance));
  const minRSB=Math.min(...list.map(g=>g.advance-(g.xMax||0)));
  const asc=Math.max(info.ascender,yMax),desc=Math.min(info.descender,yMin);
  const slant=info.italicAngle||0;
  // head
  const now=BigInt(Math.floor(Date.now()/1000)+2082844800);
  const head=new W().u32(0x00010000).u32(0x00010000).u32(0).u32(0x5F0F3CF5).u16(0x000B).u16(upm)
    .u32(Number(now>>32n)).u32(Number(now&0xffffffffn)).u32(Number(now>>32n)).u32(Number(now&0xffffffffn))
    .i16(xMin).i16(yMin).i16(xMax).i16(yMax).u16(slant?2:0).u16(8).i16(2).i16(1).i16(0);
  const hhea=new W().u32(0x00010000).i16(asc).i16(desc).i16(0).u16(advMax).i16(Math.min(...list.map(g=>g.xMin||0))).i16(minRSB).i16(xMax)
    .i16(slant?1000:1).i16(slant?Math.round(Math.tan(-slant*Math.PI/180)*1000):0).i16(0).i16(0).i16(0).i16(0).i16(0).i16(0).u16(n);
  const maxp=new W().u32(0x00010000).u16(n).u16(maxPts).u16(maxCtr).u16(0).u16(0).u16(2).u16(0).u16(0).u16(0).u16(0).u16(0).u16(0).u16(0).u16(0);
  const advs=list.filter(g=>g.advance>0).map(g=>g.advance);
  const cps=list.flatMap(g=>g.unicodes);
  const os2=new W().u16(4).i16(Math.round(advs.reduce((a,b)=>a+b,0)/advs.length)).u16(info.weightClass||400).u16(5).u16(0)
    .i16(650).i16(600).i16(0).i16(75).i16(650).i16(600).i16(0).i16(350).i16(50).i16(300).i16(0)
    .bytes([2,0,0,0,0,0,0,0,0,0]).u32(1).u32(0).u32(0).u32(0).tag('NONE')
    .u16((slant?1:0)|(slant?0:0x40)|0x80).u16(Math.min(...cps)).u16(Math.min(0xffff,Math.max(...cps)))
    .i16(info.ascender).i16(info.descender).i16(Math.max(0,Math.round(upm*1.25)-(info.ascender-info.descender)))
    .u16(asc).u16(-desc).u32(1).u32(0).i16(info.xHeight||0).i16(info.capHeight||0).u16(0).u16(32).u16(1);
  // cmap format 4 (glyph ids follow code point order, so each run has one delta)
  const map=[];list.forEach((g,gid)=>g.unicodes.forEach(cp=>{if(cp<0xffff)map.push([cp,gid])}));
  map.sort((a,b)=>a[0]-b[0]);
  const segs=[];
  for(const [cp,gid] of map){const s=segs[segs.length-1];if(s&&cp===s.end+1&&gid-cp===s.delta)s.end=cp;else segs.push({start:cp,end:cp,delta:gid-cp})}
  segs.push({start:0xffff,end:0xffff,delta:1});
  const sc=segs.length,es=Math.floor(Math.log2(sc)),sr=2*2**es;
  const sub=new W().u16(4).u16(16+8*sc).u16(0).u16(sc*2).u16(sr).u16(es).u16(sc*2-sr);
  segs.forEach(s=>sub.u16(s.end));sub.u16(0);segs.forEach(s=>sub.u16(s.start));segs.forEach(s=>sub.i16(s.delta));segs.forEach(()=>sub.u16(0));
  const cmap=new W().u16(0).u16(1).u16(3).u16(1).u32(12).bytes(sub.out());
  // name
  const ps=family.replace(/[^A-Za-z0-9-]/g,'')+'-Regular';
  const names=[[0,copyright],[1,family],[2,'Regular'],[3,version+';NONE;'+ps],[4,family+' Regular'],[5,'Version '+version],[6,ps],[10,description]].filter(([,s])=>s);
  const strs=names.map(([,s])=>utf16(s));
  const name=new W().u16(0).u16(names.length).u16(6+12*names.length);
  let off=0;names.forEach(([id],i)=>{name.u16(3).u16(1).u16(0x409).u16(id).u16(strs[i].length).u16(off);off+=strs[i].length});
  strs.forEach(s=>name.bytes(s));
  const post=new W().u32(0x00030000).u32((Math.round(slant*65536)+4294967296)%4294967296).i16(-100).i16(50).u32(0).u32(0).u32(0).u32(0).u32(0);
  const tables={'OS/2':os2,cmap,glyf,head,hhea,hmtx,loca:locaT,maxp,name,post};
  const tags=Object.keys(tables).sort();
  const nt=tags.length,e2=Math.floor(Math.log2(nt)),srch=16*2**e2;
  const dir=new W().u32(0x00010000).u16(nt).u16(srch).u16(e2).u16(nt*16-srch);
  let offset=12+16*nt;const bodies=[];
  for(const t of tags){
    const data=tables[t].out(),padded=new W().bytes(data).pad().out();
    dir.tag(t).u32(checksum(padded)).u32(offset).u32(data.length);
    bodies.push(padded);offset+=padded.length
  }
  const file=new Uint8Array(offset);file.set(dir.out(),0);
  let o=12+16*nt,headOff=0;
  tags.forEach((t,i)=>{if(t==='head')headOff=o;file.set(bodies[i],o);o+=bodies[i].length});
  const adj=(0xB1B0AFBA-checksum(file))>>>0;
  file[headOff+8]=adj>>>24;file[headOff+9]=(adj>>>16)&255;file[headOff+10]=(adj>>>8)&255;file[headOff+11]=adj&255;
  return file
}
