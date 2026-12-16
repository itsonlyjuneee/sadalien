/* ===================== v9: models — bosses, wings, visor, weapons ===================== */
/* surface detail: a soft noise bump so bosses read as real materials instead of plastic */
function noiseTex(seed,sc){const k='nz'+seed+'_'+sc;if(noiseTex[k])return noiseTex[k];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),r=rng(seed);x.fillStyle='#808080';x.fillRect(0,0,128,128);
  for(let i=0;i<420;i++){const v=110+r()*90|0,rad=(1+r()*5)*sc;x.fillStyle=`rgba(${v},${v},${v},.35)`;x.beginPath();x.arc(r()*128,r()*128,rad,0,TAU);x.fill()}
  const t=new G.CanvasTexture(c);t.wrapS=t.wrapT=G.RepeatWrapping;t.repeat.set(3,3);return noiseTex[k]=t}
/* ---------- Captain Pinch: a proper pirate crab ---------- */
function crabModel(){const g=new G.Group(),B=new G.Group();g.add(B);const R={g,B,wps:[],mats:[],rad:2.1,hover:0,hgt:2.6,eyes:[],legs:[]};
  const a=(geo,m,p,s,r,par)=>mk(geo,m,p,s,r,par||B);
  const shell=new G.MeshStandardMaterial({color:'#e8482e',roughness:.42,metalness:.05,emissive:'#5a0a00',emissiveIntensity:.12,bumpMap:noiseTex(7,1),bumpScale:.05}),
    belly=mS('#f6c79a',{roughness:.6}),dark=mS('#a0281a',{roughness:.5}),blk=mS('#15121c',{roughness:.5}),wh=mB('#fff4fb'),gold=mS('#ffcc33',{metalness:.8,roughness:.25,emissive:'#3a2600'}),
    tip=mS('#2a1a1a',{roughness:.4});R.mats.push(shell);
  // carapace + rim + spikes + bumps
  a(new G.SphereGeometry(1.5,36,20,0,TAU,0,Math.PI*.55),shell,[0,1.05,0],[1.35,.72,1.05]);
  a(new G.SphereGeometry(1.48,32,12,0,TAU,Math.PI*.55,Math.PI*.2),belly,[0,1.05,0],[1.34,.55,1.04]);
  a(tor(1.5,.1,8,48),dark,[0,1.12,0],[1.35,1.05,1],[Math.PI/2,0,0]);
  for(let k=0;k<11;k++){const an=(k/10-.5)*2.2;a(cone(.1,.32,7),dark,[Math.sin(an)*2,1.15,Math.cos(an)*1.55],null,[Math.PI/2-.2,an,0])}
  for(let k=0;k<14;k++){const an=k*2.399,rr=Math.sqrt((k+.5)/14)*1.1;a(sph(.09+(k%3)*.03,10,8),dark,[Math.cos(an)*rr*1.3,1.05+.72*1.5*Math.sqrt(Math.max(0,1-rr*rr/1.6))-.06,Math.sin(an)*rr],[1,.5,1])}
  // face: mouth plates + bubbles spot
  a(box(.9,.16,.12),blk,[0,.92,1.47],null,[.1,0,0]);[-1,1].forEach(s=>a(cone(.07,.22,6),belly,[s*.22,.82,1.52],null,[Math.PI*.9,0,s*.2]));
  // eye stalks (one with an eyepatch)
  [-1,1].forEach(s=>{const st=new G.Group();st.position.set(s*.45,1.75,1.05);st.rotation.z=-s*.18;B.add(st);mk(cyl(.07,.09,.75,10),shell,[0,.35,0],null,null,st);
    const e=new G.Group();e.position.set(0,.82,0);st.add(e);mk(sph(.24,18,14),wh,[0,0,0],null,null,e);const ir=new G.Group();e.add(ir);mk(sph(.13,14,10),mB('#2a2a3a'),[0,0,.16],null,null,ir);mk(sph(.05,8,6),mB('#ffffff'),[.04,.04,.25],null,null,ir);
    if(s<0){mk(new G.CircleGeometry(.2,18),blk,[0,0,.245],null,null,e);mk(tor(.25,.025,6,24),blk,[0,0,0],null,[0,Math.PI/2,.6],e)}
    const lid=new G.Group();e.add(lid);mk(new G.SphereGeometry(.255,16,8,0,TAU,0,Math.PI*.45),shell,[0,0,0],null,[-.15,0,0],lid);R.eyes.push({e,ir,lid,st})});
  // pirate tricorn
  const hat=new G.Group();hat.position.set(0,2.05,.2);hat.rotation.x=-.12;B.add(hat);mk(cyl(.62,.66,.08,24),blk,[0,0,0],null,null,hat);
  [0,1,2].forEach(k=>{const an=k/3*TAU+Math.PI/3;mk(box(.62,.32,.06),blk,[Math.sin(an)*.5,.14,Math.cos(an)*.5],null,[-.35,an,0],hat)});mk(sph(.42,18,10),blk,[0,.2,0],[1,.7,1],null,hat);
  mk(tor(.43,.03,6,30),gold,[0,.08,0],null,[Math.PI/2,0,0],hat);const sk=new G.Group();sk.position.set(0,.3,.42);hat.add(sk);mk(sph(.09,12,10),wh,[0,0,0],null,null,sk);[-1,1].forEach(s=>mk(cyl(.018,.018,.32,6),wh,[0,-.06,0],null,[0,0,s*.8],sk));R.hat=hat;
  // legs: 3 per side, two segments, walking
  [-1,1].forEach(s=>{for(let k=0;k<3;k++){const L=new G.Group();L.position.set(s*1.55,.95,.5-k*.55);L.rotation.y=s*(-.25+k*.3);B.add(L);const up=new G.Group();up.rotation.z=-s*.9;L.add(up);mk(cyl(.11,.09,.85,10),shell,[0,.42,0],null,null,up);mk(sph(.12,10,8),dark,[0,.85,0],null,null,up);
    const lo=new G.Group();lo.position.y=.85;lo.rotation.z=s*2.3;up.add(lo);mk(cyl(.09,.04,1.05,10),shell,[0,.5,0],null,null,lo);mk(cone(.05,.18,6),tip,[0,1.08,0],null,null,lo);R.legs.push({L,up,lo,s,k})}});
  // claws: big right one carries the glowing weak-spot joint
  R.claws=[-1,1].map(s=>{const big=s>0,sc=big?1.25:.85,c=new G.Group();c.position.set(s*1.55,1.25,.95);B.add(c);
    mk(cyl(.17*sc,.2*sc,.8,12),shell,[0,0,.35],null,[Math.PI/2,0,0],c);mk(sph(.2*sc,12,10),dark,[0,0,.75],null,null,c);
    const fa=new G.Group();fa.position.set(0,0,.75);fa.rotation.y=-s*.35;c.add(fa);mk(cyl(.2*sc,.24*sc,.7,12),shell,[0,0,.35],null,[Math.PI/2,0,0],fa);for(let k=0;k<3;k++)mk(cone(.05,.16,6),dark,[s*.18*sc,.12,.15+k*.2],null,[0,0,-s*1.2],fa);
    const j=new G.Group();j.position.set(0,0,.75);fa.add(j);mk(sph(.26*sc,16,12),big?mS('#ffd23a',{emissive:'#ff8a00',emissiveIntensity:.7,metalness:.3,roughness:.2}):dark,[0,0,0],null,null,j);
    const palm=new G.Group();palm.position.set(0,0,.95);fa.add(palm);mk(sph(.5*sc,20,14),shell,[0,0,.25*sc],[.85,.75,1.25],null,palm);mk(cone(.2*sc,.85*sc,10),shell,[0,-.12*sc,.85*sc],[1,1,.6],[Math.PI/2,0,0],palm);mk(cone(.06,.2,6),tip,[0,-.12*sc,1.25*sc],null,[Math.PI/2,0,0],palm);
    for(let k=0;k<4;k++)mk(cone(.04,.1,5),belly,[0,-.02*sc,.55*sc+k*.15*sc],null,[-Math.PI/2,0,0],palm);
    const p=new G.Group();p.position.set(0,.22*sc,.45*sc);palm.add(p);mk(cone(.17*sc,.95*sc,10),shell,[0,0,.42*sc],[1,.7,1],[Math.PI/2,0,0],p);mk(cone(.05,.2,6),tip,[0,0,.88*sc],null,[Math.PI/2,0,0],p);
    if(big){const wp={o:j,r:.7,name:'joint',exposed:false};R.wps.push(wp);const gl=glowSprite('#ff6fd8',2.1,0);j.add(gl);wp.gl=gl}return{c,j,p,s,fa,palm}});
  const gs=glowSprite('#ff3b8b',4,.18);gs.position.y=R.hgt*.5;g.add(gs);R.gs=gs;return R}
