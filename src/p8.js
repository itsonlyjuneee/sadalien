
/* ---------- input ---------- */
const NOKEY=['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
addEventListener('keydown',e=>{
  if(codexOpen){if(e.code==='Escape'||e.code==='KeyM'||e.code==='Tab'){closeCodex();e.preventDefault()}return}
  if(NOKEY.includes(e.code))e.preventDefault();if(e.repeat)return;keys[e.code]=true;aInit();
  if(cine.k==='menu'){if(e.code==='Enter'||e.code==='Space')begin();return}
  if(e.code==='Space')inp.jumpPress=true;if(e.code==='KeyE'||e.code==='Enter')inp.act=true;if(e.code==='KeyQ')ascend();if(e.code==='KeyM'||e.code==='Tab')openCodex();if(e.code==='KeyF')inp.dash=true;
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;inp.tj=false});
canvas.addEventListener('pointerdown',e=>{aInit();
  if(e.pointerType==='mouse'){drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId)}catch(_){}return}
  document.body.classList.add('touch');
  if(e.clientX<innerWidth*.45&&!joy){joy={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,y:0};const jb=$('joyB');jb.style.left=e.clientX+'px';jb.style.top=e.clientY+'px';jb.classList.add('on');$('joyHint').style.opacity=0}
  else if(!look)look={id:e.pointerId,x:e.clientX,y:e.clientY};
});
canvas.addEventListener('pointermove',e=>{
  if(drag&&e.pointerId===drag.id){inp.yaw+=(e.clientX-drag.x)*.0055;inp.pitch+=(e.clientY-drag.y)*.004;drag.x=e.clientX;drag.y=e.clientY;PL.lastLook=performance.now()}
  if(joy&&e.pointerId===joy.id){let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const l=Math.hypot(dx,dy),mx=55;if(l>mx){dx*=mx/l;dy*=mx/l}joy.x=dx/mx;joy.y=-dy/mx;$('joyK').style.transform=`translate(${dx}px,${dy}px)`}
  if(look&&e.pointerId===look.id){inp.yaw+=(e.clientX-look.x)*.008;inp.pitch+=(e.clientY-look.y)*.006;look.x=e.clientX;look.y=e.clientY;PL.lastLook=performance.now()}
});
const pUp=e=>{if(drag&&e.pointerId===drag.id)drag=null;if(joy&&e.pointerId===joy.id){joy=null;$('joyB').classList.remove('on');$('joyK').style.transform=''}if(look&&e.pointerId===look.id)look=null};
canvas.addEventListener('pointerup',pUp);canvas.addEventListener('pointercancel',pUp);
canvas.addEventListener('wheel',e=>{e.preventDefault();PL.dist=clamp(PL.dist+e.deltaY*.01,4,18)},{passive:false});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
const hold=(el,dn,upf)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();aInit();el.classList.add('dn');dn()});['pointerup','pointercancel','pointerleave'].forEach(t=>el.addEventListener(t,()=>{el.classList.remove('dn');if(upf)upf()}))};
hold($('bJ'),()=>{inp.jumpPress=true;inp.tj=true;buzz(6)},()=>{inp.tj=false});
hold($('bA'),()=>{inp.act=true;buzz(6)});hold($('bD'),()=>{inp.dash=true});
$('bUp').addEventListener('click',()=>{aInit();ascend()});$('bCx').addEventListener('click',()=>{aInit();openCodex()});
$('bSnd').addEventListener('click',()=>{aInit();S.snd=!S.snd;setVol();save()});
if(touchDev)document.body.classList.add('touch');
function gather(){
  let x=0,y=0;if(keys.KeyD||keys.ArrowRight)x++;if(keys.KeyA||keys.ArrowLeft)x--;if(keys.KeyW||keys.ArrowUp)y++;if(keys.KeyS||keys.ArrowDown)y--;
  let m=Math.hypot(x,y);if(m>1){x/=m;y/=m}
  inp.touchMag=0;if(joy){x+=joy.x;y+=joy.y;inp.touchMag=Math.hypot(joy.x,joy.y)}
  inp.run=!!(keys.ShiftLeft||keys.ShiftRight);let gA=false;
  let pads=null;try{pads=navigator.getGamepads?navigator.getGamepads():null}catch(e){}
  const gp=pads&&pads[0];
  if(gp&&gp.connected){const dz=v=>Math.abs(v||0)<.15?0:v,ax=gp.axes,bt=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed),edge=i=>bt(i)&&!gpPrev[i];
    x+=dz(ax[0]);y-=dz(ax[1]);inp.yaw+=dz(ax[2])*.05;inp.pitch+=dz(ax[3])*.035;const sm=Math.hypot(dz(ax[0]),dz(ax[1]));if(sm>.92||bt(10))inp.run=true;
    gA=bt(0);if(edge(0)){aInit();if(cine.k==='menu')begin();else inp.jumpPress=true}if(edge(2))inp.act=true;if(edge(1))ascend();if(edge(3))codexOpen?closeCodex():openCodex();if(edge(5)||edge(7))inp.dash=true;
    for(let i=0;i<gp.buttons.length;i++)gpPrev[i]=bt(i)}
  m=Math.hypot(x,y);if(m>1){x/=m;y/=m}inp.x=x;inp.y=y;inp.jumpHeld=!!keys.Space||inp.tj||gA;
}
/* ---------- start ---------- */
function initStart(){const go=$('go');if(S.started){const D=chain(S.path).pop();go.textContent='Continue · '+D.name}
  $('hint').innerHTML=touchDev?'Left thumb moves · right thumb looks · sound on is best · progress saves in this browser':'<kbd>WASD</kbd> move · drag to look · <kbd>Space</kbd> jump · <kbd>Shift</kbd> run · <kbd>E</kbd> interact · <kbd>Q</kbd> surface · <kbd>M</kbd> codex · sound on is best'}
