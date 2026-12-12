// Node 20+. Downloads only CSS, licensing text and selected WOFF2 files.
// Examples: node add-font.cjs karla latin,latin-ext
//           node add-font.cjs inter latin,greek --local path/to/fontsource-package
const fs=require('node:fs'),path=require('node:path');
const [id,subsets='latin',flag,local]=process.argv.slice(2);
const valid=/^[a-z0-9]+(-[a-z0-9]+)*$/;
const wanted=[...new Set(subsets.split(','))];
if(!id||!valid.test(id)||!wanted.every(s=>valid.test(s))||(flag&&!(flag==='--local'&&local))){
  console.error('Usage: node add-font.cjs family-id latin,latin-ext [--local folder]');process.exit(1)
}
const dest=path.join(process.cwd(),'enfont-addons',id+'.js');
async function remote(url){
  const r=await fetch(url,{signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw Error(r.status+' '+url);
  return Buffer.from(await r.arrayBuffer())
}
async function run(){
  if(fs.existsSync(dest))throw Error('Already present. Back up the existing add-on before replacing it: '+dest);
  const pkg='@fontsource-variable/'+id;
  const meta=JSON.parse(local?fs.readFileSync(path.resolve(local,'package.json'),'utf8'):
    (await remote('https://registry.npmjs.org/@fontsource-variable%2F'+id+'/latest')).toString());
  if(meta.name!==pkg||!/^5\.\d+\.\d+$/.test(meta.version))throw Error('Expected a matching Fontsource variable v5 package');
  const root='https://cdn.jsdelivr.net/npm/'+pkg+'@'+meta.version+'/';
  const get=async file=>local?fs.readFileSync(path.resolve(local,file)):remote(root+file);
  const css=(await get('wght.css')).toString(),license=(await get('LICENSE')).toString();
  if(!license.includes('SIL OPEN FONT LICENSE')||!license.includes('Copyright'))throw Error('Review the original license and copyright manually before use.');
  const data={id,source:root,faces:[],license};
  for(const subset of wanted){
    const file='files/'+id+'-'+subset+'-wght-normal.woff2';
    const rule=css.split('@font-face').find(block=>block.includes(file));
    if(!rule)throw Error('No upright variable face for '+subset+' in '+pkg+'. Check wght.css for available subsets.');
    const family=rule.match(/font-family:\s*['"]([^'"]+)['"]/i);
    const weight=rule.match(/font-weight:\s*(\d+)\s+(\d+)/i);
    const unicode=rule.match(/unicode-range:\s*([^;]+)/i)?.[1]||'';
    if(!family||!weight||!/^[A-Za-z0-9 ._-]+$/.test(family[1])||!/^[0-9A-FU+,? \n\r-]*$/i.test(unicode))throw Error('Check font metadata manually.');
    const font=await get(file);
    if(font.toString('ascii',0,4)!=='wOF2'||font.readUInt32BE(8)!==font.length)throw Error('Invalid WOFF2 header: '+file);
    data.name=family[1].replace(/ Variable$/,'');data.min=+weight[1];data.max=+weight[2];
    data.faces.push({subset,unicode,url:'data:font/woff2;base64,'+font.toString('base64')})
  }
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  const json=JSON.stringify(data).replaceAll('<','\\u003c');
  fs.writeFileSync(dest,'(window.enFontFonts ||= []).push('+json+');\n',{flag:'wx'});
  console.log(data.name,data.min,data.max,wanted.join(', '),root);
  console.log('Add before enfont.js: <script src="./enfont-addons/'+id+'.js"></script>');
}
run().catch(err=>{console.error(err.message,err.cause?.message||'');process.exitCode=1});
