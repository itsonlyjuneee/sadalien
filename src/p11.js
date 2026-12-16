/* ---------- state ---------- */
let clock=0,last=performance.now(),cine={k:'menu',t:0},menuA=0,drag=null,joy=null,look=null,pinch=null,bubN=null,bubT='',cardT=0,lastPrompt=null,lastAct='',codexOpen=false,menuTab='me',PAUSED=false;
const inp={x:0,y:0,yaw:0,pitch:0,run:false,jumpPress:false,jumpHeld:false,tj:false,act:false,dash:false,fire:false,fireHeld:false,fireAuto:false,stomp:false,touchMag:0},keys={},gpPrev=[],WARD={yaw:0,d:3.4};
const TQ=[];function later(t,fn){TQ.push({t,fn})}
function tqStep(dt){for(let i=TQ.length-1;i>=0;i--){const q=TQ[i];q.t-=dt;if(q.t<=0){TQ.splice(i,1);try{q.fn()}catch(e){console.error(e)}}}}
/* ---------- tunnel / space scene ---------- */
tunScene=new G.Scene();tunCam=new G.PerspectiveCamera(70,innerWidth/innerHeight,.1,800);tunScene.add(tunCam);tunScene.fog=new G.Fog('#000000',60,300);
tunScene.add(new G.AmbientLight('#ffffff',.32));const tunL=new G.DirectionalLight('#ffffff',.65);tunL.position.set(2,4,3);tunScene.add(tunL);const tunP=new G.PointLight('#ffffff',.7,30);tunP.position.set(0,0,-6);tunScene.add(tunP);
const TUN={N:700,rings:[],al:null,planet:null,ship:null,star:null};{const g=new G.BufferGeometry(),p=new Float32Array(TUN.N*6),c=new Float32Array(TUN.N*6);for(let i=0;i<TUN.N;i++){const a=Math.random()*TAU,r=3+Math.random()*14,z=-Math.random()*300,l=3+Math.random()*9;p.set([Math.cos(a)*r,Math.sin(a)*r,z,Math.cos(a)*r,Math.sin(a)*r,z-l],i*6)}
  g.setAttribute('position',new G.BufferAttribute(p,3));g.setAttribute('color',new G.BufferAttribute(c,3));TUN.lines=new G.LineSegments(g,new G.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.9,blending:G.AdditiveBlending,depthWrite:false}));TUN.lines.frustumCulled=false;tunScene.add(TUN.lines);
  for(let k=0;k<16;k++){const m=new G.Mesh(tor(11,.12,6,64),new G.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.5,blending:G.AdditiveBlending,depthWrite:false}));m.position.z=-k*20;tunScene.add(m);TUN.rings.push(m)}
  TUN.core=glowSprite('#ffffff',60,.9);TUN.core.position.z=-280;tunScene.add(TUN.core);
  const sg=new G.BufferGeometry(),sp=new Float32Array(1200*3);for(let i=0;i<1200;i++){const d=randDir(Math.random).multiplyScalar(300+Math.random()*200);sp.set([d.x,d.y,d.z],i*3)}sg.setAttribute('position',new G.BufferAttribute(sp,3));TUN.stars=new G.Points(sg,new G.PointsMaterial({color:'#ffffff',size:1.6,sizeAttenuation:false,transparent:true,opacity:.9,depthWrite:false,fog:false}));TUN.stars.frustumCulled=false;tunScene.add(TUN.stars)}
function tunSetup(cols,dest,mode){const c=TUN.lines.geometry.attributes.color,t=new G.Color();for(let i=0;i<TUN.N;i++){t.set(cols[i%cols.length]).offsetHSL(0,0,(Math.random()-.3)*.2);for(let j=0;j<2;j++){c.array[i*6+j*3]=t.r*(j?.15:1);c.array[i*6+j*3+1]=t.g*(j?.15:1);c.array[i*6+j*3+2]=t.b*(j?.15:1)}}c.needsUpdate=true;
  TUN.mode=mode||'dive';const space=TUN.mode==='space'||TUN.mode==='prologue';TUN.rings.forEach((r,i)=>{r.material.color.set(cols[i%cols.length]);r.visible=!space});TUN.core.material.color.set(cols[0]);TUN.core.visible=!space;tunScene.background=new G.Color(space?'#05060f':cols[0]).multiplyScalar(space?1:.07);tunP.color.set(cols[0]);TUN.lines.material.opacity=space?.35:.9;TUN.stars.visible=space;
  if(TUN.al){tunScene.remove(TUN.al.g);disposeObj(TUN.al.g);TUN.al=null}if(TUN.ship){tunScene.remove(TUN.ship.g);TUN.ship=null}
  if(TUN.mode==='prologue'){TUN.ship=shipModel(new Set([0,1,2,3,4,5,6,7]));tunScene.add(TUN.ship.g);TUN.ship.g.scale.setScalar(.8)}
  else{TUN.al=buildAlien(S.look,true);TUN.al.g.rotation.y=Math.PI;tunScene.add(TUN.al.g);TUN.al.arms.forEach(a=>{a.p.rotation.z=a.s*1.2;a.p.rotation.x=-.4})}
  if(!TUN.star){TUN.star=new G.Group();TUN.star.add(glowSprite('#fff3b0',3,1),glowSprite('#ffd23a',8,.4));const tr=glowSprite('#fff3b0',1.2,.5);TUN.star.add(tr);tunScene.add(TUN.star)}TUN.star.visible=false;
  if(TUN.planet){tunScene.remove(TUN.planet);disposeObj(TUN.planet);TUN.planet=null}if(dest){TUN.planet=previewPlanet(dest,6);TUN.planet.visible=false;tunScene.add(TUN.planet)}}
