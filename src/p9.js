/* ---------- gloomies: little gloom creatures with big feelings ---------- */
const EXCL=canvasTex(64,64,(x)=>{x.fillStyle='#ffe066';x.strokeStyle='#2a1f4a';x.lineWidth=8;x.font='900 54px Fredoka,sans-serif';x.textAlign='center';x.strokeText('!',32,52);x.fillText('!',32,52)});
const STUNT=canvasTex(64,64,(x)=>{x.fillStyle='#fff3a8';x.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,r=i%2?12:28;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}x.fill()});
const ICEM=new G.MeshPhongMaterial({color:'#bfeaff',emissive:'#2a5a7a',transparent:true,opacity:.55,shininess:150,specular:'#ffffff',depthWrite:false});
function enemyMesh(type){
  const g=new G.Group(),B=new G.Group();g.add(B);const body=new G.MeshStandardMaterial({color:'#3a1a55',roughness:.22,metalness:.1,emissive:'#4a1070',emissiveIntensity:.55}),eyeW=mB('#fff4fb'),iris=mB('#ff3b8b'),pup=mB('#14081e'),dk=mS('#1a0c26',{roughness:.5});
  const a=(geo,m,p,s,r,par)=>mk(geo,m,p,s,r,par||B);const eyes=[];let rad=.5,hgt=.8;const ud={};
  const eye=(x,y,z,s,par)=>{const e=new G.Group();e.position.set(x,y,z);(par||B).add(e);mk(sph(s,14,12),eyeW,[0,0,0],null,null,e);const ir=new G.Group();e.add(ir);mk(sph(s*.55,10,8),iris,[0,0,s*.6],null,null,ir);mk(sph(s*.28,8,6),pup,[0,0,s*.88],null,null,ir);mk(sph(s*.12,6,4),eyeW,[s*.15,s*.18,s*.95],null,null,ir);eyes.push({e,ir});return e};
  if(type==='spitter'){a(new G.SphereGeometry(.5,18,10,0,TAU,0,Math.PI/2),body,[0,0,0],[1,.9,1]);a(sph(.2,10,8),mB('#ff3b8b'),[0,.12,0]);const gs=glowSprite('#ff3b8b',1.4,.6);gs.position.y=.12;B.add(gs);ud.core=gs;
    eye(0,.22,.36,.13);ud.ten=[0,1,2,3,4,5].map(k=>{const an=k/6*TAU,t=new G.Group();t.position.set(Math.cos(an)*.32,0,Math.sin(an)*.32);B.add(t);mk(cone(.06,.6,6),body,[0,-.3,0],null,[Math.PI,0,0],t);return t});hgt=.6}
  else if(type==='bruiser'){rad=1.15;hgt=1.4;a(ico(.7,1),body,[0,.62,0],[1.25,.8,1.4]);const sh=mS('#5a4a7a',{metalness:.5,roughness:.3});[-1,1].forEach(s=>a(new G.SphereGeometry(.55,14,8,0,Math.PI),sh,[s*.2,.78,-.05],[1,.7,1.3],[0,s>0?0:Math.PI,s*.25]));
    a(cone(.13,.6,8),sh,[0,.85,.95],null,[1.3,0,0]);[-1,1].forEach(s=>eye(s*.25,.78,.82,.11));ud.legs=[];[-1,1].forEach(s=>[-.4,0,.4].forEach(z=>ud.legs.push(a(cyl(.05,.05,.45,6),dk,[s*.7,.2,z],null,[0,0,s*.6]))))}
  else if(type==='swooper'){rad=.6;hgt=.7;a(sph(.32,16,12),body,[0,.4,0]);eye(-.1,.48,.25,.09);eye(.1,.48,.25,.09);[-1,1].forEach(s=>a(cone(.03,.09,4),eyeW,[s*.07,.28,.28],null,[Math.PI,0,0]));[-1,1].forEach(s=>a(cone(.06,.18,4),dk,[s*.18,.72,0],null,[0,0,-s*.3]));
    ud.wings=[-1,1].map(s=>{const w=new G.Group();w.position.set(s*.28,.42,0);B.add(w);mk(new G.CircleGeometry(.4,3),new G.MeshStandardMaterial({color:'#2a1040',side:G.DoubleSide,emissive:'#3a0a5a',emissiveIntensity:.4}),[s*.3,0,0],[1,.6,1],[Math.PI/2,0,0],w);w.userData.s=s;return w})}
  else if(type==='shelly'){rad=.75;hgt=1;const sm=mS('#2a6a5a',{roughness:.3,metalness:.2});a(sph(.55,16,12),sm,[0,.55,-.1],[1,.95,1.15]);for(let k=0;k<3;k++)a(tor(.18+k*.12,.04,6,20),mS('#5fd6c8'),[0,.6+k*.05,-.1],[1,1,1.1],[Math.PI/2,0,0]);
    a(sph(.25,12,10),body,[0,.3,.45],[1,.8,1.2]);[-1,1].forEach(s=>{a(cyl(.025,.025,.3,6),body,[s*.1,.55,.55],null,[-.4,0,s*.3]);eye(s*.15,.72,.6,.07)});ud.shell=1}
  else{a(sph(.42,20,16),body,[0,.42,0],[1,.88,1]);eye(0,.5,.3,.17);[-1,1].forEach(s=>{a(cone(.06,.2,6),dk,[s*.2,.82,0],null,[0,0,-s*.4]);a(sph(.09,8,6),dk,[s*.17,.06,.08],[1,.6,1.3])});a(new G.TorusGeometry(.07,.018,6,12,Math.PI),mB('#14081e'),[0,.28,.37],null,[0,0,Math.PI]);hgt=.85}
  const ex=new G.Sprite(new G.SpriteMaterial({map:EXCL,transparent:true,depthWrite:false}));ex.scale.set(.6,.6,.6);ex.position.y=hgt+.5;ex.visible=false;g.add(ex);
  const st=new G.Group();st.position.y=hgt+.25;st.visible=false;g.add(st);for(let k=0;k<3;k++){const s=new G.Sprite(new G.SpriteMaterial({map:STUNT,transparent:true,depthWrite:false}));s.scale.set(.22,.22,.22);s.position.set(Math.cos(k/3*TAU)*.35,0,Math.sin(k/3*TAU)*.35);st.add(s)}
  const hb=new G.Group();hb.position.y=hgt+.35;hb.visible=false;g.add(hb);const hbb=new G.Mesh(new G.PlaneGeometry(.7,.09),new G.MeshBasicMaterial({color:'#1a0c26',depthTest:false,transparent:true,opacity:.7}));const hbf=new G.Mesh(new G.PlaneGeometry(.66,.06),new G.MeshBasicMaterial({color:'#ff5c9a',depthTest:false}));hbf.position.z=.001;hb.add(hbb,hbf);hbb.renderOrder=hbf.renderOrder=9;
  return Object.assign({g,B,body,eyes,rad,hgt,ex,st,hb,hbf},ud);
}
const EST={gloomling:{hp:3,spd:2.6,dmg:1,gem:1,pitch:1.2},spitter:{hp:3,spd:3.2,dmg:1,gem:2,pitch:1.5},bruiser:{hp:8,spd:2.2,dmg:2,gem:4,pitch:.55},swooper:{hp:3,spd:5,dmg:1,gem:2,pitch:1.8},shelly:{hp:6,spd:1.6,dmg:1,gem:3,pitch:.8}};
function spawnEnemy(type,dir,o){
  const w=W,lv=Math.max(0,w.D.ci||0),m=enemyMesh(type),es=EST[type];w.group.add(m.g);
  const hp=Math.round(es.hp*(1+lv*.14)),f=new V3();tangent(dir,_x,f);
  const e={type,m,dir:dir.clone(),fwd:f,face:f.clone(),hp,max:hp,speed:es.spd*(1+lv*.05),st:'idle',t:1+Math.random()*2,flash:0,home:dir.clone(),guard:!!(o&&o.guard),zone:o&&o.zone,ph:Math.random()*TAU,fire:2+Math.random()*2,born:0,orb:Math.random()*TAU,stun:0,frozen:0,alert:0,chirp:2+Math.random()*4,y:0,kb:new V3(),mg:o&&o.mg};
  m.g.position.copy(dir).multiplyScalar(w.T.H(dir));puff(m.g.position,'#a04dff',14,3,.5,.6);w.en.push(e);return e;
}
function hitEnemy(e,n,src,kind){if(e.dead)return;const w=W,ep=e.m.g.position;
  if(e.type==='shelly'&&e.stun<=0&&e.frozen<=0&&src&&kind!=='stomp'&&kind!=='beam'&&kind!=='zap'){const toS=toward(e.dir,src.clone().normalize());if(toS.dot(e.face)>.35){SFX.clink();puff(ep.clone().addScaledVector(e.dir,.6),'#ffffff',4,2,.3,.3);e.flash=.5;learn('shelly');return}}
  if(e.frozen>0){n*=2;e.frozen=0;SFX.shatter();puff(ep,'#bfeaff',16,4,.4,.6);if(e.ice){w.group.remove(e.ice);e.ice=null}}
  e.hp-=n;e.flash=1;SFX.squeak(EST[e.type].pitch);SFX.hit();puff(ep,'#ff5c9a',7,3,.35,.4);e.m.B.scale.set(1.25,.7,1.25);e.alert=Math.max(e.alert,.01);e.hbT=3;
  if(src){const d=toward(e.dir,src.clone().normalize()).negate();e.kb.copy(d).multiplyScalar(e.type==='bruiser'?2:5)}
  if(e.hp<=0)killEnemy(e)}
