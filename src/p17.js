/* ---------- 3D item icons: every item drawn from its real model ---------- */
const TH={cache:{},q:[],qs:new Set()};
function thSetup(){if(TH.scene)return;TH.scene=new G.Scene();TH.scene.add(new G.AmbientLight('#ffffff',.6));const d=new G.DirectionalLight('#ffffff',1);d.position.set(2,3,4);TH.scene.add(d);const d2=new G.DirectionalLight('#a8c8ff',.45);d2.position.set(-3,1,-2);TH.scene.add(d2);
  TH.cam=new G.PerspectiveCamera(28,1,.01,200);TH.N=160;TH.rt=new G.WebGLRenderTarget(TH.N,TH.N);TH.px=new Uint8Array(TH.N*TH.N*4);TH.cv=document.createElement('canvas');TH.cv.width=TH.cv.height=TH.N}
const thBuild={
  wep:id=>{const g=wepModel(id,1);g.rotation.set(.3,-1.1,0);return{g}},
  char:id=>{const a=buildAlien(Object.assign({},S.look,{char:id}),true);alienMood(a,1,0,0);a.g.rotation.y=.35;a.arms[1].p.rotation.z=2.3;return{g:a.g,dy:.15,zoom:.95}},
  head:id=>{const a=buildAlien(Object.assign({},S.look,{char:id,hat:0,face:0}),true);alienMood(a,1,0,0);const h=a.head;a.B.remove(h);const g=new G.Group();g.add(h);h.position.set(0,0,0);return{g,zoom:.9}},
  hat:i=>{const g=new G.Group();hatModel(i,(ACCS[S.look.acc]||ACCS[0]).c,(SUITS[S.look.suit]||SUITS[0]).c,g,null);return{g,dy:.5}},
  face:i=>{const g=new G.Group();faceModel(i,g,S.char);return{g,dy:.1,zoom:1.2}},
  back:i=>{const g=new G.Group(),A2={};backModel(i,(ACCS[S.look.acc]||ACCS[0]).c,(SUITS[S.look.suit]||SUITS[0]).c,g,A2);g.rotation.y=Math.PI*.8;return{g}},
  neck:i=>{const g=new G.Group();neckModel(i,(ACCS[S.look.acc]||ACCS[0]).c,g,null);g.rotation.x=.4;return{g,dy:.6}},
  part:i=>({g:partMesh(i)}),
  boss:id=>{const m=bossModel(id);if(S.bosses[CAMP.findIndex(c=>c.boss===id)])curedLook(m,id);m.wps.forEach(p=>p.gl.visible=false);m.gs.visible=false;return{g:m.g,dy:.2}},
  world:i=>({g:previewPlanet(describeCamp(i),1),dy:.25,zoom:.85}),
  ship:()=>({g:shipModel(new Set(S.parts)).g,dy:.5})};
function thRender(key){thSetup();const[k,v]=key.split(':');const o=thBuild[k](isNaN(+v)?v:+v);const obj=o.g;TH.scene.add(obj);obj.updateMatrixWorld(true);
  const bx=new G.Box3().setFromObject(obj),c=bx.getCenter(new V3()),sz=Math.max(.2,bx.getSize(new V3()).length());const dir=new V3(.55,o.dy===undefined?.3:o.dy,1).normalize();
  TH.cam.position.copy(c).addScaledVector(dir,sz*2.15*(o.zoom||1));TH.cam.lookAt(c);
  const prt=renderer.getRenderTarget(),pc=renderer.getClearColor(new G.Color()),pa=renderer.getClearAlpha(),sh=renderer.shadowMap.enabled;renderer.shadowMap.enabled=false;
  renderer.setRenderTarget(TH.rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(TH.scene,TH.cam);renderer.readRenderTargetPixels(TH.rt,0,0,TH.N,TH.N,TH.px);renderer.setRenderTarget(prt);renderer.setClearColor(pc,pa);renderer.shadowMap.enabled=sh;
  TH.scene.remove(obj);obj.traverse(x=>{if(x.geometry&&x.geometry!==SPARKG)x.geometry.dispose()});
  const x=TH.cv.getContext('2d'),img=x.createImageData(TH.N,TH.N),row=TH.N*4;for(let y=0;y<TH.N;y++)img.data.set(TH.px.subarray((TH.N-1-y)*row,(TH.N-y)*row),y*row);x.putImageData(img,0,0);return TH.cv.toDataURL()}
const BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
function thumb(key,cls){if(TH.cache[key])return`<img class="th ${cls||''}" src="${TH.cache[key]}" alt="">`;if(!TH.qs.has(key)){TH.qs.add(key);TH.q.push(key)}return`<img class="th ${cls||''} ld" data-th="${key}" src="${BLANK}" alt="">`}
function thumbStep(){let n=0;while(TH.q.length&&n<3){const key=TH.q.shift();try{TH.cache[key]=thRender(key)}catch(e){TH.cache[key]=BLANK;console.error(e)}n++;document.querySelectorAll(`img[data-th="${key}"]`).forEach(im=>{im.src=TH.cache[key];im.classList.remove('ld');im.removeAttribute('data-th')})}}
function thumbFor(r,cls){if(r.wep)return thumb('wep:'+r.wep,cls);if(r.char)return thumb('char:'+r.char,cls);if(r.part!==undefined)return thumb('part:'+r.part,cls);
  if(r.cos){const[sl,i]=r.cos;if(['hat','face','back','neck'].includes(sl))return i===0&&sl!=='back'?`<span class="th sw ${cls||''}">${icn('none')}</span>`:thumb(sl+':'+i,cls);const c=SLOTL[sl][i].c;return`<span class="th sw ${cls||''}" style="--s:${c==='rainbow'?'conic-gradient(#ff6fae,#ffd23a,#8be04e,#3ec6ff,#9b6bff,#ff6fae)':c||CHARS.find(x=>x.id===S.char).skin}"></span>`}
  if(r.tech){const t=TECH.find(x=>x.id===r.tech);return`<span class="th ic ${cls||''}">${icn(t.ic)}</span>`}if(r.gems)return`<span class="th ic ${cls||''}" style="color:#ff8fd8">${icn('gem')}</span>`;if(r.heart)return`<span class="th ic ${cls||''}" style="color:#ff5c7a">${icn('heart')}</span>`;return''}
