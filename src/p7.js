
/* ---------- state + flow ---------- */
let clock=0,last=performance.now(),cine={k:'menu',t:0},menuA=0,drag=null,joy=null,look=null,bubN=null,bubT='',cardT=0,lastPrompt=null,lastAct='',codexOpen=false;
const inp={x:0,y:0,yaw:0,pitch:0,run:false,jumpPress:false,jumpHeld:false,tj:false,act:false,dash:false,touchMag:0},keys={},gpPrev=[];
function placePlayer(arr){
  const w=W;let d=null,f=null;
  for(let k=0;k<16&&!d;k++){let c;if(arr.core!==undefined&&w.cores[arr.core]){const co=w.cores[arr.core];c=offDir(co.dir,k*.8+Math.random()*.3,4.3/w.R);f=toward(c,co.dir)}else{c=offDir(w.village,k*.8+Math.random()*.3,7.5/w.R);f=toward(c,w.village)}
    const pc=c.clone().multiplyScalar(w.T.H(c));if((w.T.H(c)>w.T.seaR+.1||k===15)&&w.colliders.every(o=>o.p.distanceTo(pc)>o.r+.8))d=c}
  if(!d){d=w.village.clone();f=new V3();tangent(d,_x,f)}
  PL.pos.copy(d).multiplyScalar(Math.max(w.T.H(d),w.T.seaR)+(arr.drop?14:.05));PL.vel.set(0,0,0);PL.vr=0;PL.grounded=false;PL.face.copy(f);PL.camF.copy(f);PL.pitch=.32;PL.lastSafe.copy(d);
  player.position.copy(PL.pos);basisQ(d,f,player.quaternion);w.sunAx=null;
}
function loadWorld(path,arr){
  if(W){scene.remove(W.group);disposeObj(W.group);[W.mStd,W.mEmi,W.mGlow].forEach(m=>m.dispose())}
  FX.forEach(f=>{f.life=0;f.s.visible=false});
  W=buildWorld(path);S.path=path.slice();
  const first=!S.visited[W.key],nb=!S.biomes[W.b.id];S.visited[W.key]=W.D.name;S.biomes[W.b.id]=1;S.deep=Math.max(S.deep,W.D.depth);
  W.cores.forEach(c=>{c.awake=W.got>=W.need;c.glow=c.awake?1:0});
  placePlayer(arr||{});
  [PL.bulbMat.color,PL.bulbGlow.material.color,PL.light.color].forEach(c=>c.set(W.C.glow));
  if(A.c)ambient(W.D);setHUD();save();
  return{first,nb};
}
function arrive(info){
  const up=PL.pos.clone().normalize();
  cine={k:'arrive',t:0,from:up.clone().multiplyScalar(W.R*3.4).addScaledVector(PL.camF,-W.R*1.2),info};
  camera.position.copy(cine.from);camera.up.copy(up);camera.fov=62;camera.updateProjectionMatrix();
  SFX.arrive();buzz(60);showCard(info);
}
function startDive(c){if(cine.k!=='play')return;cine={k:'dive',t:0,from:camera.position.clone(),to:c.orbP.clone(),c};$('flash').style.setProperty('--fc',c.acc);SFX.dive();buzz([20,30,40,30,80,30,160]);showUI(false);S.dives++}
function doDive(c){const np=c.ouro?[]:W.path.concat([c.i]),info=loadWorld(np,{drop:true});if(c.ouro){S.ouro=true;info.ouro=true}arrive(info)}
function ascend(){
  if(cine.k!=='play'||codexOpen)return;
  if(!W.path.length){toast(S.ouro?'Above the root is the deepest world. You have seen how it loops.':'Nothing above the root world. Nothing you can reach, anyway.');SFX.ui();return}
  cine={k:'up',t:0};$('flash').style.setProperty('--fc',W.PD.b.glow);SFX.up();buzz([60,40,30]);showUI(false);
}
function doAscend(){const idx=W.path[W.path.length-1];arrive(loadWorld(W.path.slice(0,-1),{core:idx}))}
function arrivalToasts(info){
  if(!S.tut){S.tut=1;toast('Gather the gold <b>sparks</b>. Half of them wake this world’s Engine.');setTimeout(()=>toast('Wake the Engine, then step inside it.'),4200)}
  if(info.nb&&W.D.depth>0)toast(`New biome charted: <b>${W.b.name}</b>`);
  if(W.D.mods.length)toast('World quirk: '+W.D.mods.map(m=>'<b>'+MODS.find(x=>x.id===m).name+'</b>').join(', '));
  if(info.ouro)toast('<b>The chain loops.</b> You came out on top of everything.');
  if(W.cores.length>1&&info.first)toast(`This world has <b>${W.cores.length} Engines</b>. Each one holds a different world.`);
}
/* ---------- interactions ---------- */
const elderLines=()=>{const w=W,c=w.ctx;return[w.relic?fill('I am the Elder of the {c}. The {r} rests on the highest floating stone. Take it, we were only keeping it warm.',Object.assign({r:w.relic.name},c)):fill('You found our relic. The {c} will remember you, sky-walker.',c),
  'Our chronicle is yours now. Read it in your codex.',fill('Wake the Engine with {need} sparks and it will let you inside. Mind your head.',c)]};
