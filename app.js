const title=document.getElementById("title-screen"),world=document.getElementById("world-screen"),canvas=document.getElementById("world-map"),ctx=canvas.getContext("2d");canvas.style.imageRendering="auto";
const map=document.createElement("canvas");map.width=1200;map.height=900;const m=map.getContext("2d");m.imageSmoothingEnabled=false;
const geo=window.ANCIENT_MAP_DATA;
let vw=0,vh=0,dpr=1,scale=1,base=1,ox=0,oy=0,selected=null,initialized=false;
const regions={
 egypt:{name:"Egypt",subtitle:"THE NILE VALLEY",ruler:"King Mentuhotep",title:"Ruler of Upper and Lower Egypt",culture:"Egyptian",cultureIcon:"𓂀",cultureText:"A shared language and artistic tradition shaped by the Nile, with regional identities and long-established customs.",religion:"Egyptian temple traditions",religionIcon:"☥",religionText:"A diverse religious world centered on many gods, local cults, temples, and royal religious duties.",desc:"The Nile valley forms a narrow ribbon of fertile land through the desert. Egypt is in the Middle Kingdom period.",color:"#b88a50",area:[26,21,34,32]},
 mesopotamia:{name:"Mesopotamia",subtitle:"THE TIGRIS & EUPHRATES",ruler:"King Ibbi-Sin",title:"A ruler of the southern city-states",culture:"Sumerian & Akkadian traditions",cultureIcon:"𒀭",cultureText:"Cities of southern Mesopotamia shared cuneiform traditions while using different languages and maintaining strong local identities.",religion:"Mesopotamian city cults",religionIcon:"✦",religionText:"City gods, temple institutions, and shared stories shaped religious life; worship varied from city to city.",desc:"The broad plains between the Tigris and Euphrates supported dense cities, irrigation, and powerful local rulers. Political control was shifting around 2000 BC.",color:"#a67c4c",area:[39,29,48,38]},
 levant:{name:"The Levant",subtitle:"EASTERN MEDITERRANEAN",ruler:"Chief Abdi-Heba",title:"A local ruler of the coastal hills",culture:"Levantine city cultures",cultureIcon:"✥",cultureText:"A network of towns, ports, and inland communities connected by trade, shared customs, and local languages.",religion:"Local West Semitic traditions",religionIcon:"☼",religionText:"Communities honored local deities and household traditions. Religious practice varied between cities and regions.",desc:"A corridor of coastal towns, inland valleys, and trade routes linking Egypt with Anatolia and Mesopotamia.",color:"#9e895a",area:[33,29,38,37]},
 anatolia:{name:"Anatolia",subtitle:"THE ANATOLIAN PLATEAU",ruler:"King Pithana",title:"A fictional local highland ruler",culture:"Anatolian communities",cultureIcon:"✧",cultureText:"The peninsula held many communities with distinct languages and traditions. Later Hittite political power had not yet taken shape as a major empire.",religion:"Local Anatolian traditions",religionIcon:"☀",religionText:"Religious life varied across settlements and regions, with local deities, sacred places, and ritual traditions.",desc:"A highland world of mountain passes, river valleys, farming settlements, and emerging trade networks.",color:"#9b936b",area:[26,36,43,42]},
 cyprus:{name:"Cyprus",subtitle:"ISLAND OF COPPER & SEA ROUTES",ruler:"Elder Aplu",title:"A fictional community leader",culture:"Cypriot island communities",cultureIcon:"◈",cultureText:"Island settlements were connected to Anatolia and the Levant through seafaring, exchange, and copper working.",religion:"Local island traditions",religionIcon:"✺",religionText:"The details of religious practice are uncertain; local ritual traditions likely varied between communities.",desc:"A distinct island in the eastern Mediterranean, south of Anatolia and west of the Levant, with important copper resources and maritime connections.",color:"#a88d5c",area:[32,34,35,36]}
};
function project(lon,lat){return [(lon-geo.bbox[0])/(geo.bbox[2]-geo.bbox[0])*map.width,(geo.bbox[3]-lat)/(geo.bbox[3]-geo.bbox[1])*map.height]}
function polygon(c,ring,fill,stroke){if(!ring||ring.length<3)return;c.beginPath();ring.forEach((p,i)=>{const q=project(p[0],p[1]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.2;c.stroke()}}
function seeded(n){let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function drawTerrain(){
 // Deep, layered eastern Mediterranean water with restrained pixel grain.
 const sea=m.createLinearGradient(0,0,0,map.height);sea.addColorStop(0,"#477d89");sea.addColorStop(.48,"#3e7583");sea.addColorStop(1,"#315f70");m.fillStyle=sea;m.fillRect(0,0,map.width,map.height);
 for(let i=0;i<3600;i++){const x=seeded(i+1)*map.width,y=seeded(i+701)*map.height;const w=2+(i%3),h=1+(i%2);m.fillStyle=i%4===0?"#75a1a0":"#2e6878";m.globalAlpha=.15;m.fillRect(x,y,w,h)}m.globalAlpha=1;
 // Accurate coastline and island silhouettes from Natural Earth land polygons.
 m.save();m.beginPath();for(const ring of geo.land){ring.forEach((p,i)=>{const q=project(p[0],p[1]);i?m.lineTo(q[0],q[1]):m.moveTo(q[0],q[1])});m.closePath()}for(const ring of geo.islands||[]){ring.forEach((p,i)=>{const q=project(p[0],p[1]);i?m.lineTo(q[0],q[1]):m.moveTo(q[0],q[1])});m.closePath()}m.clip("evenodd");
 const land=m.createLinearGradient(0,100,900,850);land.addColorStop(0,"#c9b98c");land.addColorStop(.38,"#d8c69a");land.addColorStop(.72,"#c8b184");land.addColorStop(1,"#ad9b70");m.fillStyle=land;m.fillRect(0,0,map.width,map.height);
 // Hand-authored pixel terrain texture: tiny clustered marks, not a coarse filter.
 for(let i=0;i<21000;i++){const x=seeded(i+17)*map.width,y=seeded(i+19001)*map.height;const lon=geo.bbox[0]+x/map.width*(geo.bbox[2]-geo.bbox[0]),lat=geo.bbox[3]-y/map.height*(geo.bbox[3]-geo.bbox[1]);let col,w=2+(i%4),h=1+(i%3);
 if(lat<30&&lon>30&&lon<55){col=i%3?"#b39b6f":"#d9c18a"}else if(lat>36&&lon>25&&lon<48){col=i%3?"#a6a078":"#d0bf91"}else{col=i%3?"#d4c295":"#c0aa7d"}
 m.globalAlpha=.23+(i%4)*.045;m.fillStyle=col;m.fillRect(x,y,w,h)}
 m.globalAlpha=1;
 drawPoliticalLayer();
 // Fertile ground is a quiet change in land tone, not a bright stripe.
 function ribbon(points,color,width,alpha){m.save();m.globalAlpha=alpha;m.beginPath();points.forEach((p,i)=>{const q=project(p[0],p[1]);i?m.lineTo(q[0],q[1]):m.moveTo(q[0],q[1])});m.strokeStyle=color;m.lineWidth=width;m.lineCap="round";m.lineJoin="round";m.stroke();m.restore()}
 // Nile floodplain: narrow, restrained green-brown wash, with a slightly broader delta.
 ribbon([[31.2,31.2],[31.1,30],[31.2,28],[31.3,26],[31.4,24],[31.5,22]],"#87966a",8,.34);
 ribbon([[31.2,31.2],[31.1,30],[31.2,28],[31.3,26],[31.4,24],[31.5,22]],"#a0a47a",3,.22);
 const delta=project(31.0,30.9);m.save();m.globalAlpha=.18;m.fillStyle="#87966a";m.beginPath();m.moveTo(delta[0]-12,delta[1]-4);m.lineTo(delta[0]+15,delta[1]-2);m.lineTo(delta[0]+18,delta[1]+7);m.lineTo(delta[0]+5,delta[1]+13);m.lineTo(delta[0]-10,delta[1]+8);m.closePath();m.fill();m.restore();
 // Tigris-Euphrates alluvial plain: two subtle, broken washes following the river valleys.
 ribbon([[38.1,37],[39,35],[40,33],[41,31],[43,29],[45,28]],"#87966a",7,.27);
 ribbon([[43.7,37],[44.2,35],[44.4,33],[45,31],[46,29],[47,28]],"#87966a",7,.27);
 // Rivers use Natural Earth drainage centerlines, with a fine bright water core.
 for(const line of geo.rivers){m.beginPath();line.forEach((p,i)=>{const q=project(p[0],p[1]);i?m.lineTo(q[0],q[1]):m.moveTo(q[0],q[1])});m.strokeStyle="#4d8791";m.lineWidth=2.1;m.lineCap="round";m.stroke();m.strokeStyle="#83aeb0";m.lineWidth=.65;m.stroke()}
 // Low, connected mountain ridges. Keep the same quiet earth palette and pixel-art scale.
 function mountainRange(points,seed=0){
  const pts=points.map(p=>project(p[0],p[1]));
  if(pts.length<2)return;
  // A broken, irregular foothill band joins the peaks into one landform.
  m.beginPath();pts.forEach((p,i)=>{const wobble=Math.sin(i*2.1+seed)*2.2;i?m.lineTo(p[0],p[1]+5+wobble):m.moveTo(p[0],p[1]+5+wobble)}); 
  for(let i=pts.length-1;i>=0;i--){const p=pts[i],wobble=Math.sin(i*1.7+seed)*2.8;m.lineTo(p[0],p[1]+10+wobble)}
  m.closePath();m.fillStyle="#a99a73";m.fill();
  // A restrained dark lower edge gives the ridge a little definition without a raised or glossy look.
  m.beginPath();pts.forEach((p,i)=>{i?m.lineTo(p[0],p[1]+8):m.moveTo(p[0],p[1]+8)});m.strokeStyle="#887b5d";m.lineWidth=1.5;m.globalAlpha=.62;m.stroke();m.globalAlpha=1;
  // Individual peaks remain small, but overlap and share a continuous ridge line.
  pts.forEach((p,i)=>{const h=4.5+((i*7+seed*3)%5);m.fillStyle="#bcae87";m.beginPath();m.moveTo(p[0]-7,p[1]+5);m.lineTo(p[0]-1,p[1]-h);m.lineTo(p[0]+5,p[1]+5);m.closePath();m.fill();m.fillStyle="#d8cba8";m.beginPath();m.moveTo(p[0]-1,p[1]-h);m.lineTo(p[0]+1,p[1]+1);m.lineTo(p[0]-2,p[1]);m.closePath();m.fill()});
 }
 // Taurus and Anatolian ranges, following the existing geography.
 mountainRange([[27.8,38.2],[29.2,38.6],[30.7,38.4],[32.2,38.8],[33.7,38.5],[35.2,38.9],[36.7,38.5],[38.2,38.8],[39.7,38.4],[41.1,38.7],[42.2,38.3]],1);
 mountainRange([[36.5,40.2],[38.0,40.5],[39.5,40.3],[41.0,40.6],[42.5,40.2]],2);
 // Zagros-facing highlands: a separate, gently curving range.
 mountainRange([[44.0,36.8],[45.0,36.2],[46.0,35.8],[47.0,35.1],[48.0,34.6],[49.0,34.0],[50.0,33.6]],3);
 // Sparse oasis groves and settlement dots, intentionally subtle at this zoom.
 for(let i=0;i<220;i++){const lon=29+seeded(i+900)*21,lat=22+seeded(i+1300)*17;const [x,y]=project(lon,lat);if(i%4===0){m.fillStyle="#6f8757";m.fillRect(x|0,y|0,3,2);m.fillRect((x+2)|0,(y-2)|0,2,2)}}
 m.restore();
 // Coastline ink edge and map grain finish.
 for(const ring of geo.land)polygon(m,ring,null,"#8c805f");
}
function drawMapLabels(){const labels=[["ANATOLIA",34.5,39.5,16],["BLACK SEA",34,42.6,13],["MEDITERRANEAN SEA",29,34.3,14],["MESOPOTAMIA",44.5,34,15],["THE LEVANT",35.7,32,13],["EGYPT",29.5,27,15],["ARABIAN DESERT",45,25,14],["CYPRUS",33.4,34.8,11],["NILE",31.3,25,11],["TIGRIS",44.3,34.2,9],["EUPHRATES",41.2,34.1,9],["RED SEA",36,23,11],["PERSIAN GULF",50,27,10]];
 ctx.save();ctx.setTransform(dpr*scale,0,0,dpr*scale,dpr*ox,dpr*oy);ctx.imageSmoothingEnabled=true;ctx.textAlign="center";ctx.textBaseline="middle";for(const [t,lon,lat,size] of labels){const [x,y]=project(lon,lat);ctx.font="italic "+size+"px Georgia,serif";ctx.lineWidth=3;ctx.strokeStyle="#e8d8ad";ctx.strokeText(t,x,y);ctx.fillStyle="#554d39";ctx.fillText(t,x,y)}ctx.restore();drawSettlements(ctx)}

function drawPoliticalLayer(){
 // Mutually exclusive regional territories. Their shared edges meet; no translucent
 // rectangle overlays or stacked fills. The surrounding land remains untouched.
 const realms=[
  {c:"#b96b4f",p:[[25,21],[33.2,21],[33.2,31.8],[31.5,31.4],[29.7,31.8],[25,31.8]]}, // Egypt
  {c:"#a9a05e",p:[[26,36.1],[31,36.1],[33.2,35.5],[36,36],[39,36.1],[38,39],[35,41],[31,41],[27,39]]}, // Anatolia
  {c:"#b47b52",p:[[33.2,31.8],[36.5,31.8],[39,33],[39,36.1],[36,36],[33.2,35.5]]}, // Levant
  {c:"#728f91",p:[[39,27],[50,27],[50,33],[47,35],[44,37],[41,38],[39,36.1]]} // Mesopotamia
 ];
 m.save();m.globalAlpha=.20;
 realms.forEach(r=>{m.beginPath();r.p.forEach((p,i)=>{const q=project(p[0],p[1]);i?m.lineTo(q[0],q[1]):m.moveTo(q[0],q[1])});m.closePath();m.fillStyle=r.c;m.fill()});
 m.globalAlpha=.48;m.strokeStyle="#5a4d37";m.lineWidth=1.35;
 realms.forEach(r=>{m.beginPath();r.p.forEach((p,i)=>{const q=project(p[0],p[1]);i?m.lineTo(q[0],q[1]):m.moveTo(q[0],q[1])});m.closePath();m.stroke()});
 m.restore();
}
function drawPixelShield(c,x,y,color,mark){
 c.save();c.translate(x,y);c.fillStyle="#171c19";c.fillRect(-8,-10,17,21);c.fillStyle="#d0b06a";c.fillRect(-7,-9,15,18);c.fillStyle=color;c.fillRect(-5,-7,11,13);c.fillRect(-4,6,9,3);c.fillStyle="#f0d89c";c.font="bold 10px Georgia";c.textAlign="center";c.textBaseline="middle";c.fillText(mark,0,-1);c.restore();
}
function drawSettlements(c){
 const places=[["MEMPHIS",31.2,29.9,"#b64d37","✦"],["THEBES",32.6,25.7,"#b64d37","☼"],["UR",46.1,30.9,"#597e92","✦"],["URUK",45.6,31.3,"#597e92","◆"],["NIPPUR",45.9,32.1,"#597e92","✚"],["MARI",40.9,34.5,"#597e92","✦"],["EBLA",38.8,35.8,"#a56a48","◆"],["BYBLOS",35.2,34.1,"#a56a48","✚"]];
 c.save();c.setTransform(dpr*scale,0,0,dpr*scale,dpr*ox,dpr*oy);c.imageSmoothingEnabled=true;
 places.forEach(([name,lon,lat,color,mark])=>{const [x,y]=project(lon,lat);drawPixelShield(c,x,y,color,mark);c.font="bold 10px Georgia";c.textAlign="left";c.textBaseline="middle";c.lineWidth=2.5;c.strokeStyle="#e4d3a9";c.strokeText(name,x+11,y+1);c.fillStyle="#51452f";c.fillText(name,x+11,y+1)});
 c.restore();
}
function drawWorld(){m.clearRect(0,0,map.width,map.height);drawTerrain();if(selected){const a=regions[selected].area;const [x1,y1]=project(a[0],a[1]),[x2,y2]=project(a[2],a[3]);m.strokeStyle="#f0c96f";m.lineWidth=3;m.setLineDash([7,5]);m.strokeRect(x1,y2,x2-x1,y1-y2);m.setLineDash([])}}
function resize(){dpr=Math.min(devicePixelRatio||1,2);vw=innerWidth;vh=innerHeight;canvas.width=Math.round(vw*dpr);canvas.height=Math.round(vh*dpr);ctx.imageSmoothingEnabled=false;base=Math.max(vw/map.width,vh/map.height);if(!initialized){scale=base;ox=(vw-map.width*scale)/2;oy=(vh-map.height*scale)/2;initialized=true}else scale=Math.max(scale,base);clamp();render()}
function clamp(){const w=map.width*scale,h=map.height*scale;if(w<=vw)ox=(vw-w)/2;else ox=Math.min(0,Math.max(vw-w,ox));if(h<=vh)oy=(vh-h)/2;else oy=Math.min(0,Math.max(vh-h,oy))}
function render(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,vw,vh);ctx.fillStyle="#477d89";ctx.fillRect(0,0,vw,vh);ctx.imageSmoothingEnabled=false;ctx.drawImage(map,ox,oy,map.width*scale,map.height*scale);drawMapLabels()}
function zoomAt(factor,x=vw/2,y=vh/2){const old=scale;scale=Math.max(base*.62,Math.min(base*4.6,scale*factor));ox=x-(x-ox)*scale/old;oy=y-(y-oy)*scale/old;clamp();render()}
function drawRuler(c,key){const g=c.getContext("2d");g.imageSmoothingEnabled=false;g.clearRect(0,0,52,58);const pal={egypt:["#b99a66","#382b27","#b97550","#a64e35","#e0b65d"],mesopotamia:["#9a9a78","#292c29","#a96c4e","#52756b","#d2ad67"],levant:["#a8a17b","#352c27","#b87955","#8b6040","#d6bb82"],anatolia:["#8e9a7b","#302b25","#b77954","#65724d","#c9a35c"],cyprus:["#8ba6a0","#302925","#bd805b","#4e7780","#dfbd78"]}[key];const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R(0,0,52,58,pal[0]);for(let i=0;i<9;i++)R(i*7%52,8+i*11%42,4,2,"#d3c394");R(4,40,44,18,pal[1]);R(8,42,36,16,pal[3]);R(16,15,20,23,pal[1]);R(17,16,18,21,pal[2]);R(18,8,16,10,pal[1]);R(16,13,4,9,pal[1]);R(32,13,4,9,pal[1]);R(19,22,4,2,"#f2dfb6");R(30,22,4,2,"#f2dfb6");R(21,22,2,2,"#292b27");R(31,22,2,2,"#292b27");R(21,30,11,3,pal[1]);R(22,34,8,2,pal[4]);R(20,10,3,6,pal[4]);R(29,10,3,6,pal[4]);}
function showPanel(key){selected=key;const d=regions[key];drawWorld();render();document.getElementById("selection-panel").classList.remove("hidden");document.getElementById("selection-panel").classList.remove("collapsed");document.getElementById("open-panel").classList.add("hidden");const pc=document.getElementById("panel-content");pc.innerHTML='<div class="ruler-card"><div id="ruler-pixel" class="portrait-canvas"></div><div class="ruler-info"><div class="kicker">CURRENT RULER</div><h2>'+d.ruler+'</h2><p>'+d.title+'</p></div></div><h2 class="region-title">'+d.name+'</h2><p class="region-subtitle">'+d.subtitle+'</p><p class="nation-desc">'+d.desc+'</p><div class="culture-religion"><button class="identity-card" data-kind="culture"><span class="identity-icon">'+d.cultureIcon+'</span><small>CULTURE</small><strong>'+d.culture+'</strong></button><button class="identity-card" data-kind="religion"><span class="identity-icon">'+d.religionIcon+'</span><small>RELIGION</small><strong>'+d.religion+'</strong></button></div><div id="identity-detail" class="identity-detail"></div><button class="select-nation" id="select-nation">SELECT THIS STARTING PLACE</button>';
 pc.querySelectorAll(".identity-card").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.kind;const box=pc.querySelector("#identity-detail");pc.querySelectorAll(".identity-card").forEach(x=>x.classList.toggle("active",x===b));box.classList.toggle("open",box.dataset.kind!==k);box.dataset.kind=box.dataset.kind===k?"":k;box.textContent=box.dataset.kind?(k==="culture"?d.cultureText:d.religionText):""}));
 pc.querySelector("#select-nation").addEventListener("click",()=>openRulerScreen(key));document.getElementById("ruler-pixel").innerHTML=portraitMarkup(key);paintSpriteCanvases()}

