/* ---------- weapons ---------- */
function targets(maxD){const p=PL,out=[];const add=(pos,o,kind,pri)=>{const d=pos.distanceTo(p.pos);if(d<=maxD)out.push({pos,o,kind,d,pri:pri||1})};
  W.en.forEach(e=>{if(!e.dead)add(e.m.g.position.clone().addScaledVector(e.dir,e.m.hgt*.5),e,'e')});
  (W.spires||[]).forEach(z=>{if(!z.dead)add(z.g.position.clone().addScaledVector(z.dir,1.4),z,'s',.8)});
  if(W.boss&&W.boss.live)bossAims().forEach(a=>add(a.pos,a,'b',a.weak?3:.5));
  if(W.mg&&W.mg.targets)W.mg.targets().forEach(t=>add(t.pos,t,'t',2));return out}
function nearestTarget(maxD,cone){const p=PL;let best=null,bs=1e9;for(const t of targets(maxD)){_t.subVectors(t.pos,p.pos);const a=_t.normalize().dot(p.face);if(a<(cone==null?.3:cone)&&t.d>4)continue;const s=t.d*(2-a)/t.pri;if(s<bs){bs=s;best=t}}return best}
function hitTarget(t,dmg,src,kind){if(t.kind==='e')hitEnemy(t.o,dmg,src,kind);else if(t.kind==='s')hitSpire(t.o,dmg);else if(t.kind==='b')bossHit(t.pos,.1,dmg,kind,true);else if(t.kind==='t'&&W.mg)W.mg.hitT(t,kind)}
function hitAt(pos,rad,dmg,src,kind,hits){let any=false;
  for(const e of [...W.en]){if(hits&&hits.has(e))continue;if(e.m.g.position.clone().addScaledVector(e.dir,e.m.hgt*.5).distanceTo(pos)<e.m.rad+rad){if(hits)hits.add(e);hitEnemy(e,dmg,src,kind);any=true;if(kind==='frost'){e.chill=(e.chill||0)+1;if(e.chill>=(S.weps.frost>=3?1:S.weps.frost>=2?2:3)){e.chill=0;freezeEnemy(e,3)}}if(hits&&kind!=='star'&&kind!=='beam'&&kind!=='hammer')return true}}
  for(const z of W.spires||[]){if(z.dead||(hits&&hits.has(z)))continue;if(z.g.position.clone().addScaledVector(z.dir,1.4).distanceTo(pos)<1.3+rad){if(hits)hits.add(z);hitSpire(z,dmg);any=true;if(hits&&kind!=='star'&&kind!=='hammer')return true}}
  if(W.boss&&W.boss.live&&!(hits&&hits.has(W.boss))){const r=bossHit(pos,rad,dmg,kind);if(r){if(hits)hits.add(W.boss);any=true;if(hits&&kind!=='star')return true}}
  if(W.mg&&W.mg.hitAt&&W.mg.hitAt(pos,rad,kind))any=true;
  if(kind!=='frost'){for(const c of W.colliders){if(c.dead||!c.br||(hits&&hits.has(c)))continue;_d.subVectors(pos,c.p);const al=_d.dot(c.d);if(al<-.3||al>c.h+.3)continue;_d.addScaledVector(c.d,-al);if(_d.length()<c.r+rad){if(hits)hits.add(c);breakProp(c,kind==='hammer'?4:kind==='star'?2:1);any=true;if(hits&&kind!=='star'&&kind!=='hammer')return true}}}
  return any}
