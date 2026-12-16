/* ===================== v9: elite diving — swim where you look, bubble dash, marine snow, ring trail, and the Coral Core inside the world ===================== */
GAMES.reef={n:'Coral Core',ic:'star',d:'Dive through the whirlpool into the flooded heart of the planet! Swim where you look, grab glowing pearls, burst through bubble rings for extra time, and dodge the jellyfish.',unit:'pearls',goals:[10,18,26]};
{const oc=CAMP.find(c=>c.id==='ocean');if(oc&&!oc.games.includes('reef'))oc.games.push('reef')}
describePocket=(f0=>function(ci,gi){const D=f0(ci,gi);if(D.pocket==='reef'){D.R=17;D.b=Object.assign({},D.b,{seaOff:.32,lava:false,seaGlow:0});D.style='rolling';D.ampK=.9;D.name='Coral Core'}return D})(describePocket);
/* the reef portal sits at the bottom of the deepest trench, as a glowing whirlpool */
buildPortals=(f0=>function(w){f0(w);try{const i=w.portals.findIndex(p=>p.t==='reef');if(i<0||!w.T.deep)return;const P=w.portals[i],T=w.T,r=rng(w.D.seed^0xC0DE);let best=null,bd=0;
    for(let k=0;k<900;k++){const d=randDir(r),dp=T.seaR-T.H(d);if(dp>bd&&(!w.sl||!w.sl.chest||w.sl.chest.dir.angleTo(d)*w.R>6)){bd=dp;best=d}}if(!best||bd<3)return;
    const h=T.H(best);P.dir=best;place(P.g,best,h);P.ipos=best.clone().multiplyScalar(h+1.2);P.deep=1;
    const vt=new G.Group();P.g.add(vt);for(let k=0;k<4;k++){const m=new G.Mesh(new G.TorusGeometry(1.2+k*.55,.07,6,40),new G.MeshBasicMaterial({color:k%2?'#5ff6ff':'#ffffff',transparent:true,opacity:.55-k*.1,blending:G.AdditiveBlending,depthWrite:false}));m.rotation.x=Math.PI/2;m.position.y=.3+k*.35;vt.add(m)}P.vortex=vt;
    const gl=glowSprite('#5ff6ff',6,.55);gl.position.y=1.2;P.g.add(gl);w.poi.push({n:'Coral Core whirlpool',ic:'play',o:P.g,c:'#5ff6ff'})}catch(e){console.warn(e)}})(buildPortals);
animPortals=(f0=>function(dt){f0(dt);W.portals.forEach(p=>{if(p.vortex){p.vortex.rotation.y+=dt*2.2;p.vortex.children.forEach((m,k)=>{m.scale.setScalar(1+Math.sin(clock*2+k)*.06)});if(Math.random()<dt*8)puff(p.g.position.clone().addScaledVector(p.dir,.5+Math.random()*2),'#dff6ff',1,1.2,.2,1)}})})(animPortals);
/* underwater interaction reach: the whirlpool can be used from a little above it */
/* ---- marine snow + caustic shimmer around the camera when under water ---- */
const MSN={pts:null,pos:null,n:260};
function marineSnow(dt){const k=DV.uwK;if(!MSN.pts){const g=new G.BufferGeometry(),pos=new Float32Array(MSN.n*3);for(let i=0;i<MSN.n*3;i++)pos[i]=(Math.random()-.5)*18;g.setAttribute('position',new G.BufferAttribute(pos,3));
    MSN.pts=new G.Points(g,new G.PointsMaterial({size:.09,color:'#e8fbff',transparent:true,opacity:0,depthWrite:false,sizeAttenuation:true}));MSN.pts.frustumCulled=false;scene.add(MSN.pts);MSN.pos=pos}
  MSN.pts.material.opacity=k*.7;MSN.pts.visible=k>.02;if(!MSN.pts.visible)return;const c=camera.position,a=MSN.pos,up=c.clone().normalize();
  for(let i=0;i<MSN.n;i++){let x=a[i*3]-up.x*dt*.15,y=a[i*3+1]-up.y*dt*.15,z=a[i*3+2]-up.z*dt*.15;x+=Math.sin(clock*.5+i)*dt*.05;if(x<-9)x+=18;if(x>9)x-=18;if(y<-9)y+=18;if(y>9)y-=18;if(z<-9)z+=18;if(z>9)z-=18;a[i*3]=x;a[i*3+1]=y;a[i*3+2]=z}
  MSN.pts.position.copy(c);MSN.pts.geometry.attributes.position.needsUpdate=true}
