// Layout check: run `node check_layout.js` before pushing any change.
// Flags horizontal page overflow and any element whose content is clipped.
const {chromium}=require('playwright');
const path=require('path');
const pages=['index.html','privacy.html','welcome.html'];
const widths=[1920,1470,1366,1024,768,390,320];
(async()=>{const b=await chromium.launch();let problems=0;
for(const pg of pages)for(const w of widths){
  const p=await b.newPage({viewport:{width:w,height:900}});
  await p.goto('file://'+path.join(__dirname,pg));await p.evaluate(()=>document.fonts.ready);
  const r=await p.evaluate(()=>{const out=[];
    if(document.documentElement.scrollWidth>innerWidth+1)out.push('page scrolls sideways ('+document.documentElement.scrollWidth+'px)');
    for(const el of document.querySelectorAll('body *')){const cs=getComputedStyle(el);
      if(cs.display==='none'||el.closest('[hidden]'))continue;
      const clip=/(hidden|clip)/.test(cs.overflow+cs.overflowX+cs.overflowY);
      if(clip&&el.children.length&&!el.matches('.grain,.statement,.hero-media,.f-media:not(.panel)'))
        for(const c of el.children){const a=c.getBoundingClientRect(),e=el.getBoundingClientRect();
          if(a.width&&(a.top<e.top-1||a.bottom>e.bottom+1||a.left<e.left-1||a.right>e.right+1)&&getComputedStyle(c).position!=='absolute')
            out.push('clipped: '+(c.className||c.tagName)+' in '+(el.className||el.tagName));}
      if(el.scrollWidth>el.clientWidth+1&&/(hidden|clip)/.test(cs.overflowX)&&el.textContent.trim()&&!el.matches('body,html,.statement'))
        out.push('text cut: '+(el.className||el.tagName));}
    return out;});
  if(r.length){problems+=r.length;console.log(pg,w,r);}
  await p.close();}
console.log(problems?problems+' problem(s)':'All clear');await b.close();})();
