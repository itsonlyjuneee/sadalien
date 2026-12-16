/* ===================== v9: controls, camera, aiming, haze, enemies ===================== */
/* ---- 0) settings defaults + one-time layout reset ---- */
if(S.autoLock===undefined)S.autoLock=true;
if(S.uiV!==3){S.ui={};S.uiV=3;try{save()}catch(e){}}
/* ---- 1) the haze: any flash overlay always fades during normal play ---- */
function flashDecay(dt){const fl=$('flash');if(!fl)return;const o=parseFloat(fl.style.opacity)||0;if(o>0&&cine.k==='play')fl.style.opacity=Math.max(0,o-dt*2.4).toFixed(3)}
/* ---- 2) clearer air: fog starts further out and is thinner ---- */
env=(f0=>function(up){f0(up);if(!W||DV&&DV.uwK>.05)return;const cd=camera.position.distanceTo(PL.pos);const pv=PL.dist>15;const br=W.b&&(W.b.id==='frost'||W.b.id==='candy');scene.fog.near=Math.max(scene.fog.near,cd+(pv?40:br?40:28));scene.fog.far=Math.max(scene.fog.far,cd*2+(pv?220:br?200:150));if(W.bloomK&&!W.bk9){W.bk9=1;W.bloomK*=br?.55:.75}if(bloom&&!wardFx.on)bloom.strength=W.bloomK})(env);
/* ---- 3) camera: rises over obstacles instead of slamming into Pip ---- */
const CAM2={lift:0,d:9,c:0,tl:0};
camFollow=function(){const p=PL,w=W,up=_up.copy(p.pos).normalize(),R=w.R,pv=smooth(15,R*2.1,p.dist);const dt=clamp(clock-CAM.c,0,.1);CAM.c=clock;
  const gp=player.position,gr=p.uw?w.T.H(up):Math.max(w.T.H(up),w.T.seaR),alt=Math.max(0,gp.length()-gr);
  if(!CAM.init||CAM.tg.distanceTo(gp)>10){CAM.vh=alt;CAM.init=true;CAM2.d=p.dist;CAM2.lift=0}CAM.tg.copy(gp);
  const vhT=(p.grounded||alt<1.4||p.vr<-7||p.jetOn||p.bike||p.uw)?alt:Math.min(alt,Math.max(CAM.vh,alt-2.2));CAM.vh=lerp(CAM.vh,vhT,damp(p.grounded||p.uw?9:(p.vr<-7?7:2.2),dt));
  const hv=p.vel.clone().addScaledVector(up,-p.vel.dot(up));const la=hv.clone().multiplyScalar(.08);if(la.length()>.9)la.setLength(.9);CAM.la.lerp(la,damp(2.5,dt));
  const manual=performance.now()-(p.lastLook||0)<1800||look||drag,mg=!!w.mg&&!w.mg.runner&&!w.mg.reef;
  const b=w.boss;if(b&&b.live&&!manual&&pv<.3){const bd=b.g.position.distanceTo(p.pos);if(bd<32){const want=toward(up,b.g.position.clone().normalize()),a=Math.atan2(_t.crossVectors(p.camF,want).dot(up),p.camF.dot(want));p.camF.applyAxisAngle(up,a*Math.min(1,dt*1.4))}}
  if(!manual&&hv.length()>2&&!p.bike&&pv<.3&&!mg)p.pitch=lerp(p.pitch,.3,damp(.6,dt));
  CAM.bl=lerp(CAM.bl,b&&b.live?2.5:0,damp(1.5,dt));
  let basePitch=p.pitch+(p.bike?.06:0),dist=p.dist+(pv<.3?CAM.bl+(p.bike?1.2:0):0);
  if(mg&&pv<.3){dist=Math.max(dist,15.5);basePitch=Math.max(basePitch,.66)}
  _tg.copy(up).multiplyScalar(gr+CAM.vh+1.25).addScaledVector(CAM.la,1-pv);
  const dirFor=pt=>_n.copy(p.camF).multiplyScalar(-Math.cos(pt)).addScaledVector(up,Math.sin(pt)).normalize().clone();
  let lift=0,frac=1;
  if(pv<.5){const near=w.colliders.filter(c=>!c.dead&&c.r>=.95&&c.h>=1.6&&c.p.distanceTo(gp)<dist+5),isl=(w.islands||[]).filter(i=>!i.stair&&i.dir.angleTo(up)*R<dist+6),sh=w.ship&&w.ship.g.position.clone().addScaledVector(w.ship.dir,1.4),q=new V3(),rr=new V3();
    const test=pt=>{const d=dirFor(lerp(pt,1.32,pv));for(let i=1;i<=14;i++){const f=i/14,s=dist*f;if(s<2)continue;q.copy(_tg).addScaledVector(d,s);const qd=q.clone().normalize(),qa=q.length();
        if(qa<(p.uw?w.T.H(qd):Math.max(w.T.H(qd),w.T.seaR))+.55)return f;
        for(const c of near){const al=_r.subVectors(q,c.p).dot(c.d);if(al<-.3||al>c.h+.5)continue;rr.copy(_r).addScaledVector(c.d,-al);if(rr.length()<c.r+.4)return f}
        for(const is of isl){const a=q.dot(is.dir);if(a<=0)continue;const top=(is.top||is.base)+1,bot=(is.top||is.base)-.6-is.rad*1.7;if(qa>bot-.4&&qa<top&&rr.copy(q).addScaledVector(is.dir,-a).length()<is.rad*1.2+.5)return f}
        if(sh&&q.distanceTo(sh)<3.4)return f}return 1};
    frac=test(basePitch);if(frac<1){for(const L of [.16,.32,.5,.7,.9]){if(basePitch+L>1.25)break;const ff=test(basePitch+L);if(ff>=1){lift=L;frac=1;break}lift=L;frac=Math.max(frac,ff)}}}
  CAM2.lift=lerp(CAM2.lift,lift,damp(lift>CAM2.lift?5:1.1,dt));
  const wantD=frac<1?Math.max(4.6,dist*frac):dist;CAM2.d=lerp(CAM2.d,wantD,damp(wantD<CAM2.d?7:1.4,dt));if(pv>=.5)CAM2.d=dist;CAM.d=CAM2.d;
  const pitch=lerp(Math.min(1.25,basePitch+CAM2.lift),1.32,pv),dir=dirFor(pitch);
  _cp.copy(_tg).addScaledVector(dir,CAM2.d);
  {const cdn=_cp.clone().normalize(),gh=(p.uw?w.T.H(cdn):Math.max(w.T.H(cdn),w.T.seaR))+.6;if(_cp.length()<gh)_cp.setLength(gh)}
  if(p.uw&&pv<.3){const cdn=_cp.clone().normalize();if(w.T.H(cdn)<w.T.seaR-.6&&_cp.length()>w.T.seaR-.35)_cp.setLength(w.T.seaR-.35)}
  _lk.copy(_tg).multiplyScalar(1-pv);
  if(p.shake>0){_cp.x+=(Math.random()-.5)*p.shake;_cp.y+=(Math.random()-.5)*p.shake;_cp.z+=(Math.random()-.5)*p.shake}
  const spd=hv.length(),fv=62+Math.min(8,Math.max(0,spd-6)*.5)*(pv<.3?1:0)+(p.dashT>0?3:0)+(mg?4:0);if(!(w.mg&&w.mg.runner)){CAM.fov=lerp(CAM.fov,fv,damp(3,dt));if(Math.abs(camera.fov-CAM.fov)>.05){camera.fov=CAM.fov;camera.updateProjectionMatrix()}}
  PL.camUpT=_n.copy(up).lerp(p.camF,smooth(.15,.8,pv)).normalize().clone();return pv};
