/* Detailed bitmap art is decomposed into floor, glass, organism, status and
   ambient layers. It is an original visual representation, not activity data. */
const BunkerScene=(()=>{
 const W=1448,baseH=1086,productY=226,productH=205,coreY=795+productH,coreH=410,sourceFoundation=982,foundation=sourceFoundation+productH+coreH,promoH=205,techH=202,extension=productH+coreH+promoH+techH,H=baseH+extension, floors=[
   {id:5,y:21,h:205,name:'Дашборд'}, {id:6,y:productY,h:productH,name:'Продуктовая дирекция'},
   {id:4,y:226+productH,h:179,name:'Тестирование'},
   {id:3,y:405+productH,h:207,name:'Агенты'}, {id:2,y:612+productH,h:183,name:'Бета-тест'},
   {id:7,y:coreY,h:coreH,name:'Ядро'}, {id:1,y:795+productH+coreH,h:187,name:'Архив'},
   {id:0,y:foundation,h:promoH,name:'Продвижение'}, {id:-1,y:foundation+promoH,h:techH,name:'Интеграции'}];
 const caps=[
   {id:'sigma',x:349,y:420+productH,w:225,h:164,glass:[380,441+productH,164,112],variant:0},
   {id:'lambda',x:650,y:420+productH,w:225,h:164,glass:[683,441+productH,166,112],variant:1},
   {id:'alpha',x:950,y:420+productH,w:225,h:164,glass:[982,441+productH,166,112],variant:2}
 ];
 const palette={idle:'#74a05f',working:'#b5ffa1',review:'#f4b453',error:'#ed684a',blocked:'#d18755',completed:'#b5f1ba',offline:'#67675b',unknown:'#8a867c'};
 // Coordinates belong to the same artwork for the overview and section views.
 const techY=foundation+promoH, techRacks=[
  {x:347,w:103,src:[1087,651,68,115]},
  {x:466,w:112,src:[1128,854,60,106]},
  {x:594,w:108,src:[547,276,65,101]},
  {x:718,w:110,src:[1087,651,68,115]},
  {x:844,w:109,src:[1128,854,60,106]},
  {x:969,w:112,src:[547,276,65,101]},
  {x:1097,w:105,src:[1087,651,68,115]}
 ];
 const img=new Image(),mediaArt=new Image(),testerOne=new Image(),labSprite=new Image(),promoPose=new Image(),promoExtension=new Image(),promoLeaderHuman=new Image(),coreHeart=new Image(),coreHall=new Image(),world=document.createElement('canvas');world.width=W;world.height=H;
 const baseArt=document.createElement('canvas');baseArt.width=W;baseArt.height=H;let baseDirty=true;
 // Publish a frame only after every current asset is loaded, regardless of response order.
 const assets=[mediaArt,img,testerOne,labSprite,promoPose,promoExtension,promoLeaderHuman,coreHeart,coreHall];
 let pendingAssets=assets.length,assetState='loading';
 const settleAsset=ok=>{if(!ok)assetState='error';if(--pendingAssets===0){if(assetState!=='error')assetState='ready';document.dispatchEvent(new Event('navmor:art-ready'))}};
 for(const asset of assets){asset.onload=()=>settleAsset(true);asset.onerror=()=>settleAsset(false)}
 mediaArt.src='./assets/promotion-art.webp';
 img.src='./assets/bunker-art.webp';
 testerOne.src='./assets/bunker-tester-one.webp';
 labSprite.src='./assets/bunker-beta-lab-sprites.webp';
 promoPose.src='./assets/bunker-promotion-active-sprites.webp';
 promoExtension.src='./assets/bunker-promotion-two-bays.webp';
 promoLeaderHuman.src='./assets/bunker-promotion-leader-woman.webp';
 coreHeart.src='./assets/bunker-core-heart.webp';
 coreHall.src='./assets/bunker-core-hall.webp';
 const placeholderState=new WeakMap();
 function prepareCanvas(canvas,w,h){
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;placeholderState.delete(canvas)}
   if(canvas.dataset)canvas.dataset.artState=assetState;
   canvas.setAttribute?.('aria-busy',String(assetState==='loading'));
   if(assetState==='ready')return true;
   if(placeholderState.get(canvas)!==assetState){
     const g=canvas.getContext('2d');R(g,0,0,w,h,'#10160f');
     g.fillStyle='#b9ac8c';g.font='20px monospace';g.textAlign='center';g.textBaseline='middle';
     g.fillText(assetState==='error'?'Графика недоступна · обновите страницу':'Загрузка визуала…',w/2,h/2);
     placeholderState.set(canvas,assetState);
   }
   return false;
 }

 const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
 // The original rooms keep their native pixel scale. A normal-height
 // product directorate bay is inserted directly below the dashboard.
 // The existing lower rooms and foundation are translated without resampling.
 function productRoom(b){
   const y=productY;
   // Continue the established facade, door, tubes, and structural beams.
   b.drawImage(img,0,795,W,187,0,y,W,productH);
   // A single native-scale filing cabinet and a proportionate biotech vessel,
   // with uncompressed workstation glass and furniture on the right. The
   // vessel is the same family as the testing floor tank (uniform +13% scale).
   b.drawImage(img,330,805,110,149,330,y+34,110,149);
   b.drawImage(img,315,230,122,155,440,y+7,138,175);
   b.drawImage(img,966,798,191,32,1090,y+21,191,32);
   b.drawImage(img,966,830,191,129,1090,y+53,191,129);
   // Central conference bay, stitched from dark steel, rusty cabinet and
   // ceiling textures; unlike the dashboard, a single long planning board.
   b.drawImage(img,640,45,190,115,578,y+12,510,139);
   R(b,578,y+12,510,139,'#171c14df');
   b.drawImage(img,589,231,103,23,578,y+10,510,24);
   for(const x of [580,1081]){
     b.drawImage(img,906,225,17,150,x,y+12,15,168);
   }
   // Four authentic stained bronze bezel edges and a recessed, wide glass.
   R(b,596,y+34,468,94,'#11150f');
   b.drawImage(img,634,52,198,8,596,y+34,468,8);
   b.drawImage(img,634,137,198,8,596,y+120,468,8);
   b.drawImage(img,635,60,8,78,596,y+42,10,78);
   b.drawImage(img,824,60,8,78,1054,y+42,10,78);
   R(b,606,y+42,448,78,'#101d15');
   // Brass header rail and consultation lamps. This is purely a symbolic
   // board, not a fictional live queue: no task counters/names are painted.
   R(b,609,y+45,442,1,'#826845');
   // Native-scale dark steel wall panels fill the space behind smaller desks
   // (the archive vault art should never show through their walking aisle).
   for(let xx=580;xx<1091;xx+=45)b.drawImage(img,591,163,Math.min(45,1091-xx),37,xx,y+145,Math.min(45,1091-xx),37);
   // Two separate 1:1 scale planning desks leave natural walking/working
   // space between them, rather than a single oversized continuous desk.
   for(const [sx,x] of [[449,617],[894,856]]){
     b.drawImage(img,sx,148,171,52,x,y+130,171,52);
   }
   // A few restrained native-scale props on desks, away from the screen.
   for(const [sx,sy,sw,sh,x,yy] of [[337,885,27,19,638,130],[458,845,25,12,756,136],[574,918,36,23,965,125]]){
     b.drawImage(img,sx,sy,sw,sh,x,y+yy,sw,sh);
   }
   // Physical floor trim and ceiling structure restored over composed room.
   b.drawImage(img,0,795,W,10,0,y,W,10);
   b.drawImage(img,0,959,W,23,0,y+productH-23,W,23);
   // Exterior walls are composed once for the full height after all rooms.
 }

 // Double-height reactor hall between beta and archive. Authored environment
 // plate supplies the rusty mechanical density; the organic motor, real
 // monitor, clamps, crew and multi-stage hose motion are separate layers.
 // Exact aperture coordinates in the authored 247×330 heart sprite.
 // All five flanges follow the same integer-rounded organ transform.
 const corePorts=[
   {id:'upper-left',u:50,v:36,rx:23,ry:8,angle:-.32,w:31,kind:'bronze',points:[[588,11],[611,47],[663,32],[704,59]]},
   {id:'upper-center',u:125,v:10,rx:25,ry:8,angle:0,w:37,kind:'bronze',points:[[797,7],[797,25],[797,42]]},
   {id:'upper-right',u:204,v:51,rx:18,ry:7,angle:.36,w:27,kind:'bronze',right:true,points:[[941,9],[937,41],[908,54],[895,73]]},
   {id:'lower-left',u:15,v:232,rx:8,ry:17,angle:.12,w:31,kind:'bronze',points:[[504,317],[554,313],[600,286],[650,277]]},
   {id:'lower-right',u:232,v:236,rx:8,ry:16,angle:.23,w:33,kind:'bronze',right:true,inlet:true,points:[[1201,105],[1140,126],[1110,237],[1021,285],[948,283]]}
 ];
 // Smaller bundles join the four sockets in the niche wall to equipment,
 // not floating endpoints. The heavily detailed original art supplies the
 // rest of the ceiling and machinery, without competing oversized outlines.
 const coreAux=[
   {kind:'rubber',w:12,points:[[684,103],[702,105],[690,126],[640,137],[616,162],[604,208],[564,258]]},
   {kind:'rubber',w:13,right:true,points:[[932,102],[913,103],[917,123],[965,130],[997,110],[1052,114],[1080,99]]},
   {kind:'rubber',w:15,points:[[684,251],[699,254],[687,270],[643,264],[621,278],[591,316],[554,330]]},
   {kind:'rubber',w:16,right:true,inlet:true,points:[[932,251],[916,252],[925,267],[971,271],[991,294],[1058,322],[1086,337]]},
   {kind:'smooth',w:10,points:[[620,390],[650,369],[692,350],[740,326]]},
   {kind:'smooth',w:11,right:true,inlet:true,points:[[1190,388],[1124,375],[1037,346],[977,330],[844,318]]},
   {kind:'rubber',w:7,right:true,points:[[1007,30],[991,73],[966,135],[920,181],[875,214]]},
   {kind:'rubber',w:7,points:[[606,31],[619,91],[655,151],[709,190]]}
 ];
 const coreCableRuns=[
   [[352,24],[390,54],[440,53],[470,22]],[[410,22],[458,78],[522,63],[545,30]],
   [[486,29],[529,95],[595,95],[634,42]],[[544,25],[572,66],[631,72],[690,126]],
   [[660,49],[685,104],[726,151],[741,196]],[[571,379],[607,346],[655,352],[728,297]],
   [[638,382],[687,345],[727,333],[762,317]],[[369,379],[475,365],[519,374],[617,356]],
   [[1257,27],[1215,73],[1146,91],[1104,23]],[[1168,24],[1118,90],[1061,87],[1020,28]],
   [[1057,30],[1017,99],[971,104],[891,168]],[[1041,41],[1019,115],[968,153],[869,181]],
   [[1244,319],[1151,348],[1063,321],[887,235]],[[1108,390],[1039,359],[970,353],[837,322]]
 ];
 function coreHeartGeometry(m){
   const scale=1+m.beat*.045,w=Math.round(247*scale),h=Math.round(318*scale);
   return {x:Math.round(797-w/2),y:Math.round(210-h/2),w,h,ports:corePorts.map(p=>({...p,x:Math.round(797-w/2)+p.u*w/247,y:Math.round(210-h/2)+p.v*h/330}))};
 }
 function coreLine(g,points,width,color,cap='round'){
   g.beginPath();g.moveTo(points[0][0],coreY+points[0][1]);for(const [x,y] of points.slice(1))g.lineTo(x,coreY+y);g.lineWidth=width;g.lineJoin='round';g.lineCap=cap;g.strokeStyle=color;g.stroke();
 }
 function coreMotion(t){
   const cycle=((t%1.65)+1.65)%1.65;
   const beat=Math.exp(-Math.pow((cycle-.13)/.094,2))+.42*Math.exp(-Math.pow((cycle-.34)/.11,2));
   const age=Math.max(0,cycle-.12);
   const swing=cycle<.64?Math.sin(age*20)*Math.exp(-age*4.4)*12:0;
   // Delayed pressure/return stroke. Opaque hoses momentarily swell and
   // corrugation highlights travel from the pump toward the organ, no
   // translucent fluid or invented gameplay statistic.
   const inflow=cycle>=.48&&cycle<=1.36?(cycle-.48)/.88:-1;
   return {cycle,beat,swing,inflow};
 }
 function coreSway(points,m,right,seed=0){
   if(!right)return points;
   return points.map(([x,y],i)=>{if(i===0||i===points.length-1)return [x,y];const weight=Math.sin(Math.PI*i/(points.length-1));return [x+weight*m.swing*(.4+(seed%4)*.17),y+weight*m.swing*(i%2?.42:-.28)]});
 }
 // Catmull-Rom sampling keeps flexible hoses curved rather than rigid
 // right-angle ribbons. All painted bands follow the same sampled curve.
 function coreCurve(points){
   if(points.length<3)return points;
   const out=[points[0]];for(let i=0;i<points.length-1;i++){const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)],n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/4));for(let j=1;j<=n;j++){const t=j/n,t2=t*t,t3=t2*t;out.push([0,1].map(k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3)));}}return out;
 }
 function coreSamples(points,step=5){
   const out=[];let total=0,next=0;for(let i=1;i<points.length;i++){const a=points[i-1],z=points[i],len=Math.hypot(z[0]-a[0],z[1]-a[1]);if(!len)continue;const dx=(z[0]-a[0])/len,dy=(z[1]-a[1])/len;while(next<total+len){const d=next-total;out.push({x:a[0]+dx*d,y:a[1]+dy*d,dx,dy,distance:next});next+=step;}total+=len;}
   return {out,total};
 }
 // Small native raster material atlas. Every animated hose is assembled
 // from narrow, tangent-aligned pixel-art slices; actual shaded corrugation,
 // chipped bronze, darker under-side and occasional scratches replace the
 // old flat vector strokes and rectangular "connector" markers.
 const coreTextures=new Map();
 function coreTexture(kind){
   if(coreTextures.has(kind))return coreTextures.get(kind);
   const cv=document.createElement('canvas');cv.width=84;cv.height=32;
   const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
   const rgb=kind==='bronze'?[120,77,43]:kind==='rubber'?[66,54,43]:[66,76,53];
   const rib=kind!=='smooth',period=kind==='bronze'?7:6;
   for(let x=0;x<84;x++)for(let y=0;y<32;y++){
     const v=y/31,curve=Math.sqrt(Math.max(0,1-Math.pow((v-.5)*2,2)));
     const tint=Math.max(.15,.26+curve*.75+.29*Math.exp(-Math.pow((v-.24)/.16,2))-.25*v);
     const r=x%period,fac=rib?[.41,.63,1.14,1.04,.89,.67,.53][r]:1;
     const noise=((x*29+y*17+x*y*3)%17-8)*1.5;
     const edge=y<2||y>29? .37:1,wear=(x*13+y*31)%67===0?29:0;
     const px=rgb.map(k=>Math.round(Math.max(6,Math.min(255,k*tint*fac*edge+noise+wear))));
     g.fillStyle='rgb('+px.join(',')+')';g.fillRect(x,y,1,1);
   }
   coreTextures.set(kind,cv);return cv;
 }
 function coreConduit(g,p,m,index,pointsOverride=null){
   const points=coreCurve(pointsOverride||coreSway(p.points,m,p.right,index)),w=p.w;
   coreLine(g,points,w+2,'#140f0b','butt');
   const {out,total}=coreSamples(points,2.8),tex=coreTexture(p.kind);
   for(const a of out){
     const phase=p.inlet&&m.inflow>=0?Math.exp(-Math.pow((a.distance/total-m.inflow)/.10,2)):0;
     const diameter=w+phase*3.0,tx=Math.floor(a.distance)%81;
     g.save();g.translate(Math.round(a.x),Math.round(coreY+a.y));g.rotate(Math.atan2(a.dy,a.dx));
     g.imageSmoothingEnabled=false;
     g.drawImage(tex,tx,0,3,32,-2.1,-diameter/2,4.7,diameter);
     // A short narrow pressure reflection rides over the opaque surface.
     if(phase>.35){g.globalAlpha=phase*.24;R(g,-1.6,-diameter*.27,3,2,'#d7a268')}
     g.restore();
   }
 }
 // The aperture is closed by a recessed coupling, not a generic square. It
 // overlays only the dark bore, leaving the authored outer bolted rim visible.
 function corePortPlug(g,p){
   g.save();g.translate(Math.round(p.x),Math.round(coreY+p.y));g.rotate(p.angle);
   const x=p.rx,y=p.ry;const disc=(rx,ry,c,dy=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(0,dy,Math.max(1,rx),Math.max(1,ry),0,0,2*Math.PI);g.fill()};
   disc(x,y,'#322218');disc(x-1,y-1,'#92643d');disc(x-3,y-2,'#543b27');disc(x-5,y-3,'#715339',-1);
   // Chipped bevel, inset bolts and a leather-metal sealing gasket.
   for(let i=0;i<8;i++){const a=i*Math.PI/4;R(g,Math.cos(a)*(x-2),Math.sin(a)*(y-1),2,2,i<4?'#b08a55':'#4c3524')}
   g.restore();
 }
 function coreMount(g){
   // Matching cast-metal braces cropped from authored hall machinery.
   for(const [x,yy,flip] of [[662,100,false],[932,100,true],[662,248,false],[932,248,true]]){
     g.save();g.translate(x,coreY+yy);if(flip)g.scale(-1,1);
     g.drawImage(coreHall,309,83,52,36,-19,-18,52,36);g.restore();
   }
   g.drawImage(coreHall,321,347,262,24,705,coreY+355,184,22);
 }
 function coreRoom(b){
   const y=coreY,h=coreH;
   // Keep the lower access door, replace only the upper door with an open
   // service catwalk. Other exterior walls and floor geometry are unchanged.
   for(const [sx,sw] of [[0,330],[1280,168]]){
     b.drawImage(img,sx,795,sw,187,sx,y,sw,187);
     b.drawImage(img,sx,795,sw,187,sx,y+187,sw,187);
     b.drawImage(img,sx,759,sw,h-374,sx,y+374,sw,h-374);
   }
   b.drawImage(coreHall,330,y+6,950,396);
   // Upper access niche is an actual open continuation of the gantry.
   b.drawImage(coreHall,9,23,130,165,196,y+12,134,172);
   R(b,196,y+15,134,172,'#1a140d2a');
   b.drawImage(coreHall,17,168,122,16,200,y+174,130,15);
   for(const x of [204,325]){R(b,x,y+16,6,170,'#4e3727');R(b,x+1,y+16,2,170,'#98734b')}
   // Dedicated console placed at the former upper door, behind the operator.
   b.drawImage(coreHall,107,105,87,61,214,y+111,78,59);
   R(b,215,y+107,77,5,'#957044');
   R(b,203,y+179,128,8,'#342a1d');R(b,205,y+177,124,3,'#b18a57');
   for(const x of [207,243,279,315]){R(b,x,y+183,6,21,'#2d281c');R(b,x+1,y+184,2,19,'#775536')}
   // Warm niche lighting and dark containment depth beneath visible supports.
   const glow=b.createRadialGradient(796,y+211,20,796,y+211,186);glow.addColorStop(0,'#1a0b0a00');glow.addColorStop(.63,'#2d0b0950');glow.addColorStop(1,'#0b070900');b.fillStyle=glow;b.fillRect(606,y+43,381,344);
   coreMount(b);
   b.drawImage(img,0,795,W,10,0,y,W,10);
   b.drawImage(img,0,959,W,23,0,y+h-23,W,23);
 }
 function coreAmbient(g,t,states){
   const y=coreY,m=coreMotion(t),hg=coreHeartGeometry(m),cx=797,cy=y+210;
   // Fine wire looms remain subtle; thick pressure hoses use the same
   // weathered palette as the authored room plate.
   for(let i=0;i<coreCableRuns.length;i++){
     const points=coreCurve(coreSway(coreCableRuns[i],m,i>=8,i)),width=2+i%2;
     coreLine(g,points,width+2,'#120e0b');coreLine(g,points,width,i%3===0?'#683b2d':i%3===1?'#594631':'#353b2a');
     coreLine(g,points.map(([x,y])=>[x-1,y-1]),1,'#876044');
     // Paired lacing ties along the loom, with tiny physical edge highlights.
     for(const a of coreSamples(points,21).out){if(a.distance<7)continue;R(g,a.x-1,coreY+a.y-1,2,2,'#a17a4f')}
   }
   g.save();g.beginPath();g.rect(330,y+7,950,378);g.clip();
   for(let i=0;i<coreAux.length;i++){
     const p=coreAux[i];if(i<4)corePortPlug(g,{x:p.points[0][0],y:p.points[0][1],rx:6,ry:12,angle:0});
     coreConduit(g,p,m,i);
   }
   const halo=g.createRadialGradient(cx,cy,34,cx,cy,173);halo.addColorStop(0,'#8a2e1717');halo.addColorStop(.72,'#c15a2217');halo.addColorStop(1,'#11090000');g.save();g.globalAlpha=.6+m.beat*.3;g.fillStyle=halo;g.fillRect(610,y+40,375,350);g.restore();
   g.drawImage(coreHeart,hg.x,y+hg.y,hg.w,hg.h);
   // Draw each main hose once across the correct aperture. A continuous
   // texture from ceiling/pump to the mating flange avoids any black seam
   // where a separate foreground stub would otherwise overlap the back layer.
   for(let i=0;i<hg.ports.length;i++){
     const p=hg.ports[i],points=coreSway([...p.points,[p.x,p.y]],m,p.right,i);
     corePortPlug(g,p);
     coreConduit(g,p,m,i,points);
     // A narrow radial metallic seal covers the invisible end of the hose,
     // leaving the pipe fully inside its real socket and the original bezel.
     g.save();g.translate(Math.round(p.x),Math.round(y+p.y));g.rotate(p.angle);
     g.strokeStyle='#a27b4f';g.lineWidth=1.5;g.beginPath();g.ellipse(0,0,p.rx-1,p.ry-1,0,0,Math.PI);g.stroke();g.restore();
   }
   g.restore();
   // The apron in front of the niche is actual pixel-art machinery rather
   // than flat drawn geometric blocks. The heart rests on the original cradle.
   g.drawImage(coreHall,320,348,263,18,705,y+363,186,15);
   // The standing laboratory assistant is decorative. Use only complete
   // authentic frames. The old isolated hand rectangles caused the visible
   // artifact and are gone; a small rhythmic head/body shift implies work.
   const typing=Math.floor(t*2.7)%9<2,px=274;
   humanLabAssistant(g,px,y+177,1,0,0,true,typing?1:0);
   for(let i=0;i<5;i++)R(g,222+i*8,y+126+(i%2)*2,3,2,i===Math.floor(t*4)%5?'#c3f1a0':'#526842');
   // Foreground guard rail, technician remains behind it, not in front.
   R(g,200,y+151,132,3,'#36291d');R(g,200,y+150,132,1,'#c19353');R(g,200,y+171,132,3,'#3d2c20');for(const x of [202,232,264,298,328]){R(g,x,y+151,3,23,'#97683b');R(g,x+1,y+152,1,19,'#bd8e4d')}
   // Two actual display types: readiness is real; the ECG is explicitly an
   // ambient heart animation, never displayed as gameplay telemetry.
   const ep=states?.__coreProgress,p=ep?.snapshot,r=p?.readiness,valid=ep?.sourceMatch===true&&Number.isFinite(r?.score),blocked=valid&&p.developmentStatus==='blocked',tone=blocked?'#f0a04c':valid?'#b3e99b':'#817e6b';
   const mx=1019,my=y+175,mw=82,mh=43;
   R(g,mx-3,my-3,mw+6,mh+6,'#604831');R(g,mx,my,mw,mh,'#0d1b11');
   g.fillStyle=tone;g.font='9px monospace';g.textAlign='left';g.textBaseline='top';g.fillText('ЯДРО / NAVMOR',mx+3,my+3);g.font='bold 17px monospace';g.fillText(valid?'≈'+r.score+'%':'—',mx+3,my+15);g.font='8px monospace';if(!valid)g.fillText('НЕТ ДАННЫХ',mx+5,my+28);else if(blocked)g.fillText('БЛОКЕР',mx+32,my+28);
   R(g,mx+3,my+36,mw-6,4,'#293527');if(valid)R(g,mx+3,my+36,(mw-6)*Math.min(100,Math.max(0,r.score))/100,4,tone);
   const gx=1106,gy=y+175,gw=80,gh=43;R(g,gx-3,gy-3,gw+6,gh+6,'#5d422c');R(g,gx,gy,gw,gh,'#0c1911');g.fillStyle='#bba274';g.font='8px monospace';g.fillText('ПУЛЬС',gx+4,gy+3);
   for(let xx=gx+4;xx<gx+gw;xx+=10)R(g,xx,gy+11,1,30,'#203c25');for(let yy=gy+13;yy<gy+gh;yy+=8)R(g,gx+2,yy,gw-4,1,'#203c25');
   g.beginPath();for(let i=0;i<gw-6;i+=2){const z=((m.cycle-(gw-6-i)*.024)%1.65+1.65)%1.65,beat=Math.exp(-Math.pow((z-.13)/.065,2))-.25*Math.exp(-Math.pow((z-.25)/.07,2));const px=gx+3+i,py=gy+30-beat*17;i===0?g.moveTo(px,py):g.lineTo(px,py)}g.lineWidth=1.5;g.strokeStyle=m.beat>.35?'#d9f1a3':'#7dcb69';g.stroke();
   for(const [x,yy] of [[391,246],[552,299],[1170,135],[1207,294],[960,88]]){R(g,x,y+yy,4,4,m.beat>.4?'#dff0a9':'#5f9a53');}
 }

 // The outside walls are independent native-size sprite strips. Expand
 // only fairly quiet pipe/steel runs; every pixel remains 1:1 vertically
 // and horizontally. Distinctive organic growth at roof and lower wall is
 // not copied as a complete floor. Each overlap follows a minimum-error
 // pixel seam precomputed from the actual original artwork, not a row cut.
 const shellBottom=sourceFoundation,shellEnd=H-(baseH-shellBottom),shellOverlap=20;
 const shellPlans=[{"x":0,"w":159,"parts":[{"a":417,"b":558,"n":4,"seam":[13,13,13,15,15,15,16,17,15,13,13,14,16,16,16,16,17,17,17,17,17,17,17,15,15,16,16,16,16,16,16,15,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,16,16,17,17,17,17,17,17,15,14,14,16,16,16,17,17,15,15,16,16,16,17,17,17,16,16,17,17,17,17,17,17,17,17,17,15,15,15,15,15,16,16,14,14,14,14,14,16,16,15,15,15,15,16,15,15,15,13,12,14,14,14,13,13,13,11,10,8,8,9,9,9,9,11,11,11,13,15,17,17,16,14,12,11,12,11,13,15,17,17,17,16,16,16,16,16,16,16,14,12,11,10,8,8,8,8,8,9,9,9]},{"a":688,"b":791,"n":2,"seam":[12,12,12,10,9,7,7,9,11,11,11,12,12,11,11,11,9,7,5,5,3,3,3,3,3,2,2,2,4,4,4,4,5,5,4,4,4,6,8,9,10,11,9,8,7,5,3,3,3,3,3,4,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,7,7,7,7,6,6,7,6,4,4,4,4,6,7,7,6,4,4,4,4,4,4,5,5,5,4,5,5,5,5,6,6,7,7,6,6,8,8,10,10,9,9,9,8,7,5,5,7,9,7,5,3,2,2,2,2,2,2,2,2,2,2,2,4,4,5,6,5,5,6,7,7,7,8,10,10,9,7,7,6,6,7,7,7,7,6,6,6,4,4,4,4]},{"a":865,"b":978,"n":4,"seam":[12,13,14,15,15,15,13,11,12,12,10,9,9,9,7,7,9,9,8,7,9,11,13,15,15,15,15,15,15,15,15,15,15,14,14,13,11,11,9,7,7,7,5,5,7,7,7,7,8,9,9,9,8,7,6,4,3,3,3,5,7,7,9,9,7,7,7,7,5,5,5,4,2,2,2,3,3,3,3,3,4,4,6,6,6,6,6,4,2,2,2,3,3,3,3,3,5,5,5,6,8,9,9,9,8,6,6,4,5,5,6,6,6,4,6,6,6,6,6,6,6,6,6,4,3,4,4,4,4,6,7,8,8,10,9,8,8,8,7,7,7,7,8,7,6,6,7,9,10,10,12,11,12,12,12,13,15,15,15]}]},{"x":1329,"w":119,"parts":[{"a":326,"b":435,"n":4,"seam":[15,15,17,16,15,15,13,13,12,11,10,10,10,11,12,13,15,17,15,15,16,16,14,13,11,9,10,12,12,12,12,10,10,11,12,13,11,9,8,8,8,8,8,8,8,9,10,9,9,7,5,3,3,3,3,3,3,3,5,7,7,7,7,6,6,6,6,4,3,3,3,2,2,2,2,3,3,5,6,6,7,7,6,6,6,6,6,7,8,8,8,8,9,10,10,10,10,10,11,11,11,12,13,14,16,16,16,16,16,15,16,16,16,17,17,15,14,14,15]},{"a":570,"b":739,"n":3,"seam":[12,13,13,13,13,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,15,14,13,13,13,11,9,7,5,3,3,4,4,5,6,6,7,7,5,5,5,6,6,6,6,6,6,8,10,10,9,10,12,12,12,12,11,11,10,10,10,10,9,7,5,3,3,3,3,5,5,5,5,3,3,3,4,5,5,4,5,5,5,6,8,9,10,12,14,14,15,15,15,15,15,15,15,16,16,16,17,17,17,17,17,17,17,17,17,17,16,16,16,16,17,15]},{"a":885,"b":978,"n":3,"seam":[16,16,16,15,15,15,15,15,15,15,13,11,9,8,8,7,7,5,5,6,8,7,6,5,4,4,4,6,6,5,4,4,4,4,4,4,4,4,4,6,8,10,12,14,15,17,17,17,16,16,16,15,13,11,10,9,7,5,3,3,3,4,4,6,6,8,7,5,4,2,2,2,3,4,5,4,5,4,4,4,4,4,5,7,8,6,6,5,6,8,10,12,14,16,16,15,15,14,13,14,16,16,16,17,17,17,17,16,15,13,14,14,12,12,13,14,14,14,14]}]}];
 function shellNativeSpans(side){
   const spans=[];let source=0,screen=0;
   for(const p of side.parts){
     spans.push({sy:source,dy:screen,h:p.b-source});screen+=p.b-source;source=p.b;
     for(let i=0;i<p.n;i++){spans.push({sy:p.a,dy:screen-shellOverlap,h:p.b-p.a,overlap:shellOverlap,seam:p.seam});screen+=p.b-p.a-shellOverlap;}
   }
   spans.push({sy:source,dy:screen,h:baseH-source});return spans;
 }
 function shellBraceRows(){
   // Original column joins sit about nineteen pixels above each floor line.
   // The double-height reactor has a structural tie at its service-catwalk
   // level, not another floor or door.
   return [...floors.map(f=>Math.max(0,f.y-19)),coreY+180,foundation+promoH+techH-19].sort((a,b)=>a-b);
 }
 function paintPerimeter(g){
   // Draw native source regions at exactly the same width and height.
   // Preserve the original pixels on one side of each irregular stitch.
   for(const side of shellPlans){
     const {x,w}=side;for(const p of shellNativeSpans(side)){
       if(!p.overlap){g.drawImage(img,x,p.sy,w,p.h,x,p.dy,w,p.h);continue;}
       const n=p.overlap;
       // Draw everything below the overlap in a single native-scale blit.
       g.drawImage(img,x,p.sy+n,w,p.h-n,x,p.dy+n,w,p.h-n);
       // Irregular, two-pixel feather through the overlap. Long runs of the
       // same seam height are batched; no original object is rescaled.
       let xx=0;while(xx<w){
         const cut=p.seam[xx];let end=xx+1;while(end<w&&p.seam[end]===cut)end++;
         const ww=end-xx;g.drawImage(img,x+xx,p.sy+cut,ww,n-cut,x+xx,p.dy+cut,ww,n-cut);
         if(cut>0){g.save();g.globalAlpha=.5;g.drawImage(img,x+xx,p.sy+cut-1,ww,1,x+xx,p.dy+cut-1,ww,1);g.restore();}
         xx=end;
       }
     }
   }
   // The supporting steel uprights are also independent of room art, but
   // their bolted crossplates must line up with the NEW floor geometry.
   // At native resolution use several original metal strip sections, with
   // alternating vertical reflection only inside spans (hidden by each
   // heavy mounting plate). This retains the rust and rivet pixel detail.
   const rows=shellBraceRows(),top=0,bottom=shellEnd;
   for(const [x,w] of [[159,39],[1289,40]]){
     let cursor=top;
     for(let i=0;i<rows.length;i++){
       const start=Math.max(cursor,rows[i]),plateH=Math.min(40,bottom-start);
       const y0=[43,235,425,634,814][i%5],nativeH=96;
       let yy=cursor,seg=0;
       while(yy<start){
         const len=Math.min(nativeH,start-yy);
         if(seg%2===0)g.drawImage(img,x,y0,w,len,x,yy,w,len);
         else{g.save();g.translate(0,yy+len);g.scale(1,-1);g.drawImage(img,x,y0+nativeH-len,w,len,x,0,w,len);g.restore();}
         yy+=len;seg++;
       }
       if(plateH>0){
         const sourcePlate=i===0?0:[187,370,575,765,913][(i-1)%5];
         g.drawImage(img,x,sourcePlate,w,plateH,x,start,w,plateH);
       }
       cursor=start+Math.max(0,plateH);
     }
     while(cursor<bottom){const n=Math.min(96,bottom-cursor);g.drawImage(img,x,814,w,n,x,cursor,w,n);cursor+=n;}
     // Exact unchanged foundation joins the continuous exterior.
     g.drawImage(img,x,shellBottom,w,baseH-shellBottom,x,shellEnd,w,H-shellEnd);
   }
 }
 function base(g){
   if(baseDirty){
     const b=baseArt.getContext('2d');b.imageSmoothingEnabled=false;
     R(b,0,0,W,H,'#141b13');
     {
       b.drawImage(img,0,0,W,productY,0,0,W,productY);
       productRoom(b);
       b.drawImage(img,0,productY,W,795-productY,0,productY+productH,W,795-productY);
       coreRoom(b);
       b.drawImage(img,0,795,W,sourceFoundation-795,0,coreY+coreH,W,sourceFoundation-795);
       // Replace only the authored left capsule overlay. The rest of the original atlas stays intact.
       b.drawImage(testerOne,caps[0].x,caps[0].y,caps[0].w,caps[0].h);
       b.drawImage(img,0,sourceFoundation,W,baseH-sourceFoundation,0,sourceFoundation+extension,W,baseH-sourceFoundation);
       // Continue the outer pipes, elevator shaft, structural columns and beam.
       // Technical floor uses a normal 202px bay, rather than a stretched copy of beta.
       for(const [y,h] of [[foundation,promoH],[techY,techH]]){
         b.drawImage(img,0,612,W,183,0,y,W,h);
         R(b,330,y+10,951,h-32,'#131a13');
       }
       // Both current bays are painted together with one fixed coordinate system.
       b.drawImage(mediaArt,0,246,1672,456,330,foundation+10,951*1672/2508,promoH-32);
       b.drawImage(promoExtension,0,246,836,456,330+951*1672/2508,foundation+10,951*836/2508,promoH-32);
       // Tech: tile only steel wall texture (no screens); actual rack artwork,
       // layered casings, ventilation ducts, and independent green LED strips.
       const y=techY;
       for(let x=330;x<1280;x+=95){
         b.drawImage(img,895,252,31,53,x,y+10,Math.min(95,1281-x),techH-32);
       }
       R(b,330,y+10,951,techH-32,'#10181065');
       R(b,330,y+15,951,7,'#322c22');
       R(b,330,y+17,951,2,'#907458');
       for(let x=348;x<1270;x+=32)R(b,x,y+15,3,7,'#171911');
       for(const r of techRacks){
         const sx=r.x,sy=y+27,sw=r.w,sh=techH-55;
         // Copied rack casings are only stretched a little, retaining the worn
         // brown/steel palette and metal door texture from the original art.
         R(b,sx-4,sy-3,sw+8,sh+7,'#131711');
         R(b,sx-2,sy-2,sw+4,sh+4,'#615541');
         b.drawImage(img,...r.src,sx,sy,sw,sh);
         R(b,sx+3,sy+4,sw-6,sh-8,'#17201479');
         // Segmented server bays and status panels. No radar or duplicated maps.
         R(b,sx+6,sy+3,sw-12,7,'#1b281c');
         R(b,sx+8,sy+5,sw-16,2,'#466048');
         for(let j=0;j<7;j++){
           const yy=sy+13+j*18;
           R(b,sx+7,yy,sw-14,13,'#232a20');
           R(b,sx+8,yy+1,sw-16,1,'#686d53');
           R(b,sx+8,yy+11,sw-16,1,'#090d09');
           for(let k=0;k<6;k++)R(b,sx+12+k*5,yy+4,3,5,'#111613');
           R(b,sx+sw-23,yy+3,15,7,'#121a14');
           R(b,sx+sw-21,yy+5,3,3,'#476645');R(b,sx+sw-15,yy+5,3,3,'#314b32');
         }
         R(b,sx+3,sy+sh-5,sw-6,4,'#13160f');
       }
       // Cable trunks suspended in front of wall texture, with clamp details.
       for(const xx of [456,584,708,834,959,1086,1213]){
         R(b,xx,y+12,7,techH-28,'#171a13');R(b,xx+2,y+12,2,techH-28,'#64492f');
         for(let k=0;k<4;k++)R(b,xx-2,y+34+k*32,10,3,'#534839');
       }
       // Right-side additional switchboard equipment from the archive (not radar).
       b.drawImage(img,1191,906,65,51,1219,y+techH-78,62,54);
       // Edge columns and separating beam are kept above the interiors.
       for(const [yy,h] of [[foundation,promoH],[techY,techH]]){
         b.drawImage(img,0,612,W,12,0,yy,W,10);
         b.drawImage(img,0,783,W,12,0,yy+h-22,W,22);
       }
     }
     paintPerimeter(b);
     baseDirty=false;
   }
   g.drawImage(baseArt,0,0);
 }
 function glass(g,c,t,st){
   const [x,y,w,h]=c.glass;const light=palette[st]||palette.unknown;
   const active=!['offline','unknown'].includes(st),speed=st==='working'?2.2:1;
   const tick=t*speed;
   g.save();g.beginPath();g.rect(x+3,y+3,w-6,h-6);g.clip();
   if(active){
     // Slight submerged drift; independent glass frame remains stationary.
     const bob=Math.round(Math.sin(tick*.8+c.variant)*2);
     g.drawImage(baseArt,x,y,w,h,x,y+bob,w,h);
   }
   if(!active)R(g,x,y,w,h,'#13201780');
   if(st==='error'||st==='blocked')R(g,x,y,w,h,Math.sin(t*.9)>.2?'#9b291b35':'#7c281c15');
   else if(st==='review')R(g,x,y,w,h,'#bb923628');
   if(active)for(let i=0;i<25;i++){
     let bx=x+7+(i*29+c.variant*11)%(w-14),by=y+h-5-((i*19+tick*(5+i%4)+50000)%(h-8));
     R(g,bx,by,i%4===0?3:2,2,i%3===0?'#c7e89baf':'#6cab6090');
   }
   // Refraction line and small status LED outside the creature.
   R(g,x+5,y+3,2,h-6,'#ccffc431');R(g,x+w-5,y+3,2,h-6,'#aaefad37');
   g.restore();
   R(g,c.x+9,c.y+66,9,26,'#211c13');R(g,c.x+11,c.y+68,5,22,light);
   R(g,c.x+c.w-18,c.y+66,9,26,'#211c13');R(g,c.x+c.w-16,c.y+68,5,22,light);
   if(st==='working'||st==='error'){g.save();g.globalAlpha=.15+.15*Math.sin(tick*2);R(g,x,y,w,h,light);g.restore()}
 }
 // Pixel CRT motifs, particles, environmental machinery and decorative beta NPCs.
 // These are fictional visuals, not actual metrics, workers, actions or sessions.
 const mod=(a,b)=>((a%b)+b)%b;
 const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 function box(g,x,y,w,h,body){
   g.save();g.beginPath();g.rect(x,y,w,h);g.clip();body();g.restore();
 }
 function screen(g,x,y,w,h,t,mode='trace',tone='green',phase=0){
   const green=tone!=='amber',bg=green?'#102812':'#2e2112',ink=green?'#5c9851':'#a97832',bright=green?'#b4e395':'#ffce70';
   const tick=t+phase,l=x+3,r=x+w-3,top=y+3,bot=y+h-3,gh=Math.max(2,h-9);
   box(g,x,y,w,h,()=>{
     // Retain original glass and bezel; replace only the very interior pixels.
     g.globalAlpha=.78;R(g,x,y,w,h,bg);g.globalAlpha=1;
     g.globalAlpha=.18;
     for(let yy=y+3;yy<y+h;yy+=8)R(g,x,yy,w,1,ink);
     for(let xx=x+4;xx<x+w;xx+=12)R(g,xx,y,1,h,ink);
     g.globalAlpha=.9;
     if(mode==='bars'){
       const n=Math.max(3,Math.floor(w/9)),bw=(r-l)/n;
       for(let j=0;j<n;j++){
         const hh=Math.round((.23+.72*(.5+.5*Math.sin(tick*(.7+j*.04)+j*1.41)))*gh);
         R(g,l+j*bw,bot-hh,bw-2,hh,j%4===0?bright:ink);
       }
     }else if(mode==='terminal'){
       const step=Math.max(4,Math.min(8,Math.floor(h/5))),scroll=Math.floor(tick*.9);
       for(let yy=top,j=0;yy<bot;yy+=step,j++){
         const row=scroll+j+11;let xx=l+Math.floor(hash(row)*5);
         while(xx<r-4){const len=Math.min(r-xx,3+Math.floor(hash(row*15+xx)*15));R(g,xx,yy,len,2,hash(row+xx)>.8?bright:ink);xx+=len+3}
       }
       if(Math.floor(tick*1.4)%2===0)R(g,l+mod(Math.floor(tick*9),Math.max(1,w-13)),bot-4,4,3,bright);
     }else{
       // Integer-stepped trace in glass, rather than anti-aliased graphs on walls.
       let py=null;const step=Math.max(2,Math.floor(w/37));
       for(let xx=l;xx<r;xx+=step){
         const u=(xx-l)*.105-tick*(mode==='wave'?.92:.43);
         const wave=mode==='wave'?Math.sin(u*2.7)*.65+Math.cos(u*.84)*.3:Math.sin(u)*.54+Math.sin(u*2.53)*.29+Math.sin(u*5.2)*.13;
         const yy=Math.round(y+h*.52+wave*gh*.36);
         R(g,xx,yy,step,2,bright);if(py!==null)R(g,xx,Math.min(yy,py),1,Math.abs(yy-py)+1,bright);py=yy;
       }
     }
     // Slow refresh beam and a rare one-line displacement: not full-screen flicker.
     g.globalAlpha=.17+.07*Math.sin(tick*2);R(g,x,y+mod(tick*11,h),w,2,bright);g.globalAlpha=.13;
     for(let yy=y;yy<y+h;yy+=4)R(g,x,yy,w,1,'#060d06');
     g.globalAlpha=1;
     const glitch=mod(tick,13.4);
     if(glitch>12.8&&glitch<13.02){const yy=y+2+Math.floor(hash(Math.floor(tick/13.4)+phase)*Math.max(1,h-6));R(g,l,yy,w*.74,2,bright);R(g,x+w*.42,yy+3,w*.47,1,ink)}
   });
 }
 function softLamp(g,x,y,w,t,phase=0){
   // Isolated and gentle intensity changes keep the amber/green lighting in-place.
   const tick=t+phase,pulse=.11+.07*Math.sin(tick*1.7),dip=mod(tick,8.7)>8.42;
   g.save();g.globalAlpha=dip?.33:pulse;R(g,x,y,w,3,dip?'#453a28':'#f8eab0');
   if(!dip){g.globalAlpha=pulse*.35;R(g,x-4,y+3,w+8,3,'#d0c77b')}
   g.restore();
 }
 function bubbleTube(g,x,y,w,h,t,phase=0,n=12){
   box(g,x,y,w,h,()=>{
     for(let i=0;i<n;i++){
       const size=i%5===0?3:2,xx=x+2+mod(i*13+phase*7+Math.sin(t*.56+i)*2,w-4),yy=y+h-3-mod(i*19+(t+phase)*(6+i%4),Math.max(2,h-5));
       R(g,xx,yy,size,1,i%4===0?'#ebffb7bd':'#b1eb8390');
       if(size===3)R(g,xx,yy+1,1,2,'#b1eb835d');
     }
   });
 }
 function tinyFan(g,cx,cy,r,t){
   // A dim rotor behind the existing grate: do not paint the grille or wall.
   g.save();g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.clip();
   g.globalAlpha=.65;
   for(let j=0;j<4;j++){
     const a=t*.46+j*Math.PI/2;
     for(let n=3;n<r;n+=2){const angle=a+n*.045;R(g,cx+Math.cos(angle)*n-1,cy+Math.sin(angle)*n-1,3,3,'#8b8b68')}
   }
   g.globalAlpha=.85;for(let yy=cy-r;yy<cy+r;yy+=4)R(g,cx-r,yy,r*2,2,'#171b15');
   g.restore();
 }
 function dashboardAmbient(g,t){
   screen(g,525,64,92,72,t,'trace','amber',1.8);
   screen(g,850,64,91,71,t,'bars','amber',2.4);
   for(const [x,y,w,h,mode,phase] of [[429,81,27,19,'terminal',1.1],[470,81,29,19,'trace',3.3],[429,116,27,18,'trace',.7],[470,116,29,18,'terminal',5.8],[967,81,29,18,'wave',2.7],[1008,81,28,19,'terminal',5.2],[967,116,29,18,'terminal',1.8],[1008,116,28,18,'wave',3.6]])screen(g,x,y,w,h,t,mode,'green',phase);
   // The map stays intact beneath a moving sweep and occasional displaced pixels.
   box(g,642,62,180,77,()=>{
     const scan=mod(t*10,178);R(g,642+scan,63,2,74,'#b6f39542');
     const c=mod(t+6.5,17.1);if(c>16.6&&c<16.82){R(g,659,90,120,2,'#e1ffb471');R(g,685,113,97,1,'#a8e76d89')}
   });
   tinyFan(g,1146,79,17,t);
 }
 // A small original, pixel-dithered sculptural neural specimen. Muted mineral
 // colours and a stylized brain shape avoid gore. Only this sprite, its cables,
 // liquid bubbles and housing LEDs animate; never any invented work status.
 const brainArt=document.createElement('canvas');brainArt.width=49;brainArt.height=34;
 function makeBrain(){
   const b=brainArt.getContext('2d');b.imageSmoothingEnabled=false;
   // Two gently lobed hemispheres share a rounded, organic silhouette.
   const hemi=[[12,14,11,11],[12,7,7,6],[19,8,7,7],[9,17,7,8],[16,23,9,6],[20,19,6,9]];
   const lobes=[...hemi,...hemi.map(([cx,cy,rx,ry])=>[48-cx,cy,rx,ry]),[24,27,4,5]];
   const interior=(x,y)=>(lobes.some(([cx,cy,rx,ry])=>((x-cx)/rx)**2+((y-cy)/ry)**2<=.98));
   const tones=['#4b5340','#5b604a','#6b6f56','#83856b','#999b7c','#aca98d','#c3bd98'];
   for(let yy=0;yy<34;yy++)for(let xx=0;xx<49;xx++){
     if(!interior(xx,yy))continue;
     const rim=!interior(xx-1,yy)||!interior(xx+1,yy)||!interior(xx,yy-1)||!interior(xx,yy+1);
     if(rim){R(b,xx,yy,1,1,'#394735');continue}
     const cx=xx<24?13:35,d=Math.hypot((xx-cx)/12,(yy-14)/15);
     const level=Math.round(5-d*2.7+Math.sin(xx*.32+yy*.43)*.45+hash(xx*137+yy*17)*.9-(yy>24?1:0));
     R(b,xx,yy,1,1,tones[Math.max(0,Math.min(tones.length-1,level))]);
   }
   function crease(points,ink='#5d6850',glint='#b9b594'){
     for(let j=1;j<points.length;j++){
       const [ax,ay]=points[j-1],[bx,by]=points[j],n=Math.max(1,Math.abs(bx-ax),Math.abs(by-ay));
       for(let i=0;i<=n;i++){
         const x=Math.round(ax+(bx-ax)*i/n),y=Math.round(ay+(by-ay)*i/n);
         if(interior(x,y)&&interior(x,y+1)){R(b,x,y,1,1,ink);R(b,x,y+1,1,1,glint)}
       }
     }
   }
   // The winding gyri are deliberately drawn as pixel paths rather than
   // random texture: the form remains recognizable at 680px detail scale.
   const folds=[
     [[8,6],[11,6],[14,8],[14,10],[11,12],[9,12],[8,14],[10,16],[13,16]],
     [[17,4],[19,6],[18,9],[20,11],[19,13],[15,14],[14,17],[16,19],[19,19]],
     [[4,17],[7,19],[10,19],[11,22],[10,24],[13,26],[16,25],[18,23],[21,24]],
     [[22,15],[20,17],[20,20],[17,21],[16,23]],
     [[23,3],[24,5],[23,9],[24,12],[23,15],[24,18],[23,21],[24,24],[24,27]]
   ];
   for(let k=0;k<folds.length;k++){
     crease(folds[k],k===4?'#4b5c42':'#5d6850');
     if(k<4)crease(folds[k].map(([x,y])=>[48-x,y+(k===1?1:0)]));
   }
   // Suspended stem and small highlight edges add dimension without blood.
   R(b,23,28,3,4,'#68725a');R(b,24,31,2,2,'#44553c');R(b,23,28,1,3,'#b3b491');
 }
 makeBrain();
 function wire(g,points,shade='#26332a',light='#9f9970',width=3){
   // Integer steps preserve thin pixel-art cables and the original room scale.
   for(let j=1;j<points.length;j++){
     const [ax,ay]=points[j-1],[bx,by]=points[j],n=Math.max(1,Math.abs(bx-ax),Math.abs(by-ay));
     for(let i=0;i<=n;i++){
       const x=Math.round(ax+(bx-ax)*i/n),y=Math.round(ay+(by-ay)*i/n);
       R(g,x-1,y-1,width,width,shade);R(g,x,y-1,1,1,light);
     }
   }
 }
 function productVessel(g,t){
   const x=477,y=productY+77,w=56,h=50,bob=Math.round(Math.sin(t*.66)*2.5);
   box(g,x,y,w,h,()=>{
     // Preserve the original tank's stained glass and green reflections.
     R(g,x,y,w,h,'#142d1cda');
     for(let j=0;j<h;j++){const a=.06+.06*Math.sin((j/h)*Math.PI*2);g.save();g.globalAlpha=Math.max(0,a);R(g,x+1,y+j,w-2,1,'#84bc62');g.restore()}
     R(g,x+3,y+1,2,h-2,'#b3efa85c');R(g,x+w-5,y+2,1,h-4,'#b2e58376');
     // Suspended power and sensory leads behind the mineral-coloured brain.
     wire(g,[[x+9,y-1],[x+9,y+8],[x+15,y+12+bob],[x+16,y+18+bob]],'#142419','#72915c');
     wire(g,[[x+46,y-1],[x+45,y+8],[x+41,y+14+bob],[x+39,y+19+bob]],'#17251b','#89906d');
     const by=y+8+bob;
     g.imageSmoothingEnabled=false;g.drawImage(brainArt,x+4,by);
     // Three slender branching cables curl across or around the brain and
     // end on its casing; the wire endpoints follow the slow bobbing motion.
     wire(g,[[x+6,y-1],[x+6,by+5],[x+10,by+8],[x+14,by+8],[x+17,by+13]],'#526149','#b5aa7d',2);
     wire(g,[[x+49,y-1],[x+50,by+8],[x+46,by+11],[x+42,by+13]],'#52634b','#a1a378',2);
     wire(g,[[x+13,y+h],[x+13,by+30],[x+18,by+25]],'#4d6048','#a7b48a',2);
     wire(g,[[x+43,y+h],[x+43,by+30],[x+37,by+26],[x+34,by+22]],'#4c5d46','#b7b28d',2);
     for(const [xx,yy] of [[17,13],[42,13],[18,25],[34,22]]){R(g,x+xx-1,by+yy-1,3,3,'#566d43');R(g,x+xx,by+yy-1,2,1,'#d7e6a1')}
     // Rising microbubbles, reflected glass strip, and an occasional glint.
     for(let i=0;i<11;i++){
       const xx=x+2+mod(i*13+Math.sin(i+t*.57)*2,w-5),yy=y+h-3-mod(i*19+t*(4+i%3),h-5);
       R(g,xx,yy,i%3===0?2:1,1,i%4===0?'#d9ffc2a3':'#9ed08277');
       if(i%3===0)R(g,xx,yy+1,1,1,'#afd99155');
     }
     R(g,x+3,y+2,1,h-4,'#c2ffb94b');
   });
   // Physical instrument LEDs are purely ambient and do not claim a job.
   for(const [xx,yy,ph] of [[505,productY+61,.1],[505,productY+140,1.7],[521,productY+145,3.8]]){
     g.save();g.globalAlpha=.35+.33*(.5+.5*Math.sin(t*.8+ph));R(g,xx,yy,3,3,'#d4efa1');g.restore();
   }
 }
 function productAmbient(g,t){
   // Static procedural planning schematic, with only a slow glass sweep
   // and breathing monitor LEDs. The board does not display actual work.
   const x=606,y=productY+42,w=448,h=78;
   box(g,x,y,w,h,()=>{
     const brighter='#b7d895',ink='#59835a',amber='#be9660';
     R(g,x,y,w,h,'#101f16');g.globalAlpha=.16;
     for(let xx=x+5;xx<x+w;xx+=12)R(g,xx,y,1,h,ink);
     for(let yy=y+5;yy<y+h;yy+=9)R(g,x,yy,w,1,ink);
     g.globalAlpha=1;
     const cols=[x+8,x+157,x+306],names=['ПЛАН','ПРОВЕРКА','РЕШЕНИЕ'];
     for(let k=0;k<cols.length;k++){
       const left=cols[k],tone=k===0?amber:ink;
       R(g,left,y+8,132,60,'#192a1d');
       R(g,left,y+8,132,1,tone);R(g,left,y+67,132,1,'#314734');
       R(g,left,y+22,132,1,'#4c6347');
       g.font='bold 10px monospace';g.fillStyle=k===0?'#d2aa70':'#b0c7a2';g.fillText(names[k],left+8,y+18);
       // Identical non-numeric schematic tiles indicate process stages only.
       for(let j=0;j<2;j++){
         const xx=left+9,yy=y+30+j*17;
         R(g,xx,yy,113,12,'#24392a');R(g,xx,yy,2,12,tone);
         R(g,xx+9,yy+3,48+(k*11+j*7)%29,2,'#829b73');
         R(g,xx+9,yy+7,27+(j*13+k*5)%26,2,'#58795a');
         R(g,xx+98,yy+4,5,4,'#748e63');
       }
       if(k<2){const xx=left+136,yy=y+47;R(g,xx,yy,9,1,ink);R(g,xx+8,yy-3,1,7,ink)}
     }
     g.globalAlpha=.18;R(g,x+3+mod(t*11,w-9),y+3,2,h-6,brighter);g.globalAlpha=.12;
     for(let yy=y;yy<y+h;yy+=4)R(g,x,yy,w,1,'#070d08');
     g.globalAlpha=1;
   });
   // The right-hand desk terminal and small lights remain ambient.
   // Their outlines and positions are derived from the exact room crop.
   productVessel(g,t);
   screen(g,1123,productY+103,30,20,t,'terminal','green',2.4);
   screen(g,1180,productY+103,28,20,t,'trace','green',.9);
   softLamp(g,719,productY+19,50,t,.9);
   for(const [xx,ph] of [[640,1.3],[976,3.8],[1245,5.1]]){
     const alpha=.32+.27*(.5+.5*Math.sin(t*.8+ph));
     g.save();g.globalAlpha=alpha;R(g,xx,productY+143,3,3,'#d7e5a6');g.restore();
   }
 }
 function testAmbient(g,t){
   for(const [x,y,w,ph] of [[455,232,56,1.3],[701,232,54,4.2],[1000,232,54,2.4]])softLamp(g,x,y,w,t,ph);
   bubbleTube(g,348,292,47,45,t,1.2,17);
   // The little flask cabinet is part of the static illustration; sparkle only inside glass.
   for(const [x,y,w,h,ph] of [[1032,316,10,18,0],[1049,320,10,15,1],[1067,316,9,20,2],[1086,321,11,14,3],[1102,319,11,15,4],[1191,309,10,20,5],[1223,309,10,19,6],[1191,344,11,14,7],[1223,345,10,14,8]])bubbleTube(g,x,y,w,h,t,ph,3);
   const sh=mod(t,9.3);
   if(sh<.28){R(g,1023,295,95,2,'#ceff9b80');R(g,1030,297,80,2,'#93f67055')}
   for(const [x,y,p] of [[641,289,1],[689,289,2],[735,289,3],[783,289,4]])screen(g,x,y,26,17,t,'terminal','green',p);
 }
 function radar(g,t){
   const x=686,y=638,w=140,h=62,cx=x+w*.54,cy=y+h*.52,rx=48,ry=29;
   box(g,x,y,w,h,()=>{
     R(g,x,y,w,h,'#112812d9');
     g.strokeStyle='#547e46';g.lineWidth=1;
     for(const f of [.33,.66,1]){g.beginPath();g.ellipse(cx,cy,rx*f,ry*f,0,0,Math.PI*2);g.stroke()}
     R(g,x,cy,w,1,'#54974870');R(g,cx,y,1,h,'#54974870');
     const a=t*.65;
     for(let i=0;i<15;i++){
       const angle=a-i*.037,alpha=(1-i/15)*.64;
       g.globalAlpha=alpha;g.strokeStyle='#93cd72';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(angle)*rx,cy+Math.sin(angle)*ry);g.stroke();
     }
     g.globalAlpha=1;
     for(const [px,py,ph] of [[-26,15,.5],[12,-13,1.2],[32,9,2.1],[-13,-19,4.3]]){
       const b=Math.atan2(py/ry,px/rx),distance=mod(a-b,Math.PI*2);
       g.globalAlpha=.24+.76*Math.max(0,1-distance/2.1);R(g,cx+px,cy+py,3,3,'#c7ff9a');g.globalAlpha=1;
     }
   });
 }
 // Hand-detailed human laboratory sprite sheet (54×81 pixels per frame).
 // Four side-view walk frames and a back-facing, stationary console scientist.
 // These are atmosphere only, not a count of testers or live players.
 function humanLabAssistant(g,x,foot,dir,step,variant=0,standing=false,lean=0){
   const frame=standing?4:step%4;
   const height=variant===1?75:81,width=Math.round(height*54/81),bob=standing?0:step%2;
   g.save();g.translate(Math.round(x),foot-bob);
   g.fillStyle='#0b110bb0';g.beginPath();g.ellipse(0,0,standing?12:14,3,0,0,Math.PI*2);g.fill();
   g.scale(dir,1);
   // The atlas is pre-scaled to native world pixels, not dynamically blurred.
   g.imageSmoothingEnabled=false;
   g.drawImage(labSprite,frame*54,0,54,81,-Math.round(width/2)+lean,-height+lean,width,height-lean);
   g.restore();
 }
 function walkNPC(g,begin,end,foot,t,phase=0,variant=0){
   const span=end-begin,cycle=mod(t*19+phase,span*2),dir=cycle<span?1:-1;
   const x=begin+(dir===1?cycle:span*2-cycle),step=Math.floor((t+phase*.08)*4.2)%4;
   humanLabAssistant(g,x,foot,dir,step,variant);
 }
 function betaAmbient(g,t){
   radar(g,t);
   // Two humans stroll in different aisles; a third stands at the center console.
   walkNPC(g,388,633,765,t,38,0);walkNPC(g,848,1076,765,t,126,1);
   humanLabAssistant(g,735,765,1,0,0,true);
   tinyFan(g,1234,653,18,t);
 }
 function archiveAmbient(g,t){
   screen(g,999,880,30,20,t,'terminal','green',.9);
   screen(g,1056,880,28,20,t,'bars','green',2.6);
   // Small, slow reflected pulses on the two vault lamps.
   for(const [x,phase] of [[677,0],[891,2.2]]){
     const alpha=.10+.14*(.5+.5*Math.sin(t*1.8+phase));
     g.save();g.globalAlpha=alpha;R(g,x,861,7,24,'#c0f684');g.restore();
   }
   softLamp(g,371,806,49,t,.8);softLamp(g,497,806,47,t,3.8);
 }
 const promoScreens=[
  {id:'chronicler',mode:'terminal',p:[[280,418],[353,418],[354,482],[279,482]],b:[279,418,75,64]},
  {id:'editor',mode:'trace',p:[[665,410],[781,407],[781,485],[661,486],[660,454],[667,448]],b:[660,407,121,79]},
  {id:'community',mode:'wave',p:[[946,431],[1019,431],[1020,446],[1007,459],[1003,484],[946,484]],b:[946,431,74,53]},
  {id:'community',mode:'wave',p:[[1103,431],[1176,431],[1176,484],[1112,484],[1103,467]],b:[1103,431,73,53]},
  {id:'analyst',mode:'bars',p:[[1328,425],[1436,425],[1438,448],[1423,456],[1416,481],[1328,482]],b:[1328,425,110,57]},
  {id:'analyst',mode:'trace',p:[[1455,407],[1551,407],[1551,440],[1490,440],[1455,445]],b:[1455,407,96,38]},
  {id:'analyst',mode:'trace',p:[[1576,375],[1628,375],[1628,410],[1576,410]],b:[1576,375,52,35]},
  {id:'analyst',mode:'wave',p:[[1578,438],[1631,438],[1631,479],[1578,479]],b:[1578,438,53,41]},
  {id:'threads-specialist',mode:'trace',p:[[1927,423],[2016,423],[2016,477],[1927,477]],b:[1927,423,89,54]},
  {id:'audience-psychologist',mode:'wave',p:[[2330,435],[2376,435],[2376,482],[2330,482]],b:[2330,435,46,47]}
 ];
 // The artwork's original still pose is frame zero. The generated transparent
 // raster keyframes are registered at the original 400×420 crop coordinates.
 // Heads and typing claws have separate frame timing; stationary torso, chair,
 // surroundings and monitor controls never move with the sprite.
 const promoWorkers=[
   {id:'chronicler',sx:0,sy:0,dx:22,dy:245},
   {id:'editor',sx:400,sy:0,dx:438,dy:245},
   {id:'community',sx:0,sy:420,dx:854,dy:245},
   {id:'analyst',sx:400,sy:420,dx:1260,dy:245}
 ];
 function promoWorkerFrames(g,t,states){
   for(let i=0;i<promoWorkers.length;i++){
     const w=promoWorkers[i];
     // Only a live, non-expired work lease may publish a WORKING visual state.
     if(states[w.id]!=='working')continue;
     const handFrame=Math.floor(t*4.8+i*1.7)%4;
     const headFrame=Math.floor(t*.85+i*.35)%3;
     if(headFrame===1)g.drawImage(promoPose,w.sx,w.sy,400,420,w.dx,w.dy,400,420);
     if(handFrame===1||handFrame===2)g.drawImage(promoPose,w.sx+800,w.sy,400,420,w.dx,w.dy,400,420);
   }
 }
 // Decorative director patrol: no job state is inferred from walking.
 // Station lamps are the sole visible work-status signal, and pause freezes
 // the director in a neutral pose without altering editorial state.
 const promoLeadWaypoints=[140,340,750,1160,1570,2000,2380];
 function makePromoLeadRoute(points=promoLeadWaypoints,speed=72){
   const segments=[];let total=0;
   const push=(from,to,dir,duration,walking)=>{segments.push({start:total,end:total+duration,from,to,dir,walking});total+=duration};
   for(let i=1;i<points.length;i++){
     push(points[i-1],points[i],1,Math.abs(points[i]-points[i-1])/speed,true);
     if(i%2===0||i===points.length-1)push(points[i],points[i],1,i===points.length-1?2.3:3+(i%3)*.4,false);
   }
   for(let i=points.length-2;i>=0;i--){
     push(points[i+1],points[i],-1,Math.abs(points[i+1]-points[i])/speed,true);
     if(i%2===1||i===0)push(points[i],points[i],-1,i===0?2.1:3.2+(i%3)*.3,false);
   }
   return {segments,total};
 }
 const promoLeadRoute=makePromoLeadRoute();
 function promoLeadAt(t){
   const elapsed=((t%promoLeadRoute.total)+promoLeadRoute.total)%promoLeadRoute.total;
   const seg=promoLeadRoute.segments.find(s=>elapsed>=s.start&&elapsed<s.end)||promoLeadRoute.segments[0];
   const dt=elapsed-seg.start,p=dt/(seg.end-seg.start);
   return {x:seg.from+(seg.to-seg.from)*p,foot:693,dir:seg.dir,walking:seg.walking,frame:seg.walking?Math.floor(dt*5.2)%4:4};
 }
 let promoLeadClock=0,lastPromoLeadT=null;
 function promoLeadAdvance(t,paused){
   if(lastPromoLeadT!==null&&t<lastPromoLeadT)promoLeadClock=0;
   else if(lastPromoLeadT!==null&&!paused)promoLeadClock+=Math.max(0,Math.min(.25,t-lastPromoLeadT));
   lastPromoLeadT=t;
   return {...promoLeadAt(promoLeadClock),...(paused?{walking:false,frame:4}:{})};
 }
 const promoLamps=[
  {id:'chronicler',x:226,y:285},{id:'editor',x:653,y:285},{id:'community',x:1034,y:285},{id:'analyst',x:1462,y:285},
  {id:'threads-specialist',x:1873,y:286},{id:'audience-psychologist',x:2257,y:286}
 ];
 const promoLampColors={working:'#c3ffa1',ready:'#83b06a',waiting:'#d8a54e',blocked:'#e27657',idle:'#776b49',unknown:'#555749'};
 function promoLamp(g,x,y,st){
   const color=promoLampColors[st]||promoLampColors.unknown;
   R(g,x-10,y-5,20,13,'#24221a');R(g,x-8,y-4,16,10,color);R(g,x-5,y-3,10,3,st==='working'?'#ebffd0':color);
   R(g,x-5,y+6,10,3,'#45412b');
 }
 function drawPromoLeader(g,t,states){
   const l=promoLeadAdvance(t,states.__promotionPaused===true||states.__promotionMotionOff===true);
   g.save();g.translate(Math.round(l.x),l.foot);g.scale(l.dir,1);
   // Subtle ground contact underneath the actual foreground sprite.
   g.globalAlpha=.35;g.fillStyle='#111510';g.beginPath();g.ellipse(0,-2,45,6,0,0,Math.PI*2);g.fill();g.globalAlpha=1;
   // Five-frame woman researcher atlas matched to the existing lab sprite.
   // Keep the director route, stop frame, baseline and status badge.
   g.imageSmoothingEnabled=false;g.drawImage(promoLeaderHuman,l.frame*54,0,54,81,-85,-255,170,255);
   // A steady miniature badge is read from the genuine director lease.
   const st=states['promotion-lead']||'unknown';R(g,21,-176,9,7,'#24221a');R(g,23,-174,5,4,promoLampColors[st]||promoLampColors.unknown);g.restore();
 }
 function promoAmbient(g,t,states){
   g.save();g.translate(330,foundation+10);g.scale(951/2508,(promoH-32)/456);g.translate(0,-246);
   // Polygon clips keep decorative monitor signals inside screen glass.
   for(let i=0;i<promoScreens.length;i++){
     const s=promoScreens[i],st=states[s.id]||'unknown';g.save();g.beginPath();s.p.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
     screen(g,...s.b,t,s.mode,s.id==='editor'||st==='waiting'?'amber':'green',i*.93);g.restore();
   }
   promoWorkerFrames(g,t,states);
   for(const lamp of promoLamps)promoLamp(g,lamp.x,lamp.y,states[lamp.id]||'unknown');
   drawPromoLeader(g,t,states);
   g.restore();
 }
 function techAmbient(g,t){
   for(let k=0;k<techRacks.length;k++){
     const r=techRacks[k],sy=techY+27;
     for(let j=0;j<7;j++){
       const yy=sy+13+j*18;
       // Independent deterministic blinking intervals simulate only equipment ambience.
       for(let l=0;l<2;l++){
         const seed=k*131+j*19+l*7,n=Math.floor(t*(1.15+hash(seed)*1.3)+hash(seed+37)*12);
         const active=hash(seed+n*211)>.44;
         R(g,r.x+r.w-21+l*6,yy+5,3,3,active?(hash(seed+n)>.7?'#d3f0aa':'#83c76c'):'#31492e');
         if(active){g.save();g.globalAlpha=.12;R(g,r.x+r.w-22+l*6,yy+4,5,5,'#a7f78b');g.restore()}
       }
     }
   }
 }
 function compose(t,states={},crop=null){
   const g=world.getContext('2d');g.imageSmoothingEnabled=false;base(g);
   {
     dashboardAmbient(g,t);productAmbient(g,t);
     // Original effect coordinates are local to the original source art.
     g.save();g.translate(0,productH);testAmbient(g,t);betaAmbient(g,t);g.restore();
     if(!crop||crop.y<coreY+coreH&&crop.y+crop.h>coreY)coreAmbient(g,t,states);
     g.save();g.translate(0,productH+coreH);archiveAmbient(g,t);g.restore();
     promoAmbient(g,t,states);techAmbient(g,t);
   }
   for(let c of caps)glass(g,c,t,states[c.id]||'unknown');
   // Drainage stream, dust motes and intermittent luminous pipes are ambient.
   for(let x of [381,731,1083])for(let i=0;i<22;i++){
     R(g,x-12+(i*7)%26,1024+extension+((i*13+t*16)%54),2,4,i%3===0?'#d3ffaab0':'#7fbf5070')
   }
   for(let i=0;i<36;i++){let x=(i*41+Math.round(t*8))%W,y=1053+extension+(i*7)%29;R(g,x,y,3+i%8,1,'#a3d94965')}
   for(let i=0;i<15;i++){let x=194+(i*79)%1041,y=60+(i*57+t*3)%(900+productH+coreH);R(g,x,y,1,2,'#d0bf8b55')}
   return world;
 }
 function draw(canvas,v,t,states){
   if(!prepareCanvas(canvas,v.w,v.h))return false;
   let g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(compose(t,states,v),v.x,v.y,v.w,v.h,0,0,v.w,v.h);return true;
 }
 function portrait(canvas,c,t,st){
   // A genuine zoomed view of this specimen's own image and live status layers.
   const crop={x:c.x-40,y:c.y-12,w:c.w+80,h:c.h+32};
   if(!prepareCanvas(canvas,crop.w*2,crop.h*2))return false;
   let g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
   const temp=compose(t,Object.fromEntries(caps.map(a=>[a.id,a.id===c.id?st:'unknown'])),crop);
   g.drawImage(temp,crop.x,crop.y,crop.w,crop.h,0,0,canvas.width,canvas.height);return true;
 }
 // A durable editorial result is not proof of a running task. A role animates
 // only when the server has a currently live lease, rechecked on every frame.
 function promotionRoles(board,now=Date.now()){
   if(board?.emergencyPaused)return (board.roles||[]).map(r=>({...r,status:'idle',result:'Аварийная пауза продвижения'}));
   const active=new Map((board?.activeRoles||[]).filter(r=>Date.parse(r.expiresAt)>now).map(r=>[r.id,r]));
   return (board?.roles||[]).map(r=>{
     const live=active.get(r.id);
     return live?{...r,status:'working',result:live.task,activeUntil:live.expiresAt}:r.status==='working'?{...r,status:'idle',result:'Нет подтверждённой активной стадии'}:r;
   });
 }
 function promotionStates(board,now=Date.now()){return {...Object.fromEntries(promotionRoles(board,now).map(r=>[r.id,r.status])),__promotionPaused:board?.emergencyPaused===true}}
 return {W,H,floors,caps,draw,portrait,coreMotion,coreHeartGeometry,shellPlans,shellNativeSpans,shellBraceRows,paintPerimeter,promotionRoles,promotionStates,promoLeadAt,promoLeadAdvance,promoLeadCycle:promoLeadRoute.total};
})();
