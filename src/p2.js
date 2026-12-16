
/* ---------- save ---------- */
const SKEY='sadalien.v4';
const fresh=()=>({v:4,ch:0,maxCh:0,started:false,intro:false,snd:true,vol:.8,mus:.65,hap:true,q:isMobile?'med':'high',
  total:0,got:{},gems:0,parts:[],bosses:{},games:{},chests:{},nests:{},tech:{},seals:{},
  weps:{ray:1},wep:'ray',gear:{suit:0,boots:0,jet:0,board:0},
  char:'pip',chars:{pip:1},look:{suit:0,acc:0,skin:-1,eyes:0,hat:0,face:0,back:0,neck:0,trail:0},owned:{},
  badge:{},learned:{},seen:{},kills:0,broke:0,faints:0,home:false,story:{},talked:{}});
let S=null;try{S=JSON.parse(localStorage.getItem(SKEY)||'null')}catch(e){S=null}
if(!S){let o=null;try{o=JSON.parse(localStorage.getItem('sadalien.v2')||'null')}catch(e){}S=fresh();if(o){['snd','vol','hap','q'].forEach(k=>{if(o[k]!==undefined)S[k]=o[k]})}}
S=Object.assign(fresh(),S);['look','gear','weps','chars','owned','tech'].forEach(k=>S[k]=Object.assign(fresh()[k],S[k]||{}));
let saveT=0;const save=()=>{saveT=.4};
let flush=()=>{try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}};

/* ---------- random + noise ---------- */
function mix32(a,b){let h=Math.imul((a^0x5bd1e995)>>>0,0x27d4eb2d)^Math.imul(b+0x9e3779b9,0x85ebca6b);h=Math.imul(h^(h>>>15),0x2c1b3c6d);h=Math.imul(h^(h>>>12),0x297a2d39);return(h^(h>>>15))>>>0}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
const pick=(r,a)=>a[(r()*a.length)|0];
function makeNoise(seed){
  const r=rng(seed),p=new Uint8Array(512),q=[];for(let i=0;i<256;i++)q[i]=i;
  for(let i=255;i>0;i--){const j=(r()*(i+1))|0;const t=q[i];q[i]=q[j];q[j]=t}
  for(let i=0;i<512;i++)p[i]=q[i&255];
  const fade=t=>t*t*t*(t*(t*6-15)+10);
  const gr=(h,x,y,z)=>{h&=15;const u=h<8?x:y,v=h<4?y:(h===12||h===14)?x:z;return((h&1)?-u:u)+((h&2)?-v:v)};
  return(x,y,z)=>{
    const fx=Math.floor(x),fy=Math.floor(y),fz=Math.floor(z),X=fx&255,Y=fy&255,Z=fz&255;
    x-=fx;y-=fy;z-=fz;const u=fade(x),v=fade(y),w=fade(z);
    const A=p[X]+Y,AA=p[A]+Z,AB=p[A+1]+Z,B=p[X+1]+Y,BA=p[B]+Z,BB=p[B+1]+Z;
    return lerp(lerp(lerp(gr(p[AA],x,y,z),gr(p[BA],x-1,y,z),u),lerp(gr(p[AB],x,y-1,z),gr(p[BB],x-1,y-1,z),u),v),
      lerp(lerp(gr(p[AA+1],x,y,z-1),gr(p[BA+1],x-1,y,z-1),u),lerp(gr(p[AB+1],x,y-1,z-1),gr(p[BB+1],x-1,y-1,z-1),u),v),w);
  };
}
const randDir=r=>{const z=r()*2-1,t=r()*TAU,s=Math.sqrt(1-z*z);return new V3(s*Math.cos(t),z,s*Math.sin(t))};

