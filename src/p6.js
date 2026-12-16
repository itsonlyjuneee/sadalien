/* ---------- the little astronaut ---------- */
const starShape=(r1,r2,n)=>{n=n||5;const s=new G.Shape();for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU+Math.PI/2,r=i%2?r2:r1;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}return s};
const heartShape=k=>{const s=new G.Shape();s.moveTo(0,-.3*k);s.bezierCurveTo(-.45*k,0,-.3*k,.35*k,0,.18*k);s.bezierCurveTo(.3*k,.35*k,.45*k,0,0,-.3*k);return s};
const MC={};const mS=(c,o)=>{const k=c+JSON.stringify(o||0);return MC[k]||(MC[k]=new G.MeshStandardMaterial(Object.assign({color:c,roughness:.5},o||{})))};
const mB=c=>MC['b'+c]||(MC['b'+c]=new G.MeshBasicMaterial({color:c}));
function mk(geo,m,p,s,r,par){const o=new G.Mesh(geo,typeof m==='string'?mS(m):m);if(p)o.position.set(...p);if(s)o.scale.set(...s);if(r)o.rotation.set(...r);o.castShadow=true;if(par)par.add(o);return o}
function eyeShape(st,sz,m,side){const g=new G.Group(),wh=mB('#ffffff'),dk=mS('#0b0c16',{roughness:.05,metalness:.3}),arc=(rot)=>mk(new G.TorusGeometry(sz*.95,sz*.3,6,14,Math.PI),dk,[0,-sz*.2,0],null,[0,0,rot||0],g);side=side||1;
  if(st===5){mk(sph(sz*1.55,18,14),wh,[0,0,0],[1,1.1,.45],null,g);const pp=mk(sph(sz*.62,12,10),dk,[side*sz*.35,-sz*.3,sz*.5],[1,1,.5],null,g);pp.userData.googly=1;return g}
  if(st===6){mk(sph(sz*1.05,18,14),wh,[0,0,0],[1,1.15,.45],null,g);[.8,.5,.22].forEach((r,k)=>mk(new G.TorusGeometry(sz*r,sz*.09,5,20,Math.PI*1.6),dk,[0,0,sz*.48],null,[0,0,k*1.3+side],g));return g}
  if(st===7&&side>0){arc();return g}
  if(st===8){mk(sph(sz*1.05,18,14),wh,[0,0,0],[1,1.4,.45],null,g);mk(sph(sz*.78,16,12),mB(side>0?'#5f8bff':'#5f8bff'),[0,-sz*.15,sz*.3],[1,1.35,.4],null,g);mk(sph(sz*.48,12,10),dk,[0,-sz*.15,sz*.42],[1,1.35,.4],null,g);mk(sph(sz*.3,8,6),wh,[sz*.25,sz*.35,sz*.55],null,null,g);mk(sph(sz*.16,6,4),wh,[-sz*.25,-sz*.55,sz*.55],null,null,g);return g}
  if(st===9){mk(sph(sz*.45,10,8),m,[0,0,0],[1,1.2,.6],null,g);return g}
  if(st===10){arc(Math.PI);return g}
  if(st===11){mk(sph(sz,18,14),m,[0,0,0],[1,1.15,.5],null,g);mk(box(sz*2.6,sz*.5,sz*.4),mS('#1b1d2c'),[0,sz*.9,sz*.2],null,[0,0,side*-.4],g);mk(sph(sz*.25,8,6),wh,[sz*.2,sz*.3,sz*.45],null,null,g);return g}
  if(st===12){mk(sph(sz*1.3,18,14),m,[0,0,0],[1,1.15,.5],null,g);mk(sph(sz*.42,10,8),wh,[sz*.35,sz*.5,sz*.55],null,null,g);mk(sph(sz*.22,8,6),wh,[-sz*.35,-sz*.4,sz*.58],null,null,g);mk(sph(sz*.12,6,4),wh,[sz*.5,-sz*.1,sz*.6],null,null,g);return g}
  if(st===13){[.8,-.8].forEach(a=>mk(box(sz*2.7,sz*.55,sz*.3),dk,[0,0,0],null,[0,0,a],g));return g}
  if(st===14){mk(sph(sz*1.05,18,14),mB('#ff3b6b'),[0,0,0],[1,1.1,.45],null,g);mk(sph(sz*.4,10,8),mB('#fff2f5'),[0,0,sz*.35],[1,1,.4],null,g);const gl=glowSprite('#ff3b6b',sz*6,.6);gl.position.z=sz*.3;g.add(gl);return g}
  if(st===7)st=0;
  if(st===3){mk(new G.ExtrudeGeometry(starShape(sz*1.15,sz*.5),{depth:.03,bevelEnabled:false}),m,[0,0,-.01],null,null,g)}
  else if(st===4){const h=mk(new G.ExtrudeGeometry(heartShape(sz*3),{depth:.03,bevelEnabled:false}),mB('#ff3b6b'),[0,-sz*.2,-.01],null,[0,0,Math.PI],g)}
  else mk(sph(sz,18,14),m,[0,0,0],[1,1.28,.5],null,g);
  if(st!==4){mk(sph(sz*.3,8,6),wh,[sz*.22,sz*.45,sz*.45],null,null,g);mk(sph(sz*.14,6,4),wh,[-sz*.25,-sz*.35,sz*.47],null,null,g)}
  if(st===1)mk(sph(sz*.12,6,4),wh,[-sz*.4,-.0,sz*.48],null,null,g);
  return g}