bossModel=(f0=>function(id){if(id==='crab')return crabModel();const R=f0(id);try{const nt=noiseTex(id.length*31+5,1);R.mats.forEach(m=>{if(m.isMeshStandardMaterial&&!m.bumpMap){m.bumpMap=nt;m.bumpScale=.035;m.needsUpdate=true}});
    if(id==='heart'){const vm=new G.MeshBasicMaterial({color:'#ff4fd8',transparent:true,opacity:.75,blending:G.AdditiveBlending,depthWrite:false});R.veins=[];for(let k=0;k<7;k++){const v=mk(new G.TorusGeometry(.9+k*.28,.035,6,30,1.1+((k*.7)%1)),vm,[0,.2+(k%3-1)*.4,.72],null,[0,0,k*.9],R.B);R.veins.push(v)}R.veinM=vm;
      const ch=mS('#3a2a4a',{metalness:.6,roughness:.4});[-1,1].forEach(s=>{for(let k=0;k<7;k++)mk(tor(.12,.035,6,12),ch,[s*(1.2+k*.32),-.4-k*.45,0],null,[k%2?Math.PI/2:0,0,0],R.B)})}}catch(e){}return R})(bossModel);
bossStep=(f0=>function(dt){f0(dt);const b=W.boss;if(!b||!b.m)return;const m=b.m,st=b.st,t=clock;
  if(m.legs){const mv=st==='charge'||st==='idle'||st==='tide'?1:st==='tired'?.15:.5;m.legs.forEach(l=>{const ph=t*(st==='charge'?14:6)+l.k*2.1+(l.s>0?Math.PI:0);l.up.rotation.z=-l.s*(.9+Math.sin(ph)*.22*mv);l.L.rotation.y=l.s*(-.25+l.k*.3)+Math.cos(ph)*.2*mv;l.lo.rotation.z=l.s*(2.3-(st==='tired'?.6:0))})}
  if(m.claws&&m.claws[0]&&m.claws[0].fa){m.claws.forEach(c=>{c.p.rotation.x=-(Math.sin(t*(st==='claw'?16:5)+c.s)*.5+.5)*.55;c.fa.rotation.x=st==='tired'?.5:Math.sin(t*2+c.s)*.12})}
  if(m.eyes&&m.eyes[0]&&m.eyes[0].lid){m.eyes.forEach((o,k)=>{const bl=((t*.37+k*.13)%3.1)<.12;o.lid.rotation.x=lerp(o.lid.rotation.x,bl||st==='tired'?.9:-.15,damp(18,dt));o.st.rotation.x=Math.sin(t*1.7+k)*.12})}
  if(m.hat)m.hat.rotation.z=Math.sin(t*2)*.06;
  if(m.veins){m.veinM.opacity=.45+Math.sin(t*4)*.3+(b.flash||0)*.5;m.veins.forEach((v,k)=>v.rotation.z+=dt*(.1+k*.03))}
  if(b.id==='crab'&&Math.random()<dt*2.5)puff(b.g.position.clone().addScaledVector(b.dir,1).addScaledVector(b.face,1.5),'#dff6ff',1,1.5,.25,1)})(bossStep);
