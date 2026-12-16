
/* ---------- terrain ---------- */
function worldCols(D){
  const b=D.b,sc=c=>'#'+new G.Color(c).offsetHSL(D.hs,0,0).getHexString(),pal={};
  for(const k in PDEF){const v=b.pal[k]!==undefined?b.pal[k]:PDEF[k];pal[k]=Array.isArray(v)?v.map(sc):sc(v)}
  return{pal,g:b.g.map(sc),beach:sc(b.beach),peak:sc(b.peak),rock:sc(b.rock),deep:sc(b.deep),sea:sc(b.sea),glow:b.glow,
    skyD:b.sky.map(sc),skyN:b.night.map(sc),fogD:sc(b.fog[0]),fogN:sc(b.fog[1]),sun:b.sun};
}
function makeTerrain(D){
  const b=D.b,R=D.R,st=D.style||'rolling',amp=b.amp*(D.ampK||1)*(st==='mountain'?1.55:st==='spiky'?1.2:1),f=b.freq*(.85+R/80)*(R>30?1.2:1);
  const n=makeNoise(D.seed),n2=makeNoise(D.seed^0x51ed27),n3=makeNoise(D.seed^0x9e37);
  const seaR=R*(1+b.seaOff),seaRaw=b.seaOff/amp,flats=[],craters=[],cr=rng(D.seed^0xC4A7E5);
  const nCr=st==='crater'?5+((cr()*4)|0):st==='flat'?0:st==='canyon'?2:(cr()<.6?1+((cr()*2)|0):0);
  for(let i=0;i<nCr;i++){const rad=Math.min(R*.42,2.6+cr()*(st==='crater'?R*.3:R*.18)),pit=cr()<(st==='crater'?.25:.15);
    craters.push({d:randDir(cr),rad,cos:Math.cos(rad*1.5/R),dep:pit?3+cr()*3:.7+cr()*1.6+rad*.12,rim:pit?.4:.35+cr()*.6,pit})}
  function raw(x,y,z){let e=0,a=1,fr=f,s=0;for(let o=0;o<4;o++){e+=a*n(x*fr+o*7.1,y*fr-o*3.3,z*fr);s+=a;a*=.5;fr*=2.03}e/=s;
    const rd=1-Math.abs(n2(x*f*1.7,y*f*1.7,z*f*1.7));let h=e*2+Math.max(0,e)*rd*rd*1.8;
    if(st==='spiky'){const s3=Math.max(0,n3(x*f*2.4,y*f*2.4,z*f*2.4));h+=s3*s3*s3*9}
    if(st==='canyon'){const c3=Math.abs(n3(x*f*1.3,y*f*1.3,z*f*1.3));h-=(1-smooth(0,.09,c3))*1.3}
    if(b.terr==='step'||st==='terrace')h=Math.round(h*5)/5;return h}
  function crat(d){let dh=0;for(let i=0;i<craters.length;i++){const c=craters[i],dt=d.x*c.d.x+d.y*c.d.y+d.z*c.d.z;if(dt<c.cos)continue;const x=Math.acos(Math.min(1,dt))*R/c.rad;if(x<1)dh-=c.dep*(1-x*x);dh+=c.rim*Math.exp(-(((x-1)/.24)**2))}return dh}
  const base=d=>raw(d.x,d.y,d.z)+crat(d)/(R*amp);
  function H(d){let h=base(d);for(let i=0;i<flats.length;i++){const z=flats[i],c=d.x*z.d.x+d.y*z.d.y+d.z*z.d.z;if(c>z.c0)h=lerp(h,z.lv,smooth(z.c0,z.c1,c))}return R*(1+h*amp)}
  function flat(d,inner,outer){const mn=((seaR+.45)/R-1)/amp;const lv=clamp(Math.max(base(d),mn),mn,1.1);flats.push({d:d.clone(),c0:Math.cos(outer/R),c1:Math.cos(inner/R),lv})}
  return{raw,H,flat,R,amp,seaR,seaRaw,flats,craters};
}
const TNZ=makeNoise(7771);
function terrainGeo(T,detail,C,r){
  const geo=new G.IcosahedronGeometry(1,detail),pos=geo.attributes.position,n=pos.count,col=new Float32Array(n*3),v=new V3();
  for(let i=0;i<n;i++){v.fromBufferAttribute(pos,i).normalize();const h=T.H(v);pos.setXYZ(i,v.x*h,v.y*h,v.z*h)}
  const g=C.g.map(c=>new G.Color(c)),cb=new G.Color(C.beach),cp=new G.Color(C.peak),cr=new G.Color(C.rock),cd=new G.Color(C.deep),tc=new G.Color();
  const a=new V3(),b=new V3(),c=new V3(),e1=new V3(),e2=new V3(),nm=new V3(),ct=new V3(),R=T.R,top=1.5,beach=T.seaR>R*.97;
  // smooth shading: average face normals across shared corners, then colour every corner by its own height/slope
  const nrm=new Float32Array(n*3),key=new Map(),kf=i=>{const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);return((x*1e3)|0)+','+((y*1e3)|0)+','+((z*1e3)|0)};
  for(let f=0;f<n;f+=3){a.fromBufferAttribute(pos,f);b.fromBufferAttribute(pos,f+1);c.fromBufferAttribute(pos,f+2);e1.subVectors(b,a);e2.subVectors(c,a);nm.crossVectors(e1,e2);
    for(let k=0;k<3;k++){const kk=kf(f+k);let acc=key.get(kk);if(!acc){acc=[0,0,0];key.set(kk,acc)}acc[0]+=nm.x;acc[1]+=nm.y;acc[2]+=nm.z}}
  for(let i=0;i<n;i++){const acc=key.get(kf(i));nm.set(acc[0],acc[1],acc[2]).normalize();nrm[i*3]=nm.x;nrm[i*3+1]=nm.y;nrm[i*3+2]=nm.z}
  const vc=new Map();
  for(let i=0;i<n;i++){const kk=kf(i);let cc=vc.get(kk);if(!cc){a.fromBufferAttribute(pos,i);const hr=a.length();ct.copy(a).normalize();nm.set(nrm[i*3],nrm[i*3+1],nrm[i*3+2]);const slope=Math.abs(nm.dot(ct)),hn=(hr/R-1)/T.amp;
      if(hr<T.seaR-.05)tc.copy(cd).lerp(cb,smooth(T.seaRaw-.7,T.seaRaw,hn)*.7);
      else if(beach&&hr<T.seaR+.35)tc.copy(cb).lerp(g[0],smooth(T.seaR+.2,T.seaR+.35,hr));
      else{const t=clamp((hn-T.seaRaw)/(top-T.seaRaw),0,1)*3,ii=Math.min(2,Math.floor(t));tc.copy(g[ii]).lerp(g[ii+1],t-ii);if(t>2.55)tc.lerp(cp,smooth(2.55,2.9,t))}
      if(slope<.92)tc.lerp(cr,smooth(.92,.7,slope)*.8);
      const nz2=TNZ(ct.x*9,ct.y*9,ct.z*9);tc.multiplyScalar(1+nz2*.07+(r()-.5)*.025);cc=[tc.r,tc.g,tc.b];vc.set(kk,cc)}
    col[i*3]=cc[0];col[i*3+1]=cc[1];col[i*3+2]=cc[2]}
  geo.setAttribute('color',new G.BufferAttribute(col,3));geo.setAttribute('normal',new G.BufferAttribute(nrm,3));return geo;
}
const EMI={value:1};
function emiMat(k,o){const m=new G.MeshStandardMaterial(Object.assign({vertexColors:true,flatShading:false,roughness:.4},o||{}));
  m.onBeforeCompile=s=>{s.uniforms.uEmi=EMI;s.fragmentShader='uniform float uEmi;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*uEmi*'+k.toFixed(2)+';')};
  m.customProgramCacheKey=()=>'emi'+k;return m}