function muzzle(){const up=PL.pos.clone().normalize(),r=_r.crossVectors(PL.face,up).normalize();return PL.pos.clone().addScaledVector(up,.75).addScaledVector(PL.face,.45).addScaledVector(r,.28)}
function fire(){const p=PL,w=W,id=S.wep;if(!hasW(id)||p.fireCD>0||id==='beam'||p.bike&&id==='hammer'||PAUSED)return;const lv=S.weps[id],up=p.pos.clone().normalize();
  const tg=nearestTarget(id==='hammer'?3.5:id==='zap'?13:20,W.mg?-1:id==='hammer'?.2:0),f=tg?toward(up,tg.pos.clone().normalize()):p.face.clone();if(tg&&!p.bike)p.face.copy(f);
  const mz=muzzle(),mkP=(o)=>{const q=Object.assign({dir:mz.clone().normalize(),fwd:f.clone(),alt:mz.length(),own:'p',kind:id,hits:new Set(),tgt:tg,life:1.2,spd:20,dmg:1},o);w.group.add(q.m);w.proj.push(q);return q};
  p.atkT=p.atkDur=id==='hammer'?.42:.18;p.atkK=id==='hammer'?'hammer':id==='star'||id==='fizz'?'throw':'shoot';p.fired=(p.fired||0)+1;
  if(id==='ray'){const shot=(side)=>{const m=new G.Group();const c=new G.Mesh(cyl(.05,.05,.55,8),mB('#e8ffff'));c.rotation.x=Math.PI/2;m.add(c);const r2=new G.Mesh(tor(.13,.025,6,16),new G.MeshBasicMaterial({color:'#7ff8ff',transparent:true,opacity:.9,blending:G.AdditiveBlending,depthWrite:false}));m.add(r2,glowSprite('#7ff8ff',.9,.85));m.userData.r=r2;
      const q=mkP({m,spd:28,life:.9,dmg:1+(lv>=2?.5:0)});if(side){const rr=_r.crossVectors(f,q.dir).normalize();q.dir.addScaledVector(rr,side*.3/q.alt).normalize()}};shot(0);if(lv>=3)later(.07,()=>{if(W===w)shot(0)});p.fireCD=[.32,.24,.22][lv-1];SFX.ray(lv)}
  else if(id==='hammer'){p.atkLock=1;SFX.swing();later(.19,()=>{if(W!==w)return;p.atkLock=0;const at=p.pos.clone().addScaledVector(p.face,1.2).addScaledVector(up,.5);hitAt(at,1.4,3+lv,p.pos,'hammer',new Set());const g=p.pos.clone().addScaledVector(p.face,1.3);
      const gd=g.clone().normalize();const gh=Math.max(w.T.H(gd),w.T.seaR);SFX.hammer();buzz([20,20,50]);p.shake=Math.max(p.shake,.35);puff(gd.clone().multiplyScalar(gh+.1),'#ffb04a',14,5,.5,.5);puff(gd.clone().multiplyScalar(gh+.1),'#ffffff',10,4,.6,.5);
      spawnDebris(gd.clone().multiplyScalar(gh+.2),[new G.Color(w.C.g[1]),new G.Color(w.C.rock)],6,4,.4);shockRing(gd,gh,[2.6,3.2,4][lv-1],'#ffb04a',1+(lv>=3?1:0));if(w.boss&&w.boss.live)bossStomp(gd.clone().multiplyScalar(gh),1.6,'hammer')});p.fireCD=[.7,.62,.55][lv-1]}
  else if(id==='star'){const mkS=(ang)=>{const m=new G.Group(),sp=new G.Group();sp.add(mk(new G.ExtrudeGeometry(starShape(.34,.13),{depth:.06,bevelEnabled:false}),mS('#ffd23a',{metalness:.6,roughness:.2,emissive:'#7a5a00'}),[0,0,0],null,[Math.PI/2,0,0]));m.add(sp,glowSprite('#ffe27a',1.4,.6));m.userData.sp=sp;
      const q=mkP({m,spd:20,life:3.2,dmg:[2,3,3][lv-1],trav:0,maxT:[11,14,14][lv-1],back:false,tgt:null});q.fwd.applyAxisAngle(q.dir,ang)};if(w.proj.filter(q=>q.kind==='star').length>=(lv>=3?2:1))return;mkS(0);if(lv>=3)mkS(.5);p.fireCD=.28;SFX.starT()}
  else if(id==='fizz'){const m=wepModel('fizz',lv);m.scale.setScalar(1.2);const d0=tg?Math.min(tg.d,12):8;const q=mkP({m,spd:Math.max(9,d0*1.25),life:3,dmg:0,vy:7,y:0,lob:1,tgt:null});p.fireCD=[.95,.85,.75][lv-1];SFX.fizzT();SFX.fizzHiss()}
  else if(id==='zap'){const n=[3,4,6][lv-1];let cur=tg,from=mz.clone(),used=new Set(),pts=[from.clone()];
      for(let k=0;k<n&&cur;k++){used.add(cur.o);pts.push(cur.pos.clone());hitTarget(cur,2,from,'zap');from=cur.pos.clone();let nx=null,bd=6;for(const t of targets(30)){if(used.has(t.o))continue;const d=t.pos.distanceTo(from);if(d<bd){bd=d;nx=t}}cur=nx}
      if(pts.length<2){pts.push(mz.clone().addScaledVector(f,6))}bolt(pts,'#b8c8ff');hitProps(pts[pts.length-1],1,1);p.fireCD=[.7,.6,.5][lv-1];SFX.zap();buzz(15)}
  else if(id==='bees'){const n=[4,5,7][lv-1];for(let k=0;k<n;k++){const m=new G.Group();m.add(mk(sph(.09,8,6),mS('#ffd23a',{emissive:'#5a4000'}),[0,0,0],[1,.85,1.3]),mk(sph(.092,8,6),mS('#2a2030'),[0,0,-.03],[1.02,.4,.9]));const wg=new G.Mesh(new G.CircleGeometry(.08,6),new G.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.6,side:G.DoubleSide}));wg.position.y=.08;m.add(wg);m.userData.wg=wg;
      const q=mkP({m,spd:11+Math.random()*3,life:4.5,dmg:1,bee:1,tgt:null,wob:Math.random()*TAU});q.fwd.applyAxisAngle(q.dir,(k-(n-1)/2)*.5);q.alt+=Math.random()*.6}p.fireCD=[1.6,1.4,1.2][lv-1];SFX.bees()}
  else if(id==='frost'){for(let k=0;k<5;k++){const m=new G.Group();m.add(mk(oct(.1),mB('#dff6ff'),[0,0,0],[1,1,2.2]),glowSprite('#9fe8ff',.6,.7));const q=mkP({m,spd:16+Math.random()*4,life:.55,dmg:.5});q.fwd.applyAxisAngle(q.dir,(Math.random()-.5)*.5);q.alt+=(Math.random()-.5)*.4}p.fireCD=.26;SFX.frost()}
  else if(id==='hole'){const m=new G.Group();m.add(new G.Mesh(sph(.28,14,10),mB('#120820')),glowSprite('#c58bff',1.8,.9));const r2=new G.Mesh(tor(.42,.04,6,24),mB('#c58bff'));m.add(r2);m.userData.r=r2;mkP({m,spd:11,life:1.1,dmg:0,tgt:null});p.fireCD=[2.2,1.9,1.6][lv-1];SFX.holeT()}
  buzz(6);puff(mz,WEPS[id].c,4,2,.3,.2);if(PL.al.wepM)PL.al.wepM.position.z=-.08;learn('attack')}
