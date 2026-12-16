/* ---------- destruction, debris, gems ---------- */
const DEB={n:200,items:[],im:null,k:0},ZM=new G.Matrix4().makeScale(0,0,0),_dq=new G.Quaternion(),_de=new G.Euler(),_ds=new V3(),_dm=new G.Matrix4();
{const im=new G.InstancedMesh(new G.TetrahedronGeometry(.22,0),new G.MeshStandardMaterial({flatShading:true,roughness:.7}),DEB.n);im.frustumCulled=false;im.castShadow=true;
  const c=new G.Color('#ffffff');for(let i=0;i<DEB.n;i++){im.setMatrixAt(i,ZM);im.setColorAt(i,c);DEB.items.push({p:new V3(),v:new V3(),r:new V3(),rv:new V3(),life:0,s:1})}scene.add(im);DEB.im=im}
function spawnDebris(pos,cols,n,pow,size){const up=pos.clone().normalize();for(let k=0;k<n;k++){const d=DEB.items[DEB.k],i=DEB.k;DEB.k=(DEB.k+1)%DEB.n;
  d.p.copy(pos).add(_ds.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(size));d.v.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(pow*(.4+Math.random()*.7)).addScaledVector(up,pow*.8);
  d.r.set(Math.random()*6,Math.random()*6,Math.random()*6);d.rv.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(14);d.life=1.6+Math.random()*1.2;d.s=(.6+Math.random()*.9)*size;DEB.im.setColorAt(i,cols[k%cols.length])}
  DEB.im.instanceColor.needsUpdate=true}
function debStep(dt){if(!W)return;let any=false;const T=W.T;for(let i=0;i<DEB.n;i++){const d=DEB.items[i];if(d.life<=0)continue;any=true;d.life-=dt;
  if(d.life<=0){DEB.im.setMatrixAt(i,ZM);continue}const l=d.p.length(),u=_ds.copy(d.p).divideScalar(l);d.v.addScaledVector(u,-W.g*dt);d.p.addScaledVector(d.v,dt);
  const h=Math.max(T.H(u),T.seaR);if(d.p.length()<h){d.p.copy(u).multiplyScalar(h);const vn=d.v.dot(u);d.v.addScaledVector(u,-vn*1.4).multiplyScalar(.6);d.rv.multiplyScalar(.6)}
  d.r.addScaledVector(d.rv,dt);_dq.setFromEuler(_de.set(d.r.x,d.r.y,d.r.z));const s=d.s*Math.min(1,d.life*2);_dm.compose(d.p,_dq,_ds.set(s,s,s));DEB.im.setMatrixAt(i,_dm)}
  if(any)DEB.im.instanceMatrix.needsUpdate=true}
function clearDebris(){DEB.items.forEach((d,i)=>{d.life=0;DEB.im.setMatrixAt(i,ZM)});DEB.im.instanceMatrix.needsUpdate=true}
const WOB=[];
function breakProp(c,dmg){const b=c.br;if(!b||c.dead)return false;b.hp-=dmg;const pos=_t.copy(c.p).addScaledVector(c.d,c.h*.5).clone();
  if(b.hp>0){puff(pos,'#ffffff',4,2,.4,.3);SFX.hit();SFX.wobble();spawnDebris(pos,b.dc,2,3,.4*b.s);if(!WOB.some(o=>o.c===c))WOB.push({c,t:.35});return false}
  c.dead=true;b.ims.forEach(im=>{im.setMatrixAt(b.i,ZM);im.instanceMatrix.needsUpdate=true});b.m.dead=true;
  const big=c.h>2;spawnDebris(pos,b.dc,Math.min(18,6+Math.round(c.h*3)),4+c.h*1.2,Math.min(1.3,.45*b.s*(big?1.5:1)));puff(pos,'#d8d2c8',big?14:7,3,big?1.2:.7,1);
  SFX.crunch(big);const dp=pos.distanceTo(PL.pos);if(dp<10)PL.shake=Math.max(PL.shake,(big?.4:.18)*(1-dp/10));buzz(big?30:12);
  spawnGems(pos,GEMV[b.type]||1);S.broke++;if(W.mg&&W.mg.onBreak)W.mg.onBreak(c);learn('smash');
  if(b.reb||!W.D.pocket){W.rebuild.push({c,t:b.reb?22:40});if(b.reb&&Math.random()<.6&&W.inh.length){const n=W.inh[(Math.random()*W.inh.length)|0];voice(W.D,1.1,.8,4);toast(pick(Math.random,['A villager: <b>"Hey! I lived there!"</b>','A villager: <b>"We will just… rebuild. Again."</b>','A villager: <b>"Was that necessary?"</b>']))}}
  return true}