/* ---------- accessories: a visor that fits, and wings that look like wings ---------- */
faceModel=(f0=>function(f,F,sp){if(f!==5)return f0(f,F,sp);const r=sp==='bolt'?.445:sp==='gil'?.4:.4,th=sp==='bolt'?.95:1.18,sx=sp==='gil'?1.17:1;
  const vm=new G.MeshStandardMaterial({color:'#5ff6ff',transparent:true,opacity:.5,metalness:.7,roughness:.08,emissive:'#1aa0c8',emissiveIntensity:.45,side:G.DoubleSide,depthWrite:false}),fr=mS('#2b3346',{metalness:.6,roughness:.3});
  const g=new G.Group();g.position.set(0,0,-.33);g.scale.x=sx;F.add(g);const band=mk(new G.CylinderGeometry(r,r,.16,32,1,true,-th,th*2),vm,[0,0,0],null,null,g);band.renderOrder=2;band.castShadow=false;
  [.085,-.085].forEach(y=>mk(new G.CylinderGeometry(r+.006,r+.006,.022,32,1,true,-th,th*2),fr,[0,y,0],null,null,g));
  [-1,1].forEach(s=>{mk(cyl(.035,.035,.06,12),fr,[Math.sin(th*s)*r,0,Math.cos(th*s)*r],null,[0,0,Math.PI/2],g);mk(sph(.018,8,6),mB('#ff6fae'),[Math.sin(th*s)*(r+.03),0,Math.cos(th*s)*(r+.03)],null,null,g)});
  const hl=mk(new G.CylinderGeometry(r+.002,r+.002,.025,24,1,true,-.5,.55),new G.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.55,depthWrite:false,side:G.DoubleSide}),[0,.045,0],null,null,g);hl.castShadow=false})(faceModel);