const heirs={egypt:{name:"Prince Seneb",age:18,relation:"Designated heir"},mesopotamia:{name:"Prince Amar-Sin",age:16,relation:"Royal heir"},levant:{name:"Yahmil",age:21,relation:"Chosen successor"},anatolia:{name:"Tudhaliya",age:19,relation:"Royal heir"},cyprus:{name:"Aplu's nephew",age:24,relation:"Community successor"}};
const rulerScreen=document.getElementById("ruler-screen"),creatorScreen=document.getElementById("creator-screen");
let creatorState={god:false,skin:"#9a6548",hair:"#211b18",style:"wavy",beard:"short",height:50,muscle:45,personality:[],genetic:[]};
const bronzeSpriteAtlas=new Image();
bronzeSpriteAtlas.src="assets/bronze-character-atlas.png?v=20261216c";
bronzeSpriteAtlas.onload=paintSpriteCanvases;bronzeSpriteAtlas.onerror=()=>console.error("Character sprite atlas failed to load:",bronzeSpriteAtlas.src);
function paintSpriteCanvases(){
 if(!bronzeSpriteAtlas.complete||!bronzeSpriteAtlas.naturalWidth)return;
 document.querySelectorAll("canvas.pixel-sprite").forEach(c=>{
  const index=Math.max(0,Math.min(5,Number(c.dataset.spriteIndex)||0));
  const g=c.getContext("2d");g.imageSmoothingEnabled=false;g.clearRect(0,0,c.width,c.height);
  g.drawImage(bronzeSpriteAtlas,(index%3)*48,Math.floor(index/3)*96,48,96,0,0,c.width,c.height);
 });
}
function portraitMarkup(key,small=false){
 const indices={egypt:0,mesopotamia:1,levant:2,anatolia:3,cyprus:4};
 const index=((indices[key]??0)+(small?1:0))%6;
 return '<canvas class="portrait-canvas pixel-sprite '+(small?'portrait-small':'')+'" data-sprite-index="'+index+'" width="96" height="192" aria-label="Bronze Age character portrait"></canvas>';
}
function openRulerScreen(key){const d=regions[key],h=heirs[key];document.getElementById("ruler-screen-title").textContent=d.ruler;document.getElementById("ruler-screen-subtitle").textContent=d.title+" · "+d.name;document.getElementById("ruler-screen-portrait").innerHTML=portraitMarkup(key);document.getElementById("heir-portrait").innerHTML=portraitMarkup(key,true);paintSpriteCanvases();document.getElementById("heir-name").textContent=h.name;document.getElementById("heir-meta").textContent=h.relation+" · Age "+h.age;document.getElementById("ruler-culture").textContent=d.culture;document.getElementById("ruler-faith").textContent=d.religion;rulerScreen.dataset.region=key;world.classList.add("hidden");rulerScreen.classList.remove("hidden");}
document.getElementById("ruler-back").addEventListener("click",()=>{rulerScreen.classList.add("hidden");world.classList.remove("hidden")});
document.getElementById("play-ruler").addEventListener("click",()=>showToast("PLAYING AS THE CURRENT RULER WILL BE ADDED IN A FUTURE UPDATE"));
document.getElementById("create-ruler").addEventListener("click",()=>openCreator(rulerScreen.dataset.region));
function showToast(message){const t=document.getElementById("toast");t.textContent=message;t.classList.add("visible");}
function openCreator(key){creatorScreen.dataset.region=key;creatorScreen.classList.remove("hidden");rulerScreen.classList.add("hidden");creatorState={god:false,skin:"#9a6548",hair:"#211b18",style:"wavy",beard:"short",height:50,muscle:45,personality:[],genetic:[]};document.getElementById("creator-god").checked=false;document.getElementById("character-name").value="";document.getElementById("skin-tone").value=creatorState.skin;document.getElementById("hair-color").value=creatorState.hair;document.getElementById("hair-style").value="wavy";document.getElementById("facial-hair").value="short";document.getElementById("height-range").value=50;document.getElementById("muscle-range").value=45;document.getElementById("character-culture").value=regions[key].culture;document.getElementById("character-religion").value=regions[key].religion;document.querySelectorAll(".trait-option input").forEach(x=>x.checked=false);document.getElementById("god-note").textContent="Standard creation: choose up to 3 personality traits and 2 genetic traits.";updateCharacterPreview();}
let characterBlink=false;
function renderCharacterSvg(opts={}){
 const skin=opts.skin||"#9a6548",hair=opts.hair||"#29201b",style=opts.style||"wavy",beard=opts.beard||"short",muscle=Number(opts.muscle??48),s=0.88+muscle/650,j=0.95+muscle/1600;
 const hairTop={
  wavy:'<path d="M57 86 Q49 67 60 48 Q69 31 91 32 Q115 29 130 47 Q140 61 131 86 Q123 78 118 67 Q105 76 94 70 Q79 78 66 69Z"/>',
  curly:'<path d="M55 86 Q44 74 51 58 Q46 44 61 40 Q63 25 80 32 Q91 20 103 31 Q119 23 125 39 Q143 42 137 62 Q143 76 130 88 L123 73 Q111 78 103 69 Q90 79 78 69 Q66 78 60 91Z"/>',
  cropped:'<path d="M58 83 Q51 62 63 46 Q75 32 95 34 Q117 31 129 48 Q137 64 130 82 Q117 72 105 70 Q87 74 73 69Z"/>',
  long:'<path d="M56 82 Q49 62 60 46 Q72 30 94 32 Q118 30 131 48 Q139 64 132 84 L135 177 Q128 184 121 175 L119 91 Q94 78 68 91 L66 176 Q58 183 52 175Z"/>',
  braids:'<path d="M57 84 Q48 61 62 45 Q74 30 94 32 Q117 30 130 47 Q139 64 130 85 Q118 77 111 68 Q94 76 78 68 Q66 77 57 84Z"/><path d="M58 76 Q47 99 56 145 M130 76 Q141 99 132 145" fill="none" stroke-width="8" stroke-linecap="round"/><path d="M54 106 l8 5 M132 106 l-8 5 M54 126 l8 5 M132 126 l-8 5" fill="none" stroke="#9a754b" stroke-width="2"/>',
  tied:'<path d="M57 84 Q49 62 62 46 Q75 30 94 32 Q118 30 130 48 Q138 64 130 83 Q115 73 105 67 Q89 77 74 68Z"/><path d="M124 47 Q145 39 148 57 Q146 72 132 76 L124 68Z"/>'
 }[style]||'<path d="M57 84 Q49 67 60 48 Q69 31 91 32 Q115 29 130 47 Q140 61 131 86 Q123 78 118 67 Q105 76 94 70 Q79 78 66 69Z"/>';
 const beardShape=beard==="none"?"":beard==="mustache"
  ?'<path d="M75 135 Q82 128 91 135 Q94 138 97 135 Q106 128 114 135 Q108 144 97 141 Q94 139 91 141 Q81 144 75 135Z"/>'
  :beard==="goatee"
  ?'<path d="M84 151 Q94 156 104 151 L102 166 Q94 173 86 166Z"/>'
  :'<path d="M62 135 Q70 147 81 148 Q87 147 94 150 Q101 147 107 148 Q119 147 126 135 L123 155 Q117 168 106 171 L94 174 L82 171 Q69 166 65 155Z"/>';
 const eyes=opts.blink
  ?'<path d="M72 108 Q81 111 89 108 M100 108 Q108 111 117 108" stroke="#34241c" stroke-width="3" fill="none" stroke-linecap="round"/>'
  :'<g class="eyes-open"><ellipse cx="81" cy="107" rx="4.2" ry="4.8" fill="#211a16"/><ellipse cx="109" cy="107" rx="4.2" ry="4.8" fill="#211a16"/><circle cx="82" cy="105.5" r="1.3" fill="#f2dfbf"/><circle cx="110" cy="105.5" r="1.3" fill="#f2dfbf"/></g><g class="eyes-closed"><path d="M72 108 Q81 111 89 108 M100 108 Q109 111 117 108" stroke="#34241c" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
 const upper=muscle>62?'<path d="M60 208 Q77 197 93 208 Q96 218 93 231 M95 208 Q111 197 128 208 Q131 218 128 231 M66 251 Q94 263 122 251" fill="none" stroke="#654a34" stroke-width="2.2" opacity=".7"/>':'<path d="M72 224 Q94 233 116 224" fill="none" stroke="#654a34" stroke-width="1.6" opacity=".55"/>';
 const viewBox=opts.portrait?"0 0 188 348":"0 0 188 470";
 return '<svg class="portrait-art" viewBox="'+viewBox+'" role="img" aria-label="Bronze Age character" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><defs><linearGradient id="cs" x1="0" x2="1"><stop stop-color="#69442f"/><stop offset=".5" stop-color="'+skin+'"/><stop offset="1" stop-color="#70472f"/></linearGradient><linearGradient id="ch" x1="0" x2="1"><stop stop-color="#100d0b"/><stop offset=".5" stop-color="'+hair+'"/><stop offset="1" stop-color="#17110e"/></linearGradient><linearGradient id="cc" x1="0" x2="1"><stop stop-color="#51452f"/><stop offset=".5" stop-color="'+(opts.cloth||"#a58a59")+'"/><stop offset="1" stop-color="#4b4030"/></linearGradient></defs>'+
 '<ellipse cx="94" cy="457" rx="48" ry="7" fill="#1b2a22" opacity=".32"/>'+
 '<g transform="translate(94 0) scale('+s+' 1) translate(-94 0)"><path d="M72 300 Q64 337 67 375 L63 441 Q78 449 91 441 L94 369 L98 441 Q112 449 126 441 L121 375 Q125 337 116 300Z" fill="url(#cs)" stroke="#493326" stroke-width="2.5"/><path d="M63 434 Q78 429 91 440 L92 456 L55 456 Q54 447 63 434Z M98 440 Q112 429 126 434 L137 456 L98 456Z" fill="#8b704b" stroke="#403729" stroke-width="2"/></g>'+
 '<path d="M83 137 L105 137 L111 164 Q94 175 77 164Z" fill="url(#cs)" stroke="#4e3628" stroke-width="2"/>'+
 '<g transform="translate(94 220) scale('+s+' 1) translate(-94 -220)"><path d="M49 165 Q94 135 139 165 L132 305 Q94 324 56 305Z" fill="url(#cc)" stroke="#413b2d" stroke-width="3"/><path d="M58 176 Q94 198 130 176 M94 184 L94 303 M57 242 Q94 254 131 242" fill="none" stroke="#d0ae73" stroke-width="2.5" opacity=".72"/>'+upper+'<path d="M48 169 Q35 195 39 246 L45 310 Q55 320 65 309 L67 225 Q72 190 68 171Z M140 169 Q153 195 149 246 L143 310 Q133 320 123 309 L121 225 Q116 190 120 171Z" fill="url(#cs)" stroke="#503829" stroke-width="2.5"/><path d="M45 299 Q55 296 65 306 L63 329 Q52 338 43 327Z M123 306 Q133 296 143 299 L145 327 Q136 338 125 329Z" fill="url(#cs)" stroke="#503829" stroke-width="2"/></g>'+
 '<path d="M59 302 Q94 316 129 302 L124 327 Q94 340 64 327Z" fill="#795a39" stroke="#403729" stroke-width="2"/><rect x="85" y="307" width="18" height="19" rx="3" fill="#c39b5a" stroke="#5d472f" stroke-width="2"/>'+
 '<g transform="translate(94 91) scale(1 '+j+') translate(-94 -91)"><path d="M60 67 Q55 42 75 36 Q94 27 113 36 Q134 45 128 79 L125 122 Q119 146 94 151 Q69 146 63 122Z" fill="url(#cs)" stroke="#523728" stroke-width="2.5"/><path d="M59 91 Q50 76 57 58 Q52 44 67 39 Q75 29 88 35 Q101 26 113 37 Q130 33 134 53 Q142 68 130 91 L126 75 Q113 80 104 69 Q92 77 78 69 Q67 79 59 91Z" fill="url(#ch)" stroke="#17120f" stroke-width="2.5"/>'+hairTop+
 '<path d="M67 61 Q76 47 87 44 M98 42 Q112 41 121 55 M62 73 Q67 65 73 62" fill="none" stroke="#a17a50" stroke-width="2" opacity=".78"/>'+
 '<path d="M68 98 Q79 91 89 97 M99 97 Q109 91 120 98" fill="none" stroke="#493126" stroke-width="3" stroke-linecap="square"/>'+eyes+
 '<path d="M94 111 L90 128 L96 131" fill="none" stroke="#744a36" stroke-width="2.5"/><path d="M86 139 Q94 142 102 139" fill="none" stroke="#552e28" stroke-width="2.8" stroke-linecap="square"/><g fill="url(#ch)" stroke="#17120f" stroke-width="1.2">'+beardShape+'</g><path d="M86 139 Q94 142 102 139" fill="none" stroke="#552e28" stroke-width="2.6" stroke-linecap="square"/></g>'+
 '<path d="M53 168 Q94 188 135 168" fill="none" stroke="#d2b273" stroke-width="3"/><path d="M75 338 Q94 347 113 338" fill="none" stroke="#d2b273" stroke-width="2"/><path d="M78 348 L110 348" stroke="#473d2d" stroke-width="2"/></svg>';
}
function updateCharacterPreview(){const c=document.getElementById("character-preview");if(!c)return;const styles={wavy:0,cropped:1,curly:2,long:4,braids:5,tied:3};const index=styles[creatorState.style]??0;c.innerHTML='<canvas class="pixel-sprite fullbody-sprite" data-sprite-index="'+index+'" width="144" height="288" aria-label="Full-body pixel-art character"></canvas>';paintSpriteCanvases();}
document.getElementById("creator-back").addEventListener("click",()=>{creatorScreen.classList.add("hidden");rulerScreen.classList.remove("hidden")});
document.getElementById("creator-god").addEventListener("change",e=>{creatorState.god=e.target.checked;document.getElementById("god-note").textContent=creatorState.god?"God Mode: trait limits lifted for this prototype. Advanced powers will arrive later.":"Standard creation: choose up to 3 personality traits and 2 genetic traits.";document.querySelectorAll(".trait-option input").forEach(x=>x.disabled=false);});
["skin-tone","hair-color","hair-style","facial-hair"].forEach(id=>document.getElementById(id).addEventListener("input",e=>{const v=e.target.value;if(id==="skin-tone")creatorState.skin=v;if(id==="hair-color")creatorState.hair=v;if(id==="hair-style")creatorState.style=v;if(id==="facial-hair")creatorState.beard=v;updateCharacterPreview()}));
document.getElementById("height-range").addEventListener("input",e=>{creatorState.height=+e.target.value;document.getElementById("height-value").textContent=creatorState.height+"%";});
document.getElementById("muscle-range").addEventListener("input",e=>{creatorState.muscle=+e.target.value;document.getElementById("muscle-value").textContent=creatorState.muscle+"%";updateCharacterPreview();});
document.querySelectorAll(".trait-option input").forEach(input=>input.addEventListener("change",()=>{const group=input.dataset.group,chosen=[...document.querySelectorAll('.trait-option input[data-group="'+group+'"]:checked')];const limit=group==="personality"?3:2;if(!creatorState.god&&chosen.length>limit){input.checked=false;showToast("You can select up to "+limit+" "+group+" traits.");return;}creatorState[group]=chosen.map(x=>x.value);}));
document.getElementById("save-character").addEventListener("click",()=>{const name=document.getElementById("character-name").value.trim()||"Your Character";const summary=[...creatorState.personality,...creatorState.genetic].join(", ")||"No traits selected";creatorScreen.classList.add("hidden");showToast(name.toUpperCase()+" CREATED · "+summary.toUpperCase());world.classList.remove("hidden");});
let blinkTimer;function startBlink(){clearInterval(blinkTimer);blinkTimer=setInterval(()=>{if(creatorScreen.classList.contains("hidden"))return;characterBlink=true;updateCharacterPreview();setTimeout(()=>{characterBlink=false;if(!creatorScreen.classList.contains("hidden"))updateCharacterPreview()},145)},3200+Math.random()*1600)}startBlink();
function mapPoint(x,y){const px=(x-ox)/scale,py=(y-oy)/scale;return{lon:geo.bbox[0]+px/map.width*(geo.bbox[2]-geo.bbox[0]),lat:geo.bbox[3]-py/map.height*(geo.bbox[3]-geo.bbox[1])}}
function regionAt(p){for(const k of ["cyprus","egypt","levant","mesopotamia","anatolia"]){const a=regions[k].area;if(p.lon>=a[0]&&p.lon<=a[2]&&p.lat>=a[1]&&p.lat<=a[3])return k}return null}
document.getElementById("start-game").addEventListener("click",()=>{title.classList.add("hidden");world.classList.remove("hidden");resize();document.getElementById("toast").classList.remove("visible")});
document.getElementById("back-menu").addEventListener("click",()=>{world.classList.add("hidden");title.classList.remove("hidden")});
document.getElementById("close-panel").addEventListener("click",()=>{document.getElementById("selection-panel").classList.add("collapsed");document.getElementById("open-panel").classList.remove("hidden")});
document.getElementById("open-panel").addEventListener("click",()=>{document.getElementById("selection-panel").classList.remove("collapsed");document.getElementById("open-panel").classList.add("hidden")});
document.getElementById("zoom-in").addEventListener("click",()=>zoomAt(1.25));document.getElementById("zoom-out").addEventListener("click",()=>zoomAt(.8));document.getElementById("recenter").addEventListener("click",()=>{scale=base;ox=(vw-map.width*scale)/2;oy=(vh-map.height*scale)/2;clamp();render()});
let active=new Map(),drag=null,lastPinch=0;
canvas.addEventListener("pointerdown",e=>{canvas.setPointerCapture(e.pointerId);active.set(e.pointerId,{x:e.clientX,y:e.clientY});if(active.size===1){drag={x:e.clientX,y:e.clientY,ox,oy,moved:false};canvas.classList.add("dragging")}else if(active.size===2){drag=null;const a=[...active.values()];lastPinch=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}});
canvas.addEventListener("pointermove",e=>{if(!active.has(e.pointerId))return;active.set(e.pointerId,{x:e.clientX,y:e.clientY});if(active.size===2){const a=[...active.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),mid={x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2};if(lastPinch)zoomAt(d/lastPinch,mid.x,mid.y);lastPinch=d}else if(active.size===1&&drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;if(drag.moved){ox=drag.ox+dx;oy=drag.oy+dy;clamp();render()}}});
function endPointer(e){const n=active.size;active.delete(e.pointerId);if(n===1&&drag&&!drag.moved){const k=regionAt(mapPoint(e.clientX,e.clientY));if(k)showPanel(k)}if(active.size<2)lastPinch=0;if(!active.size){drag=null;canvas.classList.remove("dragging")}else if(active.size===1){const p=[...active.values()][0];drag={x:p.x,y:p.y,ox,oy,moved:true}}}
canvas.addEventListener("pointerup",endPointer);canvas.addEventListener("pointercancel",endPointer);canvas.addEventListener("wheel",e=>{e.preventDefault();zoomAt(e.deltaY<0?1.12:.89,e.clientX,e.clientY)},{passive:false});
window.addEventListener("resize",()=>{if(!world.classList.contains("hidden"))resize()});
function drawTitle(){const c=document.getElementById("title-canvas").getContext("2d");c.imageSmoothingEnabled=false;const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};R(0,0,320,180,"#477b79");R(0,0,320,70,"#c98f62");for(let i=0;i<320;i+=8){R(i,68+(i%5)*2,8,4,"#d6a875")}R(0,110,320,70,"#8d8059");for(let i=0;i<18;i++){const x=i*19;R(x,100+(i%4)*5,16,7,"#b9a16f");R(x+3,92+(i%4)*5,9,8,"#d2bd8c")}R(0,150,320,30,"#416b51");for(let i=0;i<35;i++){const x=(i*37)%320,y=138+(i*17)%40;R(x,y,3,7,"#31513e");R(x-3,y-4,9,6,"#5e794b")}R(229,86,43,49,"#a77a4d");R(220,78,59,9,"#c29a5c");R(235,66,29,12,"#d0a96b");R(247,51,3,15,"#574b39")}
drawTitle();drawWorld();
