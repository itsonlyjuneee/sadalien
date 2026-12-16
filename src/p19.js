/* ===================== v8: diving — swim under the sea, coral reefs, fish, clams, sunken treasure ===================== */
/* 1) Ocean World gets a real deep sea */
makeTerrain=(f0=>function(D){const T=f0(D);const ocean=D.camp&&D.camp.id==='ocean'&&!D.pocket;if(ocean){const H0=T.H,s=T.seaR;T.H=d=>{const h=H0(d);if(h>=s)return h;const x=s-h;return s-(x*2.1+x*x*.62)};T.deep=1}return T})(makeTerrain);
/* 2) under water, the ground is the seabed */
groundAt=(f0=>function(dir,r){const T=W.T;if(PL.uw&&T.H(dir)<T.seaR&&r<T.seaR+.3)return{h:T.H(dir)+.04,type:'seabed',col:null};return f0(dir,r)})(groundAt);
LEARN.dive=()=>({icon:'stomp',title:'Dive!',body:'Tap <b>Pound</b> while swimming to dive under the sea. Hold <b>Jump</b> to swim up, hold <b>Pound</b> to swim down. Keep an eye on your <b>air bubbles</b>, and swim through bubble vents to refill.'});
if(typeof BQ!=='undefined')BQ.dive=['Blub blub! So many fish down here!','Watch your bubbles, Pip!','Clams hide pearls. Swim close!'];
const DV={air:1,lbl:'',warn:0,amb:0,blip:0,uwK:0};inp.diveH=false;
(function(){const b=$('bS');if(!b)return;const on=e=>{inp.diveH=true},off=e=>{inp.diveH=false};b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(k=>b.addEventListener(k,off));
  addEventListener('keydown',e=>{if(e.code==='KeyC')inp.diveH=true});addEventListener('keyup',e=>{if(e.code==='KeyC')inp.diveH=false});
  const a=document.createElement('div');a.id='air';a.innerHTML='<i></i>'.repeat(8);document.getElementById('hud').appendChild(a);
  const v=document.createElement('div');v.id='uwv';document.body.insertBefore(v,document.getElementById('hud'))})();
function splash(at,big){const up=at.clone().normalize();puff(at.clone().addScaledVector(up,.2),'#ffffff',big?24:12,big?6:4,.45,.6);puff(at,'#9fe8ff',big?14:8,4,.4,.7);nz(.45,big?.16:.1,'bandpass',1400,300,1.2);tone(300,900,.18,.05,'sine',.02);tone(700,180,.25,.03,'sine',.05)}
function startDive(){const p=PL;p.uw=true;p.grounded=false;p.vr=-6.5;splash(p.pos,true);buzz([12,20,12]);learn('dive');bloopSay('dive');S.dives=(S.dives||0)+1}
function surfaceOut(){const p=PL;p.uw=false;p.vr=7.5;p.grounded=false;p.jumps=1;splash(p.pos,true);tone(400,1200,.2,.05,'sine');DV.air=1}
updatePlayer=(f0=>function(dt,ctl){const p=PL,w=W;if(!w||!w.T||w.b.lava||p.bike||p.mount){if(p.uw)p.uw=false;return f0.apply(this,arguments)}
  const T=w.T,sea=T.seaR;
  if(!p.uw&&ctl&&p.surf==='water'&&p.grounded&&T.H(p.pos.clone().normalize())<sea-1.1){if(T.deep)learn('dive');if(inp.stomp){inp.stomp=false;startDive()}}
  if(!p.uw){if(p.uw===false&&DV.air<1)DV.air=Math.min(1,DV.air+dt*.8);return f0.apply(this,arguments)}
  const jh=inp.jumpHeld,dh=inp.diveH;inp.jumpHeld=false;inp.jumpPress=false;inp.stomp=false;const g0=w.g;w.g=0;
  const fw=clamp(p.vel.dot(p.camF)/3.5,-1,1),steer=ctl&&fw>.15?-(p.pitch-.28)*7.5*fw:0;
  const tv=!ctl?0:jh?5.2:dh?-5.6:(p.grounded?0:.35)+steer;p.vr=lerp(p.vr,tv,damp(p.vr<-5?1.5:3.5,dt));if(jh&&p.grounded)p.grounded=false;p.stompT=0;p.jetOn=false;
  p.surf='deep';try{f0.apply(this,arguments)}finally{w.g=g0;inp.jumpHeld=jh}
  const up=p.pos.clone().normalize(),L=p.pos.length();
  if(L>=sea-.2&&p.vr>0){surfaceOut();return}
  if(T.H(up)>=sea-.1){p.uw=false;return}
  if(L<T.H(up)+.05)p.pos.setLength(T.H(up)+.05);
  // air
  const mx=has('fins')?28:18;if(ctl&&!(w.mg&&w.mg.reef))DV.air-=dt/mx;
  for(const v of (w.sl&&w.sl.vents)||[]){if(up.angleTo(v.dir)*w.R<1.5){if(DV.air<.98&&!v.snd){v.snd=1;tone(500,1600,.3,.05,'sine');buzz(10)}DV.air=Math.min(1,DV.air+dt*1.6)}else v.snd=0}
  if(DV.air<.3){DV.warn-=dt;if(DV.warn<=0){DV.warn=.7;tone(880,880,.08,.04,'square');tone(660,660,.08,.03,'square',.1)}}
  if(DV.air<=0){DV.air=.4;hurt(1,p.pos.clone().addScaledVector(up,-1));toast('Out of air! Swim up or find a bubble vent.');p.vr=8}
  if(Math.random()<dt*(2+Math.min(4,p.vel.length())))puff(p.pos.clone().addScaledVector(up,1.05),'#e8fbff',1,.9,.18,1.2)})(updatePlayer);
