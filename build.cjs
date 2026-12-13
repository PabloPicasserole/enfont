// Builds dist/ from src/ and fonts/. Node 18+. No dependencies.
//   dist/enfont.js         the panel plus the starter fonts (works offline, one file)
//   dist/enfont-fonts.js   optional pack with the other bundled fonts
//   dist/FONT-LICENSES.txt licences for every bundled font
//   docs/index.html        self-contained demo for GitHub Pages
const path=require('node:path'),fs=require('node:fs');
const here=(...p)=>path.resolve(__dirname,...p);
const read=(p,enc='utf8')=>fs.readFileSync(here(p),enc);
const {version}=JSON.parse(read('package.json'));
const families=JSON.parse(read('fonts/families.json'));
const toFont=f=>({name:f.name,min:f.min,max:f.max,category:f.category,url:'data:font/woff2;base64,'+read('fonts/'+f.file,'base64')});
const licenseFiles=[...new Set(families.map(f=>f.license))];
const license=licenseFiles.map(f=>read('fonts/'+f).trim()).join('\n\n----------\n\n')+'\n';
const starter=families.filter(f=>f.pack==='starter').map(toFont);
const full=families.filter(f=>f.pack!=='starter').map(toFont);
const panel=read('src/enfont.js')
  .replace("'/*VERSION*/'",()=>JSON.stringify(version))
  .replace('/*FONT_DATA*/',()=>JSON.stringify(starter))
  .replace('/*UI_CSS*/',()=>JSON.stringify(read('src/panel.css')))
  .replace('/*LICENSE_DATA*/',()=>JSON.stringify(license));
const pack='/* enFont font pack '+version+'. Fonts under the SIL Open Font License 1.1, see FONT-LICENSES.txt. Load before enfont.js. */\n(window.enFontFonts ||= []).push(...'+JSON.stringify(full).replaceAll('<','\\u003c')+');\n';
fs.mkdirSync(here('dist'),{recursive:true});
fs.writeFileSync(here('dist/enfont.js'),panel);
fs.writeFileSync(here('dist/enfont-fonts.js'),pack);
fs.writeFileSync(here('dist/FONT-LICENSES.txt'),license);
const demo=read('demo/index.html');
fs.mkdirSync(here('docs'),{recursive:true});
fs.writeFileSync(here('docs/index.html'),demo
  .replace('<script src="made-fonts.js"></script>',()=>'<script>'+read('demo/made-fonts.js')+'</script>')
  .replace('<script src="../dist/enfont-fonts.js"></script>',()=>'<script>'+pack+'</script>')
  .replace('<script src="../dist/enfont.js"></script>',()=>'<script>'+panel+'</script>'));
const kb=f=>Math.round(fs.statSync(here(f)).size/1024)+' KB';
console.log('enfont.js',kb('dist/enfont.js'),'| enfont-fonts.js',kb('dist/enfont-fonts.js'),'| docs/index.html',kb('docs/index.html'));