function wobStep(dt){for(let i=WOB.length-1;i>=0;i--){const o=WOB[i];o.t-=dt;const b=o.c.br;if(o.c.dead||o.t<=0){if(!o.c.dead)b.ims.forEach(im=>{im.setMatrixAt(b.i,b.m);im.instanceMatrix.needsUpdate=true});WOB.splice(i,1);continue}
  const k=Math.sin(o.t*60)*o.t*.25;_tm.makeRotationZ(k);_sm.multiplyMatrices(b.m,_tm);b.ims.forEach(im=>{im.setMatrixAt(b.i,_sm);im.instanceMatrix.needsUpdate=true})}}
function rebuildStep(dt){const w=W;if(!w.rebuild)return;for(let i=w.rebuild.length-1;i>=0;i--){const r=w.rebuild[i];r.t-=dt;if(r.t>0)continue;
  if(r.c.p.distanceTo(PL.pos)<r.c.r+1.2){r.t=2;continue}const b=r.c.br;b.ims.forEach(im=>{im.setMatrixAt(b.i,b.m);im.instanceMatrix.needsUpdate=true});b.m.dead=false;b.hp=b.max;r.c.dead=false;r.c.rammed=0;
  puff(_t.copy(r.c.p).addScaledVector(r.c.d,r.c.h*.5),'#fff6c8',14,3,.6,.7);w.rebuild.splice(i,1)}}
function hitProps(pos,rad,dmg){let hit=false;for(const c of W.colliders){if(c.dead||!c.br)continue;_d.subVectors(pos,c.p);const al=_d.dot(c.d);if(al<-.5||al>c.h+.3)continue;_d.addScaledVector(c.d,-al);if(_d.length()<c.r+rad){breakProp(c,dmg);hit=true}}return hit}
/* gems: the currency for upgrades and outfits */
const GEMS=[];{const gm=new G.OctahedronGeometry(.15,0);for(let i=0;i<80;i++){const g=new G.Group(),col=['#ff8fd8','#8ff8ff','#b8ff6a'][i%3],m=new G.Mesh(gm,new G.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.5,roughness:.15,metalness:.2,flatShading:true}));m.scale.set(1,1.5,1);
  const o=new G.Mesh(gm,new G.MeshBasicMaterial({color:'#24183a',side:G.BackSide}));o.scale.set(1.3,1.9,1.3);g.add(o,m,glowSprite(col,.6,.55));g.visible=false;scene.add(g);GEMS.push({g,m,p:new V3(),v:new V3(),life:0,rest:false})}}
let gemK=0,gemCombo=0,gemT=0;
function spawnGems(pos,n){const up=pos.clone().normalize();for(let k=0;k<n;k++){const s=GEMS[gemK++%GEMS.length];s.g.visible=true;s.p.copy(pos);s.v.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(2+Math.random()*2.5).addScaledVector(up,5+Math.random()*3);s.life=30;s.rest=false}}
function gemStep(dt){if(!W)return;const T=W.T,pp=_n.copy(PL.pos).addScaledVector(PL.pos.clone().normalize(),.6),mr=has('mag')?8:4.6;gemT-=dt;if(gemT<0)gemCombo=0;
  for(const s of GEMS){if(s.life<=0)continue;s.life-=dt;if(s.life<=0){s.g.visible=false;continue}const l=s.p.length(),u=_ds.copy(s.p).divideScalar(l),d=s.p.distanceTo(pp);
    if(d<mr&&cine.k==='play'&&s.life<29.6){s.v.lerp(_t.subVectors(pp,s.p).setLength(16),damp(8,dt));s.p.addScaledVector(s.v,dt);if(d<.7){s.life=0;s.g.visible=false;S.gems++;gemCombo++;gemT=.6;SFX.gem(gemCombo);puff(s.p,'#ff8fd8',3,1.5,.25,.3);if(W.mg&&W.mg.onGem)W.mg.onGem();setHUD();save();learn('gems')}}
    else if(!s.rest){s.v.addScaledVector(u,-W.g*.8*dt);s.p.addScaledVector(s.v,dt);const h=Math.max(T.H(u),T.seaR)+.35;if(s.p.length()<h){s.p.copy(u).multiplyScalar(h);s.rest=true}}
    s.g.position.copy(s.p).addScaledVector(u,s.rest?Math.sin(clock*3+s.life)*.1:0);s.m.rotation.y+=dt*3}}
function clearGems(){GEMS.forEach(s=>{s.life=0;s.g.visible=false})}