/* ---------- biomes ---------- */
const PDEF={trunk:'#6b4a33',leaf:'#3f8f3a',leaf2:'#5fae45',rock:'#7a7a7a',rock2:'#999999',grass:'#5aa84a',flowers:['#ff6b8b','#ffd166','#ffffff'],wall:'#eeeeee',roof:'#cc5555',win:'#ffd56b',cactus:'#5b9a4c',stem:'#eee6d2',cap:'#e0505a',spot:'#ffffff',crys:['#9ef6ff','#ff9cf0','#c2b0ff'],tower:'#222233',neon:'#00ffff',neon2:'#ff00ff',brass:'#c99a4a',brass2:'#8a6532',ice:'#bfeaff',spike:'#1a1414',hot:'#ff7a2a',bulb:'#ffffff'};
const BIOMES=[
{id:'verdant',noun:'meadows',g:['#2f6e33','#4f9a3f','#7fb34a','#a9c46e'],beach:'#e0cf94',peak:'#e4ebd2',rock:'#6b6f5e',deep:'#2a5f6e',sea:'#2a8fd0',seaOff:-.03,amp:.1,freq:1.6,
 sky:['#3f9cf2','#bfe4fb'],night:['#070d26','#1c2a5a'],fog:['#c4e0f7','#16224a'],sun:'#fff2d6',
 pal:{trunk:'#7a5236',leaf:'#3f8f3a',leaf2:'#5fae45',rock:'#8a8d7d',rock2:'#a7aa98',grass:'#5aa84a',flowers:['#ff6b8b','#ffd166','#ffffff','#b28dff'],wall:'#f3e6cc',roof:'#c8553d',win:'#ffd56b'},
 props:[['tree',30],['flower',70],['grass',110],['rock',12]],part:'fire',glow:'#ffe27a'},
{id:'dunes',noun:'dunes',g:['#b0703a','#c98f52','#dcab6e','#e8c58f'],beach:'#ebd09c',peak:'#f6e6c6',rock:'#9a6a45',deep:'#1b8f8a',sea:'#1fc2b0',seaOff:-.05,amp:.09,freq:1.2,
 sky:['#3a92d8','#f4d6a8'],night:['#0d0b22','#3a2445'],fog:['#f2d8b4','#2a1d36'],sun:'#ffe9c4',
 pal:{rock:'#b5784a',rock2:'#cf9461',cactus:'#5b9a4c',grass:'#c9a35d',wall:'#e9c79b',roof:'#a8553a',win:'#ffcf6b',trunk:'#8a5a32',leaf:'#4f8a3a',leaf2:'#6aa84a'},
 props:[['cactus',26],['rock',22],['palm',8],['grass',50]],part:'dust',glow:'#ffcf7a'},
{id:'isles',noun:'shallow seas',g:['#2f9a57','#4db46a','#72c57a','#a6d686'],beach:'#f2e2ac',peak:'#e2f0d6',rock:'#7c8a7a',deep:'#1fa3b8',sea:'#19b9d6',seaOff:.03,amp:.11,freq:2.1,
 sky:['#34aef5','#d2f3fb'],night:['#04122b','#123a5c'],fog:['#cdeff9','#0f2c4a'],sun:'#fff6e0',
 pal:{trunk:'#9b7046',leaf:'#3fae5a',leaf2:'#63c46a',rock:'#a0a796',rock2:'#bfc4b5',grass:'#59c06a',flowers:['#ff7ab0','#fff27a','#ff9b54'],wall:'#fff3dd',roof:'#2fa3a0',win:'#ffe07a'},
 props:[['palm',30],['coral',16],['rock',10],['flower',30],['grass',40]],part:'spray',glow:'#fff27a',wet:{coral:1}},
{id:'candy',noun:'sugar drifts',g:['#e98ab4','#f3a6c8','#f6c2dc','#b7e6d2'],beach:'#f6e6bd',peak:'#fbf3f6',rock:'#e98fb6',deep:'#9b6ff0',sea:'#b28cff',seaOff:-.027,amp:.09,freq:1.5,
 sky:['#f2a8d6','#fbe8c4'],night:['#2a1145','#6b2f7a'],fog:['#f4d2e6','#3a1a55'],sun:'#fff7e0',
 pal:{stem:'#fff3e6',cap:'#ff6fa8',spot:'#ffffff',flowers:['#7ae0c2','#ffd166','#9b8cff','#ff8fab'],grass:'#8edcc0',wall:'#fff2f8',roof:'#ff7fb0',win:'#fff27a',rock:'#ffb0d0',rock2:'#c4f1e0'},
 props:[['lolli',30],['gumdrop',22],['shroom',10],['flower',60]],part:'motes',glow:'#ff8fd8'},
{id:'frost',noun:'snowfields',g:['#7a9cb8','#a2bcd2','#c0d4e4','#d6e4ef'],beach:'#c0d2e2',peak:'#e8f0f6',rock:'#6d8396',deep:'#3a6f96',sea:'#5fa7d6',seaOff:-.035,amp:.12,freq:1.6,
 sky:['#6eb2ec','#d8ecf8'],night:['#050b1e','#1a3358'],fog:['#d2e6f4','#13243f'],sun:'#ffffff',
 pal:{trunk:'#6b4a3a',leaf:'#2f5d4f',leaf2:'#3f7564',ice:'#9fdcff',rock:'#8ea3b5',rock2:'#a9bccb',grass:'#dce8f0',wall:'#e7d6c4',roof:'#5577aa',win:'#ffd88a'},
 props:[['pine',38],['ice',18],['rock',14]],part:'snow',glow:'#7fd8ff'},
{id:'void',noun:'quiet dark',g:['#120c1c','#1c1428','#281c38','#36264a'],beach:'#241a34',peak:'#4a3a66',rock:'#140e1e',deep:'#08050e',sea:'#b98cff',seaOff:-.035,amp:.13,freq:2.2,seaGlow:.8,
 sky:['#06030c','#2a1240'],night:['#020104','#12081c'],fog:['#1a0e2a','#050208'],sun:'#d6c0ff',
 pal:{stem:'#d8d4ff',bulb:'#e6d0ff',spike:'#2a1a3a',hot:'#c58bff',grass:'#6a4a9a',rock:'#1e1428',rock2:'#2a1c38',wall:'#2a2038',roof:'#140e1e',win:'#c58bff'},
 props:[['bulb',36],['spike',20],['grass',60]],part:'motes',glow:'#c58bff'},
{id:'city',noun:'neon streets',g:['#1e2234','#282d44','#333a58','#424b70'],beach:'#2e3449',peak:'#5e6890',rock:'#191c2c',deep:'#0a0c18',sea:'#ff4fd8',seaOff:-.03,amp:.07,freq:1.6,seaGlow:.9,terr:'step',
 sky:['#2a1650','#ff7fbf'],night:['#05030f','#3a1260'],fog:['#6e4290','#120820'],sun:'#ffd0f0',hut:'sky',
 pal:{wall:'#2c3150',roof:'#1c2036',win:'#5ff6ff',rock:'#2a2f48',rock2:'#363c5c',neon:'#5ff6ff',neon2:'#ff6fd8',tower:'#22263c',grass:'#5ff6ff'},
 props:[['sky',24],['pylon',10],['cube',14]],part:'motes',glow:'#5ff6ff'},
{id:'ruin',noun:'ruins',g:['#2a1a16','#3a2420','#4a2e26','#6a3e30'],beach:'#3a2420',peak:'#8a5a40',rock:'#1e1412',deep:'#2a0a06',sea:'#ff6a1a',seaOff:-.03,amp:.12,freq:2,seaGlow:1,lava:1,
 sky:['#3a1410','#d0602a'],night:['#0a0302','#4a1408'],fog:['#8a3a1e','#200806'],sun:'#ffb070',hut:'ruin',
 pal:{wall:'#6a5a54',roof:'#3a2e2a',win:'#ff8a3a',rock:'#3a2a26',rock2:'#4a3630',spike:'#2a1e1a',hot:'#ff6a1a',crys:['#ff6a1a','#ffb347']},
 props:[['ruin',26],['flame',18],['spike',14],['rock',20]],part:'embers',glow:'#ff8a3a'},
{id:'toy',noun:'toy blocks',g:['#4aa846','#62bd55','#84cf66','#a8dc82'],beach:'#f6d888',peak:'#f6f6f6',rock:'#e84a4a',deep:'#3a8ad8',sea:'#3aa8f0',seaOff:-.03,amp:.09,freq:1.4,terr:'step',
 sky:['#4fb0f6','#c8e6fb'],night:['#101a4a','#3a3a8a'],fog:['#c8e4f6','#202a5a'],sun:'#fff8e0',hut:'block',
 pal:{rock:'#e84a4a',rock2:'#3a8ad8',wall:'#ffd23a',roof:'#e84a4a',win:'#ffffff',grass:'#5ac84a',flowers:['#ff4a4a','#ffd23a','#3a8ad8','#ffffff']},
 props:[['block',26],['top',12],['flower',40],['grass',40]],part:'motes',glow:'#ffd23a'}];
