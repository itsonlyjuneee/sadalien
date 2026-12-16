/* ---------- world flow ---------- */
function placePlayer(arr){
  const w=W;let d=null,f=null;arr=arr||{};
  if(arr.at){d=arr.at.clone().normalize();f=new V3();tangent(d,_x,f)}
  else if(arr.portal!==undefined&&w.portals[arr.portal]){const p=w.portals[arr.portal];d=offDir(p.dir,1.2,3.4/w.R);f=toward(d,p.dir).negate()}
  else if(w.shipDir){const sv=w.shipDir,tv=toward(sv,w.village||w.gd||sv),pv=new V3().crossVectors(sv,tv).normalize();for(let k=0;k<16&&!d;k++){const a=(k%2?-1:1)*(.15+Math.floor(k/2)*.35),c=sv.clone().addScaledVector(pv.clone().multiplyScalar(Math.cos(a)).addScaledVector(tv,Math.sin(a)),7.2/w.R).normalize();const h=w.T.H(c),pc=c.clone().multiplyScalar(h);if((h>w.T.seaR+.1||k===15)&&w.colliders.every(o=>o.dead||o.p.distanceTo(pc)>o.r+.7)){d=c;f=toward(c,w.village||w.shipDir)}}}
  if(!d){d=(w.village||w.gd).clone();f=new V3();tangent(d,_x,f)}
  PL.pos.copy(d).multiplyScalar(Math.max(w.T.H(d),w.T.seaR)+(arr.drop?14:.05));PL.vel.set(0,0,0);PL.vr=0;PL.grounded=false;PL.face.copy(f);PL.camF.copy(f);PL.pitch=.3;PL.lastSafe.copy(d);PL.bike=false;PL.mount=null;if(typeof mountG!=='undefined')mountG.visible=false;PL.fuel=1;player.visible=true;PL.stompT=0;
  player.position.copy(PL.pos);basisQ(d,f,player.quaternion);w.sunAx=null;if(bloop)bloop.pos.set(0,0,0);
}
function loadWorld(ci,arr){
  if(W){scene.remove(W.group);disposeObj(W.group)}
  FX.forEach(f=>{f.life=0;f.s.visible=false});clearDebris();clearGems();WOB.length=0;$('bossbar').classList.remove('on');document.body.classList.remove('bossing');
  S.ch=ci;S.maxCh=Math.max(S.maxCh,ci);W=buildWorld(describeCamp(ci));npcSetup(W);rideSetup(W);launchSetup(W);sockSetup(W);LF=null;
  if(W.exit)W.exit.awake=S.parts.includes(ci);if(W.seal&&W.got>=W.need&&!S.seals[ci]){W.seal.g.visible=false;W.seal.open=true;S.seals[ci]=1}
  placePlayer(arr||{});PL.hp=Math.min(Math.max(PL.hp,1),maxHp());
  [PL.al.bulbMat.color,PL.light.color].forEach(c=>c.set(W.C.glow));
  if(A.c)worldAudio(W.D);setHUD();save();return W}
function arrive(info){const up=PL.pos.clone().normalize();cinOn(false);info=info||{};
  cine={k:'arrive',t:0,from:up.clone().multiplyScalar(W.R*3.4).addScaledVector(PL.camF,-W.R*1.2),info,ship:!!info.ship};
  camera.position.copy(cine.from);camera.up.copy(up);camera.fov=62;camera.updateProjectionMatrix();SFX.arrive();buzz(60);if(!info.first&&!W.D.pocket)worldCard();if(info.ship)player.visible=false}
