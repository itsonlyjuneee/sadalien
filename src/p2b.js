
/* ---------- icons ---------- */
const I=(d,f)=>'<svg viewBox="0 0 24 24" '+(f?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"')+'>'+d+'</svg>';
const STARP='M12 3l2.6 5.6 6.1.6-4.6 4 1.4 6-5.5-3.2L6.5 19.2l1.4-6-4.6-4 6.1-.6z';
const IC={none:I('<circle cx="12" cy="12" r="8"/><path d="M6.5 6.5l11 11"/>'),lock:I('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'),
  x:I('<path d="M6 6l12 12M18 6L6 18"/>'),up:I('<path d="M12 19V5M5 12l7-7 7 7"/>'),check:I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  spark:I('<path d="M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z"/>',1),gem:I('<path d="M7 3h10l4 6-9 12L3 9z"/><path d="M3 9h18M9 3l3 6 3-6M12 9v12" stroke="rgba(0,0,0,.25)" stroke-width="1.2" fill="none"/>',1),
  heart:I('<path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/>',1),
  ship:I('<ellipse cx="12" cy="14" rx="9.5" ry="3.6"/><path d="M7 12.5a5 5 0 0110 0"/>'),part:I('<path d="M12 2.5l2 3 3.5-.5.5 3.5 3 2-2 3 .5 3.5-3.5.5-2 3-3-2-3.5.5-.5-3.5-3-2 2-3-.5-3.5 3.5-.5z"/><circle cx="12" cy="12" r="3"/>'),
  bag:I('<path d="M5 9h14l-1.2 11H6.2z"/><path d="M9 9V7a3 3 0 016 0v2"/><path d="M9 13h6"/>'),zoom:I('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3.2 3 13.8 0 17M12 3.5c-3 3.2-3 13.8 0 17"/>'),
  zin:I('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3M8 11h6M11 8v6"/>'),
  me:I('<circle cx="12" cy="9.5" r="6.5"/><path d="M9.5 9.5h.01M14.5 9.5h.01M10 12.2c1.2.9 2.8.9 4 0"/><path d="M12 3V1.5M6 20.5c1.5-2.5 10.5-2.5 12 0"/>'),
  gear:I('<path d="M14.5 4a4.5 4.5 0 00-4.2 6L4 16.3 7.7 20l6.3-6.3a4.5 4.5 0 006-4.2l-2.6 2.6-2.8-.7-.7-2.8z"/>'),map:I('<path d="M9 4L3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>'),
  book:I('<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11"/>'),cog:I('<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'),
  jump:I('<path d="M12 20V7M6.5 12.5L12 7l5.5 5.5"/><path d="M5 4h14"/>'),stomp:I('<path d="M12 3v12M6.5 9.5L12 15l5.5-5.5"/><path d="M3 20h18M6 17.5l-2 2.5M18 17.5l2 2.5"/>'),
  dash:I('<path d="M5 6l6 6-6 6M12 6l6 6-6 6"/>'),board:I('<path d="M3 15.5c3-3 15-3 18 0-3 2.4-15 2.4-18 0z"/><path d="M7 19.5l1-2M17 19.5l-1-2M12 8.5v4M9.5 7.5h5"/>'),
  jet:I('<rect x="5.5" y="4" width="5" height="11" rx="2"/><rect x="13.5" y="4" width="5" height="11" rx="2"/><path d="M8 17l-1 4M16 17l1 4"/>'),dj:I('<path d="M12 21V11M7.5 15L12 11l4.5 4M12 9V3M8.5 6.5L12 3l3.5 3.5"/>'),
  mag:I('<path d="M6 4v8a6 6 0 0012 0V4"/><path d="M6 8h4M14 8h4"/>'),wheel:I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>'),
  talk:I('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/>'),enter:I('<path d="M12 3a9 9 0 110 18 9 9 0 010-18z"/><path d="M12 7a5 5 0 110 10"/><path d="M12 11a1.5 1.5 0 110 3"/>'),
  chest:I('<path d="M3 10h18v10H3z"/><path d="M3 10a9 5 0 0118 0"/><path d="M10.5 12h3v3h-3z"/>'),play:I('<path d="M7 4.5v15l12.5-7.5z"/>',1),trophy:I('<path d="M7 4h10v5a5 5 0 01-10 0z"/><path d="M7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4M12 14v4M8 21h8"/>'),
  medal:I('<circle cx="12" cy="15" r="5.5"/><path d="M8.5 3l2.5 7M15.5 3L13 10"/>'),star:I('<path d="'+STARP+'"/>',1),music:I('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
  ring:I('<ellipse cx="12" cy="12" rx="5" ry="8.5"/><path d="M3 12h3M18 12h3"/>'),target:I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>'),
  flag:I('<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>'),hammer:I('<path d="M4 9l5-5 4 4-5 5z"/><path d="M10.5 10.5L20 20"/>'),swirl:I('<path d="M12 12a2 2 0 102-2 5 5 0 10-5 5 8 8 0 108-8"/>'),
  smash:I('<path d="M12 2l1.8 5.2L19 5l-2.2 5.2L22 12l-5.2 1.8L19 19l-5.2-2.2L12 22l-1.8-5.2L5 19l2.2-5.2L2 12l5.2-1.8L5 5l5.2 2.2z"/>'),bonk:I('<path d="M5 19h14M7 19c0-4 2.2-7 5-7s5 3 5 7"/><path d="M12 3v5M8 5l1.5 3M16 5l-1.5 3"/>'),
  person:I('<circle cx="12" cy="7.5" r="4"/><path d="M4.5 21c1-4.5 4-7 7.5-7s6.5 2.5 7.5 7"/>'),sound:I('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>')};
const icn=(k,cls)=>(IC[k]||IC.none).replace('<svg','<svg'+(cls?' class="'+cls+'"':''));

/* ---------- playable characters ---------- */
const CHARS=[
 {id:'pip',n:'Pip',d:'The littlest star-catcher from planet Moonberry. A bit sad right now.',skin:'#9ee6a8',voice:1,src:'start'},
 {id:'mochi',n:'Mochi',d:'Long bunny ears and a big heart.',skin:'#ffc6dc',voice:1.25,src:'boss:0'},
 {id:'zib',n:'Zib',d:'One giant eye. Sees everything. Mostly snacks.',skin:'#c9a8ff',voice:.85,src:'boss:1'},
 {id:'gil',n:'Gil',d:'A smiley axolotl with frilly gills.',skin:'#ffb7c9',voice:1.1,src:'boss:2'},
 {id:'nova',n:'Nova',d:'Cat ears, whiskers, zero chill.',skin:'#ffe08a',voice:1.2,src:'boss:3'},
 {id:'bolt',n:'Bolt',d:'A tiny robot with a screen for a face.',skin:'#c8d2e0',voice:.7,src:'boss:4'},
 {id:'glim',n:'Glim',d:'A wobbly jelly-squid. Glows in the dark.',skin:'#8ff0ff',voice:1.35,src:'boss:5'},
 {id:'sprout',n:'Sprout',d:'A plant kid with a leaf on top.',skin:'#a8e06a',voice:1.05,src:'boss:6'},
 {id:'twinkle',n:'Twinkle',d:'The baby star. Your best friend.',skin:'#fff3b0',voice:1.5,src:'end'}];
/* ---------- cosmetics: src start | shop:N | chest:W | game:W.G | boss:W | end ---------- */
const SUITS=[{n:'Moon white',c:'#f1f0ea',src:'start'},{n:'Peach',c:'#ffd6c2',src:'start'},{n:'Mint',c:'#c9f2de',src:'start'},{n:'Sky',c:'#cfe2ff',src:'shop:20'},{n:'Lavender',c:'#e3d6ff',src:'shop:20'},{n:'Sunny',c:'#fff0a8',src:'shop:30'},{n:'Coral',c:'#ffb8b0',src:'shop:30'},{n:'Chrome',c:'#c8d0dc',src:'chest:5'},{n:'Midnight',c:'#3d4570',src:'shop:45'},{n:'Royal',c:'#7a5cff',src:'shop:60'}];
const ACCS=[{n:'Tangerine',c:'#ff9a3c',src:'start'},{n:'Bubble pink',c:'#ff6fae',src:'start'},{n:'Electric',c:'#3ec6ff',src:'start'},{n:'Lime',c:'#8be04e',src:'shop:15'},{n:'Grape',c:'#9b6bff',src:'shop:15'},{n:'Ruby',c:'#e8344e',src:'shop:30'},{n:'Gold',c:'#ffcc33',src:'shop:40'},{n:'Ink',c:'#2a2f45',src:'shop:30'}];
const SKINS=[{n:'Natural',c:null,src:'start'},{n:'Mint',c:'#9ee6a8',src:'start'},{n:'Sky',c:'#9fd0ff',src:'start'},{n:'Peach',c:'#ffc4a8',src:'start'},{n:'Lilac',c:'#c9b3ff',src:'start'},{n:'Blush',c:'#ffb3d1',src:'start'},{n:'Lemon',c:'#fff09a',src:'shop:25'},{n:'Teal',c:'#5fd6c8',src:'shop:25'},{n:'Starlight',c:'#f3f0ff',src:'end'}];
const EYES=[{n:'Round',src:'start'},{n:'Sparkle',src:'start'},{n:'Sleepy',src:'shop:20'},{n:'Starry',src:'shop:40'},{n:'Hearts',src:'shop:50'},{n:'Googly',src:'shop:15'},{n:'Swirly',src:'shop:25'},{n:'Wink',src:'shop:20'},{n:'Anime',src:'shop:45'},{n:'Dots',src:'start'},{n:'Happy',src:'start'},{n:'Grumpy',src:'boss:0'},{n:'Puppy',src:'shop:35'},{n:'Knocked out',src:'shop:30'},{n:'Laser',src:'shop:60'}];
const HATS=[{n:'None',src:'start'},{n:'Bow',src:'start'},{n:'Party hat',src:'game:0.0'},{n:'Flower crown',src:'chest:0'},{n:'Propeller cap',src:'game:1.1'},{n:'Cowboy hat',src:'chest:2'},{n:'Chef hat',src:'chest:3'},{n:'Pirate hat',src:'game:4.0'},{n:'Headphones',src:'chest:5'},{n:'Beanie',src:'game:6.0'},{n:'Viking helmet',src:'game:7.1'},{n:'Top hat',src:'shop:50'},{n:'Wizard hat',src:'shop:60'},{n:'Halo',src:'shop:80'},{n:'Fire crown',src:'boss:7'},{n:'Star crown',src:'end'}];
const FACES=[{n:'None',src:'start'},{n:'Round glasses',src:'chest:0'},{n:'Star shades',src:'chest:1'},{n:'Goggles',src:'game:2.0'},{n:'Mustache',src:'chest:4'},{n:'Visor',src:'game:5.0'},{n:'Heart shades',src:'shop:40'},{n:'Monocle',src:'shop:30'}];
const BACKS=[{n:'Space pack',src:'start'},{n:'Teddy pack',src:'chest:1'},{n:'Butterfly wings',src:'game:3.1'},{n:'Shell pack',src:'chest:4'},{n:'Angel wings',src:'chest:6'},{n:'Rocket pack',src:'game:7.0'},{n:'Dragon wings',src:'chest:7'},{n:'Star pack',src:'shop:50'},{n:'Cape',src:'shop:40'}];
const NECKS=[{n:'None',src:'start'},{n:'Bow tie',src:'start'},{n:'Scarf',src:'chest:0'},{n:'Bandana',src:'chest:2'},{n:'Flower lei',src:'chest:3'},{n:'Puffy scarf',src:'chest:6'},{n:'Gold medal',src:'chest:7'},{n:'Bell collar',src:'shop:20'}];
const TRAILS=[{n:'Gold',c:'#ffe27a',src:'start'},{n:'Cyan',c:'#8ff8ff',src:'start'},{n:'Pink',c:'#ff8fd8',src:'shop:15'},{n:'Lime',c:'#b8ff6a',src:'shop:15'},{n:'Rainbow',c:'rainbow',src:'shop:80'},{n:'Starlight',c:'#fff6d8',src:'end'}];
const SLOTS=[['suit','Suit',SUITS],['acc','Accent',ACCS],['skin','Skin',SKINS],['eyes','Eyes',EYES],['hat','Hat',HATS],['face','Face',FACES],['back','Back',BACKS],['neck','Neck',NECKS],['trail','Trail',TRAILS]];
const SLOTL=Object.fromEntries(SLOTS.map(s=>[s[0],s[2]]));
const owns=(slot,i)=>{const it=SLOTL[slot][i];return!!it&&(it.src==='start'||!!S.owned[slot+':'+i])};
const grant=(slot,i)=>{if(owns(slot,i))return false;S.owned[slot+':'+i]=1;S.badge['me']=(S.badge['me']||0)+1;save();return true};
const srcTxt=src=>{const [k,v]=src.split(':');if(k==='npc')return`A gift in ${CAMP[+v].name}. Talk to the gift giver after you cure the guardian`;if(k==='shop')return`Buy in the Bag for ${v} gems`;if(k==='chest')return`Find the chest in ${CAMP[+v].name}`;
  if(k==='game'){const[w,g]=v.split('.').map(Number);return`Win ${GAMES[CAMP[w].games[g]].n} in ${CAMP[w].name}`}if(k==='boss')return`Beat ${BOSSD[CAMP[+v].boss].n} in ${CAMP[+v].name}`;if(k==='end')return'Finish the story';return''};

/* ---------- weapons ---------- */
const WEPS={
 ray:{n:'Ray Gun',d:'Zippy plasma bolts. Quick and reliable.',c:'#7ff8ff',cost:[0,25,60],lv:['One bolt','Faster bolts','Double bolts'],src:'start'},
 hammer:{n:'Comet Hammer',d:'A huge swing with a shockwave. Crushes buildings, nests and boss weak spots.',c:'#ffb04a',cost:[0,35,80],lv:['Big swing','Wider shockwave','Mega smash'],src:'boss:0'},
 star:{n:'Star Boomerang',d:'Spins out, slices through everything, and flies back.',c:'#ffe27a',cost:[0,30,70],lv:['One star','Longer throw','Two stars'],src:'game:1.0'},
 fizz:{n:'Fizz Bomb',d:'Lob a shaken-up soda. Foamy boom, big area.',c:'#9fff7a',cost:[0,35,80],lv:['Fizzy','Fizzier','Fizziest'],src:'boss:1'},
 zap:{n:'Tesla Zapper',d:'Lightning that jumps from enemy to enemy.',c:'#b8c8ff',cost:[0,40,90],lv:['Chains 3','Chains 4','Chains 6'],src:'game:2.1'},
 bees:{n:'Bee-Bots',d:'A swarm of tiny robot bees that chase enemies for you.',c:'#ffd23a',cost:[0,40,90],lv:['4 bees','5 bees','7 bees'],src:'game:3.0'},
 frost:{n:'Frost Blaster',d:'Icy spray that freezes enemies solid. Smash them while frozen!',c:'#9fe8ff',cost:[0,45,95],lv:['Chilly','Freezing','Deep freeze'],src:'game:4.1'},
 hole:{n:'Black Hole',d:'A tiny black hole pulls everything in, then pops.',c:'#c58bff',cost:[0,50,100],lv:['Small hole','Big hole','Huge hole'],src:'game:5.1'},
 beam:{n:'Prism Beam',d:'Hold Attack for a rainbow laser that melts through anything.',c:'#ff8fd8',cost:[0,55,110],lv:['Warm','Hot','Blazing'],src:'game:6.1'},
 rocket:{n:'Toy Rocket',d:'A wind-up rocket that chases the nearest gloomie and goes BOOM.',c:'#ff7a3a',cost:[0,45,90],lv:['One rocket','Twin rockets','Mega boom'],src:'npc:1'},
 horn:{n:'Sonic Horn',d:'HONK! A wall of sound that knocks back everything in front of you.',c:'#ffe066',cost:[0,40,80],lv:['Honk','Wider honk','Stunning honk'],src:'npc:5'}};
const WORDER=Object.keys(WEPS),hasW=id=>(S.weps[id]||0)>0;
/* ---------- suit tech + gear ---------- */
const TECH=[
 {id:'dj',n:'Double Jump',d:'Tap Jump again while you are in the air.',ic:'dj',btn:'bJ',src:'sparks:2'},
 {id:'stomp',n:'Ground Pound',d:'Tap Stomp to slam the ground. It smashes things, stuns enemies, and you bounce extra high.',ic:'stomp',btn:'bS',src:'sparks:4'},
 {id:'jet',n:'Jetpack',d:'Hold Jump in the air to fly. It refuels on the ground.',ic:'jet',btn:'bJ',src:'boss:0'},
 {id:'board',n:'Hoverboard',d:'Tap Board to hop on. It floats over water and lava. Ram things to smash them.',ic:'board',btn:'bV',src:'boss:1'},
 {id:'dash',n:'Comet Dash',d:'Tap Dash for a burst of speed, even in mid-air. Dashing through enemies hurts them.',ic:'dash',btn:'bD',src:'boss:2'},
 {id:'mag',n:'Gem Magnet',d:'Sparks and gems fly to you from further away. Always on.',ic:'mag',btn:null,src:'boss:3'},
 {id:'fins',n:'Crab Fins',d:'A gift from Captain Pinch. You swim fast and jump high out of water.',ic:'swirl',btn:null,src:'boss:4'},
 {id:'buddy',n:'Bloop Blaster',d:'Clank upgraded Bloop! He zaps gloomies twice as often and hits harder.',ic:'target',btn:null,src:'boss:5'},
 {id:'glide',n:'Frost Wings',d:'Hold Jump while falling to glide. Float across gaps like a snowflake.',ic:'jet',btn:'bJ',src:'boss:6'},
 {id:'fire',n:'Fire Pound',d:'Old Smokey\'s warmth! Ground Pound bursts into a huge ring of fire.',ic:'stomp',btn:'bS',src:'boss:7'}];
const has=id=>!!S.tech[id];
const GEAR=[{id:'suit',n:'Suit armor',i:'heart',lv:['Normal','+1 heart','+2 hearts'],cost:[0,40,90]},{id:'boots',n:'Moon boots',i:'jump',lv:['Normal jump','Higher jump','Floaty jump'],cost:[0,30,70]},
  {id:'jet',n:'Jet tank',i:'jet',lv:['2.5 s of fuel','4 s of fuel','6 s of fuel'],cost:[0,35,75],need:'jet'},{id:'board',n:'Board engine',i:'board',lv:['Cruise','Quick','Turbo'],cost:[0,30,70],need:'board'}];
const maxHp=()=>4+(S.gear.suit||0)+[4,5,6,7].filter(i=>S.bosses[i]).length;
/* ---------- ship parts ---------- */
const PARTS=[{n:'Thruster cone',d:'Pushes the ship forward. Very hot.'},{n:'Hull plating',d:'Keeps the outside on the outside.'},{n:'Chrono compass',d:'Lets the ship fly back to any world you have visited.'},{n:'Stabilizer fins',d:'Stops the ship spinning like a dropped coin.'},
  {n:'Cockpit dome',d:'Glass. Cracked once. Never again.'},{n:'Fuel heart',d:'Beats with starlight. Mostly.'},{n:'Navigation dish',d:'Listens for the way home.'},{n:'Time coil',d:'Folds a long trip into a short one.'}];
/* ---------- bosses ---------- */
const BOSSD={
 grumpy:{n:'Big Grumpy',t:'The gloomy king of Grass World',hp:9,col:'#7a4ad8',tip:'Jump over his shockwaves. When he gets dizzy, hit his big glowing eye!',cure:'Huh? Was I grumpy? Sorry I sat on your shiny thing!'},
 windup:{n:'Mister Wind-Up',t:'The biggest toy in Toy World',hp:12,col:'#e84a4a',tip:'When he winds down, run behind him and hit the glowing key on his back!',cure:'Tick… tock… thank you for winding me down, little one.'},
 chompy:{n:'Chompy',t:'The hungry sandworm',hp:14,col:'#c98f52',tip:'Keep moving when the ground rumbles. When his mouth sparkles, hit the gem inside!',cure:'Blorp! Sorry about all the chomping. Want a ride sometime?'},
 jelly:{n:'Queen Jelly',t:'Ruler of the jelly sky',hp:16,col:'#ff6fd8',tip:'Dodge her slams. When she sinks down tired, hit her glowing heart!',cure:'Oh my. Everything feels so light now. Thank you, dear.'},
 crab:{n:'Captain Pinch',t:'Terror of the tide pools',hp:18,col:'#ff6a4a',tip:'Get him to slam his claw. When it sticks in the sand, hit the glowing joint!',cure:'Arr… fine, take your shiny thing. Pinch you later! Kidding.'},
 clank:{n:'Clank',t:'Mayor-bot of Robot City',hp:20,col:'#5ff6ff',tip:'Jump over the laser. When his chest pops open, hit the core!',cure:'SYSTEM RESTORED. GLOOM VIRUS DELETED. THANK YOU, SMALL UNIT.'},
 frostray:{n:'Frosty',t:'The sky-ray who froze the sky',hp:22,col:'#9fdcff',tip:'Watch for her shadow. After a dive she skids. Hit her tail gem!',cure:'The sky feels warm again. Fly safe, little star-catcher.'},
 smokey:{n:'Old Smokey',t:'The sleepy volcano giant',hp:26,col:'#ff7a2a',tip:'Dodge the lava rocks. When his chest cracks open, strike the glowing heart!',cure:'Ahh… I can finally go back to sleep. Thank you.'},
 heart:{n:'The Gloom Heart',t:'Where all the sadness comes from',hp:30,col:'#c58bff',tip:'Smash the four crystals, then hit the eye when it opens!',cure:''}};
const BOSSR=[{tech:'jet',wep:'hammer',char:'mochi'},{tech:'board',wep:'fizz',char:'zib'},{tech:'dash',char:'gil'},{tech:'mag',char:'nova'},{tech:'fins',heart:1,char:'bolt'},{tech:'buddy',heart:1,char:'glim'},{tech:'glide',heart:1,char:'sprout'},{tech:'fire',heart:1,cos:['hat',14]},{}];
/* ---------- mini-games ---------- */
const GAMES={
 dig:{n:'Treasure Dig',ic:'chest',d:'Jump or Pound on the glowing X marks to dig up treasure. Gold chests are worth the most. Watch out for gloom bombs!',unit:'pts',goals:[8,16,26]},
 run:{n:'Dash Run',ic:'dash',d:'Run, run, run! Slide left and right to switch lanes, jump over crates, dodge walls and grab every gem. Three bonks and you\'re out.',unit:'pts',goals:[15,30,50]},
 rings:{n:'Ring Run',ic:'ring',d:'Fly through every ring before the timer runs out. Jump and jetpack!',unit:'s left',goals:[1,8,15]},
 targets:{n:'Target Blast',ic:'target',d:'Shoot the pink targets. Don\'t hit the blue friends!',unit:'pts',goals:[8,14,20]},
 smash:{n:'Smash Party',ic:'smash',d:'Smash as many toy blocks as you can in time!',unit:'blocks',goals:[14,24,34]},
 race:{n:'Hover Race',ic:'flag',d:'Race two locals on hoverboards through every gate. Two laps!',unit:'',goals:[1,2,3]},
 gems:{n:'Gem Rush',ic:'gem',d:'Grab the falling gems. Dodge the meteors!',unit:'gems',goals:[16,26,38]},
 music:{n:'Music Match',ic:'music',d:'Watch the drums light up, then stomp them in the same order.',unit:'rounds',goals:[3,4,5]},
 whack:{n:'Bonk-a-Gloom',ic:'bonk',d:'Gloomies pop out of holes. Bonk them before they hide!',unit:'bonks',goals:[10,16,22]}};
const GAMER={'0.0':{cos:['hat',2]},'1.0':{wep:'star'},'1.1':{cos:['hat',4]},'2.0':{cos:['face',3]},'2.1':{wep:'zap'},'3.0':{wep:'bees'},'3.1':{cos:['back',2]},'4.0':{cos:['hat',7]},'4.1':{wep:'frost'},
  '5.0':{cos:['face',5]},'5.1':{wep:'hole'},'6.0':{cos:['hat',9]},'6.1':{wep:'beam'},'7.0':{cos:['back',5]},'7.1':{cos:['hat',10]}};
const CHESTR=[[['hat',3],['neck',2]],[['back',1],['face',2]],[['hat',5],['neck',3]],[['hat',6],['neck',4]],[['face',4],['back',3]],[['hat',8],['suit',7]],[['back',4],['neck',5]],[['back',6],['neck',6]],[['gems',60],['gems',60]]];
const rewardTxt=r=>r.wep?WEPS[r.wep].n:r.cos?SLOTL[r.cos[0]][r.cos[1]].n:r.char?CHARS.find(c=>c.id===r.char).n:r.tech?TECH.find(t=>t.id===r.tech).n:r.gems?r.gems+' gems':'';
