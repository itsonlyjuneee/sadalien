/* ===================== v8: bosses — signature moves, richer models, gratifying KOs ===================== */
const HS={t:0,s:1};function hitStop(t,s){if(t>HS.t){HS.t=t;HS.s=s}}
const BSIG={grumpy:'quake',windup:'bricks',chompy:'vortex',jelly:'gumdrops',crab:'tide',clank:'magnet',frostray:'blizzard',smokey:'erupt',heart:'gloomwave'};
const BSN={quake:'Quake Stomp!',bricks:'Brick Storm!',vortex:'Sand Whirl!',gumdrops:'Gumdrop Bounce!',tide:'Tidal Wave!',magnet:'Mega Magnet!',blizzard:'Blizzard!',erupt:'Eruption!',gloomwave:'Gloom Wave!'};
const BTT={quake:3.2,bricks:3.6,vortex:4.4,gumdrops:3.2,tide:3.8,magnet:4.4,blizzard:3.9,erupt:3.8,gloomwave:3.8};
const BCOL={grumpy:'#7ae07a',windup:'#ff5a5a',chompy:'#e8b46a',jelly:'#ff8fd8',crab:'#5fd0ff',clank:'#5ff6ff',frostray:'#cff4ff',smokey:'#ff7a2a',heart:'#c58bff'};
for(const id in BSIG){const P=BPAT[id];if(!P)continue;for(let ph=1;ph<3;ph++)P[ph].splice(1,0,BSIG[id])}
const _one=new V3(1,1,1);
function bAlive(b){return W.boss===b&&b.live&&!b.dead}
/* ---- falling hazard with a telegraph ring ---- */
function bdrop(b,dir,make,col,tt,land){const w=W,g=make(),gh=Math.max(w.T.H(dir),w.T.seaR),r=bossFx('ring',{dir:dir.clone(),r:1.5,c:col});w.group.add(g);
  const q={m:g,own:'b',life:tt+.3,upd:(q,dt)=>{q.t=(q.t||0)+dt;const k=Math.min(1,q.t/tt);place(g,dir,gh+lerp(17,0,k*k));if(g.children[0])g.children[0].rotation.y+=dt*4;
    if(r.m.userData.e)r.m.userData.e.material.opacity=.4+.5*Math.abs(Math.sin(q.t*(10+k*14)));
    if(k>=1){r.done=1;const p=g.position.clone();puff(p,col,16,5,.5,.6);puff(p,'#ffffff',6,3,.4,.4);if(p.distanceTo(PL.pos)<1.9)hurt(1,p);hitProps(p,1.5,3);if(land)land(p);PL.shake=Math.max(PL.shake,.18);return true}return false}};w.proj.push(q)}
const BMK={
  brick:()=>{const g=new G.Group(),i=new G.Group(),c=['#ff4a4a','#3a8ad8','#ffd23a','#5ad85a','#ff8a2a'][Math.random()*5|0],m=mS(c,{roughness:.35});g.add(i);mk(box(1.3,.55,.75),m,[0,.28,0],null,null,i);for(let k=0;k<4;k++)mk(cyl(.15,.15,.16,12),m,[(k%2-.5)*.62,.62,((k>>1)-.5)*.34],null,null,i);return g},
  icicle:()=>{const g=new G.Group(),i=new G.Group();g.add(i);const m=mS('#dff6ff',{emissive:'#5ab8ff',emissiveIntensity:.45,metalness:.2,roughness:.08});mk(cone(.34,1.9,7),m,[0,.95,0],null,[Math.PI,0,0],i);mk(cone(.16,.8,6),m,[.25,1.3,.1],null,[Math.PI,0,.2],i);i.add(glowSprite('#9fe8ff',1.6,.5));return g},
  crystal:()=>{const g=new G.Group(),i=new G.Group();g.add(i);mk(oct(.5),mS('#c58bff',{emissive:'#8a3aff',emissiveIntensity:.9,metalness:.3,roughness:.1}),[0,.6,0],[1,1.7,1],null,i);i.add(glowSprite('#c58bff',2,.6));return g},
  rock:()=>{const g=new G.Group(),i=new G.Group();g.add(i);mk(dod(.6),new G.MeshStandardMaterial({color:'#3a2a22',emissive:'#ff5a1a',emissiveIntensity:.8,flatShading:true}),[0,.5,0],null,null,i);i.add(glowSprite('#ff7a2a',2.4,.7));return g}};
