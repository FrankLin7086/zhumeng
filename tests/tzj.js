const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const ok=()=>{const t=g.S.modals.map(m=>m.title);let n=0;while(g.S.modals.length&&n++<30)g.ACT.ok();return t};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}g.ACT.gameMode('real');ok();
const urls=new Set();const grab=h=>(h.match(/https:\/\/app\.zhuji\.tw\/play[^"]*/g)||[]).forEach(u=>urls.add(u.replace(/&amp;/g,'&')));
// log100
const j=g.S.mkt.find(x=>!x.floor);g.ACT.bid(j.id+',mid,none');ok();if(!g.S.jobs.length){w.Math.random=()=>0.01;g.ACT.bid(g.S.mkt.find(x=>!x.floor).id+',low,none');w.Math.random=Math.random;ok()}
const p=g.S.jobs[0];console.log('has job',!!p);if(p){p.rec=100;g.advance(.1,false);const m=g.S.modals.find(m=>/日誌/.test(m.title));console.log('log100',!!m);if(m)grab(m.body);ok();p.rec=100;g.advance(.1,false);console.log('again?',g.S.modals.some(m=>/日誌/.test(m.title)))}
// extdeny
if(p){p.ext=5;p.rec=0;w.Math.random=()=>0.999;w.eval(`extend(${p.id})`);w.Math.random=Math.random;const m=g.S.modals.find(m=>/駁回/.test(m.title));console.log('extdeny',!!m);if(m)grab(m.body);ok()}
// ending + about
g.S.ended=true;g.S.phase='win';w.eval('dirty=true;render()');grab(d.body.innerHTML);g.S.phase='play';g.S.ended=false;g.ACT.tab('life:set');w.eval('dirty=true;render()');grab(d.body.innerHTML);
console.log([...urls].join('\n'));console.log('app.zhuji in file',/href="https:\/\/app\.zhuji/.test(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8')),'errs',errs.slice(0,3));process.exit(0)