function killEnemy(e){const w=W;e.dead=true;const i=w.en.indexOf(e);if(i>=0)w.en.splice(i,1);const p=e.m.g.position.clone().addScaledVector(e.dir,.4);puff(p,'#a04dff',22,5,.55,.7);puff(p,'#ff5c9a',10,4,.4,.5);puff(p,'#ffe27a',8,5,.25,.5);
  spawnDebris(p,[new G.Color('#3a1a55'),new G.Color('#ff3b8b'),new G.Color('#1a0c26')],e.type==='bruiser'?12:6,5,.5);spawnGems(p,EST[e.type].gem);
  w.group.remove(e.m.g);disposeObj(e.m.g);if(e.ice){w.group.remove(e.ice);e.ice=null}SFX.pop();buzz(20);S.kills++;if(e.mg&&w.mg&&w.mg.onKill)w.mg.onKill(e);if(Math.random()<(PL.hp<maxHp()?.3:.08))dropPick('heart',e.dir);save()}
function freezeEnemy(e,t){if(e.dead)return;e.frozen=t;if(!e.ice){e.ice=new G.Mesh(box(1,1,1),ICEM);e.ice.renderOrder=2;W.group.add(e.ice)}SFX.freeze()}
function dropPick(type,dir){const w=W,g=new G.Group();
  if(type==='heart'){const m=new G.Mesh(new G.ExtrudeGeometry(heartShape(1),{depth:.12,bevelEnabled:false}),new G.MeshBasicMaterial({color:'#ff5c7a'}));m.position.z=-.06;g.add(m,glowSprite('#ff5c7a',1.4,.7))}
  w.group.add(g);w.picks.push({type,g,dir:dir.clone(),t:0})}
