/* Home only. Independent of the WebGL tree and its random seed. */
(() => {
  const $ = id => document.getElementById(id);
  const canvas = $('snow'), ctx = canvas.getContext('2d'), vault = $('vault');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const random = Math.random, tau = Math.PI * 2;
  const key = 'winter.home.v1';
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
  let state = reduced.matches ? 'paused' : 'on';
  const toggle = $('toggle'), menu = $('modes'), pause = $('pauseSnow');
  const drifts = $('drifts'), breeze = $('breeze');
  drifts.checked = saved?.drifts !== false;
  breeze.checked = saved?.breeze !== false;
  const amount=$('amount'), rate=$('rate');
  function updateSlider(input) {
    const label=input===amount ? input.value+'%' : input.valueAsNumber.toFixed(1)+'×';
    $(input.id+'Value').value=label;
    input.setAttribute('aria-valuetext',label);
  }
  for (const input of [amount,rate]) {
    const value=saved?.[input.id];
    if(Number.isFinite(value)) input.value=value;
    updateSlider(input);
    input.oninput=()=>{
      updateSlider(input);
      if(state==='paused') draw(0);
    };
    input.onchange=save;
  }
  function close() {
    menu.hidden = true;
    toggle.setAttribute('aria-expanded','false');
  }
  toggle.onclick = () => {
    menu.hidden = !menu.hidden;
    toggle.setAttribute('aria-expanded', String(!menu.hidden));
  };
  for (const event of ['pointerdown','focusin']) {
    document.addEventListener(event, e => { if (!$('weather').contains(e.target)) close(); });
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { close(); toggle.focus(); }
  });
  function select(next) {
    state = next;
    close();
    toggle.focus({preventScroll:true});
    save();
    sync();
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({amount:amount.valueAsNumber, rate:rate.valueAsNumber, drifts:drifts.checked, breeze:breeze.checked}));
    } catch {}
  }
  pause.onclick = () => select(state === 'on' ? 'paused' : 'on');

  drifts.onchange = breeze.onchange = () => { save(); sync(); };

  // Cache solid snow grains and branched crystals without a blur halo.
  function sprite(color, branches=0) {
    const img = document.createElement('canvas');
    img.width = img.height = 64;
    const c = img.getContext('2d');
    c.translate(32,32);
    c.fillStyle = c.strokeStyle = color;
    if (branches==='heart') {
      c.moveTo(0,26);
      c.bezierCurveTo(-48,-6,-22,-37,0,-15);
      c.bezierCurveTo(22,-37,48,-6,0,26);
      c.closePath();
      if(color==='#ffd5bc') { c.lineWidth=5; c.stroke(); }
      else c.fill();
    } else if (branches==='spark') {
      for(let i=0;i<4;i++){
        c.rotate(Math.PI/2);
        c.moveTo(0,-31); c.quadraticCurveTo(2,-2,23,0);
        c.quadraticCurveTo(2,2,0,31);
      }
      c.fill();
    } else if (!branches) {
      c.arc(0,0,29,0,Math.PI*2);
      c.fill();
    } else {
      c.lineWidth = branches===1 ? 5 : 3.8;
      c.lineCap = c.lineJoin = 'round';
      for (let i=0; i<6; i++) {
        c.rotate(Math.PI/3);
        c.moveTo(0,0); c.lineTo(0,28);
        if(branches===3){
          c.moveTo(0,6); c.lineTo(-6,17); c.lineTo(0,28); c.lineTo(6,17); c.closePath();
        } else if(branches===4){
          c.moveTo(-8,14); c.lineTo(0,9); c.lineTo(8,14);
          c.moveTo(3,25); c.arc(0,25,3,0,tau);
        } else {
          c.moveTo(-7,22); c.lineTo(0,15); c.lineTo(7,22);
        }
        if (branches===2) {
          c.moveTo(-5,12); c.lineTo(0,7); c.lineTo(5,12);
        }
      }
      c.stroke();
    }
    return img;
  }
  const grains=[sprite('#d5eaff'),sprite('#f5faff')];
  const crystals=[sprite('#f7fcff',1),sprite('#fffaf0',2),sprite('#dbefff',3),sprite('#f1fbff',4)];
  const hearts=[sprite('#ffa0af','heart'),sprite('#ffd5bc','heart')];
  const sparkle=sprite('#ffe6a5','spark');
  const warm=sprite('#ffda93');
  const flakes = [];
  // Empty by default. Only supply messages intended for a public site.
  const memories = [];
  let collected=0, nextGold=22, special=null, reveal=-10;
  const goldIce=sprite('#ffd37d',2);
  const targets=[];
  function collect(e) {
    if (!special || state!=='on' || vault.open || e.target.closest('button,nav')) return;
    if (Math.hypot(e.clientX-special.x,e.clientY-special.y)>23) return;
    const note=document.createElement('output');
    note.className='winter-note';
    note.textContent=memories[collected++ % memories.length];
    document.body.append(note);
    setTimeout(()=>note.remove(),3000);
    special=null;
    nextGold=time+20+random()*25;
    if(collected%3===0) {
      reveal=time+3;
      targets.length=0;
      // Sample a C arc, then the three strokes of Y in local coordinates.
      for(let i=0;i<96;i++) {
        const t=(i%48)/48, a=.72+t*(tau-1.44);
        if(i<48) targets.push([-.52+.43*Math.cos(a),.54*Math.sin(a)]);
        else if(t<.66) targets.push([.52+(i%2?1:-1)*.42*(1-t/.66),-.54*(1-t/.66)]);
        else targets.push([.52,(t-.66)*1.6]);
      }
    }
  }
  if(memories.length) canvas.ownerDocument.addEventListener('click',collect);
  let w=0,h=0,mobile,limit,time=0,depth=0,frame=0,last=0,quality=1,slow=0;
  let gustAt=5, direction=1, aurora;
  const pointer = {x:0,y:0,until:-1};
  function track(e) {
    if (state!=='on' || vault.open || !breeze.checked || !e.isPrimary) return;
    pointer.x=e.clientX; pointer.y=e.clientY; pointer.until=time+.85;
  }
  for (const event of ['pointerdown','pointermove']) window.addEventListener(event,track,{passive:true});
  function resize() {
    const oldW=w,oldH=h;
    w=canvas.clientWidth; h=canvas.clientHeight;
    mobile=w<760 || matchMedia('(pointer:coarse)').matches;
    const d=Math.min(devicePixelRatio || 1,mobile?1.25:1.6,Math.sqrt(3200000/(w*h)));
    canvas.width=Math.round(w*d); canvas.height=Math.round(h*d);
    ctx.setTransform(d,0,0,d,0,0);
    limit=Math.min(mobile?245:480,Math.max(145,Math.sqrt(w*h)*.39));
    for(const f of flakes){ f.x*=w/oldW; f.y*=h/oldH; }
    aurora=ctx.createLinearGradient(0,0,0,h*.52);
    aurora.addColorStop(0,'#6372f200'); aurora.addColorStop(.43,'#818aff44');
    aurora.addColorStop(.61,'#7be8ea38'); aurora.addColorStop(1,'#7be8ea00');
    sync();
  }
  function make(i) {
    // Spread the accents evenly across particle budgets, including low-power devices.
    const heart=i%38===7;
    if(heart || i%29===9) {
      return {i,layer:1,x:random()*w,y:random()*h,phase:random()*tau,
        size:heart?6+random()*4:4+random()*3,speed:heart?29+random()*16:18+random()*15,
        opacity:.94,crystal:true,heart,spark:!heart,
        texture:heart?hearts[Math.floor(i/38)%2]:sparkle,vx:0,vy:0};
    }
    const z=random(),layer=z<.51?0:z<.89?1:2;
    const crystal=layer===2 || (layer===1 && random()<.42);
    return {i,layer,x:random()*w,y:random()*h,phase:random()*tau,
      size:crystal ? (layer===2 ? 8+random()*5 : 4.5+random()*2) : .68+layer*.56+random()*.72,
      speed:[11,27,54][layer]+random()*[14,26,48][layer],
      opacity:[.56,.88,.92][layer]*(.62+random()*.38),
      crystal, texture:crystal ? crystals[Math.floor(random()*(layer===2?4:2))] : grains[layer],vx:0,vy:0};
  }
  // Use a shallow, irregular profile with a clear gap beneath the envelope.
  function bank() {
    const peak=depth*(mobile?22:36);
    const gradient=ctx.createLinearGradient(0,h-peak,0,h);
    gradient.addColorStop(0,'#f0faffda'); gradient.addColorStop(1,'#accdebaa');
    ctx.fillStyle=gradient;
    ctx.beginPath(); ctx.moveTo(0,h);
    for(let x=0;x<w+4;x+=4) {
      const edge=Math.max(0,Math.min(1,(Math.abs(x-w/2)-65)/90));
      const rise=.72+.12*Math.sin(x/45)+.08*Math.sin(x/17)+.03*Math.cos(x/7);
      ctx.lineTo(x,h-peak*rise*edge);
    }
    ctx.lineTo(w,h); ctx.fill();
  }
  function draw(dt) {
    time+=dt;
    if(time>gustAt+4){ gustAt=time+8+random()*18; direction=random()<.5?-1:1; }
    const gust=time<gustAt?0:direction*24*Math.sin((time-gustAt)*Math.PI/4)**2;
    const speed=.83*rate.valueAsNumber, wind=.76, shimmer=.16;
    const flow=(8+11*Math.sin(time*.21)+5*Math.cos(time*.49)+gust)*wind;
    ctx.clearRect(0,0,w,h);
    {
      ctx.save();
      ctx.transform(1,.09*Math.sin(time*.18),0,1,0,0);
      ctx.fillStyle=aurora; ctx.fillRect(0,-h*.3,w,h*1.3); ctx.restore();
    }
    const age=time-reveal;
    const blend=age>0 && age<7 ? Math.min(1,age/2,(7-age)/2) : 0;
    const count=Math.max(limit*quality*amount.valueAsNumber/100,blend?96:0);
    while(flakes.length<Math.ceil(count)) flakes.push(make(flakes.length));
    const radius=mobile?68:108, force=Math.min(1,(pointer.until-time)*2);
    for(const f of flakes){
      if(f.i>=count) continue;
      const {layer,phase}=f;
      if(force>0 && breeze.checked) {
        const dx=f.x-pointer.x,dy=f.y-pointer.y,dist=Math.hypot(dx,dy);
        if(dist<radius) {
          const push=dt*force*1050*(1-dist/radius)**2/Math.max(1,dist);
          f.vx+=dx*push; f.vy+=dy*push;
        }
      }
      const damp=Math.exp(-dt*4);
      f.vx*=damp; f.vy*=damp;
      f.x+=dt*(f.vx+(flow+Math.sin(phase+time*.91)*11+Math.cos(f.y*.016+phase)*6)*(.46+layer*.55));
      f.y+=dt*(f.vy+speed*f.speed*(1+.12*Math.sin(time+phase)));
      if(f.y>h+26){ f.y=-26; f.x=random()*w; }
      if(f.x>w+26) f.x=-26;
      if(f.x< -26) f.x=w+26;
      if(blend && f.i<96) {
        const [x,y]=targets[f.i], scale=Math.min(w*.36,h*.24);
        const k=blend*blend*(3-2*blend);
        ctx.globalAlpha=.9;
        ctx.drawImage(warm,f.x+(w/2+x*scale-f.x)*k-5,f.y+(h*.45+y*scale-f.y)*k-5,10,10);
        continue;
      }
      const r=f.size;
      // Fade behind the title, navigation and envelope without thinning the sides.
      const topFade=Math.min(1,Math.max(.12,(f.y-94)/52));
      const mailFade=Math.min(1,Math.max(.1,(h-f.y-98)/42,(Math.abs(f.x-w/2)-60)/44));
      ctx.globalAlpha=f.opacity*topFade*mailFade*(1-shimmer*(.5+.5*Math.sin(time*2.3+phase)))*Math.min(1,count-f.i);
      if(f.crystal){
        ctx.save(); ctx.translate(f.x,f.y);
        ctx.rotate(f.heart ? .34*Math.sin(phase+time*1.6) : phase+time*.39);
        if(f.spark) ctx.globalAlpha*=.62+.38*Math.sin(phase+time*3);
        ctx.drawImage(f.texture,-r,-r,2*r,2*r); ctx.restore();
      } else ctx.drawImage(f.texture,f.x-r,f.y-r,2*r,2*r);
    }
    ctx.globalAlpha=1;
    if(memories.length && time>=nextGold) {
      if(!special) special={x:w*.14,y:100,side:random()<.5?.14:.86};
      special.x=w*special.side+Math.sin(time)*12;
      special.y+=dt*28;
      ctx.drawImage(warm,special.x-22,special.y-22,44,44);
      ctx.drawImage(goldIce,special.x-13,special.y-13,26,26);
      if(special.y>h-95){ special=null; nextGold=time+20; }
    }
    if(drifts.checked) {
      depth=Math.min(1,depth+dt/165);
      if(depth>0) bank();
    }
  }
  function animate(t) {
    const elapsed=t-last;
    if(elapsed>=32) {
      if(last && elapsed>52) slow++; else slow=Math.max(0,slow-1);
      if(slow>14){ quality=Math.max(.55,quality-.15); slow=0; }
      draw(last?Math.min(.065,elapsed/1000):0); last=t;
    }
    frame=requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame); last=0;
    toggle.textContent='❄ '+(state==='paused'?'已暂停':'极光雪夜')+' ▾';
    pause.textContent=state==='on'?'暂停飘雪':'继续飘雪';
    canvas.style.visibility=vault.open ?'hidden':'visible';
    if(vault.open || document.hidden) return;
    draw(0);
    if(state==='on') frame=requestAnimationFrame(animate);
  }
  new MutationObserver(sync).observe(vault,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',sync);
  const motionChanged=()=>{ state=reduced.matches?'paused':'on'; sync(); };
  if(reduced.addEventListener) reduced.addEventListener('change',motionChanged);
  else reduced.addListener(motionChanged);
  let timer;
  window.addEventListener('resize',()=>{ clearTimeout(timer); timer=setTimeout(resize,120); });
  resize();
})();
