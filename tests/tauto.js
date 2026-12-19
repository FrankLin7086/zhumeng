const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const ok=()=>{while(g.S.modals.length)g.ACT.ok()};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
g.ACT.cheatTier();g.ACT.cheatTier();ok();g.S.cash=5e7;g.S.crews=4;
['field,1','field,1','field,1'].forEach(x=>g.ACT.hireS(x));ok();
let k=0;while(g.S.jobs.length<3&&k++<200){g.S.mktNext=0;g.advance(.05,false);ok();const j=g.S.mkt.find(x=>!x.floor&&!g.S.jobs.some(p=>p.id===x.id));if(j){g.ACT.sel(j.id);g.ACT.setMode('low');g.ACT.send();ok()}}
console.log('jobs',g.S.jobs.length);
const st=g.S.staff;g.S.jobs.forEach((p,i)=>{g.S.open=p.id;click('#tabs [data-a=tab]',2);click('[data-a=crew]');click('[data-a=mat]');if(p.permit)click('[data-a=permit]');if(i<2&&st[i])g.ACT.assign(p.id+','+st[i].id);g.ACT.start(p.id);ok()});
console.log('phases',g.S.jobs.map(p=>p.phase+':'+(p.st||[]).length));
// online 60 days
let waits=0;for(let n=0;n<120;n++){ok();if(g.S.cev)g.ACT.cev(0);g.S.jobs.forEach(p=>{if(p.wait){waits++;g.ACT.choose(p.id+',0')}if(p.phase==='accept')g.ACT.accept(p.id+',all')});g.advance(.5,false)}
const autos=g.S.log.filter(l=>/🤖/.test(l.m));console.log('manual waits',waits,'auto logs',autos.length,autos.slice(0,4).map(l=>l.m));
// offline 8h
ok();g.S.last=Date.now()-8*3600*1000;w.eval('tick()');console.log('modal',g.S.modals.map(m=>m.title));console.log((g.S.modals[0]||{}).body?.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,400));
g.ACT.pol('mode,safe');g.ACT.pol('cap,10000');g.ACT.pol('claim,false');console.log('pol',JSON.stringify(g.S.pol));
console.log('errs',errs.slice(0,3));process.exit(0)