function updPicks(dt){const w=W,pp=PL.pos;for(let i=w.picks.length-1;i>=0;i--){const k=w.picks[i];k.t+=dt;const h=Math.max(w.T.H(k.dir),w.T.seaR)+.8+Math.sin(k.t*3)*.15;k.g.position.copy(k.dir).multiplyScalar(h);basisQ(k.dir,PL.camF,k.g.quaternion);k.g.children[0].rotation.y=k.t*2;
  if(k.g.position.distanceTo(pp)<1.4||k.t>40){if(k.t<=40){heal(1);SFX.heart();buzz(12);puff(k.g.position,'#ff5c7a',12,3,.4,.5)}w.group.remove(k.g);disposeObj(k.g);w.picks.splice(i,1)}}}
function updEnemies(dt){
  const w=W;if(!w.en.length)return;const p=PL,pd=p.pos.clone().normalize(),T=w.T,lv=w.D.ci||0,R=w.R,safe=w.ship&&p.pos.distanceTo(w.ship.g.position)<6.5,live=cine.k==='play'&&!p.dead&&!codexOpen&&!PAUSED;
  for(let i=w.en.length-1;i>=0;i--){const e=w.en[i],m=e.m,ep=m.g.position,dist=ep.distanceTo(p.pos);
    e.born=Math.min(1,e.born+dt*2);e.flash=Math.max(0,e.flash-dt*5);e.t-=dt;e.stun-=dt;e.hbT=(e.hbT||0)-dt;e.dashHit=(e.dashHit||0)-dt;
    if(!e.guard&&!e.mg&&dist>50){w.en.splice(i,1);w.group.remove(m.g);disposeObj(m.g);continue}
    // frozen solid
    if(e.frozen>0){e.frozen-=dt;if(e.ice){e.ice.position.copy(ep).addScaledVector(e.dir,m.hgt*.5);e.ice.quaternion.copy(m.g.quaternion);e.ice.scale.set(m.rad*2.2,m.hgt*1.3,m.rad*2.2)}if(e.frozen<=0&&e.ice){w.group.remove(e.ice);e.ice=null;puff(ep,'#bfeaff',8,2,.3,.4)}m.hb.visible=false;continue}
    const sees=live&&!safe&&dist<(e.type==='spitter'||e.type==='swooper'?18:13+lv*.3);
    if(sees&&e.alert===0){e.alert=.01;SFX.alert(EST[e.type].pitch)}if(!sees&&dist>22)e.alert=0;
    const alerting=e.alert>0&&e.alert<.6;if(e.alert>0)e.alert+=dt;
    const ag=sees&&!alerting&&e.stun<=0;let spd=0,yb=0;
    e.chirp-=dt;if(e.chirp<0){e.chirp=3+Math.random()*5;if(dist<14&&live)SFX.chirp(EST[e.type].pitch*(.9+Math.random()*.2))}
    if(e.type==='spitter'){
      if(ag){e.orb+=dt*.7;const goal=offDir(pd,e.orb,7/R);e.fwd.lerp(toward(e.dir,goal),damp(4,dt));spd=e.dir.angleTo(goal)*R>.6?e.speed:0;e.face.copy(toward(e.dir,pd));
        e.fire-=dt;e.tele=e.fire<.7;if(e.fire<.7&&e.fire+dt>=.7)SFX.charge();if(e.fire<=0){e.fire=Math.max(1.6,3.2-lv*.12)+Math.random();shootOrb(e);SFX.spit();m.B.scale.set(1.3,.7,1.3)}}
      else{if(e.t<=0){e.t=2+Math.random()*3;e.fwd.applyAxisAngle(e.dir,(Math.random()-.5)*2.4)}if(e.dir.angleTo(e.home)*R>7)e.fwd.lerp(toward(e.dir,e.home),damp(3,dt));spd=e.speed*.4;e.face.lerp(e.fwd,damp(4,dt));e.tele=false}
      (m.ten||[]).forEach((t,k)=>t.rotation.x=Math.sin(clock*4+k)*.35+(e.tele?.4:0));m.core.material.opacity=e.tele?.9+Math.sin(clock*30)*.1:.6;yb=3+Math.sin(clock*2+e.ph)*.3}
    else if(e.type==='swooper'){
      if(ag){if(e.st==='dive'){e.fwd.copy(e.cd);spd=13;e.y=lerp(e.y,.6,damp(6,dt));if(e.t<=0){e.st='rise';e.t=1.5}}
        else if(e.st==='rise'){spd=e.speed*.5;e.y=lerp(e.y,5,damp(1.5,dt));if(e.t<=0)e.st='circle'}
        else{e.st='circle';e.orb+=dt*1.1;const goal=offDir(pd,e.orb,6/R);e.fwd.lerp(toward(e.dir,goal),damp(4,dt));spd=e.speed;e.y=lerp(e.y,5,damp(2,dt));if(e.t<=0&&dist<12){e.st='dive';e.t=1.1;e.cd=toward(e.dir,pd);SFX.screech();e.tele=true}}
        e.face.copy(e.st==='dive'?e.cd:e.fwd)}
      else{if(e.t<=0){e.t=2+Math.random()*3;e.fwd.applyAxisAngle(e.dir,(Math.random()-.5)*2.4)}spd=e.speed*.4;e.y=lerp(e.y,4,damp(2,dt));e.face.lerp(e.fwd,damp(4,dt))}
      yb=e.y;(m.wings||[]).forEach(wg=>wg.rotation.z=wg.userData.s*Math.sin(clock*(e.st==='dive'?6:16)+e.ph)*.7)}
    else{
      if(e.type==='bruiser'&&ag){
        if(e.st==='wind'){spd=0;e.tele=true;if(Math.random()<dt*20)puff(ep.clone().addScaledVector(e.face,1.2).addScaledVector(e.dir,.8),'#d8d0e0',1,1.5,.4,.4);if(e.t<=0){e.st='charge';e.t=.8;e.cd=toward(e.dir,pd)}}
        else if(e.st==='charge'){e.fwd.copy(e.cd);spd=11;e.tele=false;if(Math.random()<dt*30)puff(ep,'#c8b8a0',1,1,.5,.5);
          let bonk=false;for(const c of w.colliders){if(!c.dead&&c.p.distanceTo(ep)<c.r+1.2){bonk=true;break}}if(bonk||e.t<=0){e.st='chase';e.t=2.5+Math.random()*2;if(bonk){e.stun=2.2;SFX.thud();PL.shake=Math.max(PL.shake,.2);learn('stun')}}}
        else{e.fwd.lerp(toward(e.dir,pd),damp(4,dt));spd=e.speed;e.tele=false;if(e.t<=0&&dist<10){e.st='wind';e.t=.9;SFX.snort()}}
      }else if(ag){e.fwd.lerp(toward(e.dir,pd),damp(5,dt));spd=e.speed;if(e.type==='gloomling'&&dist<4&&e.t<=0&&!e.lunge){e.lunge=.5;e.t=1.8;SFX.squeak(1.4)}}
      else if(e.stun>0)spd=0;
      else{if(e.t<=0){e.t=1.5+Math.random()*3;e.fwd.applyAxisAngle(e.dir,(Math.random()-.5)*2.6);if(Math.random()<.3)e.hopT=.35}if(e.dir.angleTo(e.home)*R>6)e.fwd.lerp(toward(e.dir,e.home),damp(3,dt));spd=e.speed*.35}
      if(e.lunge>0){e.lunge-=dt;spd=e.speed*2.4;yb=Math.sin((.5-e.lunge)/.5*Math.PI)*.8}
      if(e.hopT>0){e.hopT-=dt;yb=Math.sin((.35-e.hopT)/.35*Math.PI)*.3}
      e.face.lerp(e.fwd,damp(8,dt));if(m.legs)m.legs.forEach((l,k)=>l.rotation.x=Math.sin(clock*(spd>3?24:12)+k)*.4*(spd>0?1:0))}
    if(safe&&w.ship&&ep.distanceTo(w.ship.g.position)<9){e.fwd.lerp(toward(e.dir,w.shipDir).negate(),damp(6,dt));spd=Math.max(spd,e.speed)}
    if(alerting){spd=0;e.face.lerp(toward(e.dir,pd),damp(10,dt));yb=Math.sin(e.alert/.6*Math.PI)*.35}
    e.fwd.addScaledVector(e.dir,-e.fwd.dot(e.dir));if(e.fwd.lengthSq()<1e-6)tangent(e.dir,_x,e.fwd);e.fwd.normalize();
    if(e.kb.lengthSq()>.01){const nd=_n.copy(e.dir).addScaledVector(e.kb,dt/R).normalize();if(T.H(nd)>T.seaR)e.dir.copy(nd);e.kb.multiplyScalar(1-dt*6)}
    if(spd>0){const nd=_n.copy(e.dir).addScaledVector(e.fwd,spd*dt/R).normalize();if(e.type!=='spitter'&&e.type!=='swooper'&&T.H(nd)<T.seaR+.1){e.fwd.negate();e.t=.5}else e.dir.copy(nd)}
    e.face.addScaledVector(e.dir,-e.face.dot(e.dir));if(e.face.lengthSq()<1e-6)e.face.copy(e.fwd);e.face.normalize();
    const g=Math.max(T.H(e.dir),T.seaR),walk=spd>0&&e.type!=='spitter'&&e.type!=='swooper'?Math.abs(Math.sin(clock*10+e.ph))*(e.type==='gloomling'?.14:.05):0;
    ep.copy(e.dir).multiplyScalar(g+yb+walk);basisQ(e.dir,e.face,_qa);m.g.quaternion.slerp(_qa,damp(10,dt));
    const bob=Math.sin(clock*3+e.ph)*.03,sq=e.type==='gloomling'?walk*.9:0,sc=e.born*(1+e.flash*.12);m.g.scale.setScalar(sc);
    m.B.scale.lerp(_t.set(1+sq*.5+bob,1-sq+(e.tele?Math.sin(clock*30)*.06:0)-bob,1+sq*.5+bob),damp(10,dt));
    const fl=e.flash,tl=e.tele?.5+Math.sin(clock*25)*.5:0;m.body.emissive.setRGB(.29+fl*.8+tl*.6,.06+fl*.8,.44+fl*.8);
    m.eyes.forEach(o=>{_t.copy(PL.pos).addScaledVector(PL.pos.clone().normalize(),1);o.e.worldToLocal(_t);const yaw=clamp(Math.atan2(_t.x,_t.z),-.6,.6),pit=clamp(-Math.atan2(_t.y,Math.hypot(_t.x,_t.z)),-.5,.5);o.ir.rotation.set(pit,yaw,0);
      const bl=(Math.sin(clock*1.3+e.ph*7)>.985)?.1:1;o.e.scale.set(1,bl*(e.tele?1.25:1),1)});
    m.ex.visible=alerting;if(alerting)m.ex.scale.setScalar(.5+Math.sin(e.alert/.6*Math.PI)*.3);
    m.st.visible=e.stun>0;if(e.stun>0)m.st.rotation.y+=dt*6;
    m.hb.visible=e.hbT>0&&e.hp<e.max;if(m.hb.visible){m.hb.quaternion.copy(camera.quaternion);m.g.updateMatrixWorld();m.hb.quaternion.premultiply(_qa.copy(m.g.quaternion).invert());const k=Math.max(0,e.hp/e.max);m.hbf.scale.x=k;m.hbf.position.x=-(1-k)*.33}
    if(live&&e.stun<=0&&e.type!=='spitter'){const rr=m.rad+.35,top=g+m.hgt+yb;
      if(e.type==='swooper'?(dist<rr+.3):(dist<rr+.35)){if(p.vr<-1&&p.pos.length()>top-.45&&e.type!=='swooper'){hitEnemy(e,e.type==='bruiser'?3:e.type==='shelly'?6:9,null,'stomp');p.vr=w.jumpV*.85;p.grounded=false;p.jumps=1;p.sq=1.3;SFX.bounce();buzz(25);puff(p.pos,'#ffffff',8,3,.4,.4)}
        else hurt(EST[e.type].dmg,ep)}}}
}
function shootOrb(e,from,f2,spd){const w=W,d=(from||e.dir).clone().normalize(),f=f2||toward(d,PL.pos.clone().normalize()),m=new G.Group();m.add(new G.Mesh(sph(.2,12,10),mB('#ff3b8b')),new G.Mesh(sph(.28,12,10),new G.MeshBasicMaterial({color:'#ffb3d1',transparent:true,opacity:.35,depthWrite:false})),glowSprite('#ff3b8b',1.3,.9));w.group.add(m);
  w.proj.push({m,dir:d,fwd:f,alt:e?e.m.g.position.length():from.length(),spd:spd||(7+(w.D.ci||0)*.25),life:4.5,own:'e',dmg:1,tAlt:PL.pos.length()+.6,hits:new Set()})}