/* ---- 4) aiming: fixed crosshair, optional auto lock-on, shots fly where the crosshair is ---- */
const AIM={tg:null,pt:new V3(),sy:.18,last:null};
function wRange(id){return id==='hammer'?3.5:id==='zap'?14:id==='horn'?11:id==='frost'?11:24}
function liveT(t){if(!t)return null;const o=t.o,k=t.kind;const g={kind:k,d:t.d,pri:t.pri,src:t,o,
    get pos(){try{if(k==='e')return o.m.g.position.clone().addScaledVector(o.dir,o.m.hgt*.5);if(k==='b'){if(o&&o.p&&o.p.o)return o.p.o.getWorldPosition(new V3());const B=W.boss;if(B)return B.g.position.clone().addScaledVector(B.dir,B.m.hgt*.45)}if(k==='s')return o.g.position.clone().addScaledVector(o.dir,1.4)}catch(e){}return t.pos}};return g}
const _sv=new V3();
function aimSolve(){const id=S.wep,rng=wRange(id),p=PL;AIM.tg=null;if(!hasW(id))return;
  if(S.autoLock&&id!=='beam'){let best=null,bs=1e9;for(const t of targets(rng)){_sv.copy(t.pos).project(camera);if(_sv.z>1||Math.abs(_sv.x)>.95||Math.abs(_sv.y)>.95)continue;const sd=Math.hypot(_sv.x*.8,(_sv.y-AIM.sy));if(sd>.75&&t.d>3.5)continue;const s=(sd*1.6+t.d/rng)/(t.pri||1);if(s<bs){bs=s;best=t}}
    if(best){AIM.tg=liveT(best);AIM.pt.copy(AIM.tg.pos);return}}
  // free aim: march along the camera ray through the crosshair
  const o=camera.position.clone(),d=new V3(0,AIM.sy,.5).unproject(camera).sub(o).normalize(),T=W.T,ts=targets(rng+6);const st=Math.max(1,camera.position.distanceTo(p.pos)*.8);
  for(let s=st;s<st+rng+4;s+=.45){const q=o.clone().addScaledVector(d,s),qd=q.clone().normalize();if(q.length()<Math.max(T.H(qd),T.seaR)+.05){AIM.pt.copy(q);return}for(const t of ts)if(t.pos.distanceTo(q)<(t.kind==='b'?1.3:.9)){AIM.tg=liveT(t);AIM.pt.copy(t.pos);return}}
  AIM.pt.copy(o).addScaledVector(d,st+rng)}
