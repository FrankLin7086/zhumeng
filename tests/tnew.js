const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const ok=()=>{const t=g.S.modals.map(m=>m.title);while(g.S.modals.length)g.ACT.ok();return t};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
// every card & every choice executes without error
let k=0;while(!g.S.jobs.length&&k++<60){const j=g.S.mkt[0];g.ACT.sel(j.id);g.ACT.setMode('mid');g.ACT.send();ok();if(!g.S.jobs.length){g.S.mktNext=0;g.advance(.1,false)}}
const p=g.S.jobs[0];p.phase='work';p.price=2e6;const C=w.eval('CARDS');let n=0;for(const c of C)for(let i=0;i<c.ch.length;i++)for(const r of [0.01,0.99]){p.wait=c.id;p.used=[];g.S.cash=1e7;const R0=w.Math.random;w.Math.random=()=>r;try{w.eval('chCostTag')(p,c,c.ch[i]);g.ACT.choose(p.id+','+i);n++}catch(e){errs.push(c.id+':'+e.message)}w.Math.random=R0;ok()}
console.log('card choices run',n,'cards',C.length);
// all CEV
const V=w.eval('CEV');g.S.tier=4;g.S.kunElder=1;g.S.staff=[{id:1,k:'field',e:1,y:3,t0:0},{id:2,k:'field',e:1,y:3,t0:0}];let m=0;for(const c of V)for(let i=0;i<c.ch.length;i++){g.S.cev=c.id;g.S.cash=1e7;try{w.eval('inboxItems()');g.ACT.cev(i);m++}catch(e){errs.push(c.id+':'+e.message)}ok()}
console.log('cev choices run',m,'cev',V.length,'cfo',g.S.cfo,'kunRet',g.S.kunRet);
// era
g.S.done=10;g.S.eraNext=g.S.t;w.eval('eraTick()');console.log('era',g.S.era&&g.S.era.id,ok());g.ACT.tab('market');d.body.click();
// migration of names
g.S.rel={'正隆營造':70};g.S.mkt.push({id:9999,ty:'sub_wall',who:'久大營造',name:'x',price:1e5,dur:10,m:10,seen:{}});w.eval('migrate()');console.log('migr',JSON.stringify(g.S.rel),g.S.mkt.find(j=>j.id===9999).who);
console.log('ending',w.eval('endingOf()')[0]);console.log('errs',errs.slice(0,5));process.exit(0)