/* ---------- gloom nests ---------- */
function buildGloom(w){const ci=w.D.ci;w.spires=w.ndirs.filter((d,i)=>!S.nests[w.key+':'+i]).map((dir)=>{const i=w.ndirs.indexOf(dir),h=w.T.H(dir),g=new G.Group(),hp=8+ci*2;
  const sm=new G.MeshStandardMaterial({color:'#1c0b28',emissive:'#5a1a7a',emissiveIntensity:.5,flatShading:true,roughness:.25,metalness:.2});
  [[0,3.4,.55],[.55,2.3,.4],[-.5,2,.38],[.1,1.6,.35]].forEach(([x,hh,r],k)=>{const m=new G.Mesh(oct(r),sm);m.scale.set(1,hh/r/2,1);m.position.set(x,hh/2,k===3?.5:0);m.rotation.z=x*.3;m.castShadow=true;g.add(m)});
  const core=new G.Mesh(sph(.34,14,10),mB('#ff3bd8'));core.position.y=1.4;g.add(core,(()=>{const s=glowSprite('#ff3bd8',3,.6);s.position.y=1.4;return s})());
  const eg=new G.Group();eg.position.set(0,1.4,.3);g.add(eg);mk(sph(.14,10,8),mB('#fff4fb'),[0,0,0],null,null,eg);mk(sph(.07,8,6),mB('#14081e'),[0,0,.1],null,null,eg);
  const disc=new G.Mesh(new G.CircleGeometry(3.6,40),new G.MeshBasicMaterial({color:'#1f0a2e',transparent:true,opacity:.6,depthWrite:false}));disc.rotation.x=-Math.PI/2;disc.position.y=.07;g.add(disc);
  const ring=new G.Mesh(tor(1.3,.05,6,40),new G.MeshBasicMaterial({color:'#ff3bd8',transparent:true,opacity:.7}));ring.rotation.x=Math.PI/2;ring.position.y=.12;g.add(ring);
  const L=new G.PointLight('#c04dff',1.1,10,1.6);L.position.y=1.6;g.add(L);place(g,dir,h);w.group.add(g);
  const col={p:dir.clone().multiplyScalar(h),d:dir,r:.8,h:3.4,top:0,rad:h+3.4};w.colliders.push(col);
  return{dir,i,g,col,hp,max:hp,core,eg,ring,flash:0,dead:false,t:3+Math.random()*3}})}
