/* ---------- audio loops ---------- */
let tunScene=null,tunCam=null;
function aLoops(){
  const c=A.c,loopN=()=>{const s=c.createBufferSource();s.buffer=A.noise;s.loop=true;s.start(0,Math.random());return s},mk=(dest)=>{const g=c.createGain();g.gain.value=0;g.connect(dest||A.sfx);return g};
  // jetpack: breathy roar
  const jf=c.createBiquadFilter();jf.type='bandpass';jf.frequency.value=700;jf.Q.value=.6;A.jet=mk();loopN().connect(jf);jf.connect(A.jet);
  const jl=c.createBiquadFilter();jl.type='lowpass';jl.frequency.value=220;const jg=c.createGain();jg.gain.value=1.4;loopN().connect(jl);jl.connect(jg);jg.connect(A.jet);
  // hoverboard: soft airy hum
  A.boardF=c.createBiquadFilter();A.boardF.type='lowpass';A.boardF.frequency.value=380;A.board=mk();
  A.boardO=c.createOscillator();A.boardO.type='sine';A.boardO.frequency.value=110;const bo2=c.createOscillator();bo2.type='sine';bo2.frequency.value=165;A.boardO2=bo2;const g2=c.createGain();g2.gain.value=.4;
  A.boardO.connect(A.boardF);bo2.connect(g2);g2.connect(A.boardF);const nf=c.createBiquadFilter();nf.type='bandpass';nf.frequency.value=2400;nf.Q.value=.7;const ng=c.createGain();ng.gain.value=.18;loopN().connect(nf);nf.connect(ng);ng.connect(A.board);
  A.boardF.connect(A.board);A.boardO.start();bo2.start();
  // rain
  const rf=c.createBiquadFilter();rf.type='lowpass';rf.frequency.value=3200;A.rain=mk(A.amb);loopN().connect(rf);rf.connect(A.rain);
  // prism beam
  A.beam=mk();[660,990,1320].forEach((f,k)=>{const o=c.createOscillator();o.type=k?'sine':'triangle';o.frequency.value=f;const g=c.createGain();g.gain.value=.3/(k+1);o.connect(g);g.connect(A.beam);o.start()});
  const bz=c.createBiquadFilter();bz.type='highpass';bz.frequency.value=5000;const bzg=c.createGain();bzg.gain.value=.25;loopN().connect(bz);bz.connect(bzg);bzg.connect(A.beam);
  // wind
  const wf=c.createBiquadFilter();wf.type='bandpass';wf.frequency.value=600;wf.Q.value=.5;A.windF=wf;A.wind=mk(A.amb);loopN().connect(wf);wf.connect(A.wind);
  const wl=c.createOscillator();wl.frequency.value=.13;const wlg=c.createGain();wlg.gain.value=260;wl.connect(wlg);wlg.connect(wf.frequency);wl.start();
  // water lapping: two filtered noise bands with slow swells
  A.water=mk(A.amb);[[420,.11],[900,.17]].forEach(([f,r])=>{const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=.8;const g=c.createGain();g.gain.value=.5;
    const l=c.createOscillator();l.frequency.value=r;const lg=c.createGain();lg.gain.value=.45;l.connect(lg);lg.connect(g.gain);l.start();loopN().connect(b);b.connect(g);g.connect(A.water)});
  // lava bubbling bed
  A.lava=mk(A.amb);const lf=c.createBiquadFilter();lf.type='lowpass';lf.frequency.value=260;loopN().connect(lf);lf.connect(A.lava);
  // portal hum
  A.portal=mk();[110,165.5,221].forEach((f,k)=>{const o=c.createOscillator();o.type='sine';o.frequency.value=f;const l=c.createOscillator();l.frequency.value=3+k;const lg=c.createGain();lg.gain.value=f*.02;l.connect(lg);lg.connect(o.frequency);l.start();const g=c.createGain();g.gain.value=.3;o.connect(g);g.connect(A.portal);o.start()});
}
let ambNext=0,waterK=0,waterT=0;
function aFrame(dt){
  if(!A.c||!A.jet)return;const t=A.c.currentTime,sp=PL.vel.length(),play=cine.k==='play'&&!PAUSED;
  A.jet.gain.setTargetAtTime(PL.jetOn&&play?.085:0,t,.06);
  A.board.gain.setTargetAtTime(PL.bike&&play?.022+Math.min(.022,sp*.0012):0,t,.2);A.boardO.frequency.setTargetAtTime(95+sp*2,t,.2);A.boardO2.frequency.setTargetAtTime(143+sp*3,t,.2);A.boardF.frequency.setTargetAtTime(260+sp*14,t,.2);
  A.beam.gain.setTargetAtTime(PL.beamOn&&play?.045:0,t,.04);
  const wx=W&&W.wx,k=wx?wx.k:0,m=wx&&wx.cur;
  A.rain.gain.setTargetAtTime((m==='rain'||m==='data')&&!W.D.pocket?k*.09:0,t,.6);
  const alt=W?PL.pos.length()-W.T.H(PL.pos.clone().normalize()):0,bid=W?W.b.id:'';
  A.wind.gain.setTargetAtTime(play?Math.min(.12,(PL.dashT>0?.07:0)+(PL.dist>16?.05:0)+Math.max(0,alt-3)*.006+((bid==='dunes'||bid==='frost')?.025:0)+(m==='sand'||m==='snow'?k*.03:0)):0,t,.4);
  waterT-=dt||.016;if(waterT<=0&&W){waterT=.4;const T=W.T,pd=PL.pos.clone().normalize();let n=0;if(!W.b.lava)for(let i=0;i<8;i++){const d=offDir(pd,i/8*TAU,5/W.R);if(T.H(d)<T.seaR)n++}if(T.H(pd)<T.seaR+.3&&!W.b.lava)n+=4;waterK=n/12}
  A.water.gain.setTargetAtTime(play?waterK*.16:0,t,.5);
  let lv=0;if(W&&W.b.lava){const T=W.T,pd=PL.pos.clone().normalize();for(let i=0;i<6;i++){if(T.H(offDir(pd,i/6*TAU,6/W.R))<T.seaR)lv+=1/6}}A.lava.gain.setTargetAtTime(play?lv*.2:0,t,.5);
  let pp=0;if(W&&W.portals)W.portals.forEach(p=>{const d=p.g.position.distanceTo(PL.pos);pp=Math.max(pp,clamp(1-d/14,0,1))});A.portal.gain.setTargetAtTime(play?pp*.05:0,t,.3);
  if(play&&W&&t>ambNext){ambNext=t+1.2+Math.random()*3.2;ambSound(W)}
  musStep();
}
/* ---------- biome ambience one-shots ---------- */
function ambSound(w){if(w.D.pocket)return;const id=w.b.id,day=w.day||0,r=Math.random;
  if(id==='verdant'||id==='isles'){if(day>.3&&r()<.7){const f=2200+r()*1600,n=2+(r()*4|0);for(let i=0;i<n;i++)tone(f*(1+(r()-.5)*.1),f*(1.15+r()*.2),.07,.012,'sine',i*.09,A.amb)}
    else if(day<.3){tone(3800,3800,.03,.006,'sine',0,A.amb);tone(3800,3800,.03,.006,'sine',.06,A.amb)}
    if(id==='isles'&&r()<.35){const f=1400+r()*400;tone(f,f*.7,.22,.012,'triangle',0,A.amb);tone(f*1.1,f*.75,.25,.01,'triangle',.28,A.amb)}}
  else if(id==='toy'){if(r()<.5){tone(2600,2600,.02,.01,'square',0,A.amb);tone(2000,2000,.02,.01,'square',.18,A.amb)}else{const f=800+r()*600;tone(f,f*1.6,.12,.012,'square',0,A.amb)}}
  else if(id==='city'){if(r()<.6){const f=[880,1320,660,990][r()*4|0];tone(f,f,.06,.012,'square',0,A.amb);tone(f*1.5,f*1.5,.06,.01,'square',.08,A.amb)}else nz(.8,.02,'lowpass',300,200,.7,0,A.amb)}
  else if(id==='dunes'){if(r()<.4)nz(1.6,.025,'bandpass',800,2400,.6,0,A.amb)}
  else if(id==='candy'){const f=1200+r()*900;tone(f,f*1.8,.08,.012,'sine',0,A.amb)}
  else if(id==='frost'){bell(mf(84+[0,4,7,11][r()*4|0]),.008,0,A.amb)}
  else if(id==='ruin'){nz(.18,.03,'lowpass',500,120,.8,0,A.amb);if(r()<.4)tone(80,40,.5,.02,'sine',0,A.amb)}
  else if(id==='void'){tone(140+r()*40,90,1.6,.012,'sine',0,A.amb)}
  if(w.inh&&w.inh.length&&r()<.45){let best=null,bd=14;w.inh.forEach(n=>{const d=n.m.position.distanceTo(PL.pos);if(d<bd){bd=d;best=n}});if(best)voice(w.D,best.elder?.8:1+best.s*.1-.1,.35*(1-bd/14),3)}}
