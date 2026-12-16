/* ---------- the bag ---------- */
const TABS=[['me','Me','me'],['gear','Gear','gear'],['map','Worlds','map'],['story','Story','book'],['set','Settings','cog']];
let meCat='hat',mapOpen=-1;
function openMenu(tab){if(cine.k!=='play'&&cine.k!=='menu')return;if(PAUSED&&cardOn)return;codexOpen=true;if(tab)menuTab=tab;if(cine.k==='menu'&&tab!=='me')menuTab='me';WARD.yaw=0;WARD.d=3.4;renderMenu();$('menu').classList.add('on');SFX.open();showUI(false);if(cine.k==='menu')$('start').classList.add('gone');inp.x=inp.y=0;joy=null;$('joyB').classList.remove('on')}
function closeMenu(){if(!codexOpen)return;codexOpen=false;$('menu').classList.remove('on');SFX.close();canvas.focus();if(cine.k==='play')showUI(true);if(cine.k==='menu')$('start').classList.remove('gone');PL.al.arms.forEach(a=>a.p.rotation.set(0,0,0));setHUD()}
function confirm2(el,label,fn){el.addEventListener('click',()=>{if(el.dataset.arm){fn()}else{el.dataset.arm=1;el.textContent=label;setTimeout(()=>{delete el.dataset.arm},4000)}})}
const gemTag=n=>`<span class="cost">${icn('gem')}${n}</span>`;
function buyGear(id){const g=GEAR.find(x=>x.id===id),lv=S.gear[id]||0;if(lv>=g.lv.length-1)return;const c=g.cost[lv+1];if(S.gems<c){toast(`You need <b>${c-S.gems}</b> more gems. Smash things and beat gloomies!`);SFX.bad();return}
  S.gems-=c;S.gear[id]=lv+1;SFX.buy();buzz([10,30,10]);if(id==='suit'){PL.hp=maxHp();hearts()}save();setHUD();renderMenu()}
