(()=>{
'use strict';
const byId=id=>document.getElementById(id);
let snapshot=null, frame=0,t=0,last=0,painted=0,visible=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let motion=!reduce.matches;
const expected=['boundedEffects','development','fullGameValidated','readiness','schema','technicalChecks','updatedAt'];
function valid(s){
 return s&&Object.keys(s).sort().join('|')===expected.join('|')&&s.schema===1&&Number.isInteger(s.readiness)&&s.readiness>=0&&s.readiness<=100&&['moving','blocked','ready','paused'].includes(s.development)&&Number.isInteger(s.boundedEffects)&&s.boundedEffects>=0&&Number.isInteger(s.technicalChecks)&&s.technicalChecks>=0&&typeof s.fullGameValidated==='boolean'&&typeof s.updatedAt==='string'&&Number.isFinite(Date.parse(s.updatedAt))&&Date.parse(s.updatedAt)<=Date.now()+60000;
}
function render(){
 if(!snapshot)return;
 const s=snapshot,stamp=new Date(s.updatedAt).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})+' МСК';
 byId('score').textContent='≈'+s.readiness+'%';
 byId('progressFill').style.flexBasis=s.readiness+'%';
 byId('progressBar').setAttribute('aria-valuenow',String(s.readiness));
 byId('progressBar').setAttribute('aria-valuemin','0');byId('progressBar').setAttribute('aria-valuemax','100');
 const label=byId('engineProgressLabel');label.dataset.state=s.development;label.textContent={moving:'РАЗРАБОТКА ИДЁТ',blocked:'ЗАБЛОКИРОВАНО',ready:'ГОТОВ К ПРОВЕРКЕ',paused:'ПАУЗА'}[s.development];
 byId('boundedTop').textContent=String(s.boundedEffects);byId('checkTop').textContent=String(s.technicalChecks);
 byId('snapshotTop').textContent='Снимок: '+stamp;byId('updated').textContent='Снимок: '+stamp;byId('staffNote').textContent='На '+stamp+'. Не прямая трансляция.';
 paint();
}
const state=()=>snapshot?{__coreProgress:{sourceMatch:true,snapshot:{readiness:{score:snapshot.readiness},developmentStatus:snapshot.development}}}: {};
function paint(){BunkerScene.draw(byId('scene'),{x:0,y:0,w:BunkerScene.W,h:BunkerScene.H},t,state())}
function loop(ts){frame=0;if(!motion||!visible||document.hidden)return;if(!last)last=ts;t+=Math.min(.18,(ts-last)/1000);last=ts;if(ts-painted>=70){painted=ts;paint()}frame=requestAnimationFrame(loop)}
function sync(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;paint();if(motion&&visible&&!document.hidden)frame=requestAnimationFrame(loop)}
for(const f of BunkerScene.floors){
 const el=document.createElement('span');el.className='door-link public-nameplate';el.style.setProperty('--door-top',(f.y+9)/BunkerScene.H*100+'%');el.textContent=f.name;byId('floorNav').append(el);
}
document.addEventListener('navmor:art-ready',paint);document.addEventListener('visibilitychange',sync);
reduce.addEventListener?.('change',()=>{motion=!reduce.matches;sync();document.dispatchEvent(new CustomEvent('navmor:motion',{detail:{enabled:motion}}))});
if('IntersectionObserver'in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()},{rootMargin:'80px'}).observe(byId('viewport'));else visible=true;
sync();
async function refresh(){if(document.hidden)return;try{const r=await fetch('./snapshot.json',{cache:'no-store',credentials:'omit',redirect:'error'});if(!r.ok)throw Error('snapshot');const s=await r.json();if(!valid(s))throw Error('invalid');if(snapshot&&Date.parse(s.updatedAt)<Date.parse(snapshot.updatedAt))return;snapshot=s;render()}catch{if(!snapshot)byId('updated').textContent='Снимок недоступен';}}
refresh();setInterval(refresh,10*60*1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();