function hitSpire(z,n){if(z.dead)return;z.hp-=n;z.flash=1;SFX.hit();SFX.wobble();puff(z.core.getWorldPosition(new V3()),'#ff3bd8',6,3,.4,.4);
  if(z.hp<=0){z.dead=true;z.col.dead=true;S.nests[W.key+':'+z.i]=1;const p=z.g.position.clone().addScaledVector(z.dir,1.5);spawnDebris(p,[new G.Color('#1c0b28'),new G.Color('#ff3bd8'),new G.Color('#5a1a7a')],18,7,.9);puff(p,'#c04dff',30,6,1,1);
    SFX.crunch(true);SFX.implode();PL.shake=Math.max(PL.shake,.5);buzz([40,30,80]);spawnGems(p,10);W.group.remove(z.g);disposeObj(z.g);toast('Gloom nest destroyed! No more gloomies from that one.');W.en.filter(e=>e.zone===z).forEach(e=>hitEnemy(e,99));save();setHUD()}}
function spireStep(dt){(W.spires||[]).forEach(z=>{if(z.dead)return;z.flash=Math.max(0,z.flash-dt*4);const k=1+Math.sin(clock*4)*.12+z.flash*.4;z.core.scale.setScalar(k);z.g.children[0].rotation.y+=dt*.3;z.ring.scale.setScalar(1+Math.sin(clock*2)*.08);
  _t.copy(PL.pos);z.eg.parent.worldToLocal(_t);z.eg.lookAt(_t);if(cine.k==='play'&&z.g.position.distanceTo(PL.pos)<16)learn('nest')})}
