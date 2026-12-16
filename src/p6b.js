/* ---------- physics ---------- */
const _up=new V3(),_r=new V3(),_t=new V3(),_n=new V3(),_d=new V3(),_tg=new V3(),_cp=new V3(),_cd=new V3(),_w=new V3(),_qa=new G.Quaternion(),_sm=new G.Matrix4(),_tm=new G.Matrix4();
function groundAt(dir,r){
  const T=W.T;let h=T.H(dir),type='land',col=null;
  if(h<T.seaR){h=T.seaR+.02;type=W.b.lava?'lava':'water'}
  for(const is of W.islands){const c=dir.dot(is.dir);if(c<.9)continue;const dd=Math.sqrt(Math.max(0,2-2*c))*is.top;if(dd<is.rad*.98&&r>=is.top-.5&&is.top>h){h=is.top;type='island'}}
  for(const k of W.colliders){if(!k.top||k.dead)continue;const c=dir.dot(k.d);if(c<.97)continue;const dd=Math.sqrt(Math.max(0,2-2*c))*k.rad;if(dd<k.top&&r>=k.rad-.5&&k.rad>h){h=k.rad;type='top';col=k}}
  return{h,type,col};
}
function hearts(pulse){const el=$('hearts'),m=maxHp();let h='';for(let i=0;i<m;i++){const f=PL.hp>i;h+=`<svg viewBox="0 0 24 24" class="${pulse&&i===PL.hp?'hit':''}"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z" fill="${f?'#ff5c7a':'rgba(255,255,255,.18)'}" stroke="${f?'#fff':'rgba(255,255,255,.35)'}" stroke-width="1.4"/></svg>`}el.innerHTML=h}
function hurt(n,src){
  const p=PL;if(p.inv>0||cine.k!=='play'||p.dead||codexOpen||PAUSED)return;p.hp-=n;p.inv=1.3;p.shake=.55;SFX.hurt();buzz([60,40,90]);hurtFx=1;
  if(src){const d=p.pos.clone().normalize();p.vel.copy(toward(d,src.clone().normalize())).multiplyScalar(-9);p.vr=6;p.grounded=false}
  hearts(true);if(p.hp<=0)faint();
}
function heal(n){PL.hp=Math.min(maxHp(),PL.hp+n);hearts()}
let hurtFx=0;
function updatePlayer(dt,ctl){
  const w=W,p=PL,up=_up.copy(p.pos).normalize(),bk=p.bike;
  p.camF.addScaledVector(up,-p.camF.dot(up));if(p.camF.lengthSq()<1e-6)tangent(up,_x,p.camF);p.camF.normalize();
  if(ctl){p.yb=(p.yb||0)+inp.yaw;p.pb=(p.pb||0)+inp.pitch;const kk=1-Math.exp(-dt*22),dy=p.yb*kk,dp=p.pb*kk;p.yb-=dy;p.pb-=dp;p.camF.applyAxisAngle(up,-dy);p.pitch=clamp(p.pitch+dp,-.12,.95)}else{p.yb=p.pb=0}inp.yaw=0;inp.pitch=0;
  const right=_r.crossVectors(p.camF,up).normalize();
  const ix=ctl?inp.x:0,iy=ctl?inp.y:0,mag=Math.min(1,Math.hypot(ix,iy));
  _w.copy(p.camF).multiplyScalar(iy).addScaledVector(right,ix);if(_w.lengthSq()>1e-6)_w.normalize().multiplyScalar(mag);
  const run=inp.run||inp.touchMag>.93,rs=p.mount?MOUNTS[p.mount].spd*(p.surf==='water'&&p.mount==='turtle'?1.25:1):[9,10.5,12][S.gear.board||0],spd=bk?(run?rs+2:rs):(run?10:6.4)*(p.surf==='water'?(has('fins')?1.3:.62):1)*(p.stompT>0?.3:1)*(p.boostT>0?1.65:1);if(p.boostT>0)p.boostT-=dt;
  const ice=w.b.id==='frost'&&p.grounded&&!bk;
  const k=p.dashT>0?1.5:p.grounded?(bk?2.6:ice?4:12):p.launch>0?(mag>.1?.5:0):(bk?1.4:3.6);
  _t.copy(_w).multiplyScalar(spd);p.vel.lerp(_t,damp(k,dt));
  p.dashT-=dt;p.dashCD-=dt;p.launch-=dt;p.hurtT-=dt;p.inv-=dt;p.bikeCD-=dt;p.fireCD-=dt;p.stompCD-=dt;p.atkT-=dt;const jv=w.jumpV*[1,1.12,1.22][S.gear.boots||0];
  if(ctl&&inp.jumpPress){p.jbuf=.14}inp.jumpPress=false;p.jbuf-=dt;p.coyote-=dt;p.holdT=ctl&&inp.jumpHeld?p.holdT+dt:0;
  if(p.jbuf>0&&p.stompT<=0){
    if(p.grounded||p.coyote>0){p.jumpsDone=(p.jumpsDone||0)+1;p.vr=jv*(bk?(p.mount?MOUNTS[p.mount].jump||.9:.85):1)*(p.surf==='water'&&has('fins')?1.3:1);p.grounded=false;p.coyote=0;p.jbuf=0;p.jumps=1;p.sq=1.28;p.holdT=0;SFX.jump();buzz(8)}
    else if(has('dj')&&p.jumps<2&&!bk){p.vr=jv*.92;p.jumps=2;p.jbuf=0;p.sq=1.22;p.holdT=0;p.djDone=(p.djDone||0)+1;SFX.djump();buzz(12);puff(p.pos,trailC(),10,3,.35,.5)}
  }
  // ground pound
  if(ctl&&inp.stomp&&has('stomp')&&p.stompCD<=0&&!bk){p.stompCD=.55;if(p.grounded){p.vr=7.5;p.grounded=false;p.stompT=.38;p.stompPh='up'}else{p.stompT=1.5;p.stompPh='down';p.vr=Math.min(p.vr,-4)}SFX.stompUp();buzz(8);p.stomps=(p.stomps||0)+1}inp.stomp=false;
  if(p.stompT>0){p.stompT-=dt;if(p.stompPh==='up'&&p.vr<2){p.stompPh='down'}if(p.stompPh==='down'){p.vr=-28;p.vel.multiplyScalar(.85)}}
  p.jetOn=false;
  if(has('jet')&&!bk&&ctl&&!p.grounded&&inp.jumpHeld&&p.holdT>.2&&p.fuel>0&&p.stompT<=0&&!(has('glide')&&p.vr<-3&&!p.jetOn)){p.vr=Math.min(p.vr+42*dt,6.5);p.fuel=Math.max(0,p.fuel-dt/[2.5,4,6][S.gear.jet||0]);p.jetOn=true;p.jetUsed=(p.jetUsed||0)+dt;
    if(Math.random()<dt*45)puff(_t.copy(p.pos).addScaledVector(up,.25).addScaledVector(p.face,-.35),trailC(),1,2,.35,.35)}
  if(p.grounded)p.fuel=Math.min(1,p.fuel+dt*.9);
  if(ctl&&inp.dash&&has('dash')&&p.dashCD<=0){p.vel.copy(p.face).multiplyScalar(bk?26:21);if(!p.grounded)p.vr=Math.max(p.vr,3.5);p.dashT=.3;p.dashCD=1;p.dashes=(p.dashes||0)+1;SFX.dash();buzz(18);puff(p.pos,trailC(),14,4,.4,.5)}
  inp.dash=false;
  if(p.dashT>0)for(const e of w.en){if(!e.dashHit&&e.m.g.position.distanceTo(p.pos)<1.4){e.dashHit=.4;hitEnemy(e,2,p.pos)}}
  // lift zones: dust devils, geysers
  for(const lz of w.lifts){if(!lz.on)continue;if(up.angleTo(lz.dir)*w.R<lz.rad&&p.pos.length()-w.T.H(up)<9){p.vr=Math.max(p.vr,lz.power*(p.vr<lz.power*.5?1:.97));p.grounded=false;p.jumps=1;p.launch=.2;if(!lz.snd){lz.snd=1;SFX.bounce();buzz(20)}}else lz.snd=0}
  p.vr-=w.g*dt*((S.gear.boots||0)>=2&&p.vr<0&&inp.jumpHeld&&!p.jetOn&&p.stompT<=0?.6:1);if(has('glide')&&!p.grounded&&!bk&&p.vr<-1.6&&inp.jumpHeld&&!p.jetOn&&p.stompT<=0&&ctl){p.vr=-1.6;p.glided=(p.glided||0)+dt;if(Math.random()<dt*20)puff(_t.copy(p.pos).addScaledVector(up,.9),'#dff6ff',1,1.5,.3,.5)}
  const r0=p.pos.length();_n.copy(p.pos).addScaledVector(p.vel,dt);const dir=_n.normalize();let r1=r0+p.vr*dt;
  const gr=groundAt(dir,r1),was=p.grounded;
  if(r1<=gr.h){
    if(!was){const im=-p.vr;if(im>5){SFX.land(im);buzz(Math.min(35,im*1.6)|0);p.sq=Math.max(.62,1-im*.018);puff(dir.clone().multiplyScalar(gr.h+.1),'#ffffff',6,2.5,.4,.4);if(im>14)p.shake=Math.max(p.shake,.25)}
      if(gr.type==='water'&&im>2&&!bk){SFX.splash();puff(dir.clone().multiplyScalar(gr.h),w.C.sea,10,3,.5,.6)}}
    r1=gr.h;p.vr=0;p.grounded=true;p.jumps=0;p.launch=0;
    if(p.stompT>0&&p.stompPh==='down'){p.stompT=0;stompHit(dir.clone().multiplyScalar(gr.h),gr.col);p.vr=jv*1.15;p.grounded=false;p.jumps=1;p.sq=.6}
  }else if(was&&r1-gr.h<(bk?.7:.45)&&p.vr<=0){r1=gr.h;p.vr=0}
  else{if(was)p.coyote=.12;p.grounded=false}
  p.surf=bk&&(gr.type==='water'||gr.type==='lava')?'hover':gr.type;
  p.pos.copy(dir).multiplyScalar(r1);
  const L=p.vel.length();p.vel.addScaledVector(dir,-p.vel.dot(dir));if(p.vel.lengthSq()>1e-9)p.vel.setLength(L);
  if(p.grounded){
    if(p.surf==='lava'){p.vr=11;p.grounded=false;p.vel.copy(toward(dir,p.lastSafe)).multiplyScalar(7);puff(p.pos,'#ff7a2a',18,4,.5,.6);hurt(1);if(p.hurtT<=0){toast('Ouch! Lava bounces you back. Your hoverboard can float over it.');p.hurtT=8}}
    else if(gr.col&&gr.col.bounce){p.vr=w.jumpV*1.6;p.grounded=false;p.jumps=1;p.sq=1.3;SFX.bounce();buzz(25);if(gr.col.jack)tone(400,1400,.25,.05,'square')}
    else if(gr.type!=='water'&&gr.type!=='lava')p.lastSafe.copy(dir);
    for(const pd of w.pads){const c=dir.dot(pd.dir);if(c<.98)continue;if(Math.sqrt(Math.max(0,2-2*c))*pd.h<1.05&&p.grounded){
      const is=pd.is,apex=is.top+2.6,v=Math.sqrt(2*w.g*Math.max(1,apex-pd.h)),tt=v/w.g+Math.sqrt(2*2.6/w.g),hd=Math.acos(clamp(dir.dot(is.dir),-1,1))*(pd.h+apex)/2;
      p.vel.copy(toward(dir,is.dir)).multiplyScalar(hd/tt);p.vr=v;p.grounded=false;p.launch=tt;p.jumps=1;p.sq=1.35;SFX.bounce();buzz([20,30,25]);puff(p.pos,w.C.glow,16,4,.5,.6)}}
  }
  for(const c of w.colliders){if(c.dead||p.pos.distanceToSquared(c.p)>(c.r+c.h+3)**2)continue;_d.subVectors(p.pos,c.p);const al=_d.dot(c.d);if(al<-.6||al>c.h-.08)continue;
    _d.addScaledVector(c.d,-al);const ds=_d.length(),mn=c.r+(bk?.6:.36);if(ds<mn){if(ds<1e-4)_d.copy(p.camF);else _d.multiplyScalar(1/ds);p.pos.addScaledVector(_d,mn-ds);const vn=p.vel.dot(_d);if(vn<0)p.vel.addScaledVector(_d,-vn*(bk?1.5:1));
      if(c.ouch&&!bk)hurt(1,c.p);if(bk&&c.br&&L>10&&!c.rammed){c.rammed=1;breakProp(c,3);p.shake=.3}}}
  sealPush();
  const hs=p.vel.length();
  if(hs>.6&&!(p.atkT>0&&p.atkLock)){_t.copy(p.vel).normalize();p.face.lerp(_t,damp(bk?7:12,dt))}
  p.face.addScaledVector(dir,-p.face.dot(dir));if(p.face.lengthSq()<1e-6)p.face.copy(p.camF);p.face.normalize();
  if(ctl&&hs>2&&performance.now()-p.lastLook>(touchDev?900:1600)&&!drag&&!look&&PL.dist<16){const a=Math.atan2(_t.crossVectors(p.camF,p.face).dot(dir),p.camF.dot(p.face));if(Math.abs(a)<2.5)p.camF.applyAxisAngle(dir,a*dt*(bk?1.8:touchDev?1.4:.9))}
  if(p.grounded&&hs>1&&!bk){const ph=p.phase;p.phase+=hs*dt*1.45;if(Math.floor(p.phase)!==Math.floor(ph)){SFX.step(p.surf);if(p.surf==='water')puff(p.pos,'#ffffff',3,1.5,.3,.35);else if(w.b.id==='dunes'||w.b.id==='frost')puff(p.pos,w.b.id==='frost'?'#ffffff':'#e8c890',2,1,.3,.4)}}
  if(bk&&hs>4&&Math.random()<dt*28)puff(_t.copy(p.pos).addScaledVector(up,.2).addScaledVector(p.face,-.9),trailC(),1,.8,.35,.5);
  if(bk&&p.surf==='hover'&&Math.random()<dt*20)puff(p.pos,'#ffffff',1,1.5,.3,.4);
  if((p.dashT>0||(run&&hs>8&&p.grounded&&!bk))&&Math.random()<dt*30)puff(_t.copy(p.pos).addScaledVector(dir,.3),trailC(),1,.6,.35,.5);
  w.pushU.value.copy(p.pos);
}
function stompHit(at,col){const w=W,p=PL;if(has('fire')&&!w.mg){firePound(at)}SFX.stomp();buzz([30,20,60]);p.shake=Math.max(p.shake,.45);puff(at,'#ffffff',18,6,.5,.5);puff(at,trailC(),10,4,.4,.5);
  PL.ringFx.material.opacity=.9;PL.ringFx.scale.setScalar(.3);PL.ringT=.35;hitProps(at,2.2,3);
  for(const e of [...w.en]){const d=e.m.g.position.distanceTo(at);if(d<3.2){hitEnemy(e,d<1.4?4:2,at);e.stun=1.4}}
  (w.spires||[]).forEach(z=>{if(!z.dead&&z.g.position.distanceTo(at)<2.8)hitSpire(z,3)});if(w.boss&&w.boss.live)bossStomp(at);if(w.mg&&w.mg.onStomp)w.mg.onStomp(at,col)}