function buyWep(id){const lv=S.weps[id]||0;if(!lv||lv>=3)return;const c=WEPS[id].cost[lv];if(S.gems<c){toast(`You need <b>${c-S.gems}</b> more gems.`);SFX.bad();return}S.gems-=c;S.weps[id]=lv+1;SFX.buy();buzz([10,30,10]);holdWeapon();save();setHUD();renderMenu()}
function renderMenu(){
  $('mh').innerHTML=TABS.map(([k,n,i])=>`<button class="t ${menuTab===k?'on':''}" data-t="${k}">${icn(i)}${n}${(k==='me'&&S.badge.me)||(k==='gear'&&(S.badge.gear||canUpgrade()))?'<i class="dot"></i>':''}</button>`).join('')+`<button class="x" id="mx" aria-label="Close">${icn('x')}</button>`;
  $('mh').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{menuTab=b.dataset.t;SFX.ui();renderMenu();$('mc').scrollTop=0});$('mx').onclick=closeMenu;
  $('menu').classList.toggle('tall',menuTab!=='me');$('menu').classList.toggle('me',menuTab==='me');
  const dock=cine.k==='play'&&W.ship&&PL.pos.distanceTo(W.ship.g.position)<7;let h='';
  if(menuTab==='me'){S.badge.me=0;const cats=[['hat','Hats','hat'],['face','Face','face'],['back','Back','back'],['neck','Neck','neck'],['colors','Colors','colors']];
    h=`<div class="chars">${CHARS.map(c=>{const ok=!!S.chars[c.id];return`<button class="ch ${S.char===c.id?'sel':''} ${ok?'':'lk'}" data-c="${c.id}">${ok?thumb('head:'+c.id):`<span class="th ic">${icn('lock')}</span>`}<span>${ok?c.n:'???'}</span></button>`}).join('')}</div>
      <div class="cats">${cats.map(([k,n])=>`<button class="${meCat===k?'on':''}" data-k="${k}">${n}</button>`).join('')}</div>`;
    const item=(sl,i,it)=>{const own=owns(sl,i),sel=S.look[sl]===i,[src,v]=it.src.split(':');const art=thumbFor({cos:[sl,i]});return`<button class="it ${sel?'sel':''} ${own?'':'lk'}" data-s="${sl}" data-i="${i}">${art}<span>${it.n}</span>${own?'':src==='shop'?`<em>${gemTag(v)}</em>`:`<em class="lkt">${icn('lock')}</em>`}</button>`};
    if(meCat==='colors')[['suit','Suit color'],['acc','Accent'],['skin','Skin'],['eyes','Eyes'],['trail','Sparkle trail']].forEach(([sl,n])=>{h+=`<h3>${n}</h3><div class="grid">${SLOTL[sl].map((it,i)=>sl==='eyes'?eyeItem(i,it):item(sl,i,it)).join('')}</div>`});
    else h+=`<div class="grid">${SLOTL[meCat].map((it,i)=>item(meCat,i,it)).join('')}</div>`;
    h+=`<p class="hint">${touchDev?'Drag the character to spin. Pinch to zoom.':'Drag to spin. Scroll to zoom.'} Locked items say how to get them.</p>`}
  else if(menuTab==='gear'){S.badge.gear=0;
    h=`<div class="gemsbar">${icn('gem')}<b>${S.gems}</b><span>gems · smash things, beat gloomies, open chests and win mini-games</span></div><h3>Weapons</h3><div class="ls">${WORDER.map(id=>{const w=WEPS[id],lv=S.weps[id]||0;
      if(!lv)return`<div class="lk"><span class="tw">${thumb('wep:'+id,'dim')}</span><span><b>???</b><small>${srcTxt(w.src)}</small></span><em></em></div>`;
      return`<div class="${S.wep===id?'eq':''}"><span class="tw">${thumb('wep:'+id)}</span><span><b>${w.n}</b><small>${w.d}</small><span class="lv">${[1,2,3].map(k=>`<i class="${k<=lv?'on':''}"></i>`).join('')}<small>${w.lv[lv-1]}${lv<3?' → '+w.lv[lv]:''}</small></span></span><span class="acts">${S.wep===id?'<em>Holding</em>':`<button class="btn sec sm" data-eq="${id}">Hold</button>`}${lv<3?`<button class="btn ${S.gems>=w.cost[lv]?'pri':'sec'} sm" data-up="${id}">${icn('up')}${gemTag(w.cost[lv])}</button>`:'<em>Max</em>'}</span></div>`}).join('')}</div>
    <h3>Suit upgrades</h3><div class="ls">${GEAR.map(g=>{const lv=S.gear[g.id]||0,mx=g.lv.length-1,ok=!g.need||has(g.need);if(!ok)return`<div class="lk"><span class="ic">${icn(g.i)}</span><span><b>${g.n}</b><small>Unlocks with the ${TECH.find(t=>t.id===g.need).n}</small></span><em></em></div>`;
      return`<div><span class="ic">${icn(g.i)}</span><span><b>${g.n}</b><small>${g.lv[lv]}${lv<mx?' → '+g.lv[lv+1]:''}</small><span class="lv">${g.lv.map((_,k)=>`<i class="${k<=lv?'on':''}"></i>`).join('')}</span></span>${lv<mx?`<button class="btn ${S.gems>=g.cost[lv+1]?'pri':'sec'} sm" data-g="${g.id}">${icn('up')}${gemTag(g.cost[lv+1])}</button>`:'<em>Max</em>'}</div>`}).join('')}</div>
    <h3>Moves</h3><div class="ls">${TECH.map(t=>{const ok=has(t.id);return`<div class="${ok?'':'lk'}"><span class="ic ${ok?'ok':''}">${icn(t.ic)}</span><span><b>${t.n}</b><small>${ok?t.d:t.src.startsWith('sparks')?`Collect ${t.src.split(':')[1]} sparks`:`Beat ${BOSSD[CAMP[+t.src.split(':')[1]].boss].n}`}</small></span>${ok?`<button class="btn sec sm" data-show="${t.id}">Show me</button>`:'<em></em>'}</div>`}).join('')}</div>`}
  else if(menuTab==='map'){h=`<h2>Worlds</h2><p>${dock?'Tap a world you\'ve visited to fly there.':'Stand by your ship to fly between worlds you\'ve visited.'}</p><div class="worlds">${CAMP.map((C,i)=>{const vis=i<=S.maxCh,cur=W.D.ci===i&&!W.D.pocket,l=worldList(i),d=l.filter(x=>x.done).length;
      return`<div class="wc ${cur?'cur':''} ${vis?'':'lk'}" data-w="${i}"><span class="tw">${vis?thumb('world:'+i):`<span class="th ic">${icn('lock')}</span>`}</span><span><b>${vis?C.name:'???'}</b><small>Chapter ${i+1}${cur?' · you are here':''}</small>${vis?`<span class="pips">${l.map(x=>`<i class="${x.done?'on':''}" title="${x.t}">${icn(x.ic)}</i>`).join('')}</span>`:''}</span>${vis?`<em>${d}/${l.length}</em>`:'<em></em>'}</div>`+(mapOpen===i&&vis?`<div class="wl">${l.map(x=>`<div class="${x.done?'ok':''}">${icn(x.done?'check':x.ic)}<span>${x.t}</span><small>${x.v||''}</small></div>`).join('')}${!cur&&S.parts.includes(2)?`<button class="btn pri sm" data-go="${i}" ${dock?'':'disabled'}>Fly to ${C.name}</button>`:''}${!cur&&!S.parts.includes(2)?'<p>Fix the chrono compass (part 3) to fly back to old worlds.</p>':''}</div>`:'')}).join('')}</div>`}
  else if(menuTab==='story'){const ch=Math.min(8,S.maxCh);h=`${collectionHTML()}<h2>The story so far</h2><div class="story">${STORY0.map(l=>`<p>${l}</p>`).join('')}${CAMP.slice(0,ch+1).map((C,i)=>`<div class="sc"><span class="tw">${thumb('boss:'+C.boss)}</span><span><b>Chapter ${i+1}: ${C.name}</b><small>${STORYW[i][1]}</small>${S.bosses[i]?`<small class="ok">${BOSSD[C.boss].n}: “${BOSSD[C.boss].cure}”</small>`:''}</span></div>`).join('')}</div>
    <h3>Journey</h3><div class="stats"><div><b>${S.parts.length}/8</b><small>Ship parts</small></div><div><b>${Object.keys(S.bosses).length}</b><small>Bosses cured</small></div><div><b>${Object.values(S.games).filter(m=>m).length}</b><small>Mini-games won</small></div><div><b>${Object.keys(S.chests).length}</b><small>Chests</small></div><div><b>${S.kills}</b><small>Gloomies</small></div><div><b>${S.broke}</b><small>Things smashed</small></div></div>
    <h3>Controls</h3><p class="keys">${touchDev?'Left side: walk (push far to run). Right side: look, pinch to zoom. <b>Jump</b> (tap again for double jump, hold for jetpack). <b>Attack</b> aims for you. The <b>wheel</b> switches weapons. <b>Stomp</b>, <b>Dash</b> and <b>Board</b> appear when you learn them. <b>Action</b> pops up near people and things.':'<kbd>WASD</kbd> move · <kbd>Shift</kbd> run · <kbd>Space</kbd> jump (hold for jetpack) · drag to look · scroll or <kbd>Z</kbd> zoom · click or <kbd>F</kbd> attack (hold for beam) · <kbd>Q</kbd> weapon wheel · <kbd>1</kbd>-<kbd>9</kbd> weapons · <kbd>C</kbd> stomp · <kbd>R</kbd> dash · <kbd>V</kbd> hoverboard · <kbd>E</kbd> action · <kbd>B</kbd> or <kbd>Tab</kbd> bag. Gamepads work too.'}</p>`}
  else{h=`<h2>Settings</h2><div class="set"><label>Sound<input type="checkbox" id="oSnd" ${S.snd?'checked':''}></label><label>Volume<input type="range" id="oVol" min="0" max="1" step=".05" value="${S.vol}"></label><label>Music<input type="range" id="oMus" min="0" max="1" step=".05" value="${S.mus}"></label>
    <label>Vibration<input type="checkbox" id="oHap" ${S.hap?'checked':''}></label><label>Graphics<select id="oQ">${['high','med','low'].map(q=>`<option value="${q}" ${S.q===q?'selected':''}>${{high:'High (shadows + glow)',med:'Medium (glow)',low:'Low (fastest)'}[q]}</option>`).join('')}</select></label></div>
    <label>Camera speed<input type="range" id="oCs" min="40" max="200" value="${Math.round((S.camSens||1)*100)}"></label><label>Invert up/down look<input type="checkbox" id="oIy" ${S.invY?'checked':''}></label><label>Auto lock-on (shots home in on targets)<input type="checkbox" id="oAl" ${S.autoLock?'checked':''}></label><p>Vibration works on Android. iPhones don't let web pages vibrate.</p><div class="row" style="justify-content:flex-start;margin-top:10px"><button class="btn pri sm" id="oUI">Move &amp; resize buttons</button><button class="btn sec sm" id="oSv">Copy save code</button><button class="btn sec sm" id="oLd">Load save code</button><button class="btn sec sm" id="oTut">Show all tips again</button><button class="btn sec sm" id="oRst">Start over</button></div>`}
  $('mc').innerHTML=h;const q=s=>$('mc').querySelectorAll(s);
  q('[data-c]').forEach(b=>b.onclick=()=>{const c=CHARS.find(x=>x.id===b.dataset.c);if(!S.chars[c.id]){toast(`<b>${srcTxt(c.src)}</b> to unlock this friend.`);SFX.bad();return}S.char=c.id;S.look.skin=-1;equipLook();SFX.equip();voice({civ:{voice:{f:500*c.voice,w:'triangle',q:1600}}},1,.8,4);save();keepScroll()});
  q('[data-k]').forEach(b=>b.onclick=()=>{meCat=b.dataset.k;SFX.ui();renderMenu()});
  q('[data-s]').forEach(b=>b.onclick=()=>{const sl=b.dataset.s,i=+b.dataset.i,it=SLOTL[sl][i];if(!owns(sl,i)){const[src,v]=it.src.split(':');if(src==='shop'){if(S.gems>=+v){if(b.dataset.arm){S.gems-=+v;grant(sl,i);S.badge.me=0;S.look[sl]=i;equipLook();SFX.buy();save();setHUD();keepScroll()}else{b.dataset.arm=1;b.querySelector('span').textContent='Buy?';SFX.ui()}}else{toast(`You need <b>${+v-S.gems}</b> more gems for this.`);SFX.bad()}return}toast(`<b>${srcTxt(it.src)}</b> to unlock this.`);SFX.bad();return}
    S.look[sl]=i;equipLook();SFX.equip();buzz(8);save();keepScroll()});
  q('[data-g]').forEach(b=>b.onclick=()=>buyGear(b.dataset.g));q('[data-up]').forEach(b=>b.onclick=()=>buyWep(b.dataset.up));q('[data-eq]').forEach(b=>b.onclick=()=>{equipWep(b.dataset.eq);renderMenu()});
  q('[data-show]').forEach(b=>b.onclick=()=>{closeMenu();learnTech(b.dataset.show)});
  q('[data-w]').forEach(b=>b.onclick=()=>{const i=+b.dataset.w;if(i>S.maxCh)return;mapOpen=mapOpen===i?-1:i;SFX.ui();keepScroll()});q('[data-go]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(dock)travelTo(+b.dataset.go)});
  if(menuTab==='set'){$('oSnd').onchange=e=>{S.snd=e.target.checked;aInit();setVol();save()};$('oVol').oninput=e=>{S.vol=+e.target.value;setVol();save()};$('oMus').oninput=e=>{S.mus=+e.target.value;setVol();save()};$('oHap').onchange=e=>{S.hap=e.target.checked;save();buzz(30)};
    $('oQ').onchange=e=>{S.q=e.target.value;applyQuality();save()};if($('oCs'))$('oCs').oninput=e=>{S.camSens=e.target.value/100;save()};if($('oIy'))$('oIy').onchange=e=>{S.invY=e.target.checked;save()};if($('oAl'))$('oAl').onchange=e=>{S.autoLock=e.target.checked;save();if(window.drawLock)drawLock()};if($('oUI'))$('oUI').onclick=()=>{closeMenu();uiEdit(true)};if($('oSv'))$('oSv').onclick=()=>{closeMenu();saveCodeCard()};if($('oLd'))$('oLd').onclick=()=>{closeMenu();loadCodeCard()};$('oTut').onclick=()=>{S.learned={};save();closeMenu();toast('Tips will show again as you play.')};
    confirm2($('oRst'),'Tap again to erase everything',()=>{const k={snd:S.snd,vol:S.vol,mus:S.mus,hap:S.hap,q:S.q};S=Object.assign(fresh(),k);flush();location.reload()})}
  setHUD()}