/* ---- a column that bursts out of the ground after its ring fills ---- */
function geyser(b,dir,col,delay,tall){later(delay,()=>{if(!bAlive(b))return;bossFx('ring',{dir:dir.clone(),r:1.5,c:col,tt:.8,onEnd:()=>{if(!bAlive(b))return;const w=W,gh=Math.max(w.T.H(dir),w.T.seaR),h=tall||6;
  const m=new G.Group(),cg=new G.CylinderGeometry(.75,1.15,h,18,1,true);cg.translate(0,h/2,0);m.add(new G.Mesh(cg,new G.MeshBasicMaterial({color:col,transparent:true,opacity:.85,blending:G.AdditiveBlending,depthWrite:false,side:G.DoubleSide})));
  const cg2=new G.CylinderGeometry(.35,.6,h*1.1,12,1,true);cg2.translate(0,h*.55,0);m.add(new G.Mesh(cg2,new G.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.7,blending:G.AdditiveBlending,depthWrite:false})));
  place(m,dir,gh);w.group.add(m);b.fx.push({kind:'tmp',m,t:0,tt:.7,fade:1});const p=dir.clone().multiplyScalar(gh+1);puff(p,col,14,6,.6,.7);puff(p.clone().addScaledVector(dir,3),'#ffffff',6,4,.5,.6);
  SFX.fizzHiss&&SFX.fizzHiss();const pd=PL.pos.clone().normalize();if(pd.angleTo(dir)*w.R<1.7&&PL.pos.length()<gh+h)hurt(1,p);hitProps(p,1.4,3)}})})}
function wave(b,col,delay,max,tt){later(delay,()=>{if(!bAlive(b))return;bossFx('wave',{dir:b.dir.clone(),tt:tt||1.7,max:max||13,c:col});SFX.whoosh&&SFX.whoosh()})}
function gumdrop(b){const w=W,R=w.R,c=['#ff5a8a','#ffd23a','#7ae07a','#5ab8ff','#c58bff'][Math.random()*5|0],g=new G.Group(),i=new G.Group();g.add(i);
  const gm=mS(c,{emissive:c,emissiveIntensity:.25,roughness:.18});mk(sph(.5,18,14),gm,[0,.45,0],[1,.85,1],null,i);for(let k=0;k<7;k++){const a=k*2.4,e=.25+k*.07;mk(cyl(.035,.035,.14,6),mS('#ffffff'),[Math.cos(a)*.42*Math.cos(e),.45+Math.sin(e)*.38,Math.sin(a)*.42*Math.cos(e)],null,[a,0,e],i)}
  const e1=new G.Group();i.add(e1);[-1,1].forEach(s=>mk(sph(.07,8,6),mB('#1a0c26'),[s*.15,.58,.43],null,null,e1));w.group.add(g);
  const d=b.dir.clone(),pd=PL.pos.clone().normalize(),f=toward(d,pd).applyAxisAngle(d,(Math.random()-.5)*1.6);let pl=0;
  const q={m:g,own:'b',life:5,upd:(q,dt)=>{q.t=(q.t||0)+dt;const tp=PL.pos.clone().normalize();f.lerp(toward(d,tp),dt*.9).normalize();d.addScaledVector(f,(3.6+b.ph*.5)*dt/R).normalize();f.addScaledVector(d,-f.dot(d)).normalize();
    const s=Math.abs(Math.sin(q.t*4.4)),hop=s*1.9,gh=Math.max(w.T.H(d),w.T.seaR);place(g,d,gh+hop,f);const sq=s<.18?1:0;i.scale.set(1+sq*.3,1-sq*.32,1+sq*.3);
    if(s<.12&&!pl){pl=1;tone(380+Math.random()*120,760,.09,.03,'sine')}else if(s>.3)pl=0;
    if(g.position.distanceTo(PL.pos.clone().addScaledVector(tp,.5))<1.15&&bAlive(b)){hurt(1,g.position);puff(g.position,c,12,4,.4,.5);return true}
    if(q.t>4.6||!bAlive(b)){puff(g.position,c,10,3,.4,.5);return true}return false}};w.proj.push(q)}