function meet(n){const w=W;S.civs[w.key]=w.D.civ.name;
  if(n.elder&&!S.lore.some(l=>l.k===w.key)){S.lore.push({k:w.key,t:fill(LORE[w.D.seed%LORE.length],w.ctx),w:w.D.name,d:w.D.depth});if(S.lore.length>300)S.lore.shift();setTimeout(()=>toast('A chronicle was added to your codex.'),900)}save()}
function takeSpark(s){
  const w=W;s.taken=true;const pos=s.g.position.clone();w.group.remove(s.g);disposeObj(s.g);
  (S.got[w.key]=S.got[w.key]||[]).push(s.i);w.got++;S.total++;
  PL.combo=clock-PL.lastSpark<3?PL.combo+1:0;PL.lastSpark=clock;SFX.spark(PL.combo+(w.got%4));buzz(14);puff(pos,'#ffe27a',18,5,.45,.7);
  if(w.got===w.need){w.cores.forEach(c=>c.awake=true);SFX.awake();buzz([40,60,40,60,80]);toast(w.cores.length>1?`The Engines are awake. <b>${w.cores.length} worlds</b> are waiting inside.`:'The Engine is awake. Follow its beam.')}
  else if(w.got===w.sTotal)toast(`Every spark in ${w.D.name} found.`);
  ABIL.forEach(a=>{if(S.total>=a.need&&!S.ab[a.id]){S.ab[a.id]=1;setTimeout(()=>{toast(`Unlocked <b>${a.name}</b>. ${a.desc}`);SFX.unlock();buzz([20,40,20,40,60])},600)}});
  setHUD();save();
}
function takeRelic(){const w=W,R=w.relic,rr=rarity(w.D.depth);S.relics[w.key]={n:R.name,w:w.D.name,d:w.D.depth,c:w.D.civ.name,r:rr};
  puff(R.g.position,'#ffd36b',30,6,.6,.9);w.group.remove(R.g);disposeObj(R.g);w.relic=null;SFX.relic();buzz([30,50,30,50,90]);toast(`Relic found: <b>${R.name}</b> · ${rr}`);save()}