function buildAlien(L,happy){
  L=Object.assign({},S.look,L||{});const ch=CHARS.find(c=>c.id===(L.char||S.char))||CHARS[0],sp=ch.id;
  const g=new G.Group(),B=new G.Group();g.add(B);
  const suitC=(SUITS[L.suit]||SUITS[0]).c,accC=(ACCS[L.acc]||ACCS[0]).c,sk=SKINS[L.skin],skinC=sk&&sk.c?sk.c:ch.skin;
  const suit=mS(suitC,{roughness:.55}),acc=mS(accC,{roughness:.45}),skin=new G.MeshStandardMaterial({color:skinC,roughness:.5,emissive:new G.Color(skinC).multiplyScalar(sp==='twinkle'||sp==='glim'?.35:.1)});
  const dark=mS('#1b1d2c',{roughness:.35}),eyeM=sp==='bolt'?mB('#7ff8ff'):mS('#0b0c16',{roughness:.05,metalness:.3}),bulbMat=new G.MeshBasicMaterial({color:'#ffe27a'}),glowA=new G.MeshBasicMaterial({color:accC}),blush=new G.MeshBasicMaterial({color:'#ff8fb0',transparent:true,opacity:.55,depthWrite:false});
  const add=(geo,m,p,s,r,par)=>mk(geo,m,p,s,r,par||B);
  const A2={g,B,bulbMat,arms:[],feet:[],flames:[],eyes:[],brows:[],ants:[],mood:happy?1:-1,blink:2+Math.random()*3,suit,acc,sp};
  [-1,1].forEach(s=>{A2.feet.push(add(sph(.14,14,10),acc,[s*.15,.08,.05],[1,.72,1.35]));add(cyl(.1,.11,.2,10),suit,[s*.14,.22,0])});
  add(sph(.33,22,18),suit,[0,.5,0],[1,1.05,.92]);add(tor(.31,.035,8,28),acc,[0,.39,0],[1,1,.92],[Math.PI/2,0,0]);
  add(cyl(.075,.075,.03,16),glowA,[0,.58,.29],null,[Math.PI/2-.25,0,0]);
  [-1,1].forEach(s=>{const p=new G.Group();p.position.set(s*.32,.64,0);B.add(p);add(sph(.09,10,8),suit,[0,-.12,0],[1,1.7,1],null,p);const hand=new G.Group();hand.position.set(0,-.27,0);p.add(hand);add(sph(.09,10,8),acc,[0,0,0],null,null,hand);A2.arms.push({p,s,hand})});
  // back item
  const pack=new G.Group();pack.position.set(0,.52,-.28);B.add(pack);A2.pack=pack;backModel(L.back||0,accC,suitC,pack,A2);
  [-1,1].forEach(s=>{const f=glowSprite('#ffb04a',.45,0);f.position.set(s*.1,-.36,-.02);pack.add(f);A2.flames.push(f)});
  add(tor(.25,.06,10,28),suit,[0,.8,0],null,[Math.PI/2,0,0]);
  const nk=new G.Group();nk.position.y=.8;B.add(nk);neckModel(L.neck||0,accC,nk,A2);
  // head
  const head=new G.Group();head.position.y=1.1;B.add(head);A2.head=head;
  const E=L.eyes||0,eyeAt=(x,y,z,sz)=>{const eg=new G.Group();eg.position.set(x,y,z);head.add(eg);if(sp==='bolt'&&E>=5){eg.add(eyeShape(E,sz,eyeM,Math.sign(x)||1))}else if(sp==='bolt'){mk(E===2?box(sz*2,sz*.4,.02):E===3?new G.ExtrudeGeometry(starShape(sz,sz*.45),{depth:.02,bevelEnabled:false}):E===4?new G.ExtrudeGeometry(heartShape(sz*3),{depth:.02,bevelEnabled:false}):box(sz*1.3,sz*1.7,.02),eyeM,[0,0,0],null,E===4?[0,0,Math.PI]:null,eg)}else eg.add(eyeShape(E===2?0:E,sz,eyeM,Math.sign(x)||1));
    if(E===2&&sp!=='bolt'){const lid=add(new G.SphereGeometry(sz*1.12,14,8,0,TAU,0,Math.PI/2),skin,[0,-.005,.005],[1,1.28,.55],null,eg);lid.castShadow=false}A2.eyes.push(eg);return eg};
  const brow=(x,y,z)=>{const br=add(cyl(.012,.012,.09,6),dark,[x,y,z],null,[0,0,Math.PI/2],head);A2.brows.push({m:br,s:Math.sign(x)||1,y})};
  const cheeks=(w2,y,z)=>[-1,1].forEach(s=>{const c=add(sph(.055,10,6),blush,[s*w2,y,z],[1,.6,.4],null,head);c.castShadow=false});
  if(sp==='bolt'){add(new G.BoxGeometry(.62,.54,.56,2,2,2),mS('#c8d2e0',{metalness:.5,roughness:.3}),[0,0,0],null,null,head);add(box(.5,.36,.02),mS('#0b1220',{roughness:.1}),[0,.02,.285],null,null,head);
    [-1,1].forEach(s=>eyeAt(s*.12,.05,.3,.06));A2.mouth=add(new G.TorusGeometry(.05,.012,6,14,Math.PI),mB('#7ff8ff'),[0,-.07,.3],null,null,head);[-1,1].forEach(s=>add(cyl(.05,.05,.06,10),mS('#8a96a8'),[s*.33,0,0],null,[0,0,Math.PI/2],head))}
  else{const hs=sp==='gil'?[1.22,.88,1]:sp==='glim'?[1.02,1.05,1]:[1.06,.95,1];
    if(sp==='glim'){const jm=new G.MeshPhongMaterial({color:skinC,transparent:true,opacity:.82,shininess:90,emissive:new G.Color(skinC).multiplyScalar(.35)});add(new G.SphereGeometry(.36,24,16,0,TAU,0,Math.PI*.62),jm,[0,-.05,0],hs,null,head);for(let k=0;k<5;k++){const a=(k-2)*.38;const t=add(cyl(.035,.015,.22,6),jm,[Math.sin(a)*.26,-.22,Math.cos(a)*.22],null,[.35,0,-Math.sin(a)*.4],head);t.userData.ten=1}}
    else add(sph(.36,24,20),skin,[0,0,0],hs,null,head);
    if(sp==='twinkle')for(let k=0;k<5;k++){const a=k/5*TAU;add(cone(.11,.2,8),skin,[Math.sin(a)*.36,Math.cos(a)*.34,0],null,[0,0,-a],head)}
    if(sp==='zib'){eyeAt(0,.04,.3,.16);brow(0,.24,.32);[-1,1].forEach(s=>add(cone(.05,.14,8),mS('#ffe8a8'),[s*.2,.3,.05],null,[0,0,-s*.4],head))}
    else{const ex=sp==='gil'?.17:.13;[-1,1].forEach(s=>{eyeAt(s*ex,.03,.3,sp==='gil'?.08:.095);brow(s*ex,.17,.32)})}
    cheeks(sp==='gil'?.27:.22,-.07,.27);
    A2.mouth=add(new G.TorusGeometry(sp==='gil'?.08:.045,.014,6,14,Math.PI),mB('#3a1a2c'),[0,-.12,.335],null,null,head);
    if(sp==='nova'){[-1,1].forEach(s=>{add(cone(.12,.2,4),skin,[s*.2,.3,0],null,[0,Math.PI/4,-s*.35],head);add(cone(.06,.11,4),mS('#ffb3d1'),[s*.2,.29,.03],null,[0,Math.PI/4,-s*.35],head);[-.02,.03].forEach(y=>add(cyl(.004,.004,.16,3),dark,[s*.26,-.06+y,.27],null,[0,0,Math.PI/2+s*y*4],head))});add(sph(.025,6,4),mS('#ff6f9a'),[0,-.05,.35],null,null,head)}
    if(sp==='mochi')[-1,1].forEach(s=>{const e=new G.Group();e.position.set(s*.13,.26,0);e.rotation.z=-s*.32;head.add(e);add(sph(.075,14,10),skin,[0,.14,0],[.85,1.75,.6],null,e);add(sph(.047,10,8),mS('#ffb3d1'),[0,.14,.03],[.7,1.5,.4],null,e);A2.ants.push({a:e,k:e,ear:1})});
    if(sp==='gil')[-1,1].forEach(s=>{for(let k=0;k<3;k++){const f=add(cyl(.025,.04,.24,6),mS('#ff6f9a'),[s*.4,.12-k*.1,-.05],null,[0,0,-s*(1.1-k*.35)],head);f.userData.gill=s}});
    if(sp==='sprout'){add(cyl(.014,.018,.16,5),mS('#5a8a3a'),[0,.4,0],null,null,head);[-1,1].forEach(s=>add(sph(.09,8,6),mS('#7ad04a'),[s*.08,.5,0],[1.6,.35,.8],[0,0,-s*.5],head));[[-.08,-.02],[.09,-.03],[-.12,.02]].forEach(([x,y])=>add(sph(.012,4,3),mS('#5a8a3a'),[x+(x>0?.08:-.08),y-.04,.33],null,null,head))}
  }
  const gl=new G.MeshPhongMaterial({color:'#dff4ff',transparent:true,opacity:.15,shininess:200,specular:'#ffffff',depthWrite:false}),hel=add(sph(.5,32,24),gl,[0,.02,0],null,null,head);hel.castShadow=false;hel.renderOrder=3;
  const rim=add(sph(.505,32,24),fresnelMat('#9fe8ff',.26),[0,.02,0],null,null,head);rim.castShadow=false;rim.renderOrder=4;
  const hl=add(new G.TorusGeometry(.36,.022,6,18,Math.PI*.42),new G.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.7,depthWrite:false}),[0,.04,.23],null,[0,-.35,2.2],head);hl.castShadow=false;
  add(tor(.07,.02,6,16),suit,[0,.5,0],null,[Math.PI/2,0,0],head);
  if(sp==='pip'||sp==='zib'||sp==='bolt'||sp==='twinkle'){const stalk=(x,tilt)=>{const a=new G.Group();a.position.set(x,.3,0);a.rotation.z=tilt;head.add(a);const k=new G.Group();a.add(k);add(cyl(.016,.02,.42,6),sp==='bolt'?mS('#8a96a8'):skin,[0,.21,0],null,null,k);return{a,k}};
    const tip=k=>{const m=mk(sph(.065,12,10),bulbMat,[0,.46,0],null,null,k);const s=glowSprite('#ffe27a',.45,.5);s.position.y=.46;k.add(s);A2.bulbS=A2.bulbS||[];A2.bulbS.push(s)};
    if(sp==='zib')[-1,1].forEach(s=>{const o=stalk(s*.1,-s*.35);tip(o.k);A2.ants.push(o)});else{const o=stalk(0,0);tip(o.k);A2.ants.push(o)}}
  // face + hat
  const F=new G.Group();F.position.set(0,.03,.33);head.add(F);faceModel(L.face||0,F,sp);
  const H=new G.Group();H.position.y=.5;head.add(H);hatModel(L.hat||0,accC,suitC,H,A2);{const hh=L.hat||0;if(hh&&![1,3,8,13].includes(hh))A2.ants.forEach(a=>{if(a.ear){a.a.rotation.z=(a.a.position.x>0?-1:1)*1.05;a.a.position.y=.2}else a.a.visible=false})}
  // held weapon
  A2.wep=new G.Group();A2.arms[1].hand.add(A2.wep);
  return A2;
}
function hatModel(h,accC,suitC,H,A2){const hm=(geo,c,p,s,r)=>mk(geo,typeof c==='string'?mS(c):c,p,s,r,H);
  if(h===1){[-1,1].forEach(s=>hm(cone(.1,.2,4),accC,[s*.12,.02,.12],null,[0,0,s*Math.PI/2]));hm(sph(.05,8,6),accC,[0,.02,.13])}
  else if(h===2){const g=new G.Group();g.position.set(.12,0,0);g.rotation.z=-.3;H.add(g);mk(cone(.14,.34,18),mS('#ff6fae'),[0,.17,0],null,null,g);mk(tor(.12,.025,6,16),mS('#ffd23a'),[0,.06,0],null,[Math.PI/2,0,0],g);mk(sph(.045,8,6),mB('#ffffff'),[0,.36,0],null,null,g)}
  else if(h===3){for(let k=0;k<8;k++){const a=k/8*TAU;hm(sph(.06,8,6),['#ff8fc8','#fff27a','#9fe3ff','#ffffff'][k%4],[Math.cos(a)*.3,-.06,Math.sin(a)*.3]);hm(sph(.03,6,4),'#ffd23a',[Math.cos(a)*.3,-.03,Math.sin(a)*.3+.0])}hm(tor(.3,.02,6,24),'#5aa84a',[0,-.07,0],null,[Math.PI/2,0,0])}
  else if(h===4){hm(new G.SphereGeometry(.26,18,10,0,TAU,0,Math.PI/2),'#3a8ad8',[0,-.02,0]);hm(cyl(.26,.3,.03,18),'#3a8ad8',[0,-.02,.12],[1,1,.6]);hm(cyl(.015,.015,.14,6),'#333344',[0,.29,0]);const pr=new G.Group();pr.position.y=.36;H.add(pr);[0,1].forEach(k=>mk(box(.4,.015,.08),mS(k?'#ffd166':'#ff6fa8'),[k?-.2:.2,0,0],null,null,pr));if(A2)A2.prop=pr}
  else if(h===5){hm(cyl(.2,.24,.22,18),'#a8703a',[0,.1,0]);hm(cyl(.46,.46,.03,24),'#a8703a',[0,-.01,0],[1,1,.85]);hm(tor(.21,.025,6,20),'#5a3a1a',[0,.04,0],null,[Math.PI/2,0,0]);[-1,1].forEach(s=>hm(cyl(.12,.12,.03,10),'#a8703a',[s*.4,.05,0],null,[0,0,s*.6]))}
  else if(h===6){hm(cyl(.22,.2,.12,18),'#ffffff',[0,.04,0]);[[0,.22,0,.2],[.13,.18,.06,.14],[-.13,.18,.06,.14],[0,.18,-.13,.15]].forEach(([x,y,z,r])=>hm(sph(r,12,10),'#ffffff',[x,y,z]))}
  else if(h===7){hm(cyl(.26,.3,.2,18),'#1d1d26',[0,.08,0],[1,1,.8]);hm(box(.62,.1,.28),'#1d1d26',[0,.13,0],null,[0,0,0]);hm(sph(.06,8,6),'#ffffff',[0,.14,.14]);hm(cyl(.04,.04,.02,8),'#ffd23a',[0,.24,.08])}
  else if(h===8){hm(tor(.555,.035,10,36,Math.PI),'#2a2f45',[0,-.46,0]);hm(tor(.555,.05,8,24,Math.PI*.3),'#ff6fae',[0,-.46,0],null,[0,0,Math.PI*.35]);[-1,1].forEach(s=>{hm(cyl(.15,.15,.09,24),'#ff6fae',[s*.565,-.46,0],null,[0,0,Math.PI/2]);hm(cyl(.12,.12,.1,24),'#2a2f45',[s*.6,-.46,0],null,[0,0,Math.PI/2]);hm(sph(.04,10,8),mB('#7ff8ff'),[s*.655,-.46,0])})}
  else if(h===9){hm(new G.SphereGeometry(.3,18,10,0,TAU,0,Math.PI/2),accC,[0,-.06,0]);hm(tor(.29,.06,8,24),'#ffffff',[0,-.05,0],null,[Math.PI/2,0,0]);hm(sph(.09,10,8),'#ffffff',[0,.26,0])}
  else if(h===10){hm(new G.SphereGeometry(.3,18,10,0,TAU,0,Math.PI/2),'#9aa4b0',[0,-.06,0],null,null);hm(tor(.29,.04,6,24),'#c99a4a',[0,-.04,0],null,[Math.PI/2,0,0]);[-1,1].forEach(s=>hm(cone(.07,.3,8),'#fff4e0',[s*.3,.12,0],null,[0,0,-s*1.1]))}
  else if(h===11){hm(cyl(.16,.16,.3,20),'#1d1d26',[0,.13,0]);hm(cyl(.27,.27,.03,24),'#1d1d26',[0,-.01,0]);hm(cyl(.165,.165,.06,20),accC,[0,.04,0])}
  else if(h===12){hm(cone(.24,.6,18),'#6a4cff',[0,.28,0],null,[-.15,0,0]);hm(cyl(.36,.36,.03,24),'#6a4cff',[0,-.01,0]);hm(oct(.06),mB('#ffe27a'),[.1,.3,.2])}
  else if(h===13){const hh=mk(tor(.22,.025,8,32),mB('#fff2a8'),[0,.28,0],null,[Math.PI/2,0,0],H);hh.castShadow=false;const s=glowSprite('#fff2a8',.8,.4);s.position.y=.28;H.add(s)}
  else if(h===14){hm(cyl(.2,.22,.14,6,1,true),'#ff7a2a',[0,.05,0]);for(let k=0;k<6;k++){const a=k/6*TAU;hm(cone(.05,.2,6),'#ffd23a',[Math.cos(a)*.2,.2,Math.sin(a)*.2])}const s=glowSprite('#ff8a3a',.9,.55);s.position.y=.18;H.add(s)}
  else if(h===15){hm(cyl(.2,.2,.12,5,1,true),'#ffe27a',[0,.05,0]);for(let k=0;k<5;k++){const a=k/5*TAU;const st=mk(new G.ExtrudeGeometry(starShape(.07,.03),{depth:.02,bevelEnabled:false}),mB('#fff3b0'),[Math.cos(a)*.2,.2,Math.sin(a)*.2],null,[0,-a+Math.PI/2,0],H)}}}
