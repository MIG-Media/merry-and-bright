/* Merry & Bright — annual New Year's celebration. Optional, local-only. */
(function(root){
  'use strict';
  const ENABLED=true, ZONE='America/New_York', DROP=10000, FINALE=6500;
  const fmt=new Intl.DateTimeFormat('en-US',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  function phase(now){
    const p=Object.fromEntries(fmt.formatToParts(new Date(now)).filter(x=>x.type!=='literal').map(x=>[x.type,+x.value]));
    const seconds=p.hour*3600+p.minute*60+p.second;
    if(p.month===12&&p.day===31&&p.hour>=18){
      const remaining=86400000-seconds*1000-((now%1000+1000)%1000);
      return {kind:remaining<=DROP?'live':'evening',year:p.year+1,remaining};
    }
    if(p.month===1&&p.day===1&&p.hour<2)return {kind:'replay',year:p.year,remaining:0};
    return {kind:'off',year:p.year,remaining:0};
  }
  function key(p){return 'merryBrightNewYear_'+p.year+'_'+(p.kind==='evening'?'preview':'celebration')}
  function decide(p,has){return p.kind!=='off'&&!has(key(p))?p.kind:null}
  function remainingText(ms){const s=Math.max(0,Math.ceil(ms/1000));return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')}
  function frame(kind,elapsed,now,midnight){
    if(kind==='live'){
      const rem=midnight-now;return {progress:clamp(1-rem/DROP,0,1),number:Math.ceil(Math.max(0,rem)/1000),fire:Math.max(0,-rem),celebrate:rem<=0,end:rem<=-FINALE};
    }
    const done=elapsed>=DROP;
    return {progress:clamp(elapsed/DROP,0,1),number:Math.ceil(Math.max(0,DROP-elapsed)/1000),fire:Math.max(0,elapsed-DROP),celebrate:done&&kind==='replay',end:elapsed>=DROP+(kind==='replay'?FINALE:3200)};
  }
  if(typeof module==='object'&&module.exports){module.exports={phase,key,decide,frame,remainingText};return}
  if(!ENABLED||!root.document||root.__mbNewYear)return;
  root.__mbNewYear=true;
  const doc=root.document, script=doc.currentScript, stage=script?.dataset.stage==='true';
  const motion=root.matchMedia('(prefers-reduced-motion: reduce)');
  let clock=()=>Date.now(), overrideMotion=null, active=null, timer=null;
  const seen=new Set();
  const storageKey=k=>stage?'stage34_'+k:k;
  function has(k){if(seen.has(k))return true;try{return !!sessionStorage.getItem(storageKey(k))}catch(_){return false}}
  function mark(k){seen.add(k);try{sessionStorage.setItem(storageKey(k),'1')}catch(_){}}
  function reduced(){return overrideMotion===null?motion.matches:overrideMotion}
  const colors=['#ffdf95','#fff1d0','#85bdf1','#e79199','#a6dec0','#e2adf8'];
  const rand=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
  const css=`
  @font-face{font-family:MBNewYear;src:url("season-font.woff") format("woff");font-style:italic;font-weight:700;font-display:swap}
  .hero.mb-ny-active>h1,.hero.mb-ny-active>.tagline,.hero.mb-ny-active>.location{display:none!important}
  body:has(.hero.mb-ny-active,.hero.mb-ny-returning) .mb-install-overlay{display:none!important}
  .mb-ny{position:relative;isolation:isolate;overflow:hidden;border:1px solid #8e7950;border-radius:16px;margin:10px auto 0;min-height:355px;max-width:690px;background:radial-gradient(ellipse at 50% 15%,#203a54,#091523 65%);color:#f6edd9;text-align:center;box-shadow:0 12px 45px #0004}
  .mb-ny canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
  .mb-ny .mb-ny-skip{position:absolute;top:8px;right:8px;z-index:2;padding:6px 10px;background:#102133dc;color:#f5ecd9;border:1px solid #79909b;border-radius:6px;font:12px system-ui;cursor:pointer}
  .mb-ny .mb-ny-skip:focus-visible{outline:2px solid #f7dc9d}
  .mb-ny-copy{position:relative;padding:214px 10px 17px;min-height:355px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px}
  .mb-ny-kicker{font:600 10px/1.4 system-ui;letter-spacing:.23em;text-transform:uppercase;color:#d8bf88}
  .mb-ny-title{font:italic 700 clamp(32px,7vw,58px)/1.06 MBNewYear,Georgia,serif;color:#ffe5a6;text-shadow:0 0 18px #f7c76e44;margin:0;font-variant-numeric:lining-nums tabular-nums}
  .mb-ny-title.mb-ny-number{font:700 clamp(58px,12vw,88px)/.9 Georgia,serif;font-variant-numeric:lining-nums tabular-nums;letter-spacing:-.035em}
  .mb-ny-caption{font:12px/1.4 system-ui;color:#d5ddea;margin:4px 0}
  .mb-ny-year{font:700 clamp(40px,8vw,65px)/.95 Georgia,serif;letter-spacing:.08em;color:#ffe9b5;text-shadow:0 2px 18px #d6ae68aa}
  .mb-ny-year[hidden]{display:none}
  @media(max-width:420px){.mb-ny,.mb-ny-copy{min-height:330px}.mb-ny-copy{padding-top:191px}.mb-ny-title{font-size:clamp(30px,8vw,48px)}}
  .hero.mb-ny-returning{position:relative;overflow:hidden;box-sizing:border-box;transition:height 900ms cubic-bezier(.24,.70,.26,1)}
  .hero.mb-ny-returning>.mb-ny{z-index:1;pointer-events:none;transition:opacity 540ms ease-in-out}
  .hero.mb-ny-returning>h1,.hero.mb-ny-returning>.tagline,.hero.mb-ny-returning>.location{animation:mb-ny-home-reveal 850ms ease both}
  @keyframes mb-ny-home-reveal{0%,22%{opacity:0}100%{opacity:1}}
  @media(prefers-reduced-motion:reduce){.hero.mb-ny-returning,.hero.mb-ny-returning>.mb-ny{transition:none!important}.hero.mb-ny-returning>h1,.hero.mb-ny-returning>.tagline,.hero.mb-ny-returning>.location{animation:none!important}}

  `;
  function mount(hero){
    if(!doc.getElementById('mb-ny-style')){const s=doc.createElement('style');s.id='mb-ny-style';s.textContent=css;doc.head.append(s)}
    const el=doc.createElement('section');el.className='mb-ny';el.setAttribute('aria-label','New Year celebration');
    el.innerHTML='<canvas aria-hidden="true"></canvas><button class="mb-ny-skip" type="button">Skip</button><div class="mb-ny-copy"><div class="mb-ny-kicker"></div><div class="mb-ny-title"></div><div class="mb-ny-year" hidden></div><p class="mb-ny-caption"></p></div>';
    hero.classList.add('mb-ny-active');hero.append(el);return el;
  }
  function draw(canvas,progress,time,fire,staticMode,celebrate){
    const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
    const dpr=Math.min(root.devicePixelRatio||1,2);
    const w=rect.width,h=rect.height;
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
    const cx=w/2, scale=Math.min(w/420,1.15), rad=clamp(43*scale,32,49), top=rad+17, bottom=Math.min(154,h*.42), cy=top+(bottom-top)*progress;
    // Fine static stars; no whole-screen flashing.
    for(let i=0;i<86;i++){const x=rand(i+3)*w,y=rand(i+187)*h*.65,r=.3+rand(i+271)*1.1;c.fillStyle=i%7===0?'#ebc88a':'#abc5dd';c.globalAlpha=.22+rand(i+89)*.62;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
    c.globalAlpha=1;
    // Slim, capped metallic mast, anchored in a low architectural platform.
    const deck=bottom+rad+4, mastTop=8, mastHalf=2.6;
    c.save();
    c.globalAlpha=celebrate?.48:1;
    // A small recessed shadow gives the rail depth without a heavy outline.
    c.fillStyle='#101c2b';c.fillRect(cx-4,mastTop+3,8,deck-mastTop-3);
    const pole=c.createLinearGradient(cx-mastHalf,0,cx+mastHalf,0);
    pole.addColorStop(0,'#49515b');pole.addColorStop(.30,'#a4a9a8');pole.addColorStop(.55,'#f3e4b8');pole.addColorStop(.72,'#ba9e66');pole.addColorStop(1,'#4f5157');
    c.fillStyle=pole;c.fillRect(cx-mastHalf,mastTop+3,mastHalf*2,deck-mastTop-3);
    // Finial: a compact cap and warm pinpoint light, entirely inside the scene.
    c.fillStyle='#c7ab71';c.fillRect(cx-4.5,mastTop+2,9,2);
    c.fillStyle='#f5dfaa';c.beginPath();c.arc(cx,mastTop,2.7,0,Math.PI*2);c.fill();
    // A shaped, two-tier plinth makes the mast look attached to a real structure.
    const baseW=rad*1.02;
    c.beginPath();c.moveTo(cx-baseW*.44,deck-2);c.lineTo(cx+baseW*.44,deck-2);
    c.lineTo(cx+baseW*.52,deck+3);c.lineTo(cx-baseW*.52,deck+3);c.closePath();
    c.fillStyle='#354352';c.fill();
    c.beginPath();c.moveTo(cx-baseW*.66,deck+3);c.lineTo(cx+baseW*.66,deck+3);
    c.lineTo(cx+baseW*.75,deck+7);c.lineTo(cx-baseW*.75,deck+7);c.closePath();
    c.fillStyle='#192938';c.fill();
    c.strokeStyle='#b99a61';c.lineWidth=.85;c.beginPath();
    c.moveTo(cx-baseW*.52,deck+3);c.lineTo(cx+baseW*.52,deck+3);
    c.moveTo(cx-baseW*.75,deck+7);c.lineTo(cx+baseW*.75,deck+7);c.stroke();
    c.restore();
    const glow=c.createRadialGradient(cx,cy,rad*.3,cx,cy,rad*2.0);glow.addColorStop(0,'#ffdf8d75');glow.addColorStop(.55,'#e9ba4940');glow.addColorStop(1,'#e9ba4900');c.fillStyle=glow;c.fillRect(cx-rad*2,cy-rad*2,rad*4,rad*4);
    // Sphere of triangular facets, projected in 3D; rotate around vertical axis.
    const rot=staticMode?.25:time*.00025+.25, rows=12, cols=24;
    const pt=(i,j)=>{const lat=Math.PI*i/rows,lon=2*Math.PI*j/cols+rot+(i%2)*Math.PI/cols;return {x:Math.sin(lat)*Math.cos(lon),y:-Math.cos(lat),z:Math.sin(lat)*Math.sin(lon)}};
    const faces=[];
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=pt(i,j),b=pt(i,j+1),d=pt(i+1,j),e=pt(i+1,j+1);for(const t of [[a,d,b],[b,d,e]]){const z=(t[0].z+t[1].z+t[2].z)/3;if(z>=-.045)faces.push({t,z,i,j})}}
    faces.sort((a,b)=>a.z-b.z);
    c.save();c.beginPath();c.arc(cx,cy,rad,0,Math.PI*2);c.clip();c.fillStyle='#bb9657';c.fillRect(cx-rad,cy-rad,rad*2,rad*2);
    for(const f of faces){const light=clamp((f.z*.4-f.t[0].x*.25-f.t[0].y*.25+.35)*.88+rand(f.i*47+f.j)*.25,0,1), hue=f.j%7===0?43:38+rand(f.j+f.i)*15;c.fillStyle='hsl('+hue+' 66% '+(29+light*65)+'%)';c.strokeStyle='#f8e2a751';c.lineWidth=.38;c.beginPath();f.t.forEach((v,i)=>i?c.lineTo(cx+v.x*rad,cy+v.y*rad):c.moveTo(cx+v.x*rad,cy+v.y*rad));c.closePath();c.fill();c.stroke()}
    const sheen=c.createRadialGradient(cx-rad*.38,cy-rad*.45,0,cx,cy,rad);sheen.addColorStop(0,'#ffffe9a0');sheen.addColorStop(.5,'#ffffff05');sheen.addColorStop(1,'#10182a66');c.fillStyle=sheen;c.fillRect(cx-rad,cy-rad,rad*2,rad*2);c.restore();
    c.strokeStyle='#f6d996';c.lineWidth=1;c.beginPath();c.arc(cx,cy,rad,0,Math.PI*2);c.stroke();
    // Firework blooms and restrained confetti. No flashing or strobe.
    if(celebrate){
      const secs=staticMode?1.1:fire/1000;
      const bursts=[[.18,.27,0,0],[.82,.22,.25,2],[.32,.13,.75,3],[.69,.35,1.1,4],[.12,.48,1.65,5],[.87,.42,2.0,0],[.47,.16,2.55,2],[.22,.17,3.25,0],[.78,.16,3.6,3],[.10,.34,4.3,4],[.90,.35,4.55,0]];
      bursts.forEach((b,k)=>{if(staticMode&&k>3)return;const t=staticMode?1.0:secs-b[2];if(t<0||t>2.25)return;const fade=clamp(1-(t-.35)/1.9,0,1);for(let i=0;i<48;i++){const a=i/48*Math.PI*2+rand(k*93+i)*.1,speed=(34+rand(i+k*49)*52)*scale;const x=b[0]*w+Math.cos(a)*speed*t,y=b[1]*h+Math.sin(a)*speed*t+10*t*t;const len=staticMode?.28:Math.min(t,.24);c.strokeStyle=colors[b[3]];c.globalAlpha=fade*.8;c.lineWidth=.85;c.beginPath();c.moveTo(x-Math.cos(a)*speed*len,y-Math.sin(a)*speed*len-14*t*len);c.lineTo(x,y);c.stroke();c.globalAlpha=fade;c.fillStyle=i%4===0?'#fff5dd':colors[b[3]];c.beginPath();c.arc(x,y,1.1,0,Math.PI*2);c.fill()}});
      for(let i=0;i<65;i++){const t=staticMode?2:secs-rand(i+5)*2.6;if(t<0||t>4.7)continue;let x=rand(i+241)*w+Math.sin(t*2+i)*11,y=rand(i+390)*h*.42+t*(24+rand(i+40)*32);c.save();c.globalAlpha=clamp((4.7-t)/1.2,0,.8);c.translate(x,y);c.rotate(i+t*1.5);c.fillStyle=colors[i%colors.length];c.fillRect(-1.1,-3,2.2,6);c.restore()}
      c.globalAlpha=1;
    }
  }
  function finish(){if(!active)return;const a=active;active=null;cancelAnimationFrame(a.raf);a.el.remove();a.hero.classList.remove('mb-ny-active','mb-ny-returning');if(a.returning)a.hero.style.height=a.oldHeroHeight}
  function startReturn(a,now){
    if(a.static||reduced()){finish();return}
    const hero=a.hero,el=a.el,hr=hero.getBoundingClientRect(),er=el.getBoundingClientRect();
    if(!hr.height||!er.height){finish();return}
    a.returning=true;a.returnStart=now;a.oldHeroHeight=hero.style.height;
    // Keep the celebration's exact screen position while restoring the normal content.
    hero.classList.add('mb-ny-returning');
    Object.assign(el.style,{position:'absolute',top:(er.top-hr.top)+'px',left:(er.left-hr.left)+'px',width:er.width+'px',margin:'0',opacity:'1'});
    el.inert=true;el.setAttribute('aria-hidden','true');
    hero.classList.remove('mb-ny-active');
    // Measure the homepage at its natural size, then ease from old size to new.
    const target=hero.getBoundingClientRect().height;
    hero.style.height=hr.height+'px';void hero.offsetHeight;
    hero.style.height=target+'px';el.style.opacity='0';
  }
  function begin(kind,p){
    const hero=doc.querySelector('.hero');if(!hero)return;
    finish();const el=mount(hero);
    const a={kind,year:p.year,el,hero,start:clock(),midnight:clock()+p.remaining,static:reduced(),raf:0,last:'',marked:key(p)};
    active=a;mark(a.marked);el.querySelector('button').addEventListener('click',finish);
    function tick(){
      if(active!==a)return;
      const now=clock(), elapsed=Math.max(0,now-a.start), cur=phase(now);
      if(doc.visibilityState!=='visible'||cur.kind==='off'){finish();return}
      if(a.kind==='evening'&&cur.kind!=='evening'){finish();check();return}
      if(a.returning){
        if(reduced()||now-a.returnStart>=900){finish();return}
        a.raf=requestAnimationFrame(tick);return;
      }
      if(reduced()&&!a.static){a.static=true;a.drawn=false;}
      let f=frame(a.kind,elapsed,now,a.midnight);
      if(a.static){f.progress=1;f.celebrate=a.kind==='replay'||a.kind==='live'&&now>=a.midnight;f.end=a.kind==='live'?now>=a.midnight+FINALE:elapsed>=8000}
      if(f.end){startReturn(a,now);if(active===a)a.raf=requestAnimationFrame(tick);return}
      const title=el.querySelector('.mb-ny-title'), kicker=el.querySelector('.mb-ny-kicker'), caption=el.querySelector('.mb-ny-caption'), year=el.querySelector('.mb-ny-year');
      let msg,sub,tag,showYear=false,num=false;
      if(f.celebrate){msg='Happy New Year!';tag='Merry & Bright';sub='Here’s to a brighter year ahead.';showYear=true}
      else if(a.static||a.kind==='evening'&&f.progress>=1){msg=remainingText(cur.remaining);tag='Time until midnight · Eastern';sub='The countdown to '+a.year+' is on.';num=false}
      else{msg=String(Math.max(1,f.number));num=true;tag=a.kind==='live'?'Live countdown · Eastern':a.kind==='evening'?'New Year’s Eve preview':'New Year celebration replay';sub=a.kind==='evening'?'Midnight in '+remainingText(cur.remaining)+' Eastern':a.kind==='live'?'Happy New Year is almost here.':'Celebrating the arrival of '+a.year}
      const state=JSON.stringify([msg,sub,tag,showYear,num]);if(state!==a.last){a.last=state;title.textContent=msg;title.classList.toggle('mb-ny-number',num);kicker.textContent=tag;caption.textContent=sub;year.textContent=String(a.year);year.hidden=!showYear}
      if((!a.static&&(!a.drawn||elapsed-(a.lastDrawTime||0)>=32))||!a.drawn||a.lastDrawCelebrate!==f.celebrate){a.lastDrawTime=elapsed;draw(el.querySelector('canvas'),f.progress,elapsed,f.fire,a.static,f.celebrate);a.drawn=true;a.lastDrawCelebrate=f.celebrate}
      a.raf=requestAnimationFrame(()=>{try{tick()}catch(_){finish()}});
    }
    tick();
  }
  function check(){
    if(doc.visibilityState!=='visible')return;
    const p=phase(clock());
    if(active){
      if(active.kind==='evening'&&p.kind!=='evening'){finish()}else return;
    }
    const k=decide(p,has);if(k)try{begin(k,p)}catch(_){finish()}
  }
  function onVisibility(){if(doc.visibilityState!=='visible')finish();else check()}
  if(stage){
    root.MerryBrightNewYearPreview={run(date,reduce=false){finish();seen.clear();for(const k of ['preview','celebration'])try{sessionStorage.removeItem(storageKey('merryBrightNewYear_'+phase(date).year+'_'+k))}catch(_){};const wall=Date.now();clock=()=>date+Date.now()-wall;overrideMotion=!!reduce||motion.matches;check()},stop:finish,phase};
  }else{
    timer=setInterval(check,500);doc.addEventListener('visibilitychange',onVisibility);root.addEventListener('pageshow',check);root.addEventListener('focus',check);check();
  }
})(typeof window!=='undefined'?window:globalThis);
