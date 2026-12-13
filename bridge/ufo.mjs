// Write and read UFO 3 font sources, the format Fontra (and most font editors) open and save.
import {mkdirSync,writeFileSync,readFileSync,readdirSync,rmSync,existsSync} from 'node:fs';
import {join} from 'node:path';

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const unesc=s=>String(s).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
const plist=body=>'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n'+body+'\n</plist>\n';
const val=v=>typeof v==='number'?(Number.isInteger(v)?'<integer>'+v+'</integer>':'<real>'+v+'</real>'):Array.isArray(v)?'<array>'+v.map(val).join('')+'</array>':'<string>'+esc(v)+'</string>';
const dict=o=>'<dict>\n'+Object.entries(o).filter(([,v])=>v!=null&&v!=='').map(([k,v])=>'  <key>'+esc(k)+'</key>\n  '+val(v)).join('\n')+'\n</dict>';

// UFO file names: capital letters get an underscore so names stay unique on case-insensitive disks.
export const fileName=name=>name.replace(/[A-Z]/g,c=>c+'_').replace(/^\./,'_').replace(/[\x00-\x1f"*+/:<>?[\\\]|\x7f]/g,'_')+'.glif';

export function writeUFO(dir,{family,info,glyphs,note=''}){
  if(existsSync(dir))rmSync(join(dir,'glyphs'),{recursive:true,force:true});
  mkdirSync(join(dir,'glyphs'),{recursive:true});
  writeFileSync(join(dir,'metainfo.plist'),plist(dict({creator:'org.enfont.fontmaker',formatVersion:3})));
  writeFileSync(join(dir,'fontinfo.plist'),plist(dict({familyName:family,styleName:'Regular',unitsPerEm:info.unitsPerEm,ascender:info.ascender,descender:info.descender,
    capHeight:info.capHeight,xHeight:info.xHeight,italicAngle:info.italicAngle||undefined,openTypeOS2WeightClass:info.weightClass,versionMajor:1,versionMinor:0,note})));
  writeFileSync(join(dir,'layercontents.plist'),plist('<array><array><string>public.default</string><string>glyphs</string></array></array>'));
  const order=[];const contents={};
  for(const g of glyphs){
    const f=fileName(g.name);contents[g.name]=f;order.push(g.name);
    const pts=g.contours.map(c=>'    <contour>\n'+c.map(p=>'      <point x="'+p.x+'" y="'+p.y+'"'+(p.type?' type="'+p.type+'"':'')+'/>').join('\n')+'\n    </contour>').join('\n');
    writeFileSync(join(dir,'glyphs',f),'<?xml version="1.0" encoding="UTF-8"?>\n<glyph name="'+esc(g.name)+'" format="2">\n  <advance width="'+g.advance+'"/>\n'+
      g.unicodes.map(u=>'  <unicode hex="'+u.toString(16).toUpperCase().padStart(4,'0')+'"/>\n').join('')+'  <outline>\n'+pts+(pts?'\n':'')+'  </outline>\n</glyph>\n')
  }
  writeFileSync(join(dir,'glyphs','contents.plist'),plist(dict(contents)));
  writeFileSync(join(dir,'lib.plist'),plist(dict({'public.glyphOrder':order})));
}

function readPlist(file){
  const out={};
  if(!existsSync(file))return out;
  const x=readFileSync(file,'utf8');
  for(const m of x.matchAll(/<key>([^<]*)<\/key>\s*<(string|integer|real)>([^<]*)<\/\2>/g))out[unesc(m[1])]=m[2]==='string'?unesc(m[3]):Number(m[3]);
  return out
}
const attrs=tag=>Object.fromEntries([...tag.matchAll(/([\w:]+)="([^"]*)"/g)].map(m=>[m[1],unesc(m[2])]));

// Reads the default layer. Components are decomposed when their base glyph is in the font.
export function readUFO(dir){
  const info=readPlist(join(dir,'fontinfo.plist'));
  let layer='glyphs';
  const lc=existsSync(join(dir,'layercontents.plist'))?readFileSync(join(dir,'layercontents.plist'),'utf8'):'';
  const first=lc.match(/<array>\s*<string>[^<]*<\/string>\s*<string>([^<]+)<\/string>/);
  if(first)layer=unesc(first[1]);
  const gdir=join(dir,layer);
  const contents=readPlist(join(gdir,'contents.plist'));
  const files=Object.keys(contents).length?Object.entries(contents):readdirSync(gdir).filter(f=>f.endsWith('.glif')).map(f=>[f.replace(/\.glif$/,''),f]);
  const raw={};
  for(const [name,f] of files){
    if(!existsSync(join(gdir,f)))continue;
    const x=readFileSync(join(gdir,f),'utf8');
    const adv=x.match(/<advance\b[^>]*>/);
    const contours=[...x.matchAll(/<contour\b[^>]*>([\s\S]*?)<\/contour>/g)].map(m=>[...m[1].matchAll(/<point\b[^>]*\/?>/g)].map(p=>{
      const a=attrs(p[0]);const q={x:Number(a.x),y:Number(a.y)};if(a.type&&a.type!=='offcurve')q.type=a.type==='move'?'line':a.type;return q
    }).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y))).filter(c=>c.length>1);
    const components=[...x.matchAll(/<component\b[^>]*\/?>/g)].map(m=>attrs(m[0]));
    raw[name]={name,advance:adv?Number(attrs(adv[0]).width||0):0,unicodes:[...x.matchAll(/<unicode hex="([0-9A-Fa-f]+)"/g)].map(m=>parseInt(m[1],16)),contours,components}
  }
  const resolve=(g,depth=0)=>{
    let out=[...g.contours];
    if(depth<4)for(const c of g.components){
      const base=raw[c.base];if(!base)continue;
      const [xx,xy,yx,yy,dx,dy]=['xScale','xyScale','yxScale','yScale','xOffset','yOffset'].map((k,i)=>c[k]!=null?Number(c[k]):[1,0,0,1,0,0][i]);
      for(const ct of resolve(base,depth+1))out.push(ct.map(p=>({...p,x:p.x*xx+p.y*yx+dx,y:p.x*xy+p.y*yy+dy})))
    }
    return out
  };
  const glyphs=Object.values(raw).filter(g=>g.unicodes.length).map(g=>({name:g.name,advance:g.advance,unicodes:g.unicodes,contours:resolve(g)}));
  const upm=info.unitsPerEm||1000;
  return {family:info.familyName||'Untitled',info:{unitsPerEm:upm,ascender:Math.round(info.ascender??upm*0.8),descender:Math.round(info.descender??-upm*0.2),
    capHeight:Math.round(info.capHeight??upm*0.7),xHeight:Math.round(info.xHeight??upm*0.5),italicAngle:info.italicAngle||0,weightClass:info.openTypeOS2WeightClass||400},glyphs}
}