function faceModel(f,F,sp){const fm=(geo,c,p,s,r)=>mk(geo,typeof c==='string'?mS(c):c,p,s,r,F);const ex=sp==='gil'?.17:.13,dz=.06;
  if(f===1){[-1,1].forEach(s=>fm(tor(.07,.012,6,18),'#2a2f45',[s*ex,0,dz]));fm(cyl(.01,.01,.08,4),'#2a2f45',[0,0,dz],null,[0,0,Math.PI/2])}
  else if(f===2){[-1,1].forEach(s=>fm(new G.ExtrudeGeometry(starShape(.1,.045),{depth:.015,bevelEnabled:false}),'#ff6fae',[s*ex,0,dz]));fm(box(.08,.015,.015),'#ff6fae',[0,0,dz+.01])}
  else if(f===3){fm(tor(.35,.025,6,28,Math.PI),'#5a3a1a',[0,.08,-.33],null,[0,0,0]);[-1,1].forEach(s=>{fm(cyl(.08,.08,.05,14),'#c99a4a',[s*.13,.18,.1],null,[Math.PI/2-.4,0,0]);fm(cyl(.06,.06,.052,14),mS('#9fe8ff',{metalness:.3,roughness:.1}),[s*.13,.18,.1],null,[Math.PI/2-.4,0,0])})}
  else if(f===4){[-1,1].forEach(s=>fm(sph(.06,8,6),'#4a2a1a',[s*.06,-.11,dz-.02],[1.4,.6,.5],[0,0,s*.3]))}
  else if(f===5){fm(new G.TorusGeometry(.5,.05,6,24,Math.PI*.6),mS('#5ff6ff',{emissive:'#1a6a7a',metalness:.4,roughness:.2}),[0,0,-.33],[1,.55,1],[0,0,Math.PI*.2])}
  else if(f===6){[-1,1].forEach(s=>fm(new G.ExtrudeGeometry(heartShape(.32),{depth:.015,bevelEnabled:false}),'#ff3b6b',[s*ex,-.01,dz],null,[0,0,Math.PI]));fm(box(.08,.015,.015),'#ff3b6b',[0,0,dz+.01])}
  else if(f===7){fm(tor(.065,.012,6,18),'#c99a4a',[ex,0,dz]);fm(cyl(.004,.004,.2,3),'#c99a4a',[ex+.06,-.1,dz],null,[0,0,.3])}}
