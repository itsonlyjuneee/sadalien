/* ---------- people: talk only when you choose to; the ones worth talking to have a bubble over their heads ---------- */
const NPCN={0:['Chief Clover','Sprig','Old Moss','Pip-Pip'],1:['King Tinker','Sprocket','Mrs. Spool','Clicky'],2:['Chief Dusty','Scout Sandy','Grandma Dune','Zippy'],3:['Mayor Gumball','Sprinkles','Auntie Taffy','Lolly'],
  4:['Elder Coral','Finn','Pearl','Splish'],5:['Mayor Gear','Beep','Unit Oolong','Zap-Zap'],6:['Elder Sleet','Flurry','Granny Mitten','Slushy'],7:['Chief Cinder','Ashley','Old Magma','Sparky'],home:['Mom','Grandpa','Little Sis','Dad']};
const ROLE=['chief','scout','gift','fan'],ROLEL={chief:'Chief',scout:'Scout',gift:'Gift giver',fan:'Game fan'};
let DLG=null;
function emoTex(ch,bg,fg){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.fillStyle=bg;x.beginPath();x.arc(48,44,34,0,TAU);x.fill();x.beginPath();x.moveTo(36,72);x.lineTo(48,92);x.lineTo(58,72);x.fill();
  x.fillStyle=fg;x.font='bold 40px Fredoka,Nunito,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,48,ch==='…'?36:46);const t=new G.CanvasTexture(c);return t}
let EMO=null;
function npcSetup(w){if(!w.inh||!w.inh.length||w.D.pocket)return;if(!EMO)EMO={talk:emoTex('…','#ffffff','#1b1e30'),new:emoTex('!','#ffe066','#1b1e30')};
  const key=w.D.home?'home':w.D.ci,names=NPCN[key]||NPCN[0];const hh0=w.D.home?2.15:(w.species?w.species.hy+w.species.hr+.75:1.9);
  w.inh.forEach((n,k)=>{n.role=k<4?ROLE[k]:null;if(w.D.home&&k>1)n.role=null;if(!n.role)return;n.name=names[k];
    const sp=new G.Sprite(new G.SpriteMaterial({map:EMO.talk,depthWrite:false,transparent:true}));sp.scale.setScalar(.62/n.s);sp.position.y=n.m.userData.top?n.m.userData.top+.7:hh0;sp.renderOrder=5;n.m.add(sp);n.emo=sp;npcEmo(n)})}
function tk(n,s){return'w'+(W.D.home?'h':W.D.ci)+'.'+n.role+(s||'')}
function npcFresh(n){if(n.role==='gift')return !S.talked[tk(n)]||(S.bosses[W.D.ci]&&!S.talked[tk(n,'2')]);if(n.role==='chief')return !S.talked[tk(n)];return false}
function npcEmo(n){if(!n.emo)return;n.emo.material.map=npcFresh(n)?EMO.new:EMO.talk;n.emo.material.needsUpdate=true}
const strip=h=>String(h).replace(/<[^>]+>/g,'');
function npcLines(n){const w=W,D=w.D,ci=D.ci,C=CAMP[ci]||{},seen=S.talked[tk(n)];const L=[],act={};
  if(D.home){if(n.role==='chief')L.push('You did it, sweetie. You brought the little star home.','Your ship can still fly to every world. Go win some gold medals, then come back for dinner.');
    else L.push('Grandpa says when he was little, he caught a whole moon. I don\'t believe him.','Can I ride your hoverboard? Pleeeease?');return{L}}
  if(n.role==='chief'){if(!seen)STORYW[ci].forEach(t=>L.push(t));else L.push(C.lines[0]);const o=objective();if(o&&o.t)L.push('What to do now? '+strip(o.t)+'.')}
  else if(n.role==='scout'){L.push(C.lines[1%C.lines.length]);const sp=w.sparks.filter(s=>!s.taken).sort((a,b)=>b.g.position.distanceTo(PL.pos)-a.g.position.distanceTo(PL.pos))[0];
    if(sp){L.push('Psst. I saw a spark way over there. I\'ll light it up for you!');act.spark=sp}else{const c=w.chests.find(c=>!c.opened);if(c){L.push('No sparks left here. But there\'s a treasure chest I never could reach…');act.chest=c}else L.push('You found everything in this world. Wow. Show-off.')}}
  else if(n.role==='gift'){if(!S.talked[tk(n)]){L.push('You look like you\'ve had a long trip, little one.','Here. Gems make everything better.');act.gems=15+ci*3;act.key=tk(n)}
    else if(S.bosses[ci]&&!S.talked[tk(n,'2')]){L.push('You cured '+BOSSD[D.boss].n+'! The whole world feels lighter.','A thank-you, from all of us.');act.gems=25+ci*4;act.key=tk(n,'2')}
    else L.push(S.bosses[ci]?'Come back any time. The soup is always warm.':'Cure '+BOSSD[D.boss].n+' and come see me again. I might have more for you.')}
  else if(n.role==='fan'){const gs=D.games||[];if(!gs.length)L.push(C.lines[2%C.lines.length]);else gs.forEach((t,gi)=>{const k=ci+'.'+gi,md=S.games[k]||0,rw=GAMER[k];L.push(md>=3?`You got gold in ${GAMES[t].n}! Legend.`:`The ${gi?'other':''} warp hole has ${GAMES[t].n}. ${GAMES[t].d}`+(rw&&!md?` First win gets you ${rewardTxt(rw)}!`:md?' Go for gold!':''))});act.portal=1}
  return{L,act}}
function talkTo(n){if(PAUSED||DLG)return;const o=n.friend?{L:[BOSSD[n.id].cure,'Thank you for helping me. Come visit any time!'],act:{}}:npcLines(n);if(!o.L.length)return;
  const col=n.friend?BOSSD[n.id].col:(W.C&&W.C.glow)||'#8ff8ff';DLG={n,L:o.L,act:o.act||{},i:0,c:0,col,name:n.friend?BOSSD[n.id].n:n.name,role:n.friend?'Friend':ROLEL[n.role]};
  PAUSED=true;inp.x=inp.y=0;joy=null;$('joyB').classList.remove('on');if(!n.friend){n.speed=0;n.face.copy(toward(n.dir,PL.pos.clone().normalize()));n.cheer=.8}
  PL.face.copy(toward(PL.pos.clone().normalize(),(n.friend?n.g:n.m).position.clone().normalize()));
  const el=$('dlg');el.style.setProperty('--c',col);el.querySelector('b').textContent=DLG.name;el.querySelector('small').textContent=DLG.role;el.classList.add('on');$('dim').classList.add('on');SFX.open();dlgLine()}
let dlgTyp=0;
function dlgLine(){const d=DLG;if(!d)return;const t=d.L[d.i],p=$('dlg').querySelector('p');d.c=0;p.textContent='';clearInterval(dlgTyp);
  if(!d.n.friend)voice(W.D,d.n.role==='chief'?.8:1.05,1,Math.min(9,3+t.length/14|0));else SFX.roar(1.7);
  dlgTyp=setInterval(()=>{if(!DLG){clearInterval(dlgTyp);return}d.c=Math.min(t.length,d.c+2);p.textContent=t.slice(0,d.c);if(d.c>=t.length)clearInterval(dlgTyp)},22);
  $('dlg').querySelector('.dn').textContent=d.i<d.L.length-1?'▸':'✓'}
function dlgNext(){const d=DLG;if(!d)return;const t=d.L[d.i];if(d.c<t.length){d.c=t.length;$('dlg').querySelector('p').textContent=t;clearInterval(dlgTyp);return}
  SFX.tap();d.i++;if(d.i<d.L.length){dlgLine();return}dlgEnd()}
function dlgEnd(){const d=DLG;DLG=null;clearInterval(dlgTyp);$('dlg').classList.remove('on');$('dim').classList.remove('on');PAUSED=false;SFX.close();const n=d.n,a=d.act;
  if(!n.friend){if(n.role==='chief')S.talked[tk(n)]=1;
    if(a.gems){S.talked[a.key]=1;S.gems+=a.gems;spawnGems(n.m.position.clone().addScaledVector(n.dir,1.5),Math.min(14,a.gems/2|0));SFX.buy();floatTxt('+'+a.gems+' gems','#ff8fd8',n.m.position.clone().addScaledVector(n.dir,2.4));learn('gems')}
    if(a.spark)hintAt(a.spark.g.position,'#ffe066','Spark marked!');if(a.chest)hintAt(a.chest.g.position,'#ffd23a','Chest marked!');
    if(a.portal&&W.portals[0])hintAt(W.portals[0].g.position,'#ff6fd8','');npcEmo(n);save();setHUD()}
  if(CARDQ.length&&!cardOn)nextCard()}
function hintAt(pos,col,msg){const w=W,up=pos.clone().normalize(),g=new G.Group();const b=beam(col,60,.5,.75);g.add(b);const ring=new G.Mesh(tor(1.4,.08,6,32),new G.MeshBasicMaterial({color:col,transparent:true,opacity:.9,blending:G.AdditiveBlending,depthWrite:false}));ring.rotation.x=Math.PI/2;g.add(ring);
  place(g,up,pos.length()-.6);w.group.add(g);w.hints=(w.hints||[]).concat([{g,ring,t:40,pos:pos.clone(),col}]);if(msg)toast(`<b>${msg}</b> Follow the light.`);SFX.unlock()}
function hintStep(dt){const w=W;if(!w.hints)return;w.hints=w.hints.filter(h=>{h.t-=dt;const k=Math.sin(clock*4)*.15+1;h.ring.scale.setScalar(k);h.g.children[0].material&&(h.g.children[0].material.opacity=Math.min(.75,h.t/3));if(h.t<=0){w.group.remove(h.g);disposeObj(h.g);return false}return true})}
// emote bob + NPCs who wave as you pass
function npcStep(dt){blastStep(dt);bloopAct(dt);moodStep(dt);mmStep(dt);worldLifeStep(dt);launchStep(dt);if(W.rideA&&W.rideA.g.visible){const m=W.rideA.g.children[0];if(m)m.position.y=Math.abs(Math.sin(clock*2))*.05}const w=W;if(!w.inh)return;hintStep(dt);for(const n of w.inh){if(n.m.userData.spin)n.m.userData.spin.rotation.z+=dt*3;if(n.emo){n.emo.position.y+=(Math.sin(clock*3+n.ph)*.002);const dp=n.m.position.distanceTo(PL.pos);n.emo.material.opacity=dp<22?1:Math.max(0,1-(dp-22)/8)}
    else if(!n.waved&&n.m.position.distanceTo(PL.pos)<4.2&&cine.k==='play'){n.waved=1;n.cheer=1.2;if(Math.random()<.6)voice(w.D,1.15,.5,2)}}}
addEventListener('keydown',e=>{if(!DLG){if(e.code==='KeyG')bloopGuide();return}if(['Space','Enter','KeyE','Escape'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(e.code==='Escape')dlgEnd();else dlgNext()}},true);
/* ---------- weapon juice: muzzle flashes, bigger booms, screen kick ---------- */
const BL=[];
function blast(pos,col,r,life){const s=glowSprite(col,r*2,1);s.position.copy(pos);s.renderOrder=6;W.group.add(s);BL.push({s,t:0,life:life||.25,r,w:W})}
function blastStep(dt){for(let i=BL.length-1;i>=0;i--){const b=BL[i];b.t+=dt;const k=b.t/b.life;if(k>=1||b.w!==W){b.w.group.remove(b.s);BL.splice(i,1);continue}b.s.scale.setScalar(b.r*2*(.6+k*1.1));b.s.material.opacity=1-k}}
fire=(f0=>function(){const id=S.wep,cd=PL.fireCD;f0.apply(this,arguments);if(PL.fireCD>cd&&id!=='beam'){const m=muzzle();blast(m,WEPS[id].c,id==='hammer'?0:id==='fizz'||id==='hole'?.45:.38,.12);PL.shake=Math.max(PL.shake,id==='hole'?.18:.06)}})(fire);
fizzBoom=(f0=>function(pos,lv){f0(pos,lv);blast(pos,'#ffffff',2.4+lv*.5,.35);blast(pos,'#9fff7a',3.5+lv*.6,.55);PL.shake=Math.max(PL.shake,.85-Math.min(.5,pos.distanceTo(PL.pos)*.03));const fl=$('flash').style;fl.setProperty('--fc','#eaffd8');fl.opacity=Math.max(parseFloat(fl.opacity)||0,.28)})(fizzBoom);
/* ---------- rides: friendly animals you can hop on (Board button hops off) ---------- */
const MOUNTS={horse:{n:'Rocking Horse',spd:8.5,jump:1.1,seat:.95},beetle:{n:'Camel',spd:9.5,jump:.95,seat:1.25},bear:{n:'Gummy Bear',spd:8,jump:1.5,seat:1},turtle:{n:'Sea Turtle',spd:8.5,jump:.9,seat:.62},penguin:{n:'Penguin',spd:10.5,jump:.9,seat:.5}};
const RIDEW={1:'horse',2:'beetle',3:'bear',4:'turtle',6:'penguin'};
const mountG=new G.Group();mountG.visible=false;player.add(mountG);
function mountModel(k){const g=new G.Group(),a=(geo,c,p,s,r)=>mk(geo,typeof c==='string'?mS(c,{roughness:.45}):c,p,s,r,g),eye=(x,y,z,sc)=>{a(sph(.07*(sc||1),10,8),'#0b0c16',[x,y,z]);a(sph(.025*(sc||1),6,4),mB('#ffffff'),[x+.02,y+.03,z+.05])};const legs=[];
  if(k==='turtle'){a(sph(.75,18,12),'#3f8a5a',[0,.42,0],[1,.55,1.25]);for(let i=0;i<6;i++)a(new G.CylinderGeometry(.18,.22,.05,6),'#2f6a44',[Math.cos(i)*.38,.78,Math.sin(i)*.5],null,[(Math.sin(i))*.3,0,Math.cos(i)*.3]);a(sph(.7,16,8),'#e8d8a0',[0,.28,0],[1,.25,1.2]);
    a(sph(.26,14,10),'#7ac88a',[0,.45,1]);eye(.12,.55,1.18);eye(-.12,.55,1.18);[[.55,.6],[-.55,.6],[.5,-.65],[-.5,-.65]].forEach(([x,z])=>legs.push(a(sph(.17,10,8),'#7ac88a',[x,.2,z],[1.4,.4,.8])))}
  else if(k==='beetle'){const fur=mS('#d8a868',{roughness:.9}),dk=mS('#8a5a2a',{roughness:.9});a(sph(.55,20,14),fur,[0,1.05,0],[.85,.7,1.35]);a(sph(.32,16,12),fur,[0,1.42,-.05],[1,.9,1.1]);a(new G.CylinderGeometry(.13,.18,.8,14),fur,[0,1.45,.75],null,[.6,0,0]);
    a(sph(.2,16,12),fur,[0,1.82,1.02],[.9,.85,1.35]);a(sph(.1,12,8),mS('#c08850'),[0,1.76,1.27]);eye(.12,1.9,1.1,1.1);eye(-.12,1.9,1.1,1.1);[-1,1].forEach(s=>{a(sph(.06,10,8),dk,[s*.12,2.02,.95],[.8,1.4,.6]);a(sph(.025,6,4),mS('#3a2a1a'),[s*.04,1.74,1.38])});
    a(box(.7,.06,.6),mS('#ff5c7a',{roughness:.6}),[0,1.38,0]);a(box(.72,.08,.08),mS('#ffd23a'),[0,1.36,.3]);a(box(.72,.08,.08),mS('#ffd23a'),[0,1.36,-.3]);
    [[.25,.45],[-.25,.45],[.25,-.45],[-.25,-.45]].forEach(([x,z])=>{const l=a(new G.CylinderGeometry(.08,.06,.85,10),fur,[x,.45,z]);legs.push(l);a(sph(.09,10,8),dk,[x,.03,z+.03],[1,.5,1.3])});a(new G.CylinderGeometry(.03,.01,.4,6),fur,[0,1.1,-.78],null,[-.6,0,0])}
  else if(k==='bear'){const gm=new G.MeshPhongMaterial({color:'#ff4a6a',transparent:true,opacity:.85,shininess:120,emissive:'#5a0a1a'});a(sph(.62,18,14),gm,[0,.85,0],[1,1.05,1.1]);a(sph(.42,16,12),gm,[0,1.35,.55]);[-1,1].forEach(s=>{a(sph(.14,10,8),gm,[s*.28,1.7,.5]);legs.push(a(sph(.22,12,10),gm,[s*.35,.3,.35],[1,1.4,1]));legs.push(a(sph(.22,12,10),gm,[s*.35,.3,-.35],[1,1.4,1]))});
    a(sph(.15,10,8),gm,[0,1.27,.93]);eye(.14,1.45,.9);eye(-.14,1.45,.9)}
  else if(k==='penguin'){a(sph(.6,18,14),'#2a2f45',[0,.45,0],[1,.75,1.4]);a(sph(.52,16,12),'#ffffff',[0,.36,.05],[.9,.62,1.32]);a(sph(.32,14,10),'#2a2f45',[0,.62,.95]);a(cone(.08,.22,8),'#ffa53a',[0,.58,1.27],null,[Math.PI/2,0,0]);eye(.13,.7,1.18);eye(-.13,.7,1.18);
    [-1,1].forEach(s=>{legs.push(a(sph(.2,10,8),'#2a2f45',[s*.58,.42,0],[.3,.5,1.2]));a(sph(.12,8,6),'#ffa53a',[s*.2,.12,-.8],[1,.4,1.4])});a(box(1.3,.06,.3),mS('#ff6fae'),[0,.82,-.1])}
  else{const wd='#c88a4a';a(box(.5,.5,1.2),wd,[0,1,0]);a(box(.32,.6,.32),wd,[0,1.45,.55],null,[-.4,0,0]);a(box(.3,.3,.5),wd,[0,1.65,.8]);a(box(.08,.5,.6),mS('#5a3a1a'),[0,1.55,.4]);eye(.16,1.72,.98);eye(-.16,1.72,.98);
    a(new G.TorusGeometry(1.1,.06,6,24,Math.PI*.55),mS('#ff5c7a'),[ .3,1.1,0],null,[0,Math.PI/2,Math.PI*1.22]);a(new G.TorusGeometry(1.1,.06,6,24,Math.PI*.55),mS('#ff5c7a'),[-.3,1.1,0],null,[0,Math.PI/2,Math.PI*1.22]);
    [[.2,.4],[-.2,.4],[.2,-.4],[-.2,-.4]].forEach(([x,z])=>legs.push(a(cyl(.05,.05,.7,6),'#ffd23a',[x,.55,z])));a(box(.06,.06,.4),mS('#ffd23a'),[0,1.05,-.75],null,[.6,0,0])}
  g.userData.legs=legs;g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function rideSetup(w){const k=RIDEW[w.D.ci];if(!k||w.D.pocket||!w.village)return;const R=w.R;let d=null;for(let i=0;i<30&&!d;i++){const c=offDir(w.village,i*.9,(6+i*.15)/R);if(w.T.H(c)>w.T.seaR+.2||k==='turtle'&&w.T.H(c)>w.T.seaR-.6)d=c}
  if(!d)return;const g=mountModel(k);place(g,d,Math.max(w.T.H(d),w.T.seaR)+.02,toward(d,w.village));w.group.add(g);w.rideA={g,dir:d.clone(),kind:k}}
function mountUp(a){const p=PL;if(p.bike)return;while(mountG.children.length){const c=mountG.children.pop();disposeObj(c)}mountG.add(mountModel(a.kind));a.g.visible=false;p.bike=true;p.mount=a.kind;p.vr=4.5;p.grounded=false;p.sq=1.25;p.bikeCD=.6;p.rode=(p.rode||0)+1;SFX.boardOn();vox('yay',1);puff(p.pos,'#ffffff',12,3,.4,.5);
  if(!S.learned['ride_'+a.kind]){S.learned['ride_'+a.kind]=1;showCard({icon:'person',col:'#8ff8ff',kicker:'New ride',title:MOUNTS[a.kind].n,body:{turtle:'Turtles swim fast! Cruise across the water.',beetle:'A friendly camel. Slow and steady across the dunes. Hold on to the hump!',bear:'Boing! Gummy Bears jump really high.',penguin:'Belly-slide across the ice at top speed.',horse:'Giddy-up! A wooden horse that actually runs.'}[a.kind]+' Tap <b>Board</b> to hop off.',spot:'bV'})}setHUD()}
function dismount(){const p=PL,a=W.rideA;p.bike=false;const k=p.mount;p.mount=null;mountG.visible=false;p.bikeCD=.6;SFX.boardOff();if(a){const d=p.pos.clone().normalize();a.dir.copy(d);place(a.g,d,Math.max(W.T.H(d),W.T.seaR)+.02,p.face);a.g.visible=true}setHUD()}
toggleBike=(f0=>function(){if(PL.mount){if(PL.bikeCD<=0&&!PAUSED)dismount();return}f0()})(toggleBike);
function mountAnim(dt,t){const m=mountG.children[0];if(!m)return;const sp=PL.vel.length(),k=Math.min(1,sp/8);mountG.rotation.z=bikeG.rotation.z*.5;mountG.position.y=Math.abs(Math.sin(t*(PL.mount==='beetle'?6:9)))*.07*k;
  (m.userData.legs||[]).forEach((l,i)=>{l.rotation.x=Math.sin(t*12+i*Math.PI)*.6*k});if(PL.mount==='horse')m.rotation.x=Math.sin(t*6)*.12*k;if(PL.mount==='penguin')m.rotation.z=Math.sin(t*8)*.08*k}
/* ---------- boss powers ---------- */
function firePound(at){blast(at,'#ffb04a',3.2,.45);blast(at,'#ff4a1a',5,.6);for(let i=0;i<16;i++){const a=i/16*TAU,up=at.clone().normalize(),x=new V3(),z=new V3();tangent(up,x,z);puff(at.clone().addScaledVector(x,Math.cos(a)*2.6).addScaledVector(z,Math.sin(a)*2.6),i%2?'#ff7a2a':'#ffd23a',2,3,.5,.6)}
  boom(false);for(const e of [...W.en]){const d=e.m.g.position.distanceTo(at);if(d<5.5){hitEnemy(e,3,at,'fire');e.stun=1.6}}(W.spires||[]).forEach(z=>{if(!z.dead&&z.g.position.distanceTo(at)<4.5)hitSpire(z,3)});hitProps(at,4,3);PL.shake=Math.max(PL.shake,.6)}
/* ---------- Bloop: the ship's helper bot. Grabs gems, zaps gloomies, shows the way ---------- */
LEARN.bloop=()=>({icon:'star',col:'#8ff8ff',kicker:'Your buddy',title:'This is Bloop',body:'Bloop is your ship\'s helper robot. He grabs gems near you and zaps gloomies. Lost? <b>Tap the goal</b> at the top-left and Bloop flies off to show you the way.',spot:'obj'});
let bloopZT=3,bloopLT=0;
function bloopGuide(){if(!bloop||cine.k!=='play'||PAUSED||W.D.pocket)return;const o=objective();bloopTalk();SFX.ui();if(!o||!o.pos){toast(strip(o&&o.t||'Nothing to do here. Explore!'));return}
  bloop.guideT=2.6;bloop.guideP=o.pos.clone();hintAt(o.pos.clone(),o.c||'#8ff8ff','');toast('<b>Bloop:</b> '+strip(o.t)+'. This way!')}
bloopStep=(f0=>function(dt){f0(dt);const b=bloop;if(!b||!b.g.visible)return;if(b.guideT>0){b.guideT-=dt;const k=Math.sin(clamp(1-b.guideT/2.6,0,1)*Math.PI),up=PL.pos.clone().normalize(),dir=b.guideP.clone().sub(PL.pos);const L=Math.min(9,dir.length());dir.normalize();
    b.pos.copy(PL.pos).addScaledVector(up,2+k*1.5).addScaledVector(dir,L*k);b.g.position.copy(b.pos);if(Math.random()<dt*30)puff(b.pos,'#8ff8ff',1,1,.25,.4)}})(bloopStep);
function bloopAct(dt){if(!bloop||!bloop.g.visible||cine.k!=='play'||W.D.pocket)return;bloopLT+=dt;if(S.learned.jump&&!S.learned.bloop&&bloopLT>25)learn('bloop');
  bloopZT-=dt;if(bloopZT>0)return;let best=null,bd=10;for(const e of W.en){if(e.dead)continue;const d=e.m.g.position.distanceTo(PL.pos);if(d<bd){bd=d;best=e}}if(!best){bloopZT=.5;return}
  const ep=best.m.g.position.clone().addScaledVector(best.dir,best.m.hgt*.5);bolt([bloop.pos.clone(),ep],'#8ff8ff');hitEnemy(best,has('buddy')?2:1,bloop.pos,'zap');tone(1800,600,.12,.03,'square');crackle(5,.12,.04,2000,6000);bloopTalk();bloopZT=has('buddy')?2.2:4.5}
/* ---------- two new weapons: Toy Rocket + Sonic Horn ---------- */
wepModel=(f0=>function(id,lv){if(id!=='rocket'&&id!=='horn')return f0(id,lv);const g=new G.Group(),a=(geo,c,p,s,r)=>mk(geo,typeof c==='string'?mS(c,{metalness:.3,roughness:.35}):c,p,s,r,g);
  if(id==='rocket'){a(cyl(.09,.09,.42,14),'#f1f0ea',[0,0,.12],null,[Math.PI/2,0,0]);a(cyl(.095,.095,.06,14),'#ff7a3a',[0,0,.3],null,[Math.PI/2,0,0]);a(cone(.08,.16,12),'#ff5c7a',[0,0,.42],null,[Math.PI/2,0,0]);[0,1,2,3].forEach(k=>a(box(.015,.1,.1),'#3a5cff',[Math.cos(k*Math.PI/2)*.1,Math.sin(k*Math.PI/2)*.1,-.06]));a(box(.05,.14,.06),'#3a4052',[0,-.12,0],null,[.3,0,0]);a(sph(.045,8,6),'#ffd23a',[.06,.1,.05])}
  else{a(cyl(.025,.02,.26,10),mS('#ffd23a',{metalness:.7,roughness:.2}),[0,0,0],null,[Math.PI/2,0,0]);a(cyl(.2,.03,.34,18,1,true),mS('#ffd23a',{metalness:.7,roughness:.2,side:G.DoubleSide}),[0,0,.27],null,[-Math.PI/2,0,0]);a(tor(.2,.02,6,20),'#ff8a3a',[0,0,.44]);a(sph(.06,10,8),'#ff5c7a',[0,0,-.15]);a(box(.05,.14,.06),'#3a4052',[0,-.1,0],null,[.3,0,0])}
  return g})(wepModel);
Object.assign(SFX,{rocket(){nz(.5,.12,'bandpass',600,2400,1.2);tone(220,520,.35,.05,'sawtooth');nz(.08,.1,'highpass',3000);vox('hyah')},
  horn(lv){[233,294,349].forEach((f,k)=>{tone(f,f*.97,.5,.06,'sawtooth',k*.01);tone(f*1.006,f*.975,.5,.04,'square',k*.01)});tone(110,100,.5,.08,'sawtooth');nz(.5,.06,'bandpass',900,700,1.5);fmT(233,1,4,.45,.04)}});
function rocketBoom(pos,lv){const r=[2.3,2.3,3.2][lv-1];SFX.fizzBoom();blast(pos,'#ffffff',r,.3);blast(pos,'#ff7a3a',r*1.6,.5);puff(pos,'#ffb04a',20,5,.6,.6);puff(pos,'#5a5f70',14,3,.8,1);hitAt(pos,r,[3,3,5][lv-1],pos,'rocket');hitProps(pos,r,3);PL.shake=Math.max(PL.shake,.7-Math.min(.5,pos.distanceTo(PL.pos)*.03))}
fire=(f0=>function(){const id=S.wep;if(id!=='rocket'&&id!=='horn')return f0.apply(this,arguments);const p=PL,w=W;if(!hasW(id)||p.fireCD>0||PAUSED)return;const lv=S.weps[id],up=p.pos.clone().normalize();
  const tg=nearestTarget(id==='horn'?10:22,w.mg?-1:0),f=tg?toward(up,tg.pos.clone().normalize()):p.face.clone();if(tg&&!p.bike)p.face.copy(f);p.atkT=p.atkDur=.2;p.atkK='shoot';p.fired=(p.fired||0)+1;const mz=muzzle();blast(mz,WEPS[id].c,.45,.14);
  if(id==='rocket'){SFX.rocket();p.fireCD=[1.1,1,.8][lv-1];const n=lv>=2?2:1;for(let k=0;k<n;k++){const m=new G.Group();m.add(mk(cyl(.08,.08,.36,10),mS('#f1f0ea'),[0,0,0],null,[Math.PI/2,0,0]),mk(cone(.08,.16,10),mS('#ff5c7a'),[0,0,.25],null,[Math.PI/2,0,0]),glowSprite('#ffb04a',.7,.95));m.children[2].position.z=-.25;
      m.position.copy(mz);w.group.add(m);const side=_r.crossVectors(f,up).normalize().multiplyScalar(n>1?(k?1:-1)*3:0);const v=f.clone().multiplyScalar(9).addScaledVector(up,4).add(side);
      w.proj.push({m,own:'p',kind:'rocket',life:3,upd:(q,dt)=>{q.life-=dt;const pos=q.m.position;let tp=null;if(tg){const o=tg.o;tp=tg.kind==='e'?(o.dead?null:o.m.g.position.clone().addScaledVector(o.dir,o.m.hgt*.5)):tg.pos}
        if(tp)v.lerp(tp.clone().sub(pos).setLength(16),Math.min(1,dt*3.5));else v.addScaledVector(pos.clone().normalize(),-6*dt);pos.addScaledVector(v,dt);q.m.lookAt(pos.clone().add(v));if(Math.random()<dt*40)puff(pos,'#d8dce8',1,.6,.35,.6);
        const gd=pos.clone().normalize(),gh=Math.max(w.T.H(gd),w.T.seaR);if(q.life<=0||pos.length()<gh+.15||hitAt(pos,.6,0,pos,'rocket',new Set())||tp&&pos.distanceTo(tp)<.8){rocketBoom(pos,lv);return true}return false}})}}
  else{SFX.horn(lv);p.fireCD=.85;p.shake=Math.max(p.shake,.2);const cone2=lv>=2?.3:.55,hit=new Set();
    for(const e of [...w.en]){if(e.dead)continue;const d=_t.subVectors(e.m.g.position,p.pos);const L=d.length();if(L<10&&d.normalize().dot(f)>cone2-.1){hitEnemy(e,2,p.pos,'horn');e.stun=Math.max(e.stun||0,lv>=3?1.8:.5);e.dir.addScaledVector(f,2.2/w.R).normalize()}}
    for(const t of targets(9)){if(t.kind==='e'||hit.has(t.o))continue;const d=_t.subVectors(t.pos,p.pos);if(d.normalize().dot(f)>cone2){hit.add(t.o);if(t.kind==='b'){if(t.o&&t.o.weak)bossHit(t.pos,.6,2,'horn',true)}else hitTarget(t,2,p.pos,'horn')}}
    for(let k=1;k<=3;k++){const c=p.pos.clone().addScaledVector(up,.8).addScaledVector(f,k*2.2);hitProps(c,1.2+k*.4,2);later(k*.06,()=>{if(W!==w)return;blast(c,'#ffe066',1+k*.7,.3);puff(c,'#fff3b0',4,3,.3,.4)})}}})(fire);
/* gift givers in Toy World and Robot City hand out the new weapons */
npcLines=(f0=>function(n){const o=f0(n);if(n.role==='gift'&&!W.D.home){const ci=W.D.ci,wid=ci===1?'rocket':ci===5?'horn':null;if(wid&&o.act&&o.act.key===tk(n,'2'))o.act.wep=wid}return o})(npcLines);
dlgEnd=(f0=>function(){const d=DLG;f0();if(d&&d.act&&d.act.wep)later(.3,()=>giveReward({wep:d.act.wep}))})(dlgEnd);
/* ---------- locals that look like they belong: toy soldiers in Toy World, gummies in Candy World… ---------- */
function nativeModel(id,k){if(!id||id==='gloom')return null;const g=new G.Group(),a=(geo,c,p,s,r)=>mk(geo,typeof c==='string'?mS(c,{roughness:.45}):c,p,s,r,g),r=rng(k*977+id.length*31),pk=arr=>arr[(r()*arr.length)|0];
  const eyes=(y,z,sp,sc)=>{[-1,1].forEach(s=>{a(sph(.07*(sc||1),10,8),'#0b0c16',[s*(sp||.11),y,z]);a(sph(.025*(sc||1),6,4),mB('#ffffff'),[s*(sp||.11)+.02,y+.03,z+.05])})};let top=1;
  if(id==='toy'){const c=pk(['#e8463a','#3a6aff','#3ac86a','#ffb03a']);a(cyl(.22,.25,.5,12),mS(c,{roughness:.25}),[0,.45,0]);a(box(.46,.06,.06),'#ffd23a',[0,.55,.22]);a(sph(.2,14,10),'#f4d2b0',[0,.86,0]);a(cyl(.19,.21,.38,12),'#1b1d2c',[0,1.15,0]);a(cyl(.05,.05,.12,8),'#ffd23a',[0,1.0,.19],null,[Math.PI/2,0,0]);
    eyes(.88,.17,.08,.8);[-1,1].forEach(s=>{a(cyl(.06,.06,.2,8),'#1b1d2c',[s*.1,.1,0]);a(cyl(.05,.05,.36,8),mS(c,{roughness:.25}),[s*.28,.5,0])});const key=new G.Group();key.position.set(0,.5,-.26);g.add(key);mk(cyl(.025,.025,.14,6),mS('#c0c0c8',{metalness:.6}),[0,0,-.06],null,[Math.PI/2,0,0],key);[-1,1].forEach(s=>mk(tor(.07,.02,6,12),mS('#c0c0c8',{metalness:.6}),[s*.08,0,-.14],null,[0,Math.PI/2,0],key));g.userData.spin=key;top=1.34}
  else if(id==='candy'){const c=pk(['#ff4a6a','#3ac86a','#ffb03a','#a05aff','#ffe066']),gm=new G.MeshPhongMaterial({color:c,transparent:true,opacity:.82,shininess:120,emissive:new G.Color(c).multiplyScalar(.25)});a(sph(.32,14,12),gm,[0,.42,0],[1,1.15,.9]);a(sph(.24,14,12),gm,[0,.86,0]);[-1,1].forEach(s=>{a(sph(.08,8,6),gm,[s*.16,1.06,0]);a(sph(.1,8,6),gm,[s*.3,.5,.05]);a(sph(.11,8,6),gm,[s*.16,.1,.05])});a(sph(.08,8,6),gm,[0,.82,.22]);eyes(.92,.2,.09,.8);top=1.12}
  else if(id==='city'){const c=pk(['#c8d2e0','#ffd23a','#7ff8ff','#ff8fd8']);a(box(.46,.44,.36),mS(c,{metalness:.5,roughness:.3}),[0,.5,0]);a(box(.4,.32,.32),mS('#c8d2e0',{metalness:.5,roughness:.3}),[0,.94,0]);a(box(.32,.2,.02),mB('#0b1220'),[0,.95,.165]);[-1,1].forEach(s=>a(box(.06,.06,.01),mB('#7ff8ff'),[s*.07,.97,.17]));
    a(cyl(.015,.015,.22,6),'#8a96a8',[0,1.2,0]);a(sph(.05,8,6),mB('#ff5c7a'),[0,1.32,0]);a(cyl(.16,.18,.16,12),'#3a4052',[0,.12,0]);[-1,1].forEach(s=>a(cyl(.04,.04,.34,8),'#8a96a8',[s*.3,.5,0],null,[0,0,s*.3]));top=1.32}
  else if(id==='ocean'){const c=pk(['#ff8a3a','#5fb8ff','#ffe066','#ff6fae']);a(sph(.38,16,12),c,[0,.55,0],[1,1,1.1]);a(sph(.3,14,10),'#fff3e0',[0,.48,.14],[1,.9,.8]);[-1,1].forEach(s=>a(cone(.14,.32,4),c,[s*.36,.6,0],null,[0,0,s*1.6]));a(cone(.18,.36,4),c,[0,.62,-.44],null,[-Math.PI/2,0,0]);a(cone(.1,.24,4),c,[0,.98,0]);eyes(.66,.34,.14,1.1);top=1.05}
  else if(id==='ice'){a(sph(.34,16,12),'#ffffff',[0,.34,0]);a(sph(.26,16,12),'#ffffff',[0,.8,0]);a(cone(.05,.22,8),'#ffa53a',[0,.8,.3],null,[Math.PI/2,0,0]);eyes(.88,.22,.09,.8);const c=pk(['#ff5c7a','#5f8bff','#3ac86a']);a(tor(.22,.06,6,16),c,[0,.6,0],null,[Math.PI/2,0,0]);a(cyl(.2,.22,.18,12),c,[0,1.08,0]);a(sph(.07,8,6),'#ffffff',[0,1.2,0]);[-1,1].forEach(s=>a(cyl(.02,.015,.4,5),'#7a5236',[s*.36,.75,0],null,[0,0,s*1.1]));top=1.24}
  else if(id==='lava'){a(dod(.36),mS('#4a3a40',{roughness:.9}),[0,.45,0],[1,1.1,1]);a(dod(.27),mS('#4a3a40',{roughness:.9}),[0,.95,0]);a(sph(.12,8,6),mB('#ff7a2a'),[0,.5,.28]);[-1,1].forEach(s=>{a(sph(.06,8,6),mB('#ffd23a'),[s*.1,.98,.23]);a(dod(.13),mS('#3a2e34',{roughness:.9}),[s*.38,.55,0])});const fl=glowSprite('#ff7a2a',.6,.8);fl.position.y=1.3;g.add(fl);top=1.22}
  else if(id==='sand'){const c=pk(['#5aa84a','#7ac85a','#4a9a6a']);a(cyl(.22,.26,.9,10),c,[0,.45,0]);a(sph(.22,12,8),c,[0,.9,0]);[-1,1].forEach(s=>{a(cyl(.08,.09,.32,8),c,[s*.32,.6,0]);a(cyl(.08,.08,.2,8),c,[s*.36,.8,0])});eyes(.82,.2,.09,.8);a(sph(.08,8,6),'#ff8fd8',[0,1.1,0]);for(let i=0;i<8;i++)a(cone(.015,.06,4),'#fff3c0',[Math.cos(i)*.24,.3+i*.08,Math.sin(i)*.24],null,[0,0,Math.cos(i)*1.5]);top=1.16}
  else{const c=pk(['#7ac85a','#9ee6a8','#5aa84a']);a(sph(.34,14,12),c,[0,.45,0],[1,1.1,1]);a(sph(.26,14,12),c,[0,.86,0]);[-1,1].forEach(s=>a(sph(.12,8,6),'#3a8a3a',[s*.13,1.12,0],[.6,.3,1.3],[0,0,s*.6]));eyes(.88,.22,.1,.8);[-1,1].forEach(s=>a(sph(.09,8,6),c,[s*.14,.08,.06]));top=1.16}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.userData.top=top;return g}
/* ---------- launch stars: hop in, tap Launch, fly across the sky through gem rings ---------- */
function launchSetup(w){if(w.D.pocket||w.D.home||!w.village)return;const R=w.R,T=w.T,isl=w.islands.filter(i=>!i.stair).sort((a,b)=>b.top-a.top)[0];w.launch=[];w.lrings=[];
  const busy=[...w.sparks.map(x=>x.dir),...w.chests.map(c=>c.g.position.clone().normalize()),...w.portals.map(p2=>p2.dir),w.shipDir,w.exitDir].filter(Boolean),clear=c=>busy.every(b=>b.angleTo(c)*R>6.5);
  const land=(c)=>T.H(c)>T.seaR+.2;let a=null;for(let i=0;i<40&&!a;i++){const c=offDir(w.village,i*.7+1,(8+i*.25)/R);if(land(c)&&clear(c))a=c}if(!a)return;
  const mkStar=(d,h)=>{const g=new G.Group();const st=mk(new G.ExtrudeGeometry(starShape(.9,.42),{depth:.18,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2}),mS('#ffd23a',{metalness:.4,roughness:.2,emissive:'#7a5a00'}),[0,1.1,0],null,null,g);const gl=glowSprite('#ffe066',3,.6);gl.position.y=1.1;g.add(gl);
    const ring=mk(tor(1.2,.06,6,32),mB('#fff3b0'),[0,.1,0],null,[Math.PI/2,0,0],g);place(g,d,h);w.group.add(g);return{g,st,ring}};
  let fromB=null,toB=null;if(isl){const bt=offDir(isl.dir,.5,.7/R);const s1=mkStar(a,T.H(a));w.launch.push(Object.assign(s1,{dir:a,to:bt,toH:isl.top+.25}));fromB=bt;toB=isl.top+.25}
  let far=null;for(let i=0;i<30&&!far;i++){const c=offDir(w.village,i*.5,(1.9+(i%4)*.08));if(land(c))far=c}
  if(far){const sd=(()=>{let c=null;for(let i=0;i<40&&!c;i++){const q=offDir(w.village,i*.8+3,(12+i*.3)/R);if(land(q)&&clear(q)&&q.angleTo(a)*R>8)c=q}return c})();if(sd){const h=T.H(sd);const s2=mkStar(sd,h);w.launch.push(Object.assign(s2,{dir:sd,to:far,toH:T.H(far)+.05}))}}
  void fromB;
  w.launch.forEach((L,li)=>{const p0=L.dir.clone().multiplyScalar(L.g.position.length()+.5),n=8;for(let i=1;i<n;i++){const k=i/n,pos=arcPt(L.dir,L.g.position.length()+.6,L.to,L.toH,k,w);const rg=new G.Group();rg.position.copy(pos);const t=new G.Mesh(tor(.9,.1,6,24),mB(li?'#ff8fd8':'#ffe066'));rg.add(t);w.group.add(rg);w.lrings.push({g:rg,t,pos,li,got:false})}})}
function arcPt(d0,h0,d1,h1,k,w){const ang=d0.angleTo(d1),pk=4+ang*w.R*.28;const d=d0.clone().lerp(d1,k).normalize();return d.multiplyScalar(lerp(h0,h1,k)+Math.sin(k*Math.PI)*pk)}
let LF=null;
function startLaunch(L){const p=PL;if(LF||p.bike)return;LF={L,t:0,d:1.4+L.dir.angleTo(L.to)*1.1,h0:p.pos.length()};p.vel.set(0,0,0);SFX.sling();buzz([20,30,60]);blast(p.pos,'#ffe066',2,.4);puff(p.pos,'#ffe066',20,5,.5,.6);if(!S.learned.launched){S.learned.launched=1;save()}}
updatePlayer=(f0=>function(dt,ctl){if(!LF)return f0(dt,ctl);const p=PL,L=LF.L,w=W;LF.t+=dt;const k=Math.min(1,LF.t/LF.d),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
  const pos=arcPt(L.dir,LF.h0,L.to,L.toH,e,w),nxt=arcPt(L.dir,LF.h0,L.to,L.toH,Math.min(1,e+.02),w);p.pos.copy(pos);const up=pos.clone().normalize();p.face.copy(toward(up,nxt.clone().normalize()));p.camF.lerp(p.face,damp(3,dt)).normalize();p.grounded=false;p.vr=0;p.sq=1+Math.sin(LF.t*20)*.08;
  if(Math.random()<dt*40)puff(pos,'#ffe066',1,1.5,.35,.5);const prv=LF.prev||pos;LF.prev=pos.clone();for(const r of w.lrings){if(r.got)continue;const sd=_t.subVectors(pos,prv),L2=sd.lengthSq(),tt=L2>0?clamp(_n.subVectors(r.pos,prv).dot(sd)/L2,0,1):0;if(prv.clone().addScaledVector(sd,tt).distanceTo(r.pos)<2.4){r.got=true;r.g.visible=false;S.gems+=2;SFX.ring((w.lrings.filter(x=>x.got).length)%8);puff(r.pos,'#ffffff',10,4,.3,.5);floatTxt('+2','#ff8fd8',r.pos);setHUD()}}
  if(k>=1){LF=null;p.vr=-2;p.vel.copy(p.face).multiplyScalar(2);puff(p.pos,'#ffffff',14,3,.4,.5);SFX.land(8)}})(updatePlayer);
function launchStep(dt){const w=W;if(!w.launch)return;w.launch.forEach(L=>{L.st.rotation.y+=dt*2.2;L.ring.scale.setScalar(1+Math.sin(clock*4)*.08)});(w.lrings||[]).forEach(r=>{if(!r.got){r.g.lookAt(camera.position);r.t.rotation.z+=dt}})}
LEARN.launch=()=>({icon:'star',col:'#ffe066',kicker:'Launch Star',title:'Fly across the world!',body:'Step into a <b>Launch Star</b> and tap <b>Launch</b>. You\'ll fly through the sky. Grab the rings on the way for gems!',spot:'bA'});
/* ---------- boss cinematics: angry phase cuts, slow-motion cure ---------- */
const BPL=[["Hey! That TICKLED!","Okay. Now I'm REALLY grumpy!"],["Tick… tock… TICK TOCK!","Wind me up, will you? WIND ME UP?!"],["CHOMP! CHOMP CHOMP!","Nobody touches my sparkles!"],["Wobble wobble… GRRR!","I am the QUEEN of jiggle!"],["Snip snap! You'll pay!","No more Mister Nice Crab!"],["ERROR. ERROR. ANGRY MODE.","SYSTEMS AT 300% GRUMP."],["Brrr… you'll freeze for that!","Feel the BLIZZARD!"],["Hot hot HOT!","I'll melt this whole world!"],["Leave… me… ALONE!","You don't understand! I'm SCARED!"]];
bossPhaseUp=(f0=>function(b){f0.apply(this,arguments);if(W.boss===b&&b.live&&!b.dead&&cine.k==='play'){const L=BPL[W.D.ci]||BPL[0];cine={k:'bphase',t:0,b,line:L[Math.min(1,b.ph-1)]||L[0]};cinOn(true);showUI(false);SFX.roar(b.id==='windup'||b.id==='clank'?1.3:1);PL.shake=.8;buzz([60,40,120]);const fl=$('flash').style;fl.setProperty('--fc','#ff6fd8');fl.opacity=.5}})(bossPhaseUp);
startCureCine=(f0=>function(){const b=W.boss;cine={k:'bko',t:0,b,then:f0};cinOn(true);showUI(false);const fl=$('flash').style;fl.setProperty('--fc','#ffffff');fl.opacity=1;SFX.weak();boom(true);buzz([80,40,160])})(startCureCine);
cineStep=(f0=>function(dt){const c=cine;if(c.k!=='bphase'&&c.k!=='bko')return f0(dt);c.t+=dt;const b=c.b,fl=$('flash').style;{const fo=parseFloat(fl.opacity)||0;if(fo>0)fl.opacity=Math.max(0,fo-dt*1.6)}
  if(!b||!b.g){cinOn(false);cine={k:'play',t:0};showUI(true);return}const bp=b.g.position,up=bp.clone().normalize(),f=b.face||toward(up,PL.pos.clone().normalize()),sd=new V3().crossVectors(up,f).normalize(),hg=b.m.hgt||3;
  if(c.k==='bphase'){if(c.t>.25&&!c.cap){c.cap=1;cap(c.line,b.def.n)}const a=c.t*.25;_cp.copy(bp).addScaledVector(f,hg*1.1+2.4).addScaledVector(sd,3.4+Math.sin(a)*1.5).addScaledVector(up,hg*.35);camera.position.lerp(_cp,c.t<.05?1:damp(5,dt));camera.up.copy(up);camera.lookAt(bp.clone().addScaledVector(up,hg*.6));
    b.g.scale.setScalar(1+Math.abs(Math.sin(c.t*18))*.05*Math.max(0,1-c.t/1.4));if(Math.random()<dt*20)puff(bp.clone().addScaledVector(up,hg*.8),'#ff6fd8',2,4,.5,.6);
    if(c.t>=2.1){b.g.scale.setScalar(1);cap('');cinOn(false);cine={k:'play',t:0};showUI(true);b.st='idle';b.t=.8;PL.inv=Math.max(PL.inv||0,1)}return}
  const k=Math.min(1,c.t/1.6),a=k*.8;_cp.copy(bp).addScaledVector(f,hg*1.2+4-k*1.5).addScaledVector(sd,Math.sin(a)*4).addScaledVector(up,hg*.5);camera.position.lerp(_cp,c.t<.05?1:damp(3,dt));camera.up.copy(up);camera.lookAt(bp.clone().addScaledVector(up,hg*.5));
  if(c.t>.35&&!c.big){c.big=1;bigTxt('CURED!');SFX.win()}if(Math.random()<dt*25)puff(bp.clone().addScaledVector(up,hg*.6).add(_t.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(hg)),['#ffffff','#ffe066','#ff8fd8'][Math.random()*3|0],1,4,.5,.8);
  if(c.t>=1.9){const th=c.then;th()}})(cineStep);
mgEnd=(f0=>function(){const g=W.mg,was=g&&g.phase==='done';f0();if(!was){const md=mgMedal();if(md>0)for(let i=0;i<6;i++)later(i*.14,()=>{const p=PL.pos.clone().addScaledVector(PL.pos.clone().normalize(),2.2);puff(p,['#ff6fd8','#ffe066','#5ff6ff','#7ae07a','#ffffff','#ffb04a'][i],16,7,.32,1.2)})}})(mgEnd);

skipCine=(f0=>function(){const c=cine;if(c.k==='bphase'){c.t=2.1;return}if(c.k==='bko'){c.t=1.9;return}f0()})(skipCine);
/* ---------- your own button layout: drag to move, slider to resize; saved with your game ---------- */
const UIB=['bL','bJ','bF','bW','bS','bD','bV','bA'];let uiSel=null,uiDrag=null,UIEDIT=false;
function applyUI(){const u=S.ui||{};UIB.forEach(id=>{const el=$(id),v=u[id];if(!el)return;if(v){el.style.right=v.r+'px';el.style.bottom=v.b+'px'}else{el.style.right='';el.style.bottom=''}el.style.setProperty('--s',v&&v.s?v.s:1)});
  document.documentElement.style.setProperty('--uu',u._u||1);$('act').style.transform=`scale(calc(var(--u) * ${u._u||1}))`}
function uiEdit(on){UIEDIT=on;document.body.classList.toggle('uied',on);PAUSED=on;if(on){S.ui=S.ui||{};uiSel=null;$('uiN').textContent='Tap a button first';$('uiS').value=100;$('uiA').value=Math.round((S.ui._u||1)*100);UIB.forEach(id=>$(id).classList.remove('sel'));if(!$('bA').querySelector('span'))$('bA').innerHTML=`<kbd>E</kbd>${icn('talk')}<span>Action</span>`}else{UIB.forEach(id=>$(id).classList.remove('sel'));save();setHUD();lastAct='';}}
(function(){const act=$('act');UIB.forEach(id=>{const el=$(id);el.addEventListener('pointerdown',e=>{if(!UIEDIT)return;e.preventDefault();e.stopImmediatePropagation();UIB.forEach(x=>$(x).classList.remove('sel'));el.classList.add('sel');uiSel=id;
    $('uiN').textContent={bJ:'Jump',bF:'Attack',bW:'Weapon wheel',bS:'Pound',bD:'Dash',bV:'Board',bA:'Action',bL:'Lock-on'}[id]+' size';$('uiS').value=Math.round(((S.ui[id]||{}).s||1)*100);
    const cs=getComputedStyle(el),k=act.getBoundingClientRect().width/act.offsetWidth||1;uiDrag={id,x:e.clientX,y:e.clientY,r:parseFloat(cs.right),b:parseFloat(cs.bottom),k};try{el.setPointerCapture(e.pointerId)}catch(_){}},true);
    el.addEventListener('pointermove',e=>{if(!UIEDIT||!uiDrag||uiDrag.id!==id)return;const d=uiDrag,r=d.r-(e.clientX-d.x)/d.k,b=d.b-(e.clientY-d.y)/d.k;const v=S.ui[id]=Object.assign(S.ui[id]||{},{r:Math.round(r),b:Math.round(b)});el.style.right=v.r+'px';el.style.bottom=v.b+'px'});
    el.addEventListener('pointerup',()=>{uiDrag=null})});
  $('uiS').addEventListener('input',e=>{if(!uiSel)return;const el=$(uiSel),cs=getComputedStyle(el);const v=S.ui[uiSel]=Object.assign(S.ui[uiSel]||{r:parseFloat(cs.right),b:parseFloat(cs.bottom)},{s:e.target.value/100});el.style.setProperty('--s',v.s)});
  $('uiA').addEventListener('input',e=>{S.ui._u=e.target.value/100;applyUI()});
  $('uiR').addEventListener('click',()=>{S.ui={};applyUI();uiSel=null;$('uiS').value=100;$('uiA').value=100});$('uiD').addEventListener('click',()=>uiEdit(false))})();
/* ---------- saves follow you: kept in this browser AND in your Claude account when you're signed in ---------- */
let CLOUD=null,cloudT=0,cloudBusy=false;
async function cloudInit(){try{if(!window.claude||!claude.use)return;const db=await claude.use('db'),user=await claude.use('user');if(!db||!user)return;const id=await user.id();if(!id)return;CLOUD=db.doc('data/users/'+id+'/save');
    const r=await CLOUD.get();const d=r&&(typeof r.data==='function'?r.data():(r.data!==undefined?r.data:r));if(d&&d.s){const t=+d.t||0;if(t>(S.savedAt||0)+2000){const o=JSON.parse(d.s);if(o&&o.v===4){Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,o);flush();if(cine.k==='menu'){location.reload()}else toast('Loaded your save from your account.')}}}}catch(e){CLOUD=null}}
async function cloudPush(){if(!CLOUD||cloudBusy)return;cloudBusy=true;try{await CLOUD.set({t:S.savedAt||Date.now(),s:JSON.stringify(S)})}catch(e){}cloudBusy=false}
flush=(f0=>function(){S.savedAt=Date.now();f0();if(CLOUD&&Date.now()-cloudT>8000){cloudT=Date.now();cloudPush()}})(flush);
const flushNow=()=>{S.savedAt=Date.now();try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}if(CLOUD)cloudPush()};
addEventListener('pagehide',flushNow);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushNow()});setInterval(()=>{if(S.started&&cine.k!=='menu')flushNow()},20000);
setTimeout(cloudInit,50);
/* ---------- fill light: a soft cool bounce from the opposite side of the sun ---------- */
const fillL=new G.DirectionalLight('#9fc4ff',.32);scene.add(fillL);scene.add(fillL.target);
/* ===================== v6: reasons to explore, laugh and come back ===================== */
['socks','stickers'].forEach(k=>{if(!S[k])S[k]={}});S.launches=S.launches||0;S.talkN=S.talkN||0;S.streak=S.streak||0;
/* --- music ducks under big hits so impacts punch through --- */
function duck(k){if(!A.c||!A.mus)return;const t=A.c.currentTime,v=(S.mus==null?.65:S.mus);A.mus.gain.cancelScheduledValues(t);A.mus.gain.setTargetAtTime(v*(k||.45),t,.02);A.mus.gain.setTargetAtTime(v,t+.3,.45)}
boom=(f0=>function(big,when){f0(big,when);duck(big?.35:.55)})(boom);
SFX.roar=(f0=>function(){f0.apply(this,arguments);duck(.4)})(SFX.roar);
/* --- Bloop says things (short, funny, never spammy) --- */
let bloopSayT=0;const BQ={gem:['Ooh, shiny! Gems buy upgrades, Captain.','Gem! Put it on the ship\'s tab.'],low:['Captain! One heart left! Be careful!','Uh oh. Find a heart or hide behind me. Actually don\'t hide behind me.'],
  water:['Brrr! Is this water or soup?','Captain, your boots are squishing.'],night:['It\'s getting dark… gloomies LOVE the dark.','Nighttime! Stars! Also scary things!'],combo:['Combo! You\'re on fire! Not literally. I hope.','Bonk bonk bonk! Nice!'],
  idle:['…Captain? Are you napping?','I\'ll just… hover here then.','Did you know I can count to infinity? One, two…'],fall:['WHEEE— oh. You\'re okay.','That was a big drop. My antenna fell off. Kidding!'],sock:['A SOCK?! Who leaves socks on mountains?','Another sock! It smells like adventure. And feet.']};