function worldCard(){const D=W.D;const el=$('card');el.innerHTML=D.home?`<div class="n">Moonberry</div><div class="s">Home sweet home</div>`:`<div class="d">Chapter ${D.ci+1}</div><div class="n">${D.name}</div><div class="s">${worldDone(D.ci)}</div>`;el.classList.add('on');clearTimeout(cardT);cardT=setTimeout(()=>el.classList.remove('on'),3200)}
function arrivalTips(){const ci=W.D.ci;if(W.D.home)return;if(ci===1)later(2,()=>learn('bag'));if(ci>=1)later(8,()=>learn('zoom'))}
/* ---------- world checklist ---------- */
function worldList(ci){const C=CAMP[ci],k='w'+ci,got=(S.got[k]||[]).length,o=[];
  o.push({ic:'spark',t:'Sparks',v:`${got}/${C.sparks}`,done:got>=C.sparks});o.push({ic:'lock',t:'Gloom Seal',v:S.seals[ci]?'Broken':`needs ${C.need}`,done:!!S.seals[ci]});
  o.push({ic:'star',t:BOSSD[C.boss].n,v:S.bosses[ci]?'Cured':'',done:!!S.bosses[ci]});if(ci<8)o.push({ic:'part',t:PARTS[ci].n,v:S.parts.includes(ci)?'Got it':'',done:S.parts.includes(ci)});
  C.games.forEach((g,i)=>{const m=S.games[ci+'.'+i]||0;o.push({ic:GAMES[g].ic,t:GAMES[g].n,v:m?['','Bronze','Silver','Gold'][m]:'',done:m>0,medal:m})});
  [0,1].forEach(i=>{if(ci<8||i<2)o.push({ic:'chest',t:'Treasure chest '+(i+1),v:S.chests[k+':'+i]?'Opened':'Hidden',done:!!S.chests[k+':'+i]})});
  for(let i=0;i<C.nests;i++)o.push({ic:'smash',t:'Gloom nest '+(i+1),v:S.nests[k+':'+i]?'Smashed':'',done:!!S.nests[k+':'+i]});return o}
function worldDone(ci){const l=worldList(ci),d=l.filter(x=>x.done).length;return`${d} of ${l.length} done`}
/* ---------- objectives ---------- */
function objective(){const w=W,D=w.D;if(D.home)return{t:'Welcome home! Use your ship to visit any world.',pos:w.ship&&w.ship.g.position,c:'#ffffff'};if(D.pocket)return{t:''};
  if(w.seal&&!w.seal.open){let best=null,bd=1e9;w.sparks.forEach(s=>{if(s.taken)return;const d=s.g.position.distanceToSquared(PL.pos);if(d<bd){bd=d;best=s.g.position}});return{t:`Collect sparks to break the Gloom Seal: <b>${w.got}/${w.need}</b>`,pos:best,c:'#ffe066',ic:'spark'}}
  if(w.boss&&!w.boss.dead)return{t:`Cure <b>${w.boss.def.n}</b>`,pos:w.boss.g.position,c:'#ff6fd8',ic:'star'};
  const st=w.site;if(st&&st.obj.parent)return{t:`Grab the <b>${PARTS[st.idx].n.toLowerCase()}</b>`,pos:st.g.position,c:'#8ff8ff',ic:'part'};
  if(w.exit&&w.exit.awake){const n=CAMP[D.ci+1];return{t:`${w.exit.type==='dive'?'Dive into the Engine':w.exit.type==='sling'?'Ride the giant slingshot':'Cross the rainbow bridge'} to <b>${n.name}</b>`,pos:w.exit.g.position,c:w.exit.acc,ic:'enter'}}
  const p=w.portals.find(p=>!S.games[D.ci+'.'+p.gi]);if(p)return{t:`Optional: play <b>${GAMES[p.t].n}</b>`,pos:p.g.position,c:p.col,ic:'play'};
  const ch=w.chests.find(c=>!c.opened);if(ch)return{t:'Optional: find the treasure chest',pos:ch.g.position,c:'#ffcc33',ic:'chest'};
  return{t:`${D.name} is all done! Visit other worlds from your ship.`,ic:'check'}}