nearestTarget=(f0=>function(maxD,cone){if(AIM.firing){const t=AIM.tg;return t&&t.pos.distanceTo(PL.pos)<=Math.max(maxD,wRange(S.wep))+2?t:null}return f0(maxD,cone)})(nearestTarget);
fire=(f0=>function(){const p=PL,w=W;if(!w||PAUSED||cine.k!=='play'){return f0.apply(this,arguments)}const n0=w.proj.length,id=S.wep;aimSolve();const up=p.pos.clone().normalize();
  if(!p.bike&&id!=='hammer'){const f=toward(up,AIM.pt.clone().normalize());if(f.lengthSq()>.5&&AIM.pt.distanceTo(p.pos)>.8)p.face.copy(f)}
  AIM.firing=true;try{f0.apply(this,arguments)}finally{AIM.firing=false}
  for(let i=n0;i<w.proj.length;i++){const q=w.proj[i];if(q.own!=='p')continue;
    if(AIM.tg){q.tgt=AIM.tg;q.home=AIM.tg}else if(q.kind!=='hole'){const pt=AIM.pt.clone();q.tgt={pos:pt,o:{dead:false},kind:'pt'};q.home=q.tgt}
    if(q.lob){const tp=q.home.pos,dd=q.dir.angleTo(tp.clone().normalize())*q.alt,T=Math.max(.35,dd/q.spd);q.vy=(tp.length()-q.alt+.5*18*T*T)/T;q.vy=clamp(q.vy,3,22);q.fwd.copy(toward(q.dir,tp.clone().normalize()))}}})(fire);
updProj=(f0=>function(dt){const w=W;for(const q of w.proj){const h=q.home;if(!h||q.own!=='p')continue;if(h.o&&(h.o.dead||(h.o.p&&h.o.p.dead))||(h.kind==='b'&&(!W.boss||!W.boss.live))){q.home=null;if(q.tgt===h)q.tgt=null;continue}const tp=h.pos;
    if(h.kind==='pt'&&q.m&&q.m.position.distanceTo(tp)<1.2){q.home=null;if(q.tgt===h)q.tgt=null;continue}
    if(q.kind==='star'&&!q.back){q.fwd.lerp(toward(q.dir,tp.clone().normalize()),damp(6,dt));q.alt=lerp(q.alt,tp.length(),damp(6,dt))}
    else if(q.lob){q.fwd.lerp(toward(q.dir,tp.clone().normalize()),damp(4,dt));if(q.m.position.distanceTo(tp)<1.4)q.life=Math.min(q.life,.001)}}
  return f0(dt)})(updProj);
aimHud=function(){const el=$('aim');const id=S.wep;if(cine.k!=='play'||PAUSED||codexOpen||!hasW(id)||id==='hammer'||PL.dist>15||(W.D&&W.D.home)){el.classList.remove('on');return}
  aimSolve();let x=innerWidth*.5,y=innerHeight*(.5-AIM.sy*.5);
  if(AIM.tg){_sv.copy(AIM.tg.pos).project(camera);if(_sv.z<1){x=(_sv.x*.5+.5)*innerWidth;y=(-_sv.y*.5+.5)*innerHeight}el.classList.remove('free');if(AIM.last!==AIM.tg.src.o){AIM.last=AIM.tg.src.o;el.classList.remove('lock');void el.offsetWidth;el.classList.add('lock')}el.classList.toggle('weak',AIM.tg.kind==='b'&&!!(AIM.tg.src.o&&AIM.tg.src.o.weak))}
  else{AIM.last=null;el.classList.add('free');el.classList.remove('weak')}
  el.style.setProperty('--ac',WEPS[id].c);el.style.transform=`translate(${x}px,${y}px)`;el.classList.add('on')};