const HOMEB={id:'home',noun:'home',g:['#5d3f9e','#7656c0','#9a78d8','#c49ae6'],beach:'#e8b8dc',peak:'#e6c8f4',rock:'#4f3a86',deep:'#b0407a',sea:'#e070b0',seaOff:-.02,amp:.08,freq:1.4,seaGlow:.3,
 sky:['#ff9a8b','#ffd8a8'],night:['#2a1650','#7a3f8a'],fog:['#ffd0c0','#3a2060'],sun:'#fff0d0',
 pal:{trunk:'#8a5a9a',leaf:'#ff8fc8',leaf2:'#ffb3e0',rock:'#8f73cf',rock2:'#a98fe6',grass:'#c7a6ff',flowers:['#fff27a','#7af5ff','#ffffff'],wall:'#fff0fa',roof:'#8f6bff',win:'#fff27a'},
 props:[['tree',30],['flower',70],['grass',90],['rock',10]],part:'fire',glow:'#ffd6f5'};
const SCALES={majp:[0,2,4,7,9],minp:[0,3,5,7,10],lyd:[0,2,4,6,7,9,11],dor:[0,2,3,5,7,9,10],phry:[0,1,4,5,7,8,10],whole:[0,2,4,6,8,10],mix:[0,2,4,5,7,9,10],hmin:[0,2,3,5,7,8,11],maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10]};

