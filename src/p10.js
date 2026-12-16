
/* ---------- the time-ship ---------- */
const MT={};const mats=()=>MT.hull||Object.assign(MT,{hull:new G.MeshStandardMaterial({color:'#dfe5f0',metalness:.25,roughness:.28,emissive:'#1c2026'}),dark:new G.MeshStandardMaterial({color:'#3a4052',metalness:.2,roughness:.5}),
  burnt:new G.MeshStandardMaterial({color:'#3a332e',roughness:.9,flatShading:true}),cy:new G.MeshBasicMaterial({color:'#8ff8ff'}),red:new G.MeshBasicMaterial({color:'#5a1a24'}),pink:new G.MeshBasicMaterial({color:'#ff7ab8'}),
  glass:new G.MeshPhongMaterial({color:'#cdefff',transparent:true,opacity:.28,shininess:160,specular:'#ffffff',depthWrite:false})});
function shipModel(have){
  mats();const g=new G.Group(),M=MT,ref={g,coil:[],lights:[]};const a=(geo,m,p,s,r,par)=>{const o=new G.Mesh(geo,m);o.position.set(...(p||[0,0,0]));if(s)o.scale.set(...s);if(r)o.rotation.set(...r);o.castShadow=true;o.receiveShadow=true;(par||g).add(o);return o};
  const prof=[[0,-.36],[1.2,-.46],[2.7,-.1],[2.95,0],[2.7,.16],[1.6,.4],[1,.47],[0,.5]].map(([x,y])=>new G.Vector2(x,y));
  a(new G.LatheGeometry(prof,48),M.hull,[0,1.35,0]);a(tor(2.82,.06,6,64),M.dark,[0,1.35,0],null,[Math.PI/2,0,0]);
  for(let k=0;k<3;k++){const an=k/3*TAU;a(cyl(.07,.1,1.25,6),M.dark,[Math.cos(an)*1.5,.6,Math.sin(an)*1.5],null,[Math.sin(an)*.35,0,-Math.cos(an)*.35]);a(cyl(.28,.3,.08,10),M.dark,[Math.cos(an)*1.72,.04,Math.sin(an)*1.72])}
  for(let k=0;k<8;k++){const an=k/8*TAU;ref.lights.push(a(sph(.11,8,6),have.has(k)?M.cy:M.red,[Math.cos(an)*2.45,1.12,Math.sin(an)*2.45]))}
  if(have.has(0)){[0,1,2].forEach(k=>{const an=k/3*TAU+.5;a(cone(.3,.55,12),M.dark,[Math.cos(an)*.55,.78,Math.sin(an)*.55],null,[Math.PI,0,0]);const s=glowSprite('#ffb04a',.9,.7);s.position.set(Math.cos(an)*.55,.5,Math.sin(an)*.55);g.add(s)})}
  if(have.has(1))a(tor(2.15,.17,8,48),M.hull,[0,1.62,0],[1,1,.7],[Math.PI/2,0,0]);else for(let k=0;k<5;k++){const an=k*1.3;a(box(.5,.12,.35),M.burnt,[Math.cos(an)*2.2,1.62,Math.sin(an)*2.2],null,[.4,an,.3])}
  if(have.has(2)){a(cyl(.05,.05,1.1,6),M.dark,[0,2.55,0]);const gb=new G.Group();gb.position.y=3.1;g.add(gb);a(tor(.34,.03,6,28),MT.cy,[0,0,0],null,null,gb);a(tor(.26,.03,6,28),M.hull,[0,0,0],null,[Math.PI/2,0,0],gb);a(oct(.1),M.pink,[0,0,0],null,null,gb);ref.gimbal=gb}
  if(have.has(3))for(let k=0;k<3;k++){const an=k/3*TAU+1;const f=a(box(.07,.8,.75),M.hull,[Math.cos(an)*2.5,1.75,Math.sin(an)*2.5],null,[0,-an,0]);f.rotation.z=.2}
  if(have.has(4)){const d=a(new G.SphereGeometry(1.05,32,16,0,TAU,0,Math.PI/2),M.glass,[0,1.8,0]);d.castShadow=false}else for(let k=0;k<3;k++)a(oct(.3),M.glass,[Math.cos(k*2)*.8,1.95,Math.sin(k*2)*.8],[.5,1.4,.3],[k,k*2,0]).castShadow=false;
  a(box(.5,.35,.45),M.dark,[0,1.98,-.2]);
  if(have.has(5)){ref.heart=a(sph(.28,16,12),M.pink,[0,2.15,.25]);const s=glowSprite('#ff7ab8',1.8,.6);s.position.set(0,2.15,.25);g.add(s)}
  if(have.has(6)){a(cyl(.04,.04,.7,6),M.dark,[1.6,2.05,-.8],null,[0,0,-.4]);a(new G.SphereGeometry(.42,16,8,0,TAU,0,Math.PI*.38),M.hull,[1.85,2.4,-.8],[1,.6,1],[0,0,-.9])}
  if(have.has(7))[0,1].forEach(k=>{const c=a(tor(3.35+k*.3,.06,6,72),M.cy,[0,1.4,0],null,[Math.PI/2+(k?.35:-.35),0,0]);c.castShadow=false;ref.coil.push(c)});
  ref.n=have.size;return ref;
}
function buildShip(w){const d=w.shipDir,h=w.T.H(d),g=new G.Group();place(g,d,h,toward(d,w.village));w.group.add(g);w.poi.push({n:'Your ship',ic:'ship',o:g,c:'#ffffff'});
  const pad=new G.Mesh(tor(3.7,.06,6,64),new G.MeshBasicMaterial({color:w.C.glow,transparent:true,opacity:.5}));pad.rotation.x=Math.PI/2;pad.position.y=.08;g.add(pad);
  w.ship={g,dir:d,h,m:null,smoke:0};refreshShip(w);w.colliders.push({p:d.clone().multiplyScalar(h),d,r:2.7,h:2.3,top:2.2,rad:h+2.3})}