/* ---- swimming feel: dolphin dash with a bubble burst, kick bubbles, a whoosh ---- */
updatePlayer=(f0=>function(dt,ctl){const p=PL,was=p.dashT;const r=f0.apply(this,arguments);if(p.uw){if(p.dashT>0&&!(was>0)){for(let i=0;i<14;i++)puff(p.pos.clone().addScaledVector(p.face,-.6),'#e8fbff',1,3,.22,.9);nz(.35,.08,'bandpass',900,300,1);tone(300,700,.2,.03,'sine')}
    const sp=p.vel.length();if(sp>4&&Math.random()<dt*10)puff(p.pos.clone().addScaledVector(p.face,-.5).addScaledVector(p.pos.clone().normalize(),.4),'#e8fbff',1,1,.16,.8)}return r})(updatePlayer);
/* ---- ring trail: 8 bubble rings snake through the reef; swim through all of them before they pop ---- */
function ringTrail(w){const T=w.T,R=w.R,sea=T.seaR,r=rng((w.D.seed||1)^0x71A1);let start=null;for(let k=0;k<400&&!start;k++){const d=randDir(r);if(sea-T.H(d)>3.2&&(!w.sl.chest||w.sl.chest.dir.angleTo(d)*R>5))start=d}if(!start)return;
  const ax=randDir(r).cross(start).normalize(),rings=[];let d=start.clone();
  for(let i=0;i<8;i++){d=d.clone().applyAxisAngle(ax,2.6/R).applyAxisAngle(d,(r()-.5)*.6).normalize();const fl=T.H(d),dp=sea-fl;const h=dp>2.2?fl+1+r()*(dp-1.8):sea-1.1;const g=new G.Group();
    const m=new G.Mesh(new G.TorusGeometry(1,.09,8,32),new G.MeshStandardMaterial({color:'#bff8ff',transparent:true,opacity:.75,emissive:'#5ff6ff',emissiveIntensity:.6,metalness:.2,roughness:.1}));g.add(m);
    for(let k=0;k<10;k++){const b=new G.Mesh(new G.SphereGeometry(.09,8,6),m.material);b.position.set(Math.cos(k/10*TAU),Math.sin(k/10*TAU),0);g.add(b)}
    const nd=d.clone().applyAxisAngle(ax,1/R);place(g,d,h,toward(d,nd));w.sl.g.add(g);rings.push({g,m,pos:d.clone().multiplyScalar(h),done:false})}
  w.sl.trail={rings,i:0,t:0,on:false,done:!!(S.trails&&S.trails[w.D.ci])};rings[0].m.material=rings[0].m.material.clone();if(w.sl.trail.done)rings.forEach(x=>x.g.visible=false)}
function trailStep(dt){const sl=W.sl;if(!sl||!sl.trail||sl.trail.done)return;const tr=sl.trail,p=PL;tr.rings.forEach((x,i)=>{x.g.rotation.z+=dt*(i===tr.i?2.5:.5);const s=i===tr.i?1+Math.sin(clock*6)*.08:1;x.g.scale.setScalar(x.done?0.001:s)});
  if(tr.on){tr.t-=dt;if(tr.t<=0){tr.on=false;tr.i=0;tr.rings.forEach(x=>{x.done=false});toast('The bubble rings reset. Try again!');tone(400,200,.3,.04,'triangle')}}
  const x=tr.rings[tr.i];if(p.uw&&x&&p.pos.distanceTo(x.pos)<1.3){x.done=true;tr.i++;tr.on=true;tr.t=8;const n=tr.i;bell(700+n*90,.05);tone(500+n*70,1200+n*90,.15,.04,'sine');puff(x.pos,'#bff8ff',16,4,.3,.7);buzz(10);
    if(tr.i>=tr.rings.length){tr.done=true;S.trails=S.trails||{};S.trails[W.D.ci]=1;S.gems+=20;SFX.win&&SFX.win();showCard({icon:'star',col:'#5ff6ff',kicker:'Ring trail',title:'Bubble rider!',body:'You swam through every bubble ring. <b>+20 gems</b>!'});save();setHUD()}else floatTxt(n+'/'+tr.rings.length,'#bff8ff',x.pos.clone().addScaledVector(x.pos.clone().normalize(),1.2))}}
