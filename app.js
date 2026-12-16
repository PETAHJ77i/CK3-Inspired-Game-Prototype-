const title=document.getElementById("title-screen"),world=document.getElementById("world-screen"),canvas=document.getElementById("world-map"),ctx=canvas.getContext("2d");
const map=document.createElement("canvas");map.width=960;map.height=720;const m=map.getContext("2d");m.imageSmoothingEnabled=false;
let vw=0,vh=0,dpr=1,scale=1,base=1,ox=0,oy=0,selected=null,pointers=new Map(),gesture=null,detailOpen="",initialized=false;
const regions={
 egypt:{name:"Egypt",subtitle:"THE NILE VALLEY",ruler:"King Mentuhotep",title:"Ruler of Upper and Lower Egypt",culture:"Egyptian",cultureIcon:"𓂀",cultureText:"A shared language and artistic tradition shaped by the Nile, with regional identities and long-established customs.",religion:"Egyptian temple traditions",religionIcon:"☥",religionText:"A diverse religious world centered on many gods, local cults, temples, and royal religious duties.",desc:"The Nile valley forms a narrow ribbon of fertile land through the desert. Egypt is in the Middle Kingdom period.",color:"#b88a50",poly:[[145,238],[177,238],[192,290],[188,366],[171,430],[146,429],[160,365],[166,307]]},
 mesopotamia:{name:"Mesopotamia",subtitle:"THE TIGRIS & EUPHRATES",ruler:"King Ibbi-Sin",title:"A ruler of the southern city-states",culture:"Sumerian & Akkadian traditions",cultureIcon:"𒀭",cultureText:"Cities of southern Mesopotamia shared cuneiform traditions while using different languages and maintaining strong local identities.",religion:"Mesopotamian city cults",religionIcon:"✦",religionText:"City gods, temple institutions, and shared stories shaped religious life; worship varied from city to city.",desc:"The broad plains between the Tigris and Euphrates supported dense cities, irrigation, and powerful local rulers. Political control was shifting around 2000 BC.",color:"#a67c4c",poly:[[425,174],[478,167],[512,206],[505,272],[470,302],[434,275],[407,229]]},
 levant:{name:"The Levant",subtitle:"EASTERN MEDITERRANEAN",ruler:"Chief Abdi-Heba",title:"A local ruler of the coastal hills",culture:"Levantine city cultures",cultureIcon:"✥",cultureText:"A network of towns, ports, and inland communities connected by trade, shared customs, and local languages.",religion:"Local West Semitic traditions",religionIcon:"☼",religionText:"Communities honored local deities and household traditions. Religious practice varied between cities and regions.",desc:"A corridor of coastal towns, inland valleys, and trade routes linking Egypt with Anatolia and Mesopotamia.",color:"#9e895a",poly:[[300,215],[375,207],[421,250],[404,315],[349,326],[307,284]]},
 anatolia:{name:"Anatolia",subtitle:"THE ANATOLIAN PLATEAU",ruler:"King Pithana",title:"A fictional local highland ruler",culture:"Anatolian communities",cultureIcon:"✧",cultureText:"The peninsula held many communities with distinct languages and traditions. Later Hittite political power had not yet taken shape as a major empire.",religion:"Local Anatolian traditions",religionIcon:"☀",religionText:"Religious life varied across settlements and regions, with local deities, sacred places, and ritual traditions.",desc:"A highland world of mountain passes, river valleys, farming settlements, and emerging trade networks.",color:"#9b936b",poly:[[178,104],[331,87],[385,142],[359,211],[300,215],[240,185],[180,172]]},
 cyprus:{name:"Cyprus",subtitle:"ISLAND OF COPPER & SEA ROUTES",ruler:"Elder Aplu",title:"A fictional community leader",culture:"Cypriot island communities",cultureIcon:"◈",cultureText:"Island settlements were connected to Anatolia and the Levant through seafaring, exchange, and copper working.",religion:"Local island traditions",religionIcon:"✺",religionText:"The details of religious practice are uncertain; local ritual traditions likely varied between communities.",desc:"A distinct island in the eastern Mediterranean, south of Anatolia and west of the Levant, with important copper resources and maritime connections.",color:"#a88d5c",poly:[[240,211],[259,204],[282,208],[291,218],[270,227],[247,224]]}
};
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x|0,y|0,w|0,h|0)}
function poly(c,p,col){c.fillStyle=col;c.beginPath();p.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.fill()}
function line(c,pts,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.lineJoin="round";c.lineCap="round";c.beginPath();pts.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.stroke()}
function label(s,x,y,size=8,col="#514a35"){m.fillStyle=col;m.font="bold "+size+"px monospace";m.textAlign="center";m.fillText(s,x,y)}
function drawWorld(){
 const c=m;c.clearRect(0,0,960,720);rect(c,0,0,960,720,"#5b929b");c.save();c.translate(160,120);rect(c,0,0,640,480,"#6ca5ad");
 // Coastline silhouette of northeast Africa, Arabia, Anatolia and western Asia
 poly(c,[[0,0],[640,0],[640,300],[610,315],[583,305],[560,326],[535,318],[512,350],[480,357],[455,389],[425,405],[393,399],[367,418],[338,402],[312,420],[284,402],[262,381],[238,380],[217,350],[194,337],[180,309],[155,300],[133,276],[115,248],[95,235],[72,220],[50,201],[32,170],[0,157]],"#e8dfa9");
 // Arabian peninsula / desert
 poly(c,[[295,276],[348,263],[397,281],[440,319],[470,380],[450,442],[412,480],[275,480],[253,435],[238,385],[260,341]],"#d5bd87");
 // North African Sahara
 poly(c,[[0,208],[90,222],[125,253],[160,292],[190,340],[222,388],[250,480],[0,480]],"#d9c18b");
 // Anatolian highlands
 poly(c,[[115,78],[168,53],[235,57],[289,75],[343,91],[377,124],[361,170],[327,204],[273,199],[230,178],[178,177],[139,146]],"#b9a879");
 // Zagros and Taurus mountain ridges, tiny pixel clusters
 for(let i=0;i<44;i++){let x=145+(i*37)%240,y=79+(i*23)%113;rect(c,x,y,6,3,"#968765");rect(c,x+2,y-3,3,3,"#cfc08f");rect(c,x+1,y+3,5,2,"#a7956b")}
 for(let i=0;i<28;i++){let x=390+(i*29)%110,y=155+(i*17)%95;rect(c,x,y,6,3,"#9b8b66");rect(c,x+2,y-3,3,3,"#d1c08d")}
 // Mediterranean, Black Sea, Caspian remain blue; create bays/inlets by water overlay
 poly(c,[[0,125],[40,131],[75,142],[100,154],[127,165],[159,175],[190,181],[222,190],[245,204],[273,213],[298,219],[325,223],[348,235],[363,252],[353,267],[331,260],[310,248],[287,241],[265,230],[239,218],[212,210],[184,202],[155,195],[127,188],[100,179],[72,169],[45,159],[0,151]],"#6ca5ad");
 // Aegean and Black Sea
 poly(c,[[100,0],[277,0],[303,18],[287,42],[258,51],[230,44],[207,34],[178,43],[149,34],[126,22]],"#6ca5ad");
 poly(c,[[278,0],[442,0],[469,26],[452,55],[417,66],[382,55],[351,47],[319,31]],"#6ca5ad");
 // Red Sea
 poly(c,[[188,301],[202,313],[216,344],[225,378],[237,416],[246,452],[240,480],[222,480],[220,445],[207,410],[197,375],[185,342]],"#6ca5ad");
 // Persian Gulf
 poly(c,[[442,295],[461,301],[474,323],[469,348],[454,339],[444,318]],"#6ca5ad");
 // Nile delta and river
 poly(c,[[166,240],[153,221],[138,209],[142,202],[159,213],[174,204],[182,211],[168,226]],"#6ca5ad");
 line(c,[[160,214],[171,244],[175,276],[178,312],[171,350],[161,390],[153,435]],"#397e91",3);
 // Euphrates and Tigris
 line(c,[[384,156],[389,177],[401,194],[399,216],[412,237],[413,260],[426,282],[423,302]],"#397e91",3);
 line(c,[[426,153],[419,174],[429,194],[424,214],[437,234],[439,252],[449,274],[451,292]],"#397e91",3);
 // Jordan, Orontes
 line(c,[[325,216],[320,236],[324,253],[320,271],[326,291]],"#397e91",2);
 line(c,[[293,192],[300,208],[296,224],[303,238]],"#397e91",2);
 // Rivers of Anatolia, smaller
 line(c,[[220,135],[240,147],[258,152],[270,168]],"#5795a0",2);
 // Fertile areas with pixel-field textures
 poly(c,[[151,208],[172,211],[186,229],[179,260],[164,250],[145,228]],"#9cb47a");
 poly(c,[[370,177],[402,174],[425,203],[440,243],[424,269],[400,254],[384,222]],"#a5b57a");
 poly(c,[[308,214],[326,214],[344,233],[339,259],[321,253],[308,236]],"#a4b77c");
 for(let i=0;i<95;i++){let x=(i*71+13)%640,y=(i*43+7)%480;if((x<190&&y>205)||(x>365&&x<460&&y>170&&y<290)||(x>300&&x<350&&y>215&&y<265)){rect(c,x,y,3,2,i%2?"#b8c185":"#879e69")}}
 // scrub, oasis, palms
 for(let i=0;i<60;i++){let x=(i*83+17)%630,y=(i*47+23)%470;if((x<250&&y>210)||(x>270&&y>270)){rect(c,x,y,2,5,"#806b45");rect(c,x-2,y-2,6,3,"#82935c")}}
 // island of Cyprus
 poly(c,[[242,213],[257,207],[278,210],[286,217],[269,224],[249,222]],"#d8c28f");
 // Crete and Aegean islands
 poly(c,[[184,211],[204,209],[217,214],[202,219]],"#d8c28f");rect(c,232,220,5,3,"#d8c28f");rect(c,248,228,4,3,"#d8c28f");rect(c,263,236,4,3,"#d8c28f");

 // political/region outlines are intentionally approximate selection zones, not claimed ancient borders
 Object.entries(regions).forEach(([key,r])=>{const p=r.poly;c.beginPath();p.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.strokeStyle=selected===key?"#f5d47f":"#85764e";c.lineWidth=selected===key?3:1;c.setLineDash(selected===key?[]:[4,3]);c.stroke();c.setLineDash([]);if(selected===key){c.fillStyle="#f1ca6a33";c.fill()}});
 // villages as small pixel clusters
 const towns=[[168,238],[181,249],[392,199],[415,225],[322,250],[299,277],[228,150],[268,162],[305,177]];
 towns.forEach(([x,y],i)=>{rect(c,x,y,5,5,"#9e5036");rect(c,x+1,y-3,3,3,"#e5d4a1");rect(c,x-2,y+5,9,2,"#72543c")});
 c.restore();
}
function resize(){dpr=Math.min(devicePixelRatio||1,2);vw=innerWidth;vh=innerHeight;canvas.width=Math.round(vw*dpr);canvas.height=Math.round(vh*dpr);ctx.imageSmoothingEnabled=false;base=Math.max(vw/map.width,vh/map.height);if(!initialized){scale=base;ox=(vw-map.width*scale)/2;oy=(vh-map.height*scale)/2;initialized=true}else{scale=Math.max(scale,base)}clamp();render()}
function clamp(){const w=map.width*scale,h=map.height*scale;if(w<=vw)ox=(vw-w)/2;else ox=Math.min(0,Math.max(vw-w,ox));if(h<=vh)oy=(vh-h)/2;else oy=Math.min(0,Math.max(vh-h,oy))}
function render(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,vw,vh);ctx.fillStyle="#5b929b";ctx.fillRect(0,0,vw,vh);ctx.imageSmoothingEnabled=false;ctx.drawImage(map,ox,oy,map.width*scale,map.height*scale);drawMapLabels()}
function drawMapLabels(){
 const labels=[["ANATOLIA",405,239,12],["BLACK SEA",520,148,11],["MEDITERRANEAN SEA",330,305,11],["MESOPOTAMIA",580,340,12],["LEVANT",481,367,11],["EGYPT",288,439,12],["ARABIAN DESERT",532,508,11],["CYPRUS",425,338,10],["NILE",306,534,10],["TIGRIS",614,370,9],["EUPHRATES",557,390,9]];
 ctx.save();ctx.setTransform(dpr*scale,0,0,dpr*scale,dpr*ox,dpr*oy);ctx.textAlign="center";ctx.textBaseline="middle";
 for(const [t,x,y,size] of labels){ctx.font="italic "+size+"px Georgia,serif";ctx.lineWidth=2/scale;ctx.strokeStyle="#eee4bd";ctx.strokeText(t,x+160,y+120);ctx.fillStyle="#403d30";ctx.fillText(t,x+160,y+120)}ctx.restore();
}
function mapPoint(x,y){return{x:(x-ox)/scale-160,y:(y-oy)/scale-120}}
function hit(p,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if(((a[1]>p.y)!==(b[1]>p.y))&&(p.x<(b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0]))inside=!inside}return inside}
function zoomAt(factor,x=vw/2,y=vh/2){const old=scale;scale=Math.max(base*.56,Math.min(base*4.2,scale*factor));ox=x-(x-ox)*scale/old;oy=y-(y-oy)*scale/old;clamp();render()}
function showPanel(key){selected=key;const d=regions[key];document.getElementById("selection-panel").classList.remove("hidden");drawWorld();render();detailOpen="";const pc=document.getElementById("panel-content");pc.innerHTML='<div class="ruler-card"><canvas id="ruler-pixel" width="52" height="58"></canvas><div class="ruler-info"><div class="kicker">CURRENT RULER</div><h2>'+d.ruler+'</h2><p>'+d.title+'</p></div></div><h2 class="region-title">'+d.name+'</h2><p class="region-subtitle">'+d.subtitle+'</p><p class="nation-desc">'+d.desc+'</p><div class="culture-religion"><button class="identity-card" data-kind="culture"><span class="identity-icon">'+d.cultureIcon+'</span><small>CULTURE</small><strong>'+d.culture+'</strong></button><button class="identity-card" data-kind="religion"><span class="identity-icon">'+d.religionIcon+'</span><small>RELIGION</small><strong>'+d.religion+'</strong></button></div><div id="identity-detail" class="identity-detail"></div><button class="select-nation" id="select-nation">SELECT THIS STARTING PLACE</button>';
 pc.querySelectorAll(".identity-card").forEach(b=>b.addEventListener("click",()=>{const kind=b.dataset.kind;detailOpen=detailOpen===kind?"":kind;pc.querySelectorAll(".identity-card").forEach(x=>x.classList.toggle("active",x.dataset.kind===detailOpen));const box=pc.querySelector("#identity-detail");box.classList.toggle("open",!!detailOpen);box.textContent=detailOpen?(kind==="culture"?d.cultureText:d.religionText):""}));
 pc.querySelector("#select-nation").addEventListener("click",()=>{document.getElementById("toast").textContent=d.name.toUpperCase()+" SELECTED · CHARACTER SETUP COMES NEXT";document.getElementById("toast").classList.add("visible")});
 drawRuler(document.getElementById("ruler-pixel"),key);
}
function drawRuler(c,key){
 const g=c.getContext("2d");g.imageSmoothingEnabled=false;g.clearRect(0,0,52,58);
 const palettes={egypt:{bg:"#b99a66",dark:"#382b27",skin:"#b97550",light:"#e1aa79",hair:"#382b25",cloth:"#a64e35",trim:"#e0b65d",head:"#c04d38"},mesopotamia:{bg:"#9a9a78",dark:"#292c29",skin:"#a96c4e",light:"#d89c70",hair:"#30251f",cloth:"#52756b",trim:"#d2ad67",head:"#3f594d"},levant:{bg:"#a8a17b",dark:"#352c27",skin:"#b87955",light:"#e2ae7d",hair:"#493126",cloth:"#8b6040",trim:"#d6bb82",head:"#a27a49"},anatolia:{bg:"#8e9a7b",dark:"#302b25",skin:"#b77954",light:"#e2ad7b",hair:"#392b25",cloth:"#65724d",trim:"#c9a35c",head:"#bb8d50"},cyprus:{bg:"#8ba6a0",dark:"#302925",skin:"#bd805b",light:"#e9b783",hair:"#483027",cloth:"#4e7780",trim:"#dfbd78",head:"#c39a61"}};
 const p=palettes[key]||palettes.levant;const R=(x,y,w,h,col)=>rect(g,x,y,w,h,col);const P=(pts,col)=>poly(g,pts,col);
 R(0,0,52,58,p.bg);R(0,0,52,5,"#d2bd8c");R(0,5,52,2,"#a48b5f");
 // distant stonework and warm shadow
 for(let i=0;i<7;i++){R((i*13)%52,10+(i%3)*13,5,2,"#c9b487");R((i*17+7)%52,16+(i%4)*9,3,2,"#817e60")}
 R(4,40,44,18,p.dark);P([[8,58],[10,43],[17,38],[35,38],[43,44],[47,58]],p.cloth);R(9,44,5,14,p.dark);R(38,44,5,14,p.dark);
 // tunic and layered collar
 P([[16,37],[36,37],[43,44],[47,58],[5,58],[9,44]],p.cloth);P([[16,40],[24,44],[28,44],[36,40],[40,58],[12,58]],p.trim);P([[19,39],[25,44],[27,44],[33,39],[31,49],[21,49]],"#ead19a");
 R(24,34,7,8,p.skin);R(23,36,9,3,p.dark);
 // ears and face silhouette
 R(13,20,4,8,p.skin);R(35,20,4,8,p.skin);R(16,14,20,24,p.dark);R(17,15,18,22,p.skin);R(18,17,16,17,p.light);R(17,27,3,7,p.skin);R(33,27,3,7,p.skin);
 // brow, eyes and pupils stay clearly visible
 R(18,21,6,2,p.hair);R(29,21,6,2,p.hair);R(19,23,4,2,"#f2dfb6");R(30,23,4,2,"#f2dfb6");R(21,23,2,2,"#292b27");R(31,23,2,2,"#292b27");R(23,27,5,2,p.skin);R(25,26,2,4,"#98583f");R(23,32,7,2,"#704238");R(24,33,5,1,"#f0c08b");
 // hair mass with individual locks and highlights
 P([[15,20],[14,13],[18,8],[24,6],[31,7],[37,12],[38,19],[35,17],[33,13],[29,12],[25,14],[21,12],[18,17]],p.hair);R(17,13,3,5,p.dark);R(21,10,3,4,p.dark);R(25,9,3,3,p.dark);R(30,10,3,4,p.dark);R(34,14,3,5,p.dark);R(17,17,3,3,p.head);R(32,15,3,2,p.head);
 // distinctive headwear and ornament
 if(key==="egypt"){P([[13,15],[13,8],[19,4],[33,4],[39,9],[39,18],[35,16],[33,10],[19,10],[17,17]],p.head);R(14,13,4,5,p.trim);R(35,13,4,5,p.trim);R(23,5,7,2,"#e9c46d");R(25,3,3,3,p.trim)}
 else if(key==="mesopotamia"){P([[14,15],[14,8],[19,5],[32,5],[38,9],[38,14],[34,12],[31,9],[20,9],[18,16]],p.head);R(17,8,19,2,p.trim);R(19,5,3,3,p.trim);R(29,5,3,3,p.trim)}
 else if(key==="anatolia"){P([[15,14],[15,8],[20,4],[31,4],[37,9],[36,15],[32,12],[20,12]],p.head);R(19,5,14,2,p.trim);R(23,2,7,3,p.head)}
 else if(key==="cyprus"){R(15,9,22,4,p.head);R(18,7,16,3,p.trim);R(18,13,3,3,p.hair);R(32,13,3,3,p.hair)}
 else {R(15,9,22,4,p.head);R(18,7,16,2,p.trim);R(18,13,3,3,p.hair);R(32,13,3,3,p.hair)}
 // jewelry, garment seams and woven pattern
 R(15,46,3,2,p.trim);R(34,46,3,2,p.trim);R(24,47,5,2,p.dark);R(25,48,3,3,p.trim);R(10,53,32,1,p.trim);R(18,55,2,2,p.dark);R(32,55,2,2,p.dark);
}
document.getElementById("start-game").addEventListener("click",()=>{title.classList.add("hidden");world.classList.remove("hidden");resize();document.getElementById("toast").classList.remove("visible")});
document.getElementById("back-menu").addEventListener("click",()=>{world.classList.add("hidden");title.classList.remove("hidden")});
document.getElementById("close-panel").addEventListener("click",()=>{document.getElementById("selection-panel").classList.add("collapsed");document.getElementById("open-panel").classList.remove("hidden")});document.getElementById("open-panel").addEventListener("click",()=>{document.getElementById("selection-panel").classList.remove("collapsed");document.getElementById("open-panel").classList.add("hidden")});
document.getElementById("zoom-in").addEventListener("click",()=>zoomAt(1.25));document.getElementById("zoom-out").addEventListener("click",()=>zoomAt(.8));document.getElementById("recenter").addEventListener("click",()=>{scale=base;ox=(vw-map.width*scale)/2;oy=(vh-map.height*scale)/2;clamp();render()});
let activePointers=new Map(),lastPinch=0,dragStart=null;
canvas.addEventListener("pointerdown",e=>{canvas.setPointerCapture(e.pointerId);activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(activePointers.size===1){dragStart={x:e.clientX,y:e.clientY,ox,oy,moved:false};canvas.classList.add("dragging")}else if(activePointers.size===2){dragStart=null;const a=[...activePointers.values()];lastPinch=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}});
canvas.addEventListener("pointermove",e=>{if(!activePointers.has(e.pointerId))return;const prev=activePointers.get(e.pointerId);activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(activePointers.size===2){const a=[...activePointers.values()],dist=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),mid={x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2};if(lastPinch)zoomAt(dist/lastPinch,mid.x,mid.y);lastPinch=dist}else if(activePointers.size===1&&dragStart){const dx=e.clientX-dragStart.x,dy=e.clientY-dragStart.y;if(Math.abs(dx)+Math.abs(dy)>4)dragStart.moved=true;if(dragStart.moved){ox=dragStart.ox+dx;oy=dragStart.oy+dy;clamp();render()}}});
function pointerEnd(e){const was=activePointers.size;activePointers.delete(e.pointerId);if(was===1&&dragStart&&!dragStart.moved){const p=mapPoint(e.clientX,e.clientY);for(const [key,d] of Object.entries(regions)){if(hit(p,d.poly)){showPanel(key);document.getElementById("selection-panel").classList.remove("collapsed");document.getElementById("open-panel").classList.add("hidden");break}}}if(activePointers.size<2)lastPinch=0;if(activePointers.size===0){dragStart=null;canvas.classList.remove("dragging")}else if(activePointers.size===1){const a=[...activePointers.values()][0];dragStart={x:a.x,y:a.y,ox,oy,moved:true}}}
canvas.addEventListener("pointerup",pointerEnd);canvas.addEventListener("pointercancel",pointerEnd);
canvas.addEventListener("wheel",e=>{e.preventDefault();zoomAt(e.deltaY<0?1.12:.89,e.clientX,e.clientY)},{passive:false});
window.addEventListener("resize",()=>{if(!world.classList.contains("hidden"))resize()});
function drawTitle(){const c=document.getElementById("title-canvas").getContext("2d");c.imageSmoothingEnabled=false;rect(c,0,0,320,180,"#d3a66d");rect(c,0,0,320,72,"#c98e5e");rect(c,0,72,320,108,"#527d78");poly(c,[[0,110],[52,68],[104,105],[158,62],[210,108],[265,70],[320,105],[320,180],[0,180]],"#857c58");rect(c,0,146,320,34,"#3c6951");for(let i=0;i<35;i++){let x=i*37%320,y=138+i*17%40;rect(c,x,y,4,7,"#31513e");rect(c,x-3,y-4,10,6,"#5e794b")}rect(c,228,86,43,49,"#a77a4d");rect(c,220,78,59,9,"#c29a5c");rect(c,235,66,29,12,"#d0a96b");rect(c,247,51,3,15,"#574b39")}
drawTitle();drawWorld();