const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
let dom=new JSDOM(fs.readFileSync('/tmp/zt/v080.html','utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
let g=dom.window.__g;const d0=dom.window.document;d0.getElementById('pname').value='阿豪';
g.S.phase='play';g.S.firm='x';g.S.tier=1;g.S.won=true;g.S.done=7;g.S.crews=2;g.S.cash=2000000;g.S.rep=55;g.ACT.hireS('field');g.ACT.hireS('chief');
g.S.mktNext=0;g.advance(.1);const j=g.S.mkt.find(x=>!x.floor)||g.S.mkt[0];if(j.floor)g.ACT.pbid(j.id+',p78');else{g.S.sel={id:j.id,mode:'low',cl:'none'};g.ACT.send()}
const p=g.S.jobs[0];if(p){g.ACT.assign(p.id+','+g.S.staff[0].id)}console.log('old staff',JSON.stringify(g.S.staff),'job staff',p&&p.staff);
const save=JSON.stringify({M:dom.window.eval('M'),S:g.S});
dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.localStorage.setItem('zhumeng-save-v1',save)}});
g=dom.window.__g;const d=dom.window.document;console.log('new staff',JSON.stringify(g.S.staff),'job st',JSON.stringify(g.S.jobs.map(p=>p.st)),'modals',g.S.modals.map(m=>m.title),'oh',dom.window.eval('overhead()'));
for(const t of ['home','work','life','fin']){const ok=d.querySelector('[data-a=ok]');if(ok)ok.click();d.querySelector(`[data-a=tab][data-x=${t}]`).click()}
g.advance(10);console.log('errs',errs.filter(e=>!/scrollTo/.test(e)));process.exit(0)
