const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const ok=()=>{const t=g.S.modals.map(m=>m.title);while(g.S.modals.length)g.ACT.ok();return t};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();
g.S.mode='real';for(let i=0;i<4;i++){g.ACT.cheatTier();ok()}g.S.cash=5e8;g.S.capital=3e8;g.S.rep=88;g.S.crews=6;g.S.pol={prep:false,ev:false,acc:false};if(g.S.decl)g.S.decl.net=3e8;
let j,k=0;while(!j&&k++<300){w.eval('refreshMarket()');j=g.S.mkt.find(x=>x.tk)}console.log('tk job',j&&j.name,j&&Math.round(j.price/1e4));
g.S.mopen=j.id;g.ACT.tab('market');w.eval('dirty=true;render()');const h=d.getElementById('main').innerHTML;console.log('view ok',/最有利標/.test(h),(h.match(/data-a="tkBid"/g)||[]).length,'odds',['a','b','c'].map(x=>w.eval('tkOdds')(j,x)));
g.S.ap=9;g.ACT.tkProp(j.id);console.log('prop',j.prop);
w.Math.random=()=>0.01;g.ACT.tkBid(j.id+',c');w.Math.random=Math.random;const p=g.S.jobs.find(x=>x.id===j.id);console.log('won',!!p,ok(),p&&p.tk,p&&JSON.stringify(p.chain),'price',p&&p.price);
// run it
g.ACT.crew(p.id+',std');g.ACT.mat(p.id+',batch');g.ACT.pbond(p.id+',cash');['chief,1','qc,1','qc,1','safe,1','safe,1','safe,1','safe,1','field,1','field,1'].forEach(x=>g.ACT.hireS(x));ok();g.S.bossSafe=true;g.S.staff.forEach(f=>{try{g.ACT.assign(p.id+','+f.id)}catch(e){}});const qs=g.S.staff.filter(f=>f.k==='qc');try{g.ACT.setQC(p.id+','+qs[0].id);g.ACT.setQC2&&g.ACT.setQC2(p.id+','+qs[1].id)}catch(e){}
g.ACT.start(p.id);ok();console.log('phase',p.phase,JSON.stringify(w.eval('startBlock')(p)));
const seen=[];for(let n=0;n<4000&&g.S.jobs.includes(p);n++){if(p.wait){seen.push(p.wait);g.ACT.choose(p.id+',0')}ok();if(p.phase==='accept')g.ACT.accept(p.id+',all');g.S.claims.slice().forEach(c=>g.ACT.claim(c.id));if(g.S.cev)g.ACT.cev(0);g.advance(.5,false)}
console.log('cards',seen.join(','),'tkDone',g.S.tkDone,'profit',g.S.hist[0]&&Math.round(g.S.hist[0].profit/1e4));
// IPO
g.S.cash=5e8;w.eval('dirty=true');console.log('c0',JSON.stringify(w.eval('ipoConds()').map(x=>x[1])));g.ACT.ipoGo();console.log('ipo',g.S.ipo,ok());
g.S.ipoT=g.S.t-200;g.S.plHist=[{t:0,pl:3e7,cap:3e8},{t:1,pl:3e7,cap:3e8}];g.S.own=.75;console.log('c1',JSON.stringify(w.eval('ipoConds()').map(x=>x[1])));const c0=g.S.cash;g.ACT.ipoGo();console.log('ipo',g.S.ipo,'raised',Math.round((g.S.cash-c0)/1e4),'own',g.S.own.toFixed(3),'cap',Math.round(w.eval('capitalNow()')/1e4),ok());
g.S.ipoT=g.S.t-800;g.S.capital=7e8;g.S.plHist=[{t:0,pl:5e7,cap:7e8},{t:1,pl:5e7,cap:7e8}];g.ACT.ipoGo();console.log('ipo',g.S.ipo,ok(),'ending',w.eval('endingOf()')[0]);
g.S.plHist.push({t:2,pl:1e6,cap:7e8});const r0=g.S.rep;w.eval('ipoYear()');console.log('pressure rep',r0,'->',g.S.rep,ok());
g.ACT.tab('life');g.S.ltab='biz';w.eval('dirty=true;render()');console.log('ipo card',/📈 資本市場/.test(d.getElementById('main').innerHTML));
console.log('errs',errs.slice(0,4));process.exit(0)