function bloopSay(k,force){if(!bloop||cine.k!=='play'||W.D.pocket)return;if(!force&&clock-bloopSayT<22)return;bloopSayT=clock;const L=BQ[k];if(!L)return;bloopTalk();toast('<b>Bloop:</b> '+pick(Math.random,L))}
/* --- lost socks: one hidden on the highest peak of every world --- */
function sockModel(){const g=new G.Group(),a=(geo,c,p,s,r)=>mk(geo,typeof c==='string'?mS(c,{roughness:.8}):c,p,s,r,g);a(cyl(.16,.16,.55,16),'#ffffff',[0,.3,0]);[0,1,2].forEach(k=>a(cyl(.165,.165,.07,16),k%2?'#ff5c7a':'#5fb8ff',[0,.12+k*.17,0]));a(sph(.17,16,12),'#ffffff',[0,.03,.1],[1,.8,1.6]);a(sph(.1,10,8),'#ff5c7a',[0,.02,.3],[1,.8,1]);const gl=glowSprite('#ffffff',2.2,.6);gl.position.y=.3;g.add(gl);return g}
function sockSetup(w){if(w.D.pocket||w.D.home||w.D.ci>7||S.socks[w.D.ci])return;const T=w.T,r=rng(w.D.seed^0x50c);let best=null,bh=-1;for(let i=0;i<500;i++){const d=randDir(r);if(w.village&&d.angleTo(w.village)<.5)continue;const h=T.H(d);if(h>bh&&w.colliders.every(c=>c.dead||c.p.distanceTo(d.clone().multiplyScalar(h))>c.r+.8)){bh=h;best=d}}
  if(!best)return;const g=sockModel();place(g,best,bh+.5);w.group.add(g);w.sock={g,dir:best,pos:best.clone().multiplyScalar(bh+.7)}}