function backModel(b,accC,suitC,pack,A2){const pm=(geo,c,p,s,r)=>mk(geo,typeof c==='string'?mS(c):c,p,s,r,pack);
  if(b===1){const fur=mS('#a8703f',{roughness:.95}),lt=mS('#ecd2ac',{roughness:.9}),dk=mS('#1b1d2c',{roughness:.2}),wh=mB('#ffffff');pm(sph(.2,20,16),fur,[0,0,-.05],[1,1.05,.82]);pm(sph(.12,16,12),lt,[0,-.02,-.19],[1,1.1,.4]);pm(sph(.03,10,8),mS('#ff5c7a'),[0,.02,-.235],[1,.9,.5]);
    pm(sph(.15,20,16),fur,[0,.25,-.07]);[-1,1].forEach(s=>{pm(sph(.06,14,10),fur,[s*.11,.37,-.06]);pm(sph(.035,10,8),mS('#ffb3c8'),[s*.11,.37,-.105],[1,1,.4]);pm(sph(.026,10,8),dk,[s*.058,.29,-.2]);pm(sph(.009,6,4),wh,[s*.058+.01,.3,-.224]);
      pm(sph(.07,12,10),fur,[s*.16,.03,-.13],[1,1.55,1],[.5,0,s*.6]);pm(sph(.07,12,10),fur,[s*.095,-.17,-.13],[1,.8,1.3]);pm(sph(.035,10,8),lt,[s*.095,-.17,-.2],[1,1,.4])});
    pm(sph(.07,14,10),lt,[0,.22,-.19],[1.1,.85,.8]);pm(sph(.026,10,8),dk,[0,.245,-.245],[1.2,.9,1]);pm(tor(.025,.006,4,10,Math.PI),dk,[0,.205,-.25],null,[0,0,Math.PI]);for(let k=0;k<5;k++)pm(sph(.03,8,6),fur,[(k-2)*.035,.39,-.04+Math.abs(k-2)*.01])}
  else if(b===2){[-1,1].forEach(s=>{const w=new G.Group();w.position.set(s*.08,.05,-.05);pack.add(w);mk(sph(.2,10,8),mS('#ff9fd8',{transparent:true,opacity:.85,side:G.DoubleSide}),[s*.18,.12,0],[1.2,1,.08],null,w);mk(sph(.14,10,8),mS('#7af5ff',{transparent:true,opacity:.85}),[s*.14,-.14,0],[1.1,.9,.08],null,w);(A2&&(A2.wings=A2.wings||[])).push({w,s,soft:1})})}
  else if(b===3){pm(sph(.25,14,10),'#ff9a6a',[0,0,-.06],[1,1.1,.6]);for(let k=0;k<4;k++)pm(tor(.08+k*.05,.015,4,16,Math.PI*1.5),'#ffd2b0',[0,0,.08],null,[0,0,k])}
  else if(b===4||b===6){[-1,1].forEach(s=>{const w=new G.Group();w.position.set(s*.12,.1,-.08);pack.add(w);const c=b===4?'#ffffff':'#7a3ad8';for(let k=0;k<3;k++)mk(sph(.16-k*.03,10,8),mS(c,{roughness:.4}),[s*(.16+k*.12),.08-k*.08,0],[1.4,.5,.15],[0,0,s*(.3+k*.25)],w);(A2&&(A2.wings=A2.wings||[])).push({w,s})})}
  else if(b===5){[-1,1].forEach(s=>{pm(cyl(.09,.1,.42,12),'#e8e8f0',[s*.12,0,-.02]);pm(cone(.09,.16,12),'#ff4a4a',[s*.12,.29,-.02]);pm(cyl(.07,.05,.08,10),'#3a3a48',[s*.12,-.25,-.02])})}
  else if(b===7){const st=mk(new G.ExtrudeGeometry(starShape(.3,.14),{depth:.14,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2}),mS(accC),[0,0,-.12],null,null,pack)}
  else if(b===8){const cp=new G.Group();cp.position.set(0,.28,.06);pack.add(cp);mk(new G.PlaneGeometry(.58,.7,1,4),mS(accC,{side:G.DoubleSide,roughness:.6}),[0,-.35,0],null,null,cp);if(A2)A2.cape=cp}
  if(b===0||b===2||b===4||b===6||b===8){pm(box(.38,.4,.2),suitC,[0,0,0]);pm(box(.3,.06,.21),accC,[0,.12,0])}
  [-1,1].forEach(s=>pm(cyl(.06,.075,.1,10),'#1b1d2c',[s*.1,-.24,-.02]))}
