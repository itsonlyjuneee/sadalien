/* ---------- Pip's voice: tiny formant grunts (hup! wa-hoo! oof!) pitched per character ---------- */
const VOW={a:[820,1250],o:[520,900],u:[360,820],e:[480,1950],i:[320,2350]};
let voxLast={};
function voxSyl(when,dur,v1,v2,p1,p2,vol,breath){if(!aOn())return;const c=A.c,t=c.currentTime+when;
  const o=c.createOscillator(),o2=c.createOscillator(),src=c.createGain(),g=c.createGain();o.type='sawtooth';o2.type='triangle';o.frequency.setValueAtTime(p1,t);o.frequency.exponentialRampToValueAtTime(p2,t+dur);o2.frequency.setValueAtTime(p1*1.005,t);o2.frequency.exponentialRampToValueAtTime(p2*1.005,t+dur);
  const vib=c.createOscillator(),vg=c.createGain();vib.frequency.value=7;vg.gain.value=p1*.025;vib.connect(vg);vg.connect(o.frequency);
  o.connect(src);o2.connect(src);src.gain.value=.6;
  const F=[0,1].map(k=>{const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=k?9:6;f.frequency.setValueAtTime(VOW[v1][k],t);f.frequency.linearRampToValueAtTime(VOW[v2][k],t+dur*.8);src.connect(f);const fg=c.createGain();fg.gain.value=k?.55:1;f.connect(fg);fg.connect(g);return f});
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.018);g.gain.setValueAtTime(vol,t+dur*.6);g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(A.sfx);
  [o,o2,vib].forEach(x=>{x.start(t);x.stop(t+dur+.05)});if(breath)nz(.06,vol*.35,'bandpass',1800,2600,1.2,Math.max(0,when-.04))}
function vox(kind,force){if(!aOn()||!S.snd)return;const now=A.c.currentTime;if(!force&&voxLast[kind]&&now-voxLast[kind]<.35)return;voxLast[kind]=now;
  const ch=CHARS.find(c=>c.id===S.char)||CHARS[0],P=330*(ch.voice||1)*(.96+Math.random()*.08),V=.22;
  if(kind==='hup')voxSyl(.03,.12,'u','a',P*1.0,P*1.22,V*.8,1);
  else if(kind==='wahoo'){voxSyl(0,.09,'u','a',P*1.15,P*1.2,V*.8);voxSyl(.1,.24,'o','u',P*1.45,P*1.75,V,1)}
  else if(kind==='oof')voxSyl(0,.2,'o','u',P*.95,P*.62,V*1.1,1);
  else if(kind==='hyah')voxSyl(.02,.14,'i','a',P*1.25,P*1.02,V*.85,1);
  else if(kind==='ha')voxSyl(0,.13,'a','a',P*1.3,P*.92,V,1);
  else if(kind==='yay'){voxSyl(0,.16,'e','i',P*1.3,P*1.5,V);voxSyl(.17,.28,'e','i',P*1.5,P*1.85,V)}
  else if(kind==='ow')voxSyl(0,.5,'a','u',P*1.1,P*.55,V*1.1,1);
  else if(kind==='whee')voxSyl(0,.55,'i','i',P*1.2,P*2,V*.9);
  else if(kind==='hmm')voxSyl(0,.22,'u','u',P*.85,P*.95,V*.5);
  else if(kind==='huh')voxSyl(0,.1,'u','a',P*.9,P*1.05,V*.55,1)}
