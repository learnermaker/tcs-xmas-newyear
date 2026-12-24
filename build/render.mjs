// Renders index.html?film to MP4 through headless Chrome, no packages needed.
//   node build/render.mjs                 full film -> one-hour.mp4 (needs music.wav from music.py)
//   node build/render.mjs 3 14.5 27       stills at those seconds -> build/still-*.jpg
import {spawn} from 'node:child_process';import {createServer} from 'node:http';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import assert from 'node:assert';
const root=path.resolve(import.meta.dirname,'..'),out=import.meta.dirname,FPS=30,DUR=54,WORKERS=3;
const CHROME=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const html=fs.readFileSync(path.join(root,'index.html'));
const srv=createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(html)}).listen(0,'127.0.0.1');await new Promise(r=>srv.once('listening',r));
const run=(c,a)=>new Promise((ok,no)=>{const p=spawn(c,a,{stdio:['ignore','inherit','inherit']});p.on('exit',x=>x?no(Error(c+' exit '+x)):ok())});

async function page(fn){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'onehour-'));
  const p=spawn(CHROME,['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--disable-extensions','--disable-component-update','--disable-background-networking','--disable-sync','--disable-default-apps','--hide-scrollbars','--force-device-scale-factor=1','--window-size=1080,1350','about:blank'],{stdio:['ignore','ignore','pipe']});
  try{
    const base=await new Promise((ok,no)=>{let s='';p.stderr.on('data',d=>{s+=d;const m=s.match(/ws:\/\/([^/]+)\//);if(m)ok(m[1])});p.on('exit',()=>no(Error('chrome quit: '+s)))});
    const tab=(await(await fetch(`http://${base}/json`)).json()).find(t=>t.type=='page');
    const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const wait=new Map();
    ws.onmessage=e=>{const m=JSON.parse(e.data);if(wait.has(m.id)){const[ok,no]=wait.get(m.id);wait.delete(m.id);m.error?no(Error(m.error.message)):ok(m.result)}};
    const cmd=(method,params={})=>new Promise((ok,no)=>{wait.set(++id,[ok,no]);ws.send(JSON.stringify({id,method,params}))});
    const ev=async x=>{const r=await cmd('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||'page error');return r.result.value};
    await cmd('Emulation.setDeviceMetricsOverride',{width:1080,height:1350,deviceScaleFactor:1,mobile:false});
    await cmd('Page.enable');await cmd('Page.navigate',{url:`http://127.0.0.1:${srv.address().port}/?film`});
    for(let i=0;i<100&&!await ev("typeof ready!='undefined'");i++)await new Promise(r=>setTimeout(r,100));
    assert(await ev('ready'),'the Anek Latin font did not load');
    const shot=async t=>{await ev(`renderAt(${t})`);return Buffer.from((await cmd('Page.captureScreenshot',{format:'jpeg',quality:96})).data,'base64')};
    await fn(shot);const gone=new Promise(r=>p.once('exit',r));cmd('Browser.close').catch(()=>{});await Promise.race([gone,new Promise(r=>setTimeout(r,5000))]);
  }finally{p.kill();await new Promise(r=>setTimeout(r,400));try{fs.rmSync(dir,{recursive:true,force:true})}catch{}}
}
const stills=process.argv.slice(2).map(Number);
if(stills.length)await page(async s=>{for(const t of stills){const a=Date.now();fs.writeFileSync(path.join(out,`still-${t}.jpg`),await s(t));console.log(t+'s took '+(Date.now()-a)+'ms')}});
else{
  // Each worker streams its stretch of the film into its own encoder, so no frames touch the disk.
  const total=FPS*DUR,t0=Date.now(),part=w=>path.join(out,`part-${w}.mp4`),cut=w=>Math.round(total*w/WORKERS);
  await Promise.all([...Array(WORKERS)].map((_,w)=>page(async s=>{
    const x=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',''+FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','17','-maxrate','14M','-bufsize','28M','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','15360',part(w)],{stdio:['pipe','inherit','inherit']});
    const done=new Promise((ok,no)=>{x.on('exit',c=>c?no(Error('ffmpeg exit '+c)):ok());x.stdin.on('error',no)});
    for(let i=cut(w);i<cut(w+1);i++)if(!x.stdin.write(await s(i/FPS)))await Promise.race([new Promise(r=>x.stdin.once('drain',r)),done]);
    x.stdin.end();await done})));
  const list=path.join(out,'parts.txt');fs.writeFileSync(list,[...Array(WORKERS)].map((_,w)=>`file 'part-${w}.mp4'`).join('\n'));
  await run('ffmpeg',['-y','-loglevel','error','-f','concat','-i',list,'-i',path.join(out,'music.wav'),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-t',''+DUR,'-movflags','+faststart',path.join(root,'one-hour.mp4')]);
  for(let w=0;w<WORKERS;w++)fs.rmSync(part(w));fs.rmSync(list);console.log(total+' frames in '+((Date.now()-t0)/1e3|0)+'s');
}
srv.close();process.exit(0);