function sockStep(dt){const w=W,s=w.sock;if(!s||!s.g.parent)return;s.g.rotation.y+=dt*1.6;s.g.position.copy(s.dir).multiplyScalar(s.pos.length()-.2+Math.sin(clock*2)*.12);
  if(PL.pos.distanceTo(s.pos)<1.8){w.group.remove(s.g);S.socks[w.D.ci]=1;S.gems+=15;SFX.win();puff(s.pos,'#ffffff',24,5,.4,.7);spawnGems(s.pos,8);save();setHUD();const n=Object.keys(S.socks).length;
    showCard({icon:'star',col:'#5fb8ff',kicker:'Lost sock '+n+'/8',title:'Pip\'s lucky sock!',body:n<8?'Pip lost his socks in the crash. They\'re hidden on the <b>highest peak</b> of every world. Find all 8 for a surprise!':'ALL EIGHT SOCKS! Pip\'s feet are warm again. Here\'s 150 gems from very relieved toes.'});if(n>=8)S.gems+=150;later(1.5,()=>bloopSay('sock',true));w.sock=null}}
/* --- daily gift + streak --- */
function dailyGift(){const d=new Date(),day=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(S.lastDay===day||!S.intro)return;const y=new Date(d-864e5),yd=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();
  S.streak=S.lastDay===yd?Math.min(7,S.streak+1):1;S.lastDay=day;const g=10+S.streak*10;S.gems+=g;save();setHUD();showCard({icon:'gem',col:'#ff8fd8',kicker:'Day '+S.streak+' streak',title:'Bloop found a gift!',body:`Welcome back, Captain! Here are <b>${g} gems</b>. Come back tomorrow and the gift gets bigger (up to 7 days).`,btns:[['Thanks, Bloop!',null]]})}
