const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const ok=()=>{const t=g.S.modals.map(m=>m.title);while(g.S.modals.length)g.ACT.ok();return t};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
// chain: low bid -> squeeze
let k=0;while(!g.S.jobs.length&&k++<60){const j=g.S.mkt[0];g.ACT.sel(j.id);g.ACT.setMode('low');g.ACT.send();ok();if(!g.S.jobs.length){g.S.mktNext=0;g.advance(.1,false)}}
const p=g.S.jobs[0];console.log('low bid chain',JSON.stringify(p.chain),'ev',p.ev.length);
// force noise and lose
p.wait='noise';const R0=w.Math.random;w.Math.random=()=>0.99;g.ACT.choose(p.id+',2');w.Math.random=R0;console.log('after noise ignore-lose chain',JSON.stringify(p.chain));ok();
// run job to see chained cards appear
g.S.open=p.id;click('#tabs [data-a=tab]',2);click('[data-a=crew]');click('[data-a=mat]');click('[data-a=start]');ok();
const seen=[];for(let n=0;n<300&&g.S.jobs.includes(p);n++){if(p.wait){seen.push(p.wait);g.ACT.choose(p.id+',0')}ok();if(p.phase==='accept')g.ACT.accept(p.id+',all');g.advance(.25,false)}
console.log('cards seen',seen.join(','));
// scene t1 + HQ
g.ACT.cheatTier();ok();w.eval('save()');const t=ok();console.log('modals at tier1',t.filter(x=>/辦公室|達成/.test(x)));
d.body.click();console.log('town has HQ text',/工程行|translate\(300/.test(d.getElementById('main').innerHTML));
// staff1 scene -> elder
g.ACT.hireS('field,0');g.ACT.ok&&0;w.eval('save()');const t2=ok();console.log('ach',JSON.stringify(g.S.ach));console.log('staff scene',t2,'elder',g.S.kunElder,'name',g.S.staff[0].nm);
// autoPrep at tier1
g.S.done=5;g.S.cash=5e6;k=0;g.S.crews=3;while(g.S.jobs.length<2&&k++<80){g.S.mktNext=0;g.advance(.05,false);ok();const j=g.S.mkt.find(x=>!x.floor);if(j){g.ACT.sel(j.id);g.ACT.setMode('mid');g.ACT.send();ok()}}
g.advance(.2,false);ok();console.log('tier1 phases after auto',g.S.jobs.map(p=>p.phase+(p.esc?'('+p.esc+')':'')).join(' '),'autos',g.S.log.filter(l=>/工務部/.test(l.m)).length);
console.log('errs',errs);process.exit(0)