function tunStep(dt,sp,c){const p=TUN.lines.geometry.attributes.position.array;for(let i=0;i<TUN.N;i++){const j=i*6;p[j+2]+=sp*dt;p[j+5]+=sp*dt;if(p[j+2]>4){const l=p[j+2]-p[j+5];p[j+2]=-300;p[j+5]=-300-l}}TUN.lines.geometry.attributes.position.needsUpdate=true;
  TUN.rings.forEach(r=>{r.position.z+=sp*dt*.8;if(r.position.z>5)r.position.z-=320;r.rotation.z+=dt*.3});const t=c.t,a=t*.35+.6;
  let look=new V3(0,.8,0);
  if(TUN.al){const al=TUN.al;al.g.position.set(Math.sin(t*1.3)*.3,Math.sin(t*2)*.25,0);al.g.rotation.z=Math.sin(t*.9)*.25;al.B.rotation.x=-.5;alienMood(al,c.mood==null?1:c.mood,dt,t);look.copy(al.g.position).add(new V3(0,.8,0))}
  if(TUN.ship){const s=TUN.ship.g;s.position.set(Math.sin(t*.8)*.6,Math.sin(t*1.1)*.3,0);s.rotation.set(-.15,Math.PI+Math.sin(t*.5)*.2,Math.sin(t*.7)*.15+(c.storm?Math.sin(t*9)*.2:0));look.copy(s.position)}
  if(c.star!==undefined){const k=c.star;TUN.star.visible=k>0&&k<1;TUN.star.position.set(lerp(-30,30,k),lerp(14,-6,k),lerp(-60,-20,k))}
  if(c.storm){tunScene.background.setRGB(.05+Math.random()*(Math.random()<.04?.5:0),.02,.08)}
  const pe=c.dur-3.6;if(TUN.planet&&t>pe){const f=clamp((t-pe)/3.4,0,1);TUN.planet.visible=true;TUN.planet.position.set(0,-1,-90+f*82);TUN.planet.rotation.y+=dt*.4;look.lerp(TUN.planet.position,smooth(0,.6,f))}
  const d=TUN.ship?8:3.4;tunCam.position.set(Math.sin(a)*d,1.2+Math.sin(t*.7)*.5,Math.cos(a)*d+1.5);tunCam.lookAt(look);tunCam.rotation.z+=Math.sin(t*.5)*.1}
/* ---------- captions + cinema ---------- */
const cap=(t,who)=>{const c=$('cap');if(!t){c.classList.remove('on');return}c.innerHTML=(who?`<small>${who}</small>`:'')+t;c.classList.remove('on');void c.offsetWidth;c.classList.add('on')};
const cinOn=on=>{document.body.classList.toggle('cin',on);if(!on){cap('');$('ctitle').classList.remove('on')}};
function tunnel(cols,lines,then,dur,dest,mode){cine={k:'tunnel',t:0,dur:dur||4,then,lines,li:-1,mode};tunSetup(cols,dest,mode);cinOn(true);showUI(false);if(mode!=='prologue')SFX.warp&&SFX.warp();SFX.dive();buzz([20,40,20,40,20,80])}
function nextWorldLines(ci,how){const C=CAMP[ci];return[how,`${C.name}`]}
function goNext(){const ex=W.exit,ci=W.D.ci,nx=ci+1,C=CAMP[nx];S.ch=nx;S.maxCh=Math.max(S.maxCh,nx);save();const first=!S.story['w'+nx];
  const lines=ex.type==='dive'?['Down into the Engine…','…into the world inside it.',C.name]:ex.type==='sling'?['Wheeeee!','Across the sky to the next world…',C.name]:['Up the rainbow…','…and across to a new world.',C.name];
  tunnel(ex.type==='dive'?[ex.acc,'#ffffff',W.C.glow]:['#ffffff','#bfe8ff',ex.acc],lines,()=>{loadWorld(nx,{});arrive({first})},first?7:5,describeCamp(nx),ex.type==='dive'?'dive':'space')}
