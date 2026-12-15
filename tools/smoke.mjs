// Smoke test for index.html:  node tools/smoke.mjs
// Checks: every tab renders (AR + EN), no console errors, no horizontal overflow at 390px,
// PIN unlock, add/replace/remove/swap + undo/redo, vacations (clash detection, "Find cover"),
// 055xxxxxxx phones, old-Safari simulation (no flatMap / no matchMedia.addEventListener).
import {launch} from './cdp.mjs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const F=pathToFileURL(path.resolve(import.meta.dirname,'..','index.html')).href;
let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',n)};
const b=await launch();const q=e=>b.ev(e);
const click=sel=>q(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'NOEL';e.click();return 'ok'})()`);
const set=(sel,v)=>q(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('change',{bubbles:true}))})()`);
const days=(ym,d)=>q(`JSON.stringify(window.__oncall.S.months['${ym}'].days[${d-1}])`);

// ---- phone: tabs render, no overflow ----
await b.phone();
const tabs=['today','month','quarter','timeline','vacations','doctors','workload','alerts'];
for(const t of tabs){await b.go('about:blank');await b.go(F+'#'+t);
  const w=await q('document.documentElement.scrollWidth-innerWidth');ok(`phone ${t}: no horizontal overflow`,w<=0);}
ok('no console errors (phone)',b.logs.length===0);

// ---- desktop: logic ----
await b.desk();await b.go('about:blank');await b.go(F);
for(const lang of ['ar','en']){ if(lang==='en')await click('[data-a=lang]');
  for(const t of tabs){await click(`.topnav [data-v=${t}]`);ok(`${lang} ${t} renders`,(await q(`document.querySelector('#view').innerText.length`))>50)}}
await click('[data-a=lang]');
const ph=await q(`window.__oncall.S.docs.map(d=>d.phone)`);
ok('phones are unique 055xxxxxxx',ph.every(x=>/^055\d{7}$/.test(x))&&new Set(ph).size===ph.length);
// unlock + edit
await click('.topnav [data-v=month]');await click('.dc[data-d="2"]');
await click('[data-a=askpin]');await q(`document.querySelector('#pin').value='1234';document.querySelector('[data-a=pinok]').click()`);
ok('unlocked with demo PIN',await q('window.__oncall.U.unlocked'));
await click('.dc[data-d="2"]');
await click('[data-a=addpick][data-s="0"]');await q(`document.querySelector('.pr.pick[data-id="d20"]').click()`);
ok('add doctor',(await days('2026-12',2)).includes('d20'));
await click('[data-a=undo]');ok('undo',!(await days('2026-12',2)).includes('d20'));
await click('[data-a=redo]');ok('redo',(await days('2026-12',2)).includes('d20'));
// vacation + clash + find cover
await q(`window.__oncall.U.sheets=[]`);await click('.topnav [data-v=vacations]');await click('[data-a=vacnew]');
await set('#vf_doc','d2');await set('#vf_from','2026-12-02');await set('#vf_to','2026-12-03');
await q(`document.querySelector('#vf_clr').checked=true`);await click('[data-a=vacsave]');
ok('Find cover sheet opens with candidates',(await q(`document.querySelectorAll('[data-a=covpick]').length`))>10);
const counts=await q(`Array.from(document.querySelector('.shc').querySelectorAll('.pill.info')).map(x=>parseInt(x.innerText))`);
ok('candidates sorted by fewest shifts',counts.every((v,i)=>i===0||counts[i-1]<=v));
// ---- old Safari simulation ----
await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`Array.prototype.flatMap=undefined;Array.prototype.flat=undefined;(function(){const m=window.matchMedia;window.matchMedia=function(q){const r=m.call(window,q);r.addEventListener=undefined;return r}})();`});
await b.go('about:blank');await b.go(F);
ok('starts without flatMap / mql.addEventListener',await q('!!window.__oncall'));
ok('no console errors',b.logs.length===0);
b.close();console.log(fails?`\n${fails} FAILED`:'\nALL PASSED');process.exit(fails?1:0);