/* ---------- the nine worlds ---------- */
const CAMP=[
 {id:'grass',b:'verdant',name:'Grass World',folk:'Sprouts',R:21,style:'rolling',exit:'dive',boss:'grumpy',games:['dig'],need:5,sparks:10,nests:0,root:55,mus:'grass',
  civ:{hue:.3,shape:0,eyes:2,extra:5,voice:{f:420,w:'triangle',q:1500}},wx:['rain'],
  lines:['Big Grumpy used to give the best hugs. Now he just sits on things.','Sparks float near high places. Jump up and grab them!','See the swirly warp hole? A game is waiting inside.','We grow grass. Lots of grass. Ask me anything about grass.','Smash rocks and trees for gems. They grow back. We think.']},
 {id:'toy',b:'toy',name:'Toy World',folk:'Wind-Ups',R:22,style:'terrace',exit:'sling',boss:'windup',games:['targets','smash'],need:6,sparks:11,nests:1,root:60,mus:'toy',
  civ:{hue:.08,shape:3,eyes:2,extra:4,voice:{f:620,w:'square',q:2200}},wx:['sprinkle'],
  lines:['Mister Wind-Up\'s key is on his back. Just saying.','Jack-in-the-boxes throw you really high. Wheee!','Wind me up and I\'ll tell you a secret. The secret is: I\'m out of secrets.','Everything here is plastic. Even our feelings.','Try the shooting gallery! I\'m the target. Please miss.']},
 {id:'sand',b:'dunes',name:'Sand World',folk:'Dune Folk',R:24,style:'rolling',exit:'dive',boss:'chompy',games:['run','gems'],need:6,sparks:11,nests:2,root:50,mus:'sand',
  civ:{hue:.1,shape:2,eyes:1,extra:2,voice:{f:260,w:'sawtooth',q:900}},wx:['sand'],
  lines:['Little tornadoes give free rides. Jump in!','Chompy\'s mouth sparkles when he\'s tired. That\'s his tickle spot.','Sand gets everywhere. Everywhere.','Race me on a hoverboard? I\'m VERY fast. I think.']},
 {id:'candy',b:'candy',name:'Candy World',folk:'Gumdrops',R:21,style:'rolling',exit:'bridge',boss:'jelly',games:['music','dig'],need:6,sparks:11,nests:2,root:65,mus:'candy',
  civ:{hue:.92,shape:0,eyes:2,extra:9,voice:{f:720,w:'sine',q:2600}},wx:['sprinkle'],
  lines:['Please do not eat the houses. We live in those.','Queen Jelly gets sleepy after her big slams.','Gumdrops are bouncy. Gumdrops are friends.','Can you keep a beat? The music game needs you.']},
 {id:'ocean',b:'isles',name:'Ocean World',folk:'Splashers',R:26,style:'rolling',exit:'dive',boss:'crab',games:['run','targets'],need:7,sparks:12,nests:2,root:57,mus:'ocean',
  civ:{hue:.55,shape:1,eyes:2,extra:6,voice:{f:380,w:'triangle',q:1100}},wx:['rain'],
  lines:['Captain Pinch\'s claw gets stuck in the sand. Hit the shiny joint!','A crying star sank down past our reef. So sad.','The sea sings at night. Mostly fish noises.','Your hoverboard floats on water. Try it!']},
 {id:'city',b:'city',name:'Robot City',folk:'Bots',R:24,style:'terrace',exit:'sling',boss:'clank',games:['dig','whack'],need:7,sparks:12,nests:3,root:57,mus:'city',
  civ:{hue:.52,shape:3,eyes:1,extra:1,voice:{f:900,w:'square',q:3000}},wx:['data'],
  lines:['Beep boop. That means hello. Boop beep means goodbye.','Clank\'s chest opens when he overheats. Hit it!','Ride the lifts up to the rooftops. Great view.','I am a toaster. Long story.']},
 {id:'ice',b:'frost',name:'Ice World',folk:'Snowbuds',R:23,style:'mountain',exit:'bridge',boss:'frostray',games:['run','music'],need:7,sparks:12,nests:3,root:62,mus:'ice',
  civ:{hue:.58,shape:0,eyes:2,extra:8,voice:{f:540,w:'sine',q:1800}},wx:['snow'],
  lines:['Brrr. That means hello here.','Frosty skids on her belly after a dive. Her tail gem is the weak spot!','The ice sparkles where the crying star passed.','Snowbuds don\'t melt. We just get shy.']},
 {id:'lava',b:'ruin',name:'Lava World',folk:'Embers',R:24,style:'crater',exit:'dive',boss:'smokey',games:['gems','whack'],need:8,sparks:12,nests:3,root:52,mus:'lava',
  civ:{hue:.04,shape:2,eyes:2,extra:7,voice:{f:300,w:'sawtooth',q:1300}},wx:['ash'],
  lines:['It\'s not hot, you\'re hot. Wait.','Geysers launch you sky-high. Don\'t sit on them.','Old Smokey\'s chest cracks when he\'s tired. Strike then!','Lava is just angry water.']},
 {id:'gloom',b:'void',name:'Gloom World',folk:null,R:20,style:'spiky',exit:'home',boss:'heart',games:[],need:6,sparks:10,nests:3,root:48,mus:'gloom',
  civ:{hue:.75,shape:0,eyes:1,extra:0,voice:{f:200,w:'sine',q:800}},wx:[],lines:[]}];
