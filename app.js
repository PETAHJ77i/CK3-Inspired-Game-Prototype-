const title=document.getElementById("title-screen"),world=document.getElementById("world-screen"),canvas=document.getElementById("world-map"),ctx=canvas.getContext("2d");
const map=document.createElement("canvas");map.width=960;map.height=720;const m=map.getContext("2d");m.imageSmoothingEnabled=false;
let vw=0,vh=0,dpr=1,scale=1,base=1,ox=0,oy=0,selected=null,pointers=new Map(),gesture=null,detailOpen="",initialized=false;
const regions={
 egypt:{name:"Egypt",subtitle:"THE NILE VALLEY",ruler:"King Mentuhotep",title:"Ruler of Upper and Lower Egypt",culture:"Egyptian",cultureIcon:"𓂀",cultureText:"A shared language and artistic tradition shaped by the Nile, with regional identities and long-established customs.",religion:"Egyptian temple traditions",religionIcon:"☥",religionText:"A diverse religious world centered on many gods, local cults, temples, and royal religious duties.",desc:"The Nile valley forms a narrow ribbon of fertile land through the desert. Egypt is in the Middle Kingdom period.",color:"#b88a50",poly:[[132,211],[165,215],[180,251],[182,305],[178,362],[170,426],[151,425],[160,365],[164,310],[154,268]]},
 mesopotamia:{name:"Mesopotamia",subtitle:"THE TIGRIS & EUPHRATES",ruler:"King Ibbi-Sin",title:"A ruler of the southern city-states",culture:"Sumerian & Akkadian traditions",cultureIcon:"𒀭",cultureText:"Cities of southern Mesopotamia shared cuneiform traditions while using different languages and maintaining strong local identities.",religion:"Mesopotamian city cults",religionIcon:"✦",religionText:"City gods, temple institutions, and shared stories shaped religious life; worship varied from city to city.",desc:"The broad plains between the Tigris and Euphrates supported dense cities, irrigation, and powerful local rulers. Political control was shifting around 2000 BC.",color:"#a67c4c",poly:[[342,130],[385,120],[424,140],[447,181],[450,223],[431,260],[398,273],[374,248],[356,216],[340,180]]},
 levant:{name:"The Levant",subtitle:"EASTERN MEDITERRANEAN",ruler:"Chief Abdi-Heba",title:"A local ruler of the coastal hills",culture:"Levantine city cultures",cultureIcon:"✥",cultureText:"A network of towns, ports, and inland communities connected by trade, shared customs, and local languages.",religion:"Local West Semitic traditions",religionIcon:"☼",religionText:"Communities honored local deities and household traditions. Religious practice varied between cities and regions.",desc:"A corridor of coastal towns, inland valleys, and trade routes linking Egypt with Anatolia and Mesopotamia.",color:"#9e895a",poly:[[204,145],[247,155],[273,190],[270,226],[247,255],[219,246],[202,216],[194,183]]},
 anatolia:{name:"Anatolia",subtitle:"THE ANATOLIAN PLATEAU",ruler:"King Pithana",title:"A fictional local highland ruler",culture:"Anatolian communities",cultureIcon:"✧",cultureText:"The peninsula held many communities with distinct languages and traditions. Later Hittite political power had not yet taken shape as a major empire.",religion:"Local Anatolian traditions",religionIcon:"☀",religionText:"Religious life varied across settlements and regions, with local deities, sacred places, and ritual traditions.",desc:"A highland world of mountain passes, river valleys, farming settlements, and emerging trade networks.",color:"#9b936b",poly:[[112,55],[175,30],[255,34],[330,58],[374,95],[355,136],[319,158],[269,160],[225,142],[178,120],[138,94]]},
 cyprus:{name:"Cyprus",subtitle:"ISLAND OF COPPER & SEA ROUTES",ruler:"Elder Aplu",title:"A fictional community leader",culture:"Cypriot island communities",cultureIcon:"◈",cultureText:"Island settlements were connected to Anatolia and the Levant through seafaring, exchange, and copper working.",religion:"Local island traditions",religionIcon:"✺",religionText:"The details of religious practice are uncertain; local ritual traditions likely varied between communities.",desc:"A distinct island in the eastern Mediterranean, south of Anatolia and west of the Levant, with important copper resources and maritime connections.",color:"#a88d5c",poly:[[237,157],[246,151],[263,151],[278,156],[282,163],[270,169],[252,169],[239,165]]}
};
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x|0,y|0,w|0,h|0)}
function poly(c,p,col){c.fillStyle=col;c.beginPath();p.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.fill()}
function line(c,pts,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.lineJoin="round";c.lineCap="round";c.beginPath();pts.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.stroke()}
function label(s,x,y,size=8,col="#514a35"){m.fillStyle=col;m.font="bold "+size+"px monospace";m.textAlign="center";m.fillText(s,x,y)}
function drawWorld(){
 const c=m;c.clearRect(0,0,960,720);rect(c,0,0,960,720,"#477f91");c.save();c.translate(160,120);rect(c,0,0,640,480,"#6b9ca2");
 // Geographic reconstruction, north at top: Anatolia north, Levant west,
 // Mesopotamia inland, Egypt southwest, Arabian Peninsula south.
 poly(c,[[0,0],[640,0],[640,260],[616,273],[602,292],[580,303],[563,328],[545,350],[521,372],[498,392],[474,410],[450,427],[426,441],[402,450],[374,458],[350,470],[326,480],[0,480]],"#d9c99b");
 // North African coast and Nile delta.
 poly(c,[[0,190],[42,194],[80,199],[112,205],[142,211],[164,216],[184,220],[194,235],[185,250],[168,258],[153,260],[139,252],[121,247],[100,241],[78,236],[50,231],[24,226],[0,222]],"#d9c99b");
 poly(c,[[171,252],[188,250],[204,261],[213,278],[205,293],[191,285],[181,270]],"#d9c99b");
 // Anatolia and its Aegean-facing peninsula.
 poly(c,[[92,0],[410,0],[424,26],[406,47],[390,68],[371,84],[357,105],[341,126],[317,145],[293,158],[269,165],[242,160],[220,149],[196,145],[176,132],[157,117],[139,103],[119,84],[103,63],[91,39]],"#cbb98a");
 poly(c,[[90,0],[133,0],[142,20],[132,39],[120,56],[108,72],[96,87],[83,101],[68,110],[53,107],[47,95],[60,79],[69,59],[77,37]],"#cbb98a");
 // Levant and inland Syrian plateau.
 poly(c,[[185,145],[213,139],[236,148],[254,166],[267,188],[272,212],[262,234],[247,251],[226,257],[208,246],[198,226],[191,202],[184,178]],"#d9c99b");
 // Mesopotamian plain, northern Iraq, Zagros foothills and Iranian plateau.
 poly(c,[[334,120],[376,105],[420,104],[461,116],[485,140],[495,169],[486,197],[470,223],[453,248],[431,264],[408,259],[389,241],[376,220],[358,199],[344,176],[333,151]],"#d9c99b");
 poly(c,[[470,0],[640,0],[640,260],[613,273],[588,258],[566,240],[545,216],[526,190],[512,166],[496,144],[480,119],[464,94],[451,68]],"#c9b78b");
 // Arabia is a peninsula below Mesopotamia, bounded by the Red Sea and Persian Gulf.
 poly(c,[[208,258],[229,246],[256,249],[282,257],[309,269],[337,275],[365,282],[392,291],[419,300],[444,309],[468,316],[488,329],[501,350],[494,375],[478,398],[458,421],[435,444],[411,465],[388,480],[268,480],[254,457],[245,431],[235,404],[225,376],[216,349],[207,322],[199,294]],"#d2bd8d");
 poly(c,[[258,223],[291,214],[324,220],[350,235],[373,254],[390,276],[368,289],[340,282],[312,272],[286,261],[264,247]],"#cdb787");
 // Black Sea, Caspian Sea, Mediterranean, Red Sea, Persian Gulf, Gulf of Oman.
 poly(c,[[104,0],[278,0],[300,13],[287,30],[261,39],[238,34],[217,24],[195,34],[172,27],[153,14],[130,20]],"#6b9ca2");
 poly(c,[[280,0],[424,0],[442,16],[431,34],[408,42],[381,36],[358,25],[331,22],[307,14]],"#6b9ca2");
 poly(c,[[550,0],[640,0],[640,153],[622,159],[601,149],[588,129],[575,109],[562,85],[550,60],[543,35]],"#6b9ca2");
 poly(c,[[0,90],[34,100],[58,115],[82,131],[105,146],[127,159],[149,171],[170,181],[190,192],[207,207],[218,222],[211,237],[194,236],[181,222],[163,212],[143,202],[122,190],[101,177],[80,163],[59,148],[38,133],[18,119],[0,110]],"#477f91");
 poly(c,[[186,247],[197,251],[207,267],[216,291],[224,319],[233,348],[243,379],[251,411],[256,445],[251,480],[237,480],[236,448],[228,417],[220,385],[211,354],[203,324],[194,295],[183,270]],"#477f91");
 poly(c,[[457,263],[474,261],[490,273],[501,291],[497,309],[484,315],[474,299],[466,283]],"#477f91");
 poly(c,[[488,319],[508,328],[530,347],[552,366],[576,385],[601,405],[628,425],[640,439],[640,480],[602,480],[579,459],[556,438],[534,417],[515,395],[498,371],[483,348]],"#477f91");
 // Taurus, Zagros and Caucasus relief.
 for(let i=0;i<42;i++){let x=128+(i*31)%255,y=58+(i*19)%98;rect(c,x,y,7,3,"#8c805e");rect(c,x+2,y-4,4,4,"#eee0b5");rect(c,x+1,y+3,6,2,"#a69670")}
 for(let i=0;i<35;i++){let x=420+(i*23)%116,y=90+(i*29)%180;rect(c,x,y,7,3,"#8b7958");rect(c,x+2,y-4,4,4,"#e7d7ac");rect(c,x+1,y+3,6,2,"#a39168")}
 for(let i=0;i<18;i++){let x=390+(i*17)%150,y=24+(i*13)%45;rect(c,x,y,7,3,"#8b7958");rect(c,x+2,y-3,4,3,"#e7d7ac")}
 // Nile and delta branches.
 line(c,[[157,216],[148,204],[133,198]],"#397e91",3);line(c,[[157,216],[169,202],[181,195]],"#397e91",3);
 line(c,[[157,216],[160,249],[166,281],[172,314],[176,348],[174,383],[169,420],[168,458]],"#397e91",4);
 // Euphrates west of Tigris; both flow southeast toward the Persian Gulf.
 line(c,[[358,102],[364,126],[358,149],[369,170],[365,191],[378,211],[377,232],[391,250],[393,272],[405,290]],"#397e91",3);
 line(c,[[402,104],[410,126],[408,148],[419,169],[416,190],[430,210],[433,230],[443,249],[447,268],[455,285]],"#397e91",3);
 line(c,[[386,176],[397,187],[407,191],[416,188]],"#5795a0",2);line(c,[[463,193],[452,209],[444,224],[443,240]],"#5795a0",2);
 line(c,[[235,172],[232,190],[239,207],[235,225],[242,240]],"#397e91",2);line(c,[[257,147],[252,163],[258,180],[255,195]],"#5795a0",2);
 // Fertile river corridors stay narrow against the surrounding drylands.
 poly(c,[[148,199],[161,202],[169,221],[174,250],[177,283],[174,317],[169,350],[163,382],[158,417],[151,451],[143,451],[151,414],[156,381],[161,348],[164,315],[163,281],[158,248],[151,222]],"#91aa72");
 poly(c,[[349,119],[364,122],[369,147],[378,169],[384,191],[393,214],[405,238],[417,258],[409,269],[393,248],[381,226],[370,203],[359,179],[350,155]],"#9caf76");
 poly(c,[[394,120],[407,124],[416,148],[424,171],[434,194],[446,219],[454,244],[446,255],[432,232],[422,209],[412,184],[403,159]],"#9caf76");
 for(let i=0;i<100;i++){let x=(i*67+13)%640,y=(i*43+7)%480;if((x>142&&x<190&&y>195)||(x>350&&x<465&&y>115&&y<280))rect(c,x,y,3,2,i%2?"#b8c185":"#789365")}
 for(let i=0;i<90;i++){let x=(i*83+17)%630,y=(i*47+23)%470;if((x<130&&y>240)||(x>250&&y>300)||(x>500&&y>200)){rect(c,x,y,2,5,"#806b45");rect(c,x-2,y-2,6,3,"#82935c")}}
 // Cyprus is a distinct island south of Anatolia, offshore west of the Levant.
 poly(c,[[237,157],[246,151],[263,151],[278,156],[282,163],[270,169],[252,169],[239,165]],"#d8c28f");
 poly(c,[[111,153],[128,151],[141,155],[132,160],[116,159]],"#d8c28f");rect(c,151,163,5,3,"#d8c28f");rect(c,174,174,4,3,"#d8c28f");rect(c,195,182,4,3,"#d8c28f");
 Object.entries(regions).forEach(([key,r])=>{const p=r.poly;c.beginPath();p.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.strokeStyle=selected===key?"#f5d47f":"#85764e";c.lineWidth=selected===key?3:1;c.setLineDash(selected===key?[]:[4,3]);c.stroke();c.setLineDash([]);if(selected===key){c.fillStyle="#f1ca6a33";c.fill()}});
 const towns=[[166,229],[172,248],[370,181],[392,205],[422,217],[244,183],[262,196],[299,224],[324,240]];
 towns.forEach(([x,y])=>{rect(c,x,y,5,5,"#9e5036");rect(c,x+1,y-3,3,3,"#e5d4a1");rect(c,x-2,y+5,9,2,"#72543c")});
 c.restore();
}
function resize(){dpr=Math.min(devicePixelRatio||1,2);vw=innerWidth;vh=innerHeight;canvas.width=Math.round(vw*dpr);canvas.height=Math.round(vh*dpr);ctx.imageSmoothingEnabled=false;base=Math.max(vw/map.width,vh/map.height);if(!initialized){scale=base;ox=(vw-map.width*scale)/2;oy=(vh-map.height*scale)/2;initialized=true}else{scale=Math.max(scale,base)}clamp();render()}
function clamp(){const w=map.width*scale,h=map.height*scale;if(w<=vw)ox=(vw-w)/2;else ox=Math.min(0,Math.max(vw-w,ox));if(h<=vh)oy=(vh-h)/2;else oy=Math.min(0,Math.max(vh-h,oy))}
function render(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,vw,vh);ctx.fillStyle="#5b929b";ctx.fillRect(0,0,vw,vh);ctx.imageSmoothingEnabled=false;ctx.drawImage(map,ox,oy,map.width*scale,map.height*scale);drawMapLabels()}
function drawMapLabels(){
 const labels=[["ANATOLIA",405,205,12],["BLACK SEA",510,136,11],["MEDITERRANEAN SEA",235,285,11],["MESOPOTAMIA",565,328,12],["LEVANT",390,345,11],["EGYPT",315,450,12],["ARABIAN DESERT",520,510,11],["CYPRUS",420,278,10],["NILE",326,495,10],["TIGRIS",598,310,9],["EUPHRATES",535,320,9]];
 ctx.save();ctx.setTransform(dpr*scale,0,0,dpr*scale,dpr*ox,dpr*oy);ctx.textAlign="center";ctx.textBaseline="middle";
 for(const [t,x,y,size] of labels){ctx.font="italic "+size+"px Georgia,serif";ctx.lineWidth=2/scale;ctx.strokeStyle="#eee4bd";ctx.strokeText(t,x,y);ctx.fillStyle="#403d30";ctx.fillText(t,x,y)}ctx.restore();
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
function pointerEnd(e){const was=activePointers.size;activePointers.delete(e.pointerId);if(was===1&&dragStart&&!dragStart.moved){const p=mapPoint(e.clientX,e.clientY);for(const key of ["cyprus","anatolia","levant","mesopotamia","egypt"]){const d=regions[key];if(hit(p,d.poly)){showPanel(key);document.getElementById("selection-panel").classList.remove("collapsed");document.getElementById("open-panel").classList.add("hidden");break}}}if(activePointers.size<2)lastPinch=0;if(activePointers.size===0){dragStart=null;canvas.classList.remove("dragging")}else if(activePointers.size===1){const a=[...activePointers.values()][0];dragStart={x:a.x,y:a.y,ox,oy,moved:true}}}
canvas.addEventListener("pointerup",pointerEnd);canvas.addEventListener("pointercancel",pointerEnd);
canvas.addEventListener("wheel",e=>{e.preventDefault();zoomAt(e.deltaY<0?1.12:.89,e.clientX,e.clientY)},{passive:false});
window.addEventListener("resize",()=>{if(!world.classList.contains("hidden"))resize()});
function drawTitle(){const c=document.getElementById("title-canvas").getContext("2d");c.imageSmoothingEnabled=false;rect(c,0,0,320,180,"#d3a66d");rect(c,0,0,320,72,"#c98e5e");rect(c,0,72,320,108,"#527d78");poly(c,[[0,110],[52,68],[104,105],[158,62],[210,108],[265,70],[320,105],[320,180],[0,180]],"#857c58");rect(c,0,146,320,34,"#3c6951");for(let i=0;i<35;i++){let x=i*37%320,y=138+i*17%40;rect(c,x,y,4,7,"#31513e");rect(c,x-3,y-4,10,6,"#5e794b")}rect(c,228,86,43,49,"#a77a4d");rect(c,220,78,59,9,"#c29a5c");rect(c,235,66,29,12,"#d0a96b");rect(c,247,51,3,15,"#574b39")}
drawTitle();drawWorld();