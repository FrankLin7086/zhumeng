const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/?paywall=1',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)g.ACT.ok()};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}ok();g.S.mode='real';
// paywall
g.ACT.cheatTier();ok();g.S.cash=9e6;g.S.capital=3.6e6;g.S.rep=76;g.S.pubDone=5;g.S.pe=true;console.log('goal2',JSON.stringify(w.eval('GOAL2()').map(x=>x[1])));g.ACT.win2();console.log('paywall tier',g.S.tier,g.S.modals.map(m=>m.title));ok();w.eval('unlockFull()');g.ACT.win2();console.log('after unlock tier',g.S.tier);ok();
const out={};[[0,0,0],[2e7,1,8],[3e8,2,20],[2e9,3,60],[1e10,4,200],[5e10,4,400]].forEach(([tot,tier,done],i)=>{g.S.total=tot;g.S.tier=tier;g.S.done=done;if(i>=4){g.S.lmOk=true;g.S.tkDone=2}g.S.hist=Array.from({length:6},(_,k)=>({n:'x',price:[3e5,6e6,4e7,2e8,6e8,6e8][Math.min(5,k+i-1<0?0:k+i-1)],profit:1,q:80}));
 fs.writeFileSync('/tmp/zt/town'+i+'.svg',w.eval('townSVG().svg').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="720" height="460" style="background:#dff1fb" '));out[i]=w.eval('TOWN[townLv()][1]')});
console.log(JSON.stringify(out),'errs',errs.slice(0,3));process.exit(0)
