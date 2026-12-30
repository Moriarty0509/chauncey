// One visible-time clock. Pausing the page never queues a barrage on return.
(()=>{
  const canvas=document.getElementById('fire'),ctx=canvas.getContext('2d');
  const gold='#ffc263',pearl='#fff1c6',rose='#ff719d',blue='#70caff',lilac='#c99aff';
  const jade='#41ffad',aqua='#31eaff',scarlet='#ff3248',orchid='#eb51ff',tangerine='#ff782e',indigo='#696aff';
  const palette=[scarlet,tangerine,gold,jade,aqua,indigo,orchid,rose,blue,lilac,pearl],tau=2*Math.PI,rand=Math.random;
  let w,h,span,mobile,clock=0,last=0,events=[],sparks=[],rockets=[],end,frame,paused=false,on=false;
  const reflection=document.createElement('canvas'),water=reflection.getContext('2d');
  let shore,light=false,slow=0;
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;span=Math.min(w,h);mobile=span<660||matchMedia('(pointer: coarse)').matches;
    shore=null;light=false;slow=0;
    reflection.width=Math.ceil(w*.5);reflection.height=Math.ceil(h*.22);
    // Preserve fine streaks on high-density phones. Limit large tablet buffers.
    const d=Math.min(devicePixelRatio,mobile?Math.min(2,Math.max(1,Math.sqrt(1450000/(w*h)))):1.25);
    canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);
  }
  window.addEventListener('resize',resize);resize();
  const sprites={};
  function glow(x,y,size,color,alpha){
    const key=mobile?'fine'+color:color;
    if(!sprites[key]){
      const img=document.createElement('canvas');img.width=img.height=64;
      const c=img.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
      g.addColorStop(0,'#fffce8');
      if(mobile){
        g.addColorStop(.10,'#fff8de');g.addColorStop(.18,color);
        g.addColorStop(.32,color+'42');g.addColorStop(.58,color+'16');
      }else{
        g.addColorStop(.14,color);g.addColorStop(.39,color+'55');
      }
      g.addColorStop(1,color+'00');
      c.fillStyle=g;c.fillRect(0,0,64,64);sprites[key]=img;
    }
    ctx.globalAlpha=alpha;ctx.drawImage(sprites[key],x-size,y-size,size*2,size*2);
  }
  function line(x,y,x1,y1,color,a,size){
    ctx.globalAlpha=a;ctx.strokeStyle=color;ctx.lineWidth=size;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.stroke();
  }
  function burst(x,y,r,color,type){
    const monogram=type==='C'||type==='Y',willow=type==='willow',mini=type==='mini';
    const palm=type==='palm',fan=type==='fan',peony=type==='peony',spin=type==='spiral';
    const count=mobile
      ? (monogram?128:mini?10:palm?44:fan?36:type==='heart'?96:(light?54:86))
      : (monogram?240:mini?24:palm?92:fan?73:type==='heart'?144:310);
    const rotation=rand()*tau,wind=r*(rand()-.45)*.14;
    const tip={bloom:rose,willow:pearl,peony:aqua,palm:gold,spiral:orchid,double:pearl,fan:pearl}[type]||color;
    glow(x,y,r*.9,color,.33);
    for(let i=0;i<count;i++){
      // Project a shell with depth and varying charge, without a rigid inner ring.
      const z=2*rand()-1, seed=rand();
      let angle=rotation+tau*i/count+rand()*.028;
      let speed=Math.sqrt(1-z*z)*(.74+.32*rand());
      if(peony||monogram||mini)speed=Math.sqrt(rand())*(.81+rand()*.27);
      if(palm){angle=rotation+tau*(i%11)/11+(rand()-.5)*.083;speed=.62+.52*rand()}
      if(fan){angle=-Math.PI/2+(i%9-4)*.29+(rand()-.5)*.05;speed=.65+.56*rand()}
      if(spin){speed=.08+.98*i/count;angle=rotation+(i%5)*tau/5+speed*2.9+rand()*.08}
      let dx=Math.cos(angle)*r*speed,dy=Math.sin(angle)*r*speed;
      if(type==='heart'){
        dx=r*Math.sin(angle)**3;dy=-r*(13*Math.cos(angle)-5*Math.cos(2*angle)-2*Math.cos(3*angle)-Math.cos(4*angle))/16;
      }
      const tint=spin?[aqua,orchid,blue,rose,lilac][i%5]:fan?palette[(i%9+2)%palette.length]:
        type==='heart'?(seed>.8?pearl:rose):seed>.91?pearl:color;
      const p={x,y,dx,dy,t:0,life:(willow?4.7:mini?1:fan?1.9:palm?3.4:2.74)*(.8+.34*rand()),
        color:tint,tip:spin||monogram?tint:tip,fall:span*(willow?.49:type==='heart'?.038:mini?.048:palm?.27:.125)*(.75+.46*rand()),
        split:type==='double'&&i%23===0,seed,long:willow||palm,outer:seed>.82,
        wind:wind+(.5-rand())*.032*r,drag:2.2+rand()*1.5,trail:peony?.034:spin?.077:fan?.185:mini?.08:willow?.29:palm?.22:.133,
        turn:spin?.72:0,depth:.76+.22*z,delay:.31+rand()*.29};
      if(monogram){
        // The same embers fly out, slow, curl in and settle on each stroke.
        const u=(i*89%count)/count,a=.72+u*(tau-1.44);
        const cx=type==='C'?-.4+.32*Math.cos(a):.4+(u<.33?u-.33:u<.66?.66-u:0);
        const cy=type==='C'?.4*Math.sin(a):u<.66?-.4+u%.33*1.3:.03+(u-.66)*1.1;
        p.target=[cx,cy];p.born=clock;p.life=3.4;p.fall=span*.09;
      }
      sparks.push(p);
    }
  }
  function ink(p){
    const age=clock-p.born, f=Math.min(1,age/3.4),out=1-(1-f)**3;
    const t=Math.max(0,Math.min(1,(age-1.38-p.seed*.9)/3.95)),mix=t*t*(3-2*t);
    const curl=Math.sin(Math.PI*mix)*.115, fade=Math.max(0,Math.min(1,(clock-43)/1.65));
    const [a,b]=p.target;
    const x=(p.x+p.dx*out)*(1-mix)+(w*.5+span*.42*a)*mix
      +p.dy*curl+Math.sin(p.seed*61)*(1.35+fade*span*.12);
    const y=(p.y+p.dy*out+p.fall*f*f)*(1-mix)+(h*.418+span*.42*b)*mix
      -p.dx*curl+Math.cos(p.seed*37)*1.5+fade*fade*span*p.seed*.24;
    const c=mix>.35?gold:p.color,alpha=(1-fade)*(.72+.25*Math.sin(7*clock+47*p.seed));
    if(p.px!==undefined&&mix<1)line(x,y,p.px,p.py,c,alpha*.64,1);
    p.px=x;p.py=y;glow(x,y,mobile?2.5+p.seed*3:3+p.seed*4,c,alpha);
    return fade<1
  }
  function lake(cacheOnly=false){
    const horizon=h*.78;
    if(!shore){
      // Cache the hills, city lights and lake once per viewport.
      ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
      ctx.fillStyle='#04091c';ctx.fillRect(0,horizon,w,h-horizon);
      ctx.fillStyle='#05071a';ctx.beginPath();ctx.moveTo(0,horizon);
      for(let x=0;x<=w+6;x+=5)ctx.lineTo(x,horizon-h*(.021+.011*Math.cos(x*.027)+.008*Math.sin(x*.073)+.004*Math.sin(x*42)));
      ctx.lineTo(w,horizon);ctx.fill();
      ctx.globalCompositeOperation='lighter';
      for(let i=0;i<88;i++){
        const x=w*((i*.618)%1);glow(x,horizon-2,1.8+i%4,i%3?gold:blue,.52);
      }
      shore=document.createElement('canvas');
      shore.width=canvas.width;shore.height=Math.ceil(canvas.height*.27);
      shore.getContext('2d').drawImage(canvas,0,shore.height-canvas.height);
    }else{
      ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
      ctx.drawImage(shore,0,h-h*shore.height/canvas.height,w,h*shore.height/canvas.height);
      ctx.globalCompositeOperation='lighter';
    }
    if(cacheOnly)return;
    for(let i=0;i<140;i+=mobile?3:1){
      const x=w*((i*.618)%1),y=horizon+h*.22*(i/140)**2;
      line(x,y,x+3+i%17,y,'#8598d6',.11+.08*Math.sin(i+clock*2),1);
    }
    // Take one small snapshot instead of repeatedly copying the active canvas.
    const step=mobile?(light?8:5):2;
    water.globalCompositeOperation='copy';
    water.drawImage(canvas,0,0,canvas.width,canvas.height*.78,0,0,reflection.width,reflection.height);
    for(let y=0;y<h*.22;y+=step){
      ctx.globalAlpha=.34*(1-y/(h*.22));
      ctx.drawImage(reflection,0,(horizon-4-y*3.25)*reflection.height/horizon,reflection.width,1,
        Math.sin(1.7*y+clock*3)*(3+y*.08),horizon+y,w,step*.8);
    }
  }
  function schedule(){
    events=[];
    function shot(t,x,y,r,c,type='bloom'){events.push({t,x,y,r,c,type})}
    shot(.24,.5,.35,.33,gold);
    shot(3.4,.24,.395,.22,scarlet,'peony');
    shot(3.72,.76,.395,.22,jade,'palm');
    shot(5.25,.5,.287,.26,indigo,'double');
    for(let i=0;i<7;i++)shot(8+i*.24,.11+i*.13,.59-.105*Math.sin(i*Math.PI/6),.197,palette[i],'fan');
    shot(11.6,.5,.28,.29,gold,'willow');
    for(let j=0;j<3;j++){
      shot(15+j*2,.23,.39-j*.04,.211,[aqua,orchid,tangerine][j],['spiral','peony','double'][j]);
      shot(15.35+j*2,.77,.39-j*.04,.211,[rose,jade,indigo][j],['palm','double','peony'][j]);
    }
    shot(21,.5,.35,.345,lilac,'spiral');
    for(const x of [.27,.73])shot(24.2,x,.37,.195,rose,'heart');
    shot(27.55,.5,.36,.294,rose,'heart');
    shot(31.5,.31,.365,.267,gold,'C');
    shot(31.85,.69,.365,.267,gold,'Y');
    for(const x of [.12,.88])shot(40.55,x,.2,.103,blue);
    for(let j=0;j<4;j++){
      for(let i=0;i<5;i++)shot(44+j*2.08+Math.abs(2-i)*.22,.1+i*.2,.258+.095*Math.abs(2-i),.176,palette[(i*2+j*3)%palette.length],['fan','double','peony','palm','bloom'][(j+i)%5]);
    }
    for(let i=0;i<7;i++)shot(53+Math.abs(i-3)*.18,.08+i*.14,.19+.071*Math.abs(i-3),.205,gold,'willow');
    events.sort((a,b)=>a.t-b.t);
  }
  function launch(e){
    rockets.push({x:w*e.x,y:h*e.y,start:w*(.5+(e.x-.5)*.65),color:e.c,r:span*e.r,type:e.type,t:0});
  }
  function draw(now){
    if(paused||!on)return;
    frame=requestAnimationFrame(draw);
    now=performance.now();if(last&&now-last<24)return;
    const elapsed=last?(now-last)/1000:0,dt=Math.min(.09,elapsed);last=now;
    clock+=elapsed;
    // A sustained slowdown reduces new bursts only, leaving existing trails intact.
    if(mobile&&elapsed>0&&elapsed<.5){
      slow=Math.max(0,Math.min(24,slow+(elapsed>.047?3:-1)));
      if(slow>=12)light=true;
      else if(!slow)light=false;
    }
    if(!shore)lake(true);
    ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
    if(clock<.75)for(let i=0;i<130;i++){
      let d=span*clock*(.25+i%11*.066);
      glow(w/2+d*Math.cos(i*2.4),h*.47+d*Math.sin(i*2.4),4,gold,1-clock/.75)
    }
    while(events.length&&clock>=events[0].t)launch(events.shift());
    if(clock>=57.5&&end){end();end=null}
    if(clock>=60&&!events.length)events.push({t:clock+4+rand()*3,x:rand()<.5?.18:.82,y:.19+rand()*.11,r:.14,c:palette[Math.floor(rand()*palette.length)]});
    rockets=rockets.filter(p=>{
      p.t+=dt;
      const f=Math.min(1,p.t/.93),x=p.start+(p.x-p.start)*f,y=h*.78+(p.y-h*.78)*(1-(1-f)**1.65);
      for(let i=1;i<19;i++){
        const v=Math.max(0,f-i*.007);
        glow(p.start+(p.x-p.start)*v,h*.78+(p.y-h*.78)*(1-(1-v)**1.65),3.5,gold,(1-i/19)*.68);
      }
      glow(x,y,10,pearl,1);
      if(f>=1)burst(p.x,p.y,p.r,p.color,p.type);
      return f<1;
    });
    const cap=mobile?700:3400;
    if(sparks.length>cap){let extra=sparks.length-cap;sparks=sparks.filter(p=>p.target||extra--<=0)}
    const children=[];
    sparks=sparks.filter(p=>{
      if(p.target)return ink(p);
      p.t+=dt;const f=p.t/p.life;if(f>=1)return false;
      const u=1-(1-f)**p.drag,theta=p.turn*f;
      const x=p.x+(p.dx*Math.cos(theta)-p.dy*Math.sin(theta))*u+p.wind*f*f;
      const y=p.y+(p.dy*Math.cos(theta)+p.dx*Math.sin(theta))*u+p.fall*f*f;
      const alpha=(1-f*f)*(.79+.21*Math.cos(31*p.t+54*p.seed))*p.depth;
      const c=f>p.delay?p.tip:p.color;
      const steps=mobile?(p.long?(light?2:4):light?1:2):p.long?10:5;
      let px=x,py=y;
      for(let k=1;k<=steps;k++){
        const tail=Math.max(0,f-k*p.trail/steps),q=1-(1-tail)**p.drag,angle=p.turn*tail;
        const xx=p.x+(p.dx*Math.cos(angle)-p.dy*Math.sin(angle))*q+p.wind*tail*tail;
        const yy=p.y+(p.dy*Math.cos(angle)+p.dx*Math.sin(angle))*q+p.fall*tail*tail;
        line(px,py,xx,yy,tail>p.delay?p.tip:p.color,alpha*(1-k/(steps+1))*.83,p.long?1.16:.91);
        if((!mobile||(!light&&k===1))&&(p.long||p.outer)&&k%2)glow(xx,yy,2,gold,alpha*.42);
        px=xx;py=yy
      }
      glow(x,y,3.2+3*p.seed,c,alpha);
      if(p.outer&&(!mobile||!light))glow(x,y,9,c,.22*alpha);
      if(p.split&&f>p.delay){children.push([x,y,span*(.044+.044*p.seed),p.seed>.5?gold:p.color,'mini']);p.split=false}
      return true;
    });
    children.forEach(args=>burst(...args));
    lake();
    ctx.globalAlpha=1;
  }
  function stop(){cancelAnimationFrame(frame);on=false;ctx.clearRect(0,0,w,h)}
  window.festival={
    start(done){stop();resize();on=true;clock=last=0;sparks=[];rockets=[];end=done;schedule();draw(performance.now())},
    pause(value){paused=value;cancelAnimationFrame(frame);last=0;if(!value&&on)draw(performance.now())},
    stop,
    tap(x,y){const b=canvas.getBoundingClientRect();burst(x-b.left,y-b.top,.19*span,palette[Math.floor(rand()*palette.length)],['bloom','palm','spiral','peony','double'][Math.floor(rand()*5)])}
  };
})();