/* ---------- sparks + rewards ---------- */
function takeSpark(s){
  const w=W;s.taken=true;const pos=s.g.position.clone();w.group.remove(s.g);
  (S.got[w.key]=S.got[w.key]||[]).push(s.i);w.got++;S.total++;
  PL.combo=clock-PL.lastSpark<3?PL.combo+1:0;PL.lastSpark=clock;SFX.spark(PL.combo+(w.got%4));buzz(14);puff(pos,'#ffe27a',18,5,.45,.7);floatTxt(w.seal&&!w.seal.open?`${w.got}/${w.need}`:'+1','#ffe066',pos);
  learn('sparks');TECH.forEach(t=>{if(t.src.startsWith('sparks:')&&S.total>=+t.src.split(':')[1]&&!S.tech[t.id])later(.5,()=>giveReward({tech:t.id}))});
  if(w.seal&&!w.seal.open&&w.got>=w.need)later(.8,()=>breakSeal());
  setHUD();save();
}
function giveReward(r,quiet){
  if(r.tech){if(S.tech[r.tech])return;S.tech[r.tech]=1;SFX.unlock();buzz([20,40,20,40,60]);setHUD();learnTech(r.tech)}
  else if(r.wep){if(hasW(r.wep))return;S.weps[r.wep]=1;S.badge.gear=(S.badge.gear||0)+1;const w=WEPS[r.wep];SFX.unlock();showCard({thumb:thumbFor({wep:r.wep}),col:w.c,title:'New weapon: '+w.n,body:w.d,btns:[['Equip it',()=>equipWep(r.wep)],['Later',null]]});if(WORDER.filter(hasW).length===2)learn('wheel')}
  else if(r.char){if(S.chars[r.char])return;S.chars[r.char]=1;S.badge.me=(S.badge.me||0)+1;const c=CHARS.find(x=>x.id===r.char);SFX.unlock();showCard({thumb:thumbFor({char:r.char}),col:'#ff8fd8',title:'New character: '+c.n,body:c.d+' Swap to them any time in your Bag.',btns:[['Play as '+c.n,()=>{S.char=r.char;equipLook();save()}],['Later',null]]})}
  else if(r.cos){const[sl,i]=r.cos;if(!grant(sl,i))return;rewardCard(r)}
  else if(r.heart){SFX.heart();PL.hp=maxHp();hearts();showCard({icon:'heart',col:'#ff5c7a',title:'Extra heart!',body:'Your suit got tougher. You now have '+maxHp()+' hearts.',btns:[['Nice!',null]]})}
  save();setHUD()}
function rewardCard(r,src){const[sl,i]=r.cos,it=SLOTL[sl][i];SFX.unlock();showCard({thumb:thumbFor(r),col:'#ffd23a',title:(src?src+': ':'New outfit: ')+it.n,body:'Try it on in your Bag.',btns:[['Try it on',()=>{S.look[sl]=i;equipLook();save();openMenu('me')}],['Later',null]]})}
/* ---------- cards: the game pauses while one is up ---------- */
const CARDQ=[];let cardOn=null;
let CARDHOLD=null,MGHELD=[];
function showCard(o){if(CARDHOLD){CARDHOLD.push(o);return}CARDQ.push(o);if(!cardOn)nextCard()}
function nextCard(){const o=CARDQ.shift();const el=$('pcard');if(!o){cardOn=null;el.classList.remove('on');PAUSED=false;document.querySelectorAll('.spot').forEach(e=>e.classList.remove('spot'));$('dim').classList.remove('on');return}
  cardOn=o;PAUSED=true;inp.x=inp.y=0;joy=null;$('joyB').classList.remove('on');
  el.innerHTML=`<div class="pc-art" style="--c:${o.col||'#ffe066'}">${o.thumb||icn(o.icon||'star')}</div>${o.kicker?`<small class="pc-k">${o.kicker}</small>`:''}<h3>${o.title}</h3><p>${o.body||''}</p>${o.how?`<div class="how">${o.how}</div>`:''}${o.extra||''}<div class="row">${(o.btns||[['Got it',null]]).map((b,i)=>`<button class="btn ${i?'sec':'pri'}" data-b="${i}">${b[0]}</button>`).join('')}</div>`;
  el.classList.add('on');$('dim').classList.add('on');document.querySelectorAll('.spot').forEach(e=>e.classList.remove('spot'));if(o.spot){const t=$(o.spot);if(t){t.classList.add('spot');el.classList.toggle('low',t.getBoundingClientRect().top<innerHeight*.4)}}else el.classList.remove('low');
  SFX.card();buzz(10);el.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const f=(o.btns||[['',null]])[+b.dataset.b][1];SFX.tap();el.classList.remove('on');setTimeout(()=>{nextCard();if(f)f()},120)})}
