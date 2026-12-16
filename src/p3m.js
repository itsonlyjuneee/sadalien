/* ---------- music: a small sequencer with a song for every world ---------- */
const MUSP={
 grass:{bpm:96,root:55,sc:'maj',prog:[0,5,3,4],lead:'marimba',lo:72,pad:'soft',bass:'round',dr:'shaker'},
 toy:{bpm:116,root:60,sc:'maj',prog:[0,3,4,0],lead:'musicbox',lo:72,pad:null,bass:'staccato',dr:'tick'},
 sand:{bpm:86,root:50,sc:'phry',prog:[0,1,0,6],lead:'pluck',lo:62,pad:'drone',bass:'drone',dr:'frame'},
 candy:{bpm:120,root:65,sc:'maj',prog:[0,4,5,3],lead:'marimba',lo:72,pad:'soft',bass:'bouncy',dr:'clap'},
 ocean:{bpm:100,root:57,sc:'mix',prog:[0,6,3,0],lead:'steel',lo:69,pad:'soft',bass:'round',dr:'bongo'},
 city:{bpm:112,root:57,sc:'dor',prog:[0,6,5,4],lead:'arp',lo:69,pad:'saw',bass:'saw',dr:'four'},
 ice:{bpm:72,root:62,sc:'lyd',prog:[0,1,4,0],lead:'bell',lo:74,pad:'airy',bass:'drone',dr:null},
 lava:{bpm:92,root:52,sc:'hmin',prog:[0,5,6,4],lead:'pluck',lo:64,pad:'dark',bass:'saw',dr:'taiko'},
 gloom:{bpm:64,root:48,sc:'min',prog:[0,5,3,6],lead:'bell',lo:72,pad:'dark',bass:'drone',dr:'heart'},
 boss:{bpm:144,root:45,sc:'min',prog:[0,5,6,4],lead:'square',lo:69,pad:'dark',bass:'saw8',dr:'rock',hot:1},
 final:{bpm:132,root:43,sc:'hmin',prog:[0,5,3,4],lead:'square',lo:67,pad:'dark',bass:'saw8',dr:'rock',hot:1},
 game:{bpm:132,root:60,sc:'maj',prog:[0,4,5,3],lead:'square',lo:72,pad:null,bass:'bouncy',dr:'four',hot:1},
 home:{bpm:84,root:60,sc:'maj',prog:[0,4,5,3],lead:'bell',lo:72,pad:'soft',bass:'round',dr:'shaker'},
 menu:{bpm:78,root:57,sc:'maj',prog:[0,5,3,4],lead:'bell',lo:72,pad:'soft',bass:'drone',dr:null}};
const MUS={id:null,p:null,t:0,i:0,act:0,actT:0,ph:null,next:null,root:0};
const RHY=[[0,4,6,8,12,16,20,22,24,28],[0,3,6,8,10,12,16,19,22,24,26,28],[0,2,4,8,12,14,16,18,20,24],[0,6,8,14,16,22,24,30],[0,4,8,10,12,16,20,24,26,28]];
function makePhrases(p,seed){const r=rng(seed),sc=SCALES[p.sc],out=[];
  for(let k=0;k<4;k++){const rh=RHY[(r()*RHY.length)|0],notes=[];let deg=[0,2,4][(r()*3)|0]+7;
    rh.forEach((st,j)=>{const ci=p.prog[Math.floor(st/16+k*2)%p.prog.length];const strong=st%8===0;
      if(strong){const opts=[0,2,4].map(x=>x+ci+7);deg=opts.reduce((a,b)=>Math.abs(b-deg)<Math.abs(a-deg)?b:a)}else deg+=[-2,-1,-1,1,1,2][(r()*6)|0];
      deg=clamp(deg,3,15);const nx=rh[j+1]!==undefined?rh[j+1]:32;notes.push({st,deg,len:Math.min(4,nx-st)})});out.push(notes)}
  return[out[0],out[1],out[2],out[0].map(n=>Object.assign({},n,{deg:n.deg+(n.st>=24?-1:0)}))]}
const degF=(p,deg,base)=>{const sc=SCALES[p.sc],n=sc.length,o=Math.floor(deg/n),i=((deg%n)+n)%n;return mf(base+o*12+sc[i])};
function setMusic(id,root){if(!MUSP[id])id='grass';if(MUS.id===id&&(!root||root===MUS.root))return;MUS.next={id,root:root||MUSP[id].root};
  if(A.c&&A.mx){const t=A.c.currentTime;A.mx.gain.cancelScheduledValues(t);A.mx.gain.setTargetAtTime(.0001,t,.25);MUS.swT=t+.7}else MUS.swT=0}