function spawnTick(dt){
  const w=W,ci=w.D.ci||0;if(w.D.pocket||w.D.home||cine.k!=='play'||codexOpen||PAUSED)return;const pd=PL.pos.clone().normalize(),R=w.R,cap=Math.min(9,2+ci),alive=w.en.filter(e=>!e.guard&&!e.boss).length;
  const types=()=>{const r=Math.random();if(ci>=5&&r<.15)return'bruiser';if(ci>=3&&r<.32)return'swooper';if(ci>=2&&r<.48)return'spitter';if(ci>=4&&r<.6)return'shelly';return'gloomling'};
  const spot=()=>{for(let k=0;k<12;k++){const c=offDir(pd,Math.random()*TAU,(14+Math.random()*5)/R);if(w.T.H(c)>w.T.seaR+.2&&(!w.shipDir||c.angleTo(w.shipDir)*R>11))return c}return null};
  (w.spires||[]).forEach(z=>{if(z.dead||z.dir.angleTo(pd)*R>28)return;z.t-=dt;if(z.t>0)return;z.t=7.5-Math.min(3.5,ci*.4)+Math.random()*3;
    if(w.en.filter(e=>e.zone===z).length<2+Math.floor(ci/3)&&alive<cap){spawnEnemy(types(),offDir(z.dir,Math.random()*TAU,(1.6+Math.random()*2.4)/R),{zone:z});puff(z.core.getWorldPosition(new V3()),'#ff3bd8',10,3,.5,.6)}});
  if(ci>=1&&w.day<.25){w.nt=(w.nt===undefined?4:w.nt)-dt;if(w.nt<=0){w.nt=Math.max(4,10-ci*.6)+Math.random()*4;const c=alive<cap&&spot();if(c){spawnEnemy(types(),c);learn('night')}}}
}