function begin(){if(cine.k!=='menu')return;S.started=true;aInit();$('start').classList.add('gone');placePlayer({drop:true});arrive({first:true,nb:false});save()}
$('go').addEventListener('click',begin);
confirm2($('newU'),S.started?'Tap again: fresh universe':'Tap again for a random universe',()=>{const k={snd:S.snd,vol:S.vol,hap:S.hap,hq:S.hq};S=Object.assign(fresh((Math.random()*4294967295)>>>0),k);loadWorld([],{});cine={k:'menu',t:0};begin()});
/* ---------- loop ---------- */
function step(dt){
  gather();animWorld(dt);fxStep(dt);
  if(cine.k==='menu'){menuA+=dt*.06;const R=W.R;camera.position.set(Math.cos(menuA)*R*2.7,R*.95,Math.sin(menuA)*R*2.7);camera.up.set(0,1,0);camera.lookAt(0,R*.38,0);env(camera.position.clone().normalize());W.sky.material.uniforms.day.value=0;W.stars.material.opacity=.95;poseOf(dt);setPrompt('');return}
  const ctl=cine.k==='play'&&!codexOpen;
  if(cine.k!=='dive'&&cine.k!=='up')updatePlayer(dt,ctl);else{inp.yaw=inp.pitch=0}
  poseOf(dt);
  const up=PL.pos.clone().normalize(),fl=$('flash').style;
  if(cine.k==='play'){camFollow(dt);camera.position.lerp(_cp,damp(10,dt));camera.up.lerp(up,damp(8,dt)).normalize();camera.lookAt(_tg)}
  else if(cine.k==='arrive'){cine.t+=dt/2.6;const e=ease(Math.min(1,cine.t));camFollow(dt);camera.position.lerpVectors(cine.from,_cp,e);camera.up.copy(up);camera.lookAt(_tg);fl.opacity=1-smooth(0,.4,cine.t);
    if(cine.t>=1){const info=cine.info;cine={k:'play',t:0};fl.opacity=0;showUI(true);arrivalToasts(info)}}
  else if(cine.k==='dive'){cine.t+=dt/1.6;const e=ease(Math.min(1,cine.t));camera.position.lerpVectors(cine.from,cine.to,e*.985);camera.up.copy(up);camera.lookAt(cine.to);camera.fov=62+e*75;camera.updateProjectionMatrix();fl.opacity=smooth(.5,1,cine.t);
    if(cine.t>=1){camera.fov=62;camera.updateProjectionMatrix();doDive(cine.c)}}
  else if(cine.k==='up'){cine.t+=dt/1.3;camera.position.addScaledVector(up,dt*(8+cine.t*70));camera.lookAt(PL.pos);camera.fov=62+ease(Math.min(1,cine.t))*40;camera.updateProjectionMatrix();fl.opacity=smooth(.45,1,cine.t);
    if(cine.t>=1){camera.fov=62;camera.updateProjectionMatrix();doAscend()}}
  env(up);
  if(ctl)interact(dt);else{bubble(null);setPrompt('');marker(null);inp.act=false}
  if(aOn()&&A.amb&&A.c.currentTime>A.next){const sc=A.amb.sc,deg=sc[(Math.random()*sc.length)|0]+12*((Math.random()*2)|0),f=A.amb.root*2*Math.pow(2,deg/12);bell(f,.045);if(Math.random()<.3)bell(f*Math.pow(2,(sc[2]||4)/12),.03,.2);A.next=A.c.currentTime+.8+Math.random()*2.4}
}
function frame(now){requestAnimationFrame(frame);let dt=(now-last)/1000;last=now;if(!(dt>0))dt=.016;if(dt>.1)dt=.1;clock+=dt;
  try{step(dt);renderer.render(scene,camera)}catch(err){if(!frame.err){frame.err=1;console.error(err)}}
  if(saveT>0){saveT-=dt;if(saveT<=0)flush()}}
addEventListener('pagehide',flush);
loadWorld(S.path,{});setVol();initStart();
requestAnimationFrame(frame);
window.__pv={get W(){return W},PL,S:()=>S,cine:()=>cine,startDive,ascend,begin,takeSpark,loadWorld,arrive};
})();
</script>
</body>
</html>