function musStep(){if(!aOn()||!A.mx)return;const c=A.c,now=c.currentTime;
  if(MUS.next&&now>=MUS.swT){const n=MUS.next;MUS.next=null;MUS.id=n.id;MUS.p=MUSP[n.id];MUS.root=n.root;MUS.i=0;MUS.t=now+.08;MUS.ph=makePhrases(MUS.p,mix32(n.id.length*977,n.root));A.mx.gain.cancelScheduledValues(now);A.mx.gain.setTargetAtTime(1,now,.4)}
  if(!MUS.p)return;if(MUS.t<now-.25)MUS.t=now+.05;
  const sp=60/MUS.p.bpm/4;let guard=0;while(MUS.t<now+.14&&guard++<8){playStep(MUS.t-now,MUS.i);MUS.t+=sp;MUS.i++}}
function vO(type,f,w,dur,v,cut,det){const c=A.c,t=c.currentTime+w,g=c.createGain(),fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=cut||2000;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.4,dur*.3));g.gain.setValueAtTime(v,t+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  fl.connect(g);g.connect(A.mx);[-1,1].forEach(s=>{const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=s*(det||7);o.connect(fl);o.start(t);o.stop(t+dur+.05)})}
const INS={
 marimba(f,w,v){tone(f,0,.55,v,'sine',w,A.mx);tone(f*4,0,.07,v*.3,'sine',w,A.mx);tone(f*9.8,0,.02,v*.12,'sine',w,A.mx)},
 musicbox(f,w,v){tone(f*2,0,.8,v*.7,'sine',w,A.mx);tone(f*4.07,0,.25,v*.2,'sine',w,A.mx);tone(f*6.3,0,.08,v*.08,'sine',w,A.mx)},
 bell(f,w,v){tone(f,0,1.8,v,'sine',w,A.mx);tone(f*2.76,0,.7,v*.28,'sine',w,A.mx);tone(f*5.4,0,.3,v*.1,'sine',w,A.mx)},
 steel(f,w,v){tone(f,0,.7,v,'sine',w,A.mx);tone(f*2.01,0,.45,v*.4,'sine',w,A.mx);tone(f*3.94,0,.2,v*.16,'sine',w,A.mx)},
 pluck(f,w,v){const c=A.c,t=c.currentTime+w,o=c.createOscillator(),fl=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=f;fl.type='lowpass';fl.frequency.setValueAtTime(f*7,t);fl.frequency.exponentialRampToValueAtTime(f*1.1,t+.35);fl.Q.value=4;
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(fl);fl.connect(g);g.connect(A.mx);o.start(t);o.stop(t+.55)},
 arp(f,w,v){const c=A.c,t=c.currentTime+w,o=c.createOscillator(),fl=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=f;fl.type='lowpass';fl.frequency.setValueAtTime(3200,t);fl.frequency.exponentialRampToValueAtTime(500,t+.18);fl.Q.value=6;
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*.8,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(fl);fl.connect(g);g.connect(A.mx);o.start(t);o.stop(t+.25)},
 square(f,w,v,d){vO('square',f,w,Math.max(.12,d*.9),v*.45,2600,4)}};
function padC(fs,w,dur,v,k){const ty=k==='saw'||k==='dark'?'sawtooth':'triangle',cut=k==='dark'?700:k==='saw'?1400:k==='airy'?3200:1500;fs.forEach(f=>vO(ty,f,w,dur,v/fs.length,cut,k==='airy'?12:7))}
function bassN(f,w,d,v,k){if(k==='saw'||k==='saw8')vO('sawtooth',f,w,d,v*.6,500,5);else if(k==='staccato')tone(f,f,Math.min(.18,d),v,'triangle',w,A.mx);else if(k==='bouncy'){tone(f*1.5,f,.18,v,'sine',w,A.mx)}else if(k==='drone')vO('sine',f,w,d,v*.8,400,3);else{tone(f,f,d*.9,v,'sine',w,A.mx);tone(f*2,f*2,d*.5,v*.25,'triangle',w,A.mx)}}
const DR={kick:(w,v)=>tone(150,42,.32,v,'sine',w,A.mx),snare:(w,v)=>{nz(.16,v*.6,'bandpass',2200,1200,.8,w,A.mx);tone(220,160,.1,v*.3,'triangle',w,A.mx)},clap:(w,v)=>{[0,.012,.024].forEach(o=>nz(.08,v*.45,'bandpass',1600,0,1.2,w+o,A.mx))},
  hat:(w,v,o)=>nz(o?.22:.05,v*.3,'highpass',7500,0,.7,w,A.mx),shaker:(w,v)=>nz(.06,v*.22,'bandpass',6500,0,1.2,w,A.mx),wood:(w,v,f)=>tone(f||1200,(f||1200)*.9,.04,v*.5,'sine',w,A.mx),
  tom:(w,v,f)=>tone(f||180,(f||180)*.55,.3,v*.8,'sine',w,A.mx),taiko:(w,v)=>{tone(95,48,.5,v,'sine',w,A.mx);nz(.15,v*.3,'lowpass',400,0,1,w,A.mx)},crash:(w,v)=>nz(1.4,v*.25,'highpass',5000,0,.5,w,A.mx)};
