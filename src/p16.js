/* ---------- warp holes + mini-games ---------- */
function buildPortals(w){const D=w.D;if(!D.games||!D.games.length)return;w.pdirs.forEach((d,gi)=>{const t=D.games[gi],h=w.T.H(d),g=new G.Group();place(g,d,h);w.group.add(g);const col=['#ff6fd8','#5ff6ff','#ffe066'][gi%3];
  const base=new G.Mesh(merge([part(cyl(1.6,1.8,.3,20),'#2a2440',[0,.15,0]),part(tor(1.5,.08,6,40),col,[0,.32,0],[Math.PI/2,0,0])]),emiMat(.6));base.castShadow=true;g.add(base);
  const sw=new G.Mesh(new G.CircleGeometry(1.25,48),new G.ShaderMaterial({transparent:true,depthWrite:false,side:G.DoubleSide,uniforms:{t:w.seaT,c:{value:new G.Color(col)}},
    vertexShader:'varying vec2 vU;void main(){vU=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t;uniform vec3 c;varying vec2 vU;void main(){float r=length(vU)*2.;float a=atan(vU.y,vU.x);float s=sin(a*3.+r*12.-t*5.)*.5+.5;vec3 col=mix(c,vec3(1.),s*.5*(1.-r));gl_FragColor=vec4(col*(1.3-r*.5),smoothstep(1.,.85,r)*(.55+.45*s));}'}));
  sw.position.y=1.9;g.add(sw);const r1=new G.Mesh(tor(1.35,.07,6,48),mB(col)),r2=new G.Mesh(tor(1.5,.035,6,48),new G.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.6}));r1.position.y=r2.position.y=1.9;g.add(r1,r2);
  const icon=new G.Sprite(new G.SpriteMaterial({map:iconTex(GAMES[t].ic,col),transparent:true,depthWrite:false}));icon.scale.set(1,1,1);icon.position.y=3.7;g.add(icon,glowSprite(col,3.4,.35));
  const md=S.games[D.ci+'.'+gi]||0;w.portals.push({g,dir:d,gi,t,sw,r1,r2,icon,col,ipos:d.clone().multiplyScalar(h+1)});w.poi.push({n:GAMES[t].n+(md?' '+'★'.repeat(md):''),ic:'play',o:g,c:col})})}