/* 3) swim pose: body level, legs kicking, arms sweeping */
let uwPK=0;
poseOf=(f0=>function(dt){f0(dt);const p=PL;if(!p.al)return;uwPK=lerp(uwPK,p.uw&&cine.k==='play'?1:0,damp(5,dt));if(uwPK<.02)return;const al=p.al,t=clock,mv=Math.min(1,p.vel.length()/3.5),k=uwPK;
  al.B.rotation.x=lerp(al.B.rotation.x,(.25+mv*.95)-(p.vr>1?.5:p.vr<-1?-.35:0),k);
  al.arms&&al.arms.forEach((a,i)=>{a.p.rotation.x=lerp(a.p.rotation.x,-1.4+Math.sin(t*(3+mv*3))*1.2,k);a.p.rotation.z=lerp(a.p.rotation.z,a.s*(.6+Math.cos(t*(3+mv*3))*.5),k)});
  al.feet&&al.feet.forEach((f,i)=>{f.position.z=lerp(f.position.z,-.15+Math.sin(t*(7+mv*5)+i*Math.PI)*.18,k);f.position.y=lerp(f.position.y,f.position.y,1)});
  player.position.addScaledVector(p.pos.clone().normalize(),Math.sin(t*2)*.08*k)})(poseOf);
/* the surface paddle pose shouldn't run on the seabed */
/* 4) sea life */
function circTex(){if(circTex.t)return circTex.t;const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,2,16,16,15);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.6,'rgba(220,245,255,.7)');g.addColorStop(1,'rgba(220,245,255,0)');x.fillStyle=g;x.beginPath();x.arc(16,16,15,0,TAU);x.fill();x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=2;x.beginPath();x.arc(16,16,12,0,TAU);x.stroke();return circTex.t=new G.CanvasTexture(c)}
function seaLife(w){const T=w.T,R=w.R,sea=T.seaR,r=rng((w.D.seed||7)^0x5EA11F),g=new G.Group();w.group.add(g);const sl=w.sl={g,schools:[],clams:[],vents:[],rays:[],kelpU:{value:0}};const ci=w.D.ci;
  const spot=(mn,mx,test)=>{for(let i=0;i<400;i++){const d=randDir(r),dp=sea-T.H(d);if(dp>mn&&(!mx||dp<mx)&&(!test||test(d)))return d}return null};
  const vc=new G.MeshStandardMaterial({vertexColors:true,roughness:.55});
  // coral gardens
  const CC=[['#ff6f91','#ffb3c6'],['#ff9f43','#ffd29a'],['#a66bff','#d6b8ff'],['#3ad1c6','#a8fff7'],['#ffd23a','#fff1a8'],['#ff4a6a','#ffd1dc']];
  const Cy=(a,b,h,n)=>new G.CylinderGeometry(a,b,h,n||6),Sp=(r,w,h)=>new G.SphereGeometry(r,w||7,h||5),To=(r,t)=>new G.TorusGeometry(r,t,4,10);
  for(let k=0;k<22;k++){const d=spot(1.2,7.5);if(!d)break;const parts=[],n=3+(r()*4|0);for(let j=0;j<n;j++){const [a,b]=CC[r()*CC.length|0],x=(r()-.5)*2.2,z=(r()-.5)*2.2,ty=r()*4|0;
      if(ty===0){for(let q=0;q<3;q++){const an=r()*TAU,tl=.25+r()*.25;parts.push(part(Cy(.05,.08,.6+r()*.5,5),a,[x+Math.cos(an)*.12,.35,z+Math.sin(an)*.12],[Math.cos(an)*tl,0,Math.sin(an)*tl]));parts.push(part(Sp(.09,6,4),b,[x+Math.cos(an)*.32,.72,z+Math.sin(an)*.32]))}}
      else if(ty===1){parts.push(part(Sp(.35+r()*.2,10,7),a,[x,.15,z],null,[1,.65,1]));for(let q=0;q<2;q++)parts.push(part(To(.22+q*.09,.025),b,[x,.27+q*.02,z],[Math.PI/2,0,0]))}
      else if(ty===2){parts.push(part(box(.9,.8,.04),a,[x,.45,z],[0,r()*TAU,0]));parts.push(part(Cy(.025,.025,.5,4),b,[x,.2,z]))}
      else{for(let q=0;q<3;q++)parts.push(part(Cy(.09,.11,.4+q*.2,7),a,[x+(q-1)*.18,.25+q*.1,z+(q%2)*.12]))}}
    if(r()<.5)parts.push(part(new G.ConeGeometry(.09,.5,5),'#ff8a3a',[(r()-.5)*2,.04,(r()-.5)*2],[Math.PI/2,0,0],[1,1,.3]));
    const m=new G.Mesh(merge(parts),vc);place(m,d,T.H(d)-.05,toward(d,offDir(d,r()*TAU,.1)));m.rotateY(r()*TAU);g.add(m)}
  // kelp forest: one mesh, swaying in the vertex shader
  {const P=[],N=[],Cs=[],Wt=[],Ax=[],tmp=new G.Matrix4(),q=new G.Quaternion(),col=new G.Color();let made=0;
    for(let k=0;k<70&&made<34;k++){const d=spot(2,12);if(!d)continue;made++;const h0=T.H(d),len=Math.min(sea-h0-.4,2.4+r()*3.5);if(len<1.2)continue;const segs=6,geo=new G.CylinderGeometry(.05,.09,len,5,segs).toNonIndexed();geo.translate(0,len/2,0);
      const leaves=[];for(let s=1;s<5;s++){const lf=new G.PlaneGeometry(.32,.75,1,2).toNonIndexed();lf.rotateZ(.5*(s%2?1:-1));lf.translate((s%2?.18:-.18),len*s/5,0);lf.rotateY(r()*TAU);leaves.push(lf)}
      const fx=toward(d,offDir(d,r()*TAU,.2)),mat=new G.Matrix4();basisQ(d,fx,q);mat.compose(d.clone().multiplyScalar(h0-.05),q,_one);const ph=r()*TAU;col.set(r()<.5?'#3a9a4a':'#6ab83a');
      [geo,...leaves].forEach(gg=>{gg.applyMatrix4(mat);const pa=gg.attributes.position,na=gg.attributes.normal;for(let i=0;i<pa.count;i++){const vx=pa.getX(i),vy=pa.getY(i),vz=pa.getZ(i);P.push(vx,vy,vz);N.push(na.getX(i),na.getY(i),na.getZ(i));const hh=Math.max(0,Math.sqrt(vx*vx+vy*vy+vz*vz)-h0)/len;Cs.push(col.r*(.6+hh*.6),col.g*(.6+hh*.6),col.b*(.6+hh*.5));Wt.push(hh*hh*.55,ph);Ax.push(fx.x,fx.y,fx.z)}})}
    if(P.length){const kg=new G.BufferGeometry();kg.setAttribute('position',new G.Float32BufferAttribute(P,3));kg.setAttribute('normal',new G.Float32BufferAttribute(N,3));kg.setAttribute('color',new G.Float32BufferAttribute(Cs,3));kg.setAttribute('aSw',new G.Float32BufferAttribute(Wt,2));kg.setAttribute('aAx',new G.Float32BufferAttribute(Ax,3));
      const km=new G.MeshStandardMaterial({vertexColors:true,roughness:.6,side:G.DoubleSide});km.onBeforeCompile=s=>{s.uniforms.uT=sl.kelpU;s.vertexShader='uniform float uT;attribute vec2 aSw;attribute vec3 aAx;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=aAx*sin(uT*1.3+aSw.y)*aSw.x+aAx*sin(uT*2.7+aSw.y*2.)*aSw.x*.25;')};km.customProgramCacheKey=()=>'kelp';
      const kmsh=new G.Mesh(kg,km);kmsh.frustumCulled=false;g.add(kmsh)}}
  // fish schools (instanced)
  const FC=[['#ffb03a','#ff6a2a'],['#5ab8ff','#ffe066'],['#ff6fd8','#ffffff'],['#7ae07a','#3a8a3a'],['#ffe066','#5a3aff'],['#ff5a5a','#ffffff']];
  for(let k=0;k<6;k++){const d=spot(2.5,0);if(!d)break;const [a,b]=FC[k%FC.length];const fg=merge([part(new G.SphereGeometry(.22,9,6),a,[0,0,0],null,[.55,.8,1.2]),part(new G.ConeGeometry(.16,.3,5),b,[0,0,-.36],[-Math.PI/2,0,0],[.3,1,1]),part(new G.ConeGeometry(.1,.18,4),b,[0,.17,-.02],null,[.2,1,1]),part(new G.SphereGeometry(.05,5,4),'#111111',[.1,.05,.17]),part(new G.SphereGeometry(.05,5,4),'#111111',[-.1,.05,.17])]);
    const n=6+(r()*4|0),im=new G.InstancedMesh(fg,vc,n);im.frustumCulled=false;g.add(im);const ax=randDir(r).cross(d).normalize();const off=[];for(let i=0;i<n;i++)off.push([(r()-.5)*2.4,(r()-.5)*1,(r()-.5)*2.4,r()*TAU]);
    sl.schools.push({im,d:d.clone(),ax,sp:(.06+r()*.05)*(r()<.5?-1:1),off,n,dep:1+r()*1.6,sc:1,fl:0,f:new V3()})}
  // giant clams with pearls
  S.pearls=S.pearls||{};const pk=S.pearls[ci]||(S.pearls[ci]=[]);
  for(let k=0;k<(T.deep?6:2);k++){const d=spot(2.2,0,x=>sl.clams.every(c=>c.dir.angleTo(x)*R>6));if(!d)break;const cg=new G.Group(),sh=mS('#c98fff',{roughness:.35,metalness:.15}),inn=mS('#ffd1f0',{roughness:.25});
    const bot=new G.Group(),top=new G.Group();cg.add(bot,top);mk(new G.SphereGeometry(.75,14,6,0,TAU,Math.PI/2,Math.PI/2),sh,[0,.05,0],[1,.55,1],null,bot);mk(new G.SphereGeometry(.7,14,6,0,TAU,Math.PI/2,Math.PI/2),inn,[0,.09,0],[1,.45,1],null,bot);
    top.position.set(0,.1,-.62);mk(new G.SphereGeometry(.75,14,6,0,TAU,0,Math.PI/2),sh,[0,0,.62],[1,.55,1],null,top);for(let q=0;q<5;q++)mk(box(.05,.05,1.3),mS('#a06ae0'),[(q-2)*.26,.2+Math.cos((q-2)*.6)*.18-.12,.62],[1,1,1],[-.25,0,(q-2)*.12],top);
    const pr=new G.Group();pr.position.set(0,.3,0);cg.add(pr);mk(sph(.2,16,12),mS('#ffffff',{emissive:'#ffe8ff',emissiveIntensity:.6,metalness:.4,roughness:.05}),[0,0,0],null,null,pr);const gl=glowSprite('#ffe8ff',1.6,.7);pr.add(gl);
    place(cg,d,T.H(d)-.02,toward(d,offDir(d,r()*TAU,.1)));g.add(cg);const got=!!pk[k];pr.visible=!got;sl.clams.push({g:cg,top,pr,dir:d,i:k,got,ph:r()*TAU,open:0})}
  // bubble vents (refill air)
  const vp=[];for(let k=0;k<(T.deep?5:2);k++){const d=spot(1.5,0,x=>sl.vents.every(v=>v.dir.angleTo(x)*R>7));if(!d)break;const v={dir:d,h:T.H(d)};sl.vents.push(v);const rk=new G.Mesh(merge([part(cone(.45,.5,9,1,true),'#5a5a6a',[0,.2,0]),part(tor(.3,.08,6,16),'#7a7a8a',[0,.45,0],[Math.PI/2,0,0])]),vc);place(rk,d,v.h-.05);g.add(rk)}
  if(sl.vents.length){const n=sl.vents.length*16,pos=new Float32Array(n*3);const pg=new G.BufferGeometry();pg.setAttribute('position',new G.BufferAttribute(pos,3));const pts=new G.Points(pg,new G.PointsMaterial({size:.32,map:circTex(),transparent:true,depthWrite:false,opacity:.9}));pts.frustumCulled=false;g.add(pts);sl.bub={pts,pos,ph:Array.from({length:n},()=>Math.random())}}
  // sunken treasure chest at the deepest spot
  if(T.deep){let best=null,bd=0;for(let i=0;i<600;i++){const d=randDir(r),dp=sea-T.H(d);if(dp>bd){bd=dp;best=d}}if(best&&bd>3){const ch=new G.Group(),wd=mS('#8a5a32',{roughness:.7}),gd=mS('#ffcc33',{metalness:.7,roughness:.25,emissive:'#3a2600'});
    mk(box(1.3,.7,.85),wd,[0,.35,0],null,null,ch);[-.45,0,.45].forEach(x=>mk(box(.1,.72,.88),gd,[x,.35,0],null,null,ch));const lid=new G.Group();lid.position.set(0,.7,-.42);ch.add(lid);mk(new G.CylinderGeometry(.43,.43,1.3,16,1,false,0,Math.PI),wd,[0,0,.42],null,[0,0,Math.PI/2],lid);mk(box(.2,.25,.08),gd,[0,.05,.86],null,null,lid);
    const glow=glowSprite('#ffe066',3,0);glow.position.y=.9;ch.add(glow);place(ch,best,T.H(best)-.05,toward(best,offDir(best,r()*TAU,.1)));ch.rotateZ(.12);g.add(ch);S.sunk=S.sunk||{};sl.chest={g:ch,lid,glow,dir:best,got:!!S.sunk[ci]};if(sl.chest.got)lid.rotation.x=-1.6;w.poi.push({n:'Sunken treasure',ic:'chest',o:ch,c:'#ffe066'})}}
  // light shafts from the surface
  for(let k=0;k<(T.deep?8:3);k++){const d=spot(2.5,0);if(!d)break;const h=sea-T.H(d),cg=new G.CylinderGeometry(.35,1.1,h,12,1,true);cg.translate(0,-h/2,0);const m=new G.Mesh(cg,new G.MeshBasicMaterial({color:'#bff4ff',transparent:true,opacity:.08,blending:G.AdditiveBlending,depthWrite:false,side:G.DoubleSide}));place(m,d,sea-.05);m.rotateX((r()-.5)*.25);g.add(m);sl.rays.push({m,ph:r()*TAU})}
}
buildWorld=(f0=>function(D){const w=f0(D);try{const T=w.T;if(!w.b.lava&&!D.pocket&&!D.home){let wet=0;for(let i=0;i<60;i++){const d=randDir(Math.random);if(T.seaR-T.H(d)>1.6)wet++}if(T.deep||wet>4)seaLife(w)}}catch(e){console.warn('sealife',e)}return w})(buildWorld);
function seaStep(dt){const w=W;const sl=w&&w.sl;if(!sl)return;const T=w.T,R=w.R,sea=T.seaR,t=clock,p=PL,pd=p.pos.clone().normalize();sl.kelpU.value=t;
  const m4=new G.Matrix4(),q=new G.Quaternion(),q2=new G.Quaternion(),pos=new V3(),x=new V3(),z=new V3(),sc=new V3(1,1,1);
  for(const s of sl.schools){let nd=s.d.clone().applyAxisAngle(s.ax,s.sp*dt).normalize();if(T.H(nd)>sea-1.8){s.sp*=-1;s.ax.applyAxisAngle(s.d,(Math.random()-.5)*1.2).normalize();nd=s.d}
    const pdist=s.d.angleTo(pd)*R;s.fl=lerp(s.fl,p.uw&&pdist<3.2?1:0,damp(4,dt));if(s.fl>.3){const away=toward(s.d,pd).negate();nd.addScaledVector(away,dt*2.5/R).normalize()}
    const fw=nd.clone().sub(s.d);s.d.copy(nd);if(fw.lengthSq()>1e-12){fw.addScaledVector(nd,-fw.dot(nd)).normalize();s.f.lerp(fw,damp(4,dt)).normalize()}if(s.f.lengthSq()<.5)tangent(nd,s.f,z);
    const base=Math.max(T.H(nd)+.8,sea-s.dep-.5);tangent(nd,x,z);basisQ(nd,s.f,q);const rt=new V3().crossVectors(nd,s.f);
    for(let i=0;i<s.n;i++){const o=s.off[i],sp=1+s.fl*1.8;pos.copy(nd).multiplyScalar(Math.min(base+o[1]*.5+Math.sin(t*1.3+o[3])*.15,sea-.35)).addScaledVector(rt,(o[0]+Math.sin(t*.9+o[3])*.3)*sp).addScaledVector(s.f,(o[2]+Math.cos(t*.7+o[3])*.3)*sp);
      q2.setFromAxisAngle(_t.set(0,1,0),Math.sin(t*9+o[3])*.28);const qq=q.clone().multiply(q2);m4.compose(pos,qq,sc);s.im.setMatrixAt(i,m4)}s.im.instanceMatrix.needsUpdate=true}
  for(const c of sl.clams){const o=(Math.sin(t*.7+c.ph)*.5+.5);c.open=lerp(c.open,o>.35?1:0,damp(3,dt));c.top.rotation.x=-c.open*.95;c.pr.rotation.y+=dt;
    if(!c.got&&c.open>.6&&p.uw&&pd.angleTo(c.dir)*R<1.9){c.got=true;c.pr.visible=false;S.pearls[w.D.ci][c.i]=1;S.gems+=5;const pp=c.g.position.clone().addScaledVector(c.dir,.6);puff(pp,'#ffe8ff',22,4,.4,.8);floatTxt('+5 Pearl!','#ffd1f0',pp.clone().addScaledVector(c.dir,1.4));SFX.catch&&SFX.catch();bell(1568,.05);bell(2093,.04,.12);buzz([10,20,10]);
      const n=S.pearls[w.D.ci].filter(Boolean).length,tot=sl.clams.length;toast(`Pearl ${n}/${tot}`);if(n===tot){S.gems+=20;later(.6,()=>{showCard({icon:'star',col:'#ffd1f0',kicker:'Pearl diver',title:'All pearls found!',body:`You found every pearl in ${w.D.name}. +20 bonus gems!`})})}save();setHUD()}}
  if(sl.chest&&!sl.chest.got){const ch=sl.chest;ch.glow.material.opacity=.35+Math.sin(t*3)*.2;if(p.uw&&pd.angleTo(ch.dir)*R<2){ch.got=true;S.sunk[w.D.ci]=1;S.gems+=30;const cp=ch.g.position.clone().addScaledVector(ch.dir,1);puff(cp,'#ffe066',30,5,.5,.9);puff(cp,'#ffffff',14,4,.4,.6);SFX.win&&SFX.win();buzz([20,30,60]);
    later(.5,()=>showCard({icon:'chest',col:'#ffe066',kicker:'Sunken treasure',title:'Pirate gold!',body:'You found the treasure at the bottom of the sea. <b>+30 gems</b>!'}));save();setHUD()}}
  if(sl.chest&&sl.chest.got)sl.chest.lid.rotation.x=lerp(sl.chest.lid.rotation.x,-1.6,damp(3,dt));
  for(const r of sl.rays)r.m.material.opacity=(.05+Math.sin(t*.6+r.ph)*.03)*(1+DV.uwK*1.4);
  if(sl.bub){const b=sl.bub,a=b.pos;sl.vents.forEach((v,vi)=>{for(let j=0;j<16;j++){const i=vi*16+j;b.ph[i]+=dt*(.18+(j%4)*.03);if(b.ph[i]>1)b.ph[i]-=1;const k=b.ph[i],h=lerp(v.h+.4,sea-.1,k);tangent(v.dir,x,z);pos.copy(v.dir).multiplyScalar(h).addScaledVector(x,Math.sin(k*20+j)*.25).addScaledVector(z,Math.cos(k*17+j*2)*.25);a[i*3]=pos.x;a[i*3+1]=pos.y;a[i*3+2]=pos.z}});b.pts.geometry.attributes.position.needsUpdate=true}}