function describeCamp(i){const C=CAMP[i],b=BIOMES.find(x=>x.id===C.b);
  return{seed:mix32(0x5AD5AD,i*7919+13),depth:i,ci:i,camp:C,b,name:C.name,mods:[],has:()=>false,R:C.R,hs:0,civ:Object.assign({name:C.folk||'Gloom'},C.civ),root:C.root,moons:i%3===1?1:0,style:C.style,wx:C.wx,part:i<8?i:-1,boss:C.boss,games:C.games,exit:C.exit,need:C.need,sparks:C.sparks,nests:C.nests}}
function describePocket(ci,gi){const C=CAMP[ci],b=BIOMES.find(x=>x.id===C.b),t=C.games[gi];
  return{seed:mix32(0xB00,ci*31+gi*7+1),depth:ci,ci,gi,pocket:t,camp:C,b,name:GAMES[t].n,mods:[],has:()=>false,R:t==='run'?17:12.5,hs:.03,ampK:.45,civ:Object.assign({name:C.folk||'Gloom'},C.civ),root:C.root+2,moons:1,style:'flat',wx:[],part:-1,games:[],exit:null,need:0,sparks:0,nests:0}}
const homeD=()=>({seed:777777,depth:0,b:HOMEB,name:'Moonberry',mods:[],has:()=>false,R:20,hs:0,civ:{name:'Moonberries',hue:.8,shape:0,eyes:2,extra:1,voice:{f:500,w:'triangle',q:1600}},root:60,moons:2,style:'rolling',wx:[],part:-1,boss:null,games:[],exit:null,home:true,need:0,sparks:0,nests:0});
const wkey=D=>D.home?'home':D.pocket?'p'+D.ci+'.'+D.gi:'w'+D.ci;
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>o[k]!==undefined?o[k]:m);