function eyeItem(i,it){const own=owns('eyes',i),sel=S.look.eyes===i,[src,v]=it.src.split(':');return`<button class="it ${sel?'sel':''} ${own?'':'lk'}" data-s="eyes" data-i="${i}"><span class="th ic">${['●●','✦✦','‿‿','★★','♥♥','◉◉','@@','◠‿','◕◕','··','^^','ಠಠ','●●','××','◎◎'][i]||'●●'}</span><span>${it.n}</span>${own?'':src==='shop'?`<em>${gemTag(v)}</em>`:''}</button>`}
function keepScroll(){const y=$('mc').scrollTop;renderMenu();$('mc').scrollTop=y}
/* ---------- weapon wheel ---------- */
function openWheel(){const own=WORDER.filter(hasW);if(own.length<2||cine.k!=='play')return;const el=$('wheel'),n=own.length,R=Math.min(130,innerWidth*.3);el.innerHTML=`<div class="wc0">${icn('wheel')}<span>Pick a weapon</span></div>`+own.map((id,i)=>{const a=i/n*TAU-Math.PI/2;return`<button class="wb ${S.wep===id?'on':''}" style="transform:translate(${Math.cos(a)*R}px,${Math.sin(a)*R}px);--c:${WEPS[id].c}" data-w="${id}">${thumb('wep:'+id)}<span>${WEPS[id].n}</span></button>`}).join('');
  el.classList.add('on');PAUSED=true;SFX.wheel();el.querySelectorAll('[data-w]').forEach(b=>b.onclick=e=>{e.stopPropagation();equipWep(b.dataset.w);closeWheel()});el.onclick=()=>closeWheel()}
