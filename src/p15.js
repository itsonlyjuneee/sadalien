/* ---------- bosses: real attacks, clear telegraphs, glowing weak spots ---------- */
const BPAT={grumpy:[['hop','hop','tired'],['hop','roll','hop','tired'],['hop','roll','summon','hop','tired']],
 windup:[['march','corks','tired'],['march','spin','corks','tired'],['spin','march','corks','spin','tired']],
 chompy:[['burrow','tired'],['spit','burrow','tired'],['burrow','spit','burrow','tired']],
 jelly:[['slams','rain','tired'],['rain','slams','summon','tired'],['slams','rain','slams','tired']],
 crab:[['charge','claw'],['bubbles','charge','claw'],['charge','bubbles','charge','claw']],
 clank:[['stomp','laser','tired'],['missiles','laser','tired'],['stomp','missiles','laser','tired']],
 frostray:[['spikes','dive'],['shards','spikes','dive'],['spikes','shards','dive','dive']],
 smokey:[['boulders','stomp','tired'],['fissure','boulders','tired'],['boulders','fissure','stomp','tired']],
 heart:[['volley','summon','volley'],['beam','slams','tired'],['volley','beam','rain','slams','tired']]};
const BHP={grumpy:12,windup:16,chompy:20,jelly:24,crab:28,clank:32,frostray:36,smokey:40,heart:36};
function bmat(c,e){return new G.MeshStandardMaterial({color:c,roughness:.3,metalness:.1,emissive:e||c,emissiveIntensity:e?.5:.12})}
function bossModel(id){
  const g=new G.Group(),B=new G.Group();g.add(B);const a=(geo,m,p,s,r,par)=>mk(geo,m,p,s,r,par||B);const wh=mB('#fff4fb'),pk=mB('#ff3b8b'),dk=mS('#1a0c26'),gold=mS('#ffcc33',{metalness:.6,roughness:.25,emissive:'#3a2600'});
  const R={g,B,wps:[],mats:[],rad:1.9,hover:0,hgt:3};const wp=(o,r,name)=>{const p={o,r,name,exposed:false};R.wps.push(p);const gl=glowSprite('#ff6fd8',r*3,0);o.add(gl);p.gl=gl;return p};
  const eyeG=(x,y,z,s,par)=>{const e=new G.Group();e.position.set(x,y,z);(par||B).add(e);mk(sph(s,16,12),wh,[0,0,0],null,null,e);const ir=new G.Group();e.add(ir);mk(sph(s*.55,12,10),pk,[0,0,s*.6],null,null,ir);mk(sph(s*.28,8,6),mB('#14081e'),[0,0,s*.88],null,null,ir);mk(sph(s*.12,6,4),wh,[s*.15,s*.18,s*.95],null,null,ir);return{e,ir}};
  if(id==='grumpy'){const body=bmat('#6a3ab8','#3a1070');R.mats.push(body);a(sph(1.6,26,20),body,[0,1.5,0],[1,.88,1]);const ey=eyeG(0,1.75,1.25,.6);R.eye=ey;const lid=a(new G.SphereGeometry(.64,16,10,0,TAU,0,Math.PI/2),body,[0,1.75,1.25],null,[-.2,0,0]);R.lid=lid;
    for(let k=0;k<6;k++){const an=k/6*TAU;a(cone(.16,.5,6),gold,[Math.cos(an)*.55,2.95,Math.sin(an)*.55])}a(tor(.6,.1,6,24),gold,[0,2.75,0],null,[Math.PI/2,0,0]);
    [-1,1].forEach(s=>{a(cyl(.04,.04,.55,6),dk,[s*.4,2.3,1.35],null,[0,0,Math.PI/2+s*.5]);a(sph(.4,10,8),dk,[s*.7,.2,.3],[1,.6,1.3]);a(sph(.3,10,8),body,[s*1.55,1.2,.2])});R.mouth=a(new G.TorusGeometry(.35,.06,6,16,Math.PI),dk,[0,.95,1.38]);
    wp(ey.e,.75,'eye');R.rad=1.7;R.hgt=3}
  else if(id==='windup'){const red=bmat('#e84a4a'),wht=mS('#f4f0e8'),blu=bmat('#3a8ad8');R.mats.push(red);a(box(1.8,1.6,1.3),red,[0,2.2,0]);a(sph(.95,18,14),wht,[0,3.4,0],[1,.85,1]);const e1=eyeG(-.32,3.5,.72,.22),e2=eyeG(.32,3.5,.72,.22);R.eyes=[e1,e2];
    a(box(1.2,.2,.12),mS('#2a2030'),[0,3.08,.78]);[-1,1].forEach(s=>{const arm=new G.Group();arm.position.set(s*1.1,2.7,0);B.add(arm);mk(cyl(.16,.16,1.3,10),blu,[0,-.65,0],null,null,arm);mk(sph(.32,12,10),wht,[0,-1.4,0],null,null,arm);(R.arms=R.arms||[]).push({arm,s});
      a(cyl(.22,.26,1.4,10),blu,[s*.45,.7,0]);a(box(.6,.3,.9),red,[s*.45,.15,.15])});a(cyl(.05,.05,.6,6),mS('#c0c0c8'),[0,4.3,0]);a(sph(.14,8,6),gold,[0,4.65,0]);
    const key=new G.Group();key.position.set(0,2.4,-.75);B.add(key);mk(cyl(.1,.1,.7,8),gold,[0,0,-.3],null,[Math.PI/2,0,0],key);[-1,1].forEach(s=>mk(tor(.32,.09,8,16),gold,[s*.35,0,-.75],null,[0,Math.PI/2,0],key));R.key=key;wp(key,.8,'key');R.rad=1.5;R.hgt=4.6}
  else if(id==='chompy'){const sand=bmat('#c98f52'),belly=mS('#f2d39c');R.mats.push(sand);R.segs=[];for(let k=0;k<6;k++){const s=a(sph(1.1-k*.08,16,12),sand,[0,0,0]);R.segs.push(s);for(let j=0;j<3;j++)mk(cone(.12,.3,5),mS('#8a5a32'),[Math.cos(j*2.1)*(.9-k*.08),.5,Math.sin(j*2.1)*.5],null,[0,0,-Math.cos(j*2.1)*.8],s)}
    const head=R.segs[0];const jaw=new G.Group();jaw.position.set(0,-.2,.6);head.add(jaw);mk(new G.SphereGeometry(.9,16,10,0,TAU,Math.PI/2,Math.PI/2),belly,[0,0,0],[1,.6,1],null,jaw);R.jaw=jaw;
    for(let k=0;k<6;k++){const an=(k/5-.5)*2.2;mk(cone(.08,.25,4),wh,[Math.sin(an)*.6,.1,Math.cos(an)*.5+.2],null,[Math.PI,0,0],head)}const e1=eyeG(-.45,.55,.7,.2,head),e2=eyeG(.45,.55,.7,.2,head);R.eyes=[e1,e2];
    const gem=new G.Group();gem.position.set(0,-.05,.55);head.add(gem);mk(oct(.28),mS('#ff6fd8',{emissive:'#ff3b8b',emissiveIntensity:.8,metalness:.3,roughness:.1}),[0,0,0],[1,1.3,1],null,gem);wp(gem,.6,'gem');R.gem=gem;R.rad=1.3;R.hgt=2.5}
  else if(id==='jelly'){const jm=new G.MeshPhongMaterial({color:'#ff8fd8',transparent:true,opacity:.72,shininess:90,emissive:'#7a1a5a',side:G.DoubleSide});R.mats.push(jm);a(new G.SphereGeometry(2,24,14,0,TAU,0,Math.PI*.55),jm,[0,0,0],[1,.8,1]);
    for(let k=0;k<5;k++){const an=k/5*TAU;a(cone(.18,.5,6),gold,[Math.cos(an)*.55,1.75,Math.sin(an)*.55])}const e1=eyeG(-.55,.7,1.55,.28),e2=eyeG(.55,.7,1.55,.28);R.eyes=[e1,e2];
    const core=new G.Group();core.position.set(0,.2,0);B.add(core);mk(new G.ExtrudeGeometry(heartShape(2),{depth:.3,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1}),mS('#ff3b8b',{emissive:'#ff3b8b',emissiveIntensity:.8}),[0,0,-.15],null,[0,0,Math.PI],core);wp(core,.8,'heart');R.core=core;
    R.ten=[];for(let k=0;k<8;k++){const an=k/8*TAU,t=new G.Group();t.position.set(Math.cos(an)*1.4,-.2,Math.sin(an)*1.4);B.add(t);for(let j=0;j<4;j++)mk(sph(.16-j*.025,8,6),jm,[0,-.4-j*.42,0],null,null,t);R.ten.push(t)}R.rad=2;R.hover=6;R.hgt=2}
  else if(id==='crab'){const red=bmat('#ff6a4a','#7a1a0a');R.mats.push(red);a(sph(1.5,20,14),red,[0,1.3,0],[1.3,.6,1]);[-1,1].forEach(s=>{a(cyl(.06,.06,.6,6),red,[s*.4,2,.9]);const e=eyeG(s*.4,2.35,.9,.2);(R.eyes=R.eyes||[]).push(e);for(let k=0;k<3;k++)a(cyl(.08,.06,1.2,6),red,[s*1.7,.6,-.6+k*.6],null,[0,0,s*.9])});
    R.claws=[-1,1].map(s=>{const c=new G.Group();c.position.set(s*1.7,1.4,1);B.add(c);mk(cyl(.2,.2,1.2,8),red,[0,0,.5],null,[Math.PI/2,0,0],c);const j=new G.Group();j.position.set(0,0,1.15);c.add(j);mk(sph(.28,10,8),mS('#ffd23a',{emissive:'#ff8a00',emissiveIntensity:.6}),[0,0,0],null,null,j);
      const p=new G.Group();p.position.set(0,0,1.3);c.add(p);mk(sph(.6,12,10),red,[0,.25,.3],[1,.5,1.4],null,p);mk(sph(.5,12,10),red,[0,-.25,.3],[1,.4,1.3],null,p);return{c,j,p,s}});wp(R.claws[1].j,.6,'joint');R.rad=2.1;R.hgt=2.4}
  else if(id==='clank'){const metal=bmat('#7a8aa0','#203040');R.mats.push(metal);a(box(2,1.6,1.4),metal,[0,2.6,0]);a(box(1.2,.8,1),metal,[0,3.8,.1]);a(box(.9,.18,.08),mB('#5ff6ff'),[0,3.85,.62]);
    const core=new G.Group();core.position.set(0,2.6,.5);B.add(core);mk(sph(.38,14,12),mS('#5ff6ff',{emissive:'#5ff6ff',emissiveIntensity:.9}),[0,0,0],null,null,core);wp(core,.6,'core');R.core=core;
    R.hatch=[-1,1].map(s=>{const h=new G.Group();h.position.set(s*.55,2.6,.72);B.add(h);mk(box(.55,1.1,.1),metal,[-s*.27,0,0],null,null,h);return{h,s}});
    [-1,1].forEach(s=>{a(cyl(.28,.22,1.9,10),metal,[s*.65,.95,0]);a(box(.6,.25,.8),metal,[s*.65,.1,.15]);a(cyl(.22,.22,1.2,10),metal,[s*1.3,2.7,.3],null,[Math.PI/2,0,0]);a(cyl(.12,.12,.2,8),mB('#ff3b6b'),[s*1.3,2.7,.95],null,[Math.PI/2,0,0])});R.rad=1.9;R.hgt=4.3}
  else if(id==='frostray'){const ice=bmat('#9fdcff','#2a6a9a');R.mats.push(ice);a(sph(1.5,24,14),ice,[0,0,0],[1.9,.32,1.2]);[-1,1].forEach(s=>a(cone(.5,1.4,6),ice,[s*2.6,0,-.3],[1,1,.25],[0,0,-s*Math.PI/2]));a(cone(.15,2.4,6),ice,[0,0,-2.2],null,[-Math.PI/2,0,0]);
    const e1=eyeG(-.5,.25,1.1,.22),e2=eyeG(.5,.25,1.1,.22);R.eyes=[e1,e2];const tg=new G.Group();tg.position.set(0,.1,-3.5);B.add(tg);mk(oct(.35),mS('#ffffff',{emissive:'#9fe8ff',emissiveIntensity:.9,metalness:.2,roughness:.05}),[0,0,0],[1,1,1.4],null,tg);wp(tg,.7,'tail gem');R.rad=2.2;R.hover=7;R.hgt=1}
  else if(id==='smokey'){const rock=bmat('#3a2a26','#1a0806'),lava=mS('#ff7a2a',{emissive:'#ff5a1a',emissiveIntensity:1});R.mats.push(rock);a(dod(1.6),rock,[0,2.4,0],[1,1.1,.9]);a(dod(.9),rock,[0,4,.1]);[-1,1].forEach(s=>{a(dod(.6),rock,[s*1.7,2.6,0]);a(dod(.5),rock,[s*1.9,1.6,.3]);a(dod(.55),rock,[s*.6,.6,0])});
    [-1,1].forEach(s=>a(box(.25,.12,.05),mB('#ffd23a'),[s*.3,4.1,.85]));for(let k=0;k<6;k++)a(box(.06,.8,.06),lava,[Math.cos(k)*1.3,2+Math.sin(k*2)*.6,Math.sin(k)*1.1+.3],null,[k,k,k]);
    const core=new G.Group();core.position.set(0,2.5,.9);B.add(core);mk(sph(.5,14,12),lava,[0,0,0],null,null,core);wp(core,.7,'heart');R.core=core;R.plates=[-1,1].map(s=>{const h=new G.Group();h.position.set(s*.6,2.5,1.15);B.add(h);mk(dod(.55),rock,[-s*.3,0,0],[1,1.2,.5],null,h);return{h,s}});R.rad=2.1;R.hgt=4.6}
  else{const body=bmat('#2e1446','#4a1070');R.mats.push(body);const hm=new G.Mesh(new G.ExtrudeGeometry(heartShape(5.5),{depth:1.2,bevelEnabled:true,bevelSize:.3,bevelThickness:.3,bevelSegments:3}),body);hm.position.z=-.6;hm.rotation.z=Math.PI;hm.position.y=.2;hm.castShadow=true;B.add(hm);
    const ey=eyeG(0,.3,.85,.5);R.eye=ey;const lid=a(new G.SphereGeometry(.54,16,10,0,TAU,0,Math.PI/2),body,[0,.3,.85],null,[-.1,0,0]);R.lid=lid;wp(ey.e,.7,'eye');
    R.orbit=[0,1,2,3].map(k=>{const o=new G.Group();g.add(o);mk(oct(.5),mS('#c58bff',{emissive:'#8a3aff',emissiveIntensity:.8,metalness:.3,roughness:.1}),[0,0,0],[1,1.6,1],null,o);const p=wp(o,.8,'crystal');p.hp=4;return{o,p}});R.rad=2.4;R.hover=3.5;R.hgt=2}
  const gs=glowSprite('#ff3b8b',4,.25);gs.position.y=R.hgt*.5;g.add(gs);R.gs=gs;return R}
