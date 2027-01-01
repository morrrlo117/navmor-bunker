/* One decorative lab technician. Animation is local only: no lab status, log
 * event, game data, network mutation, or agent activity is fabricated here. */
(()=>{
'use strict';
const W=1672,H=941, LEFT=420,RIGHT=1269,FLOOR=909, SPEED=93, SIZE=1.5, SAFE_CLEARANCE=115*SIZE, MIN_WALK=2, INCIDENT_MIN=60, INCIDENT_MAX=90;
// An overdue target can wait through the last 1.86s of a walk, at most
// 15s writing, the two-second new-walk guard, and .25s sampling. Reserve
// 20s inside the 90s deadline, so neither the cooldown nor the guard breaks.
const INCIDENT_TARGET_MAX=INCIDENT_MAX-20;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const between=(rng,a,b)=>a+(b-a)*clamp(rng(),0,1);
function createTechnician(rng=Math.random){
 const s={time:0,x:LEFT,target:RIGHT,direction:1,phase:'write',elapsed:0,duration:between(rng,10,15),incidentAt:between(rng,INCIDENT_MIN,INCIDENT_TARGET_MAX),incidents:[]};
 function phase(name,duration){s.phase=name;s.elapsed=0;s.duration=duration}
 function resume(){phase('walk',Math.abs(s.target-s.x)/SPEED)}
 // Update via bounded animation-time steps. The incident timer does not accrue
 // hidden/offscreen time. Random delay plus hard 60s cooldown; a near-wall /
 // arrival step never triggers because it needs clearance to put tablet down.
 // A new walk must last at least two seconds before it can trip.
 function advance(dt){
  dt=clamp(dt,0,.25);
  while(dt>1e-8){
   let step=Math.min(dt,s.duration-s.elapsed);
   if(s.phase==='walk'&&Math.abs(s.target-s.x)>SAFE_CLEARANCE&&s.time<s.incidentAt&&s.time+step>s.incidentAt)step=s.incidentAt-s.time;
   if(s.phase==='walk'&&s.elapsed>=MIN_WALK&&s.time>=s.incidentAt&&Math.abs(s.target-s.x)>SAFE_CLEARANCE){
    // Retain original walk destination and travel direction throughout recovery.
    s.incidents.push({time:s.time,phase:s.phase,x:s.x,walkElapsed:s.elapsed});
    if(s.incidents.length>16)s.incidents.shift();
    s.incidentAt=s.time+between(rng,INCIDENT_MIN,INCIDENT_TARGET_MAX);
    phase('trip',.75);continue;
   }
   if(s.phase==='walk')s.x=clamp(s.x+s.direction*SPEED*step,LEFT,RIGHT);
   s.time+=step;s.elapsed+=step;dt-=step;
   if(s.elapsed+1e-8>=s.duration){
    switch(s.phase){
     case 'write':resume();break;
     case 'walk':s.x=s.target;s.target=s.x===LEFT?RIGHT:LEFT;s.direction=s.target>s.x?1:-1;phase('write',between(rng,10,15));break;
     case 'trip':phase('search',between(rng,2.4,3.8));break;
     case 'search':phase('pickup',.8);break;
     case 'pickup':phase('rise',.75);break;
     case 'rise':resume();break;
    }
   }
  }
  return s;
 }
 return {state:s,advance};
}
// Rail texture from the actual source image. Thin rectangles follow each
// horizontal/vertical metal bar, leaving the see-through openings untouched.
const bars=[
 [0,846,578,7],[578,846,7,5],[584,849,7,7],[587,855,5,10],
 [0,879,590,7],[0,909,593,5],
 [30,846,10,77],[135,846,10,77],[247,846,10,77],[346,846,10,77],[449,846,10,77],[583,854,10,69],
 [1105,846,567,7],[1099,846,7,5],[1094,849,7,7],[1091,855,6,10],
 [1092,879,580,7],[1090,909,582,5],
 [1090,854,10,69],[1188,846,10,77],[1294,846,10,77],[1396,846,10,77],[1505,846,10,77],[1603,846,10,77]
];
// One measured note-taking gesture during a 10–15s stop: read first,
 // briefly lift/touch the stylus, then read the screen again.
function writingFrame(elapsed,duration){
 const noteStart=duration*.54, noteTime=elapsed-noteStart;
 if(noteTime>=0&&noteTime<1.6)return [3,2,3,2][Math.min(3,Math.floor(noteTime/.4))];
 return elapsed>2.8&&elapsed<3.45?1:0;
}
// The Network creature is a purely derived visual consequence of the
// existing incident sequence. No timer, randomness or gameplay event added.
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
function creaturePose(s){
 let reveal=0;
 switch(s.phase){
  case 'trip':reveal=smooth(s.elapsed/.58);break;
  case 'search':case 'pickup':reveal=1;break;
  case 'rise':reveal=1-smooth(s.elapsed/Math.max(.01,s.duration));break;
  default:return null;
 }
 return {side:s.direction===1?'left':'right',reveal};
}
function creatureLayout(side,clearLeft,clearRight,scaleY=1){
 const clear=side==='left'?clearLeft:clearRight;
 // Author-requested 2× visual scale, same phase/reveal/side. Double the
 // visible peeking depth too; the temporary silhouette may enter the CRT
 // at its edge, but canvas remains pointer-events:none and the rail stays foreground.
 const baseEdge=clamp(Math.floor(clear-4),0,184),scale=clamp(baseEdge/184,.42,1);
 const height=420*scale*Math.min(1,scaleY);
 return {edge:baseEdge*2,width:Math.floor(500*scale),height:Math.floor(height*2),top:Math.round(355+(1-scale)*95-height*.53/2)};
}
// A rigid head rises from below the floor frame as the technician stumbles.
// Ease-out-back supplies a small upward overshoot and settles precisely on
// the previous 2× resting position by the end of trip. Retreat descends into
// the same edge. These are only offsets: no state or timing is changed.
function creatureLift(s){
 if(s.phase==='trip'){
  const u=clamp(s.elapsed/Math.max(.01,s.duration),0,1),v=u-1;
  return u===1?0:.94*(-(2.35*v*v*v+1.35*v*v));
 }
 if(s.phase==='rise'){
  const u=clamp(s.elapsed/Math.max(.01,s.duration),0,1);
  return .98*u*u*u;
 }
 return 0;
}
// The roots of slack cables stay welded to the rigid skull. Their tips lag
// the velocity of the ascent, rebound, and damp. Search inherits the tail
// of the trip impulse, so there is no discontinuity between phases.
function cableMotion(s,p){
 p=clamp(p,0,1);if(p===0)return {x:0,y:0};
 let t=null,amplitude=1;
 if(s.phase==='trip')t=s.elapsed;
 else if(s.phase==='search')t=.75+s.elapsed;
 else if(s.phase==='rise'){t=s.elapsed;amplitude=-1}
 let burst=0,lag=0;
 if(t!==null){
  const u=Math.max(0,t-.11*p);
  burst=amplitude*23*Math.sin(u*11)*Math.exp(-u*2.7);
  lag=amplitude*52*Math.sin(u*9.5)*Math.exp(-u*3.4);
 }
 const w=p*p;
 return {x:w*(6.8*Math.sin(s.time*2.15-p*5.2)+4.2*Math.sin(s.time*1.17-p*9)+burst),
         y:w*(2.5*Math.sin(s.time*1.35-p*4.1)+lag)};
}
function cableSway(s,p){return Math.round(cableMotion(s,p).x)}
if(typeof module!=='undefined'&&module.exports){module.exports={createTechnician,bars,LEFT,RIGHT,FLOOR,SIZE,SAFE_CLEARANCE,MIN_WALK,INCIDENT_MIN,INCIDENT_MAX,writingFrame,creaturePose,creatureLayout,cableSway,creatureLift,cableMotion};return}
const canvas=document.getElementById('dashboardTechnician');
if(!canvas)return;
const ctx=canvas.getContext('2d',{alpha:true});
if(!ctx)return;
canvas.width=W;canvas.height=H;
const art=new Image(),sprites=new Image(),creatureSprite=new Image(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const tech=createTechnician();
let loaded=0,creatureReady=false,visible=true,frame=0,last=0,painted=0;
const enabled=()=>{
 if(reduce.matches)return false;
 return true;
};
const sheetCell=256;
function currentFrame(s){
 switch(s.phase){
  case 'write':return writingFrame(s.elapsed,s.duration);
  case 'walk':return 4+Math.floor(s.elapsed*6)%4;
  case 'trip':return s.elapsed<.27?8:9;
  case 'search':return 10+(Math.floor(s.elapsed*2)%3);
  case 'pickup':return 13;
  case 'rise':return s.elapsed<.4?14:15;
 }
 return 0;
}
function drawTablet(s,scaleY){
 if(s.phase!=='trip'&&s.phase!=='search')return;
 const t=s.phase==='trip'?clamp((s.elapsed-.15)/.48,0,1):1;
 if(s.phase==='trip'&&s.elapsed<.15)return;
 const x=Math.round(s.x+s.direction*SIZE*(18+t*53)), y=Math.round(FLOOR-5-(1-t)*52*scaleY*SIZE-Math.sin(t*Math.PI)*18*scaleY*SIZE);
 ctx.save();ctx.translate(x,y);ctx.rotate(s.direction*((1-t)*1.25+.07));ctx.scale(SIZE,SIZE*scaleY);
 ctx.fillStyle='#100d0b';ctx.fillRect(-10,-5,20,10);ctx.fillStyle='#433b25';ctx.fillRect(-8,-4,16,8);
 ctx.fillStyle='#22462c';ctx.fillRect(-6,-3,11,5);ctx.fillStyle='#c2cf73';ctx.fillRect(-5,-2,7,1);
 ctx.fillStyle='#8c7953';ctx.fillRect(6,-2,2,2);ctx.restore();
}
function drawCreature(s,scaleY){
 const pose=creaturePose(s);
 canvas.dataset.creature=pose&&pose.reveal>0&&creatureReady?pose.side:'hidden';
 canvas.dataset.creatureReveal=pose?pose.reveal.toFixed(3):'0.000';
 canvas.dataset.creatureLift=pose?creatureLift(s).toFixed(3):'0.000';
 if(!pose||pose.reveal<=0||!creatureReady)return;
 const room=canvas.getBoundingClientRect(),monitor=document.getElementById('monitor')?.getBoundingClientRect();
 const ratio=room.width>0?W/room.width:1;
 const left=monitor?(monitor.left-room.left)*ratio:194,right=monitor?(room.right-monitor.right)*ratio:194;
 const g=creatureLayout(pose.side,left,right,scaleY);
 if(g.edge<18)return;
 const x=Math.round(-g.width+g.edge*pose.reveal),lift=creatureLift(s);
 const y=g.top+Math.round(g.height*lift+Math.sin(s.time*1.1)*1.5);
 canvas.dataset.creatureLift=lift.toFixed(3);
 const sw=creatureSprite.width,sh=creatureSprite.height;
 ctx.save();
 if(pose.side==='right'){ctx.translate(W,0);ctx.scale(-1,1)}
 // The left clip is mirrored for the right. The larger creature peeks
 // temporarily into the view; the underlying UI stays fully clickable.
 ctx.beginPath();ctx.rect(0,0,g.edge,H);ctx.clip();
 // The skull remains coherent. Beneath it, tiny continuous horizontal
 // deflections along the cable lengths suggest slack wires breathing.
 const seam=Math.round(sh*.53),headH=Math.round(g.height*seam/sh);
 ctx.drawImage(creatureSprite,0,0,sw,seam,x,y,g.width,headH);
 for(let sy=seam;sy<sh;sy+=5){
  const n=Math.min(5,sh-sy),p0=(sy-seam)/(sh-seam),p1=(sy+n-seam)/(sh-seam);
  const q0=cableMotion(s,p0),q1=cableMotion(s,p1),sx=g.width/500,syScale=g.height/840;
  const y0=Math.round(y+sy*g.height/sh+q0.y*syScale),y1=Math.round(y+(sy+n)*g.height/sh+q1.y*syScale);
  if(y1<=y0)continue;
  const wave=Math.round((q0.x+q1.x)*.5*sx);
  ctx.drawImage(creatureSprite,0,sy,sw,n,x+wave,y0,g.width,y1-y0);
 }
 ctx.restore();
}
function draw(){
 ctx.clearRect(0,0,W,H);if(loaded!==2)return;
 const s=tech.state;
 const sy=Math.min(1.0,(canvas.clientWidth/W)/(Math.max(canvas.clientHeight,1)/H));
 const scaleY=sy>0?sy:1;
 const f=currentFrame(s),side=s.phase!=='write',flip=side&&s.direction===-1;
 const x=Math.round(s.x),base=Math.round(FLOOR);
 ctx.imageSmoothingEnabled=false;
 drawCreature(s,scaleY);
 // A faint grounding shadow, with the original rail copied over the final pose.
 ctx.fillStyle='rgba(10,6,4,.32)';ctx.fillRect(x-25*SIZE,base-3,50*SIZE,5);
 const half=93*SIZE, height=Math.round(186*SIZE*scaleY);
 ctx.save();ctx.translate(x,base);if(flip)ctx.scale(-1,1);
 ctx.drawImage(sprites,(f%4)*sheetCell,Math.floor(f/4)*sheetCell,sheetCell,sheetCell,-half,-height,half*2,height);
 ctx.restore();
 drawTablet(s,scaleY);
 for(const [x,y,w,h] of bars)ctx.drawImage(art,x,y,w,h,x,y,w,h);
 // These attributes are only visual diagnostics for browser QA. They don't
 // claim any real agent is carrying out a task.
 canvas.dataset.phase=s.phase;canvas.dataset.x=String(Math.round(s.x));
}
function tick(ts){
 frame=0;if(!enabled()||document.hidden||!visible){last=0;return}
 if(!last)last=ts;
 tech.advance((ts-last)/1000);last=ts;
 if(ts-painted>=62){draw();painted=ts}
 frame=requestAnimationFrame(tick);
}
function sync(){
 const active=loaded===2&&enabled()&&!document.hidden&&visible;
 canvas.dataset.motion=active?'active':'paused';
 if(!active){
  if(frame)cancelAnimationFrame(frame);frame=0;last=0;
  if(!enabled())draw(); // Freeze current pose instead of producing another animation.
 }else if(!frame){last=0;draw();frame=requestAnimationFrame(tick)}
}
function onload(){loaded++;sync()}
art.addEventListener('load',onload,{once:true});sprites.addEventListener('load',onload,{once:true});
creatureSprite.addEventListener('load',()=>{creatureReady=true;draw()},{once:true});
art.src='./assets/bunker-command.webp';sprites.src='./assets/bunker-technician-sprites.webp';creatureSprite.src='./assets/bunker-network-creature.webp';
document.addEventListener('visibilitychange',sync);document.addEventListener('navmor:motion',sync);
reduce.addEventListener?.('change',sync);
if('ResizeObserver'in window)new ResizeObserver(()=>draw()).observe(canvas);
if('IntersectionObserver'in window)new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);sync()}).observe(canvas);
sync();
})();