npcStep=(f0=>function(dt){f0(dt);try{seaStep(dt);diveHud(dt)}catch(e){console.warn(e)}})(npcStep);
/* 5) underwater look + sound */
function diveHud(dt){const p=PL,el=$('air');if(el){const on=!!p.uw&&cine.k==='play';el.classList.toggle('on',on);if(on){const n=Math.ceil(DV.air*8);el.querySelectorAll('i').forEach((b,i)=>b.classList.toggle('off',i>=n));el.classList.toggle('low',DV.air<.3)}}
  const wet=p.surf==='water'&&p.grounded&&!p.uw&&W.T&&W.T.H(p.pos.clone().normalize())<W.T.seaR-1.1,lbl=p.uw?'Down':wet?'Dive':'Pound';
  if(lbl!==DV.lbl){DV.lbl=lbl;const s=$('bS')&&$('bS').querySelector('span');if(s)s.textContent=lbl;const j=$('bJ')&&$('bJ').querySelector('span');if(j)j.textContent=p.uw?'Up':'Jump';$('bS').classList.toggle('on',has('stomp')||wet||!!p.uw)}}
env=(f0=>function(up){f0(up);const w=W;if(!w||!w.T)return;const T=w.T,cp=camera.position,cd=cp.clone().normalize(),under=!w.b.lava&&cp.length()<T.seaR-.05&&T.H(cd)<T.seaR;DV.uwK=lerp(DV.uwK,under?1:0,.25);const k=DV.uwK;
  if(w.sea){w.sea.material.side=k>.5?G.BackSide:G.FrontSide}
  if(k>.01){const dep=clamp((T.seaR-cp.length())/8,0,1);_fc.set('#1272b0').lerp(_fc2.set('#052440'),dep);scene.fog.color.lerp(_fc,k);scene.fog.near=lerp(scene.fog.near,5,k);scene.fog.far=lerp(scene.fog.far,46-dep*14,k)}
  if(k>.01){hemi.intensity+=.32*k;amb.intensity+=.12*k;hemi.color.lerp(_fc2.set('#9fe8ff'),k*.6);hemi.groundColor.lerp(_fc2.set('#1a6a8a'),k*.6)}
  const v=$('uwv');if(v){v.style.opacity=(k*.6).toFixed(2)}
  if(A.c&&A.sfx){if(!A.uwf){A.uwf=A.c.createBiquadFilter();A.uwf.type='lowpass';A.uwf.frequency.value=22000;A.uwf.connect(A.out);[A.sfx,A.mus,A.amb].forEach(n=>{try{n.disconnect(A.out);n.connect(A.uwf)}catch(e){}})}const f=under?700:22000;if(A.uwOn!==under){A.uwOn=under;A.uwf.frequency.setTargetAtTime(f,A.c.currentTime,.12)}}
  if(under&&cine.k==='play'){DV.amb-=1/60;DV.blip-=1/60;if(DV.amb<=0){DV.amb=2;nz(2.4,.03,'lowpass',240,160,.6)}if(DV.blip<=0){DV.blip=.25+Math.random()*.9;tone(600+Math.random()*900,1400+Math.random()*900,.06,.018,'sine')}}})(env);
const _fc=new G.Color(),_fc2=new G.Color();
SFX.step=(f0=>function(s){if(s==='seabed'){nz(.12,.03,'lowpass',320,180,.7);tone(90,60,.08,.018,'sine');return}return f0.apply(this,arguments)})(SFX.step);
