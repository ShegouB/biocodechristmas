// Title screen, opening, how to play, settings, pause and saved stars
const $=id=>document.getElementById(id);
const stars=n=>"★".repeat(n)+"☆".repeat(3-n);
let shown="";
function view(name){ // which HTML panel is on top: title, help, settings, intro, pause or none
  shown=name;document.querySelectorAll(".panel").forEach(p=>p.hidden=p.id!==name);
}
function title(){
  paused=false;set("menu");view("title");
  $("best").textContent=save.best?`Best night: ${stars(save.best)}`:"";
}
function intro(){sound();view("intro");set("black");}
function play(){view("");m={x:195,y:780};route=[];set("hunt");}
function applySettings(){
  $("sound").textContent=`Sound: ${save.sound?"on":"off"}`;$("quality").textContent=`Graphics: ${save.low?"light":"full"}`;
  R.shadowMap.enabled=!save.low;moon.castShadow=oil.castShadow=!save.low;
  resize();
}
function pause(on){
  if(on&&!["hunt","room","defend","swarm","turn"].includes(S))return;
  paused=on;stick=null;view(on?"pause":"");
}
function menuTick(){
  const playing=["hunt","room","turn","defend","swarm"].includes(S);
  $("pauseBtn").hidden=!playing||paused;
  if(S==="black"){$("line").textContent="You hear her first.";if(t>5)set("sleep");}
  else if(S==="sleep"){$("line").textContent="A child is sleeping.";if(t>7)set("menu");}
  else if(S==="menu"&&shown==="intro"){$("line").textContent="Tonight, she is you.";if(t>6)play();}
  $("intro").classList.toggle("dark",S==="black");
  if(S==="dawn"){
    const n=Math.min(3,route.filter(i=>bitesAt(i,plan)<3).length);
    if(n>save.best){save.best=n;store();}
    $("stars").textContent=stars(n);
  }
  $("stars").hidden=S!=="dawn";
}
$("play").onclick=intro;
$("help").onclick=()=>view("howto");
$("options").onclick=()=>view("settings");
$("skip").onclick=play;
document.querySelectorAll(".back").forEach(b=>b.onclick=()=>view("title"));
$("sound").onclick=()=>{save.sound=!save.sound;store();applySettings();};
$("quality").onclick=()=>{save.low=!save.low;store();applySettings();};
$("pauseBtn").onclick=()=>pause(true);
$("resume").onclick=()=>pause(false);
$("quit").onclick=title;
addEventListener("keydown",e=>{if(e.code==="Escape")pause(!paused);});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&!paused)pause(true);});
addEventListener("pointerdown",()=>audio&&audio.resume());
start();applySettings();
if(friend){sound();view("");}else title();
requestAnimationFrame(loop);