function refreshShip(w){const s=(w||W).ship;if(!s)return;if(s.m){s.g.remove(s.m.g);s.m.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}s.m=shipModel(new Set(S.parts));s.g.add(s.m.g)}
function animShip(dt){const s=W.ship;if(!s||!s.m)return;const m=s.m;m.coil.forEach((c,i)=>c.rotation.z+=dt*(i?1.2:-.9));if(m.gimbal){m.gimbal.rotation.y+=dt*1.5;m.gimbal.rotation.x+=dt*.7}
  if(m.heart){const k=1+Math.sin(clock*5)*.12;m.heart.scale.set(k,k,k)}m.lights.forEach((l,i)=>l.scale.setScalar(S.parts.includes(i)?1+Math.sin(clock*4+i)*.15:1));
  if(m.n<8&&!s.fly&&!W.D.home){s.smoke-=dt;if(s.smoke<=0){s.smoke=.35;puff(s.g.localToWorld(new V3((Math.random()-.5)*1.5,2.1,(Math.random()-.5)*1.5)),'#7d7f86',1,1.2,1.1,1.6)}}}
/* ---------- ship parts ---------- */
function partMesh(i){mats();const g=new G.Group(),M=MT,a=(geo,m,p,s,r)=>{const o=new G.Mesh(geo,m);o.position.set(...(p||[0,0,0]));if(s)o.scale.set(...s);if(r)o.rotation.set(...r);o.castShadow=true;g.add(o);return o};
  if(i===0){a(cone(.35,.7,16),M.hull,[0,0,0],null,[Math.PI,0,0]);a(tor(.3,.05,6,20),M.cy,[0,-.2,0],null,[Math.PI/2,0,0])}
  else if(i===1){a(box(.9,.12,.6),M.hull,[0,0,0],null,[.2,0,.1]);a(box(.7,.04,.04),M.cy,[0,.07,.2])}
  else if(i===2){a(tor(.34,.04,6,28),M.cy);a(tor(.26,.04,6,28),M.hull,null,null,[Math.PI/2,0,0]);a(oct(.12),M.pink)}
  else if(i===3){a(box(.08,.7,.65),M.hull,[0,0,0],null,[0,0,.2]);a(box(.09,.08,.6),M.cy,[0,.3,0])}
  else if(i===4){a(new G.SphereGeometry(.45,24,12,0,TAU,0,Math.PI/2),M.glass).castShadow=false;a(tor(.45,.04,6,28),M.hull,null,null,[Math.PI/2,0,0])}
  else if(i===5){a(sph(.3,16,12),M.pink);a(tor(.38,.03,6,24),M.hull,null,null,[1,0,.4])}
  else if(i===6){a(new G.SphereGeometry(.45,16,8,0,TAU,0,Math.PI*.38),M.hull,[0,0,0],[1,.6,1],[Math.PI,0,0]);a(cyl(.03,.03,.5,6),M.dark,[0,.1,0])}
  else{[0,1].forEach(k=>a(tor(.4+k*.1,.04,6,32),M.cy,null,null,[k?1:-.5,k,0]))}
  return g}
