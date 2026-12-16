/* ---------- the finale: the gloom heart, the baby star, the long way home ---------- */
function babyStar(){const g=new G.Group(),ym=new G.MeshStandardMaterial({color:'#fff3b0',emissive:'#ffd23a',emissiveIntensity:.6,roughness:.3});
  const st=new G.Mesh(new G.ExtrudeGeometry(starShape(.9,.45),{depth:.35,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:3}),ym);st.position.z=-.17;g.add(st);
  const eyes=[-1,1].map(s=>{const e=new G.Group();e.position.set(s*.22,.12,.32);g.add(e);mk(sph(.1,12,10),mB('#2a1f3a'),[0,0,0],[1,1.3,.5],null,e);mk(sph(.035,6,4),mB('#ffffff'),[.03,.05,.04],null,null,e);return e});
  [-1,1].forEach(s=>mk(sph(.07,8,6),new G.MeshBasicMaterial({color:'#ff8fb0',transparent:true,opacity:.6}),[s*.36,-.06,.3],[1,.6,.4],null,g));
  const mouth=mk(new G.TorusGeometry(.08,.02,6,14,Math.PI),mB('#5a2a3a'),[0,-.14,.34],null,null,g);g.add(glowSprite('#fff3b0',4,.6));const big=glowSprite('#ffd23a',9,.25);g.add(big);
  return{g,eyes,mouth,big}}
const finSnd=()=>{for(let i=0;i<3;i++){const f=900+Math.random()*200;tone(f,f*.7,.25,.03,'sine',i*.22)}};
function startFinale(){S.bosses[8]=1;save();const w=W,b=w.boss;cine={k:'finale',t:0,st:0,b,bp:b.g.position.clone(),up:b.g.position.clone().normalize()};cinOn(true);showUI(false);PL.bike=false;setMusic('menu');}
function qte(text,n,fn){const el=$('qte');el.innerHTML=`<button class="btn pri" id="qteb">${text}</button>${n>1?'<div class="qbar"><i id="qtef"></i></div>':''}`;el.classList.add('on');let k=0;
  $('qteb').onclick=()=>{k++;SFX.tap();buzz(15);if(n>1)$('qtef').style.width=Math.min(100,k/n*100)+'%';if(k>=n){el.classList.remove('on');fn()}else if(cine.onTap)cine.onTap(k)}}