const _pv=new V3();
function interact(dt){
  const w=W,p=PL,up=p.pos.clone().normalize(),head=p.pos.clone().addScaledVector(up,.6),mag=has('mag');
  for(const s of w.sparks){if(s.taken)continue;const d2=s.g.position.distanceToSquared(head);if(mag&&d2<56){s.mag=true;s.g.position.lerp(head,damp(5,dt))}if(d2<1.7)takeSpark(s)}
  if(w.relic&&w.relic.g.position.distanceToSquared(head)<2.6)takeRelic();
  let nc=null,nd=1e9;for(const c of w.cores){const d=c.g.position.distanceTo(p.pos);if(d<nd){nd=d;nc=c}}const atC=nc&&nd<4.4?nc:null;
  let ni=null,nid=1e9;for(const n of w.inh){const d=n.m.position.distanceTo(p.pos);if(d<nid){nid=d;ni=n}}const atI=!atC&&ni&&nid<3.4?ni:null;
  if(atI&&!atI.met){atI.met=true;SFX.talk(w.D.civ.pitch*(atI.elder?.75:1));meet(atI)}
  if(inp.act){inp.act=false;
    if(atC){if(atC.awake)startDive(atC);else{toast(`This Engine sleeps. Find <b>${w.need-w.got}</b> more spark${w.need-w.got===1?'':'s'} here to wake it.`);SFX.ui()}}
    else if(atI){atI.li++;SFX.talk(w.D.civ.pitch*(atI.elder?.75:1))}}
  const k=touchDev?'Tap Act':'Press E';
  setPrompt(atC?(atC.awake?`${k} to dive into ${atC.ouro?'??? (the chain bends)':atC.CD.name+' · '+atC.CD.b.name}`:`Engine asleep · ${w.got} of ${w.need} sparks`):atI?`${k} to keep talking`:'');
  const lab=atC&&atC.awake?'Dive':atI?'Talk':'Act';if(lab!==lastAct){lastAct=lab;$('bA').textContent=lab;$('bA').classList.toggle('hot',lab!=='Act')}
  bubble(atI);
  let tg=null;if(has('sight')){let bd=1e9;for(const s of w.sparks){if(s.taken)continue;const d=s.g.position.distanceToSquared(p.pos);if(d<bd){bd=d;tg=s.g.position}}if(w.relic){const d=w.relic.g.position.distanceToSquared(p.pos);if(d<bd)tg=w.relic.g.position}}
  marker(tg);
}
function bubble(n){const el=$('bub');if(!n){if(bubN){el.classList.remove('on');bubN=null}return}
  const lines=n.elder?elderLines():n.lines.map(l=>fill(l,W.ctx)),txt=lines[n.li%lines.length];
  if(bubN!==n||bubT!==txt){el.innerHTML=`<b>${n.elder?'Elder of the '+W.D.civ.name:W.D.civ.name}</b>`+txt;bubN=n;bubT=txt}
  _pv.copy(n.m.position).addScaledVector(n.dir,(W.species.hy+W.species.hr+.4)*n.s).project(camera);
  if(_pv.z>1){el.classList.remove('on');return}
  el.style.transform=`translate(${(_pv.x*.5+.5)*innerWidth}px,${(-_pv.y*.5+.5)*innerHeight-12}px) translate(-50%,-100%)`;el.classList.add('on');
}
function marker(t){const el=$('mk');if(!t){el.classList.remove('on');return}
  _pv.copy(t).project(camera);let x=_pv.x,y=_pv.y;const behind=_pv.z>1;if(behind){x=-x;y=-y}
  const m=Math.max(Math.abs(x),Math.abs(y));if(behind||m>.88){const s=.88/Math.max(m,1e-3);x*=s;y*=s}
  el.style.transform=`translate(${(x*.5+.5)*innerWidth}px,${(-y*.5+.5)*innerHeight}px)`;el.lastChild.textContent=Math.round(t.distanceTo(PL.pos))+'m';el.classList.add('on')}
/* ---------- hud ---------- */
function setHUD(){const w=W;$('wn').textContent=w.D.name;$('ws').textContent=`Depth ${w.D.depth} · ${w.b.name}`;
  $('mods').innerHTML=w.D.mods.map(m=>`<span>${MODS.find(x=>x.id===m).name}</span>`).join('');
  $('spn').textContent=`${w.got}/${w.sTotal}`;$('spt').textContent=S.total;document.querySelector('#bar i').style.width=Math.min(100,w.got/w.need*100)+'%';
  $('bUp').classList.toggle('off',!w.path.length);$('bD').classList.toggle('on',has('comet'))}
function setPrompt(t){if(t===lastPrompt)return;lastPrompt=t;const el=$('prompt');if(t)el.textContent=t;el.classList.toggle('on',!!t)}
function toast(html){const el=document.createElement('div');el.className='toast glass';el.innerHTML=html;const bx=$('toasts');bx.appendChild(el);while(bx.children.length>3)bx.firstChild.remove();setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),500)},4200)}
function showCard(info){const D=W.D,sub=info.ouro?'You climbed out of your own Engine. The chain loops.':D.depth===0?'The outermost world, as far as anyone knows.':`Its Engine powers ${W.PD.name}, one world up.`;
  const el=$('card');el.innerHTML=`<div class="d">Depth ${D.depth} · ${D.b.name}</div><div class="n">${D.name}</div><div class="s">${sub}</div>`;el.classList.add('on');clearTimeout(cardT);cardT=setTimeout(()=>el.classList.remove('on'),4400)}