function partAt(w,d,idx){const h=w.T.H(d),g=new G.Group();place(g,d,h);w.group.add(g);const o=partMesh(idx);o.position.y=1.4;o.scale.setScalar(1.4);g.add(o,(()=>{const s=glowSprite('#8ff8ff',3,.7);s.position.y=1.4;return s})(),beam('#8ff8ff',70,.2,.5));
  w.site={type:'part',dir:d,g,obj:o,idx};w.poi.push({n:PARTS[idx].n,ic:'part',o:g,c:'#8ff8ff'})}
function animSite(dt){const s=W.site;if(!s||!s.obj.parent)return;s.obj.rotation.y+=dt*1.2;s.obj.position.y=1.4+Math.sin(clock*1.8)*.15;if(cine.k==='play'&&s.obj.getWorldPosition(_t).distanceTo(PL.pos)<2)collectPart(s.idx,s.obj)}
function collectPart(idx,obj){if(S.parts.includes(idx))return;S.parts.push(idx);const wp=obj.getWorldPosition(new V3());if(obj.parent)obj.parent.remove(obj);
  if(W.site&&W.site.g)W.site.g.children.filter(c=>c.isSprite||c.material&&c.material.map===beamTex).forEach(c=>c.visible=false);W.poi=W.poi.filter(p=>p.ic!=='part');
  puff(wp,'#8ff8ff',30,6,.6,.9);SFX.part();buzz([40,60,40,60,140]);refreshShip();startPartCine(idx);save();setHUD()}
