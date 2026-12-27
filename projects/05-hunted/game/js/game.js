// ---------- on-screen interface ----------
const atRisk=i=>route.includes(i)&&!used&&!plan[i][night===5?"Dual":"Net"]&&bitesAt(i,plan)>=3;
const INFO={Net:"Protects the sleeper",Screen:"Blocks the window",Drain:"Treats larvae in a pool",Dual:"Net with two ingredients",Treat:"Test first, treat if positive",Mend:"Sews a small tear"};
function draw(){
  buttons=[];g.clearRect(0,0,W,H);render3d();
  CX=!wide?195:S==="defend"?503:683;
  if(S==="room"){words(feed?"Feeding... stay close":netted()&&!inNet(m.x,m.y)?"Find the gap in the net":"Get close to the sleeper",50,24);
    g.fillStyle="#ff5d73";g.fillRect(CX-100,66,200*Math.min(1,feed/1.3),6);words(`Fed ${route.length} of 3`,98,16);}
  if(S==="hunt")words(`Follow the lit windows · fed ${route.length} of 3`,40,wide?22:18);
  if(S==="turn"){if(t>2)words(friend?"A friend flew this route.":"That red line was you.",wide?54:100,30);if(t>3)words("Now protect them.",wide?605:790,26);}
  if(S==="swarm"){words("The swarm follows your route",40,22);words(used?"Repair used":"One emergency net: tap a flashing house",wide?68:74,17,"#7ff7ff");
    HOUSES.forEach(([x,y],i)=>{if(!atRisk(i))return;const [a,b]=toScreen(x,y,2.5);g.strokeStyle="#ffd166";g.lineWidth=4;g.beginPath();g.arc(a,b,(wide?58:42)+Math.sin(t*8)*6,0,7);g.stroke();
      g.fillStyle="#ffd166";g.font="700 15px system-ui";g.textAlign="center";g.fillText("Tap to save",a,b+5);});}
  if(S==="defend"){
    if(wide){g.fillStyle="#0b1020";g.fillRect(1006,0,360,640);CX=1186;}
    words(`${coins} coins · swarm in ${Math.max(0,Math.ceil(40-t))}`,40,20,"#ffd166");words(carry?`Click or drop on a ${carry==="Drain"?"pool":"house"}`:"Drag a tool onto your trail",72,17);CX=wide?503:195;
    TOOLS.forEach((k,i)=>{const [x,y,w,h]=card(i);g.fillStyle=carry===k?"#0e4a5c":"#0b1730";g.fillRect(x,y,w,h);g.strokeStyle="#7ff7ff";g.lineWidth=1;g.strokeRect(x,y,w,h);
      g.fillStyle=coins>=COST[k]?"#eef8ff":"#66728f";g.textAlign=wide?"left":"center";g.font=`700 ${wide?19:15}px system-ui`;g.fillText(wide?`${i+1}  ${LABEL[k]||k}`:LABEL[k]||k,wide?x+16:x+w/2,y+30);
      if(wide){g.font="14px system-ui";g.fillText(INFO[k],x+16,y+56);g.textAlign="right";}
      g.fillStyle="#ffd166";g.font="700 17px system-ui";g.fillText(COST[k],wide?x+w-16:x+w/2,wide?y+30:y+54);});
    button("Release the swarm",wide?540:685,()=>set("swarm"),"#7ff7ff","#03060f",wide?1031:40,310);}
  if(S==="defend"&&night===2){ // show which nets are torn, and how badly
    route.forEach(i=>{if(plan[i].Net||plan[i].Mend)return;const [a,b]=toScreen(...HOUSES[i],2.5),big=i===bigTear;
      g.strokeStyle=g.fillStyle=big?"#ff4d6d":"#ffd166";g.lineWidth=big?5:3;g.setLineDash([9,7]);g.beginPath();g.arc(a,b,big?46:36,0,7);g.stroke();g.setLineDash([]);
      g.font="700 14px system-ui";g.textAlign="center";g.fillText(big?"Big tear":"Small tear",a,b+5);});
    if(note)words(note,wide?606:655,17,"#ff8da0");
  }
  if(night===3&&["hunt","turn","defend","swarm"].includes(S)){ // rain
    const now=performance.now();g.strokeStyle="rgba(180,205,255,.35)";g.lineWidth=1;g.beginPath();
    for(let i=0;i<150;i++){const x=(i*97.3)%(wide&&S==="defend"?1000:W),y=(i*53.7+now*.7)%H;g.moveTo(x,y);g.lineTo(x-4,y+16);}g.stroke();}
  if(S==="defend"&&night===3&&route.length){const [x,y]=toScreen(...HOUSES[route[0]],2.5);g.fillStyle="#7fd4ff";g.font="700 14px system-ui";g.textAlign="center";g.fillText("Beside the water",x,y-34);}
  if(S==="dawn"){
    CX=W/2;g.fillStyle="#070b18dd";g.fillRect(0,wide?360:470,W,H);
    const safe=score();
    words("Dawn",wide?70:90,54);words(`${safe} of ${route.length} homes protected`,wide?398:515,28);
    words(`Strongest measure: ${strongest()}`,wide?432:550,19,"#7ff7ff");
    if(night!==2)words(plan[1].Treat?"Care badge: fever tested and treated":"The sleeper with fever still needs a test",wide?308:452,17,plan[1].Treat?"#8dffb0":"#ff9db0");
    const L=LESSON[night-1];words(L[0],wide?464:595,16);words(L[1],wide?486:620,16);
    if(night===4&&carrier()!==undefined)words(`Home ${carrier()+1}: felt fine, but carried parasites.`,wide?340:483,17,"#ffd166");
    button("Defend against my flight",wide?512:660,share,"#7ff7ff","#03060f",wide?CX-320:CX-155);
    button(friend?"Fly your own night":night<5&&score()>0?["Night 2: the nets","Night 3: rainy season","Night 4: silent carrier","Night 5: resistance"][night-1]:"Play again",wide?512:725,()=>{if(night<5&&score()>0)night++;history.replaceState(null,"",location.pathname);start();},"#0b1730","#eef8ff",wide?CX+10:CX-155);
    words("A teaching game with invented numbers.",wide?600:820,13,"#98a2bf");CX=wide?503:195;}
}
const LESSON=[["Malaria spreads through the bites of","infected female Anopheles mosquitoes."],["A torn net protects less.","Check nets, then mend or replace them."],
["Larvicide only supplements nets, where","pools are few, fixed and findable."],["People can carry parasites and feel well.","Nets protect everyone. Test anyone with fever."],
["Where mosquitoes resist pyrethroids,","newer nets help, but not on their own."]];
const card=i=>wide?[1031,100+i*102,310,86]:[10+i*94,748,86,70];
function share(){
  const url=location.href.split("#")[0]+(night>1?`#n${night}r=`:"#r=")+route.join("");
  if(navigator.share)navigator.share({title:"HUNTED",text:"Defend against my flight",url}).catch(()=>{});
  else navigator.clipboard.writeText(url).then(()=>alert("Link copied"),()=>prompt("Copy this link",url));
}
function sound(){
  if(audio)return audio.resume();
  audio=new (window.AudioContext||window.webkitAudioContext)();osc=audio.createOscillator();vol=audio.createGain();
  const f=audio.createBiquadFilter();f.type="lowpass";f.frequency.value=1200;osc.type="sawtooth";osc.connect(f).connect(vol).connect(audio.destination);osc.start();
}
const at=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];};
const houseAt=(x,y)=>HOUSES.findIndex(h=>Math.abs(x-h[0])<70&&Math.abs(y-h[1])<65);
c.onpointerdown=e=>{
  const [x,y]=at(e);c.setPointerCapture(e.pointerId);
  const b=buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(b)return b.fn();
  if(S==="hunt"||S==="room")stick={x,y,dx:0,dy:0};
  if(S==="defend"){const i=TOOLS.findIndex((k,i)=>{const [a,b,w,h]=card(i);return x>=a&&x<=a+w&&y>=b&&y<=b+h;});
    if(i>=0)carry=TOOLS[i];else if(carry&&apply(carry,...toWorld(x,y)))carry=null;}
  if(S==="swarm"&&!used){const i=houseAt(...toWorld(x,y));if(i>=0&&atRisk(i)){plan[i][night===5?"Dual":"Net"]=true;used=true;}}
};
c.onpointermove=e=>{if(!stick)return;const [x,y]=at(e),l=Math.max(45,Math.hypot(x-stick.x,y-stick.y));stick.dx=(x-stick.x)/l;stick.dy=(y-stick.y)/l;};
c.onpointerup=c.onpointercancel=e=>{stick=null;if(S==="defend"&&carry&&apply(carry,...toWorld(...at(e))))carry=null;};
addEventListener("keydown",e=>{keys[e.code]=true;if(e.code.startsWith("Arrow"))e.preventDefault();const n=+e.key;if(S==="defend"&&n>=1&&n<=4)carry=TOOLS[n-1];});
addEventListener("keyup",e=>keys[e.code]=false);
let last=performance.now();
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;if(!paused){t+=dt;update(dt);}draw();menuTick();
  if(vol){const flying=S==="hunt"||S==="room";
    vol.gain.value=save.sound&&!paused?(flying?.025:S==="black"?.05:0):0;osc.frequency.value=440+Math.sin(now/45)*14+(stick?40:0);}
  requestAnimationFrame(loop);
}