/* ---- 5) controls: no double-tap camera reset; lock-on toggle button; zoom pill; arc button layout ---- */
(function(){const act=$('act');if(act&&$('bL')){const b=$('bL');
    const draw=()=>{b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="6.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>${S.autoLock?'<circle cx="12" cy="12" r="2.2" fill="currentColor"/>':''}</svg><span>${S.autoLock?'Lock':'Free'}</span>`;b.classList.toggle('dn',!!S.autoLock)};draw();
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();S.autoLock=!S.autoLock;save();draw();SFX.ui();buzz(8);toast(S.autoLock?'Auto lock-on: ON. Shots home in on the nearest target.':'Auto lock-on: OFF. Shots fly where the crosshair points.')});window.drawLock=draw}
  const tr=$('tr');if(tr&&!$('zpill')){const z=document.createElement('div');z.id='zpill';z.className='glass';z.innerHTML='<button id="zIn" aria-label="Zoom in">+</button><i></i><button id="zOut" aria-label="Zoom out">−</button>';document.getElementById('hud').appendChild(z);
    const step=k=>{const L=[5.5,7,9,11.5,14.5,18],cur=PL.zt;let i=L.findIndex(v=>v>=cur-.3);if(i<0)i=L.length-1;if(PL.zt>18.5){PL.zt=k<0?L[L.length-1]:PL.zt}else PL.zt=L[clamp(i+k,0,L.length-1)];PL.zoomed=true;SFX.ui();buzz(6)};
    const hz=(id,k)=>{const e=$(id);let iv=null;e.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();step(k);clearInterval(iv);iv=setInterval(()=>step(k),220)});['pointerup','pointercancel','pointerleave'].forEach(t=>e.addEventListener(t,()=>clearInterval(iv)))};hz('zIn',-1);hz('zOut',1)}
  const bz=$('bZoom');if(bz){const sp=bz.querySelector('span');if(sp)sp.textContent='Map';else bz.lastChild&&(bz.lastChild.textContent='Map');bz.setAttribute('aria-label','Planet map view')}})();