/* ---------- learn: pause and show how a thing works, the first time it matters ---------- */
const LEARN={
 move:()=>({icon:'person',title:'Walk around',body:touchDev?'Put your thumb on the <b>left side</b> of the screen and slide it. Push all the way to run.':'<b>W A S D</b> or the arrow keys walk. Hold <b>Shift</b> to run.',how:touchDev?'<span class="hand"></span>':'<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>',coach:{t:touchDev?'Slide on the left side to walk':'Press W A S D to walk',done:()=>PL.moved>6}}),
 look:()=>({icon:'zoom',title:'Look around',body:touchDev?'Drag on the <b>right side</b> to turn the camera. <b>Pinch</b> with two fingers to zoom out.':'<b>Drag</b> with the mouse to turn the camera. <b>Scroll</b> to zoom.',coach:{t:touchDev?'Drag on the right side to look':'Drag to look around',done:()=>PL.looked>1}}),
 jump:()=>({icon:'jump',title:'Jump',body:'Tap <b>Jump</b>'+(touchDev?'':' (or <kbd>Space</kbd>)')+'. Land on a gloomie\'s head to bonk it!',spot:'bJ',coach:{t:'Tap Jump!',el:'bJ',done:()=>PL.jumpsDone>0}}),
 sparks:()=>({icon:'spark',title:'Sparks',body:'Sparks power up your suit with new moves, and enough of them <b>break the Gloom Seal</b> around each boss. The counter up top shows how many you have.',spot:'sp',col:'#ffe066'}),
 attack:()=>({icon:'target',title:'Attack',body:'Tap <b>Attack</b>'+(touchDev?'':' (or click / <kbd>F</kbd>)')+' to use your weapon. It aims at the closest gloomie for you.',spot:'bF',coach:{t:'Tap Attack!',el:'bF',done:()=>PL.fired>0}}),
 wheel:()=>({icon:'wheel',title:'Switch weapons',body:'You have more than one weapon now! Tap the <b>wheel</b>'+(touchDev?'':' (or <kbd>Q</kbd>, or <kbd>1</kbd>-<kbd>9</kbd>)')+' to pick one.',spot:'bW'}),
 gems:()=>({icon:'gem',title:'Gems',body:'Gems pop out when you <b>smash things</b> and <b>beat gloomies</b>. Spend them in your <b>Bag</b> to power up weapons and buy outfits.',spot:'sh',col:'#ff8fd8'}),
 smash:()=>({icon:'smash',title:'You can smash stuff!',body:'Trees, rocks, blocks, even houses (they grow back). Hit things, stomp them or ram them with your board. Smashing drops gems.'}),
 nest:()=>({icon:'smash',title:'Gloom nest',body:'That spiky purple thing keeps making gloomies. <b>Smash it</b> to stop them for good, and grab a pile of gems.',col:'#c58bff'}),
 night:()=>({icon:'star',title:'Night time',body:'More gloomies come out at night. Stay sharp, or wait for the sun!',col:'#8a9cff'}),
 seal:()=>({icon:'lock',title:'Gloom Seal',body:'This bubble keeps you away from the boss. Collect enough <b>sparks</b> and it breaks.',spot:'sp',col:'#c58bff'}),
 boss:()=>{const b=W.boss;return{icon:'star',title:b.def.n,kicker:'Boss fight',body:b.def.tip+' Hitting its body won\'t hurt it.',col:b.def.col}},
 weak:()=>({icon:'target',title:'Weak spot!',body:'See the <b>pink glow</b> and the target? That\'s the weak spot. Hit it now, before it closes!',col:'#ff6fd8'}),
 portal:()=>({icon:'play',title:'Warp hole',body:'Warp holes lead to <b>mini-games</b>. Win them for new weapons, outfits and gems!',col:'#ff6fd8'}),
 bag:()=>({icon:'bag',title:'Your Bag',body:'Your <b>Bag</b> has your characters, outfits, weapon upgrades and a map of every world with what you\'ve found. A red dot means something new.',spot:'bBag'}),
 zoom:()=>({icon:'zoom',title:'See the whole planet',body:touchDev?'<b>Pinch</b> to zoom out and see the whole world, or tap <b>Zoom</b>.':'<b>Scroll</b> to zoom out and see the whole world, or press <kbd>Z</kbd>.',spot:'bZoom'}),
 ship:()=>({icon:'ship',title:'Your ship',body:'Stand by your ship and tap <b>Ship</b> to heal up, upgrade gear and travel to worlds you\'ve visited.'}),
 upgrade:()=>({icon:'gear',title:'Power up!',body:'You have enough gems to upgrade something. Open your <b>Bag</b> and pick <b>Gear</b>.',spot:'bBag',btns:[['Open Bag',()=>openMenu('gear')],['Later',null]]}),
 stun:()=>({icon:'star',title:'Dizzy!',body:'It bonked into something and got dizzy. Hit it now!'}),
 shelly:()=>({icon:'person',title:'Armored!',body:'Shellys block hits from the front. Hit them from <b>behind</b>, or <b>Ground Pound</b> them.'}),
 action:()=>({icon:'talk',title:'Action button',body:'Walk up to something, or to someone with a <b>speech bubble</b> over their head, and the <b>Action</b> button pops up. Tap it to talk, open, play or enter.',spot:'bA'})};