const fresnelMat=(col,k)=>new G.ShaderMaterial({uniforms:{c:{value:new G.Color(col)},o:{value:k}},transparent:true,blending:G.AdditiveBlending,depthWrite:false,
  vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 c;uniform float o;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),2.4);gl_FragColor=vec4(c,f*o);}'});
function previewPlanet(CD,rad){
  const T=makeTerrain(CD),C=worldCols(CD),g=new G.Group();
  const geo=terrainGeo(T,5,C,rng(CD.seed));geo.scale(rad/T.R,rad/T.R,rad/T.R);
  g.add(new G.Mesh(geo,emiMat(.35,{roughness:.8})));
  g.add(new G.Mesh(ico(rad*T.seaR/T.R,2),new G.MeshStandardMaterial({color:C.sea,transparent:true,opacity:.75,flatShading:true,emissive:C.sea,emissiveIntensity:.25})));
  return g;
}
function speciesGeo(civ){
  const c=new G.Color().setHSL(civ.hue,.62,.58),body='#'+c.getHexString(),belly='#'+c.clone().offsetHSL(0,-.1,.18).getHexString(),acc='#'+new G.Color().setHSL((civ.hue+.5)%1,.8,.65).getHexString();
  const P=[];let hy,hr,box_=false;
  if(civ.shape===0){P.push(part(sph(.38,14,10),body,[0,.44,0],0,[1,.92,1]),part(sph(.26,10,8),belly,[0,.36,.15],0,[1,.9,.7]));hy=.48;hr=.36}
  else if(civ.shape===1){P.push(part(cyl(.24,.3,.62,12),body,[0,.4,0]),part(sph(.27,12,9),body,[0,.86,0]));hy=.88;hr=.26}
  else if(civ.shape===2){P.push(part(cone(.4,.85,12),body,[0,.48,0]),part(sph(.22,12,9),belly,[0,.98,0]));hy=.99;hr=.21}
  else{P.push(part(box(.6,.55,.5),body,[0,.36,0]),part(box(.44,.36,.4),belly,[0,.82,0]));hy=.82;hr=.2;box_=true}
  for(let k=0;k<civ.eyes;k++){const a=(k-(civ.eyes-1)/2)*.42;
    const ex=box_?(k-(civ.eyes-1)/2)*.13:Math.sin(a)*hr*.88,ez=box_?.2:Math.cos(a)*hr*.88,ey=hy+.04,l=Math.hypot(ex,ez)||1;
    P.push(part(sph(.085,8,6),'#ffffff',[ex,ey,ez]),part(sph(.045,6,4),'#141420',[ex+ex/l*.055,ey,ez+ez/l*.055]))}
  const top=hy+hr;
  if(civ.extra===1)[-1,1].forEach(s=>{P.push(part(cyl(.015,.015,.3,4),body,[s*.1,top+.12,0],[0,0,-s*.3]),part(sph(.05,6,4),acc,[s*.15,top+.27,0]))});
  else if(civ.extra===2)[-1,1].forEach(s=>P.push(part(cone(.09,.22,5),body,[s*hr*.7,top-.02,0],[0,0,-s*.5])));
  else if(civ.extra===3)P.push(part(cone(.07,.25,6),acc,[0,top+.08,.05],[.3,0,0]));
  else if(civ.extra===4){P.push(part(cyl(.03,.03,.25,6),'#c0c0c8',[0,hy,-hr-.1],[Math.PI/2,0,0]),part(tor(.09,.025,6,12),'#e0c040',[.1,hy,-hr-.25],[0,Math.PI/2,0]),part(tor(.09,.025,6,12),'#e0c040',[-.1,hy,-hr-.25],[0,Math.PI/2,0]))}
  else if(civ.extra===5){P.push(part(cyl(.015,.02,.16,4),'#5a8a3a',[0,top+.06,0]),part(sph(.09,6,4),'#7ad04a',[.07,top+.15,0],[0,0,-.6],[1.6,.4,.8]),part(sph(.07,6,4),'#8ae05a',[-.06,top+.13,0],[0,0,.6],[1.5,.4,.8]))}
  else if(civ.extra===6){P.push(part(cone(.12,.3,4),acc,[0,top,-.05],[-.3,0,0],[.3,1,1]));[-1,1].forEach(s=>P.push(part(cone(.1,.25,4),acc,[s*(hr+.03),hy,0],[0,0,-s*1.2],[.3,1,1])))}
  else if(civ.extra===7){P.push(part(cone(.13,.32,6),'#ff8a2a',[0,top+.1,0]),part(cone(.08,.22,6),'#ffd23a',[0,top+.12,0]))}
  else if(civ.extra===8){P.push(part(sph(.13,8,6),'#ffffff',[0,top+.02,0]));[-1,1].forEach(s=>P.push(part(sph(.1,8,6),'#ff6fae',[s*hr*.95,hy,0])))}
  else if(civ.extra===9){['#ff6fae','#7af5ff','#fff27a','#9b8cff'].forEach((c,k)=>{const a2=k/4*TAU;P.push(part(box(.08,.08,.08),c,[Math.cos(a2)*hr*.5,top-.02,Math.sin(a2)*hr*.5],[k,k*2,0]))})}
  [-1,1].forEach(s=>P.push(part(sph(.1,8,6),'#2a2a38',[s*.15,.05,.04],0,[1,.6,1.3])));
  return{geo:merge(P),hy,hr,acc};
}

