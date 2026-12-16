
/* ---------- more props ---------- */
Object.assign(PROPS,{
  sky:P=>{const W2=[],G2=[];[[0,4.4,0,1.1],[.95,6.2,.55,.85],[-.85,3.2,.5,.8]].forEach(([x,h,z,w])=>{W2.push(part(box(w,h,w),P.wall,[x,h/2,z]));W2.push(part(box(w*.7,.25,w*.7),P.roof,[x,h+.12,z]));
      for(let y=.6;y<h-.3;y+=.7)G2.push(part(box(w+.02,.12,w+.02),y%1.4<.7?P.win:(P.neon2||P.win),[x,y,z]));G2.push(part(sph(.08,6,4),P.neon2||P.win,[x,h+.45,z]))});
    return{L:[{g:merge(W2)},{g:merge(G2),m:'glow'}],c:1.25,h:4.4,top:.55}},
  ruin:P=>({L:[{g:merge([part(box(1.6,1.6,.25),P.wall,[0,.8,.7],[0,0,.12]),part(box(.25,2.2,1.4),P.wall,[.78,1.1,0]),part(box(.9,.9,.25),P.wall,[-.35,.45,-.7],[0,.2,-.18]),part(dod(.32),P.rock,[.15,.16,.05]),part(box(.5,.3,.4),P.rock2,[-.5,.15,.2],[.3,.4,0])])},
    {g:merge([part(ico(.14),P.hot||'#ff8a3a',[.1,.35,.05]),part(ico(.09),P.hot||'#ff8a3a',[-.45,.32,.25])]),m:'glow'}],c:.95,h:2,top:0}),
  flame:P=>({L:[{g:merge([part(cone(.3,1,5),P.spike||'#2a1e1a',[0,.5,0]),part(dod(.25),P.rock||'#3a2a26',[.2,.1,.1])])},{g:merge([part(cone(.22,.7,6),P.hot||'#ff6a1a',[0,1.15,0]),part(cone(.13,.5,6),'#ffd23a',[0,1.2,0])]),m:'glow'}],c:.35,h:1.2}),
  bubble:P=>({L:[{g:merge([part(sph(.9,18,14),'#ffffff',[0,1.7,0]),part(sph(.38,12,10),'#ffffff',[.85,.75,.3])]),m:'bub'}],c:.85,h:2.6,top:.8,bounce:1}),
  dome:P=>({L:[{g:merge([part(new G.SphereGeometry(1.1,18,10,0,TAU,0,Math.PI/2),P.wall),part(tor(1.1,.09,6,28),P.roof,[0,.06,0],[Math.PI/2,0,0]),part(box(.42,.62,.12),P.roof,[0,.31,1.05]),part(sph(.16,8,6),P.roof,[0,1.12,0])])},
    {g:merge([part(sph(.13,8,6),P.win,[-.6,.6,.8]),part(sph(.13,8,6),P.win,[.6,.6,.8]),part(sph(.13,8,6),P.win,[.95,.5,0])]),m:'glow'}],c:1.05,h:1.1,top:.7}),
  block:P=>{const C=['#e8362c','#ffcf1a','#1f6fd8','#2fb34a','#ffffff','#ff7a1a'],pk=()=>C[(Math.random()*C.length)|0],ps=[];
    const brick=(nx,nz,col,y,ox,oz,ry)=>{const w=nx*.4,d=nz*.4,h=.48,cs=Math.cos(ry),sn=Math.sin(ry);ps.push(part(box(w-.02,h,d-.02),col,[ox,y+h/2,oz],[0,ry,0]));
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=(i-(nx-1)/2)*.4,z=(j-(nz-1)/2)*.4;ps.push(part(cyl(.12,.12,.09,14),col,[ox+x*cs+z*sn,y+h+.045,oz-x*sn+z*cs]))}};
    const v=(Math.random()*3)|0;if(v===0){brick(4,2,pk(),0,0,0,0);brick(2,2,pk(),.48,.2,0,0);brick(4,2,pk(),.96,0,0,Math.PI/2)}
    else if(v===1){brick(4,2,pk(),0,0,0,.3);brick(4,2,pk(),.48,0,.1,.3+Math.PI/2);brick(2,2,pk(),.96,0,0,.3);brick(2,1,pk(),1.44,0,0,.9)}
    else{brick(2,2,pk(),0,0,0,0);brick(2,2,pk(),.48,0,0,.2);brick(2,2,pk(),.96,0,0,.4);brick(2,2,pk(),1.44,0,0,.6)}
    return{L:[{g:merge(ps)}],c:.72,h:v===0?1.5:1.95,top:.35}},
  top:P=>({L:[{g:merge([part(cone(.55,.7,12),'#ff6fae',[0,.45,0],[Math.PI,0,0]),part(cyl(.62,.62,.18,16),'#ffd23a',[0,.85,0]),part(cyl(.5,.2,.3,16),'#3ec6ff',[0,1.08,0]),part(cyl(.05,.05,.5,6),'#ffffff',[0,1.45,0])])}],c:.6,h:1.6,spinY:1}),
  gumdrop:P=>({L:[{g:merge([part(sph(.75,14,10),'#ffffff',[0,.55,0],0,[1,.85,1]),part(sph(.08,6,4),'#ffffff',[.3,1.05,.2]),part(sph(.07,6,4),'#ffffff',[-.25,1.08,-.1]),part(sph(.06,6,4),'#ffffff',[.05,1.15,-.3])]),tint:'rainbow'}],c:.72,h:1.2,top:.62,bounce:1}),
  bigleaf:P=>{const a=[];for(let i=0;i<6;i++)a.push(part(cyl(.13,.17,.6,6),P.trunk,[Math.sin(i*.5)*.12,.3+i*.55,0],[0,0,Math.cos(i*.6)*.06]));
    for(let k=0;k<7;k++){const an=k/7*TAU,d=new V3(Math.cos(an),-.25,Math.sin(an)).normalize();a.push(part(sph(.6,8,5),k%2?P.leaf:P.leaf2,[d.x*.85,3.3+d.y*.6,d.z*.85],new G.Quaternion().setFromUnitVectors(new V3(1,0,0),d),[1.7,.16,.7]))}
    a.push(part(ico(.35),P.leaf2,[0,3.45,0]));return{L:[{g:merge(a)}],c:.32,h:3.4,top:1}}
});
const PHP={gumdrop:2,tree:3,pine:3,palm:2,rock:2,crystal:2,cactus:1,lolli:1,shroom:2,pylon:4,cube:2,gear:4,ice:2,coral:1,spike:3,bulb:1,house:4,tower:6,lantern:1,sky:8,ruin:4,flame:2,bubble:1,dome:4,block:3,top:2,bigleaf:3};
const GEMV={gumdrop:1,tree:1,pine:1,palm:1,cactus:1,lolli:1,shroom:1,coral:1,lantern:1,flame:1,bigleaf:1,rock:2,crystal:3,ice:2,cube:2,house:2,tower:4,sky:5,ruin:3,block:2,gear:3,pylon:3,dome:2,spike:2,top:2,bubble:1};
