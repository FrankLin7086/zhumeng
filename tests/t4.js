const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();let errs=0;vc.on('jsdomError',e=>{errs++;console.log('ERR',e.message,(e.detail&&e.detail.stack||'').split('\n')[1])});
function boot(file,ls){const dom=new JSDOM(fs.readFileSync(file,'utf8'),{runScripts:'outside-only',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window;w.scrollTo=()=>{};if(ls)w.localStorage.setItem('zhumeng-save-v1',ls);w.eval([...w.document.querySelectorAll('script')].map(x=>x.textContent).join('\n'));return w}
const click=(w,sel,i=0)=>{const b=[...w.document.querySelectorAll(sel)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
let w=boot('/tmp/zt/v060.html');w.document.getElementById('pname').value='阿豪';click(w,'[data-a=tutStart]',0);
for(let i=0;i<20&&w.__g.S.phase==='tut';i++){ if(!click(w,'[data-a=tutPick]'))if(!click(w,'[data-a=tutNext]'))click(w,'[data-a=tutFinish]'); }
while(w.__g.S.modals.length)w.__g.ACT.ok();let n=0;while(!w.__g.S.jobs.length&&n++<30){if(!w.__g.S.mkt.length)w.__g.advance(7,false);else w.__g.ACT.bid(w.__g.S.mkt[0].id+',low');while(w.__g.S.modals.length)w.__g.ACT.ok()}
w.__g.advance(2,false);const save=JSON.stringify({M:w.__g.M,S:w.__g.S});w.close();
w=boot((process.env.HTML||require('path').join(__dirname,'..','index.html')),save);let g=w.__g;
console.log('migrated job phase',g.S.jobs[0]&&g.S.jobs[0].phase,'mkt tr',g.S.mkt.map(j=>j.tr.length).join(','));
// fresh game via UI
w.close();w=boot((process.env.HTML||require('path').join(__dirname,'..','index.html')));g=w.__g;let d=w.document;
d.getElementById('pname').value='阿豪';click(w,'[data-a=tutStart]',1);let steps=0;
for(let i=0;i<20&&g.S.phase==='tut';i++){steps++; if(!click(w,'[data-a=tutPick]'))if(!click(w,'[data-a=tutNext]'))click(w,'[data-a=tutFinish]'); }
console.log('tutorial clicks',steps,'phase',g.S.phase);
click(w,'[data-a=ok]');g.S.done=3;g.S.mkt=[];g.advance(.1,false);g.ACT.tab('market');click(w,'#tabs [data-a=tab]',1);
// refresh market with traits
g.S.mktNext=0;g.advance(.1,false);click(w,'#tabs [data-a=tab]',1);
console.log('market btns',[...d.querySelectorAll('#main [data-a]')].map(b=>b.dataset.a).slice(0,8).join(' '));
click(w,'[data-a=scout]');click(w,'[data-a=ok]');
let tries=0;while(!g.S.jobs.length&&tries++<40){if(!g.S.mkt.length){g.S.mktNext=0;g.advance(.1,false)}click(w,'#tabs [data-a=tab]',1);click(w,'[data-a=mopen]');click(w,'[data-a=sel]');click(w,'[data-a=setMode]',0);click(w,'[data-a=setCl]',1);click(w,'[data-a=send]');while(g.S.modals.length)click(w,'[data-a=ok]')}
const p=g.S.jobs[0];console.log('job phase',p.phase,'main has 發包', d.getElementById('main').textContent.includes('找哪個工班'));
click(w,'[data-a=ins]');click(w,'[data-a=nice]');click(w,'[data-a=photo]');click(w,'[data-a=crew]',1);click(w,'[data-a=mat]',1);if(p.permit)click(w,'[data-a=permit]',1);click(w,'[data-a=start]');
console.log('after start',p.phase,'cash',Math.round(g.S.cash));
let guard=0;while(g.S.jobs.length&&guard++<400){while(g.S.modals.length)click(w,'[data-a=ok]');if(g.S.cev)g.ACT.cev(0);g.S.claims.slice().forEach(c=>g.ACT.claim(c.id));const q=g.S.jobs[0];if(q&&q.wait)click(w,'[data-a=choose]');if(q&&q.phase==='accept'){console.log('accept defects',q.def,d.getElementById('main').textContent.includes('初驗'));click(w,'[data-a=accept]',0)}g.advance(.5,false);click(w,'#tabs [data-a=tab]',2)}
console.log('done',g.S.done,'warr',g.S.warr.length,'recv',g.S.recv.length,'errs',errs);
for(const t of ['home','market','work','fin','life']){g.ACT.tab(t);click(w,'#tabs [data-a=tab]',['home','market','work','fin','life'].indexOf(t))}
click(w,'#tabs [data-a=tab]',3);console.log('fin has 支票/應收',w.document.getElementById('main').textContent.slice(0,120).replace(/\s+/g,' '));console.log('header',w.document.getElementById('st').textContent,'|',w.document.getElementById('firmname').textContent);console.log('final errs',errs);process.exit(0);
