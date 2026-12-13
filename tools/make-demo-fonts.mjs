// Makes the fonts the demo shows as "made by your assistant" and writes demo/made-fonts.js.
// Run: node tools/make-demo-fonts.mjs
import {makeFont} from '../bridge/fontmaker.mjs';
import {buildTTF} from '../bridge/ttf.mjs';
import {writeFileSync} from 'node:fs';
const note='Made with enFont from the Hershey fonts (Dr. A. V. Hershey, U.S. National Bureau of Standards; data format by James Hurt). Free to use, change and sell.';
export const demoFonts=[
  {name:'Groove Sans',skeleton:'sans',weight:118,width:1.08,xHeight:0.68,caps:'round',spacing:10,category:'sans-serif'},
  {name:'Liner Notes',skeleton:'serif',weight:46,contrast:0.7,penAngle:30,category:'serif'},
  {name:'Needle Drop',skeleton:'cursive',weight:58,contrast:0.35,slant:4,category:'handwriting'}
];
const out=demoFonts.map(spec=>{
  const f=makeFont(spec);
  const ttf=buildTTF({info:f.info,glyphs:f.glyphs,family:f.spec.name,copyright:note});
  return {name:f.spec.name,min:100,max:900,category:spec.category,license:note,made:true,url:'data:font/ttf;base64,'+Buffer.from(ttf).toString('base64')}
});
writeFileSync(new URL('../demo/made-fonts.js',import.meta.url),'/* Fonts made by enFont\'s font maker for the Side B demo. Built by tools/make-demo-fonts.mjs. */\nwindow.enFontMadeFonts='+JSON.stringify(out)+';\n');
console.log(out.map(f=>f.name+' '+Math.round(f.url.length/1024)+'KB').join(', '));
