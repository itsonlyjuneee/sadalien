/* ===================== v9: enemies + NPCs with more character ===================== */
function batWing(){const sh=new G.Shape();sh.moveTo(0,0);sh.lineTo(.18,.16);sh.lineTo(.5,.12);sh.quadraticCurveTo(.42,.02,.46,-.08);sh.quadraticCurveTo(.34,-.08,.32,-.2);sh.quadraticCurveTo(.2,-.08,.12,-.12);sh.lineTo(0,0);return new G.ShapeGeometry(sh,6)}
enemyMesh=(f0=>function(type){const R=f0(type);try{const B=R.B,dk=mS('#140820',{roughness:.5}),fang=mB('#fff4fb'),glo=mB('#ff3bd8');
  if(R.body&&R.body.isMeshStandardMaterial){R.body.bumpMap=noiseTex(3,1);R.body.bumpScale=.03}
  // angry brows over every eye
  R.eyes.forEach((o,k)=>{const s=(o.e.children[0]&&o.e.children[0].geometry.parameters.radius)||.12,side=R.eyes.length===1?0:(o.e.position.x>0?1:-1);const br=mk(box(s*(side?1.5:2.2),s*.32,s*.4),dk,[0,s*1.02,s*.45],null,[0,0,side?-side*.45:0],o.e)});
  if(type==='gloomling'){[-1,1].forEach(s=>mk(cone(.03,.09,5),fang,[s*.05,.26,.36],null,[Math.PI,0,0],B));for(let k=0;k<5;k++)mk(cone(.05,.18,5),dk,[Math.cos(k*1.25)*.25,.74+Math.sin(k*2)*.04,Math.sin(k*1.25)*.2-.1],null,[Math.sin(k*1.25)*.5,0,-Math.cos(k*1.25)*.5],B);
    mk(sph(.05,8,6),glo,[0,.42,-.38],null,null,B)}
  if(type==='swooper'&&R.wings){R.wings.forEach(w=>{const m=w.children[0];if(m){m.geometry.dispose();m.geometry=batWing();m.rotation.set(0,0,0);m.position.set(0,0,0);m.scale.set(w.userData.s,1,1);m.material.side=G.DoubleSide}});
    [-1,1].forEach(s=>mk(cone(.05,.16,5),dk,[s*.14,.62,.12],null,[0,0,-s*.5],B));mk(sph(.07,8,6),dk,[0,.32,.31],[1,.6,.6],null,B)}
  if(type==='bruiser'){[-1,1].forEach(s=>{mk(cone(.12,.5,8),mS('#e8e0f0',{roughness:.4}),[s*.45,1.25,.35],null,[.4,0,-s*.6],B)});for(let k=0;k<6;k++)mk(box(.04,.4,.04),glo,[Math.cos(k)*.75,.65+Math.sin(k*2)*.2,Math.sin(k)*.9],null,[k,k*.5,k*.3],B);
    [-1,1].forEach(s=>mk(cone(.04,.12,5),fang,[s*.12,.55,1.0],null,[Math.PI*.8,0,0],B))}
  if(type==='spitter'){mk(tor(.14,.04,8,16),mS('#ff3b8b',{emissive:'#7a0a3a'}),[0,.46,.18],null,[-.4,0,0],B);for(let k=0;k<4;k++)mk(sph(.04,8,6),glo,[Math.cos(k*1.6)*.36,.08,Math.sin(k*1.6)*.36],null,null,B)}
  if(type==='shelly'){for(let k=0;k<7;k++){const an=k/7*TAU;mk(cone(.06,.2,6),mS('#5fd6c8',{roughness:.3}),[Math.cos(an)*.5,.9,Math.sin(an)*.55-.1],null,[Math.sin(an)*.6,0,-Math.cos(an)*.6],B)}}
  }catch(e){}return R})(enemyMesh);
nativeModel=(f0=>function(id,k){const g=f0(id,k);if(!g)return g;try{let ey=[];g.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material.color.getHex()===0x0b0c16)ey.push(o.position)});
  if(ey.length>=2){const y=(ey[0].y+ey[1].y)/2,z=Math.max(ey[0].z,ey[1].z),sp=Math.abs(ey[0].x-ey[1].x)/2;
    mk(new G.TorusGeometry(sp*.45,.014,6,14,Math.PI),mB('#3a1a2c'),[0,y-sp*1.15,z-.02],null,[0,0,Math.PI],g);
    [-1,1].forEach(s=>{const c=mk(sph(.045,10,6),mS('#ff8fb0',{transparent:true,opacity:.75}),[s*(sp+.07),y-sp*.7,z-.05],[1,.6,.35],null,g);c.castShadow=false;mk(box(sp*.55,.018,.02),mS('#2a1a2c'),[s*sp,y+sp*.75,z+.01],null,[0,0,s*.15],g)})}
  const top=g.userData.top||1,h=new G.Group();h.position.y=top;g.add(h);const r=rng(k*131+7);
  if(id==='grass'||id==='verdant'||!id){mk(sph(.12,10,8),mS('#5ac84a'),[0,.04,0],[1.4,.35,1],null,h);mk(cyl(.01,.01,.1,5),mS('#3a8a3a'),[0,.1,0],null,null,h);for(let i=0;i<5;i++)mk(sph(.035,6,5),mS(['#ffe066','#ff8fd8','#ffffff'][i%3]),[Math.cos(i*1.26)*.05,.16,Math.sin(i*1.26)*.05],null,null,h)}
  else if(id==='toy'){mk(box(.16,.07,.04),mS('#ff4a6a'),[0,-.38,.22],null,null,g);mk(sph(.03,8,6),mS('#ffd23a'),[0,-.38,.25],null,null,g)}
  else if(id==='candy'){for(let i=0;i<8;i++)mk(cyl(.012,.012,.05,4),mS(['#ffffff','#5ab8ff','#ffe066','#7ae07a'][i%4]),[(r()-.5)*.3,-.05+(r()-.5)*.1,(r()-.5)*.25],null,[r()*3,r()*3,0],h)}
  else if(id==='ocean'){const gg=new G.Group();gg.position.set(0,-.3,.28);g.add(gg);mk(tor(.08,.02,6,14),mS('#ffe066'),[0,0,0],null,null,gg);mk(cyl(.015,.015,.3,6),mS('#ff6fae'),[.12,.12,-.05],null,[0,0,-.2],gg)}
  else if(id==='city'){mk(box(.34,.04,.05),mS('#ffd23a',{metalness:.5}),[0,-.3,.18],null,null,g)}
  else if(id==='ice'){mk(cone(.13,.22,10),mS('#ff5c7a'),[0,.1,0],null,null,h);mk(sph(.05,8,6),mS('#ffffff'),[0,.23,0],null,null,h)}
  else if(id==='lava'){for(let i=0;i<4;i++)mk(cone(.035,.12,5),mS('#ffd23a',{emissive:'#ff7a1a',emissiveIntensity:.8}),[Math.cos(i*1.57)*.1,.05,Math.sin(i*1.57)*.1],null,null,h)}
  else if(id==='sand'){mk(cyl(.2,.22,.03,14),mS('#e8c48a',{roughness:.8}),[0,.02,0],null,null,h);mk(cone(.13,.12,14),mS('#e8c48a',{roughness:.8}),[0,.08,0],null,null,h)}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true})}catch(e){}return g})(nativeModel);