applyUI=(f0=>function(){f0();requestAnimationFrame(()=>{['bJ','bF','bW','bS','bD','bV','bL'].forEach(id=>{const el=$(id);if(!el||!el.offsetParent)return;const r=el.getBoundingClientRect(),pad=4;let dx=0,dy=0;if(r.right>innerWidth-pad)dx=r.right-(innerWidth-pad);if(r.left<pad)dx=r.left-pad;if(r.bottom>innerHeight-pad)dy=r.bottom-(innerHeight-pad);if(r.top<pad)dy=r.top-pad;
  if(dx||dy){const u=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u'))||1,cs=getComputedStyle(el);el.style.right=(parseFloat(cs.right)+dx/u)+'px';el.style.bottom=(parseFloat(cs.bottom)+dy/u)+'px'}})})})(applyUI);
setHUD=(f0=>function(){f0.apply(this,arguments);const b=$('bL');if(b){const w=hasW(S.wep)&&S.wep!=='hammer'&&cine.k==='play';b.classList.toggle('on',w)}})(setHUD);
/* ---- 6) enemies: fewer at once, gentler pressure ---- */
spawnTick=function(dt){const w=W,ci=w.D.ci||0;if(w.D.pocket||w.D.home||cine.k!=='play'||codexOpen||PAUSED)return;const pd=PL.pos.clone().normalize(),R=w.R,cap=Math.min(5,2+Math.floor(ci/2)),alive=w.en.filter(e=>!e.guard&&!e.boss).length;
  if(w.boss&&w.boss.live)return;
  const types=()=>{const r=Math.random();if(ci>=5&&r<.1)return'bruiser';if(ci>=3&&r<.26)return'swooper';if(ci>=2&&r<.42)return'spitter';if(ci>=4&&r<.52)return'shelly';return'gloomling'};
  const spot=()=>{for(let k=0;k<12;k++){const c=offDir(pd,Math.random()*TAU,(15+Math.random()*5)/R);if(w.T.H(c)>w.T.seaR+.2&&(!w.shipDir||c.angleTo(w.shipDir)*R>13))return c}return null};
  if(PL.hp<=2){w.calm=(w.calm||0)+dt}
  (w.spires||[]).forEach(z=>{if(z.dead||z.dir.angleTo(pd)*R>24)return;z.t-=dt;if(z.t>0)return;z.t=10-Math.min(3,ci*.3)+Math.random()*4;
    if(w.en.filter(e=>e.zone===z).length<1+Math.floor(ci/4)&&alive<cap){spawnEnemy(types(),offDir(z.dir,Math.random()*TAU,(1.6+Math.random()*2.4)/R),{zone:z});puff(z.core.getWorldPosition(new V3()),'#ff3bd8',10,3,.5,.6)}});
  if(ci>=1&&w.day<.25){w.nt=(w.nt===undefined?6:w.nt)-dt;if(w.nt<=0){w.nt=Math.max(9,15-ci*.5)+Math.random()*5;const c=alive<cap-1&&PL.hp>2&&spot();if(c){spawnEnemy(types(),c);learn('night')}}}};
spawnEnemy=(f0=>function(type,dir,o){const e=f0(type,dir,o);if(e){e.speed*=.88;e.fire=(e.fire||2)+1.2;const ci=(W.D&&W.D.ci)||0;if(ci>=4&&!e.boss){e.hp=Math.max(1,Math.round(e.hp*.85));e.max=e.hp}}return e})(spawnEnemy);
hurt=(f0=>function(n,src){const h=PL.hp;f0(n,src);if(PL.hp<h)PL.inv=Math.max(PL.inv,1.7)})(hurt);
/* ---- 7) frame hook ---- */
npcStep=(f0=>function(dt){f0(dt);flashDecay(dt)})(npcStep);
/* ---- 8) final boss fix: the Gloom Heart's crystals orbit low around it (they were drawn ~25 units up in the sky) ---- */
bossStep=(f0=>function(dt){f0(dt);const b=W.boss;if(!b||!b.m||!b.m.orbit)return;const m=b.m,n=m.orbit.length;m.orbit.forEach((o,k)=>{if(o.p.dead)return;const a=clock*.55+k/n*TAU,r=4.4+Math.sin(clock*.7+k)*.4;
  o.o.position.set(Math.cos(a)*r,1.9-b.y+Math.sin(clock*1.3+k*1.7)*.45,Math.sin(a)*r);o.o.rotation.y+=dt*2;o.p.r=Math.max(o.p.r,1.05);o.p.exposed=true})})(bossStep);
/* ---- 9) weak spots win over the body: a shot that reaches the boss near an exposed weak spot counts as a weak hit ---- */
bossHit=(f0=>function(pos,rad,dmg,kind,direct){const b=W.boss;if(b&&b.live&&!b.dead&&dmg>0){let best=null,bd=1e9;for(const p of b.m.wps){if(p.dead||!p.exposed)continue;const d=p.o.getWorldPosition(_t).distanceTo(pos);if(d<bd){bd=d;best=p}}
    if(best&&bd<best.r*1.6+rad+.9){if(b.wpInv>0)return'weak';weakHit(b,best,dmg,kind);return'weak'}}return f0.apply(this,arguments)})(bossHit);
/* final boss pacing: longer openings, a little less health */
BHP.heart=30;startAtk=(f0=>function(b,st){const r=f0.apply(this,arguments);if(st==='tired'&&b&&b.id==='heart')b.tt=(b.tt||3)+1.6;return r})(startAtk);
/* hit markers: the crosshair pops white with a tick on every connecting hit */
AIM.hitT=-9;const hitMark=(weak)=>{AIM.hitT=clock;AIM.hitW=!!weak;if(aOn())tone(weak?1900:1500,weak?2400:1200,.05,weak?.05:.035,'square')};
hitEnemy=(f0=>function(e,n){const was=e&&!e.dead;const r=f0.apply(this,arguments);if(was&&n>0)hitMark(false);return r})(hitEnemy);
weakHit=(f0=>function(b,p,dmg){const r=f0.apply(this,arguments);if(dmg>0)hitMark(true);return r})(weakHit);
aimHud=(f0=>function(){f0();const el=$('aim');const on=clock-AIM.hitT<.14;el.classList.toggle('hitm',on);el.classList.toggle('hitw',on&&AIM.hitW)})(aimHud);
(function(){const b=$('bW');if(!b)return;const k=b.querySelector('kbd');b.innerHTML=(k?k.outerHTML:'')+'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2" fill="currentColor"/></svg>'})();