seaLife=(f0=>function(w){f0(w);try{const P=(w.portals||[]).find(p=>p.deep),ch=w.sl&&w.sl.chest;if(P&&ch&&ch.dir.angleTo(P.dir)*w.R<6){const T=w.T,r=rng(w.D.seed^0xC4E5);let best=null,bd=0;for(let k=0;k<700;k++){const d=randDir(r),dp=T.seaR-T.H(d);if(dp>bd&&d.angleTo(P.dir)*w.R>9){bd=dp;best=d}}if(best){ch.dir=best;place(ch.g,best,T.H(best)-.05,toward(best,offDir(best,1,.1)))}}
  if(w.T.deep&&!w.D.pocket)ringTrail(w)}catch(e){console.warn(e)}})(seaLife);
npcStep=(f0=>function(dt){f0(dt);try{marineSnow(dt);trailStep(dt)}catch(e){}})(npcStep);
/* ---- the Coral Core: a flooded inner world ---- */
MG.reef=w=>{const T=w.T,R=w.R,c=w.gd,sea=T.seaR,r=rng(w.D.seed^0xBEEF);T.deep=1;try{seaLife(w);const sl=w.sl;if(sl){if(sl.chest){sl.g.remove(sl.chest.g);w.poi=w.poi.filter(q=>q.o!==sl.chest.g);sl.chest=null}sl.clams.forEach(cl=>sl.g.remove(cl.g));sl.clams=[];if(sl.trail){sl.trail.rings.forEach(x=>sl.g.remove(x.g));sl.trail=null}}}catch(e){}T.deep=0;
  const spotIn=()=>{for(let k=0;k<60;k++){const d=offDir(c,r()*TAU,(1+r()*R*.85)/R),fl=T.H(d);if(sea-fl>1.6)return{d,h:fl+.9+r()*(sea-fl-1.8)}}const d=randDir(r);return{d,h:(T.H(d)+sea)/2}};
  const pm=mS('#fff4fb',{emissive:'#ffd1ff',emissiveIntensity:.7,metalness:.4,roughness:.05}),gm=mS('#ffe066',{emissive:'#ffb020',emissiveIntensity:.9,metalness:.6,roughness:.1});
  const pearls=[];const mkP=(gold)=>{const g=new G.Group();g.add(new G.Mesh(new G.SphereGeometry(gold?.32:.24,16,12),gold?gm:pm),glowSprite(gold?'#ffe066':'#ffd1ff',gold?2.4:1.7,.75));w.group.add(g);const o={g,gold,cd:0};pearls.push(o);return o};
  const putP=o=>{const s=spotIn();o.pos=s.d.clone().multiplyScalar(s.h);o.g.position.copy(o.pos);o.g.visible=true};
  for(let i=0;i<11;i++)putP(mkP(i===0));
  const rings=[];for(let i=0;i<4;i++){const s=spotIn(),g=new G.Group(),m=new G.Mesh(new G.TorusGeometry(1.2,.1,8,32),mS('#bff8ff',{emissive:'#5ff6ff',emissiveIntensity:.7,transparent:true,opacity:.8}));g.add(m);place(g,s.d,s.h,toward(s.d,offDir(s.d,r()*TAU,.1)));w.group.add(g);rings.push({g,pos:s.d.clone().multiplyScalar(s.h),cd:0})}
  const jm=new G.MeshPhongMaterial({color:'#ff9fe8',transparent:true,opacity:.7,shininess:80,emissive:'#7a1a6a'}),jellies=[];
  for(let i=0;i<5;i++){const s=spotIn(),g=new G.Group();g.add(new G.Mesh(new G.SphereGeometry(.45,16,10,0,TAU,0,Math.PI/2),jm));for(let k=0;k<6;k++){const t=new G.Mesh(new G.CylinderGeometry(.02,.01,.8,4),jm);t.position.set(Math.cos(k)*.25,-.4,Math.sin(k)*.25);g.add(t)}g.add(glowSprite('#ff8fd8',1.6,.4));w.group.add(g);jellies.push({g,d:s.d,h:s.h,ph:r()*TAU,hit:0})}
  const g0={score:0,time:50,start:c,reef:1,
    begin(){PL.uw=true;PL.pos.setLength(Math.min(sea-1.5,Math.max(T.H(PL.pos.clone().normalize())+1.5,sea-2.5)));PL.vr=-2;DV.air=1;toast('Swim where you look! <b>Up</b>/<b>Down</b> to rise and dive, <b>Dash</b> to zoom.')},
    label(){return this.score+' pearls'},
    step(dt){const p=PL,pp=p.pos;if(!p.uw&&cine.k==='play'){p.uw=true;p.vr=-3}
      pearls.forEach(o=>{if(o.cd>0){o.cd-=dt;if(o.cd<=0)putP(o);return}o.g.position.copy(o.pos).addScaledVector(o.pos.clone().normalize(),Math.sin(clock*2+o.pos.x)*.15);o.g.rotation.y+=dt*2;
        if(o.g.position.distanceTo(pp)<1.35){const v=o.gold?3:1;this.score+=v;o.g.visible=false;o.cd=1.2;puff(o.g.position,o.gold?'#ffe066':'#ffd1ff',16,4,.35,.7);bell(o.gold?1318:1046+this.score*12,.05);buzz(8);floatTxt('+'+v,o.gold?'#ffe066':'#ffd1ff',o.g.position.clone().addScaledVector(o.pos.clone().normalize(),1))}});
      rings.forEach(x=>{x.g.rotation.z+=dt;if(x.cd>0){x.cd-=dt;x.g.visible=x.cd<=0;return}if(pp.distanceTo(x.pos)<1.4){this.time+=4;x.cd=8;x.g.visible=false;floatTxt('+4s','#bff8ff',x.pos.clone().addScaledVector(x.pos.clone().normalize(),1.3));tone(600,1500,.25,.05,'sine');puff(x.pos,'#bff8ff',18,4,.3,.7)}});
      jellies.forEach(j=>{j.ph+=dt;const h=j.h+Math.sin(j.ph*.8)*1.2;place(j.g,j.d,Math.min(sea-.6,Math.max(T.H(j.d)+.6,h)));j.g.children.forEach((m,k)=>{if(k>0&&k<7)m.rotation.x=Math.sin(j.ph*3+k)*.3});j.hit-=dt;
        if(j.hit<=0&&j.g.position.distanceTo(pp)<1.1){j.hit=2;this.time=Math.max(0,this.time-3);floatTxt('Zap! -3s','#ff8fd8',pp.clone().addScaledVector(pp.clone().normalize(),1.6));SFX.zap&&SFX.zap();buzz([20,20,20]);p.vel.addScaledVector(toward(pp.clone().normalize(),j.d).negate(),6)}})},
    end(){PL.uw=false},cleanup(){PL.uw=false}};return g0};
/* exits from the core: leaving the pocket always drops Pip back on the surface */
exitGame=(f0=>function(again){if(PL.uw&&!again)PL.uw=false;return f0.apply(this,arguments)})(exitGame);
/* Ocean World hint when floating over deep water */
let deepHintT=0;npcStep=(f0=>function(dt){f0(dt);const p=PL;if(W&&W.T&&W.T.deep&&!p.uw&&p.surf==='water'&&p.grounded&&cine.k==='play'){deepHintT+=dt;if(deepHintT>1.2&&!S.learned.diveHint){S.learned.diveHint=1;toast('Deep water! Tap <b>Dive</b> to swim under the sea.')}}else deepHintT=0})(npcStep);