/* ---------- placement helpers ---------- */
const _x=new V3(),_z=new V3(),_s=new V3(),_mb=new G.Matrix4();
function tangent(up,x,z){if(Math.abs(up.y)<.95)x.set(0,1,0);else x.set(1,0,0);x.cross(up).normalize();z.crossVectors(x,up).normalize()}
function mtx(it,sink){const up=it.d;
  if(it.f)_z.copy(it.f);else{tangent(up,_x,_z);const c=Math.cos(it.yaw),s=Math.sin(it.yaw);_z.multiplyScalar(c).addScaledVector(_x,s)}
  _x.crossVectors(up,_z).normalize();_z.crossVectors(_x,up).normalize();
  const m=new G.Matrix4().makeBasis(_x,up,_z);m.scale(_s.set(it.s,it.s,it.s));const r=it.h-(sink===undefined?.08:sink)*it.s;m.setPosition(up.x*r,up.y*r,up.z*r);return m}
function basisQ(up,fwd,q){_z.copy(fwd).addScaledVector(up,-fwd.dot(up));if(_z.lengthSq()<1e-8){tangent(up,_x,_z)}_z.normalize();_x.crossVectors(up,_z);_mb.makeBasis(_x,up,_z);return q.setFromRotationMatrix(_mb)}
function place(obj,d,h,fwd){obj.position.copy(d).multiplyScalar(h);const f=fwd||(tangent(d,_x,_z),_z.clone());basisQ(d,f,obj.quaternion)}
function offDir(c,bearing,ang){const x=new V3(),z=new V3();tangent(c,x,z);return c.clone().multiplyScalar(Math.cos(ang)).addScaledVector(x.multiplyScalar(Math.cos(bearing)).addScaledVector(z,Math.sin(bearing)),Math.sin(ang)).normalize()}
const toward=(from,to)=>{const t=to.clone().addScaledVector(from,-to.dot(from));return t.lengthSq()<1e-9?(tangent(from,_x,_z),_z.clone()):t.normalize()};
function disposeObj(o){o.traverse(c=>{if(c.geometry)c.geometry.dispose();if(c.material)(Array.isArray(c.material)?c.material:[c.material]).forEach(m=>m.dispose())})}