function wingTex(kind){if(wingTex[kind])return wingTex[kind];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  if(kind==='bfly'){const fore=new Path2D('M8 132 C 40 70, 120 10, 236 20 C 250 60, 232 110, 200 128 C 150 140, 80 140, 8 132Z'),hind=new Path2D('M10 136 C 70 140, 150 150, 190 190 C 200 230, 150 248, 110 240 C 70 230, 30 190, 10 136Z');
    const gr=x.createLinearGradient(0,0,256,256);gr.addColorStop(0,'#ffb02a');gr.addColorStop(.6,'#ff7a1a');gr.addColorStop(1,'#e8501a');x.fillStyle=gr;x.fill(fore);x.fill(hind);
    x.save();x.clip(fore);x.strokeStyle='#1a1018';x.lineWidth=5;[[236,20],[222,70],[200,128],[150,40],[100,30]].forEach(([tx,ty])=>{x.beginPath();x.moveTo(8,132);x.quadraticCurveTo((8+tx)/2,(132+ty)/2+14,tx,ty);x.stroke()});x.lineWidth=22;x.stroke(fore);x.restore();
    x.save();x.clip(hind);x.strokeStyle='#1a1018';x.lineWidth=5;[[190,190],[150,240],[110,240],[60,210]].forEach(([tx,ty])=>{x.beginPath();x.moveTo(10,136);x.quadraticCurveTo((10+tx)/2,(136+ty)/2-10,tx,ty);x.stroke()});x.lineWidth=20;x.stroke(hind);x.restore();
    x.fillStyle='#fff';[[226,34],[214,56],[230,74],[204,104],[182,200],[160,226],[132,232],[176,174]].forEach(([px,py],i)=>{x.beginPath();x.arc(px,py,i%2?3.5:5,0,TAU);x.fill()});x.fillStyle='#fff6c8';[[200,60],[186,92]].forEach(([px,py])=>{x.beginPath();x.arc(px,py,7,0,TAU);x.fill()})}
  const t=new G.CanvasTexture(c);return wingTex[kind]=t}
function featherShape(L,w){const s=new G.Shape();s.moveTo(0,0);s.quadraticCurveTo(w,L*.25,w*.7,L*.8);s.quadraticCurveTo(w*.2,L*1.04,0,L);s.quadraticCurveTo(-w*.4,L*.9,-w*.6,L*.75);s.quadraticCurveTo(-w*.9,L*.3,0,0);return s}
function angelWing(s){const parts=[],F=(L,w,x,y,z,ang,col)=>parts.push(part(new G.ShapeGeometry(featherShape(L,w),3),col,[x,y,z],[0,0,ang]));
  const H=[0,0],Wr=[.28,.3],Tp=[.5,.26],L2=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  for(let k=0;k<8;k++){const t=k/7,p=L2(Tp,Wr,t);F(.5-t*.12,.075,p[0],p[1],0,-1.75-t*.75,k%2?'#ffffff':'#eef1f8')}
  for(let k=0;k<7;k++){const t=k/6,p=L2(Wr,H,t);F(.4-t*.08,.07,p[0],p[1]-.02,.004,-2.6-t*.35,'#f4f6fc')}
  for(let k=0;k<8;k++){const t=k/7,p=L2(Tp,H,t);F(.2,.055,p[0],p[1]-.01,.008,-2.35-t*.4,'#ffffff')}
  for(let k=0;k<6;k++){const t=k/5,p=L2(Tp,H,t);F(.1,.045,p[0],p[1]+.01,.012,-2.1-t*.5,'#fbf6e8')}
  const m=new G.Mesh(merge(parts),new G.MeshStandardMaterial({vertexColors:true,roughness:.75,side:G.DoubleSide,emissive:'#ffffff',emissiveIntensity:.1}));if(s<0)m.scale.x=-1;return m}