function iconTex(k,col){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='rgba(20,16,40,.85)';x.beginPath();x.arc(64,64,58,0,TAU);x.fill();x.lineWidth=6;x.strokeStyle=col;x.stroke();const tex=new G.CanvasTexture(c);
  const img=new Image();img.onload=()=>{x.drawImage(img,28,28,72,72);tex.needsUpdate=true};img.src='data:image/svg+xml;utf8,'+encodeURIComponent((IC[k]||IC.star).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" color="#ffffff" width="72" height="72"'));return tex}
function animPortals(dt){W.portals.forEach(p=>{p.r1.rotation.z+=dt*1.5;p.r2.rotation.z-=dt*.8;p.sw.quaternion.copy(camera.quaternion);p.icon.position.y=3.7+Math.sin(clock*2+p.gi)*.15;
  if(cine.k==='play'&&p.g.position.distanceTo(PL.pos)<18)learn('portal')})}
/* ---------- the game runner ---------- */
let MGS=null;
function openGameCard(p){const C=CAMP[W.D.ci],t=p.t,G2=GAMES[t],k=W.D.ci+'.'+p.gi,md=S.games[k]||0,rw=GAMER[k];
  showCard({icon:G2.ic,col:p.col,title:G2.n,body:G2.d+(t==='race'&&!has('board')?' You get a loaner hoverboard!':''),
    extra:`<div class="medals">${['Bronze','Silver','Gold'].map((n,i)=>`<span class="m${i+1} ${md>i?'got':''}">${icn('medal')}${n}<small>${t==='race'?['3rd place','2nd place','1st place'][i]:t==='rings'?(i?G2.goals[i]+'s left':'Finish'):G2.goals[i]+' '+G2.unit}</small></span>`).join('')}</div>`+(rw?`<div class="rew">${md?'Already won':'First win'}: <b>${rewardTxt(rw)}</b>${thumbFor(rw)}</div>`:''),
    btns:[['Play',()=>enterGame(p.gi)],['Not now',null]]})}
function enterGame(gi){const ci=W.D.ci;MGS={ci,gi,t:CAMP[ci].games[gi],from:W.portals[gi].dir.clone()};cine={k:'warp',t:0,to:W.portals[gi].g.position.clone().addScaledVector(W.portals[gi].dir,1.9),from:camera.position.clone()};showUI(false);SFX.portalIn();buzz([20,30,40,50]);PL.bike=false}
function startPocket(){const D=describePocket(MGS.ci,MGS.gi);if(W){scene.remove(W.group);disposeObj(W.group)}FX.forEach(f=>{f.life=0;f.s.visible=false});clearDebris();clearGems();
  W=buildWorld(D);W.mg=MG[MGS.t](W);placePlayer({at:W.mg.start||W.gd});if(A.c)worldAudio(D);setHUD();W.mg.phase='count';W.mg.ct=3.6;$('mgh').classList.add('on');document.body.classList.add('mging');mgHud();
  cine={k:'arrive',t:0,from:PL.pos.clone().normalize().multiplyScalar(W.R*3),info:{mg:1},ship:false};camera.position.copy(cine.from);SFX.arrive()}
function mgStep(dt){const g=W.mg;if(!g||cine.k!=='play'||PAUSED)return;
  if(g.phase==='count'){const pr=Math.ceil(g.ct);g.ct-=dt;const n=Math.ceil(g.ct);if(n!==pr&&n>=0){bigTxt(n>0?String(n):'GO!');SFX.count(n)}if(g.ct<=0){g.phase='play';if(g.begin)g.begin()}inp.x=inp.y=0;return}
  if(g.phase==='play'){if(g.time!==undefined){g.time-=dt;if(g.time<=0){g.time=0;g.step(dt);mgEnd();return}}g.step(dt);mgHud();if(g.over)mgEnd()}}
function mgHud(){const g=W.mg;if(!g)return;const G2=GAMES[MGS.t];$('mgt').innerHTML=`${icn(G2.ic)}${G2.n}`;$('mgs').textContent=g.label?g.label():g.score+(G2.unit?' '+G2.unit:'');$('mgc').textContent=g.time!==undefined?Math.ceil(g.time)+'s':'';$('mgc').classList.toggle('low',g.time!==undefined&&g.time<6)}
function mgMedal(){const g=W.mg,t=MGS.t,G2=GAMES[t];if(g.medal!==undefined)return g.medal;let m=0;G2.goals.forEach((v,i)=>{if(g.score>=v)m=i+1});return m}
function mgEnd(){const g=W.mg;if(g.phase==='done')return;g.phase='done';if(g.end)g.end();const md=mgMedal(),k=MGS.ci+'.'+MGS.gi,old=S.games[k]||0,rw=GAMER[k];let got=[];
  if(md>0){SFX.win();buzz([30,40,30,40,100]);if(md>old){S.games[k]=md;const gem=[0,15,25,40][md]-[0,15,25,40][old];S.gems+=gem;got.push(`+${gem} gems`)}if(!old&&rw){CARDHOLD=[];giveReward(rw);MGHELD=MGHELD.concat(CARDHOLD);CARDHOLD=null;got.push(rewardTxt(rw))}}else{SFX.lose()}
  save();setHUD();later(1,()=>{showCard({icon:md?'trophy':'x',col:['#9aa4b0','#d08a4a','#d8e0ea','#ffd23a'][md],title:md?['','Bronze!','Silver!','Gold!'][md]:'So close!',body:md?(got.length?'You got: <b>'+got.join(', ')+'</b>':'Nice run!'):'Give it another go!',
    extra:`<div class="medals">${[1,2,3].map(i=>`<span class="m${i} ${md>=i?'got':''}">${icn('medal')}</span>`).join('')}</div>`+(md&&!old&&rw?`<div class="rew">${thumbFor(rw)}<b>${rewardTxt(rw)}</b></div>`:''),btns:[['Play again',()=>{exitGame(true)}],['Back to '+CAMP[MGS.ci].name,()=>exitGame(false)]]})})}
function exitGame(again){$('mgh').classList.remove('on');document.body.classList.remove('mging');const g=W.mg;if(g&&g.cleanup)g.cleanup();PL.bike=false;const m=MGS;
  if(again){cine={k:'warp',t:0,to:PL.pos.clone().addScaledVector(PL.pos.clone().normalize(),3),from:camera.position.clone(),again:1};return}
  loadWorld(m.ci,{portal:m.gi});MGS=null;arrive({back:1});if(MGHELD.length){const h=MGHELD;MGHELD=[];later(1.4,()=>h.forEach(showCard))}}
const MG={};
/* ring run */
MG.rings=w=>{const T=w.T,c=w.gd,R=w.R,n=12,rings=[],hi=has('jet')?4.5:2.2;const st=offDir(c,0,R*.9/R*0);const f0=toward(c,randDir(Math.random));
  for(let i=0;i<n;i++){const a=i/n*TAU*1.6,rad=(3+i*.55),d=offDir(c,a,rad/R),h=Math.max(T.H(d),T.seaR)+1.4+((i%4===3)?hi:(i%2)*1.2);const g=new G.Group();const m=new G.Mesh(tor(1.1,.12,8,32),mS('#ffe066',{emissive:'#ffb020',emissiveIntensity:.6}));g.add(m,glowSprite('#ffe066',3,.25));
    place(g,d,h,toward(d,offDir(c,a+.4,(rad+.5)/R)));g.rotateY(Math.PI/2);w.group.add(g);rings.push({g,m,d,h,pos:d.clone().multiplyScalar(h),done:false})}
  return{score:0,time:has('jet')?40:48,rings,next:0,start:offDir(c,Math.PI,1.5/R),label(){return`${this.next}/${n} rings`},
    step(dt){const r=this.rings[this.next];this.rings.forEach((x,i)=>{x.g.rotation.z+=0;x.m.material.emissiveIntensity=i===this.next?.8+Math.sin(clock*8)*.3:.3;x.g.visible=!x.done});if(!r)return;
      if(PL.pos.clone().addScaledVector(PL.pos.clone().normalize(),.6).distanceTo(r.pos)<1.3){r.done=true;SFX.ring(this.next);puff(r.pos,'#ffe066',16,4,.4,.5);buzz(12);this.next++;if(this.next>=n){this.over=true;this.score=Math.ceil(this.time);this.medal=this.score>=15?3:this.score>=8?2:1}}
      if(this.time<=0&&this.next<n)this.medal=0;marker(r?r.pos:null,'#ffe066')}}};
/* target blast */
MG.targets=w=>{const T=w.T,c=w.gd,R=w.R,list=[];const mkT=(friend)=>{const g=new G.Group(),col=friend?'#5fb8ff':'#ff5c9a';const disc=new G.Mesh(cyl(.6,.6,.12,24),mS('#ffffff'));disc.rotation.x=Math.PI/2;g.add(disc);[.45,.25].forEach((r,k)=>{const d=new G.Mesh(cyl(r,r,.13,24),mS(k?'#ffffff':col));d.rotation.x=Math.PI/2;d.position.z=.005*(k+1);g.add(d)});
    const b=new G.Mesh(cyl(.12,.12,.135,12),mS(col));b.rotation.x=Math.PI/2;b.position.z=.02;g.add(b);if(friend){[-1,1].forEach(s=>{const e=new G.Mesh(sph(.07,8,6),mB('#1b1d2c'));e.position.set(s*.12,.08,.09);g.add(e)})}const post=new G.Mesh(cyl(.05,.05,1.4,6),mS('#8a5a32'));post.position.y=-1;g.add(post);w.group.add(g);return g};
  return{score:0,time:35,list,spawnT:0,start:c,
    targets(){return this.list.filter(t=>!t.hit&&!t.friend&&t.k>.6).map(t=>({pos:t.pos,o:t,kind:'t'}))},
    hitT(t){this.hitIt(t.o)},hitAt(pos,rad){let any=false;for(const t of this.list){if(!t.hit&&t.k>.5&&t.pos.distanceTo(pos)<.7+rad){this.hitIt(t);any=true}}return any},
    hitIt(t){t.hit=true;t.life=Math.min(t.life,.4);if(t.friend){this.score=Math.max(0,this.score-2);SFX.bad();floatTxt('-2 Oops!','#5fb8ff',t.pos);voice(W.D,1.2,1,3)}else{this.score++;SFX.ring(this.score);floatTxt('+1','#ff5c9a',t.pos);puff(t.pos,'#ff5c9a',12,4,.4,.5)}},
    step(dt){this.spawnT-=dt;if(this.spawnT<=0){this.spawnT=Math.max(.45,1.1-(35-this.time)*.015);const pd=PL.pos.clone().normalize(),d=offDir(pd,Math.random()*TAU,(6+Math.random()*7)/R),h=Math.max(T.H(d),T.seaR)+1.2+Math.random()*1.5,fr=Math.random()<.22;
        const g=mkT(fr);place(g,d,h,toward(d,pd));this.list.push({g,d,h,pos:d.clone().multiplyScalar(h+.4),friend:fr,life:2.6,k:0,hit:false})}
      for(let i=this.list.length-1;i>=0;i--){const t=this.list[i];t.life-=dt;t.k=Math.min(1,t.k+dt*4);const s=t.life<.3?Math.max(.01,t.life/.3):t.k;t.g.scale.set(1,s,1);t.g.position.copy(t.d).multiplyScalar(t.h+(t.hit?Math.sin(clock*30)*.05:0));
        if(t.life<=0){w.group.remove(t.g);disposeObj(t.g);this.list.splice(i,1)}}}}};
/* smash party */
MG.smash=w=>{const T=w.T,c=w.gd,R=w.R,list=[],r=rng(w.D.seed);for(let k=0;k<60;k++){const d=offDir(c,r()*TAU,(1.5+r()*R*.75)/R),h=T.H(d);if(h<T.seaR+.1)continue;list.push({d,h,s:.6+r()*.5,yaw:r()*TAU})}
  addInst(w,'block',list,w.C.pal,false);return{score:0,time:35,start:c,onBreak(){this.score++;floatTxt('+1','#ffd23a',PL.pos.clone().addScaledVector(PL.pos.clone().normalize(),2.2))},begin(){if(has('stomp'))learnF('stomp')},step(){}}};
/* hover race */
MG.race=w=>{const T=w.T,R=w.R,c=w.gd,ax=randDir(rng(w.D.seed)).cross(c).normalize(),N=14,gates=[],side=new V3().crossVectors(ax,c).normalize();
  const path=k=>{const a=k/N*TAU;return c.clone().applyAxisAngle(ax,a).applyAxisAngle(c,Math.sin(a*2)*.42+Math.sin(a*3)*.12).normalize()},gh=d=>Math.max(T.H(d),T.seaR)+.06;
  // the track: a glowing ribbon with checkered start line
  {const M=200,pos=[],col=[],idx=[],hw=1.9,cA=new G.Color('#2a2440'),cB=new G.Color('#3a3060'),cE=new G.Color('#ff6fd8'),cS=new G.Color('#ffffff');
   for(let i=0;i<=M;i++){const k=i/M*N,d=path(k),f=toward(d,path(k+.05)),sd=new V3().crossVectors(f,d).normalize(),h=Math.max(gh(d),gh(d.clone().addScaledVector(sd,hw/R)),gh(d.clone().addScaledVector(sd,-hw/R)))+.08;
     [-1.15,-1,1,1.15].forEach(o=>{const p=d.clone().multiplyScalar(h).addScaledVector(sd,o*hw);pos.push(p.x,p.y,p.z)});const st=i<3,cc=st?(i%2?cS:cA):((i/6|0)%2?cA:cB);[cE,cc,cc,cE].forEach(x=>col.push(x.r,x.g,x.b));
     if(i<M){const b=i*4;for(let q=0;q<3;q++)idx.push(b+q,b+4+q,b+q+1,b+q+1,b+4+q,b+5+q)}}
   const geo=new G.BufferGeometry();geo.setAttribute('position',new G.Float32BufferAttribute(pos,3));geo.setAttribute('color',new G.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
   const rib=new G.Mesh(geo,new G.MeshStandardMaterial({vertexColors:true,roughness:.6,side:G.DoubleSide,emissive:'#140a20'}));rib.receiveShadow=true;w.group.add(rib)}
  for(let i=0;i<N;i++){const d=path(i),h=gh(d)+.1,g=new G.Group();const arch=new G.Mesh(tor(2.4,.16,8,32,Math.PI),mS(i===0?'#ffffff':'#ff6fd8',{emissive:i===0?'#ffffff':'#ff3bb8',emissiveIntensity:.5}));g.add(arch);[-1,1].forEach(s=>{const fl=new G.Mesh(box(.1,.7,.5),mS(i%2?'#ffe066':'#5ff6ff'));fl.position.set(s*2.4,2.4,0);g.add(fl)});
    place(g,d,h,toward(d,path(i+1)));w.group.add(g);gates.push({g,arch,d,h,pos:d.clone().multiplyScalar(h+1.2)})}
  // boost pads + jump ramps between gates
  const pads=[],ramps=[];[1.5,5.5,9.5,12.5].forEach(k=>{const d=path(k),g=new G.Group();for(let q=0;q<3;q++){const ch=new G.Mesh(new G.ConeGeometry(.55,.5,3),mB('#5ff6ff'));ch.rotation.x=Math.PI/2;ch.scale.set(1,1,.25);ch.position.set(0,.08,(q-1)*.55);g.add(ch)}const gl=glowSprite('#5ff6ff',3,.5);gl.position.y=.3;g.add(gl);place(g,d,gh(d)+.02,toward(d,path(k+.05)));w.group.add(g);pads.push({g,pos:g.position.clone(),cd:0})});
  [3.5,8,11].forEach(k=>{const d=path(k),g=new G.Group();const rp=new G.Mesh(new G.BoxGeometry(2.6,.12,2.2),mS('#ffd23a',{emissive:'#5a4000'}));rp.rotation.x=-.32;rp.position.y=.35;g.add(rp);[-1,1].forEach(s=>{const st=new G.Mesh(box(.12,.7,.12),mS('#ff6fd8'));st.position.set(s*1.3,.35,-.6);g.add(st)});place(g,d,gh(d),toward(d,path(k+.05)));w.group.add(g);ramps.push({g,pos:g.position.clone(),cd:0})});
  // cheering crowd at the start line
  const crowd=[];{const d0=path(0),f0=toward(d0,path(.05)),sd=new V3().crossVectors(f0,d0).normalize();for(let q=0;q<10;q++){const s=q%2?1:-1,d=d0.clone().addScaledVector(sd,s*(3.2+(q>>2)*.7)/R).addScaledVector(f0,((q>>1)%3-1)*1.1/R).normalize();const m=nativeModel(CAMP[MGS.ci].id,q)||new G.Group();m.scale.setScalar(.9);place(m,d,gh(d),toward(d,d0.clone().addScaledVector(sd,-s*.5)));w.group.add(m);crowd.push({m,d,ph:q})}}
  const names=['Zoomy','Dash'];const racers=[0,1].map(k=>{const al=buildAlien({char:['zib','nova','gil','bolt'][(w.D.ci+k)%4],suit:k+3,acc:k+4,hat:[5,9,7,10][(w.D.ci+k)%4]},1);al.g.scale.setScalar(1);const bd=new G.Group();bd.add(mk(sph(.5,16,10),mS(['#ff6fae','#5fb8ff'][k]),[0,.2,0],[.6,.1,1.5]));const fl=glowSprite(['#ff6fae','#5fb8ff'][k],.8,.9);fl.position.set(0,.2,-.8);bd.add(fl);al.B.position.y=.3;bd.add(al.g);w.group.add(bd);return{g:bd,al,lap:0,gi:1,spd:[13.2,12.2][k]*(1+w.D.ci*.02),done:false,n:names[k],boost:0,vy:0,y:0}});
  let lapT=0;const fov0=camera.fov;
  return{score:0,gates,racers,next:1,lap:0,laps:2,start:path(-.2),fin:[],place:1,
    label(){return`${['1st','2nd','3rd'][this.place-1]} · Lap ${Math.min(this.laps,this.lap+1)}/${this.laps} · ${lapT.toFixed(1)}s`},
    begin(){PL.bike=true;PL.raceBoard=1},
    step(dt){PL.bike=true;lapT+=dt;const g=this.gates[this.next%N];this.gates.forEach((x,i)=>x.arch.material.emissiveIntensity=i===this.next%N?.9+Math.sin(clock*8)*.3:.25);
      if(PL.pos.distanceTo(g.pos)<3.2){SFX.ring(this.next);buzz(10);this.next++;if(this.next>N){this.next=1;this.lap++;if(this.lap>=this.laps){this.fin.push('you');this.over=true;vox('yay',1)}else{bigTxt('Final lap!');SFX.win()}}}
      marker(g.pos,'#ff6fd8');
      pads.forEach(p=>{p.cd-=dt;p.g.children.forEach((ch,q)=>{if(ch.material&&ch.material.color)ch.position.y=.08+Math.abs(Math.sin(clock*6-q))*.08});if(p.cd<=0&&PL.pos.distanceTo(p.pos)<2.4){p.cd=1;PL.boostT=1.3;SFX.dash();buzz(20);puff(PL.pos,'#5ff6ff',16,4,.4,.5);floatTxt('BOOST!','#5ff6ff')}});
      ramps.forEach(r=>{r.cd-=dt;if(r.cd<=0&&PL.grounded&&PL.pos.distanceTo(r.pos)<2){r.cd=1.2;PL.vr=11;PL.grounded=false;vox('whee',1);puff(PL.pos,'#ffd23a',12,3,.4,.5)}});
      camera.fov=lerp(camera.fov,PL.boostT>0?76:fov0,damp(4,dt));camera.updateProjectionMatrix();
      crowd.forEach(c=>{const h=Math.abs(Math.sin(clock*7+c.ph))*.3;c.m.position.copy(c.d).multiplyScalar(gh(c.d)+h)});if(Math.random()<dt*.6)voice(W.D,1.1,.3,3);
      const myP=this.lap*N+this.next-PL.pos.distanceTo(g.pos)/100;let pl=1;
      this.racers.forEach((rc,k)=>{if(rc.done){pl++;return}const tgt=this.gates[rc.gi%N];const pos=rc.g.position.lengthSq()<1?this.start.clone().multiplyScalar(R):rc.g.position;const d=pos.clone().normalize();
        const rp=rc.lap*N+rc.gi-pos.distanceTo(tgt.pos)/100;if(rp>myP)pl++;const rub=clamp(1+(myP-rp)*.05,.82,1.22);
        pads.forEach(p=>{if(pos.distanceTo(p.pos)<2.4&&rc.boost<=0)rc.boost=1.1});ramps.forEach(r=>{if(pos.distanceTo(r.pos)<2&&rc.y<=0.01){rc.vy=9}});rc.boost-=dt;rc.vy-=26*dt;rc.y=Math.max(0,rc.y+rc.vy*dt);if(rc.y<=0)rc.vy=0;
        const sp=rc.spd*rub*(rc.boost>0?1.5:1)*dt/R;const f=toward(d,tgt.d);const nd=d.clone().addScaledVector(f,sp).normalize();const h=gh(nd)+.3+rc.y+Math.sin(clock*3+k)*.05;rc.g.position.copy(nd).multiplyScalar(h);basisQ(nd,f,rc.g.quaternion);
        rc.al.arms.forEach(a=>a.p.rotation.z=a.s*1.1);if(rc.g.position.distanceTo(tgt.pos)<3.2+rc.y){rc.gi++;if(rc.gi>N){rc.gi=1;rc.lap++;if(rc.lap>=this.laps){rc.done=true;this.fin.push(k)}}}});
      this.place=Math.min(3,pl)},
    end(){const pl=this.fin.indexOf('you');this.medal=pl<0?0:3-pl;this.score=pl+1;camera.fov=fov0;camera.updateProjectionMatrix()},cleanup(){PL.raceBoard=0;PL.boostT=0;camera.fov=fov0;camera.updateProjectionMatrix()}}};
/* gem rush */
MG.gems=w=>{const T=w.T,R=w.R;return{score:0,time:40,start:w.gd,t:0,mt:2,onGem(){this.score++},
  step(dt){this.t-=dt;const pd=PL.pos.clone().normalize();if(this.t<=0){this.t=.18;const d=offDir(pd,Math.random()*TAU,Math.random()*9/R),h=Math.max(T.H(d),T.seaR)+9;spawnGems(d.clone().multiplyScalar(h),1)}
    this.mt-=dt;if(this.mt<=0){this.mt=Math.max(.6,1.6-(40-this.time)*.025);const d=Math.random()<.4?pd.clone():offDir(pd,Math.random()*TAU,Math.random()*7/R);addHazard('meteor',d,1.5);W.haz[W.haz.length-1].onHit=at=>{if(at.distanceTo(PL.pos)<2.8){this.score=Math.max(0,this.score-3);floatTxt('-3','#ff7a2a',PL.pos.clone().addScaledVector(pd,2))}}}}}};
/* music match */
MG.music=w=>{const T=w.T,R=w.R,c=w.gd,cols=['#ff5c7a','#ffd23a','#5fe08a','#5fb8ff'],pads=[];
  for(let i=0;i<4;i++){const a=i/4*TAU+.4,d=offDir(c,a,4.2/R),h=T.H(d),g=new G.Group();const dr=new G.Mesh(cyl(1.2,1.25,.7,20),mS('#f4f0e8'));dr.position.y=.35;g.add(dr);const top=new G.Mesh(cyl(1.15,1.15,.06,20),mS(cols[i],{emissive:cols[i],emissiveIntensity:.15}));top.position.y=.73;g.add(top);
    const rim=new G.Mesh(tor(1.22,.06,6,24),mS('#c99a4a'));rim.rotation.x=Math.PI/2;rim.position.y=.72;g.add(rim);const ic=new G.Sprite(new G.SpriteMaterial({map:iconTex('music',cols[i]),transparent:true,depthWrite:false}));ic.position.y=2.2;ic.scale.setScalar(.9);g.add(ic);
    place(g,d,h);w.group.add(g);const col={p:d.clone().multiplyScalar(h),d,r:1.2,h:.75,top:1.15,rad:h+.75,pad:i};w.colliders.push(col);pads.push({g,top,d,col,fl:0,i})}
  const host=new G.Mesh(speciesGeo(w.D.civ).geo,new G.MeshStandardMaterial({vertexColors:true,flatShading:true}));host.scale.setScalar(1.3);place(host,c,T.H(c),toward(c,offDir(c,0,4/R)));w.group.add(host);w.colliders.push({p:c.clone().multiplyScalar(T.H(c)),d:c,r:.6,h:1.3,top:0,rad:T.H(c)+1.3});
  return{score:0,pads,host,seq:[],inp:[],st:'show',t:1.2,si:0,round:0,start:offDir(c,Math.PI,2/R),label(){return this.st==='input'?`Your turn! ${this.inp.length}/${this.seq.length}`:this.st==='show'?'Watch and listen…':`Round ${this.round+1}`},
    begin(){this.nextRound()},nextRound(){this.seq.push((Math.random()*4)|0);if(this.seq.length<3){this.seq.push((Math.random()*4)|0);this.seq.push((Math.random()*4)|0)}this.st='show';this.si=0;this.t=1;this.inp=[];seqHud(this)},
    onStomp(at,col){if(col&&col.pad!==undefined)this.press(col.pad)},
    step(dt){this.t-=dt;this.pads.forEach(p=>{p.fl=Math.max(0,p.fl-dt*2.5);p.top.material.emissiveIntensity=.15+p.fl*1.2;p.top.position.y=.73-p.fl*.08});
      if(this.st==='show'&&this.t<=0){if(this.si<this.seq.length){const k=this.seq[this.si++];this.pads[k].fl=1;SFX.drum(k);this.t=.7;this.host.position.addScaledVector(c,.25);seqHud(this)}else{this.st='input';this.t=0;seqHud(this);bigTxt('Your turn!')}}
      this.host.position.lerp(c.clone().multiplyScalar(T.H(c)),damp(8,dt));
      if(this.st==='input'&&PL.grounded){const pd=PL.pos.clone().normalize();for(const p of this.pads){const on=pd.angleTo(p.d)*R<1.1&&PL.pos.length()>p.col.rad-.3;if(on&&!p.in)this.press(p.i);p.in=on}}
      if(this.st==='wait'&&this.t<=0)this.over=true},
    press(i){if(this.st!=='input')return;const p=this.pads[i];p.fl=1;SFX.drum(i);buzz(10);if(this.seq[this.inp.length]===i){this.inp.push(i);seqHud(this);if(this.inp.length===this.seq.length){this.round++;this.score=this.round;SFX.win();floatTxt('Nice!','#5fe08a',p.g.position.clone().addScaledVector(p.d,2.5));if(this.round>=5){this.st='wait';this.t=.8}else{this.st='pause';later(1.2,()=>this.nextRound())}}}
      else{SFX.bad();buzz([40,30,40]);const want=this.seq[this.inp.length];this.pads[want].fl=1;floatTxt('Oops! That one →','#ffffff',this.pads[want].g.position.clone().addScaledVector(this.pads[want].d,2.5));this.st='wait';this.t=1.4}},
    end(){$('seqh').classList.remove('on')},cleanup(){$('seqh').classList.remove('on')}}};
function seqHud(g){const el=$('seqh'),cols=['#ff5c7a','#ffd23a','#5fe08a','#5fb8ff'];el.classList.add('on');el.innerHTML=g.seq.map((k,i)=>`<i style="--c:${cols[k]}" class="${g.st==='show'?(i<g.si?'lit':''):(i<g.inp.length?'lit':i===g.inp.length?'nx':'')}"></i>`).join('')}
/* bonk-a-gloom */
MG.whack=w=>{const T=w.T,R=w.R,c=w.gd,holes=[];for(let i=0;i<7;i++){const a=i/7*TAU,d=i===6?c.clone():offDir(c,a,4.4/R),h=T.H(d),g=new G.Group();const hm=new G.Mesh(new G.CircleGeometry(.9,24),mB('#140a1c'));hm.rotation.x=-Math.PI/2;hm.position.y=.03;g.add(hm);const rim=new G.Mesh(tor(.9,.12,6,24),mS('#6a4a3a'));rim.rotation.x=Math.PI/2;rim.position.y=.06;g.add(rim);place(g,d,h);w.group.add(g);holes.push({d,h,g,o:null,t:0,k:0})}
  return{score:0,time:35,holes,spT:.6,start:offDir(c,.3,2/R),
    targets(){return this.holes.filter(h=>h.o&&!h.o.friend&&h.k>.5&&!h.o.hit).map(h=>({pos:h.d.clone().multiplyScalar(h.h+.6),o:h,kind:'t'}))},
    hitT(t){this.bonk(t.o)},hitAt(pos,rad){let any=false;for(const h of this.holes){if(h.o&&h.k>.4&&!h.o.hit&&h.d.clone().multiplyScalar(h.h+.5).distanceTo(pos)<.9+rad){this.bonk(h);any=true}}return any},
    onStomp(at){for(const h of this.holes){if(h.o&&h.k>.4&&!h.o.hit&&h.d.clone().multiplyScalar(h.h).distanceTo(at)<1.6)this.bonk(h)}},
    bonk(h){h.o.hit=true;h.t=Math.min(h.t,.35);const p=h.d.clone().multiplyScalar(h.h+.8);if(h.o.friend){this.score=Math.max(0,this.score-2);SFX.bad();floatTxt('-2 Not him!','#5fe08a',p);voice(W.D,1.2,1,3)}else{this.score++;SFX.squeak(1.3);SFX.pop();floatTxt('+1','#ff5c9a',p);puff(p,'#a04dff',10,3,.4,.4)}},
    step(dt){this.spT-=dt;if(this.spT<=0){this.spT=Math.max(.35,.9-(35-this.time)*.012);const free=this.holes.filter(h=>!h.o);if(free.length){const h=free[(Math.random()*free.length)|0],fr=Math.random()<.2;
        const m=fr?new G.Mesh(speciesGeo(W.D.civ).geo,new G.MeshStandardMaterial({vertexColors:true,flatShading:true})):enemyMesh('gloomling').g;W.group.add(m);h.o={m,friend:fr,hit:false};h.t=1.1+Math.random()*.7;h.k=0}}
      this.holes.forEach(h=>{if(!h.o)return;h.t-=dt;h.k=h.t>.3?Math.min(1,h.k+dt*6):Math.max(0,h.t/.3);place(h.o.m,h.d,h.h-.9+h.k*.9,toward(h.d,PL.pos.clone().normalize()));if(h.o.hit)h.o.m.scale.set(1.3,.4,1.3);if(h.t<=0){W.group.remove(h.o.m);disposeObj(h.o.m);h.o=null}})}}};
/* treasure dig: jump or pound on the X marks */
MG.dig=w=>{const T=w.T,c=w.gd,R=w.R,spots=[],r=rng(w.D.seed);const gh=d=>Math.max(T.H(d),T.seaR);
  const mkX=()=>{const g=new G.Group();const mound=new G.Mesh(sph(.9,20,12),mS(w.C.beach||'#c8a060',{roughness:.95}));mound.scale.set(1,.28,1);g.add(mound);[.8,-.8].forEach(a=>{const b=new G.Mesh(box(1.3,.06,.22),mB('#ff3b6b'));b.rotation.y=a;b.position.y=.27;g.add(b)});
    const gl=glowSprite('#ffe066',2.4,.55);gl.position.y=.5;g.add(gl);w.group.add(g);return g};
  const place2=sp=>{for(let k=0;k<30;k++){const d=offDir(c,r()*TAU,(2+r()*R*.55)/R);if(T.H(d)>T.seaR+.1&&spots.every(o=>o===sp||!o.d||o.d.angleTo(d)*R>3.2)&&d.angleTo(PL.pos.clone().normalize())*R>2.5){sp.d=d;break}}place(sp.g,sp.d,gh(sp.d));sp.g.visible=true;sp.k=0};
  for(let i=0;i<9;i++){const sp={g:mkX(),d:null,k:0,cd:0};spots.push(sp);place2(sp)}
  let wasG=true;const fx=[];
  return{score:0,time:35,start:c,
    begin(){toast(has('stomp')?'<b>Jump</b> or <b>Pound</b> on the X marks!':'<b>Jump</b> onto the X marks to dig!')},
    dig(sp){const roll=r(),p=sp.d.clone().multiplyScalar(gh(sp.d)+.6);sp.g.visible=false;sp.cd=1.6;puff(p,w.C.beach||'#c8a060',16,4,.5,.6);SFX.crunch(false);
      if(roll<.14){this.score+=5;SFX.win();floatTxt('GOLD! +5','#ffd23a',p);spawnGems(p,10)}
      else if(roll<.26){this.score=Math.max(0,this.score-2);SFX.fizzBoom();blast(p,'#a05aff',1.8,.4);floatTxt('Gloom bomb! -2','#c58bff',p);PL.shake=.5;vox('oof',1)}
      else if(roll<.38){PL.vr=16;PL.grounded=false;SFX.bounce();floatTxt('BOING!','#7ae07a',p);vox('whee',1)}
      else{const n=1+(r()*3|0);this.score+=n;SFX.gem();floatTxt('+'+n,'#ff8fd8',p);spawnGems(p,n*2)}},
    onStomp(at){for(const sp of spots)if(sp.g.visible&&sp.d.clone().multiplyScalar(gh(sp.d)).distanceTo(at)<1.7){this.dig(sp);return}},
    step(dt){for(const sp of spots){if(!sp.g.visible){sp.cd-=dt;if(sp.cd<=0)place2(sp);continue}sp.k+=dt;sp.g.children[3].material.opacity=.4+Math.sin(clock*5+sp.k)*.2;sp.g.scale.setScalar(Math.min(1,sp.k*4))}
      if(PL.grounded&&!wasG){for(const sp of spots)if(sp.g.visible&&sp.d.clone().multiplyScalar(gh(sp.d)).distanceTo(PL.pos)<1.5){this.dig(sp);break}}wasG=PL.grounded;
      const near=spots.filter(s=>s.g.visible).sort((a,b)=>a.g.position.distanceTo(PL.pos)-b.g.position.distanceTo(PL.pos))[0];marker(near?near.g.position:null,'#ffe066')}}};
/* dash run: three lanes, automatic running, dodge and jump */
MG.run=w=>{const T=w.T,R=w.R,c=w.gd,r=rng(w.D.seed),ax=randDir(r).cross(c).normalize(),L=1.9,gh=d=>Math.max(T.H(d),T.seaR)+.02;
  const at=(s,lane)=>{const d=c.clone().applyAxisAngle(ax,s/R),f=new V3().crossVectors(ax,d).normalize(),sd=new V3().crossVectors(f,d).normalize();return{d:d.clone().addScaledVector(sd,lane*L/R).normalize(),f,sd}};
  {const M=260,pos=[],col=[],idx=[],cA=new G.Color(w.C.rock||'#8a7a6a'),cB=new G.Color('#ffffff'),cE=new G.Color(w.C.glow||'#ff6fd8');for(let i=0;i<=M;i++){const s=i/M*TAU*R,a=at(s,0);const lanes=[-1.6,-1.5,-.5,.5,1.5,1.6];
      lanes.forEach(o=>{const p=a.d.clone().addScaledVector(a.sd,o*L/R).normalize();const h=gh(p)+.05;p.multiplyScalar(h);pos.push(p.x,p.y,p.z)});[cE,cA,cB,cB,cA,cE].forEach((x,q)=>{const cc=(q===2||q===3)?((i>>1)%2?cB:cA):x;col.push(cc.r,cc.g,cc.b)});
      if(i<M){const b=i*6;for(let q=0;q<5;q++)idx.push(b+q,b+6+q,b+q+1,b+q+1,b+6+q,b+7+q)}}
    const geo=new G.BufferGeometry();geo.setAttribute('position',new G.Float32BufferAttribute(pos,3));geo.setAttribute('color',new G.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();const m=new G.Mesh(geo,new G.MeshStandardMaterial({vertexColors:true,roughness:.7,side:G.DoubleSide}));m.receiveShadow=true;w.group.add(m)}
  const obs=[];let nextS=14;const mkObs=(s)=>{const k=r(),lane=(r()*3|0)-1,g=new G.Group();let type;
    if(k<.38){type='crate';const b=new G.Mesh(box(1.2,.8,.9),mS(w.C.pal&&w.C.pal.wall||'#c88a4a',{roughness:.8}));b.position.y=.4;g.add(b);[.3,-.3].forEach(z=>{const st=new G.Mesh(box(1.25,.1,.1),mS('#5a3a1a'));st.position.set(0,.4,z);g.add(st)})}
    else if(k<.62){type='wall';const b=new G.Mesh(box(1.6,2.4,.5),mS(w.C.pal&&w.C.pal.rock||'#e84a4a',{roughness:.5}));b.position.y=1.2;g.add(b);const s2=new G.Mesh(box(1.62,.2,.52),mB('#ffe066'));s2.position.y=2.1;g.add(s2)}
    else{type='gems';for(let q=0;q<4;q++){const gm=new G.Mesh(new G.OctahedronGeometry(.28,0),mS('#ff6fd8',{metalness:.3,roughness:.15,emissive:'#7a1a5a'}));gm.position.set(0,.9,q*1.4);gm.userData.q=q;g.add(gm)}}
    const a=at(s,lane);place(g,a.d,gh(a.d),a.f);w.group.add(g);obs.push({g,s,lane,type,hit:false,got:0})};
  for(let s=14;s<70;s+=5+r()*3){mkObs(s);nextS=s}
  const st={s:0,lane:0,lx:0,y:0,vy:0,spd:8.5,hits:0,slow:0,px:0};
  return{score:0,time:45,start:at(0,0).d,runner:st,label(){return`${this.score} pts · ${'♥'.repeat(Math.max(0,3-st.hits))}${'♡'.repeat(Math.min(3,st.hits))}`},
    begin(){toast('Slide <b>left/right</b> to switch lanes. <b>Jump</b> over crates!')},
    move(dt,ctl){const P=PL;if(this.phase==='play'){st.spd=Math.min(15,8.5+st.s*.04)*(st.slow>0?.55:1);st.slow-=dt;st.s+=st.spd*dt;this.score=Math.max(this.score,0)}
      const ix=inp.x;if(ctl&&Math.abs(ix)>.5&&Math.abs(st.px)<=.5){const a=at(st.s,0),pr=_t.copy(a.d).multiplyScalar(R).project(camera).x,pr2=_r.copy(a.d).addScaledVector(a.sd,.2).normalize().multiplyScalar(R).project(camera).x,sg=pr2>pr?1:-1;
        st.lane=clamp(st.lane+Math.sign(ix)*sg,-1,1);SFX.dash();puff(P.pos,'#ffffff',4,2,.3,.3)}st.px=ix;
      if(ctl&&inp.jumpPress&&st.y<=.01){st.vy=10.5;SFX.jump();P.sq=1.25}inp.jumpPress=false;st.vy-=30*dt;st.y=Math.max(0,st.y+st.vy*dt);if(st.y<=0&&st.vy<0){if(st.vy<-6)P.sq=.75;st.vy=0}
      st.lx=lerp(st.lx,st.lane,damp(12,dt));const a=at(st.s,st.lx);P.pos.copy(a.d).multiplyScalar(gh(a.d)+st.y);P.face.copy(a.f);P.camF.copy(a.f);P.zt=lerp(P.zt,8.5,damp(2,dt));P.vel.copy(a.f).multiplyScalar(st.spd);P.grounded=st.y<=.01;P.vr=st.vy;P.pitch=lerp(P.pitch,.38,damp(3,dt))},
    step(dt){if(st.s+60>nextS){nextS+=4.5+r()*3.5;mkObs(nextS)}
      for(let i=obs.length-1;i>=0;i--){const o=obs[i];if(o.s<st.s-6){w.group.remove(o.g);obs.splice(i,1);continue}const ds=Math.abs(o.s-st.s),same=Math.abs(o.lane-st.lx)<.55;
        if(o.type==='gems'){o.g.children.forEach(gm=>{gm.rotation.y+=dt*4;if(gm.visible&&same&&Math.abs(o.s+gm.userData.q*1.4-st.s)<.8&&st.y<1.6){gm.visible=false;this.score++;SFX.gem();puff(gm.getWorldPosition(new V3()),'#ff8fd8',6,3,.3,.4)}})}
        else if(!o.hit&&same&&ds<.75&&(o.type==='wall'||st.y<.85)){o.hit=true;st.hits++;st.slow=.9;PL.shake=.5;SFX.hurt();buzz([40,30,60]);puff(PL.pos,'#ffffff',12,4,.4,.5);floatTxt(st.hits>=3?'OUCH!':'Bonk!','#ff5c7a');if(st.hits>=3)this.over=true}
        else if(!o.hit&&same&&ds<.75&&o.type==='crate'&&st.y>=.85&&!o.jumped){o.jumped=1;this.score+=2;floatTxt('+2 Nice jump!','#7ae07a')}}
      const ahead=obs.filter(o=>o.s>st.s&&o.type!=='gems')[0];marker(null);this.score+=0},
    end(){this.score+=Math.floor(st.s/20)},cleanup(){}}};
updatePlayer=(f0=>function(dt,ctl){const g=W&&W.mg;if(g&&g.runner&&g.phase!=='done'){g.move(dt,ctl&&g.phase==='play');return}return f0(dt,ctl)})(updatePlayer);
buildPortals=(f0=>function(w){f0(w);(w.portals||[]).forEach(p=>{const b=beam(p.col||'#ff6fd8',55,.55,.32);b.position.y=0;p.g.add(b);p.g.scale.multiplyScalar(1.2);const ring=new G.Mesh(tor(2.6,.08,6,40),new G.MeshBasicMaterial({color:p.col||'#ff6fd8',transparent:true,opacity:.7,blending:G.AdditiveBlending,depthWrite:false}));ring.rotation.x=Math.PI/2;ring.position.y=.15;p.g.add(ring);p.halo=ring})})(buildPortals);
animPortals=(f0=>function(dt){f0(dt);W.portals.forEach(p=>{if(p.halo){const k=1+((clock*.8+p.gi*.5)%1)*.6;p.halo.scale.setScalar(k);p.halo.material.opacity=.8*(1-((clock*.8+p.gi*.5)%1))}const d=p.g.position.distanceTo(PL.pos);if(d<14&&!p.hummed){p.hummed=1;SFX.portalIn&&tone(300,600,.6,.03,'sine')}if(d>18)p.hummed=0})})(animPortals);