function neckModel(n,accC,nk,A2){const nm=(geo,c,p,s,r)=>mk(geo,typeof c==='string'?mS(c):c,p,s,r,nk);
  if(n===1){[-1,1].forEach(s=>nm(cone(.06,.12,4),accC,[s*.065,-.04,.27],null,[0,0,s*Math.PI/2]));nm(sph(.028,6,4),accC,[0,-.04,.29])}
  else if(n===2){nm(tor(.27,.06,8,24),accC,[0,-.02,0],[1,1,.9],[Math.PI/2,0,0]);nm(box(.1,.26,.05),accC,[.13,-.16,.25],null,[0,0,.2])}
  else if(n===3){nm(cone(.3,.25,3),'#e84a4a',[0,-.1,.2],[1,1,.3],[Math.PI,0,0]);nm(tor(.26,.04,6,20),'#e84a4a',[0,-.02,0],[1,1,.9],[Math.PI/2,0,0])}
  else if(n===4){for(let k=0;k<12;k++){const a=k/12*TAU;nm(sph(.05,8,6),['#ff6fae','#ffd23a','#ffffff','#9b8cff'][k%4],[Math.cos(a)*.27,-.03,Math.sin(a)*.25])}}
  else if(n===5){nm(tor(.27,.09,10,24),'#e84a4a',[0,-.02,0],[1,1,.9],[Math.PI/2,0,0]);nm(tor(.27,.03,6,24),'#ffffff',[0,.02,0],[1,1,.9],[Math.PI/2,0,0])}
  else if(n===6){nm(tor(.2,.015,6,20),'#3a8ad8',[0,-.04,.08],[1,1.3,.6],[1.2,0,0]);nm(cyl(.08,.08,.025,16),'#ffcc33',[0,-.2,.28],null,[Math.PI/2,0,0]);nm(new G.ExtrudeGeometry(starShape(.05,.022),{depth:.01,bevelEnabled:false}),mB('#fff3b0'),[0,-.2,.295])}
  else if(n===7){nm(tor(.26,.03,6,20),'#e84a4a',[0,-.03,0],[1,1,.9],[Math.PI/2,0,0]);nm(sph(.06,10,8),'#ffcc33',[0,-.1,.27])}}
