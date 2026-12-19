const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
function run(){const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const ok=()=>{while(g.S.modals.length)g.ACT.ok()};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
const nbs=g.S.mkt.filter(j=>j.newbie).length;let t0=g.S.t;
for(let n=0;n<600&&g.S.done<3;n++){ok();if(g.S.cev)g.ACT.cev(0);g.S.claims.slice().forEach(c=>g.ACT.claim(c.id));
 if(!g.S.jobs.length){const j=g.S.mkt.find(x=>x.newbie)||g.S.mkt[0];if(j){g.ACT.sel(j.id);g.ACT.setMode('mid');g.ACT.send();ok()}}
 for(const p of g.S.jobs){if(p.wait)g.ACT.choose(p.id+',0');if(p.phase==='accept')g.ACT.accept(p.id+',all');if(p.phase==='proc'||p.phase==='prep'){g.S.open=p.id;click('#tabs [data-a=tab]',2);click('[data-a=crew]');click('[data-a=mat]');if(p.permit)click('[data-a=permit]');click('[data-a=start]')}}
 g.advance(.5,false)}
ok();return {ph:g.S.phase,log:g.S.phase!=="play"?g.S.log.slice(0,6).map(l=>l.m).join("|"):"",nbs,done:g.S.done,days:Math.round(g.S.t-t0),cash:Math.round(g.S.cash/1e4),hist:g.S.hist.map(h=>Math.round(h.profit/1e3)/10+'萬/'+h.q),ach:(g.S.ach||[]).join(',')}}
for(let i=0;i<5;i++)console.log(JSON.stringify(run()));
console.log('errs',errs.slice(0,3));process.exit(0)