/* ---------- the way onward: engine dive, giant slingshot or rainbow bridge ---------- */
function buildExit(w){if(w.D.exit==='home'||!w.exitDir||w.D.ci>=8)return;const D=w.D,d=w.exitDir,h=w.T.H(d),g=new G.Group(),type=D.exit,next=describeCamp(D.ci+1),acc=next.b.glow;place(g,d,h,toward(d,w.village));w.group.add(g);
  const ex={type,dir:d,g,h,awake:S.parts.includes(D.ci),glow:0,acc,next};w.exit=ex;
  const metal=new G.MeshStandardMaterial({vertexColors:true,flatShading:true,metalness:.55,roughness:.35});
  if(type==='dive'){const parts=[part(cyl(1.5,1.9,.5,14),'#2a2e3c',[0,.25,0]),part(cyl(1.1,1.4,.5,14),'#3a4052',[0,.7,0])];
    for(let k=0;k<3;k++){const a=k/3*TAU;parts.push(part(box(.16,1.7,.16),'#4a5068',[Math.cos(a)*1.1,1.55,Math.sin(a)*1.1],qTo(-Math.cos(a)*.25,1,-Math.sin(a)*.25)))}
    const base=new G.Mesh(merge(parts),metal);base.castShadow=base.receiveShadow=true;g.add(base);
    const oy=2.7,orb=new G.Mesh(sph(1.45,32,24),new G.MeshPhongMaterial({color:'#e6f6ff',transparent:true,opacity:.14,shininess:140,specular:'#ffffff',depthWrite:false}));orb.position.y=oy;
    const fr=new G.Mesh(sph(1.5,32,24),fresnelMat(acc,.9));fr.position.y=oy;const mini=previewPlanet(next,.82);mini.position.y=oy;
    const r1=new G.Mesh(tor(1.95,.025,4,64),new G.MeshBasicMaterial({color:acc,transparent:true,opacity:.6})),r2=r1.clone();r1.position.y=r2.position.y=oy;r1.rotation.set(1.2,0,.3);r2.rotation.set(-.4,0,1.1);
    g.add(mini,orb,fr,r1,r2);Object.assign(ex,{oy,fr,mini,r1,r2,orbP:d.clone().multiplyScalar(h+oy)});w.colliders.push({p:d.clone().multiplyScalar(h),d,r:1.9,h:4.2,top:0,rad:h+4.2})}
  else if(type==='sling'){const wood=w.b.id==='city'?'#3a4060':'#c0703a',band=w.b.id==='city'?'#5ff6ff':'#ff6fae';
    const base=new G.Mesh(merge([part(cyl(1.4,1.7,.4,12),'#3a3a4a',[0,.2,0]),part(cyl(.35,.45,2.6,10),wood,[0,1.6,0]),part(cyl(.25,.3,2.6,10),wood,[-1.1,3.6,0],[0,0,.55]),part(cyl(.25,.3,2.6,10),wood,[1.1,3.6,0],[0,0,-.55]),part(sph(.36,10,8),band,[-1.75,4.65,0]),part(sph(.36,10,8),band,[1.75,4.65,0])]),metal);base.castShadow=true;g.add(base);
    const bandM=new G.MeshStandardMaterial({color:band,emissive:band,emissiveIntensity:.3}),bl=new G.Mesh(cyl(.07,.07,1,6),bandM),br=bl.clone();g.add(bl,br);const cup=new G.Mesh(new G.SphereGeometry(.55,14,8,0,TAU,Math.PI/2,Math.PI/2),mS('#5a3a2a',{side:G.DoubleSide}));g.add(cup);
    Object.assign(ex,{bl,br,cup,pull:0,ends:[new V3(-1.75,4.65,0),new V3(1.75,4.65,0)]});w.colliders.push({p:d.clone().multiplyScalar(h),d,r:1.3,h:.4,top:1.35,rad:h+.4})}
  else if(type==='bridge'){const ped=new G.Mesh(merge([part(cyl(1.6,1.9,.5,16),'#f4f0ff',[0,.25,0]),part(cyl(1.3,1.3,.08,16),'#ffffff',[0,.52,0])]),metal);ped.castShadow=true;g.add(ped);
    const arc=new G.Group();g.add(arc);const cols=['#ff5c7a','#ffb04a','#ffe066','#7ae07a','#5fb8ff','#9b7bff'];
    cols.forEach((c,k)=>{const pts=[];for(let i=0;i<=40;i++){const t=i/40;pts.push(new V3(0,.6+Math.sin(t*Math.PI*.5)*26+t*t*6,t*-38+0))}const cu=new G.CatmullRomCurve3(pts),tb=new G.Mesh(new G.TubeGeometry(cu,60,.12,5,false),new G.MeshBasicMaterial({color:c,transparent:true,opacity:0}));tb.position.x=(k-2.5)*.24;arc.add(tb)});
    Object.assign(ex,{arc});w.colliders.push({p:d.clone().multiplyScalar(h),d,r:1.6,h:.5,top:1.5,rad:h+.5})}
  const gs=glowSprite(acc,5,.3);gs.position.y=type==='sling'?3:2.7;g.add(gs);const bm=beam(acc,150,.6,0);bm.position.y=gs.position.y;g.add(bm);const L=new G.PointLight(acc,0,16,1.6);L.position.y=3;g.add(L);
  const ring=new G.Mesh(tor(type==='dive'?1.45:1.8,.06,6,40),new G.MeshBasicMaterial({color:acc,transparent:true,opacity:.3}));ring.rotation.x=Math.PI/2;ring.position.y=.55;g.add(ring);
  Object.assign(ex,{gs,bm,L,ring,ipos:d.clone().multiplyScalar(h+1)});w.poi.push({n:type==='dive'?'Engine':type==='sling'?'Slingshot':'Rainbow bridge',ic:'enter',o:g,c:acc})}