function fireworks(at,n,spread){const up=at.clone().normalize(),x=new V3(),z=new V3();tangent(up,x,z);for(let i=0;i<n;i++)later(i*.16+Math.random()*.1,()=>{const p=at.clone().addScaledVector(up,5+Math.random()*5).addScaledVector(x,(Math.random()-.5)*spread).addScaledVector(z,(Math.random()-.5)*spread);
  const c=['#ff6fd8','#ffe066','#5ff6ff','#7ae07a','#ffffff','#ffb04a','#c58bff'][Math.random()*7|0];puff(p,c,26,7,.32,1.1);puff(p,'#ffffff',8,3,.22,.5);tone(900+Math.random()*500,300,.5,.025,'sine');crackle(6,.2,.05,1800,5200,.15)})}
/* ---- start a signature move ---- */
startAtk=(f0=>function(b,st,pd,toP){if(!BSN[st])return f0.apply(this,arguments);b.st=st;b.t=0;b.k=0;b.n=0;b.tele=true;b.tt=BTT[st]+(b.ph>1?.4:0);SFX.tele();SFX.roar(b.id==='windup'||b.id==='clank'?1.4:1.1);
  {const el=$('bmv');if(el){el.textContent=BSN[st];el.style.color=BCOL[b.id]||'#fff';el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}}const col=BCOL[b.id],R=W.R;
  if(st==='vortex'||st==='magnet'){const m=new G.Group(),cg=new G.CylinderGeometry(7,1.4,3.2,40,1,true);cg.translate(0,1.6,0);const mm=new G.Mesh(cg,new G.MeshBasicMaterial({color:col,transparent:true,opacity:.22,side:G.DoubleSide,depthWrite:false,blending:G.AdditiveBlending,wireframe:st==='magnet'}));m.add(mm);
    for(let k=0;k<3;k++){const r=new G.Mesh(tor(2.5+k*1.8,.07,6,56),new G.MeshBasicMaterial({color:col,transparent:true,opacity:.6,blending:G.AdditiveBlending,depthWrite:false}));r.rotation.x=Math.PI/2;r.position.y=.3+k*.5;m.add(r)}
    place(m,b.dir,Math.max(W.T.H(b.dir),W.T.seaR)+.05);W.group.add(m);b.vx={kind:'tmp',m,t:0,tt:b.tt};b.fx.push(b.vx)}
  if(st==='erupt'){const n=6+b.ph*2;const ax=new V3().crossVectors(b.dir,pd);if(ax.length()<1e-3){const z=new V3();tangent(b.dir,ax,z)}ax.normalize();for(let k=1;k<=n;k++){const ang=b.dir.angleTo(pd),dd=Math.min(ang*R+3,k*1.9)/R;geyser(b,b.dir.clone().applyAxisAngle(ax,dd),col,.35+k*.16)}
    for(let k=0;k<3+b.ph;k++)later(1.4+k*.35,()=>{if(!bAlive(b))return;const p=PL.pos.clone().normalize();geyser(b,offDir(p,Math.random()*TAU,(Math.random()*2.5)/R),'#ffb04a',0)})}
  if(st==='tide'){wave(b,'#5fd0ff',.7,14,1.9);wave(b,'#9fe8ff',1.75,14,1.9);if(b.ph>1)wave(b,'#5fd0ff',2.7,14,1.9)}
  if(st==='gloomwave'){wave(b,'#c58bff',.6,15,1.7);wave(b,'#ff6fd8',1.3,15,1.7);wave(b,'#c58bff',2.0,15,1.7)}})(startAtk);