function buildArena(w){if(!w.bsd)return;const d=w.bsd,h=w.T.H(d),g=new G.Group(),ci=w.D.ci,id=w.D.boss;place(g,d,h);w.group.add(g);const col=BOSSD[id].col;
  const pm=new G.MeshStandardMaterial({color:'#24182e',roughness:.4,emissive:'#3a1050',emissiveIntensity:.4,flatShading:true});w.pillars=[];
  for(let k=0;k<6;k++){const an=k/6*TAU+.3,m=new G.Mesh(box(.8,2.4,.8),pm);m.position.set(Math.cos(an)*8.2,1.2,Math.sin(an)*8.2);m.rotation.y=-an;m.castShadow=true;g.add(m);
    const gl=new G.Mesh(oct(.3),mB(col));gl.position.set(Math.cos(an)*8.2,2.8,Math.sin(an)*8.2);g.add(gl);const pd=offDir(d,-an+Math.PI/2,8.2/w.R);const pc={p:g.localToWorld(new V3(Math.cos(an)*8.2,0,Math.sin(an)*8.2)),d:null,r:.65,h:2.4,top:.55,rad:0,pillar:1};pc.d=pc.p.clone().normalize();pc.rad=pc.p.length()+2.4;w.colliders.push(pc);w.pillars.push(pc)}
  const ring=new G.Mesh(tor(10.5,.08,6,90),new G.MeshBasicMaterial({color:col,transparent:true,opacity:.5}));ring.rotation.x=Math.PI/2;ring.position.y=.1;g.add(ring);w.arenaG=g;
  if(S.bosses[ci]){const cb=bossModel(id);curedLook(cb,id);cb.g.scale.setScalar(.45);w.group.add(cb.g);const fd=offDir(d,1,3/w.R);place(cb.g,fd,w.T.H(fd),toward(fd,w.village||d));cb.wps.forEach(p=>p.gl.material.opacity=0);w.friend={g:cb.g,dir:fd,id,R:cb};
    if(!S.parts.includes(ci)&&ci<8)partAt(w,d,ci);return}
  if(!S.seals[ci]){const dome=new G.Mesh(new G.SphereGeometry(11.5,40,24,0,TAU,0,Math.PI/2),new G.ShaderMaterial({transparent:true,depthWrite:false,side:G.DoubleSide,uniforms:{t:w.seaT,c:{value:new G.Color('#a04dff')}},
      vertexShader:'varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader:'uniform float t;uniform vec3 c;varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){float f=pow(1.-abs(dot(vN,vV)),2.);float hex=step(.92,fract(vP.x*.6+sin(vP.z*.6+t))*fract(vP.z*.6+cos(vP.y*.5-t*.7)));float sw=.5+.5*sin(vP.y*1.5-t*2.);gl_FragColor=vec4(c*(1.2+hex)+vec3(.2,0.,.3)*sw,.12+f*.55+hex*.2);}'}));
    g.add(dome);w.seal={g:dome,dir:d,rad:11.8,open:false};w.poi.push({n:'Gloom Seal',ic:'lock',o:g,c:'#c58bff'})}
  const m=bossModel(id);w.group.add(m.g);const hp=BHP[id];
  w.boss={id,def:BOSSD[id],hp,max:hp,m,g:m.g,dir:d.clone(),home:d.clone(),face:toward(d,w.village||randDir(Math.random)),rad:m.rad,hover:m.hover,st:'sleep',t:0,live:false,flash:0,fx:[],ph:0,ci:0,y:m.hover,wpInv:0,tired:0,spd:1+ci*.06};
  w.poi.push({n:BOSSD[id].n,ic:'star',o:m.g,c:col})}
function curedLook(R,id){R.mats.forEach(m=>{const c=m.color.clone().offsetHSL(0,-.1,.18);m.color.copy(c);if(m.emissive)m.emissive.copy(c).multiplyScalar(.18)});if(R.lid)R.lid.visible=false;if(R.mouth)R.mouth.rotation.z=0}
function sealPush(){const w=W,s=w.seal;if(!s||s.open)return;const p=PL,d=p.pos.clone().normalize(),dd=d.angleTo(s.dir)*w.R;if(dd<s.rad){const out=toward(s.dir,d).negate();p.pos.copy(offDir(s.dir,0,0)).copy(s.dir.clone().multiplyScalar(Math.cos(s.rad/w.R)).addScaledVector(toward(s.dir,d),Math.sin(s.rad/w.R)).normalize().multiplyScalar(p.pos.length()));p.vel.addScaledVector(toward(d,s.dir),-6);if(!s.bump||clock-s.bump>2){s.bump=clock;SFX.clink();toast(`The <b>Gloom Seal</b> blocks the way. Collect <b>${Math.max(0,w.need-w.got)}</b> more spark${w.need-w.got===1?'':'s'} to break it.`);learn('seal')}}}
function breakSeal(){const w=W,s=w.seal;if(!s||s.open)return;s.open=true;S.seals[w.D.ci]=1;save();startSealCine()}
function bossAims(){const b=W.boss,out=[];if(!b||!b.live)return out;b.m.wps.forEach(p=>{if(p.dead)return;const pos=p.o.getWorldPosition(new V3());out.push({pos,weak:p.exposed,p,o:p})});if(!out.some(o=>o.weak))out.push({pos:b.g.position.clone().addScaledVector(b.dir,b.m.hgt*.5),weak:false,p:null,o:b});return out}
function bossHit(pos,rad,dmg,kind,direct){const b=W.boss;if(!b||!b.live||b.dead)return null;
  for(const p of b.m.wps){if(p.dead||!p.exposed)continue;const wpP=p.o.getWorldPosition(_t);if(wpP.distanceTo(pos)<p.r+rad+(direct?.5:0)){if(b.wpInv>0)return'weak';weakHit(b,p,dmg,kind);return'weak'}}
  const bc=b.g.position.clone().addScaledVector(b.dir,b.m.hgt*.45);if(bc.distanceTo(pos)<b.rad+rad+(direct?.5:0)){if(dmg>0&&(!b.clinkT||clock-b.clinkT>.25)){b.clinkT=clock;SFX.clink();puff(pos,'#ffffff',4,3,.3,.3);floatTxt('Find the glowing spot!','#ffffff',pos);learn('weak')}return'body'}return null}
function weakHit(b,p,dmg,kind){if(dmg<=0)return;b.wpInv=.3;b.flash=1;SFX.weak();SFX.bossHurt(b.id==='windup'||b.id==='clank'?1.3:.9);buzz([20,20,40]);const pp=p.o.getWorldPosition(new V3());puff(pp,'#ff6fd8',14,5,.5,.5);puff(pp,'#ffffff',8,4,.4,.4);floatTxt('-'+Math.round(dmg),'#ff6fd8',pp);
  if(p.hp!==undefined){p.hp-=dmg;if(p.hp<=0){p.dead=true;p.exposed=false;p.o.visible=false;SFX.shatter();puff(pp,'#c58bff',30,6,.7,.8);spawnDebris(pp,[new G.Color('#c58bff'),new G.Color('#ffffff')],12,6,.6)}if(b.m.wps.filter(x=>x.hp!==undefined&&!x.dead).length===0&&b.ph===0){b.hp=b.max*.66;bossPhaseUp(b)}updBossBar();return}
  b.hp-=dmg;const th=[b.max*.66,b.max*.33];if(b.ph<2&&b.hp<=th[b.ph]){bossPhaseUp(b)}if(b.hp<=0)bossDown();updBossBar()}
function bossPhaseUp(b){b.ph++;b.ci=0;b.st='roar';b.t=1.4;b.m.wps.forEach(p=>{if(p.hp===undefined)p.exposed=false});SFX.roar(b.id==='windup'||b.id==='clank'?1.3:1);PL.shake=Math.max(PL.shake,.6);buzz([60,40,80]);b.spd*=1.15;toast(`${b.def.n} is getting angry!`)}
function bossStomp(at,rad,kind){const b=W.boss;if(!b||!b.live)return;for(const p of b.m.wps){if(p.dead||!p.exposed)continue;if(p.o.getWorldPosition(_t).distanceTo(at)<p.r+(rad||2.6)){if(b.wpInv<=0)weakHit(b,p,kind==='hammer'?0:4,kind);return}}}
function updBossBar(){const b=W.boss;if(!b)return;$('bossh').style.width=Math.max(0,b.hp/b.max*100)+'%';$('bossp').innerHTML=[0,1,2].map(k=>`<i class="${k<=b.ph?'on':''}"></i>`).join('')}
function bossDown(){const w=W,b=w.boss;b.dead=true;b.live=false;$('bossbar').classList.remove('on');document.body.classList.remove('bossing');b.fx.forEach(f=>{w.group.remove(f.m);disposeObj(f.m)});b.fx=[];
  [...w.en].forEach(e=>killEnemy(e));w.proj.filter(q=>q.own==='e').forEach(q=>{w.group.remove(q.m);disposeObj(q.m)});w.proj=w.proj.filter(q=>q.own!=='e');setMusic((w.D.camp&&w.D.camp.mus)||'grass');
  if(b.id==='heart'){startFinale();return}startCureCine()}
function bossReward(){const w=W,b=w.boss,ci=w.D.ci,p=b.g.position.clone();S.bosses[ci]=1;spawnGems(p,30);S.gems+=10;curedLook(b.m,b.id);b.m.wps.forEach(x=>{x.exposed=false;x.gl.material.opacity=0});
  w.friend={g:b.g,dir:b.dir.clone(),id:b.id,R:b.m};w.boss=null;w.inh.forEach(n=>n.cheer=4);if(ci<8&&!S.parts.includes(ci))partAt(w,b.home,ci);heal(99);save();setHUD()}
function bossFx(kind,o){const w=W,b=w.boss;let m;const gh=d=>Math.max(w.T.H(d),w.T.seaR);
  if(kind==='ring'){m=new G.Mesh(new G.CircleGeometry(o.r,40),new G.MeshBasicMaterial({color:o.c||'#ff3b6b',transparent:true,opacity:.3,depthWrite:false,side:G.DoubleSide}));const e=new G.Mesh(tor(o.r,.07,6,48),new G.MeshBasicMaterial({color:o.c||'#ff3b6b',transparent:true,opacity:.9,blending:G.AdditiveBlending,depthWrite:false}));m.add(e);m.userData.e=e;place(m,o.dir,gh(o.dir)+.12);m.rotateX(-Math.PI/2)}
  else if(kind==='wave'){m=new G.Mesh(tor(1,.16,6,64),new G.MeshBasicMaterial({color:o.c||'#c58bff',transparent:true,opacity:.9,blending:G.AdditiveBlending,depthWrite:false}));const w2=new G.Mesh(new G.CylinderGeometry(1,1,.5,48,1,true),new G.MeshBasicMaterial({color:o.c||'#c58bff',transparent:true,opacity:.25,side:G.DoubleSide,depthWrite:false}));w2.rotation.x=Math.PI/2;w2.position.z=-.25;m.add(w2);place(m,o.dir,gh(o.dir)+.3);m.rotateX(Math.PI/2)}
  else if(kind==='laser'){const piv=new G.Group(),bm=new G.Mesh(box(.22,.22,13),new G.MeshBasicMaterial({color:o.c||'#ff3b6b',transparent:true,opacity:.4,blending:G.AdditiveBlending,depthWrite:false}));bm.position.z=6.5;piv.add(bm);piv.userData.bm=bm;m=piv;place(m,b.dir,gh(b.dir)+.75)}
  w.group.add(m);const f=Object.assign({kind,m,t:0},o);b.fx.push(f);return f}
function lob(from,to,col,size,tt,onLand){const w=W,m=new G.Group();m.add(new G.Mesh(dod(size||.5),new G.MeshStandardMaterial({color:'#3a2a22',emissive:col||'#ff5a1a',emissiveIntensity:.8,flatShading:true})),glowSprite(col||'#ff7a2a',(size||.5)*5,.8));w.group.add(m);
  const r=bossFx('ring',{dir:to.clone().normalize(),r:2,c:col||'#ff7a2a'});const q={m,own:'b',life:tt,upd:(q,dt)=>{q.t=(q.t||0)+dt;const k=Math.min(1,q.t/tt),d=from.clone().normalize().lerp(to.clone().normalize(),k).normalize(),h=lerp(from.length(),Math.max(w.T.H(to.clone().normalize()),w.T.seaR),k)+Math.sin(k*Math.PI)*8;
    m.position.copy(d).multiplyScalar(h);m.rotation.x+=dt*5;r.m.userData.e.material.opacity=.4+.5*Math.abs(Math.sin(q.t*12));if(k>=1){r.done=1;SFX.boom();puff(m.position,col||'#ff7a2a',20,5,.7,.7);if(m.position.distanceTo(PL.pos)<2.3)hurt(1,m.position);hitProps(m.position,1.6,3);if(onLand)onLand(m.position);return true}return false}};w.proj.push(q)}
function bossStep(dt){const w=W,b=w.boss;if(!b||b.dead)return;const T=w.T,R=w.R,p=PL,pd=p.pos.clone().normalize(),live=cine.k==='play'&&!codexOpen&&!PAUSED,m=b.m;if(b.st==='idle'||b.st==='roar'||b.st==='sleep'||b.st==='intro'){if(live)b.t-=dt}else if(!live)return;b.flash=Math.max(0,b.flash-dt*4);b.wpInv-=dt;
  const gh=d=>Math.max(T.H(d),T.seaR);let alt=b.y;const sp=b.spd,lv=w.D.ci;
  if(b.st==='sleep'){b.g.scale.setScalar(1+Math.sin(clock*1.5)*.03);if(m.lid)m.lid.rotation.x=-.05;if(live&&(!w.seal||w.seal.open)&&b.dir.angleTo(pd)*R<15){b.st='intro';startBossIntro()}}
  else if(b.live&&live){const dist=b.g.position.distanceTo(p.pos),toP=toward(b.dir,pd);const move=(s)=>{const nd=_n.copy(b.dir).addScaledVector(b.face,s*dt/R).normalize();if(nd.angleTo(b.home)*R<9.5)b.dir.copy(nd);return nd.angleTo(b.home)*R>=9.5};
    const pick=()=>{const pat=BPAT[b.id][Math.min(2,b.ph)];const st=pat[b.ci++%pat.length];startAtk(b,st,pd,toP)};
    if(b.st==='idle'){b.face.lerp(toP,damp(3,dt)).normalize();if(b.id!=='frostray'&&b.id!=='jelly'&&b.id!=='heart')move(dist>5?2.2*sp:0);if(b.t<=0)pick()}
    else if(b.st==='roar'){b.g.position.addScaledVector(_t.set(Math.random()-.5,Math.random()-.5,Math.random()-.5),.08);if(b.t<=0){b.st='idle';b.t=.6}}
    else atkStep(b,dt,pd,toP,dist,move);
    // weak point exposure visuals
    m.wps.forEach(x=>{const k=x.exposed?.55+Math.sin(clock*10)*.3:0;x.gl.material.opacity=k});
    if(b.st!=='tired'&&(b.emerge===undefined||b.emerge>.5)){const bc=b.g.position.clone().addScaledVector(b.dir,m.hgt*.45);const dd=bc.distanceTo(p.pos.clone().addScaledVector(pd,.6));
      if(dd<b.rad+.5){if(p.vr<-1&&p.pos.length()>b.g.position.length()+m.hgt*.6){p.vr=w.jumpV*1.2;p.grounded=false;p.jumps=1;SFX.bounce();puff(p.pos,'#ffffff',6,3,.3,.3);if(b.id==='smokey'||b.id==='windup'&&b.st==='spin')hurt(1,b.g.position);else{floatTxt('Find the glowing spot!','#ffffff',p.pos.clone().addScaledVector(pd,2));learn('weak')}}else hurt(b.st==='charge'||b.st==='roll'?2:1,b.g.position)}}
    alt=b.y}
  // pose
  b.g.position.copy(b.dir).multiplyScalar(gh(b.dir)+alt);basisQ(b.dir,b.face,_qa);b.g.quaternion.slerp(_qa,damp(6,dt));
  m.mats.forEach(mt=>{if(mt.emissive)mt.emissiveIntensity=(mt.userData.e0===undefined?(mt.userData.e0=mt.emissiveIntensity):mt.userData.e0)+b.flash*1.2+(b.tele?Math.abs(Math.sin(clock*20))*.6:0)});
  const tired=b.st==='tired';if(m.lid)m.lid.rotation.x=lerp(m.lid.rotation.x,tired?-1.6:b.live?-.35:-.05,damp(8,dt));
  if(m.eye||m.eyes)[...(m.eyes||[]),...(m.eye?[m.eye]:[])].forEach(o=>{_t.copy(PL.pos);o.e.worldToLocal(_t);o.ir.rotation.set(clamp(-Math.atan2(_t.y,Math.hypot(_t.x,_t.z)),-.5,.5),clamp(Math.atan2(_t.x,_t.z),-.6,.6),0);if(tired)o.ir.rotation.z+=0});
  if(m.arms)m.arms.forEach(a=>{a.arm.rotation.x=b.st==='march'?Math.sin(clock*8+a.s)*.8:b.st==='spin'?0:lerp(a.arm.rotation.x,0,damp(4,dt));a.arm.rotation.z=b.st==='spin'?-a.s*1.5:lerp(a.arm.rotation.z,0,damp(4,dt))});
  if(m.key)m.key.rotation.z+=dt*(tired?.6:6);if(m.ten)m.ten.forEach((t,k)=>{t.rotation.x=Math.sin(clock*2+k)*.3;t.rotation.z=Math.cos(clock*1.7+k)*.3});
  if(m.jaw)m.jaw.rotation.x=lerp(m.jaw.rotation.x,tired||b.st==='erupt'?.9:.1+Math.sin(clock*3)*.05,damp(6,dt));
  if(m.segs){m.segs.forEach((s,k)=>{s.position.set(Math.sin(clock*2-k*.6)*.3*(k?1:.3),1.2+k*.9*Math.max(0,b.emerge===undefined?1:b.emerge)-k*.05-(1-Math.max(0,b.emerge===undefined?1:b.emerge))*3,-k*.95);s.visible=b.emerge===undefined||b.emerge>.02})}
  if(m.hatch)m.hatch.forEach(h=>h.h.rotation.y=lerp(h.h.rotation.y,tired?h.s*1.8:0,damp(6,dt)));if(m.plates)m.plates.forEach(h=>h.h.rotation.y=lerp(h.h.rotation.y,tired?h.s*1.6:0,damp(5,dt)));
  if(m.claws)m.claws.forEach(c=>{if(c.s>0){c.c.rotation.x=lerp(c.c.rotation.x,b.st==='claw'?(b.k===1?.9:-1.2):tired?.9:0,damp(b.st==='claw'&&b.k===1?18:4,dt))}else c.c.rotation.x=Math.sin(clock*3)*.15;c.p.rotation.x=Math.sin(clock*6)*.15});
  if(m.orbit)m.orbit.forEach((o,k)=>{if(o.p.dead)return;const a=clock*1.2+k/4*TAU;o.o.position.copy(b.g.position).addScaledVector(b.dir,1.5+Math.sin(a*1.3)*.8);const x=new V3(),z=new V3();tangent(b.dir,x,z);o.o.position.addScaledVector(x,Math.cos(a)*4.2).addScaledVector(z,Math.sin(a)*4.2);o.o.rotation.y+=dt*3;o.p.exposed=true});
  if(m.gs)m.gs.material.opacity=tired?.1:.25+b.flash*.4;
  // effects
  for(let i=b.fx.length-1;i>=0;i--){const f=b.fx[i];f.t+=dt;
    if(f.kind==='wave'){const r=1+f.t/f.tt*(f.max||13);f.m.scale.set(r,r,r);f.m.material.opacity=.9*(1-f.t/f.tt);const pdist=pd.angleTo(f.dir)*R;if(!f.hit&&Math.abs(pdist-r)<.8&&p.pos.length()<gh(pd)+.7&&live){f.hit=true;hurt(1,f.dir.clone().multiplyScalar(R))}if(f.t>=f.tt)f.done=1}
    if(f.kind==='ring'&&f.tt){const k=Math.min(1,f.t/f.tt);f.m.material.opacity=.15+k*.35;f.m.userData.e.material.opacity=.5+.5*Math.abs(Math.sin(f.t*(8+k*16)));if(k>=1){f.done=1;if(f.onEnd)f.onEnd(f)}}
    if(f.kind==='tmp'&&f.t>=f.tt)f.done=1;
    if(f.done){w.group.remove(f.m);disposeObj(f.m);b.fx.splice(i,1)}}
  updBossBar()}
function startAtk(b,st,pd,toP){const w=W,R=w.R,m=b.m,sp=b.spd,ph=b.ph;b.st=st;b.t=0;b.k=0;b.tele=false;
  if(st==='tired'){b.tt=3.6-ph*.3;m.wps.forEach(x=>{if(x.hp===undefined)x.exposed=true});SFX.thud();learn('weak');if(m.lid)SFX.tele();b.st='tired';b.t=0;if(b.id==='windup'){b.face.copy(toP)}}
  else if(st==='hop'){b.n=0;b.hops=ph>=1?3:2}
  else if(st==='roll'||st==='charge'){b.tt=.9;b.tele=true;SFX.snort()}
  else if(st==='march'){b.tt=3}
  else if(st==='spin'){b.tt=2.6;SFX.charge()}
  else if(st==='corks'||st==='bubbles'||st==='volley'||st==='shards'){b.tt=1.6+ph*.3}
  else if(st==='burrow'){b.tt=2.6;b.emerge=1}
  else if(st==='spit'){b.tt=1.8}
  else if(st==='slams'){b.n=0;b.tt=3+ph*.6}
  else if(st==='rain'){b.tt=2.6}
  else if(st==='summon'){SFX.roar();const n=2+Math.min(2,Math.floor(w.D.ci/3));for(let k=0;k<n;k++){const e=spawnEnemy(w.D.ci>=4&&k===0?'swooper':'gloomling',offDir(b.dir,Math.random()*TAU,(3+Math.random()*2)/R),{guard:true});e.boss=1}b.st='idle';b.t=1.8}
  else if(st==='claw'){b.tt=3.6;b.tele=true;b.ring=bossFx('ring',{dir:pd.clone(),r:2.2,tt:1.1});b.cl=pd.clone();SFX.tele()}
  else if(st==='stomp'){b.tt=1.2;b.tele=true;SFX.tele()}
  else if(st==='laser'){b.tt=4.5;b.bm=bossFx('laser',{c:b.id==='heart'?'#c58bff':'#ff3b6b'});b.bm.m.rotation.y=0}
  else if(st==='beam'){b.tt=4.5;b.bm=bossFx('laser',{c:'#c58bff'})}
  else if(st==='missiles'){b.tt=2.4}
  else if(st==='dive'){b.tt=4.2;b.sh=bossFx('ring',{dir:pd.clone(),r:2.6})}
  else if(st==='spikes'){b.tt=2.4}
  else if(st==='boulders'){b.tt=2.6}
  else if(st==='fissure'){b.tt=2.2}}
function atkStep(b,dt,pd,toP,dist,move){const w=W,R=w.R,T=w.T,m=b.m,sp=b.spd,ph=b.ph;b.t+=dt;const gh=d=>Math.max(T.H(d),T.seaR),done=(t2)=>{b.st='idle';b.t=t2||1.2/sp;b.tele=false;b.y=lerp(b.y,b.hover,1)};
  const st=b.st;
  if(st==='tired'){if(b.id==='windup'){b.face.applyAxisAngle(b.dir,dt*.45*Math.sign(_t.crossVectors(b.face,toP).dot(b.dir)||1)).normalize()}
    if(b.id==='jelly'||b.id==='heart')b.y=lerp(b.y,b.id==='heart'?1.6:.6,damp(3,dt));if(b.id==='frostray')b.y=lerp(b.y,.5,damp(4,dt));
    if(Math.random()<dt*6)puff(b.g.position.clone().addScaledVector(b.dir,m.hgt+.4),'#fff3a8',1,1,.3,.6);
    if(b.t>=b.tt){m.wps.forEach(x=>{if(x.hp===undefined)x.exposed=false});done(.8);b.y=b.hover}return}
  if(st==='hop'){if(!b.hopT){b.from=b.dir.clone();b.to=pd.clone();if(b.to.angleTo(b.home)*R>9)b.to=offDir(b.home,Math.random()*TAU,5/R);b.hopT=1.1/sp;b.ht=0;b.ring=bossFx('ring',{dir:b.to,r:2.4})}
    b.ht+=dt;const f=Math.min(1,b.ht/b.hopT);b.dir.copy(b.from).lerp(b.to,ease(f)).normalize();b.y=Math.sin(f*Math.PI)*6;
    if(f>=1){SFX.boom();PL.shake=Math.max(PL.shake,.5);buzz(30);spawnDebris(b.g.position,[new G.Color(w.C.rock),new G.Color(w.C.g[1])],10,6,.6);b.ring.done=1;bossFx('wave',{dir:b.dir.clone(),tt:1.3,max:12});b.hopT=0;b.n++;if(b.n>=b.hops)done(1);else{b.st='hop';b.t=0}}return}
  if(st==='roll'||st==='charge'){if(b.t<b.tt){b.cd=toP.clone();b.g.position.addScaledVector(_t.set(Math.random()-.5,Math.random()-.5,Math.random()-.5),.12);if(Math.random()<dt*20)puff(b.g.position,'#c8b8a0',1,2,.5,.5)}
    else{b.tele=false;b.face.copy(b.cd);const nd=_n.copy(b.dir).addScaledVector(b.cd,14*sp*dt/R).normalize();let bonk=nd.angleTo(b.home)*R>9.8;for(const pc of w.pillars||[]){if(pc.p.distanceTo(nd.clone().multiplyScalar(pc.p.length()))<pc.r+b.rad)bonk=true}
      if(Math.random()<dt*30)puff(b.g.position,'#c8b8a0',1,1.5,.6,.5);
      if(bonk||b.t>b.tt+1.4){if(bonk){SFX.thud();PL.shake=Math.max(PL.shake,.5);puff(b.g.position.clone().addScaledVector(b.face,b.rad),'#ffffff',16,5,.5,.6);if(b.id==='grumpy'||b.id==='crab'){startAtk(b,'tired',pd,toP);b.tt+=1;return}}done(1)}else b.dir.copy(nd)}return}
  if(st==='march'){b.face.lerp(toP,damp(2,dt)).normalize();move(3.2*sp);if(Math.random()<dt*4){SFX.thud();PL.shake=Math.max(PL.shake,.12)}if(b.t>b.tt)done(.8);return}
  if(st==='spin'){b.face.applyAxisAngle(b.dir,dt*9);move(1.5*sp);b.B=m.B;m.B.rotation.y+=dt*9;if(dist<4.2&&PL.pos.length()<gh(pd)+1.2)hurt(1,b.g.position);if(Math.random()<dt*20)puff(b.g.position.clone().addScaledVector(b.dir,2),'#ffffff',1,3,.4,.3);if(b.t>b.tt){m.B.rotation.y=0;done(1)}return}
  if(st==='corks'||st==='bubbles'||st==='volley'||st==='shards'){b.face.lerp(toP,damp(4,dt)).normalize();const waves=2+ph,iv=b.tt/waves;if(b.k<waves&&b.t>b.k*iv){b.k++;const n=st==='shards'?7:5+ph,from=b.g.position.clone().addScaledVector(b.dir,m.hgt*.5+(b.id==='jelly'?0:0)),up=from.clone().normalize();
      for(let j=0;j<n;j++){const f=toP.clone().applyAxisAngle(up,(j-(n-1)/2)*(st==='shards'?.16:.24));shootOrb(null,from.clone(),f,(7+w.D.ci*.3)*sp)}SFX.spit()}if(b.t>b.tt+.3)done(1.1);return}
  if(st==='burrow'){if(b.t<.8){b.emerge=1-b.t/.8;if(Math.random()<dt*30)puff(b.g.position,'#e8c890',2,3,.6,.6)}
    else if(b.t<b.tt){b.emerge=0;b.st2='under';b.dir.lerp(pd,damp(2.5*sp,dt)).normalize();if(Math.random()<dt*25)puff(b.dir.clone().multiplyScalar(gh(b.dir)+.2),'#e8c890',2,2.5,.6,.6);if(Math.random()<dt*3)SFX.thud()}
    else if(!b.er){b.er=1;b.ring=bossFx('ring',{dir:b.dir.clone(),r:2.6,tt:.7,c:'#ff7a2a'});SFX.tele()}
    else if(b.t<b.tt+.7){}
    else{b.emerge=Math.min(1,(b.t-b.tt-.7)/.25);if(!b.erupted){b.erupted=1;SFX.roar(.8);PL.shake=.7;puff(b.g.position,'#e8c890',30,7,.8,.8);if(b.dir.angleTo(pd)*R<2.8)hurt(1,b.g.position);bossFx('wave',{dir:b.dir.clone(),tt:1,max:8,c:'#e8c890'})}
      if(b.emerge>=1){b.er=0;b.erupted=0;const left=BPAT.chompy[Math.min(2,b.ph)];if(left[b.ci%left.length]==='burrow'&&b.ph>=2&&!b.dbl){b.dbl=1;startAtk(b,'burrow',pd,toP)}else{b.dbl=0;startAtk(b,'tired',pd,toP)}}}return}
  if(st==='spit'){b.face.lerp(toP,damp(4,dt)).normalize();if(b.k<3&&b.t>b.k*.5){b.k++;lob(b.g.position.clone().addScaledVector(b.dir,2.5),offDir(pd,Math.random()*TAU,Math.random()*2.5/R).multiplyScalar(R),'#e8a050',.45,1.1)}if(b.t>b.tt)done(1);return}
  if(st==='slams'){b.y=lerp(b.y,b.hover,damp(2,dt));const iv=.9/sp;if(b.t>b.n*iv&&b.n<3+ph){b.n++;const at=pd.clone();bossFx('ring',{dir:at,r:2.2,tt:.8,c:'#ff6fd8',onEnd:()=>{SFX.boom();PL.shake=Math.max(PL.shake,.35);const ap=at.clone().multiplyScalar(gh(at));puff(ap,'#ff8fd8',16,5,.6,.6);if(PL.pos.distanceTo(ap)<2.5)hurt(1,ap);hitProps(ap,1.8,3)}})}if(b.t>b.tt)done(1);return}
  if(st==='rain'){if(Math.random()<dt*(3+ph)){const at=offDir(pd,Math.random()*TAU,Math.random()*5/R);lob(b.g.position.clone(),at.multiplyScalar(R),b.id==='heart'?'#c58bff':'#ff8fd8',.35,1)}if(b.t>b.tt)done(1);return}
  if(st==='claw'){const cl=b.cl;if(b.k===0){b.face.lerp(toward(b.dir,cl),damp(4,dt)).normalize();const ang=b.dir.angleTo(cl)*R;if(ang>3.2)move(4*sp);if(b.t>1.1){b.k=1;b.tele=false;b.ring.done=1;SFX.boom();PL.shake=.6;const ap=cl.clone().multiplyScalar(gh(cl));puff(ap,'#ffffff',20,5,.6,.6);spawnDebris(ap,[new G.Color(w.C.beach),new G.Color(w.C.rock)],10,6,.5);if(PL.pos.distanceTo(ap)<2.6)hurt(1,ap);bossFx('wave',{dir:cl.clone(),tt:.9,max:6,c:'#ffffff'});m.wps.forEach(x=>x.exposed=true);learn('weak');b.t2=0}}
    else{b.t2+=dt;if(Math.random()<dt*8)puff(m.claws[1].j.getWorldPosition(new V3()),'#ffd23a',1,1.5,.3,.4);if(b.t2>2.6-ph*.3){m.wps.forEach(x=>x.exposed=false);done(1)}}return}
  if(st==='stomp'){if(b.t>b.tt&&!b.k){b.k=1;b.tele=false;SFX.boom();PL.shake=.7;bossFx('wave',{dir:b.dir.clone(),tt:1.3,max:12,c:b.id==='smokey'?'#ff7a2a':'#5ff6ff'});if(ph>=1)later(.5,()=>{if(W.boss===b&&b.live)bossFx('wave',{dir:b.dir.clone(),tt:1.3,max:12,c:'#ffffff'})})}b.g.position.addScaledVector(b.dir,b.t<b.tt?Math.sin(b.t/b.tt*Math.PI)*1.5:0);if(b.t>b.tt+.8)done(1);return}
  if(st==='laser'||st==='beam'){const bm=b.bm;bm.m.position.copy(b.g.position).addScaledVector(b.dir,b.id==='heart'?-b.y+.75:.75-0);basisQ(b.dir,b.face,bm.m.quaternion);const on=b.t>1;bm.m.userData.bm.material.opacity=on?.85:.15+.2*Math.abs(Math.sin(b.t*20));bm.ang=(bm.ang||0)+(on?dt*(1.6+ph*.5)*sp:0);bm.m.rotateY(bm.ang);
    if(on){const pl=_t.copy(PL.pos).sub(bm.m.position),fw=new V3(0,0,1).applyQuaternion(bm.m.quaternion),al=pl.dot(fw),lat=pl.clone().addScaledVector(fw,-al).length();if(al>0&&al<13&&lat<.7&&PL.pos.length()<gh(pd)+1)hurt(1,bm.m.position);if(Math.random()<dt*30)puff(bm.m.position.clone().addScaledVector(fw,Math.random()*13),'#ff6fae',1,1,.4,.3)}
    if(b.t>b.tt){bm.done=1;if(b.id==='clank'){startAtk(b,'tired',pd,toP)}else done(1)}return}
  if(st==='missiles'){if(b.k<5+ph*2&&b.t>b.k*.3){b.k++;const at=b.k%2?pd.clone():offDir(pd,Math.random()*TAU,(1+Math.random()*4)/R);addHazard('meteor',at,1.3);SFX.tele()}if(b.t>b.tt)done(1);return}
  if(st==='dive'){const s=b.sh;if(b.t<b.tt*.55){b.y=lerp(b.y,b.hover+4,damp(2,dt));s.dir.lerp(pd,damp(4,dt)).normalize();place(s.m,s.dir,gh(s.dir)+.12);s.m.rotateX(-Math.PI/2);s.m.userData.e.material.opacity=.5+.5*Math.abs(Math.sin(b.t*12));b.face.lerp(toward(b.dir,s.dir),damp(4,dt)).normalize()}
    else if(b.t<b.tt*.75){const k=(b.t-b.tt*.55)/(b.tt*.2);b.dir.lerp(s.dir,damp(10,dt)).normalize();b.y=lerp(b.hover+4,.6,k);if(!b.k&&k>.3){b.k=1;SFX.screech()}}
    else{if(b.k===1){b.k=2;s.done=1;SFX.boom();PL.shake=.6;puff(b.g.position,'#ffffff',24,6,.7,.7);if(b.dir.angleTo(pd)*R<3)hurt(1,b.g.position);bossFx('wave',{dir:b.dir.clone(),tt:1,max:8,c:'#bfeaff'})}
      b.y=.5;move(3*sp*(1-(b.t-b.tt*.75)/(b.tt*.25)));if(b.t>b.tt){const nxt=BPAT.frostray[Math.min(2,b.ph)];startAtk(b,'tired',pd,toP)}}return}
  if(st==='spikes'){if(b.k<6&&b.t>b.k*.28){b.k++;const at=b.dir.clone().lerp(pd,b.k/6).normalize();const r=bossFx('ring',{dir:at,r:1.4,tt:.5,c:'#bfeaff',onEnd:()=>{const ap=at.clone().multiplyScalar(gh(at));const sp2=new G.Mesh(cone(.6,2.4,6),new G.MeshStandardMaterial({color:'#bfeaff',transparent:true,opacity:.85,emissive:'#2a6a9a'}));place(sp2,at,gh(at)+1.1);W.group.add(sp2);b.fx.push({kind:'tmp',m:sp2,t:0,tt:1.2});SFX.freeze();if(PL.pos.distanceTo(ap)<1.6)hurt(1,ap)}})}if(b.t>b.tt+.6)done(1);b.fx.forEach(f=>{if(f.kind==='tmp'&&f.t>f.tt)f.done=1});return}
  if(st==='boulders'){b.face.lerp(toP,damp(3,dt)).normalize();if(b.k<4+ph&&b.t>b.k*.45){b.k++;lob(b.g.position.clone().addScaledVector(b.dir,4.5),offDir(pd,Math.random()*TAU,(b.k%2?0:Math.random()*4)/R).multiplyScalar(R),'#ff7a2a',.55,1.3)}if(b.t>b.tt)done(1);return}
  if(st==='fissure'){if(b.k<7&&b.t>b.k*.22){b.k++;const side=toP.clone().applyAxisAngle(b.dir,b.k%2?.5:-.5);const at=offDir(b.dir,0,0).addScaledVector(side,b.k*1.6/R).normalize();bossFx('ring',{dir:at,r:1.3,tt:.6,c:'#ff5a1a',onEnd:()=>{const ap=at.clone().multiplyScalar(gh(at));puff(ap,'#ff7a2a',12,4,.6,.6);puff(ap,'#ffd23a',6,6,.3,.5);SFX.crunch(false);if(PL.pos.distanceTo(ap)<1.6)hurt(1,ap)}})}if(b.t>b.tt+.6)done(1);return}
  done(1)}
function startBossIntro(){const b=W.boss;cine={k:'boss',t:0};cinOn(true);showUI(false);PL.bike=false;SFX.roar(b.id==='windup'||b.id==='clank'?1.3:1);buzz([60,40,120]);setMusic(b.id==='heart'?'final':'boss',W.D.root-12);
  $('ctitle').innerHTML=`<small>${b.def.t}</small><b>${b.def.n}</b>`;later(.6,()=>$('ctitle').classList.add('on'))}
function endBossIntro(){const b=W.boss;{const pd=PL.pos.clone().normalize(),f=toward(pd,b.dir);PL.camF.copy(f);PL.face.copy(f);PL.pitch=.42;PL.zt=Math.max(PL.zt||9,11)}$('ctitle').classList.remove('on');cinOn(false);cine={k:'play',t:0};showUI(true);b.live=true;b.st='idle';b.t=1.2;$('bossn').textContent=b.def.n;updBossBar();$('bossbar').classList.add('on');document.body.classList.add('bossing');later(.3,()=>learnF('boss'))}
