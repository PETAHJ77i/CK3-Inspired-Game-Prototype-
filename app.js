const regionData = {
  anatolia: {name:"Anatolia", era:"HIGHLANDS & PLATEAUS", people:"Many communities and competing local powers", desc:"Anatolia was a landscape of high plateaus, mountain routes, farming communities, and metalworking traditions. Around 2000 BC, it was not a single unified state; local centers and networks connected the interior to the Aegean and northern Syria.", context:"Trade in metals, timber, textiles, and crafted goods linked communities across difficult terrain.", note:"The Hittite kingdom had not yet emerged as the later major power familiar from the second millennium."},
  mesopotamia: {name:"Mesopotamia", era:"THE LAND BETWEEN RIVERS", people:"City-states and kingdoms of southern and northern Mesopotamia", desc:"The Tigris and Euphrates supported dense settlements, irrigated agriculture, cities, temples, and palace institutions. Around 2000 BC, southern Mesopotamia was passing through a period of political change after the Ur III state.", context:"Writing, administration, long-distance trade, and monumental religious institutions shaped urban life.", note:"Political control shifted over time; the map does not imply one unified Mesopotamian nation."},
  levant: {name:"The Levant", era:"COASTAL ROUTES & INLAND CITIES", people:"City-states, towns, pastoral communities, and trading networks", desc:"The eastern Mediterranean corridor connected Egypt, Anatolia, and Mesopotamia. Its varied landscapes supported ports, fortified towns, farming villages, and mobile pastoral groups.", context:"Caravan routes and sea travel carried goods, people, languages, and ideas between larger powers.", note:"The region contained many local identities and political centers, not a single Levantine state."},
  egypt: {name:"Egypt & the Nile Valley", era:"THE KINGDOM OF THE NILE", people:"Communities within the Middle Kingdom of Egypt", desc:"The Nile's annual flood sustained farming settlements along a narrow green corridor bordered by desert. Around 2000 BC, Egypt was in the Middle Kingdom, a period associated with strong royal institutions, literature, and ambitious building projects.", context:"The river was the main route for movement, communication, agriculture, and royal administration.", note:"The map simplifies a long, varied river valley and its changing regional centers."},
  cyprus: {name:"Cyprus & the Eastern Mediterranean", era:"ISLANDS, COPPER & SEA ROUTES", people:"Island communities connected to wider maritime networks", desc:"Cyprus occupied a strategic position between the Aegean, Anatolia, and the Levant. Its copper resources and coastal settlements made it an important part of eastern Mediterranean exchange.", context:"Seafaring connected island communities to merchants and settlements across the region.", note:"The island's political organization around 2000 BC is not fully known; avoid treating it as a single centralized kingdom."}
};
let selectedRegion = null;
const panel = document.getElementById("region-panel");
const creator = document.getElementById("creator");
const storyCard = document.getElementById("story-card");
function selectRegion(key){
  const data=regionData[key]; if(!data)return;
  selectedRegion=key;
  document.querySelectorAll(".region").forEach(el=>el.classList.toggle("selected",el.dataset.region===key));
  panel.innerHTML=`<div class="panel-kicker">YOUR STARTING POINT</div><div class="region-detail"><div class="region-era">${data.era}</div><h3>${data.name}</h3><p class="region-desc">${data.desc}</p><div class="fact-block"><small>PEOPLE & POLITIES</small><p>${data.people}</p></div><div class="fact-block"><small>WHAT SHAPED THIS PLACE</small><p>${data.context}</p></div><div class="fact-block"><small>HISTORICAL NOTE</small><p>${data.note}</p></div><button class="primary-button" id="choose-region">CREATE A CHARACTER <span>→</span></button></div>`;
  document.getElementById("choose-region").addEventListener("click",()=>{
    creator.classList.remove("hidden"); storyCard.classList.add("hidden");
    creator.scrollIntoView({behavior:"smooth",block:"start"});
    document.getElementById("preview-name").textContent=document.getElementById("character-name").value;
  });
}
document.querySelectorAll(".region").forEach(el=>{
  el.addEventListener("click",()=>selectRegion(el.dataset.region));
  el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();selectRegion(el.dataset.region)}});
});
document.getElementById("back-to-map").addEventListener("click",()=>{creator.classList.add("hidden");document.querySelector(".map-layout").scrollIntoView({behavior:"smooth",block:"start"})});
const nameInput=document.getElementById("character-name");
nameInput.addEventListener("input",()=>document.getElementById("preview-name").textContent=nameInput.value||"A new life");
document.getElementById("hairstyle").addEventListener("change",e=>document.getElementById("hair").className="hair "+e.target.value);
document.getElementById("clothing").addEventListener("change",e=>document.getElementById("body").className="body "+e.target.value);
document.querySelectorAll('input[name="trait"]').forEach(input=>input.addEventListener("change",()=>{
  const checked=[...document.querySelectorAll('input[name="trait"]:checked')];
  if(checked.length>2){input.checked=false;return;}
}));
document.getElementById("begin-story").addEventListener("click",()=>{
  if(!selectedRegion){return}
  const data=regionData[selectedRegion], name=nameInput.value.trim()||"A new life";
  const traits=[...document.querySelectorAll('input[name="trait"]:checked')].map(x=>x.value);
  const traitText=traits.length?traits.join(" and "):"a character whose nature is still taking shape";
  document.getElementById("story-title").textContent=name+" of "+data.name;
  document.getElementById("story-description").textContent="Born into a world of shifting powers and old traditions, "+name+" begins life among "+data.people.toLowerCase()+". They are "+traitText.toLowerCase()+". What becomes of them — and the world around them — is still unwritten.";
  storyCard.classList.remove("hidden");storyCard.scrollIntoView({behavior:"smooth",block:"center"});
});
document.getElementById("restart").addEventListener("click",()=>{
  storyCard.classList.add("hidden");creator.classList.add("hidden");
  document.querySelector(".map-layout").scrollIntoView({behavior:"smooth",block:"start"});
});
