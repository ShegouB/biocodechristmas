// Title screen, opening, how to play, settings, pause and saved stars
const $=id=>document.getElementById(id);
const stars=n=>"★".repeat(n)+"☆".repeat(3-n);
let shown="",moved=false;
// First night only: one short hint at a time, and nothing moves on until you try
function coach(){
  let tip="";
  if(!save.tut&&!paused){
    if(S==="hunt"){
      if(stick&&Math.hypot(stick.dx,stick.dy)>.3||Object.keys(keys).some(k=>keys[k]&&/Arrow|Key[WASD]/.test(k)))moved=true;
      if(!moved){idle=0;tip=wide?"Hold and drag, or press the arrow keys":"Put your thumb down and drag";}
      else if(!route.length)tip="Fly to a house with a warm window";
    }
    if(S==="room"&&!route.length)tip=netted()&&!inNet(m.x,m.y)?"The blue ring is the hole in the net":"Stay by the face until the bar fills";
    if(S==="defend"&&coins===70&&!plan.drain){t=0;tip=carry?"Now tap a house on your red line":"Choose a tool. The clock waits for you";}
    if(S==="dawn"){save.tut=true;store();}
  }
  $("coach").textContent=tip;$("coach").hidden=!tip;
}
function view(name){ // which HTML panel is on top: title, help, settings, intro, pause or none
  shown=name;document.querySelectorAll(".panel").forEach(p=>p.hidden=p.id!==name);
}
function title(){
  paused=false;set("menu");view("title");
  $("n2").disabled=!save.unlocked;$("n2").textContent=save.unlocked?"Night 2: The nets":"Night 2: locked";
  $("n3").disabled=!save.unlocked3;$("n3").textContent=save.unlocked3?"Night 3: Rainy season":"Night 3: locked";
  $("best").textContent=save.best?`Best night: ${stars(save.best)}`:"";
}
function intro(){sound();view("intro");set("black");}
function play(n){night=n||night;history.replaceState(null,"",location.pathname);start();moved=false;view("");set("hunt");}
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
  soundTick();
  coach();
  const playing=["hunt","room","turn","defend","swarm"].includes(S);
  $("pauseBtn").hidden=!playing||paused;
  if(S==="black"){$("line").textContent="You hear her first.";if(t>5)set("sleep");}
  else if(S==="sleep"){$("line").textContent="A child is sleeping.";if(t>7)set("menu");}
  else if(S==="menu"&&shown==="intro"){$("line").textContent="Tonight, she is you.";if(t>6)play();}
  $("intro").classList.toggle("dark",S==="black");
  if(S==="dawn"){
    const n=Math.min(3,route.filter(i=>bitesAt(i,plan)<3).length);
    if(n>save.best){save.best=n;store();}
    if(night===1&&n&&!save.unlocked){save.unlocked=true;store();}
    if(night===2&&n&&!save.unlocked3){save.unlocked3=true;store();}
    $("stars").textContent=stars(n);
  }
  $("stars").hidden=S!=="dawn";
}
$("play").onclick=()=>{night=1;intro();};
$("help").onclick=()=>view("howto");
$("options").onclick=()=>view("settings");
$("skip").onclick=()=>play();
$("n1").onclick=()=>{night=1;intro();};
$("n2").onclick=()=>{sound();play(2);};
$("n3").onclick=()=>{sound();play(3);};
document.querySelectorAll(".back").forEach(b=>b.onclick=()=>view("title"));
$("sound").onclick=()=>{save.sound=!save.sound;store();applySettings();};
$("quality").onclick=()=>{save.low=!save.low;store();applySettings();};
$("again").onclick=()=>{save.tut=false;store();title();};
$("pauseBtn").onclick=()=>pause(true);
$("resume").onclick=()=>pause(false);
$("quit").onclick=title;
addEventListener("keydown",e=>{if(e.code==="Escape")pause(!paused);});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&!paused)pause(true);});
addEventListener("pointerdown",()=>audio&&audio.resume());
start();applySettings();
if(friend){sound();view("");}else title();
requestAnimationFrame(loop);