/* ---- run a signature move ---- */
atkStep=(f0=>function(b,dt,pd,toP,dist,move){const st=b.st;if(!BSN[st])return f0.apply(this,arguments);b.t+=dt;const w=W,R=w.R,m=b.m,t=b.t,col=BCOL[b.id];
  const fin=t2=>{b.st='idle';b.t=t2||1.1/b.spd;b.tele=false;b.y=b.hover;if(b.vx){b.vx.done=1;b.vx=null}};
  const pull=s=>{if(cine.k!=='play')return;const ang=pd.angleTo(b.dir)*R;if(ang>16||ang<b.rad*.6)return;const tw=toward(pd,b.dir),L=PL.pos.length();PL.pos.addScaledVector(tw,s*dt*(PL.grounded?1:.55));PL.pos.setLength(L)};
  if(t>.5)b.tele=false;
  if(st==='quake'){if(t<.6){m.B.scale.set(1+t*.45,1-t*.5,1+t*.45)}else if(t<1.3){m.B.scale.lerp(_t.set(.85,1.3,.85),damp(12,dt));b.y=lerp(b.y,b.hover+7,damp(5,dt));b.face.lerp(toP,damp(4,dt)).normalize();move(5*b.spd)}
    else if(!b.k){b.k=1;b.y=b.hover;m.B.scale.set(1.4,.58,1.4);boom(true);PL.shake=Math.max(PL.shake,.9);buzz([60,30,90]);hitStop(.08,.08);const p=b.g.position.clone();puff(p,col,30,8,.7,.8);puff(p,'#ffffff',14,6,.6,.6);hitProps(p,4,3);
      for(let k=0;k<2+b.ph;k++)wave(b,k%2?'#ffffff':col,k*.42,12,1.6)}
    else m.B.scale.lerp(_one,damp(7,dt));if(t>=b.tt){m.B.scale.set(1,1,1);fin(.9)}}
  else if(st==='bricks'){if(t>.4&&t<2.9){b.n+=dt;const gap=.24-b.ph*.03;while(b.n>gap){b.n-=gap;b.k++;const p=PL.pos.clone().normalize(),aim=b.k%3===0;const d=aim?p.clone().addScaledVector(PL.vel,.5/R).normalize():offDir(p,Math.random()*TAU,(1.5+Math.random()*4)/R);
      bdrop(b,d,BMK.brick,'#ffd23a',1.05,q=>{SFX.thud&&SFX.thud();tone(220,140,.12,.05,'square')})}}if(m.key)m.key.rotation.z+=dt*14;if(t>=b.tt)fin()}
  else if(st==='vortex'||st==='magnet'){const s=(st==='vortex'?2.5:2.2)+b.ph*.45;if(t>.6&&t<b.tt-.4)pull(s);if(b.vx){b.vx.m.rotation.y+=dt*(st==='vortex'?3.5:-2.2);b.vx.m.children.forEach((c,k)=>{if(k)c.scale.setScalar(1+((t*.6+k*.33)%1)*-.5)})}
    if(Math.random()<dt*30){const a=Math.random()*TAU,r=4+Math.random()*4,x=new V3(),z=new V3();tangent(b.dir,x,z);const p=b.g.position.clone().addScaledVector(x,Math.cos(a)*r).addScaledVector(z,Math.sin(a)*r).addScaledVector(b.dir,.4);puff(p,st==='vortex'?'#e8c48a':'#5ff6ff',1,2,.35,.5)}
    b.n+=dt;if(b.n>(st==='vortex'?.9:.6)&&t>.8&&t<b.tt-.5){b.n=0;if(st==='vortex')lob(b.g.position.clone().addScaledVector(b.dir,m.hgt),PL.pos.clone(),'#e8b46a',.45,1.1);else geyser(b,offDir(PL.pos.clone().normalize(),Math.random()*TAU,Math.random()*1.5/R),'#5ff6ff',0,4)}
    if(m.core)m.core.scale.setScalar(1+Math.sin(t*20)*.15);if(Math.random()<dt*6)tone(st==='vortex'?90:140,st==='vortex'?60:220,.3,.03,st==='vortex'?'sawtooth':'square');if(t>=b.tt)fin()}
  else if(st==='gumdrops'){b.y=lerp(b.y,b.hover+1.5,damp(3,dt));const n=4+b.ph;if(t>.7&&b.k<n&&t>.7+b.k*.32){b.k++;gumdrop(b);m.B.scale.set(1.18,.82,1.18);tone(300,600,.15,.06,'sine')}m.B.scale.lerp(_one,damp(8,dt));if(t>=b.tt)fin()}
  else if(st==='tide'){if(m.claws)m.claws.forEach(c=>c.c.rotation.x=lerp(c.c.rotation.x,-1.3,damp(6,dt)));if(Math.random()<dt*20)puff(b.g.position.clone().addScaledVector(b.dir,1),'#9fe8ff',2,4,.4,.6);if(t>=b.tt)fin()}
  else if(st==='blizzard'){b.y=lerp(b.y,b.hover+2.5,damp(3,dt));b.face.applyAxisAngle(b.dir,dt*1.6).normalize();if(t>.5&&t<3.1){b.n+=dt;const gap=.2-b.ph*.03;while(b.n>gap){b.n-=gap;b.k++;const p=PL.pos.clone().normalize(),d=b.k%4===0?p:offDir(p,Math.random()*TAU,(1+Math.random()*4.5)/R);bdrop(b,d,BMK.icicle,'#9fe8ff',.95,()=>{SFX.shatter&&SFX.shatter()})}}
    if(Math.random()<dt*25){const p=PL.pos.clone().normalize();puff(p.clone().multiplyScalar(PL.pos.length()+4+Math.random()*3).add(_t.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(8)),'#ffffff',1,1,.25,1.2)}if(t>=b.tt)fin()}
  else if(st==='erupt'){b.g.position.addScaledVector(_t.set(Math.random()-.5,Math.random()-.5,Math.random()-.5),.05);if(Math.random()<dt*10)puff(b.g.position.clone().addScaledVector(b.dir,m.hgt+.5),'#4a3a36',2,2,.8,1.2);if(t>=b.tt)fin()}
  else if(st==='tide'||st==='gloomwave'){if(t>.9&&t<2.6){b.n+=dt;if(b.n>.5){b.n=0;bdrop(b,offDir(PL.pos.clone().normalize(),Math.random()*TAU,Math.random()*3/R),BMK.crystal,'#c58bff',1,()=>SFX.zap&&SFX.zap())}}if(t>=b.tt)fin()}
  else fin()})(atkStep);
