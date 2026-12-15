// Minimal Chrome DevTools Protocol helper (no dependencies, Node 22+).
// Launches headless Chrome, lets you emulate an iPhone, evaluate JS, take screenshots.
// Set CHROME=/path/to/chrome if it is not in the default Windows/macOS/Linux location.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CANDIDATES=[process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome','/usr/bin/chromium'].filter(Boolean);
const CHROME=CANDIDATES.find(p=>fs.existsSync(p));

export async function launch(){
  if(!CHROME)throw new Error('Chrome not found - set CHROME=/path/to/chrome');
  const port=9800+Math.floor(Math.random()*500);
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'oncall-prof-'));
  const p=spawn(CHROME,['--headless=new','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir='+dir,'--no-first-run','about:blank'],{stdio:'ignore'});
  let list;for(let i=0;i<50;i++){try{list=await (await fetch(`http://127.0.0.1:${port}/json`)).json();if(list.find(x=>x.type==='page'))break}catch(e){}await new Promise(r=>setTimeout(r,200))}
  const page=list.find(x=>x.type==='page');
  const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pend={};const logs=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data);
    if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}
    else if(d.method==='Runtime.exceptionThrown')logs.push('EXC '+JSON.stringify(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text));
    else if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')logs.push('ERR '+d.params.args.map(a=>a.value||a.description).join(' '))};
  const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
  await send('Runtime.enable');await send('Page.enable');
  return {send,logs,
    // NOTE: headless Chrome enforces a minimum window width, so ALWAYS use these emulations for phone sizes.
    async phone(w=390,h=844){await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:2,mobile:true});await send('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});await send('Emulation.setTouchEmulationEnabled',{enabled:true})},
    async desk(w=1280,h=900){await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false})},
    async go(url){await send('Page.navigate',{url});await new Promise(r=>setTimeout(r,900))},
    async ev(expr){const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.result.exceptionDetails)return 'EXC '+JSON.stringify(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text);return r.result.result.value},
    async shot(name,full=true){let clip;if(full){const m=await send('Page.getLayoutMetrics');const c=m.result.cssContentSize;clip={x:0,y:0,width:c.width,height:Math.min(c.height,6000),scale:1}}
      const r=await send('Page.captureScreenshot',{format:'png',clip,captureBeyondViewport:true});fs.writeFileSync(name,Buffer.from(r.result.data,'base64'))},
    close(){try{ws.close()}catch(e){}p.kill()}};
}