function closeWheel(){$('wheel').classList.remove('on');if(!cardOn)PAUSED=false}
/* ---------- input ---------- */
const NOKEY=['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'],maxZ=()=>W?W.R*3.2:60;
const zoomToggle=()=>{const big=PL.zt>18.5;PL.zt=big?9:maxZ();PL.pitch=.3;PL.zoomed=true;SFX.ui();toast(big?'Back to Pip.':'Planet view. Tap Map again to go back.')};
addEventListener('keydown',e=>{
  if(cardOn&&(e.code==='Enter'||e.code==='Space'||e.code==='Escape')){const b=$('pcard').querySelector('[data-b="0"]');if(b)b.click();e.preventDefault();return}
  if($('wheel').classList.contains('on')){const di=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9'].indexOf(e.code),own=WORDER.filter(hasW);if(di>=0&&own[di]){equipWep(own[di])}closeWheel();e.preventDefault();return}
  if(codexOpen){if(e.code==='Escape'||e.code==='KeyB'||e.code==='Tab'||e.code==='KeyM'){closeMenu();e.preventDefault()}return}
  if(NOKEY.includes(e.code))e.preventDefault();if(e.repeat)return;keys[e.code]=true;aInit();
  if(cine.k==='menu'){if(e.code==='Enter'||e.code==='Space')begin();return}
  if(document.body.classList.contains('cin')&&(e.code==='Escape'||e.code==='Enter')){skipCine();return}
  if(e.code==='Space')inp.jumpPress=true;if(e.code==='KeyE'||e.code==='Enter')inp.act=true;if(e.code==='KeyB'||e.code==='Tab'||e.code==='KeyM'||e.code==='Escape')openMenu();
  if(e.code==='KeyF')inp.fire=true;if(e.code==='KeyQ')openWheel();if(e.code==='KeyR')inp.dash=true;if(e.code==='KeyV')toggleBike();if(e.code==='KeyZ')zoomToggle();if(e.code==='KeyC'||e.code==='ControlLeft')inp.stomp=true;
  const di=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9'].indexOf(e.code),own=WORDER.filter(hasW);if(di>=0&&own[di]&&cine.k==='play')equipWep(own[di]);
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;inp.tj=false;inp.fireHeld=false});
const tp=new Map(),ward=()=>codexOpen&&menuTab==='me';
canvas.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
['act','btnrow','tc'].forEach(id=>$(id).addEventListener('touchstart',e=>e.preventDefault(),{passive:false}));
addEventListener('gesturestart',e=>e.preventDefault());
// touch roles: left side steers, right side looks, two fingers together pinch-zoom (any direction)
const endJoy=()=>{joy=null;$('joyB').classList.remove('on');$('joyK').style.transform='';inp.x=inp.y=0};
const startJoy=(id,x,y)=>{joy={id,ox:x,oy:y,x:0,y:0};const jb=$('joyB');jb.style.left=x+'px';jb.style.top=y+'px';jb.classList.add('on');$('joyH').classList.add('used')};
const startPinch=(a,b)=>{const A=tp.get(a),B=tp.get(b);if(!A||!B)return;if(joy&&(joy.id===a||joy.id===b))endJoy();if(look&&(look.id===a||look.id===b))look=null;pinch={a,b,d:Math.hypot(A.x-B.x,A.y-B.y)||1,z:ward()?WARD.d:PL.zt}};
canvas.addEventListener('pointerdown',e=>{aInit();if(PAUSED&&!ward())return;
  if(e.pointerType==='mouse'){if(e.button===2&&!ward()){inp.fireHeld=true;return}drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),mv:0};try{canvas.setPointerCapture(e.pointerId)}catch(_){}return}
  document.body.classList.add('touch');const now=performance.now();
  if(e.isPrimary){tp.clear();if(joy)endJoy();look=null;pinch=null}   // first finger down: wipe any ghost touches iOS forgot to end
  for(const [id,q] of tp)if(now-q.lt>6000){tp.delete(id);if(joy&&joy.id===id)endJoy();if(look&&look.id===id)look=null;if(pinch&&(pinch.a===id||pinch.b===id))pinch=null}
  try{canvas.setPointerCapture(e.pointerId)}catch(_){}
  tp.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:now,lt:now});
  if(pinch)return;
  const others=[...tp.entries()].filter(([id])=>id!==e.pointerId);
  if(others.length===1){const [oid,o]=others[0],dd=Math.hypot(o.x-e.clientX,o.y-e.clientY),close=dd<150,near=dd<Math.min(innerWidth,innerHeight)*.5,fresh=now-o.t<400&&Math.hypot(o.x-o.sx,o.y-o.sy)<36,bothRight=look&&look.id===oid&&e.clientX>=innerWidth*.45;
    if(close||(fresh&&near)||bothRight){startPinch(oid,e.pointerId);return}}
  if(!ward()&&e.clientX<innerWidth*.45&&!joy)startJoy(e.pointerId,e.clientX,e.clientY);
  else if(!look){look={id:e.pointerId,x:e.clientX,y:e.clientY};}
});
const pMove=e=>{
  if(drag&&e.pointerId===drag.id){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.mv+=Math.abs(dx)+Math.abs(dy);if(ward())WARD.yaw+=dx*.01;else{const k=S.camSens||1;inp.yaw+=dx*.0055*k;inp.pitch+=dy*.004*k*(S.invY?-1:1);PL.looked=(PL.looked||0)+Math.abs(dx)*.0055}drag.x=e.clientX;drag.y=e.clientY;PL.lastLook=performance.now()}
  const q=tp.get(e.pointerId);if(!q)return;q.x=e.clientX;q.y=e.clientY;q.lt=performance.now();
  if(pinch&&(e.pointerId===pinch.a||e.pointerId===pinch.b)){const a=tp.get(pinch.a),b=tp.get(pinch.b);if(a&&b){const k=pinch.d/(Math.hypot(a.x-b.x,a.y-b.y)||1);if(ward())WARD.d=clamp(pinch.z*k,1.6,7);else{PL.zt=clamp(pinch.z*k,5,maxZ());PL.zoomed=true}}return}
  if(joy&&e.pointerId===joy.id){let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const l=Math.hypot(dx,dy),mx=55;if(l>mx){dx*=mx/l;dy*=mx/l;joy.ox=e.clientX-dx;joy.oy=e.clientY-dy;const jb=$('joyB');jb.style.left=joy.ox+'px';jb.style.top=joy.oy+'px'}joy.x=dx/mx;joy.y=-dy/mx;$('joyK').style.transform=`translate(${dx}px,${dy}px)`}
  if(look&&e.pointerId===look.id){const dx=e.clientX-look.x,dy=e.clientY-look.y;if(ward())WARD.yaw+=dx*.012;else{const k=S.camSens||1;inp.yaw+=dx*.008*k;inp.pitch+=dy*.005*k*(S.invY?-1:1);PL.looked=(PL.looked||0)+Math.abs(dx)*.008}look.x=e.clientX;look.y=e.clientY;PL.lastLook=performance.now()}};