/* ---------- weapons that sound like weapons ---------- */
function crackle(n,span,vol,f0,f1,when){for(let i=0;i<n;i++)nz(.012+Math.random()*.03,vol*(.5+Math.random()*.5),'bandpass',f0+Math.random()*(f1-f0),0,4+Math.random()*6,(when||0)+Math.random()*span)}
function boom(big,when){const w=when||0;tone(70,26,big?1.1:.7,big?.32:.22,'sine',w);tone(120,40,.25,big?.18:.12,'triangle',w);nz(big?1.2:.8,big?.3:.2,'lowpass',2400,60,.7,w);nz(.06,.16,'highpass',2500,0,.7,w);crackle(big?14:8,big?.7:.45,.05,600,3200,w+.05)}
Object.assign(SFX,{
  jump(){tone(240,520,.12,.04,'sine');nz(.06,.018,'bandpass',900,2000,1);if(Math.random()<.75)vox('hup')},
  djump(){tone(420,980,.16,.045,'triangle');nz(.18,.03,'bandpass',1500,5000,1);vox('wahoo',1)},
  hurt(){tone(300,120,.2,.07,'square');nz(.18,.08,'lowpass',900);vox('oof',1)},
  faint(){[67,64,60,55].forEach((m,k)=>tone(mf(m),mf(m)*.98,.35,.05,'triangle',k*.18));vox('ow',1)},
  stompUp(){tone(300,900,.18,.05,'triangle');nz(.18,.04,'bandpass',800,3000,1);vox('ha',1)},
  // plasma gun: FM laser zip + bright crack + sub thump
  ray(lv){fmT(2400,.5,7,.17,.05,0,A.sfx,260);tone(1900,300,.12,.035,'sawtooth');tone(1915,310,.12,.025,'sawtooth');nz(.03,.07,'highpass',5000);tone(160,60,.09,.07,'sine');if(Math.random()<.35)vox('hyah')},
  rayHit(){nz(.1,.08,'bandpass',2800,600,2);fmT(700,1.5,4,.12,.035,0,A.sfx,240);crackle(3,.06,.04,2000,6000)},
  swing(){nz(.28,.13,'bandpass',260,2400,1.6);tone(180,90,.25,.03,'triangle');vox('hyah',1)},
  hammer(){boom(false);fmT(180,1.41,5,.9,.09,.01,A.sfx);fmT(540,2.76,3,.7,.04,.02,A.sfx);nz(.1,.12,'bandpass',3500,1200,2)},
  // star boomerang: metallic shing on throw, doppler whoosh while flying, chime on catch
  starT(){fmT(2600,3.01,2,.35,.04);nz(.3,.09,'bandpass',900,4200,2.5);tone(1300,2600,.2,.02,'sine');vox('hyah')},
  starW(){nz(.16,.05,'bandpass',800+Math.random()*900,2600,3);fmT(3200,2.01,1,.08,.008)},
  catch(){fmT(2600,2,1.2,.25,.05);tone(1800,2700,.1,.03,'sine');bell(mf(100),.03,.06,A.sfx)},
  // fizz bomb: pop-top, sloshy lob, fizzing fuse, then a real boom
  fizzT(){nz(.05,.1,'bandpass',2500,800,3);tone(700,180,.12,.05,'sine');tone(300,900,.2,.03,'triangle',.05);vox('hyah')},
  fizzHiss(){nz(.6,.06,'highpass',6000,3500,.4);crackle(6,.5,.02,3000,8000)},
  fizzBoom(){boom(true);for(let i=0;i<9;i++){const f=500+Math.random()*1800;tone(f,f*2.4,.06,.025,'sine',.08+i*.05)}},
  // tesla zapper: mains hum + arc crackle + snap
  zap(){tone(120,118,.32,.07,'sawtooth');tone(240,236,.32,.035,'square');crackle(18,.32,.09,1500,7000);nz(.04,.14,'highpass',4000);fmT(90,7.3,9,.3,.05,0,A.sfx,60)},
  bees(){[210,232,251,277].forEach((f,k)=>tone(f*(.98+Math.random()*.04),f*1.08,.55,.025,'sawtooth',k*.03));nz(.5,.03,'bandpass',900,1300,4)},
  beeHit(){tone(1600,700,.06,.025,'square');nz(.04,.03,'highpass',4000)},
  frost(){nz(.35,.1,'highpass',5000,2500,.5);[0,4,7,11].forEach((s,k)=>fmT(mf(91+s),3.5,1.2,.4,.02,k*.035,A.sfx));tone(2200,3400,.25,.015,'sine')},
  freeze(){crackle(14,.45,.05,2500,9000);[0,4,7,12].forEach((s,k)=>fmT(mf(91+s),3.1,1.5,.45,.025,k*.04))},
  shatter(){nz(.35,.14,'highpass',3500,1500,.8);for(let i=0;i<8;i++)fmT(2000+Math.random()*4000,2.7,1,.3,.025,i*.025)},
  // black hole: swelling sub, sucking air, then a heavy implosion
  holeT(){tone(60,140,.7,.12,'sine',0,A.sfx,.5);nz(.7,.09,'lowpass',200,2600,1,0);tone(400,90,.5,.02,'triangle')},
  implode(){tone(55,22,1.2,.3,'sine');nz(1,.22,'lowpass',2600,50,.8);bell(mf(48),.06,.08,A.sfx);crackle(10,.6,.04,400,2000,.1)},
  win(){[60,64,67,72,76].forEach((m,k)=>bell(mf(m+12),.05,k*.09,A.sfx));vox('yay',1)},
  sling(){nz(1.2,.1,'bandpass',300,3000,1);tone(200,900,1,.04,'triangle');vox('whee',1)}
});