function shockRing(dir,h,r,col,dmg){const w=W,m=new G.Mesh(tor(1,.1,6,48),new G.MeshBasicMaterial({color:col,transparent:true,opacity:.9,blending:G.AdditiveBlending,depthWrite:false}));place(m,dir,h+.15);m.rotateX(Math.PI/2);w.group.add(m);
  w.haz.push({type:'pring',m,t:0,tt:.35,r,dir:dir.clone(),dmg,hits:new Set()})}
function bolt(pts,col){const w=W,seg=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],n=6;let prev=a.clone();for(let k=1;k<=n;k++){const q=a.clone().lerp(b,k/n);if(k<n)q.add(_t.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(.5));seg.push(prev.clone(),q.clone());prev=q}}
  const ln=new G.LineSegments(new G.BufferGeometry().setFromPoints(seg),new G.LineBasicMaterial({color:col,transparent:true,opacity:1,blending:G.AdditiveBlending}));ln.frustumCulled=false;w.group.add(ln);w.haz.push({type:'flash',m:ln,t:0,tt:.22});pts.slice(1).forEach(p=>puff(p,col,5,3,.4,.3))}
function swapWeapon(d){const own=WORDER.filter(hasW);if(own.length<2)return;S.wep=own[(own.indexOf(S.wep)+(d||1)+own.length)%own.length];equipWep(S.wep)}
function equipWep(id){if(!hasW(id))return;S.wep=id;SFX.equip();buzz(8);holdWeapon();setHUD();save();floatTxt(WEPS[id].n,WEPS[id].c)}
function vortexAt(pos,lv){const w=W,m=new G.Group();m.add(new G.Mesh(sph(.55,16,12),mB('#0a0410')),glowSprite('#c58bff',4.5,.8));const ring=new G.Mesh(tor(1.5,.07,6,40),new G.MeshBasicMaterial({color:'#c58bff',transparent:true,opacity:.8,blending:G.AdditiveBlending,depthWrite:false}));m.add(ring);
  const disk=new G.Mesh(new G.RingGeometry(.6,2.4,40),new G.MeshBasicMaterial({color:'#7a3aff',transparent:true,opacity:.35,side:G.DoubleSide,blending:G.AdditiveBlending,depthWrite:false}));m.add(disk);
  m.position.copy(pos);basisQ(pos.clone().normalize(),PL.camF,m.quaternion);ring.rotation.x=disk.rotation.x=Math.PI/2;w.group.add(m);w.haz.push({type:'vortex',m,ring,disk,t:0,tt:1.4,lv,pos:pos.clone(),rad:[5,6.5,8][lv-1]})}