canvas.addEventListener('pointermove',pMove);
const pUp=e=>{const had=tp.get(e.pointerId);tp.delete(e.pointerId);if(e.pointerType==='mouse'&&e.button===2){inp.fireHeld=false;return}
  if(drag&&e.pointerId===drag.id){if(drag.mv<6&&performance.now()-drag.t<260&&cine.k==='play'&&!codexOpen&&!PAUSED)inp.fire=true;drag=null}
  if(joy&&e.pointerId===joy.id)endJoy();
  if(look&&e.pointerId===look.id)look=null;
  if(pinch&&(e.pointerId===pinch.a||e.pointerId===pinch.b)){const rest=pinch.a===e.pointerId?pinch.b:pinch.a;pinch=null;const r=tp.get(rest);
    if(r){if(r.x<innerWidth*.45&&!joy&&!ward())startJoy(rest,r.x,r.y);else if(!look)look={id:rest,x:r.x,y:r.y}}}};
canvas.addEventListener('pointerup',pUp);canvas.addEventListener('pointercancel',pUp);canvas.addEventListener('lostpointercapture',e=>{if(tp.has(e.pointerId))pUp(e)});
addEventListener('blur',()=>{tp.clear();if(joy)endJoy();look=null;pinch=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden){tp.clear();if(joy)endJoy();look=null;pinch=null}});
canvas.addEventListener('wheel',e=>{e.preventDefault();if(ward())WARD.d=clamp(WARD.d*(1+e.deltaY*.0012),1.6,7);else{PL.zt=clamp(PL.zt*(1+e.deltaY*.0012),5,maxZ());PL.zoomed=true}},{passive:false});
const hold=(el,dn,upf)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();aInit();if(PAUSED&&el.id!=='bBag')return;el.classList.add('dn');el.classList.remove('spot');dn()});['pointerup','pointercancel','pointerleave'].forEach(t=>el.addEventListener(t,()=>{el.classList.remove('dn');if(upf)upf()}))};
hold($('bJ'),()=>{inp.jumpPress=true;inp.tj=true;buzz(6)},()=>{inp.tj=false});hold($('bA'),()=>{inp.act=true;buzz(6)});hold($('bS'),()=>{inp.stomp=true;buzz(6)});
hold($('bF'),()=>{inp.fire=true;inp.fireHeld=true},()=>{inp.fireHeld=false});hold($('bW'),()=>openWheel());hold($('bD'),()=>{inp.dash=true});hold($('bV'),()=>toggleBike());
hold($('bBag'),()=>{if(PAUSED&&cardOn&&!cardOn.qte){CARDQ.length=0;nextCard()}if(!PAUSED&&cine.k==='play')openMenu()});hold($('bZoom'),()=>zoomToggle());$('skip').addEventListener('click',()=>skipCine());$('wc').addEventListener('click',()=>{if(cine.k==='play'&&!W.D.pocket){mapOpen=W.D.ci;openMenu('map')}});
$('endGo').addEventListener('click',()=>{$('end').classList.remove('on');cine={k:'play',t:0};showUI(true);hearts();setHUD()});
if(touchDev)document.body.classList.add('touch');
function gather(){
  let x=0,y=0;if(keys.KeyD||keys.ArrowRight)x++;if(keys.KeyA||keys.ArrowLeft)x--;if(keys.KeyW||keys.ArrowUp)y++;if(keys.KeyS||keys.ArrowDown)y--;
  let m=Math.hypot(x,y);if(m>1){x/=m;y/=m}
  inp.touchMag=0;if(joy){x+=joy.x;y+=joy.y;inp.touchMag=Math.hypot(joy.x,joy.y)}
  inp.run=!!(keys.ShiftLeft||keys.ShiftRight);let gA=false,gF=false;
  let pads=null;try{pads=navigator.getGamepads?navigator.getGamepads():null}catch(e){}
  const gp=pads&&pads[0];
  if(gp&&gp.connected){const dz=v=>Math.abs(v||0)<.15?0:v,ax=gp.axes,bt=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed),edge=i=>bt(i)&&!gpPrev[i];
    x+=dz(ax[0]);y-=dz(ax[1]);inp.yaw+=dz(ax[2])*.05;inp.pitch+=dz(ax[3])*.035;if(Math.hypot(dz(ax[0]),dz(ax[1]))>.92||bt(10))inp.run=true;
    gA=bt(0);gF=bt(7);if(edge(0)){aInit();if(cardOn){const b=$('pcard').querySelector('[data-b="0"]');if(b)b.click()}else if(cine.k==='menu')begin();else inp.jumpPress=true}if(edge(2))inp.act=true;if(edge(1))inp.stomp=true;if(edge(9))codexOpen?closeMenu():openMenu();if(edge(8))zoomToggle();
    if(edge(4))swapWeapon(-1);if(edge(5))swapWeapon(1);if(edge(3))toggleBike();if(edge(6))inp.dash=true;if(edge(12))PL.zt=clamp(PL.zt*.8,3.5,maxZ());if(edge(13))PL.zt=clamp(PL.zt*1.25,3.5,maxZ());
    for(let i=0;i<gp.buttons.length;i++)gpPrev[i]=bt(i)}
  m=Math.hypot(x,y);if(m>1){x/=m;y/=m}inp.x=x;inp.y=y;inp.jumpHeld=!!keys.Space||inp.tj||gA;inp.fireAuto=!!keys.KeyF||inp.fireHeld||gF;
}
/* ---------- start ---------- */
function initStart(){const go=$('go');if(S.started&&S.intro){go.textContent='Continue · '+(S.home?'Moonberry':CAMP[S.ch].name)}
  $('hint').innerHTML=touchDev?'Sound on is best · you can play sideways too':'<kbd>WASD</kbd> move · <kbd>Space</kbd> jump · click to attack · <kbd>E</kbd> action · <kbd>B</kbd> bag · sound on is best'}