function animExit(dt){const ex=W.exit;if(!ex)return;ex.glow=lerp(ex.glow,ex.awake?1:0,damp(1.5,dt));const pu=.85+Math.sin(clock*3)*.15;
  ex.bm.material.opacity=ex.glow*.42*pu;ex.L.intensity=ex.glow*1.8*pu;ex.ring.material.opacity=.25+ex.glow*.6;ex.gs.material.opacity=.15+ex.glow*.5*pu;
  if(ex.type==='dive'){ex.mini.rotation.y+=dt*.35;ex.r1.rotation.z+=dt*.6;ex.r2.rotation.x+=dt*.45;ex.fr.material.uniforms.o.value=.45+ex.glow*.9}
  else if(ex.type==='sling'){const pl=ex.pull,cupP=new V3(0,4.3-pl*1.6,-pl*1.4);ex.cup.position.copy(cupP);ex.cup.rotation.x=-pl*.5;[ex.bl,ex.br].forEach((b,i)=>{const e=ex.ends[i],m=e.clone().add(cupP).multiplyScalar(.5);b.position.copy(m);b.scale.y=e.distanceTo(cupP);b.quaternion.setFromUnitVectors(YV,_t.subVectors(e,cupP).normalize())})}
  else if(ex.type==='bridge'){ex.arc.children.forEach((c,k)=>{c.material.opacity=ex.glow*(.75+Math.sin(clock*2+k)*.15)})}}
/* ---------- treasure chests ---------- */
function chestModel(){const g=new G.Group(),wd=mS('#a8643a'),gd=mS('#ffcc33',{metalness:.6,roughness:.25,emissive:'#4a3000'});const base=mk(box(1,.6,.7),wd,[0,.3,0],null,null,g);mk(box(1.04,.08,.74),gd,[0,.58,0],null,null,g);[-1,1].forEach(s=>mk(box(.08,.62,.74),gd,[s*.44,.31,0],null,null,g));
  const lid=new G.Group();lid.position.set(0,.6,-.35);g.add(lid);mk(new G.CylinderGeometry(.35,.35,1,12,1,false,0,Math.PI),wd,[0,0,.35],[1,1,1],[0,0,Math.PI/2],lid);mk(box(.16,.2,.06),gd,[0,.02,.72],null,null,lid);g.userData.lid=lid;return g}
function buildChests(w,cdirs){const ci=w.D.ci;cdirs.forEach((c,i)=>{const k=w.key+':'+i;if(S.chests[k])return;const g=chestModel();let d,h;
  if(c.isl){d=c.isl.dir;h=c.isl.top}else{d=c.dir;h=w.T.H(d)}place(g,d,h,toward(d,w.village||randDir(Math.random)));w.group.add(g);const sp=glowSprite('#ffe27a',2,.5);sp.position.y=.9;g.add(sp);
  const ch={g,dir:d,isl:c.isl,i,k,open:0,opened:false,sp,rew:CHESTR[ci]?CHESTR[ci][i]:['gems',30]};w.chests.push(ch);w.poi.push({n:'Treasure chest',ic:'chest',o:g,c:'#ffcc33'})})}
function animChests(dt){W.chests.forEach(c=>{if(c.isl)c.g.position.copy(c.dir).multiplyScalar(c.isl.top);c.sp.material.opacity=c.opened?0:.35+Math.sin(clock*3+c.i)*.15;if(c.opened){c.open=Math.min(1,c.open+dt*2);c.g.userData.lid.rotation.x=-c.open*1.9}})}
function openChest(c){if(c.opened)return;c.opened=true;S.chests[c.k]=1;SFX.chest();buzz([20,40,20,60]);const p=c.g.position.clone().addScaledVector(c.dir,1);puff(p,'#ffe27a',30,5,.5,.8);W.poi=W.poi.filter(x=>x.o!==c.g);
  later(.5,()=>{const[r,v]=c.rew;if(r==='gems'){S.gems+=v;spawnGems(p,12);toast(`Treasure! <b>+${v} gems</b>`)}else{grant(r,v);rewardCard({cos:[r,v]},'Treasure chest')}setHUD();save()})}