function fizzBoom(pos,lv){const r=[2.6,3.1,3.7][lv-1];SFX.fizzBoom();buzz([20,30,40]);PL.shake=Math.max(PL.shake,.3);puff(pos,'#e8ffd8',24,5,.8,.8);puff(pos,'#9fff7a',16,4,.6,.7);for(let k=0;k<10;k++)puff(pos.clone().add(_t.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(r)),'#ffffff',1,1,.5,1);
  hitAt(pos,r,[3,4,5][lv-1],pos,'fizz');const d=pos.clone().normalize();shockRing(d,Math.max(W.T.H(d),W.T.seaR),r,'#9fff7a',0)}
function beamStep(dt){const p=PL,w=W;const want=inp.fireAuto&&S.wep==='beam'&&hasW('beam')&&cine.k==='play'&&!codexOpen&&!PAUSED;p.beamOn=want;
  if(!w.beam){const g=new G.Group();const c=new G.Mesh(new G.CylinderGeometry(.06,.06,1,8,1,true),new G.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.95,blending:G.AdditiveBlending,depthWrite:false}));const o=new G.Mesh(new G.CylinderGeometry(.18,.18,1,10,1,true),new G.MeshBasicMaterial({color:'#ff8fd8',transparent:true,opacity:.45,blending:G.AdditiveBlending,depthWrite:false}));g.add(c,o);g.userData.o=o;w.beam=g;w.beam.traverse(x=>x.frustumCulled=false);w.group.add(g);
    w.beamGl=glowSprite('#ffffff',1.6,.9);w.group.add(w.beamGl)}
  w.beam.visible=w.beamGl.visible=want;if(!want)return;p.atkT=p.atkDur=.1;p.atkK='shoot';const lv=S.weps.beam,rate=[5,7,9][lv-1],up=p.pos.clone().normalize();
  const tg=nearestTarget(14);if(tg&&!p.bike)p.face.lerp(toward(up,tg.pos.clone().normalize()),damp(10,dt)).normalize();
  const st=muzzle(),ax=_n.crossVectors(up,p.face).normalize(),alt=st.length(),tAlt=tg?tg.pos.length():alt;let end=null,hitT=null;
  for(let s=.5;s<=14;s+=.5){const a=s/alt,pt=st.clone().normalize().applyAxisAngle(ax,a).multiplyScalar(lerp(alt,tAlt,Math.min(1,s/Math.max(1,tg?tg.d:14))));if(pt.length()<w.T.H(pt.clone().normalize())+.1){end=pt;break}
    end=pt;let hit=false;for(const t of targets(30)){if(t.pos.distanceTo(pt)<(t.kind==='e'?t.o.m.rad+.3:t.kind==='b'?.9:1)){hitT=t;hit=true;break}}if(hit)break;
    for(const c of w.colliders){if(c.dead||!c.br)continue;_d.subVectors(pt,c.p);const al=_d.dot(c.d);if(al<0||al>c.h)continue;_d.addScaledVector(c.d,-al);if(_d.length()<c.r+.15){hitT={kind:'c',o:c};hit=true;break}}if(hit)break}
  if(hitT){const o=hitT.o;o.bacc=(o.bacc||0)+rate*dt;if(o.bacc>=1){o.bacc-=1;if(hitT.kind==='c')breakProp(o,1);else hitTarget(hitT,1,st,'beam')}if(Math.random()<dt*30)puff(end,'#ffffff',1,3,.4,.25)}
  else if(!(w.bossBody&&0))bossHit(end,.4,0,'beam');
  const mid=st.clone().add(end).multiplyScalar(.5),len=st.distanceTo(end);w.beam.position.copy(mid);w.beam.quaternion.setFromUnitVectors(YV,_t.subVectors(end,st).normalize());const wv=1+Math.sin(clock*40)*.25*(lv>=3?1.5:1);w.beam.scale.set(wv,len,wv);
  w.beam.userData.o.material.color.setHSL((clock*.8)%1,.9,.7);w.beamGl.position.copy(end);w.beamGl.material.color.setHSL((clock*.8+.3)%1,.9,.8)}