/* --- sticker book --- */
const STK=[['cure1','First cure','Cure your first guardian',()=>Object.keys(S.bosses).length>=1],['cure9','Hero of the Worlds','Cure all nine guardians',()=>Object.keys(S.bosses).length>=9],
  ['sock4','Half a pair of pairs','Find 4 lost socks',()=>Object.keys(S.socks).length>=4],['sock8','Warm toes','Find all 8 lost socks',()=>Object.keys(S.socks).length>=8],
  ['gold3','Shiny','Win 3 gold medals',()=>Object.values(S.games).filter(m=>m>=3).length>=3],['gold15','Champion','Win gold in all 15 mini-games',()=>Object.values(S.games).filter(m=>m>=3).length>=15],
  ['bonk50','Bonk Squad','Bonk 50 gloomies',()=>S.kills>=50],['bonk300','Gloom Buster','Bonk 300 gloomies',()=>S.kills>=300],['smash100','Wrecking Ball','Smash 100 things',()=>S.broke>=100],
  ['ride5','Animal friend','Ride all five animals',()=>['horse','beetle','bear','turtle','penguin'].every(k=>S.learned['ride_'+k])],['launch10','Frequent flyer','Ride Launch Stars 10 times',()=>S.launches>=10],
  ['talk20','Chatterbox','Talk to people 20 times',()=>S.talkN>=20],['chest8','Treasure hunter','Open 8 chests',()=>Object.keys(S.chests).length>=8],['faint','Oopsie daisy','Faint once (it happens!)',()=>S.faints>=1],
  ['streak3','Good habits','Visit 3 days in a row',()=>S.streak>=3],['rich','Gem hoarder','Hold 400 gems at once',()=>S.gems>=400],['moo','Close encounter','Witness something strange in the sky',()=>!!S.learned.moo]];