let COACH=null;
function learn(id){if(S.learned[id]||!LEARN[id]||cine.k!=='play'&&id!=='boss')return;S.learned[id]=1;save();const o=LEARN[id]();if(o.coach)COACH=Object.assign({w:.6},o.coach);showCard(o)}
const learnF=id=>learn(id);
function learnTech(id){const t=TECH.find(x=>x.id===id);S.learned['t_'+id]=1;const b=t.btn;showCard({icon:t.ic,kicker:'New move',title:t.n,body:t.d,spot:b,col:'#8ff8ff',how:b?`<span class="hb">${icn(t.ic)}</span>`:'',btns:[['Try it!',null]]});
  COACH={t:{dj:'Jump, then tap Jump again!',stomp:'Jump, then tap Pound!',jet:'Jump, then hold Jump!',board:'Tap Board!',dash:'Tap Dash!',glide:'Jump, then hold Jump while falling!',fire:'Jump, then tap Pound!'}[id],el:b,done:{dj:()=>PL.djDone>0,stomp:()=>PL.stomps>0,jet:()=>PL.jetUsed>.5,board:()=>PL.rode>0,dash:()=>PL.dashes>0,glide:()=>PL.glided>.6,fire:()=>PL.stomps>1}[id],w:.5};if(!COACH.t)COACH=null}
function tutorialStart(){learn('move');later(.1,()=>{})}
let tutT=0;
function tutorStep(dt){if(cine.k!=='play'||PAUSED||W.D.pocket)return;tutT+=dt;
  if(S.learned.move&&!S.learned.jump&&PL.moved>8)learn('jump');if(S.learned.jump&&!S.learned.look&&tutT>14)learn('look');
  if(!S.learned.attack&&S.learned.move&&W.en.some(e=>e.m.g.position.distanceTo(PL.pos)<14))learn('attack');
  if(!S.learned.action&&lastAct&&S.learned.jump)learn('action');
  if(W.ship&&!S.learned.ship&&PL.pos.distanceTo(W.ship.g.position)<6&&S.learned.jump)learn('ship');
  if(!S.learned.upgrade&&S.gems>=25&&S.learned.gems)learn('upgrade');
  if(!S.learned.zoom&&S.learned.look&&tutT>70)learn('zoom')}
function coachStep(dt){const el=$('coach');if(!COACH||cine.k!=='play'||codexOpen||PAUSED){el.classList.remove('on');return}
  if(COACH.done&&COACH.done()){COACH=null;el.classList.remove('on');SFX.ok&&0;return}COACH.w-=dt;if(COACH.w>0)return;
  el.textContent=COACH.t;let x,y;const t=COACH.el&&$(COACH.el);if(t&&t.offsetParent!==null){const r=t.getBoundingClientRect(),inAct=$('act').contains(t);x=clamp(r.left+r.width/2-el.offsetWidth/2,8,innerWidth-el.offsetWidth-8);y=inAct?Math.min(r.top,[...$('act').querySelectorAll('.ab.on')].reduce((m,b)=>Math.min(m,b.getBoundingClientRect().top),1e9))-el.offsetHeight-14:r.top-el.offsetHeight-14}else{x=innerWidth/2-el.offsetWidth/2;y=innerHeight*.62}
  el.style.transform=`translate(${x}px,${y}px)`;el.classList.add('on')}