/* ---------- weapon models (held, dropped and drawn in the bag) ---------- */
function wepModel(id,lv){const g=new G.Group(),a=(geo,c,p,s,r)=>mk(geo,typeof c==='string'?mS(c,{metalness:.3,roughness:.35}):c,p,s,r,g),col=WEPS[id].c,gl=mB(col);
  if(id==='ray'){a(cyl(.06,.075,.3,12),'#f1f0ea',[0,0,.08],null,[Math.PI/2,0,0]);a(sph(.09,12,10),'#f1f0ea',[0,0,-.06]);a(box(.05,.14,.06),'#3a4052',[0,-.09,-.04],null,[.3,0,0]);[0,1,2].forEach(k=>a(tor(.075,.012,6,16),gl,[0,0,.04+k*.07]));a(sph(.05,10,8),gl,[0,0,.26]);[-1,1].forEach(s=>a(box(.015,.08,.08),'#ff6fae',[s*.07,.05,-.08],null,[0,0,s*.4]))}
  else if(id==='hammer'){a(cyl(.025,.03,.6,8),'#7a5236',[0,0,.18],null,[Math.PI/2,0,0]);const hd=new G.Group();hd.position.set(0,0,.5);g.add(hd);mk(cyl(.15,.15,.36,16),mS('#ffb04a',{metalness:.4,roughness:.3}),[0,0,0],null,[0,0,Math.PI/2],hd);[-1,1].forEach(s=>mk(cyl(.16,.16,.04,16),mS('#3a4052'),[s*.17,0,0],null,[0,0,Math.PI/2],hd));mk(new G.ExtrudeGeometry(starShape(.08,.035),{depth:.02,bevelEnabled:false}),mB('#fff3b0'),[0,0,.15],null,null,hd);g.userData.head=hd}
  else if(id==='star'){const st=mk(new G.ExtrudeGeometry(starShape(.22,.09),{depth:.04,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:1}),mS('#ffd23a',{metalness:.6,roughness:.2,emissive:'#5a4000'}),[0,0,.1],null,[Math.PI/2,0,0],g);a(tor(.05,.015,6,12),'#f1f0ea',[0,0,.1],null,[Math.PI/2,0,0])}
  else if(id==='fizz'){a(cyl(.08,.08,.24,14),'#5ac84a',[0,0,.08],null,[Math.PI/2,0,0]);a(cyl(.082,.082,.08,14),'#ffffff',[0,0,.08],null,[Math.PI/2,0,0]);a(cyl(.06,.08,.04,14),'#c0c0c8',[0,0,.22],null,[Math.PI/2,0,0]);a(cyl(.01,.01,.16,6),'#ff6fae',[.03,.04,.27],null,[1.1,0,0])}
  else if(id==='zap'){a(cyl(.04,.05,.36,10),'#3a4052',[0,0,.1],null,[Math.PI/2,0,0]);[0,1,2,3].forEach(k=>a(tor(.06-k*.008,.012,6,14),'#c99a4a',[0,0,.02+k*.07]));a(sph(.07,12,10),gl,[0,0,.32]);const s=glowSprite(col,.4,.7);s.position.z=.32;g.add(s)}
  else if(id==='bees'){a(cyl(.1,.1,.3,6),'#ffd23a',[0,0,.08],null,[Math.PI/2,0,0]);[0,1,2].forEach(k=>a(cyl(.102,.102,.03,6),'#2a2030',[0,0,-.02+k*.1],null,[Math.PI/2,0,0]));a(cyl(.05,.05,.05,10),'#2a2030',[0,0,.24],null,[Math.PI/2,0,0])}
  else if(id==='frost'){a(cyl(.06,.08,.26,10),'#e8f4ff',[0,0,.06],null,[Math.PI/2,0,0]);a(oct(.08),mS('#9fe8ff',{metalness:.2,roughness:.05,emissive:'#2a6a8a'}),[0,0,.25],[1,1,1.8]);[-1,1].forEach(s=>a(cone(.04,.14,4),'#bfeaff',[s*.08,.05,0],null,[0,0,s*.8]))}
  else if(id==='hole'){a(cyl(.05,.07,.22,10),'#2a2038',[0,0,.04],null,[Math.PI/2,0,0]);a(sph(.1,14,12),mB('#120820'),[0,0,.22]);a(tor(.14,.015,6,24),gl,[0,0,.22],null,[1.2,0,0]);const s=glowSprite(col,.45,.6);s.position.z=.22;g.add(s)}
  else if(id==='beam'){a(cyl(.03,.04,.22,8),'#3a4052',[0,0,0],null,[Math.PI/2,0,0]);const pr=new G.CylinderGeometry(.1,.1,.22,3);a(pr,mS('#ffffff',{transparent:true,opacity:.8,metalness:.1,roughness:.05,emissive:'#ff8fd8',emissiveIntensity:.3}),[0,0,.2],null,[Math.PI/2,0,0])}
  if((lv||1)>=3){const s=glowSprite(col,.6,.5);s.position.z=.2;g.add(s)}
  return g}