let stkT=0;function stickerStep(dt){stkT-=dt;if(stkT>0||cine.k!=='play'||PAUSED)return;stkT=2;for(const [id,n,d,f] of STK){if(!S.stickers[id]&&f()){S.stickers[id]=1;S.gems+=20;SFX.unlock();toast(`<b>Sticker: ${n}!</b> +20 gems`);save();setHUD();break}}}
function collectionHTML(){const got=STK.filter(s=>S.stickers[s[0]]).length,sk=Object.keys(S.socks).length;
  return`<h2>Collection</h2><div class="stats"><div><b>${sk}/8</b><small>Lost socks</small></div><div><b>${got}/${STK.length}</b><small>Stickers</small></div><div><b>${S.streak||0}</b><small>Day streak</small></div></div>
  <div class="stk">${STK.map(([id,n,d])=>`<div class="${S.stickers[id]?'ok':''}"><i>${S.stickers[id]?'★':'?'}</i><b>${n}</b><small>${d}</small></div>`).join('')}</div>`}
/* --- funny things that happen --- */
let funT=70;const FUN=[];
function cowModel(){const g=new G.Group(),a=(geo,c,p,s,r)=>mk(geo,typeof c==='string'?mS(c,{roughness:.7}):c,p,s,r,g);a(sph(.5,16,12),'#ffffff',[0,.75,0],[1,.85,1.45]);[[.2,.95,.2],[-.25,.8,-.3],[.15,.7,-.5]].forEach(p=>a(sph(.2,10,8),'#1b1d2c',p,[1,.7,1]));
  a(sph(.3,14,10),'#ffffff',[0,.95,.75]);a(sph(.2,12,10),'#ffb3c8',[0,.85,.98],[1,.7,.8]);[-1,1].forEach(s=>{a(cone(.05,.18,8),'#e8e0c8',[s*.18,1.22,.72],null,[0,0,s*-.5]);a(sph(.05,8,6),'#0b0c16',[s*.12,1.02,.98])});[[.25,.45],[-.25,.45],[.25,-.45],[-.25,-.45]].forEach(([x,z])=>a(cyl(.07,.06,.5,8),'#ffffff',[x,.25,z]));return g}