function startExit(){const ex=W.exit;if(!ex||!ex.awake||cine.k!=='play')return;PL.bike=false;showUI(false);
  if(ex.type==='dive'){cine={k:'dive',t:0,from:camera.position.clone(),to:ex.orbP.clone()};SFX.dive();buzz([20,30,40,30,80])}
  else if(ex.type==='sling'){cine={k:'sling',t:0};cinOn(true);SFX.sling()}else{cine={k:'bridgeX',t:0};cinOn(true);SFX.bridge()}}
function travelTo(ci){if(cine.k!=='play')return;closeMenu();cine={k:'lift',t:0,then:()=>{const C=CAMP[ci];tunnel([BIOMES.find(b=>b.id===C.b).glow,'#ffd36b','#ffffff'],['The chrono compass spins…',C.name],()=>{S.ch=ci;loadWorld(ci,{ship:true});arrive({ship:true})},5,describeCamp(ci),'space')}};showUI(false);PL.bike=false}
function loadHome(){if(W){scene.remove(W.group);disposeObj(W.group)}clearDebris();clearGems();W=buildWorld(homeD());placePlayer({ship:true});[PL.al.bulbMat.color,PL.light.color].forEach(c=>c.set(W.C.glow));if(A.c)worldAudio(W.D);setHUD()}
function startPartCine(idx){const o=partMesh(idx);o.scale.setScalar(.9);player.add(o);o.position.set(0,2.4,0);cine={k:'part',t:0,idx,o,a0:Math.atan2(PL.camF.x,PL.camF.z)};cinOn(true);showUI(false);PL.bike=false;
  cap(`${PARTS[idx].n} recovered! ${S.parts.length} of 8`,'Bloop');bloopTalk()}
function faint(){PL.dead=true;S.faints++;cine={k:'faint',t:0};$('black').style.opacity=1;showUI(false);PL.bike=false;SFX.faint()}
function bloopTalk(){if(bloop){bloop.talkT=1.6;voice({civ:{voice:{f:980,w:'square',q:2800}}},1,.6,5)}}
/* scripted scenes: a list of shots, each with a camera, a caption and a speaker */
function cutFade(){const b=$('black');b.style.transition='none';b.style.opacity=1;void b.offsetWidth;b.style.transition='opacity .5s ease';b.style.opacity=0}
function scene_(shots,then){cine={k:'story',t:0,shots,i:-1,then};cinOn(true);showUI(false);PL.bike=false}
const CAMS={
  orbit:(o)=>(t,dt)=>{const up=o.c.clone().normalize(),x=new V3(),z=new V3();tangent(up,x,z);const a=(o.a||0)+t*(o.s||.12);return{pos:up.clone().multiplyScalar(o.r).addScaledVector(x,Math.cos(a)*o.w).addScaledVector(z,Math.sin(a)*o.w),look:o.look||new V3(),up:o.tanUp?x.clone().multiplyScalar(-Math.sin(a)).addScaledVector(z,Math.cos(a)).normalize():up.clone(),upLock:o.upLock}},
  over:(o)=>{const f0=o.f||toward(o.c.clone().normalize(),randDir(Math.random));return(t,dt)=>{const up=o.c.clone().normalize(),f=f0,k=t/(o.d||4);const d=offDir(up,0,0).addScaledVector(f,lerp(-o.span,o.span,k)/W.R).normalize();return{pos:d.clone().multiplyScalar(W.R+o.h),look:d.clone().addScaledVector(f,6/W.R).normalize().multiplyScalar(W.R+o.h*.3),up:d}}},
  two:(o)=>(t)=>{const a=o.a.clone(),b=o.b.clone(),mid=a.clone().lerp(b,.5),up=mid.clone().normalize(),ab=_t.subVectors(b,a).normalize(),side=new V3().crossVectors(ab,up).normalize();return{pos:mid.clone().addScaledVector(side,(o.dist||4.2)+t*.15).addScaledVector(up,1.4),look:mid.clone().addScaledVector(up,1),up}},
  close:(o)=>(t)=>{const p=o.p(),up=p.clone().normalize(),f=o.f?o.f():PL.face;return{pos:p.clone().addScaledVector(f,o.d||2.4).addScaledVector(up,o.h||1.2).addScaledVector(new V3().crossVectors(f,up).normalize(),o.s||.6),look:p.clone().addScaledVector(up,o.lh||1),up,fov:o.fov}},
  at:(o)=>()=>o};