let lastFace=new V3();
function poseOf(dt){
  const p=PL,al=p.al,up=_up.copy(p.pos).normalize(),B=al.B,t=clock;
  {const pr=p.pos.length();p.visR=p.visR==null||Math.abs(p.visR-pr)>2.5?pr:lerp(p.visR,pr,damp(p.bike?8:20,dt));player.position.copy(p.pos).setLength(p.visR)}basisQ(up,p.face,_qa);player.quaternion.slerp(_qa,damp(16,dt));
  p.sq=lerp(p.sq,1,damp(9,dt));const sy=p.sq,sx=1/Math.sqrt(sy);B.scale.set(sx,sy,sx);
  const hs=p.vel.length(),sw=p.grounded&&hs>.8&&!p.bike?Math.sin(p.phase*Math.PI):0;
  if(p.bike){bikeG.visible=!p.mount;mountG.visible=!!p.mount;if(p.mount)mountAnim(dt,t);const turn=Math.atan2(_t.crossVectors(lastFace,p.face).dot(up),lastFace.dot(p.face))/Math.max(dt,.001);p.lean=lerp(p.lean||0,clamp(-turn*.1,-.45,.45),damp(6,dt));
    bikeG.rotation.z=p.lean;{const fa=up.clone().addScaledVector(p.face,1.3/W.R).normalize(),fb=up.clone().addScaledVector(p.face,-1.3/W.R).normalize(),tg=Math.atan2(Math.max(W.T.H(fa),W.T.seaR)-Math.max(W.T.H(fb),W.T.seaR),2.6);p.slope=lerp(p.slope||0,clamp(tg,-.45,.45),damp(5,dt));bikeG.rotation.x=-p.slope;mountG.rotation.x=-p.slope}bikeG.position.y=.16+Math.sin(t*3.2)*.04;B.position.y=(p.mount?MOUNTS[p.mount].seat:.28)+bikeG.position.y;B.rotation.x=lerp(B.rotation.x,.08,damp(8,dt));B.rotation.z=p.lean*.9;B.rotation.y=p.mount?0:-.35;PL.bikeU.material.opacity=.35+Math.sin(t*12)*.1;
    al.feet[0].position.z=.2;al.feet[1].position.z=-.15;al.arms.forEach(a=>{a.p.rotation.x=0;a.p.rotation.z=a.s*1.1})}
  else{bikeG.visible=false;mountG.visible=false;B.rotation.z=0;B.rotation.y=lerp(B.rotation.y,0,damp(10,dt));al.feet[0].position.z=.05+sw*.17;al.feet[1].position.z=.05-sw*.17;B.position.y=p.grounded?Math.abs(sw)*.06:0;
    B.rotation.x=lerp(B.rotation.x,p.jetOn?.2:p.stompT>0&&p.stompPh==='down'?-.25:p.grounded?Math.min(.2,hs*.018):-.08,damp(8,dt));
    al.arms.forEach(a=>{a.p.rotation.x=p.grounded?sw*.7*a.s:lerp(a.p.rotation.x,-.9,damp(6,dt));a.p.rotation.z=a.s*(p.grounded?.1:.6)})}
  if(p.stompT>0&&p.stompPh==='down'){B.rotation.x=-.2;al.arms.forEach(a=>{a.p.rotation.z=a.s*2.4;a.p.rotation.x=0})}
  // attack pose
  const ar=al.arms[1];if(p.atkT>0&&!p.bike){const k=p.atkT/(p.atkDur||.2);if(p.atkK==='hammer'){const s=1-k,e2=x=>x*x*(3-2*x);let ax,wx,lean;if(s<.42){const u=e2(s/.42);ax=lerp(0,-3.1,u);wx=lerp(0,-1.1,u);lean=lerp(0,-.18,u)}else if(s<.56){const u=(s-.42)/.14;ax=lerp(-3.1,.9,u*u);wx=lerp(-1.1,.7,u);lean=lerp(-.18,.32,u)}else{const u=e2((s-.56)/.44);ax=lerp(.9,0,u);wx=lerp(.7,0,u);lean=lerp(.32,0,u)}
      ar.p.rotation.x=ax;ar.p.rotation.z=.12;const ol=al.arms[0];ol.p.rotation.x=ax*.55;B.rotation.x=lean;B.rotation.y=lerp(0,-.35,Math.sin(Math.min(1,s/.56)*Math.PI));if(al.wepM)al.wepM.rotation.x=wx}
    else if(p.atkK==='throw'){ar.p.rotation.x=lerp(-1.6,-.4,1-k);ar.p.rotation.z=.3}else{ar.p.rotation.x=-1.5+k*.35;ar.p.rotation.z=.05}}
  else if(hasW(S.wep)&&!p.bike&&p.grounded){ar.p.rotation.x=lerp(ar.p.rotation.x,-.5+sw*.2,damp(8,dt))}
  lastFace.copy(p.face);
  if(PL.ringT>0){PL.ringT-=dt;const k=1-PL.ringT/.35;PL.ringFx.scale.setScalar(.3+k*3);PL.ringFx.material.opacity=.9*(1-k)}else PL.ringFx.material.opacity=0;
  al.flames.forEach(f=>{f.material.color.set(trailC());const o=p.jetOn?.95:0;f.material.opacity=lerp(f.material.opacity,o,damp(18,dt));const s=.35+Math.random()*.3;f.scale.set(s,s*1.6,s)});
  alienMood(al,window.__mood!=null?window.__mood:S.home||cine.home||cine.k==='part'||cine.k==='cured'||(codexOpen&&menuTab==='me')?1:.22+.78*S.parts.length/8,dt,t);
  if(p.grounded&&hs<.5&&!p.bike&&p.atkT<=0){B.scale.y*=1+Math.sin(t*2.4)*.012;al.head.rotation.y=Math.sin(t*.6)*.25;al.head.rotation.x=Math.sin(t*.9)*.05}else al.head.rotation.y=lerp(al.head.rotation.y,0,damp(6,dt));
  al.g.visible=!(p.inv>0&&Math.floor(t*14)%2===0);
  const b=PL.blob;b.visible=!sunL.castShadow;if(b.visible){const T=W.T,h=Math.max(T.H(up),T.seaR+.02),alt=p.pos.length()-h;b.position.copy(up).multiplyScalar(h+.04);b.quaternion.setFromUnitVectors(new V3(0,0,1),up);b.material.opacity=clamp(.32-alt*.04,0,.32)}
  bloopStep(dt);
}
function bloopStep(dt){if(!bloop)return;const b=bloop,up=_up.copy(PL.pos).normalize(),r=_r.crossVectors(PL.face,up).normalize();
  if(b.hide||!player.visible||cine.k==='tunnel'){b.g.visible=false;return}b.g.visible=true;
  const tgt=_t.copy(PL.pos).addScaledVector(up,1.85+Math.sin(clock*2)*.12).addScaledVector(r,-.75).addScaledVector(PL.face,-.35);if(b.pos.lengthSq()<1)b.pos.copy(tgt);
  b.vel.addScaledVector(_n.subVectors(tgt,b.pos),dt*30).multiplyScalar(1-dt*7);b.pos.addScaledVector(b.vel,dt);if(b.pos.distanceTo(tgt)>6)b.pos.copy(tgt);b.g.position.copy(b.pos);
  const look=camera.position.clone().lerp(PL.pos,.3);b.g.up.copy(up);b.g.lookAt(look);b.ring.rotation.z+=dt*8;b.talkT-=dt;const tk=b.talkT>0?.6+Math.abs(Math.sin(clock*18))*.6:1;
  b.eyes.forEach(e=>e.scale.y=(Math.sin(clock*.9)>.97?.1:1)*tk);b.tip.material.color.setHSL(b.talkT>0?(clock*2)%1:.92,.9,.7)}