function begin(){if(cine.k!=='menu')return;if(codexOpen)closeMenu();S.started=true;aInit();$('start').classList.add('gone');
  if(!S.intro){const d=new Date();S.lastDay=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();S.streak=1;startIntro()}else{placePlayer({ship:true});arrive({ship:true});later(3.5,dailyGift)}save()}
$('go').addEventListener('click',begin);$('cust').addEventListener('click',()=>{aInit();openMenu('me')});
/* ---------- loop ---------- */
function closeup(dt){const up=PL.pos.clone().normalize(),fd=PL.face.clone().applyAxisAngle(up,WARD.yaw),r=_r.crossVectors(fd,up).normalize(),nar=innerWidth<700&&innerHeight>innerWidth;
  _cp.copy(PL.pos).addScaledVector(up,1.15+WARD.d*.08).addScaledVector(fd,WARD.d);_tg.copy(PL.pos).addScaledVector(up,nar?.05+WARD.d*.05:.85).addScaledVector(r,nar?0:-WARD.d*.32);
  camera.position.lerp(_cp,damp(6,dt));camera.up.copy(up);camera.lookAt(_tg);const a=PL.al.arms[1];if(a){a.p.rotation.z=2.4+Math.sin(clock*6)*.35;a.p.rotation.x=0}}