function dragonWing(s){const g=new G.Group(),bone=mS('#3a1a5a',{roughness:.45}),pts=[[0,0],[.2,.24],[.58,.4],[.54,.06],[.38,-.18],[.08,-.1]];
  const sh=new G.Shape();sh.moveTo(0,0);sh.lineTo(.2,.24);sh.lineTo(.58,.4);sh.quadraticCurveTo(.5,.22,.54,.06);sh.quadraticCurveTo(.42,-.02,.38,-.18);sh.quadraticCurveTo(.2,-.08,.08,-.1);sh.lineTo(0,0);
  const mem=new G.Mesh(new G.ShapeGeometry(sh,8),new G.MeshStandardMaterial({color:'#8a4ae8',transparent:true,opacity:.86,roughness:.55,side:G.DoubleSide,emissive:'#3a0a6a',emissiveIntensity:.25}));g.add(mem);
  const seg=(a,b,r)=>{const A=new V3(a[0],a[1],.005),Bv=new V3(b[0],b[1],.005),len=A.distanceTo(Bv),m=new G.Mesh(cyl(r,r*.7,len,8),bone);m.position.copy(A).add(Bv).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new V3(0,1,0),Bv.clone().sub(A).normalize());g.add(m)};
  seg(pts[0],pts[1],.028);[2,3,4].forEach(i=>seg(pts[1],pts[i],.016));mk(cone(.025,.08,6),mS('#f2e8d8'),[.2,.29,.01],null,[0,0,-.4],g);mk(sph(.035,8,6),bone,[.2,.24,.005],null,null,g);
  if(s<0)g.scale.x=-1;return g}
backModel=(f0=>function(b,accC,suitC,pack,A2){if(b!==2&&b!==4&&b!==6)return f0(b,accC,suitC,pack,A2);f0(0,accC,suitC,pack,null);
  [-1,1].forEach(s=>{const w=new G.Group();w.position.set(s*.12,.12,-.12);pack.add(w);let m;
    if(b===2){m=new G.Mesh(new G.PlaneGeometry(.66,.66),new G.MeshStandardMaterial({map:wingTex('bfly'),transparent:true,alphaTest:.3,side:G.DoubleSide,roughness:.6,emissive:'#3a1a00',emissiveIntensity:.15}));m.position.set(s*.33,0,0);if(s<0)m.scale.x=-1;m.rotation.z=s*.12}
    else if(b===4){m=angelWing(s);m.position.set(0,.02,0);m.rotation.z=s*.05}
    else{m=dragonWing(s);m.position.set(0,-.02,0);m.rotation.z=s*.1}
    m.castShadow=false;w.add(m);w.rotation.x=-.12;if(A2)(A2.wings=A2.wings||[]).push({w,s,soft:b===2})})})(backModel);
