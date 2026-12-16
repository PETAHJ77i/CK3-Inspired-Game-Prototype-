const title=document.getElementById("title-screen");
const mapScreen=document.getElementById("map-screen");
const mapCanvas=document.getElementById("world-map");
const ctx=mapCanvas.getContext("2d");
const titleCanvas=document.getElementById("title-canvas");
const tctx=titleCanvas.getContext("2d");
let zoom=1,panX=0,panY=0,drag=null,selected=null;

function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()}
function pixelText(c,text,x,y,size,color,align="center"){c.fillStyle=color;c.font="bold "+size+"px monospace";c.textAlign=align;c.fillText(text,x,y)}
function drawTitle(){
 const c=tctx;c.clearRect(0,0,320,180);
 rect(c,0,0,320,180,"#d5a66b");rect(c,0,0,320,68,"#c98e5e");
 for(let i=0;i<35;i++){rect(c,(i*47)%320,(i*19)%52,2,2,"#f0c987")}
 rect(c,0,68,320,112,"#527d78");rect(c,0,104,320,76,"#3c6966");
 poly(c,[[0,100],[45,65],[90,95],[135,58],[180,100],[225,68],[275,96],[320,73],[320,140],[0,140]],"#887c58");
 poly(c,[[0,112],[50,82],[100,115],[150,75],[200,114],[250,82],[320,115],[320,155],[0,155]],"#9c9664");
 rect(c,0,145,320,35,"#416b55");
 for(let i=0;i<32;i++){let x=(i*73)%320,y=138+(i*17)%38;rect(c,x,y,5,8,"#314f40");rect(c,x-3,y-4,11,6,"#54744b")}
 // ziggurat
 rect(c,225,85,43,45,"#a77a4d");rect(c,218,78,57,9,"#c29a5c");rect(c,230,68,33,10,"#d0a96b");rect(c,238,58,17,10,"#d0a96b");
 rect(c,246,45,3,13,"#584a37");rect(c,242,43,11,3,"#e1bd77");
 // river glint
 for(let i=0;i<15;i++)rect(c,(i*29)%320,158+(i%3)*4,13,2,"#82aaa0");
}
const regions={
 anatolia:{name:"Anatolia",era:"HIGHLANDS & PLATEAUS",people:"Many communities and competing local powers",desc:"High plateaus, mountain routes, farming communities, and metalworking traditions connected Anatolia to the Aegean and northern Syria. Around 2000 BC, it was not one unified state.",context:"Trade in metals, timber, textiles, and crafted goods linked communities across difficult terrain.",note:"The later Hittite kingdom had not yet emerged as the major power familiar from the second millennium.",points:[[50,25],[230,18],[286,60],[265,118],[175,132],[76,100]]},
 mesopotamia:{name:"Mesopotamia",era:"THE LAND BETWEEN RIVERS",people:"City-states and kingdoms of southern and northern Mesopotamia",desc:"The Tigris and Euphrates supported dense settlements, irrigated fields, cities, temples, and palace institutions. Around 2000 BC, southern Mesopotamia was changing after the Ur III state.",context:"Writing, administration, long-distance trade, and monumental religious institutions shaped urban life.",note:"Political control shifted over time; this was not one unified nation.",points:[[286,60],[390,52],[462,102],[435,182],[355,175],[265,118]]},
 levant:{name:"The Levant",era:"COASTAL ROUTES & INLAND CITIES",people:"City-states, towns, pastoral communities, and trading networks",desc:"The eastern Mediterranean corridor connected Egypt, Anatolia, and Mesopotamia. Ports, fortified towns, farming villages, and pastoral groups occupied varied landscapes.",context:"Caravan routes and sea travel carried goods, people, languages, and ideas between larger powers.",note:"The region contained many local identities and political centers, not a single state.",points:[[205,130],[286,118],[355,175],[325,222],[240,213],[190,170]]},
 egypt:{name:"Egypt & the Nile Valley",era:"THE KINGDOM OF THE NILE",people:"Communities within the Middle Kingdom of Egypt",desc:"The Nile's annual flood sustained farming settlements along a narrow green corridor bordered by desert. Around 2000 BC, Egypt was in the Middle Kingdom.",context:"The river was the main route for movement, communication, agriculture, and royal administration.",note:"The map simplifies a long, varied river valley and its changing regional centers.",points:[[88,165],[190,170],[218,235],[190,305],[104,305],[60,240]]},
 cyprus:{name:"Cyprus & the Eastern Mediterranean",era:"ISLANDS, COPPER & SEA ROUTES",people:"Island communities connected to wider maritime networks",desc:"Cyprus lay between the Aegean, Anatolia, and the Levant. Copper resources and coastal settlements made it important to eastern Mediterranean exchange.",context:"Seafaring connected island communities to merchants and settlements across the region.",note:"Its political organization around 2000 BC is not fully known; it should not be treated as one centralized kingdom.",points:[[218,155],[251,146],[272,155],[255,166],[224,166]]}
};
function drawTerrain(){
 const c=ctx;
 rect(c,0,0,480,320,"#5a9290");
 // sea tile flecks
 for(let y=8;y<320;y+=17)for(let x=(y%2)*9;x<480;x+=29)rect(c,x,y,7,2,"#79aaa0");
 // main land
 poly(c,[[0,0],[480,0],[480,185],[450,197],[420,190],[390,205],[350,190],[320,210],[285,192],[250,207],[220,188],[180,200],[150,180],[110,190],[80,165],[45,175],[0,155]],"#d6c18d");
 // desert south and Arabia
 poly(c,[[0,160],[50,166],[88,190],[110,220],[145,242],[175,250],[205,240],[230,260],[270,247],[300,265],[340,245],[385,250],[430,225],[480,220],[480,320],[0,320]],"#c7a36e");
 // highlands
 poly(c,[[30,18],[210,12],[286,48],[266,105],[190,130],[80,103],[30,65]],"#b69e70");
 // hills pixel ridges
 for(let i=0;i<17;i++){let x=45+(i*41)%220,y=28+(i*23)%75;rect(c,x,y,11,4,"#8c805c");rect(c,x+3,y-4,5,4,"#a99a6e");rect(c,x+4,y+4,10,3,"#c5ad7c")}
 for(let i=0;i<14;i++){let x=300+(i*31)%160,y=70+(i*19)%100;rect(c,x,y,9,4,"#aa9366");rect(c,x+2,y-4,5,4,"#c0a879")}
 // fertile riverlands
 poly(c,[[302,70],[328,85],[350,122],[367,155],[350,188],[330,210],[315,195],[340,160],[326,126],[310,100]],"#9eae70");
 poly(c,[[120,180],[155,185],[180,218],[170,268],[150,298],[130,284],[145,245],[135,215]],"#8eaa70");
 // river Tigris/Euphrates
 poly(c,[[340,65],[347,80],[344,102],[360,121],[359,143],[374,164],[363,180],[351,164],[347,143],[335,125],[338,105],[330,86]],"#4f9294");
 poly(c,[[385,70],[376,90],[383,112],[375,130],[388,151],[376,174],[365,190],[355,182],[370,155],[360,130],[369,109],[361,88],[369,73]],"#4f9294");
 // Nile and delta
 poly(c,[[150,312],[145,280],[151,250],[145,220],[135,194],[142,180],[154,193],[159,220],[163,250],[158,281],[162,312]],"#4f9294");
 poly(c,[[142,187],[124,170],[108,163],[118,158],[143,174],[160,160],[169,166],[155,184]],"#4f9294");
 // coastline islands and Cyprus
 poly(c,[[235,185],[255,181],[274,187],[262,193],[241,192]],"#d5bd84");
 rect(c,205,166,7,3,"#d5bd84");rect(c,224,176,5,3,"#d5bd84");rect(c,284,185,5,3,"#d5bd84");
 // pixel forests and palms
 for(let i=0;i<36;i++){let x=(i*67+22)%470,y=18+(i*37)%270;if((x<285&&y<145)||(x>290&&y<205)||(x<180&&y>190)){rect(c,x,y,3,8,"#725b3d");rect(c,x-4,y-5,11,7,"#657b4c");rect(c,x-2,y-9,7,5,"#7e9256")}}
 // desert rock dots
 for(let i=0;i<55;i++){let x=(i*59+17)%480,y=210+(i*31)%105;rect(c,x,y,3,2,"#b28c5d")}
 // region boundaries subtle
 c.strokeStyle="#806d4b";c.lineWidth=1;c.setLineDash([3,3]);
 Object.values(regions).forEach(r=>{c.beginPath();r.points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.stroke()});
 c.setLineDash([]);
}
function drawMap(){
 ctx.clearRect(0,0,480,320);ctx.save();ctx.translate(panX,panY);ctx.translate(240,160);ctx.scale(zoom,zoom);ctx.translate(-240,-160);
 drawTerrain();
 if(zoom>1.35){
   for(let i=0;i<80;i++){let x=(i*53+13)%470,y=(i*29+8)%300;rect(ctx,x,y,2,2,i%2?"#e1d19e":"#738a57")}
   // extra settlements and field texture
   for(let i=0;i<22;i++){let x=300+(i*17)%105,y=100+(i*13)%88;rect(ctx,x,y,5,3,"#b28b58");rect(ctx,x+1,y-2,3,2,"#e1c48a")}
   for(let i=0;i<15;i++){let x=110+(i*11)%58,y=205+(i*19)%80;rect(ctx,x,y,5,2,"#b3b77b")}
 }
 if(zoom>1.9){for(let i=0;i<32;i++){let x=(i*71)%460,y=(i*43)%300;rect(ctx,x,y,4,4,"#e0c990");rect(ctx,x+1,y-3,2,3,"#8b805e")}}
 // region labels
 const labels=[["ANATOLIA",155,80],["MESOPOTAMIA",380,124],["THE LEVANT",278,190],["EGYPT",135,254],["CYPRUS",248,178]];
 labels.forEach(([s,x,y])=>{pixelText(ctx,s,x,y,zoom>1.6?9:8,"#594c36")});
 pixelText(ctx,"MEDITERRANEAN SEA",245,232,7,"#d6e5c9");
 pixelText(ctx,"ARABIAN DESERT",380,290,7,"#806344");
 // highlight selected region
 if(selected){const p=regions[selected].points;ctx.beginPath();p.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.fillStyle="#e8a85a55";ctx.fill();ctx.strokeStyle="#8d4937";ctx.lineWidth=2;ctx.stroke()}
 // compass
 pixelText(ctx,"N",455,18,9,"#514b39");poly(ctx,[[455,22],[450,37],[455,33],[460,37]],"#7c6846");
 ctx.restore();
}
function setZoom(next,anchorX=240,anchorY=160){
 const old=zoom;zoom=Math.max(1,Math.min(2.8,next));
 const factor=zoom/old;panX=anchorX-(anchorX-panX)*factor;panY=anchorY-(anchorY-panY)*factor;
 const limitX=240*(zoom-1),limitY=160*(zoom-1);panX=Math.max(-limitX,Math.min(limitX,panX));panY=Math.max(-limitY,Math.min(limitY,panY));
 document.getElementById("zoom-label").textContent=Math.round(zoom*100)+"%";drawMap();
}
function screenPoint(e){const r=mapCanvas.getBoundingClientRect();return{x:(e.clientX-r.left)*480/r.width,y:(e.clientY-r.top)*320/r.height}}
function worldPoint(p){return{x:(p.x-panX-240)/zoom+240,y:(p.y-panY-160)/zoom+160}}
function inside(point,polyPoints){let c=false;for(let i=0,j=polyPoints.length-1;i<polyPoints.length;j=i++){const a=polyPoints[i],b=polyPoints[j];if(((a[1]>point.y)!==(b[1]>point.y))&&(point.x<(b[0]-a[0])*(point.y-a[1])/(b[1]-a[1])+a[0]))c=!c}return c}
function chooseRegion(key){
 selected=key;const d=regions[key];drawMap();
 const panel=document.getElementById("region-panel");
 panel.innerHTML='<p class="overline">YOUR STARTING POINT</p><div class="region-detail"><div class="region-era">'+d.era+'</div><h3>'+d.name+'</h3><p>'+d.desc+'</p><div class="fact"><small>PEOPLE & POLITIES</small><p>'+d.people+'</p></div><div class="fact"><small>WHAT SHAPED THIS PLACE</small><p>'+d.context+'</p></div><div class="fact"><small>HISTORICAL NOTE</small><p>'+d.note+'</p></div></div>';
}
document.getElementById("start-game").addEventListener("click",()=>{title.classList.add("hidden");mapScreen.classList.remove("hidden");zoom=1;panX=0;panY=0;selected=null;document.getElementById("zoom-label").textContent="100%";document.getElementById("region-panel").innerHTML='<p class="overline">YOUR STARTING POINT</p><div class="empty-state"><div class="sun-symbol">☼</div><h3>A world of beginnings</h3><p>Select a region on the map to discover its landscapes, peoples, and historical context around 2000 BC.</p><span>YOUR STORY STARTS WITH A PLACE</span></div>';drawMap()});
document.getElementById("back-menu").addEventListener("click",()=>{mapScreen.classList.add("hidden");title.classList.remove("hidden")});
document.getElementById("zoom-in").addEventListener("click",()=>setZoom(zoom*1.25));
document.getElementById("zoom-out").addEventListener("click",()=>setZoom(zoom/1.25));
document.getElementById("reset-zoom").addEventListener("click",()=>{zoom=1;panX=0;panY=0;document.getElementById("zoom-label").textContent="100%";drawMap()});
mapCanvas.addEventListener("wheel",e=>{e.preventDefault();const p=screenPoint(e);setZoom(zoom*(e.deltaY<0?1.12:1/1.12),p.x,p.y)},{passive:false});
mapCanvas.addEventListener("pointerdown",e=>{const p=screenPoint(e);drag={x:p.x,y:p.y,startX:panX,startY:panY,moved:false};mapCanvas.setPointerCapture(e.pointerId);mapCanvas.classList.add("dragging")});
mapCanvas.addEventListener("pointermove",e=>{if(!drag)return;const p=screenPoint(e),dx=p.x-drag.x,dy=p.y-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;if(drag.moved){const limX=240*(zoom-1),limY=160*(zoom-1);panX=Math.max(-limX,Math.min(limX,drag.startX+dx));panY=Math.max(-limY,Math.min(limY,drag.startY+dy));drawMap()}});
mapCanvas.addEventListener("pointerup",e=>{if(!drag)return;const p=screenPoint(e);if(!drag.moved){const w=worldPoint(p);for(const [key,d] of Object.entries(regions)){if(inside(w,d.points)){chooseRegion(key);break}}}drag=null;mapCanvas.classList.remove("dragging")});
mapCanvas.addEventListener("pointercancel",()=>{drag=null;mapCanvas.classList.remove("dragging")});
drawTitle();drawMap();