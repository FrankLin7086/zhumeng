const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(fs.readFileSync((process.env.HTML||require('path').join(__dirname,'..','index.html')),'utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document,g=w.__g;w.scrollTo=()=>{};
const click=(q,i=0)=>{const b=[...d.querySelectorAll(q)].filter(x=>!x.disabled)[i];if(b)b.click();return !!b};
d.getElementById('pname').value='阿豪';click('[data-a=tutStart]',3);for(let i=0;i<20&&g.S.phase==='tut';i++){if(!click('[data-a=tutPick]'))if(!click('[data-a=tutNext]'))click('[data-a=tutFinish]')}
console.log('modals',g.S.modals.map(m=>m.title));while(g.S.modals.length)click('[data-a=ok]');
d.querySelector('[data-a=tab][data-x=life]').click();g.ACT.ltab('set');d.body.click();d.querySelector('[data-a=tab][data-x=life]').click();d.getElementById('fb').value='測試回報：看不懂評鑑';click('[data-a=fbMake]');console.log(d.getElementById('fbout').value.slice(0,300));console.log('errs',errs);process.exit(0)
