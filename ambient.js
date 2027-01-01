/* Dashboard atmosphere: physical fans and air in tank glass. Purely visual,
   independent of real task and employee statuses. Coordinates match command.webp. */
(()=>{
 const canvas=document.getElementById('dashboardAmbient');
 if(!canvas)return;
 const W=1672,H=941,ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)return;
 canvas.width=W;canvas.height=H;
 ctx.imageSmoothingEnabled=false;
 const art=new Image(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const fans=[{x:352,y:48,r:42,speed:.63},{x:1334,y:48,r:42,speed:-.58}];
 // Clip bubbles inside glass only. The large specimen's side margins give
 // the fine particles a little depth without painting over its silhouette.
 const tanks=[
  {x:52,y:265,w:84,h:209,n:26,speed:[12,23],lanes:[[4,18],[62,80]]},
  {x:1564,y:352,w:32,h:59,n:10,speed:[8,14],lanes:[[3,28]]},
  {x:1606,y:352,w:32,h:59,n:10,speed:[8,14],lanes:[[3,28]]}
 ];
 let seed=59411;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
 for(const tank of tanks){
  tank.bubbles=Array.from({length:tank.n},(_,i)=>{
   const lane=tank.lanes[i%tank.lanes.length];
   return{
    x:tank.x+lane[0]+(lane[1]-lane[0])*rand(),
    offset:tank.h*rand(),
    rate:tank.speed[0]+(tank.speed[1]-tank.speed[0])*rand(),
    radius:rand()<.22?2:rand()<.7?1:1.5,
    drift:rand()*1.7+.3,phase:rand()*Math.PI*2,
   };
  });
 }
 let ready=false,visible=true,frame=0,last=0,painted=0,time=0;
 const enabled=()=>{
  // The existing shared Dashboard motion setting is the source of truth.
  return !reduce.matches;
 };
 function drawFan(f){
  // The cropped actual rotor rotates inside its fixed wall-mounted ring.
  // Source extends to the black circular bezel; outer screws never rotate.
  ctx.save();
  ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.clip();
  ctx.translate(f.x,f.y);ctx.rotate(time*f.speed);
  const d=f.r*2+4;
  ctx.drawImage(art,f.x-d/2,f.y-d/2,d,d,-d/2,-d/2,d,d);
  ctx.restore();
 }
 function drawTank(tank){
  ctx.save();
  ctx.beginPath();ctx.rect(tank.x,tank.y,tank.w,tank.h);ctx.clip();
  for(const b of tank.bubbles){
   const rise=(b.offset+time*b.rate)%tank.h;
   const y=Math.round(tank.y+tank.h-rise);
   const x=Math.round(b.x+Math.sin(time*.9+b.phase)*b.drift);
   // Gentle fade at glass boundaries. Outlines keep bubbles legible against
   // varied green fluid while a single bright pixel looks like a reflection.
   const fade=Math.min(1,rise/9,(tank.h-rise)/9);
   if(fade<=0)continue;
   ctx.globalAlpha=fade*(b.radius===2?.8:.55);
   ctx.fillStyle='#85bd59';
   if(b.radius===2){ctx.fillRect(x-1,y-2,3,1);ctx.fillRect(x-2,y-1,1,3);ctx.fillRect(x+2,y-1,1,3);ctx.fillRect(x-1,y+2,3,1)}
   else {ctx.fillRect(x,y,2,2)}
   ctx.fillStyle='#d5f3a5';ctx.fillRect(x-1,y-1,1,1);
  }
  ctx.restore();
 }
 function draw(){
  ctx.clearRect(0,0,W,H);
  if(!ready)return;
  for(const f of fans)drawFan(f);
  for(const t of tanks)drawTank(t);
 }
 function tick(ts){
  frame=0;
  if(!ready||!enabled()||document.hidden||!visible){last=0;return}
  if(!last)last=ts;
  time+=Math.min(.18,(ts-last)/1000);last=ts;
  if(ts-painted>=62){draw();painted=ts}
  frame=requestAnimationFrame(tick);
 }
 function sync(){
  const active=ready&&enabled()&&!document.hidden&&visible;
  canvas.dataset.motion=active?'active':'paused';
  if(!active){
   if(frame)cancelAnimationFrame(frame);
   frame=0;last=0;
   // If the user expressly disabled animation, return to motionless original art.
   if(!enabled())ctx.clearRect(0,0,W,H);
   return;
  }
  if(!frame){last=0;draw();frame=requestAnimationFrame(tick)}
 }
 art.addEventListener('load',()=>{ready=true;sync()},{once:true});
 art.src='./assets/bunker-command.webp';
 document.addEventListener('visibilitychange',sync);
 document.addEventListener('navmor:motion',sync);
 // Also respond to the existing toggle even if a legacy embedding does not
 // dispatch a custom event, running after its own onclick state update.
 reduce.addEventListener?.('change',sync);
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   visible=entries.some(e=>e.isIntersecting);sync();
  });
  observer.observe(canvas);
 }
 sync();
})();