function shotsArrival(ci){const w=W,C=CAMP[ci],up=w.village,chief=w.inh.find(n=>n.elder),SW=STORYW[ci],sh=[];
  sh.push({d:4,cam:CAMS.orbit({c:up,r:w.R*2.3,w:w.R*1.2,s:.1}),title:[`Chapter ${ci+1}`,C.name,C.folk?`Home of the ${C.folk}`:'The very bottom'],sfx:()=>SFX.awake()});
  if(chief){sh.push({d:4,cam:CAMS.over({c:up,h:6,span:9,d:4}),cap:SW[0],who:`Chief of the ${C.folk}`,on:()=>{voice(w.D,.8,1,6);chief.cheer=2}});
    sh.push({d:4.2,cam:CAMS.two({a:PL.pos.clone(),b:chief.m.position.clone()}),cap:SW[1],who:`Chief of the ${C.folk}`,on:()=>{voice(w.D,.8,1,7);chief.face=toward(chief.dir,PL.pos.clone().normalize())}})}
  else sh.push({d:4,cam:CAMS.orbit({c:w.bsd||up,r:w.R*1.7,w:w.R*.8,s:.15}),cap:SW[0],who:'Bloop',on:bloopTalk});
  sh.push({d:3.8,cam:CAMS.close({p:()=>bloop?bloop.pos.clone().addScaledVector(PL.pos.clone().normalize(),-1.2):PL.pos,d:2.2,h:1.3,s:.4,lh:1.2}),cap:SW[2],who:'Bloop',on:bloopTalk});return sh}
const STORYW=[
 ['A sky-kid! Welcome to Grass World!','Our old friend Big Grumpy got all gloomy… and now he\'s sitting on your shiny ship part.','Captain, grab 5 sparks to break the Gloom Seal around him!'],
 ['Welcome to Toy World! Everything here runs on wind-up keys.','Mister Wind-Up was our biggest toy. Now he only stomps. Please wind him down!','Six sparks will crack his seal. Let\'s go!'],
 ['Sand World! Hot sand, cool people.','Chompy the sandworm used to give us rides. Now he gobbles everything shiny.','Sparks first, then Chompy. Keep your feet moving!'],
 ['Welcome to Candy World. Please don\'t lick the ground. We tried.','Queen Jelly floats over our town, crying gloom-jelly all day.','Six sparks to open her seal, Captain!'],
 ['Ocean World! Mostly water, a little land, lots of splashing.','Last night a crying star sank through our sea. And Captain Pinch grabbed your ship part.','A crying star? Captain… that\'s the star you chased!'],
 ['BEEP BOOP. Welcome to Robot City.','Our mayor-bot Clank caught a gloom virus. He\'s been stomping the streets.','Seven sparks. Then we reboot that bot!'],
 ['Brrr! Welcome to Ice World.','Frosty the sky-ray froze our sky. The crying star went by… it left a trail of frozen tears.','We\'re getting close, Captain. I can feel it.'],
 ['Lava World. It\'s a little warm.','Old Smokey woke up crying smoke. Something very sad is down below us.','Last ship part, Captain. Then… the bottom of everything.'],
 ['Gloom World. The very bottom of everything.','Captain… the crying star is here. All the gloom is coming from it.','Six sparks to break the last seal. You can do this.']];
const TAUNT={grumpy:'Hrmph! This shiny thing is MINE. Go away!',windup:'TICK. TOCK. TIME TO STOMP.',chompy:'Chomp chomp! You look crunchy!',jelly:'Leave me alone with my sad jelly!',crab:'Pinch pinch! Finders keepers!',clank:'INTRUDER DETECTED. STOMP MODE: ON.',frostray:'The sky is cold. EVERYTHING should be cold!',smokey:'Who woke me?! GRRRRUMBLE!',heart:'…go away… everyone always goes away…'};
function startIntro(){if(A.c)setMusic('menu');cine={k:'tunnel',t:0,dur:14,lines:null,li:-1,mode:'prologue',pro:1,then:()=>{crashIntro()}};tunSetup(['#bfe8ff','#ffffff','#ffd6f5'],null,'prologue');cinOn(true);showUI(false);SFX.dive()}
function crashIntro(){const w=W,s=w.ship;cine={k:'intro',t:0,stage:-1};w.sunAx=null;cinOn(true);showUI(false);s.fly=true;player.visible=false;if(bloop)bloop.hide=true;
  const sp=s.g.position.clone(),up=sp.clone().normalize();cine.from=sp.clone().normalize().multiplyScalar(w.R+70).addScaledVector(toward(up,w.village).negate(),80);cine.pad=sp;cine.padQ=s.g.quaternion.clone()}
function finishIntro(){$('flash').style.opacity=0;$('black').style.opacity=0;const c=cine,s=W.ship;if(c.pad){s.fly=false;s.g.position.copy(c.pad);s.g.quaternion.copy(c.padQ)}player.visible=true;if(bloop)bloop.hide=false;S.intro=true;save();S.story.w0=1;if(A.c)worldAudio(W.D);
  scene_(shotsArrival(0).slice(1),()=>{endStory();later(.6,()=>tutorialStart())})}
