const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,g=w.__g;w.scrollTo=()=>{};const R=t=>{w.eval(`tab='${t}';render()`)};const okAll=()=>{while(g.S.modals.length){console.log(' modal:',g.S.modals[0].title);g.ACT.ok()}};
Object.assign(g.S,{phase:'play',firm:'阿豪營造',name:'阿豪',tier:2,won:true,crews:8,cash:2e7,rep:80,ap:10,done:60,pubDone:10,pe:true,peT:0,bossSafe:true,t:2000,t2:500,capital:1.3e7,decl:{net:2e7,t:1900}});
g.S.comp=[{t:1900,price:2.1e8,q:85,late:0}];g.S.evals=[{t:1500,g:1},{t:1860,g:1}];
console.log('goal3',JSON.stringify(w.eval('GOAL3()').map(x=>x[1])));g.ACT.win3();console.log('tier',g.S.tier,g.S.phase);R('home');g.ACT.cont();okAll();
for(let i=0;i<15;i++)w.eval('refreshMarket()');console.log('types3',[...new Set(g.S.mkt.map(j=>j.ty))].join(','),'limit',w.eval('jobLimit()'));
// chief requirement
w.eval("S.jobs.push({id:777,ty:'pri_apt',name:'測試住宅',who:'x',own:'pri',price:6e7,dur:200,cdur:230,t0:S.t,deadline:S.t+230,prog:0,cost:5e7,spent:0,extra:0,q:75,ev:[],wait:null,used:[],pays:[],got:0,tr:[],rec:30,ext:0,term:0,phase:'proc',crew:'std',mat:'batch',st:[]})");
const p=g.S.jobs[0];g.ACT.hireS('safe,1');g.ACT.hireS('safe,1');console.log('block',JSON.stringify(w.eval('startBlock')(p)));g.ACT.hireS('chief,1');g.ACT.assign('777,'+g.S.staff.find(f=>f.k==='chief').id);console.log('block2',JSON.stringify(w.eval('startBlock')(p)));
R('work');R('life');
// to tier4
g.S.jobs=[];g.S.t3=0;g.S.t=3000;g.S.comp=[{t:2900,price:3.2e8,q:85,late:0}];g.S.evals=[{t:2000,g:1},{t:2360,g:1},{t:2720,g:1}];g.S.capital=2.3e7;g.S.cash=3e7;
console.log('goal4',JSON.stringify(w.eval('GOAL4()').map(x=>x[1])));g.ACT.win4();console.log('tier',g.S.tier,g.S.phase);R('home');g.ACT.cont();okAll();
for(let i=0;i<20;i++)w.eval('refreshMarket()');console.log('types4',[...new Set(g.S.mkt.map(j=>j.ty))].join(','),'limit',w.eval('jobLimit()'),'bank',w.eval('bankLimit()'));
w.eval("S.jobs.push({id:778,ty:'pub_hosp',name:'測試醫院',who:'x',own:'pub',price:3e8,dur:300,cdur:315,t0:S.t,deadline:S.t+315,prog:0,cost:2.5e8,spent:0,extra:0,q:75,ev:[],wait:null,used:[],pays:[],got:0,tr:[],rec:30,ext:0,term:0,phase:'proc',crew:'std',mat:'batch',st:[],pb:'cash',pbAmt:3e7})");
const h=g.S.jobs[0];console.log('blockH',JSON.stringify(w.eval('startBlock')(h)));
g.S.lmOk=true;g.S.capital=1e8;g.S.rep=86;g.S.total=3.1e9;console.log('goal5',JSON.stringify(w.eval('GOAL5()').map(x=>x[1])));g.ACT.win5();R('home');console.log('ended',g.S.ended,g.S.phase,w.document.body.textContent.includes('築夢人生'));g.ACT.cont();R('life');
console.log('errs',errs);process.exit(0)
