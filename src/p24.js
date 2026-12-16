/* ===================== v9: speedrun timer + leaderboard, detailed map, sound pack hooks ===================== */
/* ---- run timer ---- */
if(S.runT===undefined){S.runT=0;S.runFresh=!(S.parts&&S.parts.length)&&!Object.keys(S.bosses||{}).length}
const fmtT=t=>{t=Math.max(0,t|0);const h=t/3600|0,m=(t%3600)/60|0,s=t%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')};
const escH=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
(function(){const el=document.createElement('div');el.id='runt';el.className='glass';document.getElementById('hud').appendChild(el)})();
let runSaveT=0;function runStep(dt){if(!PAUSED&&!codexOpen&&cine.k!=='menu'&&!S.finishT&&document.visibilityState!=='hidden'){S.runT+=dt;runSaveT+=dt;if(runSaveT>15){runSaveT=0;save()}}
  const el=$('runt');if(el){const on=!!S.showTimer&&cine.k==='play';el.classList.toggle('on',on);if(on)el.textContent=fmtT(S.finishT||S.runT)}}
npcStep=(f0=>function(dt){f0(dt);runStep(dt)})(npcStep);
/* ---- leaderboard ---- */
const LB={db:null,uid:null,rows:null,err:'',can:null};
async function lbInit(){try{if(!window.claude||!claude.use)return;const db=await claude.use('db'),user=await claude.use('user');if(!db||!user)return;LB.db=db;LB.uid=await user.id();try{LB.can=await user.can('data.write')}catch(e){}}catch(e){}}
setTimeout(lbInit,80);
async function lbLoad(){if(!LB.db){LB.rows=null;return}try{const q=await Promise.race([LB.db.collection('scores').orderBy('t').limit(25).get(),new Promise((_,rj)=>setTimeout(()=>rj({code:'timeout'}),10000))]);LB.rows=q.docs.map(d=>Object.assign({id:d.id},d.data()||{})).filter(r=>typeof r.t==='number'&&r.t>0);LB.err=''}catch(e){LB.err=e&&e.code==='timeout'?'The leaderboard can\'t be reached right now.':'';LB.rows=LB.rows||[]}}
async function lbPost(){if(!LB.db||!LB.uid||!S.bestT)return false;try{await LB.db.doc('scores/'+LB.uid).set({n:String(S.nick||'Pip').slice(0,14),t:Math.round(S.bestT),at:Date.now(),fresh:S.runFresh?1:0});S.posted=S.bestT;save();return true}catch(e){LB.can=false;return false}}
function lbHTML(){const mine=S.bestT?fmtT(S.bestT):'—',cur=fmtT(S.finishT||S.runT);
  let h=`<h2>Speedrun</h2><div class="lbme"><div><small>This run</small><b>${cur}</b></div><div><small>Your best</small><b>${mine}</b></div></div>`;
  h+=`<div class="lbname"><label>Leaderboard name <input id="lbN" maxlength="14" value="${escH(S.nick||'')}" placeholder="Your name"></label><button class="btn sm" id="lbSave">Save</button></div>`;
  h+=`<div id="lbl" class="lbl">${LB.db?'<p class="lbm">Loading the leaderboard…</p>':'<p class="lbm">Finish the game to set your time. The global leaderboard shows up in the shared copy of Sad Alien when you\'re signed in.</p>'}</div>`;
  h+=`<label class="lbt"><input type="checkbox" id="lbShow" ${S.showTimer?'checked':''}> Show the run timer while playing</label>`;
  if(!S.runFresh)h+=`<p class="lbm">This save started before the timer existed, so its time counts from today. Start a new game for an official run.</p>`;return h}
function lbRender(){const box=$('lbl');if(!box)return;if(!LB.db)return;if(LB.rows===null){box.innerHTML='<p class="lbm">Loading the leaderboard…</p>';return}
  if(!LB.rows.length){box.innerHTML='<p class="lbm">'+(LB.err||'No finish times yet. Be the first!')+'</p>';return}
  box.innerHTML='<ol>'+LB.rows.map((r,i)=>`<li class="${r.id===LB.uid?'me':''}"><span class="rk">${i+1}</span><span class="nm"></span><span class="tm">${fmtT(r.t)}</span></li>`).join('')+'</ol>'+(LB.err?'<p class="lbm">'+escH(LB.err)+'</p>':'')+(S.bestT&&LB.can===false?'<p class="lbm">Your best time is saved on this device. Posting to the global board needs Contributor access to this game.</p>':'');
  box.querySelectorAll('.nm').forEach((el,i)=>{el.textContent=String(LB.rows[i].n||'Pip').slice(0,14)})}
function lbWire(){const b=$('lbSave');if(b)b.onclick=async()=>{S.nick=($('lbN').value||'').trim().slice(0,14);save();SFX.ui();if(S.bestT&&LB.db){await lbPost();await lbLoad();lbRender()}toast('Name saved.')};
  const c=$('lbShow');if(c)c.onchange=e=>{S.showTimer=e.target.checked;save()};if(LB.db){lbLoad().then(lbRender)}}
collectionHTML=(f0=>function(){return lbHTML()+f0()})(collectionHTML);
openMenu=(f0=>function(t){const r=f0.apply(this,arguments);setTimeout(lbWire,0);return r})(openMenu);
startFinale=(f0=>function(){if(!S.finishT){S.finishT=S.runT;S.bestT=S.bestT?Math.min(S.bestT,S.finishT):S.finishT;save();if(LB.db)lbPost()}return f0.apply(this,arguments)})(startFinale);
/* ---- settings: auto lock-on toggle ---- */
/* (wired in the Settings tab markup below) */
/* ---- detailed map: shaded terrain, water depth, icons, rotating with the camera; tap for a big map with a legend ---- */
const MTX=document.createElement('canvas');MTX.width=MTX.height=96;const mtxc=MTX.getContext('2d'),mtImgD=mtxc.createImageData(96,96);let mtT=0,mtAt=new V3(),mtF=new V3(),mtR=0;
function mapTerrain(range){const w=W,T=w.T,up=PL.pos.clone().normalize(),fw=toward(up,PL.pos.clone().addScaledVector(PL.camF,1).normalize()),rt=new V3().crossVectors(fw,up),N=96,d=mtImgD.data;
  const land=new G.Color(w.C.g?w.C.g[1]||w.C.g[0]:'#7ac85a'),hi=new G.Color(w.C.rock||'#8a8a9a'),pk=new G.Color(w.C.peak||'#ffffff'),bch=new G.Color(w.C.beach||'#e8d8a0'),sea=new G.Color(w.C.sea||'#3a8ad8'),deep=new G.Color('#0a2a5a'),c=new G.Color(),lava=w.b.lava;
  const hs=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i/(N-1)*2-1),y=(1-j/(N-1)*2),rr=Math.hypot(x,y);if(rr>1.02){hs.push(null);continue}const a=rr*range/w.R,dir=rr<1e-4?up.clone():up.clone().multiplyScalar(Math.cos(a)).addScaledVector(rt.clone().multiplyScalar(x/rr).addScaledVector(fw,y/rr),Math.sin(a)).normalize();hs.push(T.H(dir))}
  const amp=(T.R*T.amp)||2;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,h=hs[k],o=k*4;if(h===null){d[o+3]=0;continue}const rel=h-T.seaR;
    if(rel<0){c.copy(lava?new G.Color('#ff6a1a'):sea).lerp(lava?new G.Color('#ffd23a'):deep,lava?0:clamp(-rel/6,0,1))}
    else{const t=clamp(rel/(amp*.9),0,1);c.copy(rel<.35?bch:land).lerp(hi,smooth(.62,.95,t)*.7).lerp(pk,smooth(.97,1.1,t)*.6);const hl=hs[k-1]!=null?hs[k-1]:h,hu=hs[k-N]!=null?hs[k-N]:h,sh=clamp(1+(h-hl)*.35+(h-hu)*.35,.55,1.35);c.multiplyScalar(sh)}
    d[o]=c.r*255;d[o+1]=c.g*255;d[o+2]=c.b*255;d[o+3]=255}
  mtxc.putImageData(mtImgD,0,0);mtAt.copy(PL.pos);mtF.copy(PL.camF);mtR=range}