function ufoModel(){const g=new G.Group();mk(sph(1.3,24,12),mS('#c8d2e0',{metalness:.7,roughness:.25}),[0,0,0],[1,.28,1],null,g);mk(sph(.6,20,12),new G.MeshStandardMaterial({color:'#8ff8ff',transparent:true,opacity:.6,roughness:.1}),[0,.25,0],[1,.8,1],null,g);
  for(let i=0;i<8;i++)mk(sph(.08,8,6),mB(i%2?'#ffe066':'#ff5c7a'),[Math.cos(i/8*TAU)*1.15,-.05,Math.sin(i/8*TAU)*1.15],null,null,g);const beam=new G.Mesh(new G.ConeGeometry(1.4,8,20,1,true),new G.MeshBasicMaterial({color:'#bfffb0',transparent:true,opacity:0,blending:G.AdditiveBlending,depthWrite:false,side:G.DoubleSide}));beam.position.y=-4;g.add(beam);g.userData.beam=beam;return g}
function funStart(){const w=W;if(!w||w.D.pocket||w.D.home||cine.k!=='play'||PAUSED||w.boss&&w.boss.live)return;const up=PL.pos.clone().normalize(),k=Math.random();
  if(k<.55){let d=null;for(let i=0;i<12&&!d;i++){const c=offDir(up,Math.random()*TAU,(10+Math.random()*4)/w.R);if(w.T.H(c)>w.T.seaR+.2)d=c}if(!d)return;const cow=cowModel();place(cow,d,w.T.H(d),toward(d,up));w.group.add(cow);const u=ufoModel();w.group.add(u);SFX.ui();voice({civ:{voice:{f:140,w:'sawtooth',q:700}}},1,.8,2);
    FUN.push({k:'ufo',t:0,cow,u,d,h:w.T.H(d),w})}
  else{const d=offDir(up,Math.random()*TAU,5/w.R),g=new G.Group();const bal=mk(sph(.55,20,14),mS(pick(Math.random,['#ff5c7a','#ffd23a','#5fb8ff','#a05aff']),{roughness:.2}),[0,1.4,0],[1,1.15,1],null,g);mk(cyl(.01,.01,1.1,4),mS('#ffffff'),[0,.55,0],null,null,g);mk(box(.4,.4,.4),mS('#ffcf1a',{roughness:.4}),[0,0,0],null,null,g);
    const h=w.T.H(d)+9;place(g,d,h);w.group.add(g);FUN.push({k:'pinata',t:0,g,d,h,w});toast('<b>Bloop:</b> A gift balloon! Jump up and pop it!')}}
function funStep(dt){if(cine.k==='play'&&!PAUSED){funT-=dt;if(funT<=0){funT=70+Math.random()*80;funStart()}}
  for(let i=FUN.length-1;i>=0;i--){const f=FUN[i];if(f.w!==W){FUN.splice(i,1);continue}f.t+=dt;const t=f.t;
    if(f.k==='ufo'){const up=f.d,b=f.u.userData.beam,hov=f.h+8;let uh;if(t<1.6)uh=hov+(1-t/1.6)*30;else if(t<6.4)uh=hov;else uh=hov+(t-6.4)**2*20;place(f.u,up,uh);f.u.rotation.y+=dt*3;
      b.material.opacity=t>1.8&&t<5.6?.35+Math.sin(t*20)*.08:Math.max(0,b.material.opacity-dt*2);
      let ch=f.h;if(t>2&&t<3.8)ch=f.h+(t-2)/1.8*6.5;else if(t>=3.8&&t<4.6)ch=f.h+6.5;else if(t>=4.6&&t<5.4)ch=f.h+6.5*(1-(t-4.6)/.8)**.5;place(f.cow,up,ch,toward(up,PL.pos.clone().normalize()));f.cow.rotation.z=t>2&&t<5.4?Math.sin(t*6)*.5:0;
      if(t>1.8&&!f.s1){f.s1=1;tone(400,900,1.2,.05,'sine');tone(800,1800,1.2,.02,'sine',.05)}if(t>4.6&&!f.s2){f.s2=1;floatTxt('NOPE.','#bfffb0',f.u.position);voice({civ:{voice:{f:160,w:'sawtooth',q:700}}},1,.8,3)}
      if(t>5.4&&!f.s3){f.s3=1;puff(f.cow.position,'#ffffff',10,3,.4,.5);voice({civ:{voice:{f:110,w:'triangle',q:500}}},.7,1,2);floatTxt('Moo?','#ffffff',f.cow.position.clone().addScaledVector(up,1.6));S.learned.moo=1;later(1.2,()=>bloopSay('idle',true))}
      if(t>9){f.w.group.remove(f.u);f.w.group.remove(f.cow);puff(f.cow.position,'#ffffff',12,3,.4,.6);FUN.splice(i,1)}}
    else if(f.k==='pinata'){const hh=Math.max(f.w.T.H(f.d)+2.4,f.h-t*1.2);place(f.g,f.d,hh);f.g.rotation.y+=dt;const bp=f.g.position.clone().addScaledVector(f.d,1.4);
      if(PL.pos.distanceTo(bp)<2.2||PL.pos.distanceTo(f.g.position)<1.6){SFX.fizzBoom();puff(bp,'#ffffff',20,5,.5,.6);spawnGems(f.g.position,14);S.gems+=8;setHUD();f.w.group.remove(f.g);FUN.splice(i,1);vox('yay',1)}else if(t>40){f.w.group.remove(f.g);FUN.splice(i,1)}}}}
/* --- Pip gets bored: yawns, then lies down for a nap --- */
let napK=0,idleT=0,lastPos=new V3(),wasWater=false,lastHp=9,killsT=0,killsN=0,lastKills=0,wasNight=false,airT=0;
poseOf=(f0=>function(dt){f0(dt);const p=PL;if(!p.al||cine.k!=='play')return;const B=p.al.B;napK=lerp(napK,idleT>16?1:0,damp(3,dt));if(napK>.01){B.rotation.x=lerp(B.rotation.x,-1.3,napK);B.position.y=lerp(B.position.y,-.32,napK);p.al.eyes&&p.al.eyes.forEach(e=>e.scale.y=lerp(1,.12,napK));if(napK>.9&&Math.random()<dt*.8)floatTxt('z','#ffffff',p.pos.clone().addScaledVector(p.pos.clone().normalize(),1.2))}
  else if(idleT>8&&idleT<9.6){const y=Math.sin((idleT-8)/1.6*Math.PI);p.al.arms&&p.al.arms.forEach(a=>a.p.rotation.z=a.s*(.4+2.4*y));B.scale.y=1+y*.06}})(poseOf);
function moodStep(dt){const p=PL;if(cine.k!=='play'||PAUSED||W.D.pocket){idleT=0;return}const mv=p.pos.distanceTo(lastPos);lastPos.copy(p.pos);const busy=mv>.01||inp.x||inp.y||inp.fire||p.bike;
  if(busy){if(idleT>16){vox('huh',1);p.sq=1.25}idleT=0}else{idleT+=dt;if(idleT>8&&idleT-dt<=8)vox('hmm',1);if(idleT>12&&idleT-dt<=12)bloopSay('idle');if(idleT>16&&idleT-dt<=16)toast('<b>Pip:</b> zzz…')}
  const water=p.surf==='water';if(water&&!wasWater)bloopSay('water');wasWater=water;if(p.hp===1&&lastHp>1)bloopSay('low',true);lastHp=p.hp;
  const night=W.day!==undefined&&W.day<.25;if(night&&!wasNight)bloopSay('night');wasNight=night;
  if(S.kills>lastKills){killsN+=S.kills-lastKills;killsT=3;lastKills=S.kills;if(killsN>=4){killsN=0;bloopSay('combo',true)}}killsT-=dt;if(killsT<0)killsN=0;
  if(!p.grounded&&p.vr<-14)airT+=dt;else{if(airT>.5&&p.grounded)bloopSay('fall');airT=0}
  sockStep(dt);stickerStep(dt);funStep(dt)}
startLaunch=(f0=>function(L){const was=LF;f0(L);if(!was&&LF){S.launches++;save()}})(startLaunch);
talkTo=(f0=>function(n){const was=DLG;f0(n);if(!was&&DLG){S.talkN++;save()}})(talkTo);
/* ===================== v7 ===================== */
/* shots leave from the weapon itself; with nothing locked on you shoot where the camera looks */
muzzle=(f0=>function(){const m=PL.al&&PL.al.wepM;if(m&&m.parent){m.updateWorldMatrix(true,false);const p=m.localToWorld(new V3(0,0,.32));if(p.distanceTo(PL.pos)<2.5)return p}return f0()})(muzzle);
fire=(f0=>function(){const id=S.wep;if(hasW(id)&&PL.fireCD<=0&&!PAUSED&&PL.dist<14){const tg=nearestTarget(id==='hammer'?3.5:id==='horn'?10:id==='zap'?13:22,W.mg?-1:id==='hammer'?.2:0);if(!tg&&!PL.bike)PL.face.copy(PL.camF)}return f0.apply(this,arguments)})(fire);
/* ---------- save codes: copy your whole game as text, paste it back on any device ---------- */
function saveCodeCard(){flushNow();const code='SADALIEN1.'+btoa(unescape(encodeURIComponent(JSON.stringify(S))));let ok=false;try{navigator.clipboard&&navigator.clipboard.writeText(code).then(()=>{ok=true},()=>{})}catch(e){}
  showCard({icon:'check',col:'#7ae07a',kicker:'Your save',title:'Save code',body:'This text is your whole game. It\'s been copied. Paste it in Notes to keep it safe. Load it any time from Settings.',extra:`<textarea class="svc" readonly onclick="this.select()">${code}</textarea>`,btns:[['Done',null]]})}
function loadCodeCard(){showCard({icon:'up',col:'#8ff8ff',kicker:'Restore',title:'Load a save code',body:'Paste your save code below. This replaces the game on this device.',extra:'<textarea class="svc" id="svIn" placeholder="SADALIEN1.…" oninput="window._svIn=this.value"></textarea>',
  btns:[['Load',()=>{const v=window._svIn||(document.getElementById('svIn')||{}).value||'';try{const o=JSON.parse(decodeURIComponent(escape(atob(v.trim().replace(/^SADALIEN1\./,'')))));if(!o||o.v!==4)throw 0;Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,o);flushNow();location.reload()}catch(e){toast('<b>That code didn\'t work.</b> Copy the whole thing and try again.')}}],['Cancel',null]]})}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