/* native voices: babble shaped by the world they come from */
function voice(D,pk,vol,n){if(!aOn())return;const v=(D.civ&&D.civ.voice)||{f:420,w:'triangle',q:1500},c=A.c,f0=v.f*(pk||1),cnt=n||(3+(Math.random()*4|0));
  A.form.frequency.setTargetAtTime(v.q,c.currentTime,.01);for(let i=0;i<cnt;i++){const f=f0*(.8+Math.random()*.5);tone(f,f*(.85+Math.random()*.35),.075,.05*(vol==null?1:vol),v.w,i*.085,A.form)}}
/* ---------- sfx library ---------- */
const SFX={
  step(s){const id=W?W.b.id:'';if(s==='water'){nz(.14,.05,'bandpass',1300,600,1.2);return}if(s==='lava'){nz(.1,.05,'lowpass',600);return}if(s==='top'||s==='island'){nz(.04,.04,'bandpass',1400,0,1.5);tone(320,220,.04,.02,'triangle');return}
    if(id==='frost')nz(.07,.045,'highpass',2600,1800,.8);else if(id==='dunes')nz(.08,.04,'bandpass',2200,900,.7);else if(id==='city'||id==='toy'){nz(.03,.03,'bandpass',2600,0,2);tone(id==='toy'?520:240,id==='toy'?380:160,.04,.02,'triangle')}
    else if(id==='candy'){tone(300,180,.06,.02,'sine');nz(.04,.02,'lowpass',900)}else nz(.05,.035,'lowpass',700+Math.random()*400)},
  jump(){tone(260,560,.15,.07,'sine');nz(.08,.025,'bandpass',900,2000,1)},djump(){tone(420,980,.16,.06,'triangle');tone(840,1700,.12,.03,'sine',.03);nz(.15,.03,'bandpass',1500,4000,1)},
  land(v){nz(.09,Math.min(.18,.04+v*.01),'lowpass',360);tone(110,55,.12,Math.min(.14,v*.01),'sine')},
  bounce(){tone(180,700,.32,.11,'sine');tone(360,1400,.2,.03,'triangle',.02)},
  stompUp(){tone(300,900,.18,.05,'triangle');nz(.18,.04,'bandpass',800,3000,1)},
  stomp(){tone(90,35,.45,.24,'sine');nz(.4,.2,'lowpass',1600,90,.8);nz(.12,.06,'bandpass',2400,800,1.5);fmT(180,1.41,2,.3,.04)},
  dash(){nz(.32,.11,'bandpass',500,3600,1.2);tone(300,900,.22,.05,'triangle');tone(600,1800,.15,.02,'sine',.05)},
  spark(n){const sc=[0,2,4,7,9,12,14,16,19,21,24],i=Math.min(n||0,10);bell(mf(76+sc[i]),.1,0,A.sfx);bell(mf(83+sc[i]),.05,.06,A.sfx);tone(2400,3600,.08,.02,'sine')},
  gem(n){const k=(n||0)%6;fmT(mf(86+[0,2,4,7,9,12][k]),3.5,1.2,.25,.04);tone(mf(98+[0,2,4,7,9,12][k]),0,.12,.015,'sine',.02)},
  heart(){bell(mf(81),.08,0,A.sfx);bell(mf(88),.06,.08,A.sfx)},
  hurt(){tone(360,120,.25,.1,'square');nz(.2,.08,'lowpass',900);tone(180,90,.3,.06,'sine')},
  faint(){[67,64,60,55].forEach((m,k)=>tone(mf(m),mf(m)*.98,.35,.05,'triangle',k*.18))},
  ui(){tone(1100,1400,.04,.035,'sine')},tap(){tone(800,1000,.03,.03,'triangle')},
  open(){tone(500,900,.12,.04,'sine');tone(750,1350,.1,.025,'sine',.04)},close(){tone(900,500,.1,.035,'sine')},
  card(){[0,7,12].forEach((s,k)=>bell(mf(79+s),.06,k*.05,A.sfx));nz(.4,.02,'highpass',6000,0,1)},
  unlock(){[0,4,7,12,16].forEach((s,k)=>tone(mf(72+s),0,.45,.06,'triangle',k*.07));[0,4,7,12].forEach((s,k)=>bell(mf(84+s),.04,.35+k*.06,A.sfx))},
  buy(){[0,7,12].forEach((s,k)=>bell(mf(79+s),.07,k*.06,A.sfx));fmT(1800,3.5,1,.2,.03,.1)},
  bad(){tone(220,170,.3,.06,'square');tone(233,180,.3,.04,'square')},
  equip(){tone(700,1150,.08,.05,'triangle');nz(.05,.03,'bandpass',3000,0,2)},
  wheel(){tone(400,700,.1,.04,'sine');nz(.15,.03,'bandpass',1200,3000,1)},
  // weapons
  ray(lv){tone(1500,520,.13,.06,'square');tone(3000,900,.08,.025,'sawtooth');nz(.04,.04,'highpass',4000);tone(140,70,.08,.05,'sine')},
  rayHit(){nz(.08,.06,'bandpass',2500,800,2);tone(900,300,.06,.03,'triangle')},
  swing(){nz(.22,.1,'bandpass',300,1800,1.4)},
  hammer(){tone(85,40,.5,.25,'sine');nz(.35,.18,'lowpass',2200,100,.8);fmT(220,2.76,3,.6,.05,.02);nz(.08,.08,'bandpass',3500,1200,2)},
  starT(){fmT(1800,1.5,1.5,.3,.04);nz(.25,.05,'bandpass',3000,6000,3)},starW(){nz(.06,.02,'bandpass',2600,0,4)},catch(){fmT(2400,2,1,.15,.04);tone(1600,2400,.08,.02,'sine')},
  fizzT(){tone(500,1600,.08,.06,'sine');nz(.08,.05,'highpass',3000)},fizzHiss(){nz(.5,.04,'highpass',5000,3000,.5)},
  fizzBoom(){tone(110,40,.5,.22,'sine');nz(.6,.18,'lowpass',2600,200,.7);for(let i=0;i<7;i++){const f=500+Math.random()*1800;tone(f,f*2.2,.07,.03,'sine',.05+i*.05)}},
  zap(){nz(.22,.12,'highpass',3000,0,.5);tone(110,90,.25,.06,'sawtooth');for(let i=0;i<4;i++)nz(.03,.08,'bandpass',2000+Math.random()*4000,0,3,i*.045)},
  bees(){const o=tone(220,240,.5,.04,'sawtooth');tone(330,360,.45,.02,'sawtooth',.02);nz(.4,.03,'bandpass',800,1200,3)},beeHit(){tone(1400,900,.05,.02,'square')},
  frost(){nz(.3,.08,'highpass',4000,2500,.6);[0,5,9].forEach((s,k)=>bell(mf(96+s),.02,k*.04,A.sfx))},freeze(){[0,4,7,12].forEach((s,k)=>fmT(mf(91+s),3.1,1.5,.4,.025,k*.03))},
  shatter(){nz(.3,.1,'highpass',3000,1500,.8);for(let i=0;i<5;i++)fmT(2000+Math.random()*3000,2.7,1,.25,.02,i*.03)},
  holeT(){tone(160,60,.6,.12,'sine');tone(320,110,.5,.03,'triangle')},implode(){tone(60,28,.9,.26,'sine');nz(.8,.18,'lowpass',2200,80);bell(mf(60),.05,.05,A.sfx)},
  hit(){nz(.07,.08,'bandpass',1900,600,2);tone(320,130,.08,.05,'square')},
  clink(){fmT(1600,3.5,2,.25,.05);nz(.05,.04,'highpass',5000)},
  weak(){[0,7,12].forEach((s,k)=>fmT(mf(84+s),2,1.4,.35,.05,k*.03));tone(200,60,.3,.14,'sine');nz(.2,.12,'bandpass',2600,700,1.5)},
  // enemies
  chirp(p){const f=(p||1)*900;tone(f,f*1.4,.07,.012,'sine');tone(f*1.2,f*1.6,.06,.01,'sine',.08)},
  alert(p){const f=(p||1)*700;tone(f,f*1.5,.08,.03,'square');tone(f*1.5,f*2,.1,.025,'square',.09)},
  squeak(p){const f=(p||1)*800;tone(f,f*1.7,.1,.04,'square')},
  pop(){tone(600,1800,.07,.07,'sine');nz(.05,.05,'highpass',3000);[0,4,7].forEach((s,k)=>tone(mf(88+s),0,.12,.02,'sine',.04+k*.03))},
  charge(){tone(300,1200,.45,.04,'sawtooth');nz(.45,.03,'bandpass',600,2600,2)},spit(){tone(400,200,.12,.06,'sine');nz(.1,.04,'lowpass',1200)},
  snort(){nz(.35,.1,'lowpass',500,150,1);tone(90,60,.3,.05,'sawtooth')},thud(){tone(70,35,.3,.16,'sine');nz(.2,.1,'lowpass',500)},
  screech(){fmT(1800,1.5,3,.4,.035,0,null,700)},
  // world
  splash(v){v=v||1;nz(.45,.12*v,'bandpass',1400,500,1.2);nz(.25,.08*v,'highpass',3000,1800,.7,.05);tone(520,180,.18,.04*v,'sine')},
  crunch(big){nz(big?.5:.25,big?.22:.13,'lowpass',big?900:1600,120,.8);tone(big?90:160,40,big?.5:.25,big?.16:.08,'sine');nz(.1,.06,'bandpass',2800,900,1.5)},
  wobble(){tone(240,160,.12,.03,'triangle')},
  chest(){tone(180,120,.4,.05,'sawtooth');nz(.4,.04,'bandpass',600,300,2);[0,4,7,12,16,19].forEach((s,k)=>bell(mf(76+s),.07,.35+k*.07,A.sfx))},
  portalIn(){nz(2,.12,'bandpass',200,6000,2);tone(60,1200,2,.06,'sine');tone(120,2400,2,.025,'triangle')},
  seal(){nz(.8,.16,'highpass',2000,600,.6);for(let i=0;i<9;i++)fmT(1500+Math.random()*3500,2.7,1,.5,.025,i*.04);[0,4,7,12].forEach((s,k)=>tone(mf(60+s),0,1.6,.04,'triangle',.3+k*.08))},
  awake(){if(!aOn())return;const c=A.c,t=c.currentTime,f=c.createBiquadFilter(),g=c.createGain();f.type='lowpass';f.frequency.setValueAtTime(200,t);f.frequency.exponentialRampToValueAtTime(3200,t+1.6);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.1,t+.5);g.gain.exponentialRampToValueAtTime(.0001,t+2.6);f.connect(g);g.connect(A.sfx);[0,7,12,16].forEach(s=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=mf(48+s);o.detune.value=Math.random()*14-7;o.connect(f);o.start(t);o.stop(t+2.7)})},
  dive(){nz(1.5,.15,'bandpass',180,5000,2.2);tone(70,900,1.5,.1,'sawtooth');tone(140,1800,1.5,.04,'sine')},
  arrive(){tone(80,32,1.4,.24,'sine');nz(1.2,.1,'lowpass',1200,120,.7)},
  sling(){tone(120,60,.3,.12,'sine');nz(.6,.12,'bandpass',300,4000,1.5);tone(200,1600,.8,.05,'triangle',.1)},
  bridge(){[0,4,7,11,14,18,21].forEach((s,k)=>bell(mf(72+s),.06,k*.12,A.sfx))},
  part(){[[0,4,7],[5,9,12],[7,11,14],[12,16,19]].forEach((ch,k)=>ch.forEach(s=>tone(mf(60+s),0,.9,.04,'triangle',k*.22)));[0,4,7,12,16,19,24].forEach((s,k)=>bell(mf(72+s),.07,.9+k*.07,A.sfx))},
  boardOn(){tone(300,620,.25,.04,'sine');nz(.3,.03,'bandpass',2000,4000,1)},boardOff(){tone(520,260,.22,.035,'sine')},
  boom(){tone(72,28,1,.26,'sine');nz(1,.2,'lowpass',1600,70)},meteor(){nz(1.5,.08,'bandpass',3400,260,1.5)},
  zapB(){nz(.18,.2,'highpass',3200);tone(1300,180,.18,.08,'sawtooth')},thunder(){nz(2.4,.2,'lowpass',420,55,.7);tone(50,30,1.6,.14,'sine')},
  tele(){tone(700,1400,.35,.04,'square');tone(705,1410,.35,.03,'square')},
  roar(k){const p=k||1;nz(1.4,.24,'bandpass',300*p,120*p,1.2);tone(110*p,45*p,1.4,.15,'sawtooth');tone(160*p,60*p,1.2,.08,'square',.1)},
  bossHurt(k){const p=k||1;tone(300*p,120*p,.4,.08,'sawtooth');nz(.3,.06,'bandpass',800,300,1)},
  cured(){[0,4,7,12,16,19,24].forEach((s,k)=>bell(mf(72+s),.08,k*.09,A.sfx));tone(mf(48),0,2,.05,'triangle');tone(mf(55),0,2,.04,'triangle')},
  count(n){tone(n?660:1320,n?660:1320,n?.15:.4,.07,'square')},win(){[0,4,7,12,7,12,16,19,24].forEach((s,k)=>tone(mf(67+s),0,.25,.06,'square',k*.1));[0,4,7,12].forEach((s,k)=>bell(mf(79+s),.05,.9+k*.08,A.sfx))},
  lose(){[7,4,0,-5].forEach((s,k)=>tone(mf(67+s),0,.3,.05,'triangle',k*.15))},
  ring(n){bell(mf(79+[0,2,4,7,9,12,14,16][(n||0)%8]),.08,0,A.sfx);tone(1200,2400,.1,.02,'sine')},
  drum(i){const f=[196,247,294,392][i%4];tone(f*2,f,.3,.1,'sine');tone(f,f*.7,.4,.08,'triangle');nz(.08,.05,'bandpass',f*4,0,2);bell(f*2,.04,0,A.sfx)},
  tick(){tone(1500,1500,.02,.02,'square')},
  thump(){tone(55,40,.35,.18,'sine')}
};