const showUI=on=>$('hud').classList.toggle('on',on);
/* ---------- codex ---------- */
function openCodex(){if(cine.k==='menu'||codexOpen)return;codexOpen=true;renderCodex();$('codex').classList.add('on');SFX.ui()}
function closeCodex(){codexOpen=false;$('codex').classList.remove('on');canvas.focus()}
function confirm2(el,label,fn){el.addEventListener('click',()=>{if(el.dataset.arm){fn()}else{el.dataset.arm=1;el.textContent=label;setTimeout(()=>{delete el.dataset.arm},4000)}})}
function restart(root){const k={snd:S.snd,vol:S.vol,hap:S.hap,hq:S.hq};S=Object.assign(fresh(root),k,{started:true});flush();closeCodex();arrive(loadWorld([],{drop:true}))}
function renderCodex(){
  const CH=chain(W.path),rel=Object.values(S.relics).reverse(),lore=S.lore.slice(-40).reverse(),nb=Object.keys(S.biomes).length;
  $('cx').innerHTML=`<div class="top"><h2>Codex</h2><button class="btn sec" id="cxX">Close</button></div>
  <div class="crumbs">${CH.map(d=>`<span>${d.name}</span>`).join('')}</div>
  <h3>Journey</h3><div class="stats"><div><b>${W.D.depth}</b><small>Current depth</small></div><div><b>${S.deep}</b><small>Deepest reached</small></div><div><b>${Object.keys(S.visited).length}</b><small>Worlds charted</small></div><div><b>${S.total}</b><small>Sparks gathered</small></div><div><b>${rel.length}</b><small>Relics</small></div><div><b>${Object.keys(S.civs).length}</b><small>Peoples met</small></div></div>
  <h3>Abilities</h3><div class="ab">${ABIL.map(a=>`<div class="${S.total>=a.need?'':'lk'}"><strong>${a.name}</strong><em>${S.total>=a.need?'Ready':S.total+' / '+a.need}</em><span>${a.desc}</span></div>`).join('')}</div>
  <h3>Biomes · ${nb} of ${BIOMES.length}</h3><div class="bio">${BIOMES.map(b=>S.biomes[b.id]?`<div><i style="background:linear-gradient(90deg,${b.g.join(',')})"></i>${b.name}</div>`:`<div class="no"><i style="background:rgba(255,255,255,.05)"></i>${b.minDepth?'Uncharted · deep':'Uncharted'}</div>`).join('')}</div>
  <h3>Relics</h3>${rel.length?`<div class="list">${rel.map(r=>`<div>${r.n} of the ${r.c}<small>${r.r} · ${r.w}, depth ${r.d}</small></div>`).join('')}</div>`:'<p class="empty">Each world keeps one relic on its highest floating stone. Look for the gold beam, then find the glowing pad below it.</p>'}
  <h3>Chronicles</h3>${lore.length?`<div class="list">${lore.map(l=>`<div>${l.t}<small>${l.w}, depth ${l.d}</small></div>`).join('')}</div>`:'<p class="empty">Speak to the elder of each world, the one in the gold hat.</p>'}
  <h3>Settings</h3><div class="set"><label>Sound<input type="checkbox" id="oSnd" ${S.snd?'checked':''}></label><label>Volume<input type="range" id="oVol" min="0" max="1" step=".05" value="${S.vol}"></label>
  <label>Vibration (Android, some iPhones)<input type="checkbox" id="oHap" ${S.hap?'checked':''}></label><label>Real-time shadows<input type="checkbox" id="oHq" ${S.hq?'checked':''}></label></div>
  <div class="row" style="justify-content:flex-start;margin-top:12px"><button class="btn sec" id="oNew">New universe</button><button class="btn sec" id="oRst">Reset progress</button></div>
  <h3>Controls</h3><p class="keys">${touchDev?'Left thumb: move (push fully to run). Right thumb: look. Jump, Act and Dash buttons on the right. Hold Jump while falling to glide.':'<kbd>W A S D</kbd> move · <kbd>Shift</kbd> run · <kbd>Space</kbd> jump (hold to glide) · drag to look · scroll to zoom · <kbd>E</kbd> talk or dive · <kbd>Q</kbd> surface · <kbd>F</kbd> dash · <kbd>M</kbd> codex. Gamepads work too.'}</p>`;
  $('cxX').onclick=closeCodex;
  $('oSnd').onchange=e=>{S.snd=e.target.checked;aInit();setVol();save()};$('oVol').oninput=e=>{S.vol=+e.target.value;setVol();save()};
  $('oHap').onchange=e=>{S.hap=e.target.checked;save();buzz(30)};
  $('oHq').onchange=e=>{S.hq=e.target.checked;sunL.castShadow=S.hq;scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)});save()};
  confirm2($('oNew'),'Tap again for a new universe',()=>restart((Math.random()*4294967295)>>>0));
  confirm2($('oRst'),'Tap again to erase progress',()=>restart());
}
$('codex').addEventListener('pointerdown',e=>{if(e.target.id==='codex')closeCodex()});