/* ---- richer boss models ---- */
bossModel=(f0=>function(id){const R=f0(id),B=R.B,a=(geo,m,p,s,r,par)=>mk(geo,m,p,s,r,par||B);const dk=mS('#1a0c26',{roughness:.6});R.brows=[];R.blink=[];
  const brow=(o,side,uni)=>{const s=(o.e.children[0]&&o.e.children[0].geometry.parameters.radius)||.3;const br=new G.Group();br.position.set(0,s*1.08,s*.5);o.e.add(br);mk(box(s*(uni?2.4:1.5),s*.32,s*.35),dk,[0,0,0],null,null,br);br.userData.side=side;R.brows.push(br)};
  if(R.eyes)R.eyes.forEach((o,k)=>brow(o,k?1:-1));if(R.eye)brow(R.eye,0,true);
  const sp=(c,n,fn)=>{for(let k=0;k<n;k++)fn(k,c)};
  if(id==='grumpy'){const gm=mS('#5ac85a',{roughness:.7});sp(gm,9,k=>{const an=k/9*TAU;a(cone(.09,.45,5),gm,[Math.cos(an)*.95,2.55+Math.sin(k*3)*.05,Math.sin(an)*.85],null,[Math.sin(an)*.4,0,-Math.cos(an)*.4])});
    const fl=new G.Group();fl.position.set(.5,3.15,.2);B.add(fl);mk(cyl(.03,.03,.4,6),gm,[0,-.15,0],null,null,fl);for(let k=0;k<5;k++)mk(sph(.1,8,6),mS('#ffd1f0'),[Math.cos(k/5*TAU)*.12,.08,Math.sin(k/5*TAU)*.12],null,null,fl);mk(sph(.07,8,6),mS('#ffd23a'),[0,.1,0],null,null,fl);
    sp(null,7,k=>a(sph(.12+k%3*.05,10,8),mS('#4a2a90',{roughness:.8}),[Math.cos(k*1.7)*1.3,1.1+Math.sin(k*2.3)*.6,Math.sin(k*1.7)*1.2+.2],[1,.4,1]))}
  else if(id==='windup'){const gold=mS('#ffcc33',{metalness:.7,roughness:.25});sp(null,10,k=>a(sph(.07,8,6),gold,[(k%5-2)*.38,k<5?2.9:1.5,.67]));a(box(1.85,.22,1.35),mS('#ffffff'),[0,2.2,0]);a(cyl(.32,.32,.1,20),mS('#3a8ad8',{metalness:.3}),[0,2.2,.68],null,[Math.PI/2,0,0]);
    [-1,0,1].forEach(s=>a(sph(.08,10,8),mS(['#ffd23a','#5ad85a','#3a8ad8'][s+1],{emissive:'#ffffff',emissiveIntensity:.25}),[s*.25,1.75,.68]))}
  else if(id==='chompy'&&R.segs){const h=R.segs[0];mk(cone(.18,.7,8),mS('#f2d39c'),[0,1,.2],null,[-.4,0,0],h);const tl=R.segs[R.segs.length-1];mk(cone(.35,1,8),mS('#8a5a32'),[0,0,-.8],null,[-Math.PI/2,0,0],tl);
    R.segs.forEach((s,k)=>{if(k)mk(tor(.75-k*.07,.06,6,24),mS('#8a5a32'),[0,0,0],null,[0,0,0],s)})}
  else if(id==='jelly'){sp(null,26,k=>{const an=k*2.39,e=.35+((k*.37)%1)*.9;a(cyl(.04,.04,.22,6),mS(['#ffffff','#ffd23a','#5ab8ff','#7ae07a','#ff5a5a'][k%5]),[Math.cos(an)*1.95*Math.cos(e),Math.sin(e)*1.6,Math.sin(an)*1.95*Math.cos(e)],null,[an,0,e])});
    a(sph(.32,16,12),mS('#ff2a4a',{roughness:.15,emissive:'#7a0010',emissiveIntensity:.3}),[0,2.05,0]);a(cyl(.03,.03,.5,6),mS('#3a7a2a'),[.1,2.45,0],null,[0,0,-.4])}
  else if(id==='crab'){const bw=mS('#f4eadc',{roughness:.8}),sw=mS('#3aa05a',{roughness:.7});sp(null,8,k=>a(cone(.12+k%3*.04,.25,6),bw,[Math.cos(k*1.9)*1.2,1.75+Math.sin(k)*.1,Math.sin(k*1.9)*.7-.1]));sp(null,4,k=>{const s=new G.Group();s.position.set((k-1.5)*.5,1.8,-.6);B.add(s);for(let j=0;j<4;j++)mk(cyl(.05,.06,.35,6),sw,[Math.sin(j)*.06,j*.3,0],null,[0,0,Math.sin(j+k)*.3],s);(R.weed=R.weed||[]).push(s)})}
  else if(id==='clank'){const ys=mS('#ffd23a'),bk=mS('#1a1a22');[-1,1].forEach(s=>{for(let k=0;k<5;k++)a(box(.18,.36,.06),k%2?bk:ys,[s*(.3+k*.13),1.95,.72],null,[0,0,.5])});
    const dish=new G.Group();dish.position.set(.4,4.3,0);B.add(dish);mk(new G.SphereGeometry(.35,16,8,0,TAU,0,Math.PI/2.6),mS('#c0c8d8',{metalness:.7,roughness:.25,side:G.DoubleSide}),[0,.2,0],null,[-.6,0,0],dish);mk(cyl(.04,.04,.4,6),mS('#c0c8d8'),[0,0,0],null,null,dish);R.dish=dish;
    sp(null,6,k=>{const l=a(sph(.07,8,6),mB(k%2?'#ff3b6b':'#5ff6ff'),[(k-2.5)*.28,3.2,.71]);R.blink.push(l)})}
  else if(id==='frostray'){const im=mS('#e8faff',{emissive:'#7ad8ff',emissiveIntensity:.5,metalness:.2,roughness:.05});sp(null,7,k=>a(cone(.1,.5+k%3*.25,6),im,[(k-3)*.35,.45,.6-Math.abs(k-3)*.12],null,[.2,0,0]));const sg=glowSprite('#cff4ff',5,.35);B.add(sg);R.spk=sg}
  else if(id==='smokey'){const lv=mS('#ffb04a',{emissive:'#ff5a1a',emissiveIntensity:1.2});sp(null,10,k=>a(box(.05,.5+k%3*.3,.05),lv,[Math.cos(k*2.1)*1.4,2.2+Math.sin(k*1.3)*.8,Math.sin(k*2.1)*1+.4],null,[k*.7,k,k*.3]));[-1,1].forEach(s=>a(cone(.22,.9,7),mS('#2a1a16'),[s*.6,4.6,0],null,[0,0,-s*.5]));R.smoke=1}
  else if(id==='heart'){const th=mS('#1a0c26');sp(null,10,k=>{const an=k/10*TAU;a(cone(.14,.7,6),th,[Math.cos(an)*2.4,Math.sin(an)*2.2+.3,0],null,[0,0,an-Math.PI/2])})}
  return R})(bossModel);
