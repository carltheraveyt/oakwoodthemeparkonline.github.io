import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

export async function buildLocales(){
 const root=new URL('../',import.meta.url);
 const ui=JSON.parse(await readFile(new URL('assets/locale-cy-ui.json',root),'utf8'));
 const content=JSON.parse(await readFile(new URL('assets/locale-cy-content.json',root),'utf8'));
 const script="'use strict';\n// Generated from assets/locale-cy-*.json by scripts/locales.mjs.\n("+initializeLocale.toString()+")("+JSON.stringify({ui,content})+");\n";
 await writeFile(new URL('i18n.js',root),script,'utf8');
 return {strings:Object.keys(ui).length,rides:Object.keys(content.rides).length};
}
function initializeLocale(bundle){
 const language=document.documentElement.lang.toLowerCase().startsWith('cy')?'cy':'en';
 const welsh=language==='cy';
 const fill=(text,values)=>text.replace(/\{(\w+)\}/g,(_,key)=>String(values[key]??'{'+key+'}'));
 const t=(key,values={})=>fill(welsh?(bundle.ui[key]??key):key,values);
 const escape=part=>part.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const patterns=Object.entries(bundle.ui).filter(([key])=>/\{\w+\}/.test(key)).map(([key,value])=>{
  const tokens=[];
  const source=key.split(/(\{\w+\})/).map(part=>{if(/^\{\w+\}$/.test(part)){tokens.push(part.slice(1,-1));return '(.+?)';}return escape(part);}).join('');
  return {regex:new RegExp('^'+source+'$'),tokens,value};
 });
 function translated(text){
  const parts=text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const key=parts[2];let result=bundle.ui[key];
  if(result===undefined){for(const item of patterns){const match=key.match(item.regex);if(match){result=fill(item.value,Object.fromEntries(item.tokens.map((token,index)=>[token,match[index+1]])));break;}}}
  return result===undefined?text:parts[1]+result+parts[3];
 }
 function translate(root){
  if(!welsh||!root)return;
  if(root.nodeType===Node.TEXT_NODE){if(['SCRIPT','STYLE','TEXTAREA'].includes(root.parentElement?.tagName))return;const next=translated(root.nodeValue);if(next!==root.nodeValue)root.nodeValue=next;return;}
  if(root.nodeType!==Node.ELEMENT_NODE)return;
  if(['SCRIPT','STYLE','TEXTAREA'].includes(root.tagName))return;
  for(const key of ['aria-label','alt','title','placeholder']){const old=root.getAttribute(key);if(old!==null){const next=translated(old);if(next!==old)root.setAttribute(key,next);}}
  for(const child of [...root.childNodes])translate(child);
 }
 window.OakwoodLocale={language,content:welsh?bundle.content:{},asset:src=>(welsh?'../':'')+src,t,translate};
 if(welsh){translate(document.body);const observer=new MutationObserver(records=>{for(const item of records){if(item.type==='childList')item.addedNodes.forEach(translate);else translate(item.target);}});observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','alt','title','placeholder']});}
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])console.log(await buildLocales());