/* ---------- player rig ---------- */
const PL={pos:new V3(0,30,0),vel:new V3(),vr:0,face:new V3(0,0,1),camF:new V3(0,0,1),pitch:.32,dist:9,zt:9,grounded:false,coyote:0,jbuf:0,jumps:0,phase:0,surf:'land',sq:1,launch:0,dashT:0,dashCD:0,lastLook:0,lastSafe:new V3(0,1,0),hurtT:0,combo:0,lastSpark:-9,
  hp:4,inv:0,fuel:1,jetOn:false,holdT:0,bike:false,bikeCD:0,fireCD:0,stompT:0,stompCD:0,shake:0,dead:false,beamOn:false,lean:0,atkT:0,atkK:'',camUp:new V3(0,1,0)};
const player=new G.Group();scene.add(player);
PL.light=new G.PointLight('#ffe27a',.85,8,1.8);PL.light.position.set(0,1.7,0);player.add(PL.light);
PL.blob=new G.Mesh(new G.CircleGeometry(.5,20),new G.MeshBasicMaterial({color:'#000000',transparent:true,opacity:.3,depthWrite:false}));scene.add(PL.blob);
PL.ringFx=new G.Mesh(tor(1,.08,6,48),new G.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,blending:G.AdditiveBlending,depthWrite:false}));PL.ringFx.rotation.x=Math.PI/2;PL.ringFx.position.y=.1;player.add(PL.ringFx);
const bikeG=new G.Group();bikeG.visible=false;player.add(bikeG);
function buildBoard(){while(bikeG.children.length){const c=bikeG.children.pop();disposeObj(c)}
  const accC=(ACCS[S.look.acc]||ACCS[0]).c,body=new G.MeshStandardMaterial({color:accC,roughness:.25,metalness:.2}),wh=new G.MeshStandardMaterial({color:'#f6f4ee',roughness:.3}),dk=new G.MeshStandardMaterial({color:'#262a3a',roughness:.5});
  const a=(geo,m,p,s,r)=>{const o=new G.Mesh(geo,m);o.position.set(...p);if(s)o.scale.set(...s);if(r)o.rotation.set(...r);o.castShadow=true;bikeG.add(o);return o};
  a(sph(.5,24,12),body,[0,.2,0],[.62,.1,1.6]);a(sph(.5,24,12),wh,[0,.23,0],[.5,.06,1.42]);a(box(.08,.012,1.1),body,[0,.27,0]);
  [-1,1].forEach(s=>a(box(.03,.16,.22),body,[s*.18,.1,-.6],null,[0,0,s*.35]));
  const u=new G.Mesh(new G.RingGeometry(.15,.55,32),new G.MeshBasicMaterial({color:'#8ff8ff',transparent:true,opacity:.5,blending:G.AdditiveBlending,depthWrite:false,side:G.DoubleSide}));u.rotation.x=Math.PI/2;u.position.y=.1;u.scale.set(.75,1.8,1);bikeG.add(u);PL.bikeU=u;
  [-1,1].forEach(s=>{const f=glowSprite('#8ff8ff',.45,.8);f.position.set(s*.12,.2,-.8);bikeG.add(f)})}