/* ---------- weapons: more detailed, readable models ---------- */
wepModel=(f0=>function(id,lv){const NEW=['ray','hammer','fizz','zap','frost','bees','hole'];if(!NEW.includes(id))return f0(id,lv);const g=new G.Group(),col=WEPS[id].c,gl=mB(col);
  const M=(c,o)=>typeof c==='string'?mS(c,Object.assign({metalness:.35,roughness:.32},o||{})):c,a=(geo,c,p,s,r)=>mk(geo,M(c),p,s,r,g),X=[Math.PI/2,0,0];
  if(id==='ray'){a(cyl(.075,.085,.2,16),'#f4f2ec',[0,0,-.02],null,X);a(cyl(.05,.06,.22,14),'#d8dce6',[0,0,.17],null,X);a(cyl(.062,.062,.03,16),'#3a4052',[0,0,.29],null,X);a(cyl(.03,.03,.04,10),gl,[0,0,.31],null,X);
    [0,1,2].forEach(k=>a(tor(.068,.014,8,20),gl,[0,0,.08+k*.055]));a(box(.06,.17,.08),'#3a4052',[0,-.12,-.05],null,[.28,0,0]);for(let k=0;k<3;k++)a(box(.065,.012,.085),'#2a2f3c',[0,-.07-k*.045,-.03-k*.012],null,[.28,0,0]);
    a(box(.03,.05,.12),'#ff6fae',[0,.08,0]);a(cyl(.022,.022,.1,10),'#3a4052',[0,.1,-.08],null,X);a(cyl(.014,.014,.012,10),gl,[0,.1,-.025],null,X);a(box(.016,.06,.012),'#3a4052',[0,-.075,.06],null,[.4,0,0]);
    [-1,1].forEach(s=>a(box(.012,.07,.14),'#ff6fae',[s*.08,.03,-.06],null,[0,0,s*.35]));const s2=glowSprite(col,.28,.6);s2.position.z=.32;g.add(s2)}
  else if(id==='hammer'){a(cyl(.026,.03,.62,12),M('#8a5a36',{metalness:0,roughness:.7}),[0,0,.2],null,X);for(let k=0;k<4;k++)a(cyl(.032,.032,.035,12),'#3a2a20',[0,0,-.04+k*.045],null,X);a(sph(.04,12,10),'#c9a04a',[0,0,-.11]);
    const hd=new G.Group();hd.position.set(0,0,.52);g.add(hd);const hm=mS('#ffb04a',{metalness:.55,roughness:.28});mk(cyl(.15,.15,.38,24),hm,[0,0,0],null,[0,0,Math.PI/2],hd);
    [-1,1].forEach(s=>{mk(cyl(.165,.165,.05,24),mS('#3a4052',{metalness:.7,roughness:.25}),[s*.2,0,0],null,[0,0,Math.PI/2],hd);mk(cyl(.13,.15,.04,24),mS('#d8dce6',{metalness:.8,roughness:.15}),[s*.245,0,0],null,[0,0,Math.PI/2],hd);for(let k=0;k<6;k++){const an=k/6*TAU;mk(sph(.018,6,4),mS('#3a4052'),[s*.2,Math.cos(an)*.13,Math.sin(an)*.13],null,null,hd)}});
    mk(new G.ExtrudeGeometry(starShape(.085,.038),{depth:.02,bevelEnabled:false}),mB('#fff3b0'),[0,0,.148],null,null,hd);mk(new G.ExtrudeGeometry(starShape(.085,.038),{depth:.02,bevelEnabled:false}),mB('#fff3b0'),[0,0,-.168],null,null,hd);mk(cyl(.04,.035,.06,12),'#3a4052',[0,-.15,0],null,null,hd);g.userData.head=hd}
  else if(id==='fizz'){a(cyl(.085,.085,.26,22),'#46b83a',[0,0,.08],null,X);a(cyl(.087,.087,.09,22),'#ffffff',[0,0,.08],null,X);a(cyl(.087,.087,.015,22),'#ff4a6a',[0,0,.03],null,X);a(cyl(.087,.087,.015,22),'#ff4a6a',[0,0,.13],null,X);
    a(cyl(.07,.085,.03,22),'#d8dce6',[0,0,.225],null,X);a(cyl(.07,.07,.008,22),'#c0c4cc',[0,0,.242],null,X);a(cyl(.065,.085,.02,22),'#d8dce6',[0,0,-.06],null,X);
    a(tor(.03,.008,6,12),'#e8ecf2',[.025,.03,.248],null,[0,0,0]);a(box(.03,.012,.004),'#e8ecf2',[0,.02,.247]);[0,1,2].forEach(k=>a(sph(.016+k*.004,8,6),M('#eaffd8',{transparent:true,opacity:.8}),[.02-k*.02,.03+k*.035,.27+k*.02]))}
  else if(id==='zap'){a(cyl(.035,.045,.34,12),'#2b3346',[0,0,.05],null,X);a(box(.05,.12,.06),'#3a4052',[0,-.08,-.06],null,[.25,0,0]);
    for(let k=0;k<5;k++)a(tor(.055-k*.006,.011,6,18),'#d4a24a',[0,0,.0+k*.055]);a(cyl(.01,.01,.12,6),'#e8ecf2',[0,0,.27],null,X);const orb=a(sph(.075,16,12),M(col,{emissive:col,emissiveIntensity:1,transparent:true,opacity:.85}),[0,0,.35]);
    const cg=new G.Group();cg.position.z=.35;g.add(cg);for(let k=0;k<3;k++)mk(tor(.1,.006,4,24),mB('#e8f0ff'),[0,0,0],null,[k*1.05,k*.7,0],cg);g.userData.spin=cg;const s2=glowSprite(col,.5,.75);s2.position.z=.35;g.add(s2)}
  else if(id==='bees'){for(let k=0;k<5;k++)a(cyl(.11-Math.abs(k-2)*.018,.11-Math.abs(k-2-1)*.018,.06,14),k%2?'#e8a81a':'#ffd23a',[0,0,-.04+k*.06],null,X);a(cyl(.035,.035,.02,12),'#3a2010',[0,0,.27],null,X);
    a(box(.05,.12,.06),'#7a5236',[0,-.11,-.04],null,[.25,0,0]);for(let k=0;k<3;k++){const b=new G.Group();b.position.set(Math.cos(k*2.1)*.13,.1+Math.sin(k*2.1)*.04,.05+k*.08);g.add(b);mk(sph(.025,8,6),mS('#ffd23a'),[0,0,0],[1,.85,1.3],null,b);mk(sph(.026,8,6),mS('#2a2030'),[0,0,-.01],[1.02,.4,.9],null,b)}}
  else if(id==='frost'){a(cyl(.022,.03,.4,10),'#c8e0f4',[0,0,0],null,X);a(cyl(.035,.035,.05,12),'#7a8aa0',[0,0,.18],null,X);const cr=M('#bff4ff',{metalness:.25,roughness:.05,emissive:'#3a9ac8',emissiveIntensity:.5,transparent:true,opacity:.92});
    a(oct(.08),cr,[0,0,.3],[1,1,2]);[0,1,2,3,4,5].forEach(k=>{const an=k/6*TAU;a(cone(.025,.12,5),cr,[Math.cos(an)*.06,Math.sin(an)*.06,.24],null,[Math.cos(an)*.9,Math.sin(an)*.9,0])});a(cone(.03,.1,4),'#e8f4ff',[0,0,-.22],null,[-Math.PI/2,0,0]);const s2=glowSprite('#9fe8ff',.4,.6);s2.position.z=.3;g.add(s2)}
  else if(id==='hole'){a(cyl(.06,.075,.22,14),'#2a2038',[0,0,-.02],null,X);a(box(.05,.12,.06),'#1a1424',[0,-.1,-.06],null,[.25,0,0]);a(sph(.11,18,14),mB('#08040e'),[0,0,.2]);
    const rg=new G.Group();rg.position.z=.2;g.add(rg);mk(new G.RingGeometry(.12,.2,32),new G.MeshBasicMaterial({color:col,transparent:true,opacity:.7,side:G.DoubleSide,blending:G.AdditiveBlending,depthWrite:false}),[0,0,0],null,[1.2,0,0],rg);mk(tor(.16,.01,6,30),mB('#ffd1ff'),[0,0,0],null,[1.2,0,0],rg);g.userData.spin=rg;const s2=glowSprite(col,.5,.6);s2.position.z=.2;g.add(s2)}
  if((lv||1)>=2){const s=glowSprite(col,.35+(lv||1)*.12,.35);s.position.z=.15;g.add(s)}return g})(wepModel);
poseOf=(f0=>function(dt){f0(dt);const m=PL.al&&PL.al.wepM;if(m){m.traverse(o=>{if(o.userData&&o.userData.spin)o.userData.spin.rotation.z+=dt*6})}})(poseOf);
