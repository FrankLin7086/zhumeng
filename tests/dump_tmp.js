const {JSDOM}=require('jsdom');const fs=require('fs');
const dom=new JSDOM(fs.readFileSync('/home/claude/zhumeng-repo/index.html','utf8'),{runScripts:'dangerously',url:'https://x.test/',pretendToBeVisual:true});
const w=dom.window;const C=w.eval('CARDS');
for(const c of C){const x=typeof c.x==='function'?'(fn)':c.x;console.log(`[${c.id}] ${c.t}｜${x}`);c.ch.forEach((h,i)=>console.log(`   ${i+1}. ${h.l}${h.g?'（賭）':''}`))}