function updProj(dt){const w=W,T=w.T,pc=_cp;for(let i=w.proj.length-1;i>=0;i--){const q=w.proj[i];q.life-=dt;
  if(q.upd){if(q.upd(q,dt)){w.group.remove(q.m);disposeObj(q.m);w.proj.splice(i,1)}continue}
  if(q.kind==='star'){q.trav+=q.spd*dt;if(!q.back&&q.trav>q.maxT){q.back=true;q.hits.clear()}if(q.back){q.fwd.lerp(toward(q.dir,PL.pos.clone().normalize()),damp(9,dt));q.alt=lerp(q.alt,PL.pos.length()+.75,damp(5,dt))}q.m.userData.sp.rotation.y+=dt*24;if(Math.random()<dt*8)SFX.starW()}
  else if(q.bee){q.wob+=dt*12;if(!q.tgt||(q.tgt.o&&q.tgt.o.dead)){q.retarget=(q.retarget||0)-dt;if(q.retarget<=0){q.retarget=.3;let best=null,bd=16;for(const t of targets(40)){const d=t.pos.distanceTo(q.m.position);if(d<bd){bd=d;best=t}}q.tgt=best}}
    if(q.tgt){const tp=q.tgt.kind==='e'?q.tgt.o.m.g.position.clone().addScaledVector(q.tgt.o.dir,q.tgt.o.m.hgt*.5):q.tgt.pos;q.fwd.lerp(toward(q.dir,tp.clone().normalize()),damp(5,dt));q.alt=lerp(q.alt,tp.length(),damp(4,dt))}else{q.fwd.applyAxisAngle(q.dir,Math.sin(q.wob)*dt*3)}
    q.m.userData.wg.rotation.x=Math.sin(clock*60)*.6}
  else if(q.lob){q.vy-=18*dt;q.y+=q.vy*dt;q.alt+=q.vy*dt;q.m.rotation.x+=dt*10}
  else if(q.tgt&&q.tgt.o&&!q.tgt.o.dead&&q.kind!=='hole'){const tp=q.tgt.pos;q.fwd.lerp(toward(q.dir,tp.clone().normalize()),damp(q.kind==='ray'?5:3,dt));q.alt=lerp(q.alt,tp.length(),damp(5,dt))}
  if(q.own==='e'&&q.tAlt)q.alt=lerp(q.alt,q.tAlt,damp(1.2,dt));
  if(q.m.userData.r)q.m.userData.r.rotation.z+=dt*12;
  q.fwd.addScaledVector(q.dir,-q.fwd.dot(q.dir)).normalize();const ax=_n.crossVectors(q.dir,q.fwd).normalize(),an=q.spd*dt/q.alt;q.dir.applyAxisAngle(ax,an).normalize();q.fwd.applyAxisAngle(ax,an);
  q.m.position.copy(q.dir).multiplyScalar(q.alt);basisQ(q.dir,q.fwd,q.m.quaternion);const gh=T.H(q.dir);let hit=q.life<=0||(q.kind!=='star'&&!q.bee&&q.alt<Math.max(gh,q.lob?T.seaR:-1)+.05),pos=q.m.position;
  if(q.own==='p'&&!hit){const r=q.kind==='bees'?.35:q.kind==='frost'?.4:q.kind==='star'?.5:.35;
    if(q.kind!=='hole'&&q.kind!=='fizz'&&hitAt(pos,r,q.dmg,PL.pos,q.kind,q.hits)){if(q.kind!=='star'){hit=true;if(q.kind==='ray')SFX.rayHit();if(q.bee)SFX.beeHit()}}
    if((q.kind==='hole'||q.kind==='fizz')&&targets(30).some(t=>t.pos.distanceTo(pos)<(t.kind==='b'?1.2:.9)))hit=true;
    if(q.kind==='star'&&q.back&&pos.distanceTo(PL.pos)<1.4){hit=true;q.caught=true;SFX.catch()}}
  if(!hit&&q.own==='e'){pc.copy(PL.pos).addScaledVector(PL.pos.clone().normalize(),.6);if(pc.distanceTo(pos)<.75){hurt(q.dmg,pos);hit=true}}
  if(hit){if(q.kind==='hole')vortexAt(pos.clone(),S.weps.hole);else if(q.kind==='fizz')fizzBoom(pos.clone(),S.weps.fizz);else if(!q.caught)puff(pos,q.own==='p'?WEPS[q.kind].c:'#ff3b6b',5,2,.3,.3);w.group.remove(q.m);disposeObj(q.m);w.proj.splice(i,1)}}
  if(PL.al&&PL.al.wepM)PL.al.wepM.position.z=lerp(PL.al.wepM.position.z,.06,damp(12,dt))}
function toggleBike(){const p=PL;if(!has('board')||p.bikeCD>0||cine.k!=='play'||PAUSED)return;p.bike=!p.bike;p.bikeCD=.6;if(p.grounded){p.vr=4;p.grounded=false;p.sq=1.2}(p.bike?SFX.boardOn:SFX.boardOff)();puff(p.pos,trailC(),14,3,.5,.5);buzz(20);p.rode=(p.rode||0)+1;setHUD()}