/* ---- per-frame life: breathing, brows, blinking lights, smoke; signature fx fades ---- */
bossStep=(f0=>function(dt){f0(dt);const b=W.boss;if(!b||!b.m)return;const m=b.m,st=b.st;
  if(!BSN[st]){const k=(st==='sleep'||st==='idle'||st==='tired')?Math.sin(clock*(st==='tired'?1.5:2.6))*(st==='tired'?.05:.035):0;_t.set(1-k*.5,1+k,1-k*.5);m.B.scale.lerp(_t,damp(9,dt))}
  const tired=st==='tired',angry=b.live&&!tired;m.brows&&m.brows.forEach(br=>{const s=br.userData.side;br.rotation.z=lerp(br.rotation.z,angry?-s*.45:tired?s*.35:0,damp(8,dt))});
  if(m.blink)m.blink.forEach((l,k)=>l.visible=Math.sin(clock*6+k*1.3)>-.2);if(m.dish)m.dish.rotation.y+=dt*1.5;if(m.weed)m.weed.forEach((s,k)=>s.rotation.z=Math.sin(clock*2+k)*.25);if(m.spk)m.spk.material.opacity=.2+Math.sin(clock*3)*.12;
  if(m.smoke&&Math.random()<dt*4)puff(b.g.position.clone().addScaledVector(b.dir,m.hgt+.8),'#3a302c',1,1.5,.9,1.6);
  for(const f of b.fx)if(f.fade&&f.m)f.m.traverse(o=>{if(o.material)o.material.opacity=Math.max(0,1-f.t/f.tt)*.85})})(bossStep);