function finaleStep(c,dt){const w=W,t=c.t,fl=$('flash').style;
  if(c.k==='finale'){const up=c.up,bp=c.bp,f=toward(up,PL.pos.clone().normalize());
    if(c.st===0){_cp.copy(bp).addScaledVector(up,1.5).addScaledVector(f,9);camera.position.lerp(_cp,damp(2,dt));camera.up.copy(up);camera.lookAt(bp);c.b.g.position.copy(bp).addScaledVector(_t.set(Math.random()-.5,Math.random()-.5,Math.random()-.5),.15*Math.min(1,t));
      if(t>.4&&!c.c0){c.c0=1;cap('The Gloom Heart cracked open…')}if(Math.random()<dt*10)puff(bp,'#2a1040',4,4,1,1.4);
      if(t>3&&!c.brk){c.brk=1;fl.opacity=1;SFX.shatter();SFX.boom();PL.shake=1;spawnDebris(bp,[new G.Color('#2e1446'),new G.Color('#c58bff'),new G.Color('#120820')],40,12,1.2);w.group.remove(c.b.g);c.star=babyStar();c.star.g.position.copy(bp);w.group.add(c.star.g);c.st=1;c.t=0}return}
    fl.opacity=Math.max(0,(parseFloat(fl.opacity)||0)-dt*1.2);const sg=c.star,sp=bp;
    if(sg){sg.g.position.copy(sp).addScaledVector(up,Math.sin(clock*1.5)*.2-(c.st>=3?1.4:0)*0);sg.g.lookAt(camera.position);sg.mouth.rotation.z=c.st>=3?Math.PI:0;sg.mouth.position.y=c.st>=3?-.1:-.14;sg.big.material.opacity=c.st>=3?.5:.2;sg.g.scale.setScalar(c.st>=3?1.1:1)}
    if(c.st===1){_cp.copy(sp).addScaledVector(up,.6).addScaledVector(f,4.5);camera.position.lerp(_cp,damp(2,dt));camera.up.copy(up);camera.lookAt(sp);if(t>.5&&!c.c1){c.c1=1;cap('Inside was the baby star. It was scared, and lost, and all alone.')}if(Math.random()<dt*3){finSnd();puff(sp.clone().addScaledVector(up,-.3),'#8fd8ff',2,1.5,.2,.8)}
      if(t>5){c.st=2;c.t=0;cap('');window.__mood=.3;qte('Give it a hug',1,()=>{c.st=3;c.t=0})}return}
    if(c.st===2){const tgt=sp.clone().addScaledVector(f,1.1),td=tgt.clone().normalize();PL.pos.lerp(td.multiplyScalar(Math.max(w.T.H(td),w.T.seaR)),damp(1.2,dt));PL.face.copy(toward(PL.pos.clone().normalize(),sp.clone().normalize()));PL.phase+=dt*4;
      _cp.copy(PL.pos).lerp(sp,.5).addScaledVector(up,1.8).addScaledVector(new V3().crossVectors(f,up).normalize(),5);camera.position.lerp(_cp,damp(2,dt));camera.up.copy(up);camera.lookAt(PL.pos.clone().lerp(sp,.5));if(Math.random()<dt*2)finSnd();if(t>12){$('qte').classList.remove('on');c.st=3;c.t=0}return}
    if(c.st===3){if(!c.hug){c.hug=1;fl.opacity=1;SFX.cured();buzz([40,60,40,60,200]);window.__mood=1;cap('The baby star stopped crying. And Pip… wasn\'t sad anymore either.');w.inh.forEach(n=>n.cheer=6);
        const u=w.sky.material.uniforms;c.sk0=[u.tD.value.clone(),u.hD.value.clone()];w.life.filter(o=>o.k==='wisp').forEach(o=>o.g.visible=false);S.chars.twinkle=1}
      const u=w.sky.material.uniforms,k=Math.min(1,t/3);u.tD.value.copy(c.sk0[0]).lerp(new G.Color('#6a8cff'),k);u.hD.value.copy(c.sk0[1]).lerp(new G.Color('#ffd6f5'),k);u.day.value=1;EMI.value=1-k*.5;
      PL.al.arms.forEach(a=>{a.p.rotation.z=a.s*1.6;a.p.rotation.x=-1.2});_cp.copy(PL.pos).lerp(sp,.5).addScaledVector(up,1.4).addScaledVector(new V3().crossVectors(f,up).normalize(),3.6+t*.3);camera.position.lerp(_cp,damp(2,dt));camera.up.copy(up);camera.lookAt(PL.pos.clone().lerp(sp,.5).addScaledVector(up,1));
      if(Math.random()<dt*20)puff(sp.clone().add(_t.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(6)),['#fff3b0','#ff8fd8','#8ff8ff'][(Math.random()*3)|0],2,2,.5,1);
      if(t>5&&!c.c4){c.c4=1;cap('…friend?','Baby star');for(let i=0;i<4;i++)tone(1200+i*200,1500+i*200,.12,.03,'sine',i*.1)}
      if(t>8.5&&!c.c5){c.c5=1;bloopTalk();cap('Captain! The ship has all eight pieces… and now it has a star to power it!','Bloop')}
      if(t>12.5){c.st=4;c.t=0;cap('');qte('Tap to launch!',6,()=>{c.st=5;c.t=0});cine.onTap=k=>{PL.shake=.1*k;SFX.awake()}}return}
    if(c.st===4){_cp.copy(w.ship.g.position).addScaledVector(w.ship.dir,5).addScaledVector(toward(w.ship.dir,PL.pos.clone().normalize()),-10);camera.position.lerp(_cp,damp(2,dt));camera.up.copy(w.ship.dir);camera.lookAt(w.ship.g.position);player.visible=false;sg.g.position.copy(w.ship.g.position).addScaledVector(w.ship.dir,2.3);
      if(t>14){$('qte').classList.remove('on');c.st=5;c.t=0}return}
    if(c.st===5){const s=w.ship;s.fly=true;s.g.position.copy(s.dir).multiplyScalar(s.h+t*t*8);s.g.rotateY(dt*t*3);sg.g.position.copy(s.g.position).addScaledVector(s.dir,2.3);puff(s.g.position,'#ffd23a',2,4,.6,.6);camera.lookAt(s.g.position);fl.opacity=smooth(1.6,2.4,t);
      if(t>2.4){const names=CAMP.slice(0,8).reverse().map(x=>x.name);tunnel(['#ff9fd2','#8ff8ff','#ffd36b','#b9a0ff','#7fd48c','#ff8a3a'],[...names.map(n=>n+'…'),'Out, and out, and out…','Home.'],()=>homecoming(),13,homeD(),'dive');cine.mood=1}}return}
  if(c.k==='homecoming'){const s=w.ship,up=s.dir;const x=new V3(),z=new V3();tangent(up,x,z);const a=t*.15;
    _cp.copy(up).multiplyScalar(s.h+4+t*.4).addScaledVector(x,Math.sin(a)*(10+t*.3)).addScaledVector(z,Math.cos(a)*(10+t*.3));camera.position.lerp(_cp,damp(2,dt));camera.up.copy(up);camera.lookAt(_t.copy(up).multiplyScalar(s.h+1+Math.min(t,10)*.6));
    fl.opacity=Math.max(0,1-t);if(t>1&&!c.l1){c.l1=1;cap('Pip came home.');w.inh.forEach(n=>n.cheer=12);SFX.theme&&0}
    if(t>2&&Math.random()<dt*2.5){const p=up.clone().multiplyScalar(w.R+14+Math.random()*6).add(_t.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(14));const col=['#ff5c7a','#ffe066','#5fb8ff','#b28dff','#7ae07a'][(Math.random()*5)|0];puff(p,col,30,7,.5,1.2);puff(p,'#ffffff',8,3,.3,.6);tone(80,40,.4,.04,'sine');nz(.6,.03,'highpass',3000,800,.5)}
    if(c.star){const k=clamp((t-4)/6,0,1);c.star.g.position.copy(up).multiplyScalar(s.h+2+k*k*60);c.star.g.scale.setScalar(1-k*.6);c.star.g.lookAt(camera.position)}
    if(t>5&&!c.l2){c.l2=1;cap('And that night, there was a brand-new star in the sky.')}
    if(t>10&&!c.l3){c.l3=1;cap('Pip wasn\'t a sad alien anymore.')}
    if(t>14&&!c.end){c.end=1;cap('');cinOn(false);S.home=true;['twinkle'].forEach(k=>S.chars[k]=1);grant('hat',15);grant('skin',8);grant('trail',5);save();
      $('endp').innerHTML=`${S.parts.length} ship parts · ${Object.keys(S.bosses).length} bosses cured · ${Object.values(S.games).filter(m=>m>0).length} mini-games won · ${Object.keys(S.chests).length} chests · ${S.kills} gloomies bonked · ${S.broke} things smashed<br><br>Unlocked: <b>Twinkle</b> the baby star, the <b>Star crown</b>, <b>Starlight</b> skin and trail.<br>Fly anywhere from your ship to win gold medals and find every chest.`;$('end').classList.add('on')}return}}
function homecoming(){if(W){scene.remove(W.group);disposeObj(W.group)}clearDebris();clearGems();W=buildWorld(homeD());placePlayer({ship:true});player.visible=true;window.__mood=1;
  const st=babyStar();W.group.add(st.g);cine={k:'homecoming',t:0,star:st};cinOn(true);if(A.c)worldAudio(W.D);SFX.arrive();setHUD()}