function wardFx(on){if(wardFx.on===on)return;wardFx.on=on;if(bloom)bloom.strength=on?.14:(W&&W.bloomK)||.38;(PL.al&&PL.al.bulbS||[]).forEach(s=>s.visible=!on);if(bloop)bloop.hide=on}
function step(dt){
  wardFx(!!(codexOpen&&menuTab==='me'));thumbStep();
  if(cine.k==='menu'){if(codexOpen&&menuTab==='me')closeup(dt);else{menuA+=dt*.05;const R=W.R,c=W.village,x=new V3(),z=new V3();tangent(c,x,z);camera.position.copy(c).multiplyScalar(R*2.2).addScaledVector(x,Math.cos(menuA)*R*1.6).addScaledVector(z,Math.sin(menuA)*R*1.6);camera.up.copy(c);camera.lookAt(c.clone().multiplyScalar(R*.6))}
    animWorld(dt);fxStep(dt);env(camera.position.clone().normalize());poseOf(dt);setPrompt('');aFrame(dt);return}
  const paused=PAUSED||codexOpen;
  if(!paused){tqStep(dt);gather();animWorld(dt);fxStep(dt);debStep(dt);wobStep(dt);gemStep(dt);updProj(dt);updHaz(dt);updPicks(dt);updWeather(dt);updEnemies(dt);spireStep(dt);bossStep(dt);rebuildStep(dt);animSite(dt);mgStep(dt);musAct(dt);tutorStep(dt);npcStep(dt)}
  else{inp.yaw=inp.pitch=0}
  aFrame(dt);
  PL.dist=lerp(PL.dist,PL.zt,damp(6,dt));PL.shake=Math.max(0,PL.shake-dt*1.8);
  const ctl=cine.k==='play'&&!paused;
  if(!paused&&['play','arrive','faint','part','boss','cured','seal'].includes(cine.k))updatePlayer(dt,ctl);else if(!paused){inp.yaw=inp.pitch=0}
  if(ctl)PL.moved=(PL.moved||0)+PL.vel.length()*dt;
  if(cine.k!=='tunnel'&&(!PAUSED||codexOpen))poseOf(dt);
  if(ctl){if(inp.fire||inp.fireAuto)fire();spawnTick(dt)}inp.fire=false;inp.stomp=ctl&&inp.stomp;beamStep(dt);
  const up=PL.pos.clone().normalize();
  if(cine.k==='play'){if(codexOpen&&menuTab==='me')closeup(dt);else if(!PAUSED){const pv=camFollow();camera.position.lerp(_cp,pv<.4?Math.min(1,damp(28,dt)):damp(10,dt));camera.up.lerp(PL.camUpT||up,damp(6,dt)).normalize();camera.lookAt(_lk)}}
  else if(!paused||cine.k!=='play'){const r=cineStep(dt);if(r==='tun')return'tun'}
  env(up);
  if(ctl)interact(dt);else{bubble(null);inp.act=false}
  hudStep(dt);
}
function setPrompt(){}
function frame(now){requestAnimationFrame(frame);let dt=(now-last)/1000;last=now;if(!(dt>0))dt=.016;if(dt>.1)dt=.1;if(HS.t>0){HS.t-=dt;dt*=HS.s}clock+=dt;
  if(window.__lineup)return;try{const r=step(dt);if(r==='tun')renderFrame(tunScene,tunCam);else renderFrame(scene,camera)}catch(err){if(!frame.err){frame.err=1;console.error(err&&err.stack||err)}}
  if(saveT>0){saveT-=dt;if(saveT<=0)flush()}}
