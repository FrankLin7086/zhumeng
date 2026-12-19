const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};const ok=()=>{let n=0;while(g.S.modals.length&&n++<30)g.ACT.ok()};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='測';click('[data-a=tutStart]',1);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}g.ACT.gameMode('real');ok();
w.Math.random=()=>0.01;g.ACT.bid(g.S.mkt[0].id+',low,none');w.Math.random=Math.random;ok();const p=g.S.jobs[0];
p.phase='work';p.ext=3;g.S.done=0;const cnt=()=>{g.ACT.tab('work');w.eval('dirty=true;render()');const t=d.getElementById('main').innerHTML;return {todo:(t.match(/待批示 (\d+)/)||[])[1],btn:/data-a="extend"/.test(t)}};
console.log('locked',JSON.stringify(cnt()));g.S.done=5;console.log('unlocked',JSON.stringify(cnt()));console.log('errs',errs.slice(0,3));process.exit(0)