function endStory(){cinOn(false);cine={k:'play',t:0};showUI(true);hearts();window.__mood=null}
function skipCine(){const c=cine;if(c.k==='tunnel'){if(c.pro){c.t=c.dur}else c.t=Math.max(c.t,c.dur-.5)}else if(c.k==='intro')finishIntro();else if(c.k==='story'){c.i=c.shots.length;c.t=99}else if(c.k==='boss')c.t=Math.max(c.t,4.5);else if(c.k==='part')c.t=Math.max(c.t,4);else if(c.k==='cured')c.t=Math.max(c.t,9);else if(c.k==='seal')c.t=Math.max(c.t,4.4)}
function startSealCine(){const w=W;cine={k:'seal',t:0};cinOn(true);showUI(false);PL.bike=false;SFX.awake()}
function startCureCine(){cine={k:'cured',t:0};cinOn(true);showUI(false);PL.bike=false;SFX.roar(.8)}
function cineStep(dt){
  const c=cine,fl=$('flash').style;c.t+=dt;{const fo=parseFloat(fl.opacity)||0;if(fo>0)fl.opacity=Math.max(0,Math.min(1,fo)-dt*1.4)}
  if(c.k==='tunnel'){const f=c.t/c.dur;
    if(c.pro){const t=c.t;const li=t<.4?-1:t<5?0:t<9.5?1:2;if(li!==c.li){c.li=li;if(li>=0)cap(STORY0[li])}c.star=t>5&&t<9?(t-5)/4:-1;c.storm=t>10;if(c.storm&&Math.random()<dt*3){SFX.zapB();fl.opacity=.4}
      tunStep(dt,lerp(40,c.storm?260:90,smooth(0,c.dur,t)),c);if(!c.storm)fl.opacity=f<.04?1-f/.04:0;else fl.opacity=Math.max(0,(parseFloat(fl.opacity)||0)-dt*3)+(f>.95?(f-.95)/.05:0);if(c.t>=c.dur){fl.opacity=1;cap('');c.then()}return'tun'}
    const li=c.lines?Math.min(c.lines.length-1,Math.floor(f*c.lines.length*1.08)):-1;if(li!==c.li){c.li=li;if(li>=0)cap(c.lines[li])}
    tunStep(dt,lerp(c.mode==='space'?50:60,c.mode==='space'?160:220,Math.sin(Math.min(1,f)*Math.PI)),c);fl.opacity=f<.06?1-f/.06:f>.94?(f-.94)/.06:0;if(grade)grade.uniforms.warp.value=Math.sin(f*Math.PI)*.3;
    if(c.t>=c.dur){if(grade)grade.uniforms.warp.value=0;cap('');const then=c.then;then()}return 'tun'}
  if(c.k==='dive'){const e=ease(Math.min(1,c.t/1.5));camera.position.lerpVectors(c.from,c.to,e*.985);camera.lookAt(c.to);camera.fov=62+e*70;camera.updateProjectionMatrix();fl.opacity=smooth(.55,1,c.t/1.5);if(c.t>=1.5){camera.fov=62;camera.updateProjectionMatrix();goNext()}return}
  if(c.k==='warp'){const e=ease(Math.min(1,c.t/1.2));camera.position.lerpVectors(c.from,c.to,e*.95);camera.lookAt(c.to);camera.fov=62+e*50;camera.updateProjectionMatrix();fl.style&&0;$('flash').style.setProperty('--fc','#ff6fd8');fl.opacity=smooth(.5,1,c.t/1.2);if(grade)grade.uniforms.warp.value=e*.4;
    if(c.t>=1.3){camera.fov=62;camera.updateProjectionMatrix();if(grade)grade.uniforms.warp.value=0;startPocket()}return}
  if(c.k==='sling'){const ex=W.exit,up=ex.dir,f=toward(up,W.village).negate(),t=c.t;const cupW=ex.g.localToWorld(ex.cup.position.clone());
    if(t<1){PL.pos.lerp(cupW,damp(6,dt));player.position.copy(PL.pos)}else if(t<2.4){ex.pull=Math.min(1,(t-1)/1.2);PL.pos.copy(ex.g.localToWorld(ex.cup.position.clone()));player.position.copy(PL.pos);if(Math.random()<dt*4)tone(200+t*200,260+t*200,.1,.03,'triangle')}
    else{if(!c.go){c.go=1;ex.pull=0;SFX.sling();buzz([30,60]);c.p0=PL.pos.clone()}const k=t-2.4;PL.pos.copy(c.p0).addScaledVector(up,k*k*0+k*22).addScaledVector(ex.g.getWorldDirection(new V3()).negate(),k*6);player.position.copy(PL.pos);player.rotation.z+=dt*8}
    _cp.copy(ex.g.position).addScaledVector(up,4+Math.min(10,Math.max(0,t-2.4)*8)).addScaledVector(new V3().crossVectors(up,f).normalize(),9);camera.position.lerp(_cp,damp(3,dt));camera.up.copy(up);camera.lookAt(t<2.4?ex.g.position.clone().addScaledVector(up,4):PL.pos);fl.opacity=smooth(3.2,4,t);
    if(t>=4){player.rotation.set(0,0,0);goNext()}return}
  if(c.k==='bridgeX'){const ex=W.exit,up=ex.dir,t=c.t;ex.glow=1;const tube=ex.arc.children[2],pts=tube.geometry.parameters.path;const k=clamp((t-.6)/3.4,0,1),pl=pts.getPoint(k*.55);const wp=ex.g.localToWorld(pl.clone().add(new V3(0,.2,0)));
    if(t>.6){PL.pos.copy(wp);player.position.copy(wp);PL.phase+=dt*8;const nx=ex.g.localToWorld(pts.getPoint(Math.min(1,k*.55+.02)).clone());basisQ(up,_t.subVectors(nx,wp).normalize(),player.quaternion)}
    _cp.copy(PL.pos).addScaledVector(up,3).addScaledVector(ex.g.getWorldDirection(new V3()),6);camera.position.lerp(_cp,damp(3,dt));camera.up.copy(up);camera.lookAt(PL.pos);if(Math.random()<dt*20)puff(PL.pos,['#ff5c7a','#ffe066','#5fb8ff'][(Math.random()*3)|0],1,1,.4,.6);fl.opacity=smooth(3.4,4.2,t);
    if(t>=4.2)goNext();return}
  if(c.k==='lift'){const s=W.ship,up=s.dir;player.visible=c.t<.6;if(c.t<.6&&c.t+dt>=.6)puff(PL.pos,W.C.glow,14,3,.5,.5);s.fly=true;s.g.position.copy(up).multiplyScalar(s.h+Math.max(0,c.t-.7)**2*14);s.g.rotateY(dt*c.t*2);
    _cp.copy(up).multiplyScalar(s.h+6+c.t*4).addScaledVector(toward(up,W.village),-12);camera.position.lerp(_cp,damp(3,dt));camera.up.copy(up);camera.lookAt(s.g.position);fl.opacity=smooth(1.9,2.6,c.t);if(c.t>=2.6){s.fly=false;const t=c.then;t()}return}
  if(c.k==='arrive'){const up=PL.pos.clone().normalize(),e=ease(Math.min(1,c.t/2.6));camFollow();camera.position.lerpVectors(c.from,_cp,e);camera.up.copy(up);camera.lookAt(_tg);fl.opacity=1-smooth(0,.4,c.t/2.6);
    if(c.ship&&W.ship){const s=W.ship;s.fly=c.t<2.3;s.g.position.copy(s.dir).multiplyScalar(s.h+Math.max(0,1-c.t/2.3)**2*40);player.visible=c.t>2.3;if(c.t>2.3&&c.t-dt<=2.3){puff(PL.pos,W.C.glow,14,3,.5,.5);SFX.land(8)}}
    if(c.t>=2.6){const info=c.info;fl.opacity=0;player.visible=true;if(W.ship){W.ship.fly=false;W.ship.g.position.copy(W.ship.dir).multiplyScalar(W.ship.h)}
      if(info.mg){cine={k:'play',t:0};showUI(true);hearts();return}
      if(info.first&&!W.D.pocket&&!W.D.home){S.story['w'+W.D.ci]=1;save();scene_(shotsArrival(W.D.ci),()=>{endStory();arrivalTips()})}else{cine={k:'play',t:0};showUI(true);hearts();arrivalTips()}}return}
  if(c.k==='story'){const sh=c.shots[c.i];if(!sh||c.t>=sh.d){c.i++;c.t=0;const n=c.shots[c.i];if(!n){$('ctitle').classList.remove('on');cap('');const th=c.then;th();return}
      if(n.title){$('ctitle').innerHTML=`<small>${n.title[0]}</small><b>${n.title[1]}</b><em>${n.title[2]||''}</em>`;$('ctitle').classList.add('on');cap('')}else{$('ctitle').classList.remove('on');cap(n.cap,n.who)}if(n.on)n.on();if(n.sfx)n.sfx();c.cam0=null;cutFade();return}
    const v=sh.cam(c.t,dt);if(!c.cam0){c.cam0=1;camera.position.copy(v.pos);camera.up.copy(v.up||PL.pos.clone().normalize())}camera.position.lerp(v.pos,damp(9,dt));camera.up.lerp(v.up||PL.pos.clone().normalize(),damp(6,dt)).normalize();camera.lookAt(v.look);if(v.fov&&camera.fov!==v.fov){camera.fov=v.fov;camera.updateProjectionMatrix()}if(sh.step)sh.step(c.t,dt);return}
  if(c.k==='part'){const up=PL.pos.clone().normalize(),a=c.a0+Math.PI+c.t*.8,x=new V3(),z=new V3();tangent(up,x,z);
    _cp.copy(PL.pos).addScaledVector(up,1.7).addScaledVector(x,Math.sin(a)*4.4).addScaledVector(z,Math.cos(a)*4.4);camera.position.lerp(_cp,damp(4,dt));camera.up.copy(up);camera.lookAt(_t.copy(PL.pos).addScaledVector(up,1.4));
    c.o.rotation.y+=dt*3;PL.al.arms.forEach(a2=>{a2.p.rotation.z=a2.s*2.6;a2.p.rotation.x=0});if(c.t>3)c.o.position.y+=dt*(c.t-3)*40;if(c.t<1.4&&Math.random()<dt*5){PL.sq=1.3;PL.vr=4}
    if(c.t>=4.2){player.remove(c.o);disposeObj(c.o);const ci=W.D.ci,R=BOSSR[ci]||{};if(W.exit)W.exit.awake=true;cinOn(false);cine={k:'play',t:0};showUI(true);
      const q=[];if(R.tech)q.push({tech:R.tech});if(R.wep)q.push({wep:R.wep});if(R.char)q.push({char:R.char});if(R.heart)q.push({heart:1});if(R.cos)q.push({cos:R.cos});q.forEach(r=>giveReward(r,true));
      later(.4,()=>{if(W.exit){scene_([{d:3.6,cam:CAMS.orbit({c:W.exit.dir,r:W.R+9,w:9,s:.2,look:W.exit.g.position.clone().addScaledVector(W.exit.dir,3)}),cap:W.exit.type==='dive'?'The Engine is awake! There\'s another world inside it.':W.exit.type==='sling'?'The giant slingshot is ready! Next stop: '+CAMP[ci+1].name+'.':'A rainbow bridge! It leads to '+CAMP[ci+1].name+'.',who:'Bloop',on:()=>{bloopTalk();SFX.awake()}}],()=>endStory())}})}return}
  if(c.k==='seal'){const w=W,s=w.seal,up=s.dir,t=c.t;_cp.copy(up).multiplyScalar(w.R+14).addScaledVector(toward(up,PL.pos.clone().normalize()),-12);camera.position.lerp(_cp,damp(2,dt));camera.up.copy(up);camera.lookAt(up.clone().multiplyScalar(w.R+2));
    if(t<1.6){s.g.material.uniforms&&0;s.g.scale.setScalar(1+Math.sin(t*30)*.01*t)}else if(!c.br){c.br=1;SFX.seal();buzz([40,30,80]);PL.shake=.6;const p=up.clone().multiplyScalar(w.R+5);for(let k=0;k<6;k++)puff(p.clone().add(_t.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(14)),'#c58bff',8,5,.8,1);spawnDebris(p,[new G.Color('#c58bff'),new G.Color('#ffffff')],30,10,1);s.g.visible=false;W.poi=W.poi.filter(x=>x.ic!=='lock');cap(`The Gloom Seal broke! ${BOSSD[W.D.boss].n} is waiting inside…`,'Bloop');bloopTalk()}
    if(t>=4.6){endStory();setHUD()}return}
  if(c.k==='boss'){const b=W.boss,bp=b.g.position,up=bp.clone().normalize(),k=smooth(0,1.5,c.t);_cp.copy(bp).addScaledVector(b.face,9-k*2).addScaledVector(up,2.5+b.hover*.5+Math.sin(c.t)*.3);
    camera.position.lerp(_cp,damp(2.5,dt));camera.up.copy(up);camera.lookAt(_t.copy(bp).addScaledVector(up,1.4));b.g.scale.setScalar(1+Math.sin(c.t*10)*.03*(c.t>1.2&&c.t<2.4?1:0));if(c.t>1.2&&c.t-dt<=1.2){PL.shake=.8;buzz([80,40,80]);cap(TAUNT[b.id],b.def.n)}
    if(b.m.lid)b.m.lid.rotation.x=lerp(b.m.lid.rotation.x,-.4,damp(3,dt));if(c.t>=4.8){cap('');endBossIntro()}return}
  if(c.k==='cured'){const b=c.b||(c.b=W.boss);if(!b){endStory();return}const bp=b.g.position,up=bp.clone().normalize(),a=c.t*.35;_cp.copy(bp).addScaledVector(up,4+b.m.hgt*.3).addScaledVector(b.face,Math.cos(a)*9).addScaledVector(_r.crossVectors(up,b.face).normalize(),Math.sin(a)*9);
    camera.position.lerp(_cp,damp(2,dt));camera.up.copy(up);camera.lookAt(bp.clone().addScaledVector(up,b.m.hgt*.4));
    if(c.t<3){b.g.position.addScaledVector(_t.set(Math.random()-.5,Math.random()-.5,Math.random()-.5),.12);if(Math.random()<dt*14){puff(bp.clone().addScaledVector(up,b.m.hgt*.6),'#2a1040',3,3,1,1.2);puff(bp.clone().addScaledVector(up,b.m.hgt),'#7a3aff',2,4,.7,1)}if(Math.random()<dt*4)SFX.bossHurt()}
    else if(!c.done){c.done=1;fl.opacity=.9;SFX.cured();bossReward();cap(BOSSD[W.friend.id].cure,BOSSD[W.friend.id].n);buzz([30,40,30])}
    if(c.done){fl.opacity=Math.max(0,parseFloat(fl.opacity)-dt*1.5);const g=W.friend.g,s=lerp(g.scale.x,.45,damp(2,dt));g.scale.setScalar(s);g.position.copy(W.friend.dir).multiplyScalar(W.T.H(W.friend.dir)+Math.abs(Math.sin(c.t*4))*.6)}
    if(c.t>=9.5){endStory();toast('Grab the ship part!');setHUD()}return}
  if(c.k==='faint'){if(c.t>.8&&!c.done){c.done=1;placePlayer({ship:true});PL.hp=maxHp();PL.dead=false;PL.inv=2;hearts();camera.position.copy(PL.pos).addScaledVector(PL.pos.clone().normalize(),8);if(W.boss&&W.boss.live){const b=W.boss;b.hp=Math.min(b.max,b.hp+b.max*.15);b.st='idle';b.t=2;b.dir.copy(b.home);updBossBar()}}
    camFollow();camera.position.lerp(_cp,damp(10,dt));camera.lookAt(_tg);if(c.t>1){$('black').style.opacity=0}if(c.t>1.6){cine={k:'play',t:0};showUI(true);toast('Pip fainted. Bloop zapped him back to the ship. Try again!')}return}
  if(c.k==='intro'){const s=W.ship,pad=c.pad,up=pad.clone().normalize(),t=c.t,vd=W.village;
    if(t<4){const f=smooth(.4,4,t),cp=c.from.clone().lerp(pad,f).addScaledVector(up,Math.sin(f*Math.PI)*12);s.g.position.copy(cp);s.g.rotation.z+=dt*3;if(Math.random()<dt*30){puff(cp,'#7d7f86',1,2,1.4,1.4);puff(cp,'#ff9a4a',1,2,.8,.5)}
      _cp.copy(up).multiplyScalar(W.R+16).addScaledVector(toward(up,vd),-18);camera.position.lerp(_cp,damp(2,dt));camera.up.copy(up);camera.lookAt(s.g.position);if(t>.2&&!c.c1){c.c1=1;cap('CRASH!')}}
    else{if(!c.hit){c.hit=1;s.g.position.copy(pad);s.g.quaternion.copy(c.padQ);s.g.rotateX(.22);SFX.boom();buzz([80,40,120]);PL.shake=1;puff(pad,'#ff9a4a',30,7,1,1);puff(pad,'#6d6f78',20,4,1.4,1.6)}
      if(t>5.2&&!player.visible){player.visible=true;PL.sq=1.4;puff(PL.pos,'#ffffff',12,3,.5,.5);SFX.land(6);window.__mood=0;cap('')}
      if(t>6.4&&bloop&&bloop.hide){bloop.hide=false;bloop.pos.copy(s.g.position).addScaledVector(up,2);SFX.boardOn();bloopTalk();cap('Beep! Captain Pip, you\'re okay! But our ship… is in eight pieces.','Bloop')}
      if(t>10.4&&!c.c3){c.c3=1;bloopTalk();cap('The pieces fell into worlds inside worlds. Let\'s find them all and fly home!','Bloop')}
      _cp.copy(PL.pos).addScaledVector(PL.face,3.6).addScaledVector(up,1.5).addScaledVector(_r.crossVectors(PL.face,up).normalize(),1.2);camera.position.lerp(_cp,damp(2.2,dt));camera.up.copy(up);camera.lookAt(_t.copy(PL.pos).addScaledVector(up,1.2))}
    PL.shake=Math.max(0,PL.shake-dt*1.5);if(t>=14.4)finishIntro();return}
  if(c.k==='finale'||c.k==='homecoming')return finaleStep(c,dt);
}
const STORY0=['This is Pip, the littlest star-catcher on planet Moonberry.','One night, a baby star fell out of the sky. It was crying.','Pip flew after it… right into a big, dark Gloom storm.'];
