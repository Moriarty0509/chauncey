// Local midnight, independent of the frame rate or a suspended browser tab.
(() => {
  const get=id=>document.getElementById(id);
  const sky=get('cosmos'), light=get('flicker'), dial=get('digits');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const tau=Math.PI*2;
  let seed=42,w,h,stars=[],lastKey='',frame,timer,previous=0,lastTick=0;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const normal=()=>random()+random()+random()-1.5;
  function fit(canvas,ratio){
    canvas.width=Math.round(canvas.clientWidth*ratio);
    canvas.height=Math.round(canvas.clientHeight*ratio);
    const ctx=canvas.getContext('2d');
    ctx.setTransform(canvas.width/canvas.clientWidth,0,0,canvas.height/canvas.clientHeight,0,0);
    return ctx;
  }
  function cloud(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function galaxy(){
    seed=318;stars=[];
    w=sky.clientWidth;h=sky.clientHeight;
    const c=fit(sky,Math.min(devicePixelRatio,1.6));
    fit(light,1);
    fit(dial,Math.min(devicePixelRatio,2));
    c.fillStyle='#030514';c.fillRect(0,0,w,h);
    const span=Math.min(w*.79,h*.88);
    cloud(c,w*.22,h*.26,span,'#24357690');
    cloud(c,w*.84,h*.27,span*.78,'#651b6680');
    cloud(c,w*.58,h,span*.68,'#23388266');
    for(let i=0;i<Math.min(3900,w*h/285);i++){
      const x=random()*w,y=random()*h,r=.35+random()**5*1.48;
      c.fillStyle=i%4?'#dceaff':'#ffdda9';c.globalAlpha=.18+random()*.67;
      c.fillRect(x,y,r,r);
      if(i%27===0)stars.push({x,y,r:r+1,phase:random()*tau});
    }
    c.globalAlpha=1;
    c.save();c.translate(w*.5,h*.235);c.rotate(w<h?-.36:-.22);
    c.globalCompositeOperation='lighter';
    c.save();c.scale(1,.32);
    cloud(c,0,0,span,'#44318e70');
    cloud(c,0,0,span*.5,'#ff874969');
    c.restore();
    // Spiral dust lanes seen through an inclined disc.
    const tones=['#719dff','#c5aeff','#ffd1bb','#ffcbe4'];
    const mist=tones.map(color=>{
      const img=document.createElement('canvas');
      img.width=img.height=64;
      cloud(img.getContext('2d'),32,32,32,color+'99');
      return img;
    });
    for(let i=0;i<(w<700?17000:30000);i++){
      const t=random()**1.18, a=(i%3)*tau/3+5.6*t+normal()*.46;
      const u=t+normal()*.068;
      const x=span*u*Math.cos(a), y=span*(.32*u*Math.sin(a)+normal()*.042);
      const color=t<.21?'#ffdfac':tones[i%4];
      c.globalAlpha=(1-t)*(.32+random()*.68);
      if(i%18===0){
        const radius=span*(.02+random()*.074);
        c.globalAlpha*=.09*Math.min(1,t*5);
        c.drawImage(mist[(i/18)%4],x-radius,y-radius,2*radius,2*radius);
      }
      else{
        c.globalAlpha*=Math.min(.87,.13+t*3);
        const r=.32+random()**5*1.55;
        c.fillStyle=color;c.fillRect(x,y,r,r);
      }
    }
    c.globalAlpha=1;
    c.scale(1,.41);
    cloud(c,0,0,span*.28,'#ff994e99');
    cloud(c,0,0,span*.105,'#fff0bacd');
    cloud(c,0,0,span*.05,'#fffef1');
    c.restore();
    const shade=c.createLinearGradient(0,h*.31,0,h*.78);
    shade.addColorStop(0,'#04061900');shade.addColorStop(.5,'#04061996');shade.addColorStop(1,'#04061900');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    lastKey='';
  }

  // Sample each numeral once. Keep stable digits still while new dots settle.
  const mask=document.createElement('canvas');
  mask.width=80;mask.height=120;
  const m=mask.getContext('2d',{willReadFrequently:true});
  m.font='bold 120px Arial,sans-serif';m.textAlign='center';
  const glyphs=Array.from({length:10},(_,i)=>{
    m.clearRect(0,0,80,120);m.fillText(String(i),40,103);
    const pixels=m.getImageData(0,0,80,120).data,points=[];
    for(let y=0;y<120;y+=4)for(let x=0;x<80;x+=4){
      if(pixels[(y*80+x)*4+3]>100)points.push([x-40,y-60,random(),random()]);
    }
    return points;
  });
  let cells=[],celebrate=false,settled=false;
  function update(now){
    const year=now.getFullYear();
    const midnight=new Date(year,0,1);
    celebrate=now-midnight<60000;
    const seconds=celebrate?0:Math.ceil((new Date(year+1,0,1)-now)/1000);
    const parts=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
    const key=year+'-'+seconds;
    if(key===lastKey)return;
    get('year').textContent=celebrate?year:year+1;
    get('message').hidden=!celebrate;
    get('units').style.display=celebrate?'none':'grid';
    dial.setAttribute('aria-label',celebrate?'新年快乐':parts.map((n,i)=>n+'天时分秒'[i]).join(''));
    const prev=cells;
    cells=parts.map((n,i)=>{
      const value=String(n).padStart(2,'0');
      return Array.from(value,(ch,j)=>({
        ch,x:120+i*240+(j-(value.length-1)/2)*(value.length===3?67:80),
        scale:value.length===3?.85:1,
        moved:!!lastKey&&prev[i]?.[j]?.ch!==ch
      }));
    });
    lastKey=key;lastTick=performance.now();settled=false;
  }
  function digits(t){
    const c=dial.getContext('2d');
    c.setTransform(dial.width/960,0,0,dial.height/160,0,0);
    c.clearRect(0,0,960,160);
    const scatter=reduce.matches?0:Math.max(0,1-(t-lastTick)/430)**3;
    for(let i=0;i<4;i++){
      if(i){
        for(const y of [65,95]){
          cloud(c,i*240,y,13,'#ffb23b88');
          c.fillStyle='#ffe0a5';c.fillRect(i*240-3,y-3,6,6);
        }
      }
      for(const cell of cells[i]){
        const drift=cell.moved?scatter:0;
        for(const [x,y,a,b] of glyphs[cell.ch]){
          const px=cell.x+x*cell.scale+(a-.5)*drift*90,py=80+y+(b-.5)*drift*110;
          c.fillStyle=a<.12?'#ffca81':a<.32?'#bcd9ff':'#fff9ea';
          const r=1.45+.54*b;
          c.beginPath();c.arc(px,py,r,0,tau);c.fill();
        }
      }
    }
  }
  function sparkle(t){
    const c=light.getContext('2d');
    c.clearRect(0,0,w,h);
    for(const {x,y,r,phase} of stars){
      if(y>h*.38 && y<h*.7 && Math.abs(x-w/2)<Math.min(.48*w,400))continue;
      const size=r*(1+.52*Math.sin(phase+t*.0018));
      c.fillStyle='#fff6dc';c.globalAlpha=.72;
      c.fillRect(x-size*1.6,y,size*3.2,1);c.fillRect(x,y-size*1.6,1,size*3.2);
    }
    c.globalAlpha=1;
    if(celebrate&&!reduce.matches){
      for(let i=0;i<150;i++){
        const f=(t/2400+i*.013)%1,a=i*2.4;
        c.fillStyle=i%2?'#ffdb87':'#ffc3ea';c.globalAlpha=1-f;
        c.fillRect(w*(.5+.65*f*Math.cos(a)),h*(.5+.6*f*Math.sin(a)),3,3);
      }
      c.globalAlpha=1;
    }
  }
  function run(){
    cancelAnimationFrame(frame);clearTimeout(timer);
    if(document.hidden||get('vault').open)return;
    const t=performance.now(), now=new Date();
    update(now);
    if(!settled||!previous){digits(t);settled=reduce.matches||t-lastTick>=430;}
    if(!previous||t-previous>65){sparkle(reduce.matches?0:t);previous=t}
    if(reduce.matches)timer=setTimeout(run,1010-now.getMilliseconds());
    else frame=requestAnimationFrame(run);
  }
  function sync(){previous=0;run()}
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(get('vault'),{attributes:true,attributeFilter:['open']});
  if(reduce.addEventListener)reduce.addEventListener('change',sync);
  else reduce.addListener(sync);
  let resize;
  window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>{galaxy();sync()},140)});
  galaxy();run();
})();
