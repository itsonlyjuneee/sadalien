/* ---------- living worlds: critters, machines and things that move by themselves ---------- */
const LM={};
const lmat=c=>LM[c]||(LM[c]=new G.MeshStandardMaterial({color:c,roughness:.6,flatShading:true}));
function nearDir(w,rad,r){const pd=PL.pos.lengthSq()>1?PL.pos.clone().normalize():(w.village||new V3(0,1,0));for(let k=0;k<20;k++){const d=offDir(pd,r()*TAU,(4+r()*rad)/w.R);if(w.T.H(d)>w.T.seaR+.15)return d}return offDir(pd,r()*TAU,8/w.R)}
function buildLife(w,r){const id=w.b.id,T=w.T,R=w.R,L=w.life,add=o=>{w.group.add(o);return o};
  const crit=(n,mk,o)=>{for(let i=0;i<n;i++){const g=add(mk(i));L.push(Object.assign({k:o.k,g,dir:randDir(r),f:new V3(1,0,0),t:r()*5,ph:r()*TAU,alt:0,sp:o.sp||1,init:false},o.x||{}))}};
  // butterflies
  if(['verdant','candy','home','isles'].includes(id))crit(isMobile?6:9,i=>{const g=new G.Group(),col=['#ffd166','#ff8fc8','#7ae0ff','#ffffff','#b28dff'][i%5],wm=new G.MeshBasicMaterial({color:col,side:G.DoubleSide});
    [-1,1].forEach(s=>{const wg=new G.Group(),m=new G.Mesh(new G.CircleGeometry(.14,8),wm);m.position.x=s*.13;m.scale.set(1,.75,1);wg.add(m);wg.userData.s=s;g.add(wg)});g.userData.w=g.children;return g},{k:'fly'});
  // birds circling high
  if(['verdant','isles','dunes','home','frost'].includes(id))crit(5,()=>{const g=new G.Group(),m=new G.MeshBasicMaterial({color:'#2a2a38',side:G.DoubleSide});[-1,1].forEach(s=>{const wg=new G.Group(),p=new G.Mesh(new G.PlaneGeometry(.5,.12),m);p.position.x=s*.25;wg.add(p);wg.userData.s=s;g.add(wg)});g.userData.w=g.children;return g},{k:'bird',x:{rad:6+r()*6}});
  // bunnies / penguins / wisps
  if(id==='verdant'||id==='home')crit(4,()=>{const g=new G.Group(),wm=lmat('#ffffff');[[0,.18,0,.2],[0,.36,.12,.13]].forEach(([x,y,z,s])=>{const m=new G.Mesh(sph(s,10,8),wm);m.position.set(x,y,z);m.castShadow=true;g.add(m)});[-1,1].forEach(s=>{const e=new G.Mesh(sph(.05,6,4),wm);e.scale.set(.6,2.4,.5);e.position.set(s*.05,.55,.1);g.add(e)});const n=new G.Mesh(sph(.02,4,3),lmat('#ff8fb0'));n.position.set(0,.37,.25);g.add(n);return g},{k:'hop'});
  if(id==='frost')crit(5,()=>{const g=new G.Group(),bk=lmat('#22283a'),wh=lmat('#ffffff'),or=lmat('#ffa020');const b=new G.Mesh(sph(.24,10,8),bk);b.scale.set(1,1.3,.9);b.position.y=.3;g.add(b);const bl=new G.Mesh(sph(.18,10,8),wh);bl.scale.set(1,1.3,.6);bl.position.set(0,.27,.1);g.add(bl);
    const bk2=new G.Mesh(cone(.05,.12,4),or);bk2.rotation.x=Math.PI/2;bk2.position.set(0,.45,.22);g.add(bk2);[-1,1].forEach(s=>{const e=new G.Mesh(sph(.03,6,4),wh);e.position.set(s*.08,.5,.17);g.add(e)});g.traverse(o=>o.castShadow=true);return g},{k:'waddle'});
  if(id==='void')crit(7,()=>{const g=new G.Group(),m=new G.Mesh(sph(.35,12,10),new G.MeshBasicMaterial({color:'#120a1c'}));g.add(m,glowSprite('#7a3aff',1.6,.35));[-1,1].forEach(s=>{const e=new G.Mesh(sph(.06,6,4),new G.MeshBasicMaterial({color:'#ff6fd8'}));e.position.set(s*.12,.05,.3);g.add(e)});return g},{k:'wisp'});
  // fireflies at night
  if(['verdant','candy','home','isles','frost'].includes(id))crit(isMobile?10:16,()=>glowSprite(id==='frost'?'#bfe8ff':'#e8ff8a',.35,0),{k:'ffly'});
  // ocean: jumping fish + a whale
  if(id==='isles'||id==='home'){crit(3,()=>{const g=new G.Group(),m=lmat(['#ff9a4a','#4ad0ff','#ffd23a'][r()*3|0]);const b=new G.Mesh(sph(.2,10,6),m);b.scale.set(.6,.8,1.6);g.add(b);const t=new G.Mesh(cone(.16,.25,4),m);t.rotation.x=-Math.PI/2;t.position.z=-.38;t.scale.set(1,.3,1);g.add(t);return g},{k:'fish'});
    if(id==='isles'){const g=new G.Group(),m=lmat('#3a5a8a'),bl=lmat('#d8e6f0');const b=new G.Mesh(sph(1.4,16,12),m);b.scale.set(1,.9,2.6);g.add(b);const be=new G.Mesh(sph(1.2,14,10),bl);be.scale.set(.9,.7,2.3);be.position.y=-.4;g.add(be);const tl=new G.Mesh(cone(1,1.6,4),m);tl.rotation.x=-Math.PI/2;tl.position.z=-4;tl.scale.set(1.6,.2,1);g.add(tl);g.visible=false;add(g);L.push({k:'whale',g,t:6+r()*8,dir:new V3(),f:new V3()})}}
  // toy: wind-up cars, jack-in-the-boxes, bouncing balls
  if(id==='toy'&&w.village){for(let i=0;i<4;i++){const g=new G.Group(),col=['#e84a4a','#3a8ad8','#ffd23a','#5ac84a'][i];const b=new G.Mesh(box(.7,.35,1.1),lmat(col));b.position.y=.35;g.add(b);const tp=new G.Mesh(box(.55,.28,.5),lmat('#ffffff'));tp.position.set(0,.65,-.1);g.add(tp);
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z])=>{const wl=new G.Mesh(cyl(.17,.17,.1,10),lmat('#222233'));wl.rotation.z=Math.PI/2;wl.position.set(x*.38,.17,z*.36);g.add(wl)});const key=new G.Mesh(tor(.12,.03,6,12),lmat('#e0c040'));key.position.set(0,.55,-.65);g.add(key);g.userData.key=key;
      g.traverse(o=>o.castShadow=true);add(g);L.push({k:'car',g,c:offDir(w.village,i*1.6+r(),(9+r()*5)/R),rad:2.5+r()*2,a:r()*TAU,sp:(.6+r()*.4)*(i%2?1:-1)})}
    for(let i=0;i<3;i++){const d=nearDirFixed(w,r,7,16);if(!d)continue;const h=T.H(d),g=new G.Group();const bx=new G.Mesh(box(1.1,1.1,1.1),lmat(['#ff6fae','#5ac84a','#3a8ad8'][i]));bx.position.y=.55;g.add(bx);
      const sp=new G.Mesh(cyl(.08,.08,1,6),lmat('#c0c0c8'));sp.position.y=1.2;g.add(sp);const hd=new G.Mesh(sph(.35,12,10),lmat('#ffd23a'));hd.position.y=1.6;g.add(hd);const nose=new G.Mesh(sph(.1,8,6),lmat('#e84a4a'));nose.position.set(0,1.6,.33);g.add(nose);
      g.traverse(o=>o.castShadow=true);place(g,d,h);add(g);const col={p:d.clone().multiplyScalar(h),d,r:.75,h:1.1,top:.7,rad:h+1.1,bounce:1,jack:1};w.colliders.push(col);L.push({k:'jack',g,hd,sp,t:r()*3,col})}}
  // sand: tumbleweeds + dust devils
  if(id==='dunes'){crit(5,()=>{const g=new G.Group(),m=lmat('#a07a4a');for(let k=0;k<5;k++){const t=new G.Mesh(tor(.35,.03,4,10),m);t.rotation.set(r()*3,r()*3,r()*3);g.add(t)}return g},{k:'tumble'});
    for(let i=0;i<2;i++){const g=new G.Group(),pm=new G.PointsMaterial({map:glowTex,color:'#e8c890',size:.5,transparent:true,opacity:.55,depthWrite:false}),n=90,pg=new G.BufferGeometry(),pp=new Float32Array(n*3);for(let k=0;k<n;k++){const y=k/n*7,a=k*2.4,rr=.3+y*.28;pp.set([Math.cos(a)*rr,y,Math.sin(a)*rr],k*3)}
      pg.setAttribute('position',new G.BufferAttribute(pp,3));const pts=new G.Points(pg,pm);pts.frustumCulled=false;g.add(pts);add(g);const d=nearDirFixed(w,r,10,40)||randDir(r);const lz={dir:d.clone(),rad:1.6,power:15,on:true};w.lifts.push(lz);L.push({k:'devil',g,pts,dir:d,f:toward(d,randDir(r)),lz,t:0})}}
  // lava: geysers
  if(id==='ruin'){for(let i=0;i<4;i++){const d=nearDirFixed(w,r,6,30);if(!d)continue;const h=T.H(d),g=new G.Group();const v=new G.Mesh(merge([part(cyl(.6,1.1,.6,8),'#2a1e1a',[0,.3,0]),part(cyl(.42,.42,.05,8),'#ff6a1a',[0,.62,0])]),w.mStd);g.add(v);
      const col=beam('#ffb04a',8,.45,0);g.add(col);place(g,d,h);add(g);const lz={dir:d.clone(),rad:1.1,power:17,on:false};w.lifts.push(lz);w.colliders.push({p:d.clone().multiplyScalar(h),d,r:.7,h:.6,top:0,rad:h+.6});L.push({k:'geyser',g,col,lz,t:r()*4,dir:d,h})}}
  // city: flying cars + rooftop lifts
  if(id==='city'){for(let i=0;i<8;i++){const g=new G.Group(),col=['#5ff6ff','#ff6fd8','#ffd23a'][i%3];const b=new G.Mesh(cyl(.25,.25,1.1,8),lmat('#2a2f48'));b.rotation.x=Math.PI/2;g.add(b);const gl=glowSprite(col,1.2,.9);gl.position.z=-.6;g.add(gl);const hl=glowSprite('#ffffff',.6,.8);hl.position.z=.6;g.add(hl);add(g);
      L.push({k:'flyer',g,ax:randDir(r),ref:randDir(r),alt:R+6+r()*5,sp:(.08+r()*.06)*(r()<.5?-1:1),ph:r()*TAU})}
    for(let i=0;i<3;i++){const d=nearDirFixed(w,r,5,22,w.village);if(!d)continue;const h=T.H(d),g=new G.Group();const pm=new G.Mesh(merge([part(cyl(1.1,1.1,.22,14),'#2a2f48',[0,0,0]),part(tor(1.05,.05,6,24),'#5ff6ff',[0,.12,0],[Math.PI/2,0,0])]),emiMat(.8));g.add(pm);place(g,d,h);add(g);
      const pole=new G.Mesh(cyl(.08,.08,7,6),lmat('#22263c'));place(pole,d,h+3.5);add(pole);const col={p:d.clone().multiplyScalar(h),d,r:1.1,h:.2,top:1.05,rad:h+.2,lift:1};w.colliders.push(col);L.push({k:'lift',g,col,dir:d,h,t:r()*6})}}
  // candy: balloons that float up
  if(id==='candy')crit(6,()=>{const g=new G.Group(),c=['#ff6fae','#7af5ff','#fff27a','#9b8cff'][r()*4|0];const b=new G.Mesh(sph(.32,12,10),new G.MeshStandardMaterial({color:c,roughness:.2,metalness:.1}));b.scale.y=1.2;g.add(b);const s=new G.Mesh(cyl(.006,.006,1,3),lmat('#ffffff'));s.position.y=-.9;g.add(s);return g},{k:'balloon'});
}
function nearDirFixed(w,r,a,b,c){const ctr=c||w.village||randDir(r);for(let k=0;k<40;k++){const d=offDir(ctr,r()*TAU,(a+r()*(b-a))/w.R);if(w.T.H(d)>w.T.seaR+.3&&w.colliders.every(o=>o.p.distanceTo(d.clone().multiplyScalar(w.T.H(d)))>o.r+1.5))return d}return null}
function lifeStep(dt){const w=W,T=w.T,R=w.R,pd=PL.pos.clone().normalize(),day=w.day===undefined?1:w.day,t=clock,r=Math.random;
  for(const o of w.life){
    if(o.k==='spin'){o.o.rotation[o.ax]+=dt*o.sp;continue}
    if(o.k==='fly'||o.k==='hop'||o.k==='waddle'||o.k==='wisp'||o.k==='ffly'||o.k==='tumble'||o.k==='balloon'){
      if(!o.init||o.dir.angleTo(pd)*R>30){o.dir.copy(nearDir(w,o.k==='ffly'?10:14,r));o.f=toward(o.dir,randDir(r));o.init=true;o.alt=o.k==='balloon'?0:o.alt}
      o.t-=dt;if(o.t<0){o.t=1+r()*3;o.f.applyAxisAngle(o.dir,(r()-.5)*2)}
      let sp=o.k==='fly'?1.4:o.k==='hop'?(o.hopT>0?2.6:0):o.k==='waddle'?(o.slide>0?4:.7):o.k==='wisp'?.8:o.k==='tumble'?2.6:o.k==='ffly'?.5:.3;
      if(o.k==='hop'||o.k==='waddle'){const dp=o.g.position.distanceTo(PL.pos);if(dp<3){o.f.lerp(toward(o.dir,pd).negate(),damp(5,dt));if(o.k==='hop')o.hopT=Math.max(o.hopT||0,.3);else o.slide=Math.max(o.slide||0,1.2)}
        if(o.k==='hop'){o.hopT=(o.hopT||0)-dt;if(o.hopT<-1-r()*2)o.hopT=.45}else{o.slide=(o.slide||0)-dt;if(o.slide<-6&&r()<.01)o.slide=1.5}}
      const nd=_n.copy(o.dir).addScaledVector(o.f,sp*dt/R).normalize();if(T.H(nd)<T.seaR&&o.k!=='fly'&&o.k!=='ffly'&&o.k!=='wisp'&&o.k!=='balloon'){o.f.negate()}else o.dir.copy(nd);
      o.f.addScaledVector(o.dir,-o.f.dot(o.dir)).normalize();
      const g=Math.max(T.H(o.dir),T.seaR);let y=0;
      if(o.k==='fly')y=1+Math.sin(t*1.3+o.ph)*.5+.4;else if(o.k==='hop')y=o.hopT>0?Math.sin(o.hopT/.45*Math.PI)*.35:0;else if(o.k==='wisp')y=1.5+Math.sin(t+o.ph)*.4;else if(o.k==='ffly')y=.6+Math.sin(t*.7+o.ph)*.5;else if(o.k==='waddle')y=o.slide>0?0:Math.abs(Math.sin(t*6+o.ph))*.05;
      else if(o.k==='balloon'){o.alt+=dt*.7;y=o.alt;if(o.alt>16){o.alt=0;o.init=false}}
      o.g.position.copy(o.dir).multiplyScalar(g+y);
      if(o.k==='ffly'){o.g.material.opacity=(1-day)*(.5+.5*Math.sin(t*3+o.ph*5));continue}
      basisQ(o.dir,o.f,o.g.quaternion);
      if(o.k==='fly')o.g.userData.w.forEach(wg=>wg.rotation.y=wg.userData.s*(.3+Math.abs(Math.sin(t*14+o.ph))*1.1));
      if(o.k==='waddle'){o.g.rotation.z=o.slide>0?0:Math.sin(t*6+o.ph)*.15;o.g.children[0].rotation.x=o.slide>0?1.2:0}
      if(o.k==='tumble'){o.g.rotateX(t*0+dt*sp*2.5);o.g.position.addScaledVector(o.dir,.35+Math.abs(Math.sin(t*3+o.ph))*.25)}
      continue}
    if(o.k==='bird'){const a=t*.25+o.ph;const ctr=pd,x=new V3(),z=new V3();tangent(ctr,x,z);o.g.position.copy(ctr).multiplyScalar(R+11+Math.sin(a*.7)*1.5).addScaledVector(x,Math.cos(a)*o.rad).addScaledVector(z,Math.sin(a)*o.rad);
      basisQ(ctr,x.clone().multiplyScalar(-Math.sin(a)).addScaledVector(z,Math.cos(a)),o.g.quaternion);o.g.userData.w.forEach(wg=>wg.rotation.z=wg.userData.s*Math.sin(t*6+o.ph)*.5);continue}
    if(o.k==='fish'){o.t-=dt;if(o.t<0){if(!o.jump){let d=null;for(let k=0;k<10&&!d;k++){const c=offDir(pd,r()*TAU,(6+r()*10)/R);if(T.H(c)<T.seaR-.4)d=c}if(d){o.jump=1;o.dir.copy(d);o.f=toward(d,randDir(r));o.jt=0;}o.t=2+r()*4}}
      if(o.jump){o.jt+=dt;const k=o.jt/1.1;if(k>=1){o.jump=0;o.g.visible=false;puff(o.g.position,'#ffffff',6,2,.3,.4);continue}o.g.visible=true;const p=o.dir.clone().addScaledVector(o.f,(k-.5)*2.5/R).normalize();o.g.position.copy(p).multiplyScalar(T.seaR+Math.sin(k*Math.PI)*2.2);
        basisQ(p,o.f.clone().addScaledVector(p,Math.cos(k*Math.PI)*1.4).normalize(),o.g.quaternion);if(o.jt<dt*1.5){puff(o.g.position,'#ffffff',5,2,.3,.4);if(att(o.g.position)>.3)nz(.2,.03*att(o.g.position),'bandpass',1200,500,1)}}else o.g.visible=false;continue}
    if(o.k==='whale'){o.t-=dt;if(o.t<0&&!o.on){let d=null;for(let k=0;k<20&&!d;k++){const c=offDir(pd,r()*TAU,(14+r()*10)/R);if(T.H(c)<T.seaR-1.5)d=c}if(d){o.on=1;o.dir.copy(d);o.f=toward(d,randDir(r));o.jt=0}else o.t=4}
      if(o.on){o.jt+=dt;const k=o.jt/3.2;if(k>=1){o.on=0;o.g.visible=false;o.t=18+r()*20;continue}o.g.visible=true;const p=o.dir.clone().addScaledVector(o.f,(k-.5)*5/R).normalize();o.g.position.copy(p).multiplyScalar(T.seaR-1.5+Math.sin(k*Math.PI)*4.5);
        basisQ(p,o.f.clone().addScaledVector(p,Math.cos(k*Math.PI)*1.1).normalize(),o.g.quaternion);if(k>.85&&!o.sp){o.sp=1;puff(o.g.position,'#ffffff',30,6,.9,1);if(att(o.g.position)>.1){nz(1,.12*att(o.g.position),'lowpass',900,200);tone(80,50,.8,.06,'sine')}}if(k<.1)o.sp=0}continue}
    if(o.k==='car'){o.a+=dt*o.sp;const x=new V3(),z=new V3();tangent(o.c,x,z);const d=o.c.clone().addScaledVector(x,Math.cos(o.a)*o.rad/R).addScaledVector(z,Math.sin(o.a)*o.rad/R).normalize(),f=x.clone().multiplyScalar(-Math.sin(o.a)*o.sp).addScaledVector(z,Math.cos(o.a)*o.sp);
      o.g.position.copy(d).multiplyScalar(Math.max(T.H(d),T.seaR)+Math.abs(Math.sin(t*12+o.a))*.03);basisQ(d,f,o.g.quaternion);o.g.userData.key.rotation.z+=dt*6;
      if(o.g.position.distanceTo(PL.pos)<1&&cine.k==='play'){PL.vel.addScaledVector(toward(pd,d).negate(),6);PL.vr=Math.max(PL.vr,4);PL.grounded=false;SFX.bounce()}continue}
    if(o.k==='jack'){o.t+=dt;const k=(o.t%3.2),up=k<.25?k/.25:k<1.8?1:k<2?1-(k-1.8)/.2:0;o.sp.scale.y=.1+up;o.sp.position.y=1.1+(up-1)*.5;o.hd.position.y=.95+up*.65;if(k<dt&&att(o.g.position)>.2)tone(500,1200,.15,.04*att(o.g.position),'square');continue}
    if(o.k==='devil'){o.t+=dt;o.f.applyAxisAngle(o.dir,Math.sin(t*.3+o.t)*dt*.6);const nd=_n.copy(o.dir).addScaledVector(o.f,1.2*dt/R).normalize();if(T.H(nd)>T.seaR)o.dir.copy(nd);else o.f.negate();o.f.addScaledVector(o.dir,-o.f.dot(o.dir)).normalize();
      place(o.g,o.dir,T.H(o.dir));o.pts.rotation.y+=dt*6;o.lz.dir.copy(o.dir);continue}
    if(o.k==='geyser'){o.t+=dt;const k=o.t%6;const on=k>4.3&&k<5.8,rum=k>3.3&&k<=4.3;o.lz.on=on;o.col.material.opacity=on?.55+Math.sin(t*30)*.1:0;o.col.scale.set(1,on?1:.01,1);
      if(rum&&r()<dt*12)puff(o.g.position.clone().addScaledVector(o.dir,.7),'#aaa0a0',1,1.5,.6,.8);if(on&&r()<dt*25)puff(o.g.position.clone().addScaledVector(o.dir,1+r()*5),'#ffb04a',1,2,.5,.5);
      if(k>4.3&&k-dt<=4.3&&att(o.g.position)>.1){nz(1.4,.1*att(o.g.position),'bandpass',400,1800,.7);tone(90,60,.6,.06*att(o.g.position),'sine')}continue}
    if(o.k==='flyer'){const a=t*o.sp+o.ph;const p=o.ref.clone().applyAxisAngle(o.ax,a).multiplyScalar(o.alt),p2=o.ref.clone().applyAxisAngle(o.ax,a+.02*Math.sign(o.sp)).multiplyScalar(o.alt);o.g.position.copy(p);o.g.lookAt(p2);continue}
    if(o.k==='lift'){o.t+=dt;const k=(Math.sin(o.t*.5)+1)/2,hh=o.h+k*6.5;o.g.position.copy(o.dir).multiplyScalar(hh);o.col.rad=hh+.12;o.col.p.copy(o.dir).multiplyScalar(hh);continue}
  }}