const _lk=new V3();
function camFollow(){
  const p=PL,up=_up.copy(p.pos).normalize(),R=W.R,pv=smooth(15,R*2.1,p.dist);
  const pitch=lerp(p.pitch+(p.bike?.06:0),1.32,pv),cd=p.dist;
  _tg.copy(player.position).addScaledVector(up,1.25);
  _cp.copy(_tg).addScaledVector(p.camF,-cd*Math.cos(pitch)).addScaledVector(up,cd*Math.sin(pitch));
  _lk.copy(_tg).multiplyScalar(1-pv);
  _cd.copy(_cp).normalize();const ch=Math.max(W.T.H(_cd),W.T.seaR)+.7;if(_cp.length()<ch)_cp.copy(_cd).multiplyScalar(ch);
  if(pv<.5&&W.islands&&W.islands.length){const blk=q=>{for(const is of W.islands){if(is.stair)continue;const ax=is.dir,a=q.dot(ax);if(a<=0)continue;const alt=q.length(),rr=_r.copy(q).addScaledVector(ax,-a).length(),top=(is.top||is.base)+.9,bot=(is.top||is.base)-.6-is.rad*1.7;if(alt>bot-.4&&alt<top&&rr<is.rad*1.25+.6)return true}return false};
    let t=1;_n.copy(_cp);if(blk(_cp)){for(let k=0;k<7&&blk(_cp);k++){t-=.12;_cp.copy(_tg).lerp(_n,t)}}p.camT=lerp(p.camT==null?1:p.camT,t,t<(p.camT||1)?.35:.06);_cp.copy(_tg).lerp(_n,p.camT)}
  if(W.ship&&pv<.5){const sc=_n.copy(W.ship.g.position).addScaledVector(W.ship.dir,1.4),dd=_cp.distanceTo(sc);if(dd<3.8)_cp.sub(sc).setLength(3.8).add(sc)}
  if(p.shake>0){_cp.x+=(Math.random()-.5)*p.shake;_cp.y+=(Math.random()-.5)*p.shake;_cp.z+=(Math.random()-.5)*p.shake}
  PL.camUpT=_n.copy(up).lerp(p.camF,smooth(.15,.8,pv)).normalize().clone();
  return pv;
}
/* ---------- environment ---------- */
function env(up){
  const w=W;if(!w.sunAx){const f=new V3();tangent(up,_x,f);w.sunAx=_x.clone();w.sunRef=up.clone().applyAxisAngle(w.sunAx,-.55);w.sunDir=new V3();w.t0=clock;
    w.cfD=new G.Color(w.C.fogD);w.cfN=new G.Color(w.C.fogN);w.chD=new G.Color(w.C.skyD[1]);w.chN=new G.Color(w.C.skyN[1]);w.cg=new G.Color(w.C.g[1]).multiplyScalar(.6);w.cst=new G.Color('#59606e');sunL.color.set(w.C.sun);const L=new G.Color(w.C.g[2]);w.lx=clamp(1.25-(.2126*L.r+.7152*L.g+.0722*L.b)*.6,.62,1);
    const sk=new G.Color(w.C.skyD[1]),bri=.2126*sk.r+.7152*sk.g+.0722*sk.b;w.bloomK=bri>.75?.24:bri>.6?.3:.4;if(bloom&&!wardFx.on)bloom.strength=w.bloomK}
  const sd=w.sunDir.copy(w.sunRef).applyAxisAngle(w.sunAx,(clock-w.t0)*.015);if(w.D.pocket)sd.copy(up).applyAxisAngle(w.sunAx,-.6).normalize();const el=up.dot(sd),night=w.b.id==='void',wx=w.wx,cl=wx?wx.cl:0,fg=wx?wx.fog:0;let day=smooth(-.3,.3,el);if(night)day*=.12;
  w.day=day;EMI.value=.3+.7*(1-day);PL.light.intensity=.9*(1-day*.85);const u=w.sky.material.uniforms;u.sun.value.copy(sd);u.up.value.copy(up);u.day.value=day;u.cl.value=cl;
  sunL.position.copy(PL.pos).addScaledVector(sd,60);sunL.target.position.copy(PL.pos);sunL.intensity=smooth(-.08,.25,el)*(night?.2:.92)*(1-cl*.35)*w.lx;
  hemi.position.copy(up);hemi.intensity=(.32+.36*day)*(1-cl*.15)*(.4+.6*w.lx)*.95;if(typeof fillL!=='undefined'){fillL.position.copy(PL.pos).addScaledVector(sd,-40).addScaledVector(up,25);fillL.target.position.copy(PL.pos);fillL.intensity=.22+.18*day}hemi.color.copy(w.chN).lerp(w.chD,day);hemi.groundColor.copy(w.cg);
  w.flash=Math.max(0,(w.flash||0)-.016*4);amb.intensity=(.16+.2*(1-day))*.8+w.flash*1.6;
  scene.fog.color.copy(w.cfN).lerp(w.cfD,day).lerp(w.cst,cl*.4).multiplyScalar(.88);w.stars.material.opacity=Math.max(w.starMin*(1-cl),((1-day)*.85+.05)*(1-cl));
  const cd=camera.position.distanceTo(PL.pos),fk=1-fg*.4;scene.fog.near=(cd*.9+16)*fk;scene.fog.far=(cd*1.6+80)*fk;
  w.atm.material.uniforms.o.value=smooth(w.R*1.7,w.R*2.5,camera.position.length())*.8;
  w.parts.pts.material.opacity=w.parts.kind==='fire'?.1+.7*(1-day):w.parts.kind==='snow'?.75:.15+.5*(1-day);
  if(w.clouds){w.cloudM.color.setRGB(1,1,1).lerp(w.cst,cl*.5).multiplyScalar(.5+.5*Math.max(day,.25));w.cloudM.opacity=.55+cl*.25}
  if(w.aur)w.aur.material.uniforms.o.value=(w.b.id==='frost'?.7:wx&&wx.cur==='aurora'?wx.k:0)*(1-day*.8);
  return day;
}
/* ---------- world animation ---------- */
function animWorld(dt){
  const w=W;w.seaT.value=clock;
  w.islands.forEach(is=>{is.top=is.base+Math.sin(clock*.7+is.ph)*(is.stair?.1:.28);is.mesh.position.copy(is.dir).multiplyScalar(is.top)});
  w.sparks.forEach(s=>{if(s.taken)return;if(!s.mag)s.g.position.copy(s.dir).multiplyScalar((s.isl?s.isl.top+s.off:s.alt)+Math.sin(clock*2.2+s.ph)*.16);s.c.rotation.y+=dt*2.2;const h=s.g.userData.halo;if(h){const k=(clock*.8+s.ph)%1;h.scale.setScalar(.6+k*1.2);h.material.opacity=.7*(1-k)}
    s.g.quaternion.copy(camera.quaternion)});
  w.rings.forEach(g=>{g.m.rotation.z+=g.s*dt});if(w.shell)w.shell.rotation.y+=dt*.004;if(w.clouds)w.clouds.rotation.y+=dt*.006;if(w.skyPlanet)w.skyPlanet.rotation.y+=dt*.01;
  w.moons.forEach(m=>{m.m.position.copy(m.ref).applyAxisAngle(m.ax,clock*m.sp+m.ph).multiplyScalar(m.dist);m.m.rotation.y+=dt*.1});
  w.spin.forEach(sp=>{for(let i=0;i<sp.ms.length;i++){if(sp.ms[i].dead)continue;if(sp.ax==='y')_tm.makeRotationY(clock*sp.sp[i]+sp.ph[i]);else _tm.makeRotationZ(clock*sp.sp[i]+sp.ph[i]);_tm.setPosition(0,sp.lift,0);_sm.multiplyMatrices(sp.ms[i],_tm);sp.ims.forEach(im=>im.setMatrixAt(i,_sm))}sp.ims.forEach(im=>im.instanceMatrix.needsUpdate=true)});
  animShip(dt);animExit(dt);animPortals(dt);animChests(dt);lifeStep(dt);
  const T=w.T,pd=_up.copy(PL.pos).normalize(),happy=w.D.ci!==undefined&&(S.bosses[w.D.ci]||w.D.home);
  w.inh.forEach(n=>{const dp=n.m.position.distanceTo(PL.pos);
    if(n.cheer>0){n.cheer-=dt;n.speed=0;n.face.copy(toward(n.dir,pd));n.hop=Math.abs(Math.sin(clock*9+n.ph))*.4}
    else if(dp<3.6&&cine.k==='play'){n.speed=0;n.face.copy(toward(n.dir,pd));n.hop=Math.abs(Math.sin(clock*7+n.ph))*(happy?.2:.1)}
    else{n.timer-=dt;if(n.timer<0){n.timer=1.4+Math.random()*3;if(Math.random()<.35)n.speed=0;else{n.speed=.7+Math.random()*.8;n.fwd.applyAxisAngle(n.dir,(Math.random()-.5)*2.6)}}
      if(n.dir.angleTo(w.village)*w.R>6.5)n.fwd.lerp(toward(n.dir,w.village),damp(3,dt));
      if(n.speed>0){const nd=_n.copy(n.dir).addScaledVector(n.fwd,n.speed*dt/w.R).normalize();let blocked=T.H(nd)<T.seaR+.15;
        if(!blocked)for(const c of w.colliders){if(c.dead)continue;if(c.p.distanceToSquared(_t.copy(nd).multiplyScalar(c.p.length()))<(c.r+.3)**2){blocked=true;break}}
        if(blocked){n.fwd.negate();n.timer=.6}else n.dir.copy(nd)}
      n.fwd.addScaledVector(n.dir,-n.fwd.dot(n.dir)).normalize();if(n.speed>0)n.face.lerp(n.fwd,damp(6,dt));n.hop=n.speed>0?Math.abs(Math.sin(clock*9+n.ph))*.13:(happy?Math.max(0,Math.sin(clock*3+n.ph*3))*.08:0)}
    n.face.addScaledVector(n.dir,-n.face.dot(n.dir)).normalize();
    n.m.position.copy(n.dir).multiplyScalar(T.H(n.dir)+n.hop);basisQ(n.dir,n.face,_qa);n.m.quaternion.slerp(_qa,damp(10,dt));const sq=1+(n.hop>0?-.06:Math.sin(clock*2+n.ph)*.02);n.m.scale.set(n.s/Math.sqrt(sq),n.s*sq,n.s/Math.sqrt(sq))});
  const P=w.parts,pos=P.pos,vel=P.vel,sR=16;
  const respawn=i=>{const d=_d.copy(pd).addScaledVector(randDir(Math.random),Math.random()*sR/w.R).normalize(),h=Math.max(T.H(d),T.seaR)+(P.kind==='snow'?5+Math.random()*7:.3+Math.random()*5.5);pos[i*3]=d.x*h;pos[i*3+1]=d.y*h;pos[i*3+2]=d.z*h;vel[i*3]=vel[i*3+1]=vel[i*3+2]=0};
  if(!P.init){for(let i=0;i<P.n;i++)respawn(i);P.init=true}
  const kd=P.kind,pr=PL.pos.length(),rad=kd==='snow'?-1.5:kd==='embers'?1.3:kd==='bubbles'?1.1:kd==='spores'?.25:0,jit=kd==='snow'?.6:1.2;
  for(let i=0;i<P.n;i++){const j=i*3;let x=pos[j],y=pos[j+1],z=pos[j+2];const l=Math.hypot(x,y,z);
    vel[j]+=(Math.random()-.5)*jit*dt*6;vel[j+1]+=(Math.random()-.5)*jit*dt*6;vel[j+2]+=(Math.random()-.5)*jit*dt*6;vel[j]*=.97;vel[j+1]*=.97;vel[j+2]*=.97;
    x+=(vel[j]+x/l*rad)*dt;y+=(vel[j+1]+y/l*rad)*dt;z+=(vel[j+2]+z/l*rad)*dt;pos[j]=x;pos[j+1]=y;pos[j+2]=z;
    const dx=x-PL.pos.x,dy=y-PL.pos.y,dz=z-PL.pos.z;if(dx*dx+dy*dy+dz*dz>sR*sR*1.3||(kd==='snow'&&l<pr-3)||(kd!=='snow'&&l>pr+9))respawn(i)}
  P.pts.geometry.attributes.position.needsUpdate=true;
}