addEventListener('pagehide',flush);
$('obj').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();bloopGuide()});
$('dlg').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dlgNext()});
applyUI();
(function hudIcons(){const L=(id,ic,lab)=>{const e=$(id);const k=e.querySelector('kbd');const kh=k?k.outerHTML:'';const cd=e.querySelector('.cd');e.innerHTML=kh+icn(ic)+(lab?`<span>${lab}</span>`:'')+(cd?'<i class="cd"></i>':'')};
  L('bJ','jump','Jump');L('bS','stomp','Pound');L('bD','dash','Dash');L('bV','board','Board');
  $('bZoom').innerHTML=icn('zoom')+'<span>Map</span>';$('bBag').innerHTML=icn('bag')+'<span>Bag</span><b id="bdg"></b>';
  $('sh').innerHTML=icn('gem')+'<span id="shn">0</span>';$('pt').innerHTML=icn('part')+'<span id="ptn">0/8</span>';})();
buildBloop();equipLook();
if(S.home&&S.intro){W=buildWorld(homeD());placePlayer({ship:true})}else loadWorld(S.ch||0,{});PL.hp=maxHp();applyQuality();setVol();initStart();hearts();
requestAnimationFrame(frame);
window.__sa={get W(){return W},PL,CAM,camera,atk:(...a)=>startAtk(...a),BSIG,inp,DV,S:()=>S,cine:()=>cine,begin,takeSpark,loadWorld,arrive,collectPart,spawnEnemy,openMenu,closeMenu,travelTo,finishIntro,addHazard,toggleBike,fire,breakProp,skipCine,swapWeapon,equipWep,giveReward,startExit,breakSeal,enterGame,startPocket,openGameCard,learn,showCard,nextCard,get cardOn(){return cardOn},get PAUSED(){return PAUSED},weakHit,bossAims,bossHit,bossDown,openChest,hitSpire,dlgNext,startFinale,openWheel,closeWheel,
  inp,keys,camera,scene,renderer,WARD,get bloom(){return bloom},setCine:c=>{cine=c},get clock(){return clock},equipLook,showUI,hearts,setHUD,applyQuality,placePlayer,puff,later,
  cards(){const out=[];for(let i=0;i<12&&PAUSED&&cardOn;i++){out.push(cardOn.title);nextCard()}return out},
  audio:()=>({st:A.c&&A.c.state,mus:MUS.id,i:MUS.i,amb:!!A.amb}),
  lineup(looks,yaw){const sc=new G.Scene();sc.background=new G.Color('#3a4a6a');sc.add(new G.HemisphereLight('#ffffff','#556',1.1));const dl=new G.DirectionalLight('#fff',.9);dl.position.set(2,4,5);sc.add(dl);
    const n=looks.length,cols=Math.min(n,6),rows=Math.ceil(n/cols);looks.forEach((L,i)=>{const a=buildAlien(L,1);a.g.position.set((i%cols-(cols-1)/2)*1.25,-(i/cols|0)*1.9,0);a.g.rotation.y=yaw||0;sc.add(a.g)});
    const cam=new G.PerspectiveCamera(30,innerWidth/innerHeight,.1,100);cam.position.set(0,-(rows-1)*.95+.8,Math.max(cols*1.25,rows*1.9*innerWidth/innerHeight)*1.75+2);cam.lookAt(0,-(rows-1)*.95+.8,0);
    window.__lineup=true;renderer.setRenderTarget(null);renderer.render(sc,cam);return n},
  funGo:k=>{const r=Math.random;Math.random=()=>k===0?.1:.9;try{funStart()}finally{Math.random=r}},
  dbg:()=>({joy,look,pinch,n:tp.size}),
  sim(sec){const n=Math.round(sec*30);for(let i=0;i<n;i++){clock+=1/30;step(1/30)}return cine.k},
  tick(dt){clock+=dt;const r=step(dt);if(r==='tun'){if(window.__tunHook)window.__tunHook(tunCam,dt);renderFrame(tunScene,tunCam)}else{if(window.__camHook)window.__camHook(camera,dt);renderFrame(scene,camera)}return r}};
})();
</script>
</body>
</html>