/* ---------- interaction ---------- */
const _pv=new V3();
function interact(dt){
  const w=W,p=PL,up=p.pos.clone().normalize(),head=p.pos.clone().addScaledVector(up,.6),mag=has('mag');
  for(const s of w.sparks){if(s.taken)continue;const d2=s.g.position.distanceToSquared(head);if(mag&&d2<64){s.mag=true;s.g.position.lerp(head,damp(5,dt))}if(d2<1.9)takeSpark(s)}
  let tgt=null,td=1e9;const cand=(o,d,lab,ic,fn,r)=>{if(d<(r||3.6)&&d<td){td=d;tgt={o,lab,ic,fn}}};
  if(w.exit){const d=w.exit.ipos.distanceTo(p.pos);if(w.exit.awake)cand(w.exit,d,w.exit.type==='dive'?'Dive in':w.exit.type==='sling'?'Launch':'Cross','enter',startExit,4.5);else if(d<4.5&&!w.exitWarn){w.exitWarn=1;toast(`This ${w.exit.type==='dive'?'Engine':w.exit.type==='sling'?'slingshot':'bridge'} needs the ship part from ${BOSSD[w.D.boss].n}.`);later(6,()=>w.exitWarn=0)}}
  if(w.ship)cand(w.ship,w.ship.g.position.distanceTo(p.pos),'Ship','ship',()=>{heal(99);SFX.heart();openMenu('gear')},5.5);
  w.portals.forEach(pt=>cand(pt,pt.ipos.distanceTo(p.pos),'Play','play',()=>openGameCard(pt),3.4));
  w.chests.forEach(c=>{if(!c.opened)cand(c,c.g.position.distanceTo(p.pos),'Open','chest',()=>openChest(c),2.4)});
  (w.launch||[]).forEach(L=>{const d=L.g.position.distanceTo(p.pos);if(d<6&&S.learned.jump&&S.learned.bloop)learn('launch');if(!PL.bike)cand(L,d,'Launch','up',()=>startLaunch(L),2.4)});
  if(w.rideA&&!PL.bike&&w.rideA.g.visible)cand(w.rideA,w.rideA.g.position.distanceTo(p.pos),'Ride '+MOUNTS[w.rideA.kind].n,'person',()=>mountUp(w.rideA),3.4);
  if(w.friend)cand(w.friend,w.friend.g.position.distanceTo(p.pos),'Talk','talk',()=>talkTo({friend:1,id:w.friend.id,g:w.friend.g}),3.4);
  let ni=null,nid=1e9;for(const n of w.inh){if(!n.role)continue;const d=n.m.position.distanceTo(p.pos);if(d<nid){nid=d;ni=n}}
  if(ni&&nid<3.6){const nn=ni;cand(nn,nid,'Talk','talk',()=>talkTo(nn),3.6);if(!nn.met){nn.met=true;nn.cheer=.8;voice(w.D,nn.role==='chief'?.8:1.05,.6,3)}}
  if(inp.act){inp.act=false;if(tgt)tgt.fn()}
  const lab=tgt?tgt.lab:'';if(lab!==lastAct){lastAct=lab;const b=$('bA');b.classList.toggle('on',!!lab);if(lab)b.innerHTML=`<kbd>E</kbd>${icn(tgt.ic)}<span>${lab}</span>`}
}
function bubble(n){const el=$('bub');if(n&&PL.dist>14)n=null;if(!n){if(bubN){el.classList.remove('on');bubN=null}return}
  const txt=n.elder&&W.D.ci!==undefined?STORYW[W.D.ci][n.li%2]:n.lines[n.li%n.lines.length];
  if(bubN!==n||bubT!==txt){el.innerHTML=`<b>${n.elder?'Chief of the '+W.D.civ.name:W.D.home?'Family':W.D.civ.name}</b>`+txt;bubN=n;bubT=txt}
  _pv.copy(n.m.position).addScaledVector(n.dir,((W.species?W.species.hy+W.species.hr:1)+.5)*n.s).project(camera);
  if(_pv.z>1){el.classList.remove('on');return}
  const hw=(el.offsetWidth||220)/2+8,bx=Math.min(innerWidth-hw,Math.max(hw,(_pv.x*.5+.5)*innerWidth)),by=Math.max((el.offsetHeight||60)+90,(-_pv.y*.5+.5)*innerHeight-12);el.style.transform=`translate(${bx}px,${by}px) translate(-50%,-100%)`;el.classList.add('on')}