/* ---- impact: squash + micro hit-stop on weak hits, slow-mo on the final blow ---- */
weakHit=(f0=>function(b,p,dmg,kind){const hp=b.hp;f0.apply(this,arguments);if(dmg>0&&b.m){b.m.B.scale.set(1.22,.8,1.22);hitStop(.07,.06)}})(weakHit);
bossPhaseUp=(f0=>function(b){hitStop(.12,.1);return f0.apply(this,arguments)})(bossPhaseUp);
bossDown=(f0=>function(){const b=W.boss;if(b&&b.g){hitStop(.9,.2);const p=b.g.position.clone();puff(p.clone().addScaledVector(b.dir,b.m.hgt*.5),'#ffffff',40,9,.8,.9);fireworks(p,14,14);
  [0,.12,.24].forEach((d,i)=>tone([523,659,784][i],0,.5,.05,'triangle',d));}return f0.apply(this,arguments)})(bossDown);
/* ---- victory fanfare: brass-ish stab + sparkle run, layered over the cured cine ---- */
SFX.fanfare=function(){const n=[[523,0],[659,.14],[784,.28],[1047,.42],[784,.7],[1047,.84]];n.forEach(([f,w],i)=>{tone(f,f,i>3?.9:.22,.07,'sawtooth',w,A.mus,.01);tone(f*1.005,f,i>3?.9:.22,.05,'square',w,A.mus,.01);tone(f/2,f/2,i>3?.9:.22,.06,'triangle',w,A.mus)});for(let k=0;k<10;k++)bell(1568+k*90,.03,1+k*.06)};
startCureCine=(f0=>function(){f0.apply(this,arguments);later(.5,()=>SFX.fanfare())})(startCureCine);
cineStep=(f0=>function(dt){const k=cine.k;if(k==='cured'){const c=cine;c.fw=(c.fw||0)+dt;if(c.fw>1.1&&c.t<7){c.fw=0;const b=c.b||W.boss||W.friend;if(b&&b.g)fireworks(b.g.position,4,18)}}return f0(dt)})(cineStep);