const SWAY={tree:1,pine:1,palm:1,flower:1,grass:1,coral:1,bulb:1,bigleaf:1},REBUILD={house:1,tower:1,dome:1,sky:1};
function addInst(w,type,list,pal,prism){
  if(!list.length)return;const def=PROPS[type](pal),ms=list.map(it=>mtx(it)),tr=rng(list.length*31+type.length*7+w.D.seed),ims=[];
  def.L.forEach(L=>{const mat=L.m==='glow'?w.mGlow:L.m==='emi'?w.mEmi:L.m==='bub'?w.mBub:SWAY[type]?w.mSway:w.mStd,im=new G.InstancedMesh(L.g,mat,list.length),tc=new G.Color();
    im.frustumCulled=false;im.castShadow=L.m!=='glow'&&L.m!=='bub';im.receiveShadow=L.m!=='glow'&&L.m!=='bub';
    for(let i=0;i<list.length;i++){im.setMatrixAt(i,ms[i]);if(L.m!=='glow'&&L.m!=='bub'){const t=prism?'rainbow':L.tint;
      if(t==='rainbow')tc.setHSL(tr(),.72,.66);else if(t==='flowers')tc.set(pick(tr,pal.flowers));else tc.setRGB(1,1,1).multiplyScalar(.88+tr()*.24);im.setColorAt(i,tc)}}
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;w.group.add(im);ims.push(im)});
  const ca=def.L[0].g.attributes.color,dc=[1,2,3].map(k=>{const i=((k*ca.count/4)|0)*3;return new G.Color(ca.array[i],ca.array[i+1],ca.array[i+2])});
  if(def.spin||def.spinY)w.spin.push({ims,ms,lift:def.spin||0,ax:def.spinY?'y':'z',ph:list.map(()=>tr()*TAU),sp:list.map(()=>(tr()<.5?-1:1)*(def.spinY?2.5+tr()*2:.3+tr()*.5))});
  if(def.c>0)list.forEach((it,i)=>w.colliders.push({p:it.d.clone().multiplyScalar(it.h),d:it.d,r:def.c*it.s,h:def.h*it.s,top:(def.top||0)*it.s,rad:it.h+def.h*it.s-.08*it.s,bounce:def.bounce,ouch:def.ouch,
    br:PHP[type]?{ims,i,hp:PHP[type]+(it.s>1.5?2:0),max:PHP[type]+(it.s>1.5?2:0),type,s:it.s,m:ms[i],dc,reb:!!REBUILD[type]}:null}));
}