function marker(t,col){const el=$('mk');if(!t||t.distanceTo(PL.pos)<3.5||PL.dist>16||PAUSED){el.classList.remove('on');return}
  _pv.copy(t).project(camera);let x=_pv.x,y=_pv.y;const behind=_pv.z>1;if(behind){x=-x;y=-y}
  const m=Math.max(Math.abs(x),Math.abs(y));if(behind||m>.84){const s=.84/Math.max(m,1e-3);x*=s;y*=s}
  el.style.setProperty('--mc',col||'#ffe27a');el.style.transform=`translate(${(x*.5+.5)*innerWidth}px,${(-y*.5+.5)*innerHeight}px)`;el.lastChild.textContent=Math.round(t.distanceTo(PL.pos))+'m';el.classList.add('on')}
/* ---------- hud ---------- */
function setHUD(){const w=W;if(!w)return;const D=w.D;$('wn').textContent=D.home?'Moonberry':D.pocket?GAMES[D.pocket].n:D.name;$('ws').textContent=D.home?'Home':D.pocket?'Mini-game':`Chapter ${D.ci+1} · ${worldDone(D.ci)}`;
  const sealing=w.seal&&!w.seal.open;$('spn').textContent=sealing?`${w.got}/${w.need}`:`${w.got}/${w.sTotal}`;$('spk').textContent=sealing?'seal':'here';$('bar').style.width=(sealing?Math.min(100,w.got/w.need*100):w.sTotal?w.got/w.sTotal*100:0)+'%';
  $('ptn').textContent=`${S.parts.length}/8`;$('shn').textContent=S.gems;
  const own=WORDER.filter(hasW);$('bF').classList.toggle('on',own.length>0);$('bW').classList.toggle('on',own.length>1);$('bD').classList.toggle('on',has('dash'));$('bV').classList.toggle('on',(has('board')||!!PL.mount)&&!(w.D.pocket));$('bS').classList.toggle('on',has('stomp'));
  if(own.length){if(!hasW(S.wep))S.wep=own[0];const wp=WEPS[S.wep];$('bFi').innerHTML=thumbFor({wep:S.wep},'ti');$('bFl').textContent=S.wep==='beam'?'Hold':S.wep==='hammer'?'Smash':'Attack';$('bF').style.setProperty('--wc',wp.c)}
  $('bV').classList.toggle('dn',PL.bike);const nb=(S.badge.me||0)+(S.badge.gear||0)+(canUpgrade()?1:0);$('bdg').textContent=nb>9?'9+':nb;$('bdg').classList.toggle('on',nb>0)}
function canUpgrade(){for(const id of WORDER){const lv=S.weps[id]||0;if(lv&&lv<3&&S.gems>=WEPS[id].cost[lv])return true}for(const g of GEAR){const lv=S.gear[g.id]||0;if((!g.need||has(g.need))&&lv<g.lv.length-1&&S.gems>=g.cost[lv+1])return true}return false}
function toast(html){const el=document.createElement('div');el.className='toast glass';el.innerHTML=html;const bx=$('toasts');bx.appendChild(el);while(bx.children.length>2)bx.firstChild.remove();setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),450)},3600)}
function floatTxt(t,col,pos){const p=pos||PL.pos.clone().addScaledVector(PL.pos.clone().normalize(),2.4);_pv.copy(p).project(camera);if(_pv.z>1)return;const el=document.createElement('div');el.className='ftxt';el.textContent=t;el.style.color=col||'#fff';el.style.left=((_pv.x*.5+.5)*innerWidth)+'px';el.style.top=((-_pv.y*.5+.5)*innerHeight)+'px';$('fl').appendChild(el);setTimeout(()=>el.remove(),1300)}
function bigTxt(t){const el=$('big');el.textContent=t;el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}
const showUI=on=>$('hud').classList.toggle('on',on);
const _hv=new V3();
let aimLast=null;
function aimHud(){const el=$('aim');const id=S.wep;if(cine.k!=='play'||PAUSED||codexOpen||!hasW(id)||PL.bike&&id==='hammer'){el.classList.remove('on');return}
  const rng=id==='hammer'?3.5:id==='zap'?13:20,tg=nearestTarget(rng,W.mg?-1:id==='hammer'?.2:0);let p;
  if(tg&&!(W.boss&&W.boss.live&&tg.kind==='b'&&$('ret').classList.contains('on'))){p=tg.pos;el.classList.remove('free');if(aimLast!==tg.o){aimLast=tg.o;el.classList.remove('lock');void el.offsetWidth;el.classList.add('lock')}}
  else{aimLast=null;el.classList.add('free');const up=PL.pos.clone().normalize();p=PL.pos.clone().addScaledVector(PL.bike?PL.face:PL.camF,10).addScaledVector(up,1)}
  _hv.copy(p).project(camera);if(_hv.z>1){el.classList.remove('on');return}el.style.setProperty('--ac',WEPS[id].c);el.style.transform=`translate(${(_hv.x*.5+.5)*innerWidth}px,${(-_hv.y*.5+.5)*innerHeight}px)`;el.classList.add('on')}