let bloop=null;
function buildBloop(){const g=new G.Group(),b=new G.Mesh(sph(.2,20,16),mS('#f4f6fa',{roughness:.25,metalness:.1}));b.castShadow=true;g.add(b);
  const sc=new G.Mesh(new G.SphereGeometry(.2,20,12,-.9,1.8,.85,1.25),mS('#121a2c',{roughness:.1}));sc.scale.setScalar(1.02);g.add(sc);
  const em=mB('#7ff8ff'),eyes=[-1,1].map(s=>{const e=new G.Mesh(box(.04,.07,.02),em);e.position.set(s*.065,.02,.19);g.add(e);return e});
  const ring=new G.Mesh(tor(.17,.025,6,24),mS('#ffb04a'));ring.rotation.x=Math.PI/2;ring.position.y=-.14;g.add(ring);const an=new G.Mesh(cyl(.01,.01,.12,4),mS('#8a96a8'));an.position.y=.24;g.add(an);const tip=new G.Mesh(sph(.03,8,6),mB('#ff6fae'));tip.position.y=.31;g.add(tip);
  const gl=glowSprite('#7ff8ff',.9,.25);gl.position.y=-.18;g.add(gl);scene.add(g);bloop={g,eyes,ring,tip,pos:new V3(),vel:new V3(),talkT:0,hide:false};}
function equipLook(){if(PL.al){player.remove(PL.al.g);disposeObj(PL.al.g)}PL.al=buildAlien(S.look);if(typeof wardFx==='function')wardFx.on=undefined;player.add(PL.al.g);buildBoard();holdWeapon();if(W)[PL.al.bulbMat.color,PL.light.color].forEach(c=>c.set(W.C.glow))}
function holdWeapon(){const w=PL.al&&PL.al.wep;if(!w)return;while(w.children.length){const c=w.children.pop();disposeObj(c)}if(!hasW(S.wep))return;const m=wepModel(S.wep,S.weps[S.wep]);m.scale.setScalar(.95);m.position.set(0,-.03,.06);w.add(m);PL.al.wepM=m}
const trailC=()=>{const t=(TRAILS[S.look.trail]||TRAILS[0]).c;return t==='rainbow'?'#'+new G.Color().setHSL((clock*.5)%1,.9,.65).getHexString():t};
/* ---------- fx pool ---------- */
const FX=[];for(let i=0;i<180;i++){const s=glowSprite('#ffffff',.3,0);s.visible=false;scene.add(s);FX.push({s,v:new V3(),life:0,max:1,size:.3})}
let fxI=0;
function puff(pos,col,n,spd,size,life){for(let k=0;k<n;k++){const f=FX[fxI++%FX.length];f.s.visible=true;f.s.material.color.set(col);f.s.position.copy(pos);f.v.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(spd*(.4+Math.random()*.6));f.life=f.max=life*(.6+Math.random()*.5);f.size=size}}
function fxStep(dt){for(const f of FX){if(f.life<=0)continue;f.life-=dt;if(f.life<=0){f.s.visible=false;continue}f.s.position.addScaledVector(f.v,dt);f.v.multiplyScalar(1-dt*2.2);const k=f.life/f.max;f.s.material.opacity=k;const sz=f.size*(.5+k*.7);f.s.scale.set(sz,sz,sz)}}
function alienMood(A2,m,dt,t){
  A2.mood=A2.mood<0?m:lerp(A2.mood,m,damp(3,dt||.016));const md=A2.mood;
  A2.brows.forEach(b=>{b.m.rotation.z=Math.PI/2-b.s*.42*(1-md);b.m.position.y=b.y+md*.02});
  if(A2.mouth){A2.mouth.rotation.z=md>.45?Math.PI:0;A2.mouth.position.y=md>.45?-.1:-.13;A2.mouth.scale.set(md>.45?1.2:.85,md>.45?1:.7,1)}
  A2.ants.forEach(a=>{if(a.ear)a.k.rotation.x=lerp(.9,.1,md)+Math.sin(t*2.2)*.05;else a.k.rotation.x=lerp(.6,.08,md)+Math.sin(t*2.2+a.a.position.x)*.06});
  A2.blink-=dt||0;const bl=A2.blink<.12?Math.abs(A2.blink-.06)/.06:1;if(A2.blink<0)A2.blink=2.2+Math.random()*3.5;A2.eyes.forEach(e=>e.scale.y=Math.max(.08,bl));
  if(A2.prop)A2.prop.rotation.y+=(dt||0)*14;if(A2.cape)A2.cape.rotation.x=.25+Math.sin(t*6)*.08+Math.min(.9,PL.vel.length()*.06);
  if(A2.wings)A2.wings.forEach(w=>w.w.rotation.y=w.s*(.3+Math.sin(t*(PL.grounded?3:14))*(w.soft?.5:.35)));
}