/* ---------- the ship, redesigned: a sleek little star-cruiser that visibly rebuilds part by part ---------- */
shipModel=function(have){const g=new G.Group(),ref={g,coil:[],lights:[],n:have.size};const a=(geo,m,p,s,r,par)=>{const o=new G.Mesh(geo,m);o.position.set(...(p||[0,0,0]));if(s)o.scale.set(...s);if(r)o.rotation.set(...r);o.castShadow=true;o.receiveShadow=true;(par||g).add(o);return o};
  const hull=mS('#f4f6fb',{metalness:.35,roughness:.22}),acc=mS('#ff5c9a',{metalness:.4,roughness:.25}),acc2=mS('#5f8bff',{metalness:.5,roughness:.2}),dk=mS('#2a2f45',{metalness:.5,roughness:.35}),frame=mS('#8a90a0',{metalness:.7,roughness:.4}),glow=c=>mB(c),glass=new G.MeshPhongMaterial({color:'#8ff8ff',transparent:true,opacity:.45,shininess:200,specular:'#ffffff',depthWrite:false});
  const H=new G.Group();H.position.y=1.55;g.add(H);
  const prof=[[0,-3],[.5,-2.85],[.95,-2.3],[1.15,-1.2],[1.2,0],[1.1,1.2],[.85,2.2],[.45,2.9],[0,3.15]].map(([x,y])=>new G.Vector2(x,y));
  const body=a(new G.LatheGeometry(prof,40),hull,[0,0,0],[1,.82,1],[Math.PI/2,0,0],H);
  // hull plating (part 1): coloured armour stripes; without it the ribs show through
  if(have.has(1)){a(new G.LatheGeometry(prof.map(v=>new G.Vector2(v.x*1.02,v.y)),40,Math.PI*.35,Math.PI*.3),acc,[0,0,0],[1,.82,1],[Math.PI/2,0,0],H);a(new G.LatheGeometry(prof.map(v=>new G.Vector2(v.x*1.02,v.y)),40,-Math.PI*.65,Math.PI*.3),acc,[0,0,0],[1,.82,1],[Math.PI/2,0,0],H);a(tor(1.18,.05,8,48),acc2,[0,0,.3],[1,.82,1],null,H)}
  else for(let k=-2;k<=2;k++)a(tor(1.12-Math.abs(k)*.12,.05,6,32),frame,[0,0,k*1.1],[1,.82,1],null,H);
  // swept wings with wingtip lights
  const ws=new G.Shape();ws.moveTo(0,0);ws.lineTo(2.6,-1.2);ws.lineTo(2.9,-1.9);ws.lineTo(.2,-2.2);ws.lineTo(0,-1.4);
  [-1,1].forEach(s=>{const wg=a(new G.ExtrudeGeometry(ws,{depth:.14,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2}),hull,[s*.6,-.15,.6],[s,1,1],[Math.PI/2,0,0],H);a(box(.08,.2,.9),acc2,[s*3.35,-.12,-1.15],null,null,H);const l=a(sph(.13,12,10),glow(s>0?'#7ae07a':'#ff5c7a'),[s*3.4,-.12,-.75],null,null,H);ref.lights.push(l)});
  // landing legs
  [[0,1.9],[-1.2,-1.6],[1.2,-1.6]].forEach(([x,z])=>{a(new G.CylinderGeometry(.07,.07,1.3,8),dk,[x,.65,z],null,[0,0,x*.25]);a(new G.CylinderGeometry(.28,.34,.1,16),frame,[x*1.15,.05,z])});
  // 0 thruster cone
  if(have.has(0)){a(new G.CylinderGeometry(.55,.85,1.1,24,1,true),mS('#c8d2e0',{metalness:.8,roughness:.25,side:G.DoubleSide}),[0,0,-3.25],null,[Math.PI/2,0,0],H);const f=glowSprite('#7ff8ff',2.4,.85);f.position.set(0,0,-3.9);H.add(f);a(new G.CylinderGeometry(.5,.5,.06,24),glow('#bffcff'),[0,0,-3.72],null,[Math.PI/2,0,0],H)}
  else a(new G.CylinderGeometry(.5,.6,.4,10,1,true),mS('#3a3a44',{side:G.DoubleSide}),[0,0,-3],null,[Math.PI/2,0,0],H);
  // 3 stabilizer fins
  if(have.has(3)){const fs=new G.Shape();fs.moveTo(0,0);fs.lineTo(1.4,.2);fs.lineTo(1.7,1.5);fs.lineTo(.9,1.6);fs.lineTo(0,.6);[0,1,2].forEach(k=>{const p=new G.Group();p.position.set(0,0,-2.1);p.rotation.z=k*TAU/3;H.add(p);a(new G.ExtrudeGeometry(fs,{depth:.1,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1}),k?acc2:acc,[0,.75,-.5],[1,1,1],[0,-Math.PI/2,0],p)})}
  // 4 cockpit dome
  if(have.has(4)){a(new G.SphereGeometry(.78,32,20,0,TAU,0,Math.PI/2),glass,[0,.55,1.3],[1,.75,1.5],null,H).renderOrder=3;a(tor(.78,.06,8,40),dk,[0,.55,1.3],[1,1.5,1],[Math.PI/2,0,0],H)}else a(tor(.75,.07,6,32),frame,[0,.55,1.3],[1,1.5,1],[Math.PI/2,0,0],H);
  // 5 fuel heart behind a porthole
  if(have.has(5)){const ht=a(new G.ExtrudeGeometry(heartShape(.55),{depth:.12,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2}),glow('#ff4a7a'),[1.16,0,-.3],null,[0,Math.PI/2,Math.PI],H);ref.heart=ht;a(tor(.42,.06,8,28),dk,[1.18,-.1,-.3],null,[0,Math.PI/2,0],H)}
  // 2 chrono compass gimbal on the spine
  if(have.has(2)){const gb=new G.Group();gb.position.set(0,1.25,-.6);H.add(gb);a(tor(.42,.04,8,32),mS('#ffd23a',{metalness:.8,roughness:.2}),[0,0,0],null,null,gb);a(tor(.32,.035,8,28),mS('#ffd23a',{metalness:.8,roughness:.2}),[0,0,0],null,[Math.PI/2,0,0],gb);a(sph(.12,14,10),glow('#fff3b0'),[0,0,0],null,null,gb);ref.gimbal=gb;a(new G.CylinderGeometry(.06,.1,.4,10),dk,[0,1,-.6],null,null,H)}
  // 6 navigation dish
  if(have.has(6)){a(new G.CylinderGeometry(.04,.04,.7,8),dk,[.45,1.05,1.9],null,[0,0,-.3],H);a(new G.SphereGeometry(.38,24,12,0,TAU,0,Math.PI*.35),mS('#e8ecf4',{metalness:.5,roughness:.25,side:G.DoubleSide}),[.62,1.45,1.9],null,[.6,0,-.5],H);a(sph(.06,8,6),glow('#ff5c7a'),[.62,1.48,1.9],null,null,H)}
  // 7 time coil
  if(have.has(7))[-2.4,-1.9].forEach((z,i)=>{const c=a(tor(1.05-i*.1,.06,8,40,Math.PI*1.7),glow(i?'#c58bff':'#8ff8ff'),[0,0,z],[1,.82,1],null,H);ref.coil.push(c)});
  // running lights along the hull: one per recovered part
  for(let i=0;i<6;i++){const z=1.8-i*.75;const l=a(sph(.07,8,6),glow(['#ffd23a','#7ff8ff','#ff8fd8'][i%3]),[0,.98-Math.abs(z)*.05,z],null,null,H);ref.lights.push(l)}
  while(ref.lights.length<8)ref.lights.push(new G.Object3D());
  H.rotation.x=have.size<8?.04:0;return ref};
/* ---------- mini-map: what's around you, turned the way you're facing ---------- */
const MM=document.createElement('canvas');MM.id='mm';MM.width=MM.height=240;$('tr').appendChild(MM);const mmx=MM.getContext('2d');let mmBig=false,mmT=0;
MM.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();mmBig=!mmBig;MM.classList.toggle('big',mmBig);SFX.ui()});
function mmStep(dt){mmT-=dt;if(mmT>0)return;mmT=.05;const w=W;if(!w||cine.k!=='play'||w.D.pocket){MM.style.display='none';return}MM.style.display='block';
  const c=mmx,S2=240,cx=S2/2,cy=S2/2,rad=S2/2-6,range=mmBig?70:42,up=PL.pos.clone().normalize(),fw=toward(up,PL.pos.clone().addScaledVector(PL.camF,1).normalize()),rt=new V3().crossVectors(fw,up);
  c.clearRect(0,0,S2,S2);c.save();c.beginPath();c.arc(cx,cy,rad,0,TAU);c.fillStyle='rgba(12,14,30,.62)';c.fill();c.lineWidth=3;c.strokeStyle='rgba(255,255,255,.35)';c.stroke();c.clip();
  // terrain hint: sea vs land rings
  const pt=(pos)=>{const d=pos.clone().normalize(),a=up.angleTo(d)*w.R,t=toward(up,d);let x=t.dot(rt),y=t.dot(fw);const k=Math.min(a,range)/range*rad;return[cx+x*k,cy-y*k,a>range]};
  const dot=(pos,col,r,shape)=>{const[x,y,out]=pt(pos);c.globalAlpha=out?.55:1;c.fillStyle=col;c.beginPath();if(shape==='sq')c.rect(x-r,y-r,r*2,r*2);else if(shape==='st'){for(let i=0;i<10;i++){const aa=i/10*TAU-Math.PI/2,rr=i%2?r*.45:r;c.lineTo(x+Math.cos(aa)*rr,y+Math.sin(aa)*rr)}}else c.arc(x,y,r,0,TAU);c.fill();c.globalAlpha=1};
  for(let i=0;i<24;i++){const a=i/24*TAU;for(const k of [.33,.66,1]){const d=up.clone().applyAxisAngle(fw,0);const q=PL.pos.clone().normalize().addScaledVector(rt,Math.cos(a)*k*range/w.R).addScaledVector(fw,Math.sin(a)*k*range/w.R).normalize();if(w.T.H(q)<w.T.seaR){const[x,y]=pt(q);c.fillStyle='rgba(80,160,255,.28)';c.beginPath();c.arc(x,y,9,0,TAU);c.fill()}}}
  if(w.village)dot(w.village.clone().multiplyScalar(w.R),'rgba(255,255,255,.35)',10);
  w.sparks.forEach(s=>{if(!s.taken)dot(s.g.position,'#ffe066',5,'st')});w.chests.forEach(ch=>{if(!ch.opened)dot(ch.g.position,'#ffb03a',5,'sq')});w.portals.forEach(p=>dot(p.g.position,p.col||'#ff6fd8',7));
  (w.launch||[]).forEach(L=>dot(L.g.position,'#fff3b0',5,'st'));w.inh.forEach(n=>{if(n.role)dot(n.m.position,npcFresh(n)?'#ffe066':'#ffffff',3.5)});
  if(w.ship)dot(w.ship.g.position,'#8ff8ff',6,'sq');if(w.exit&&w.exit.awake)dot(w.exit.g.position,w.exit.acc||'#8ff8ff',7);if(w.boss&&!w.boss.dead)dot(w.boss.g.position,'#ff3b6b',8);if(w.site&&w.site.obj.parent)dot(w.site.g.position,'#8ff8ff',7,'st');
  w.en.forEach(e=>{if(!e.dead&&e.m.g.position.distanceTo(PL.pos)<range)dot(e.m.g.position,'#c58bff',3)});
  c.restore();c.save();c.translate(cx,cy);const fa=Math.atan2(PL.face.dot(rt),PL.face.dot(fw));c.rotate(fa);c.fillStyle='#ffffff';c.strokeStyle='#1b1e30';c.lineWidth=3;c.beginPath();c.moveTo(0,-11);c.lineTo(8,8);c.lineTo(0,4);c.lineTo(-8,8);c.closePath();c.stroke();c.fill();c.restore()}
/* ---------- worlds that feel like what they are ---------- */
const TEXC={};
function surfTex(kind){if(TEXC[kind])return TEXC[kind];const c=document.createElement('canvas'),N=128;c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,N,N);
  if(kind==='lego'){for(let i=0;i<2;i++)for(let j=0;j<2;j++){const cx=N/4+i*N/2,cy=N/4+j*N/2,g=x.createRadialGradient(cx-6,cy-6,2,cx,cy,22);g.addColorStop(0,'#ffffff');g.addColorStop(.75,'#d8d8d8');g.addColorStop(.9,'#505050');g.addColorStop(1,'#808080');x.fillStyle=g;x.beginPath();x.arc(cx,cy,22,0,TAU);x.fill()}
    x.strokeStyle='#606060';x.lineWidth=3;x.strokeRect(1.5,1.5,N-3,N-3)}
  else if(kind==='sand'){for(let y=0;y<N;y++){const v=128+Math.sin(y/N*TAU*6+Math.sin(y*.21)*.6)*60;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(0,y,N,1)}for(let k=0;k<600;k++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.25)':'rgba(0,0,0,.2)';x.fillRect(Math.random()*N,Math.random()*N,1,1)}}
  else if(kind==='metal'){x.fillStyle='#909090';x.fillRect(0,0,N,N);x.strokeStyle='#505050';x.lineWidth=2;x.strokeRect(1,1,N-2,N-2);x.beginPath();x.moveTo(N/2,0);x.lineTo(N/2,N);x.stroke();[[8,8],[N-8,8],[8,N-8],[N-8,N-8],[N/2+8,8],[N/2-8,N-8]].forEach(([a,b])=>{x.fillStyle='#d0d0d0';x.beginPath();x.arc(a,b,3,0,TAU);x.fill()})}
  else if(kind==='candy'){for(let i=0;i<N;i+=16){x.fillStyle=(i/16)%2?'#a0a0a0':'#707070';x.save();x.translate(N/2,N/2);x.rotate(Math.PI/4);x.fillRect(-N,i-N,2*N,8);x.restore()}}
  else if(kind==='snow'){for(let k=0;k<900;k++){x.fillStyle=`rgba(255,255,255,${Math.random()*.5})`;x.beginPath();x.arc(Math.random()*N,Math.random()*N,Math.random()*2,0,TAU);x.fill()}}
  const t=new G.CanvasTexture(c);t.wrapS=t.wrapT=G.RepeatWrapping;TEXC[kind]=t;return t}
