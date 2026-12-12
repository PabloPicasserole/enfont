// Package a reviewed, upright local font. Never installs it on the computer.
const fs=require('node:fs'),path=require('node:path');
const [name,weight,file,terms,source,confirmed]=process.argv.slice(2);
function stop(message){console.error(message);process.exit(1)}
if(!source||confirmed!=='--rights-checked'||!/^[a-z0-9][a-z0-9 ._-]{0,70}$/i.test(name)||!/^\d{1,4}(-\d{1,4})?$/.test(weight))
  stop('Usage: node import-font.cjs "Family" 400-750 font.woff2 LICENSE.txt https://source.example --rights-checked');
const [min,max=min]=weight.split('-').map(Number);
if(min<1||max>1000||min>max)stop('Use the documented font weight or variable weight range, e.g. 600 or 100-900.');
const signatures={woff2:'774f4632',woff:'774f4646',otf:'4f54544f',ttf:'00010000'};
const ext=path.extname(file).slice(1).toLowerCase(),raw=fs.readFileSync(file);
if(raw.length<48||signatures[ext]!==raw.toString('hex',0,4))stop('Expected a matching TTF, OTF, WOFF or WOFF2 file.');
const license=fs.readFileSync(terms,'utf8').trim();
if(!license||license.includes('\0'))stop('Provide the applicable license as a text file.');
const id=name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
const font={id,name,min,max,source,license,url:'data:font/'+ext+';base64,'+raw.toString('base64')};
const folder=path.join(process.cwd(),'enfont-addons');
fs.mkdirSync(folder,{recursive:true});
fs.writeFileSync(path.join(folder,id+'.js'),'(window.enFontFonts ||= []).push('+JSON.stringify(font).replaceAll('<','\\u003c')+');\n',{flag:'wx'});
console.log('Add before enfont.js: <script src="./enfont-addons/'+id+'.js"></script>');