const MB=document.createElement('div');MB.id='mmbig';MB.innerHTML='<canvas width="560" height="560"></canvas><div class="leg"></div><button class="btn sm" id="mmClose">Close</button>';document.body.appendChild(MB);
const MBC=MB.querySelector('canvas'),mbx=MBC.getContext('2d');let mbOpen=false;MB.querySelector('#mmClose').onclick=()=>{mbOpen=false;MB.classList.remove('on');SFX.ui()};
MB.querySelector('.leg').innerHTML=[['#ffe066','st','Spark'],['#ffb03a','sq','Chest'],['#ff6fd8','o','Mini-game'],['#ff3b6b','sk','Boss'],['#8ff8ff','sh','Your ship'],['#ffffff','d','Friend'],['#ff5c9a','e','Gloomie'],['#fff3b0','st','Launch star']].map(([c,s,n])=>`<span><i style="background:${c};border-radius:${s==='o'||s==='d'||s==='e'?'50%':s==='sq'||s==='sh'?'3px':'1px'}"></i>${n}</span>`).join('');
MM.onpointerdown=null;MM.addEventListener('pointerdown',e=>{e.preventDefault();e.stopImmediatePropagation();mbOpen=true;MB.classList.add('on');mtT=0;SFX.ui()},true);
function drawMap(ctx,S2,range,big){const w=W,cx=S2/2,cy=S2/2,rad=S2/2-6,up=PL.pos.clone().normalize(),fw=toward(up,PL.pos.clone().addScaledVector(PL.camF,1).normalize()),rt=new V3().crossVectors(fw,up);
  ctx.clearRect(0,0,S2,S2);ctx.save();ctx.beginPath();ctx.arc(cx,cy,rad,0,TAU);ctx.fillStyle='rgba(10,12,28,.85)';ctx.fill();ctx.clip();ctx.imageSmoothingEnabled=true;ctx.drawImage(MTX,cx-rad,cy-rad,rad*2,rad*2);
  const g=ctx.createRadialGradient(cx,cy,rad*.6,cx,cy,rad);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');ctx.fillStyle=g;ctx.fillRect(0,0,S2,S2);
  const pt=pos=>{const d=pos.clone().normalize(),a=up.angleTo(d)*w.R,t=toward(up,d);const k=Math.min(a,range)/range*rad;return[cx+t.dot(rt)*k,cy-t.dot(fw)*k,a>range]};
  const sz=big?1.6:1;
  const ic=(pos,col,r,shape,pulse)=>{const[x,y,out]=pt(pos);ctx.globalAlpha=out?.5:1;r*=sz;if(pulse){ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r+3+(clock*8%6),0,TAU);ctx.stroke()}ctx.fillStyle=col;ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=1.5;ctx.beginPath();
    if(shape==='sq')ctx.rect(x-r,y-r,r*2,r*2);else if(shape==='st'){for(let i=0;i<10;i++){const aa=i/10*TAU-Math.PI/2,rr=i%2?r*.45:r;ctx.lineTo(x+Math.cos(aa)*rr,y+Math.sin(aa)*rr)}ctx.closePath()}else if(shape==='sh'){ctx.moveTo(x,y-r);ctx.lineTo(x+r,y+r*.8);ctx.lineTo(x,y+r*.4);ctx.lineTo(x-r,y+r*.8);ctx.closePath()}
    else if(shape==='sk'){ctx.arc(x,y,r,0,TAU)}else if(shape==='ring'){ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(10,12,28,.9)';ctx.beginPath();ctx.arc(x,y,r*.45,0,TAU)}else ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.stroke();
    if(shape==='sk'){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-r*.35,y-r*.1,r*.22,0,TAU);ctx.arc(x+r*.35,y-r*.1,r*.22,0,TAU);ctx.fill()}ctx.globalAlpha=1};
  if(w.village){const[x,y]=pt(w.village.clone().multiplyScalar(w.R));ctx.fillStyle='rgba(255,255,255,.18)';ctx.beginPath();ctx.arc(x,y,16*sz,0,TAU);ctx.fill()}
  (w.launch||[]).forEach(L=>ic(L.g.position,'#fff3b0',5,'st'));w.chests.forEach(ch=>{if(!ch.opened)ic(ch.g.position,'#ffb03a',5,'sq')});w.portals.forEach(p=>ic(p.g.position,p.col||'#ff6fd8',7,'ring'));
  w.inh.forEach(n=>{if(n.role)ic(n.m.position,typeof npcFresh==='function'&&npcFresh(n)?'#ffe066':'#ffffff',3.5)});w.sparks.forEach(s=>{if(!s.taken)ic(s.g.position,'#ffe066',6,'st',true)});
  (w.en||[]).forEach(e=>{if(!e.dead&&e.m.g.position.distanceTo(PL.pos)<range*.8)ic(e.m.g.position,'#ff5c9a',3)});
  if(w.ship)ic(w.ship.g.position,'#8ff8ff',7,'sh');if(w.exit&&w.exit.awake)ic(w.exit.g.position,w.exit.acc||'#8ff8ff',8,'ring',true);if(w.boss&&!w.boss.dead)ic(w.boss.g.position,'#ff3b6b',9,'sk',true);if(w.site&&w.site.obj.parent)ic(w.site.g.position,'#8ff8ff',7,'st',true);
  if(w.sl&&w.sl.chest&&!w.sl.chest.got)ic(w.sl.chest.g.position,'#ffe066',5,'sq');
  ctx.restore();ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.arc(cx,cy,rad,0,TAU);ctx.stroke();
  // view cone + player arrow
  ctx.fillStyle='rgba(255,255,255,.12)';ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,rad*.55,-Math.PI/2-.55,-Math.PI/2+.55);ctx.closePath();ctx.fill();
  const fa=Math.atan2(PL.face.dot(rt),PL.face.dot(fw));ctx.save();ctx.translate(cx,cy);ctx.rotate(fa);ctx.fillStyle='#ffffff';ctx.strokeStyle='#1b1e30';ctx.lineWidth=2;ctx.beginPath();const s=9*sz;ctx.moveTo(0,-s);ctx.lineTo(s*.75,s*.75);ctx.lineTo(0,s*.35);ctx.lineTo(-s*.75,s*.75);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  // compass N: towards the planet's +Y pole
  const pole=new V3(0,1,0);if(Math.abs(up.dot(pole))<.98){const t=toward(up,pole),ax=t.dot(rt),ay=t.dot(fw),l=Math.hypot(ax,ay)||1;const nx=cx+ax/l*(rad-10*sz),ny=cy-ay/l*(rad-10*sz);ctx.fillStyle='#ff6fae';ctx.beginPath();ctx.arc(nx,ny,8*sz,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.font=`700 ${10*sz}px Fredoka,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('N',nx,ny+.5)}}
mmStep=function(dt){mmT-=dt;if(mmT>0)return;mmT=.05;const w=W;if(!w||cine.k!=='play'||w.D.pocket){MM.style.display='none';if(mbOpen){mbOpen=false;MB.classList.remove('on')}return}MM.style.display='block';
  const range=mbOpen?Math.min(w.R*2.6,90):46;mtT-=.05;if(mtT<=0||PL.pos.distanceTo(mtAt)>2||PL.camF.angleTo(mtF)>.06||mtR!==range){mapTerrain(range);mtT=mbOpen?.3:.5}
  drawMap(mmx,240,46*(mbOpen?1:1),false);if(mbOpen)drawMap(mbx,560,range,true)};
/* ---- sound pack: real recorded clips plug in here (name -> base64 mp3); synth is the fallback ---- */
const SND={clips:{},buf:{}};
function sndLoad(){if(!A.c)return;for(const k in SND.clips){if(SND.buf[k]!==undefined)continue;SND.buf[k]=null;try{const b=Uint8Array.from(atob(SND.clips[k]),c=>c.charCodeAt(0)).buffer;A.c.decodeAudioData(b,d=>{SND.buf[k]=d},()=>{})}catch(e){}}}
function sndPlay(k,vol,rate){const list=Object.keys(SND.buf).filter(n=>n===k||n.startsWith(k+'_')).filter(n=>SND.buf[n]);if(!list.length||!aOn())return false;const b=SND.buf[list[Math.random()*list.length|0]];const s=A.c.createBufferSource(),g=A.c.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.value=vol||.8;s.connect(g);g.connect(A.sfx);s.start();return true}
setInterval(()=>{if(A.c&&Object.keys(SND.clips).length)sndLoad()},2000);
['roar','fanfare','win','hurt','jump','djump','faint','weak','splash'].forEach(k=>{if(SFX[k])SFX[k]=(f0=>function(){const map={roar:'roar',fanfare:'fanfare',win:'itemget',hurt:'v_hurt',jump:'v_jump',djump:'v_djump',faint:'v_faint',weak:'hit'};if(map[k]&&Math.random()<(k==='jump'?.35:1)&&sndPlay(map[k],.85,k==='roar'?1:.96+Math.random()*.08))return;return f0.apply(this,arguments)})(SFX[k])});