function hudStep(dt){aimHud();
  const fillCd=(id,cd,mx)=>{const e=$(id).querySelector('.cd');if(e)e.style.height=clamp(cd/mx,0,1)*100+'%'};fillCd('bF',PL.fireCD,S.wep==='hole'?2:S.wep==='bees'?1.5:.7);fillCd('bD',PL.dashCD,1);fillCd('bS',PL.stompCD,.55);
  hurtFx=Math.max(0,hurtFx-dt*1.6);$('hurt').style.opacity=Math.min(1,hurtFx+(PL.hp===1&&cine.k==='play'?.28+Math.sin(clock*5)*.12:0));
  const fe=$('fuel'),show=has('jet')&&PL.fuel<.995&&cine.k==='play'&&!PL.bike;fe.classList.toggle('on',show);
  if(show){_hv.copy(PL.pos).addScaledVector(PL.pos.clone().normalize(),1).project(camera);fe.style.transform=`translate(${(_hv.x*.5+.5)*innerWidth+34}px,${(-_hv.y*.5+.5)*innerHeight-50}px)`;fe.firstChild.style.height=PL.fuel*100+'%'}
  // planet-view labels
  const pv=cine.k==='play'&&!codexOpen?smooth(13,W.R*1.5,PL.dist):0,box=$('pois'),cd=camera.position.clone().normalize();
  if(box.dataset.n!=String(W.poi.length)+W.key){box.dataset.n=String(W.poi.length)+W.key;box.innerHTML=W.poi.map(p=>`<div style="--c:${p.c}">${icn(p.ic)}${p.n}</div>`).join('')}
  const els=box.children;for(let i=0;i<els.length;i++){const p=W.poi[i],el=els[i];if(!p||pv<.05||!p.o.parent){el.style.display='none';continue}p.o.getWorldPosition(_hv);if(_hv.clone().normalize().dot(cd)<.12){el.style.display='none';continue}
    _hv.project(camera);el.style.display='flex';el.style.opacity=pv;el.style.transform=`translate(${(_hv.x*.5+.5)*innerWidth}px,${(-_hv.y*.5+.5)*innerHeight-16}px) translate(-50%,-100%)`}
  // boss weak-spot reticle
  const ret=$('ret');let rs=false;if(W.boss&&W.boss.live&&cine.k==='play'){for(const p of W.boss.m.wps){if(!p.exposed||p.dead)continue;p.o.getWorldPosition(_hv);_hv.project(camera);if(_hv.z<1&&Math.abs(_hv.x)<1.1&&Math.abs(_hv.y)<1.1){ret.style.transform=`translate(${(_hv.x*.5+.5)*innerWidth}px,${(-_hv.y*.5+.5)*innerHeight}px)`;rs=true;break}}}ret.classList.toggle('on',rs);
  if(cine.k==='play'&&!codexOpen&&!W.mg){const o=objective();if(o.t!==objT){objT=o.t;$('obj').innerHTML=o.t?`<i style="--c:${o.c||'#ffe066'}">${icn(o.ic||'star')}</i><span>${o.t}</span>`:''}marker(o.pos,o.c)}else if(!W.mg)marker(null);
  coachStep(dt);
}
let objT='';