const SURF={toy:['lego',90,45,.09,.45],dunes:['sand',30,18,.05,.95],city:['metal',70,35,.05,.45],candy:['candy',50,25,.03,.55],frost:['snow',60,30,.03,.6]};
buildWorld=(f0=>function(D){const w=f0(D);try{const sf=SURF[w.b.id];if(sf&&w.terr){const t=surfTex(sf[0]).clone();t.needsUpdate=true;t.repeat.set(sf[1],sf[2]);const m=w.terr.material;m.bumpMap=t;m.bumpScale=sf[3];m.roughness=sf[4];if(sf[0]==='lego'||sf[0]==='metal')m.metalness=sf[0]==='metal'?.35:.05;m.needsUpdate=true}
  if(w.b.id==='city'&&!D.pocket)robotLife(w);if(w.b.id==='toy'&&!D.pocket)toyLife(w)}catch(e){console.warn(e)}return w})(buildWorld);
function gearGeo(r,teeth,th){const s=new G.Shape();for(let i=0;i<teeth*2;i++){const a0=i/(teeth*2)*TAU,a1=(i+1)/(teeth*2)*TAU,rr=i%2?r:r*1.18;if(i===0)s.moveTo(Math.cos(a0)*rr,Math.sin(a0)*rr);else s.lineTo(Math.cos(a0)*rr,Math.sin(a0)*rr);s.lineTo(Math.cos(a1)*rr,Math.sin(a1)*rr)}const h=new G.Path();h.absarc(0,0,r*.35,0,TAU,true);s.holes.push(h);return new G.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1})}
function robotLife(w){const r=rng(w.D.seed^0x6ea),T=w.T;w.gears=[];for(let i=0;i<9;i++){let d=null;for(let k=0;k<20&&!d;k++){const c=randDir(r);if(w.village&&c.angleTo(w.village)*w.R<8)continue;if(w.bsd&&c.angleTo(w.bsd)*w.R<14)continue;d=c}if(!d)continue;
    const rad=1.4+r()*2.2,g=new G.Group();const gm=new G.Mesh(gearGeo(rad,10+(r()*6|0),.5),mS(pick(r,['#c8d2e0','#ffd23a','#7ff8ff','#ff8fd8']),{metalness:.6,roughness:.3}));gm.position.z=-.25;g.add(gm);const hub=new G.Mesh(new G.CylinderGeometry(rad*.3,rad*.3,.8,20),mS('#2a2f45',{metalness:.6}));hub.rotation.x=Math.PI/2;g.add(hub);
    place(g,d,T.H(d)+rad*.55,randDir(r).cross(d).normalize());g.rotateY(Math.PI/2);w.group.add(g);w.gears.push({m:gm,sp:(r()-.5)*1.6})}
  w.pist=[];for(let i=0;i<6;i++){const d=randDir(r);if(w.village&&d.angleTo(w.village)*w.R<7)continue;const g=new G.Group();const base=new G.Mesh(new G.CylinderGeometry(.9,1,.6,20),mS('#3a4052',{metalness:.5}));base.position.y=.3;g.add(base);const rod=new G.Mesh(new G.CylinderGeometry(.3,.3,3,14),mS('#c8d2e0',{metalness:.8,roughness:.2}));g.add(rod);const cap=new G.Mesh(new G.CylinderGeometry(1.1,1.1,.35,24),mS('#ff5c9a',{metalness:.4}));g.add(cap);
    place(g,d,T.H(d));w.group.add(g);const col={p:d.clone().multiplyScalar(T.H(d)),d:d.clone(),r:1.05,h:1,top:1,rad:T.H(d)+1};w.colliders.push(col);w.pist.push({rod,cap,col,ph:r()*TAU,base:T.H(d)})}}
function toyLife(w){const r=rng(w.D.seed^0x70e),T=w.T;w.tops=[];for(let i=0;i<5;i++){const d=randDir(r);if(w.village&&d.angleTo(w.village)*w.R<6)continue;const g=new G.Group(),c1=pick(r,['#e8362c','#ffcf1a','#1f6fd8','#2fb34a']);const body=new G.Mesh(new G.ConeGeometry(1.1,1.4,24),mS(c1,{roughness:.3}));body.rotation.x=Math.PI;body.position.y=.9;g.add(body);const band=new G.Mesh(new G.CylinderGeometry(1.12,1.12,.25,24),mS('#ffffff',{roughness:.3}));band.position.y=1.5;g.add(band);const stem=new G.Mesh(new G.CylinderGeometry(.08,.08,.7,10),mS('#8a5a32'));stem.position.y=1.95;g.add(stem);
    place(g,d,T.H(d));w.group.add(g);w.tops.push({g,d:d.clone(),f:randDir(r).cross(d).normalize(),sp:1+r(),ph:r()*TAU})}}
function worldLifeStep(dt){const w=W;if(!w)return;(w.gears||[]).forEach(g=>g.m.rotation.z+=dt*g.sp);(w.pist||[]).forEach(p=>{const k=(Math.sin(clock*1.3+p.ph)*.5+.5)*2.2;p.rod.position.y=.6+k*.5;p.cap.position.y=.6+k+.2;p.col.h=.6+k+.35;p.col.rad=p.base+p.col.h});
  (w.tops||[]).forEach(t=>{t.g.children[0].parent.rotation.y+=dt*8*t.sp;const nd=t.d.clone().applyAxisAngle(t.f.clone().cross(t.d).normalize(),dt*.03*t.sp);t.d.copy(nd).normalize();t.g.position.copy(t.d).multiplyScalar(Math.max(w.T.H(t.d),w.T.seaR));const q=new G.Quaternion();basisQ(t.d,t.f,q);t.g.quaternion.copy(q);t.g.rotateY(clock*8*t.sp);t.g.rotateZ(Math.sin(clock*3+t.ph)*.08)})}
/* ---------- swimming: in deep water Pip paddles instead of walking on top of it ---------- */
let swimK=0;
poseOf=(f0=>function(dt){f0(dt);const p=PL;if(!p.al)return;const sw=p.surf==='water'&&!p.bike&&!p.uw&&p.grounded&&cine.k==='play';swimK=lerp(swimK,sw?1:0,damp(6,dt));if(swimK<.02)return;
  const up=p.pos.clone().normalize();player.position.addScaledVector(up,-.62*swimK);const al=p.al,t=clock,mv=Math.min(1,p.vel.length()/4);
  al.arms&&al.arms.forEach((a,i)=>{a.p.rotation.x=lerp(a.p.rotation.x,-2.2+Math.sin(t*7+i*Math.PI)*1.4*(.4+mv),swimK);a.p.rotation.z=lerp(a.p.rotation.z,a.s*.5,swimK)});al.B.rotation.x=lerp(al.B.rotation.x,.35*mv,swimK);
  if(Math.random()<dt*(3+mv*10))puff(p.pos.clone().addScaledVector(up,.1).addScaledVector(p.face,-.4),'#ffffff',1,1.2,.25,.5);if(Math.random()<dt*2)puff(p.pos.clone().addScaledVector(up,.4),'#bfeaff',1,.8,.15,.8);
  if(sw&&mv>.3&&Math.random()<dt*1.5)tone(500+Math.random()*300,200,.12,.015,'sine')})(poseOf);
/* ===================== v8: a proper third-person mobile camera ===================== */
/* smoothed orbit input, vertical lag on jumps, look-ahead, collision pull-in, boss framing, speed FOV */
const CAM={tg:new V3(),vh:0,d:9,init:false,c:0,la:new V3(),fov:62,bl:0};
camFollow=function(){const p=PL,w=W,up=_up.copy(p.pos).normalize(),R=w.R,pv=smooth(15,R*2.1,p.dist);const dt=clamp(clock-CAM.c,0,.1);CAM.c=clock;
  const gp=player.position,gr=p.uw?w.T.H(up):Math.max(w.T.H(up),w.T.seaR),alt=Math.max(0,gp.length()-gr);
  if(!CAM.init||CAM.tg.distanceTo(gp)>10){CAM.vh=alt;CAM.init=true;CAM.d=p.dist}CAM.tg.copy(gp);
  const vhT=(p.grounded||alt<1.4||p.vr<-7||p.jetOn||p.bike)?alt:Math.min(alt,Math.max(CAM.vh,alt-2.2));CAM.vh=lerp(CAM.vh,vhT,damp(p.grounded?9:(p.vr<-7?7:2.2),dt));
  const hv=p.vel.clone().addScaledVector(up,-p.vel.dot(up));const la=hv.multiplyScalar(.11);if(la.length()>1.4)la.setLength(1.4);CAM.la.lerp(la,damp(2.5,dt));
  const manual=performance.now()-(p.lastLook||0)<1600||look||drag;
  // keep the boss in frame during a fight
  const b=w.boss;if(b&&b.live&&!manual&&pv<.3){const bd=b.g.position.distanceTo(p.pos);if(bd<32){const want=toward(up,b.g.position.clone().normalize()),a=Math.atan2(_t.crossVectors(p.camF,want).dot(up),p.camF.dot(want));p.camF.applyAxisAngle(up,a*Math.min(1,dt*1.6))}}
  if(!manual&&hv.length()>2&&!p.bike&&pv<.3)p.pitch=lerp(p.pitch,.3,damp(.7,dt));
  CAM.bl=lerp(CAM.bl,b&&b.live?2.5:0,damp(1.5,dt));
  const pitch=lerp(p.pitch+(p.bike?.06:0),1.32,pv),dist=p.dist+(pv<.3?CAM.bl+(p.bike?1.2:0):0);
  _tg.copy(up).multiplyScalar(gr+CAM.vh+1.25).addScaledVector(CAM.la,1-pv);
  const dir=_n.copy(p.camF).multiplyScalar(-Math.cos(pitch)).addScaledVector(up,Math.sin(pitch)).normalize();
  // collision: march from Pip toward the camera; stop just before terrain, props, islands or the ship
  let allow=1;CAM.why='';if(pv<.5){const near=w.colliders.filter(c=>!c.dead&&c.r>.45&&c.p.distanceTo(gp)<dist+4),isl=(w.islands||[]).filter(i=>!i.stair),sh=w.ship&&w.ship.g.position.clone().addScaledVector(w.ship.dir,1.4),q=new V3(),rr=new V3();
    for(let i=1;i<=12;i++){const f=i/12;q.copy(_tg).addScaledVector(dir,dist*f);const qd=q.clone().normalize(),qa=q.length();let hit=qa<(p.uw?w.T.H(qd):Math.max(w.T.H(qd),w.T.seaR))+.45;if(hit)CAM.why='t'+i;
      if(!hit)for(const c of near){const al=_r.subVectors(q,c.p).dot(c.d);if(al<-.3||al>c.h+.4)continue;rr.copy(_r).addScaledVector(c.d,-al);if(rr.length()<c.r+.35){hit=true;CAM.why='c'+i+':'+c.r.toFixed(1);break}}
      if(!hit)for(const is of isl){const a=q.dot(is.dir);if(a<=0)continue;const top=(is.top||is.base)+.9,bot=(is.top||is.base)-.6-is.rad*1.7;if(qa>bot-.4&&qa<top&&rr.copy(q).addScaledVector(is.dir,-a).length()<is.rad*1.2+.5){hit=true;CAM.why='i'+i;break}}
      if(!hit&&sh&&q.distanceTo(sh)<3.6){hit=true;CAM.why='s'+i}
      if(hit){allow=Math.max(.15,f-.1);break}}}
  const want=dist*allow;CAM.d=lerp(CAM.d,want,want<CAM.d?damp(22,dt):damp(2.2,dt));if(pv>=.5)CAM.d=dist;
  CAM.lift=lerp(CAM.lift||0,pv<.5?Math.max(0,3.2-CAM.d)*.9:0,damp(6,dt));_cp.copy(_tg).addScaledVector(dir,Math.max(CAM.d,2.4)).addScaledVector(up,CAM.lift);if(p.uw&&pv<.3){const cdn=_cp.clone().normalize();if(w.T.H(cdn)<w.T.seaR-.6&&_cp.length()>w.T.seaR-.35)_cp.setLength(w.T.seaR-.35)}_lk.copy(_tg).multiplyScalar(1-pv);
  if(p.shake>0){_cp.x+=(Math.random()-.5)*p.shake;_cp.y+=(Math.random()-.5)*p.shake;_cp.z+=(Math.random()-.5)*p.shake}
  const spd=hv.length(),fv=62+Math.min(9,Math.max(0,spd-6)*.6)*(pv<.3?1:0)+(p.dashT>0?4:0);if(!(w.mg&&w.mg.runner)){CAM.fov=lerp(CAM.fov,fv,damp(3,dt));if(Math.abs(camera.fov-CAM.fov)>.05){camera.fov=CAM.fov;camera.updateProjectionMatrix()}}
  PL.camUpT=_n.copy(up).lerp(p.camF,smooth(.15,.8,pv)).normalize().clone();return pv};