const DPAT={
 shaker:{shaker:[1,0,.6,0,1,0,.6,0,1,0,.6,0,1,0,.6,.3],kick:[1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0],act:{kick:[1,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0],clap:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0]}},
 tick:{wood:[1,0,0,0,.7,0,0,0,1,0,0,0,.7,0,0,0],act:{kick:[1,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0],clap:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],hat:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0]}},
 frame:{tom:[1,0,0,0,0,0,.7,0,0,0,.8,0,0,0,0,0],shaker:[.5,.3,.5,.3,.5,.3,.5,.3,.5,.3,.5,.3,.5,.3,.5,.3],act:{kick:[1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0],clap:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0]}},
 clap:{kick:[1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0],clap:[0,0,0,0,.7,0,0,0,0,0,0,0,.7,0,0,0],shaker:[1,0,.5,0,1,0,.5,0,1,0,.5,0,1,0,.5,0],act:{kick:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0]}},
 bongo:{tom:[1,0,0,.6,0,0,1,0,0,0,1,.6,0,0,.6,0],shaker:[.6,.3,.6,.3,.6,.3,.6,.3,.6,.3,.6,.3,.6,.3,.6,.3],act:{kick:[1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0],clap:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0]}},
 four:{kick:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],hat:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0],act:{snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1]}},
 taiko:{taiko:[1,0,0,.8,0,0,0,0,1,0,0,.8,0,0,0,0],act:{kick:[1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],hat:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0]}},
 heart:{kick:[.8,0,.5,0,0,0,0,0,0,0,0,0,0,0,0,0],act:{kick:[1,0,.6,0,0,0,0,0,1,0,.6,0,0,0,0,0],tom:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,.6,0]}},
 rock:{kick:[1,0,0,1,0,0,0,0,1,0,1,0,0,0,0,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],hat:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0]}};
function playStep(w,i){const p=MUS.p,s=i%16,bar=Math.floor(i/16),ci=p.prog[bar%p.prog.length],base=MUS.root,act=p.hot?1:MUS.act;
  const chord=[0,2,4].map(k=>degF(p,ci+k,base));
  if(s===0&&p.pad)padC(chord.map(f=>f),w,60/p.bpm*4+.25,.05*(p.hot?1.1:.9),p.pad);
  if(p.bass){const bf=degF(p,ci,base-12);if(p.bass==='drone'){if(s===0)bassN(bf,w,60/p.bpm*4,.06,'drone')}
    else if(p.bass==='saw8'){if(s%2===0)bassN(s%8===6?bf*1.5:bf,w,60/p.bpm/2*.9,.08,'saw')}
    else if(p.bass==='staccato'||p.bass==='bouncy'){if(s%4===0)bassN(s===8?bf*1.5:bf,w,.2,.075,p.bass)}
    else if(s===0||s===8||(act>.5&&s===10))bassN(s===8?bf*1.5:bf,w,60/p.bpm*(s===0?1.6:.9),.07,p.bass)}
  if(p.dr){const pat=DPAT[p.dr],vol=.11;for(const k in pat){if(k==='act')continue;const a=pat[k][s];if(a)DR[k](w,vol*a,k==='wood'?(s%8?900:1300):k==='tom'?(s%4===0?160:240):undefined)}
    if(act>.5&&pat.act)for(const k in pat.act){const a=pat.act[k][s];if(a)DR[k](w,vol*a*act,k==='tom'?120:undefined)}
    if(p.hot&&s===0&&bar%4===0)DR.crash(w,.12)}
  const ph=MUS.ph[Math.floor(bar/2)%4],lst=s+(bar%2)*16;
  for(const n of ph){if(n.st!==lst)continue;const f=degF(p,n.deg,p.lo-12+(base-p.root));const v=(p.lead==='arp'?.05:p.lead==='square'?.045:.055)*(p.hot?1:.85);INS[p.lead](f,w,v,n.len*60/p.bpm/4)}
  if(p.lead==='arp'&&s%2===0&&!(ph.some(n=>n.st===lst))){const f=chord[(s/2)%3]*2;INS.arp(f,w,.02)}
  if(p.lead==='musicbox'&&s%4===2)INS.musicbox(chord[(s/4|0)%3],w,.015)}
function worldAudio(D){if(!A.c)return;const id=D.home?'home':D.pocket?'game':(D.camp&&D.camp.mus)||'grass';setMusic(id,D.home?60:D.pocket?D.root:undefined)}
function musAct(dt){const w=W;if(!w||!MUS.p||MUS.p.hot)return;let near=0;if(w.en)for(const e of w.en){if(e.m.g.position.distanceTo(PL.pos)<15){near=1;break}}
  MUS.actT=near?3:Math.max(0,MUS.actT-dt);MUS.act=lerp(MUS.act,MUS.actT>0?1:0,damp(1.5,dt))}
