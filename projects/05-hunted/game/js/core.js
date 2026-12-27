let paused=false;
const save=Object.assign({sound:true,low:false,best:0},(()=>{try{return JSON.parse(localStorage.getItem("hunted"))||{}}catch(e){return{}}})());
const store=()=>{try{localStorage.setItem("hunted",JSON.stringify(save))}catch(e){}};
const c=document.getElementById("c"),g=c.getContext("2d");let wide=false,W=390,H=844,CX=195,idle=0;const keys={};
const K=1.19,OY=88;let OX=1; // wide village: world turned so the route runs left to right
function resize(){
  wide=innerWidth>innerHeight*1.1;W=wide?1366:390;H=wide?640:844;CX=wide?503:195;
  c.width=W*2;c.height=H*2;const k=Math.min(innerWidth/W,innerHeight/H);c.style.width=W*k+"px";c.style.height=H*k+"px";gl.style.width=c.style.width;gl.style.height=c.style.height;R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.setSize(W,H,false);g.setTransform(2,0,0,2,0,0);
}
addEventListener("resize",resize);
function inWorld(fn){g.save();if(wide)g.transform(0,K,-K,0,OX+844*K,OY);fn();g.restore();}

const HOUSES=[[85,250],[305,300],[85,480],[305,540]],POOL=[195,660],COST={Net:15,Screen:20,Drain:25,Treat:10,Mend:8,Dual:20};
const LABEL={Drain:"Larvicide",Treat:"Test+treat"};
let TOOLS=["Net","Screen","Drain","Treat"],night=1,bigTear=-1,note="";
const POOLS=[[195,660],[195,420],[195,150]]; // Night 3 uses all three
function setNight(){TOOLS=["Net","Screen",night===5?"Dual":"Drain",night===2?"Mend":"Treat"];coins=[70,32,68,55,72][night-1];COST.Drain=night===3?6:25;COST.Net=night===5?12:15;}
// Night 2: every sleeper has a net, but the holes sit at different heights
const gy=()=>night===2?[560,470,590,510][house]:560;
const gx=()=>230+(house%2?1:-1)*(gy()-160)*.28;
let S,t,m,stick,house,route,feed,coins,plan,carry,used,audio,osc,vol,buttons=[],friend=false;
const rnd=(n,a)=>{const x=Math.sin(n*99.7)*43758.5;return (x-Math.floor(x))*a;};
const noise=document.createElement("canvas");noise.width=390;noise.height=844;
{const n=noise.getContext("2d");for(let i=0;i<9000;i++){n.fillStyle=i%2?"#ffffff0c":"#0000002e";n.fillRect(rnd(i,390),rnd(i+.5,844),2,2);}}
let done=0;
function set(s){S=s;t=0;done=0;idle=0;stick=null;buttons=[];}
function start(){
  route=[];plan=HOUSES.map(()=>({}));plan.drain=false;bigTear=-1;note="";setNight();used=false;feed=0;carry=null;m={x:195,y:780};
  const h=location.hash.match(/^#(?:n([2-5]))?r=([0-3]{1,3})$/);friend=!!h;
  if(h){night=+h[1]||1;setNight();}
  if(h){route=[...new Set([...h[2]].map(Number))];set("turn");}else set("menu");
}
function disc(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,7);g.fill();}
function lamp(x,y,r,a=1){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(255,205,125,${a})`);q.addColorStop(1,"rgba(217,119,47,0)");disc(x,y,r,q);}
function words(s,y,size=24,color="#eef8ff"){g.fillStyle=color;g.textAlign="center";g.font=`700 ${size}px Georgia,serif`;g.shadowColor="#000";g.shadowBlur=8;g.fillText(s,CX,y,wide?900:360);g.shadowBlur=0;}
function button(label,y,fn,fill="#7ff7ff",ink="#03060f",x=CX-155,w=310){
  g.fillStyle=fill;g.fillRect(x,y,w,52);g.fillStyle=ink;g.font="700 17px system-ui";g.textAlign="center";g.fillText(label,x+w/2,y+32,w-12);
  buttons.push({x,y,w,h:52,fn});
}
const trail=()=>[[195,780],...route.map(i=>HOUSES[i])];
const carrier=()=>route[1];
function score(){const safe=route.filter(i=>bitesAt(i,plan)<3).length;
  return night===4&&carrier()!==undefined&&bitesAt(carrier(),plan)>=3?Math.max(0,safe-1):safe;}
const netted=()=>night===2||house>0;
const inNet=(x,y)=>y>160&&y<640&&Math.abs(x-230)<(y-160)*.28;
// Flight: the thumb steers; with no thumb, instinct flies toward the goal
function fly(dt,goal,speed){
  let sx=stick?stick.dx:(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),sy=stick?stick.dy:(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
  let dx=0,dy=0;
  if(stick||sx||sy){idle=0;const turned=wide&&S==="hunt";dx=turned?sy:sx;dy=turned?-sx:sy;}
  else if((idle+=dt)>2){const d=Math.hypot(goal[0]-m.x,goal[1]-m.y)||1;dx=(goal[0]-m.x)/d*.7;dy=(goal[1]-m.y)/d*.7;}
  const nx=Math.max(10,Math.min(380,m.x+dx*speed*dt)),ny=Math.max(wide&&S==="room"?170:60,Math.min(wide&&S==="room"?668:820,m.y+dy*speed*dt));
  if(S==="room"&&netted()&&inNet(nx,ny)!==inNet(m.x,m.y)&&Math.abs(ny-gy())>62)return;
  m.x=nx;m.y=ny;
}
function update(dt){
  if(S==="hunt"){
    const open=HOUSES.map((h,i)=>i).filter(i=>!route.includes(i));
    const next=open.sort((a,b)=>Math.hypot(HOUSES[a][0]-m.x,HOUSES[a][1]-m.y)-Math.hypot(HOUSES[b][0]-m.x,HOUSES[b][1]-m.y))[0];
    fly(dt,HOUSES[next],120);
    const hit=open.find(i=>Math.hypot(HOUSES[i][0]-m.x,HOUSES[i][1]-m.y)<34);
    if(hit!==undefined){house=hit;m={x:215,y:wide?660:740};feed=0;idle=0;set("room");}
  }else if(S==="room"){
    const side=house%2?1:-1,out=230+side*150,inside=inNet(m.x,m.y);
    let goal=[165,515];
    if(netted()&&!inside)goal=m.y>600&&Math.abs(m.x-out)>12?[out,Math.max(m.y,655)]:Math.abs(m.y-gy())>15?[out,gy()]:[230,gy()];
    fly(dt,goal,150);
    feed=Math.hypot(m.x-165,m.y-515)<45?feed+dt:0;
    if(feed>1.3){route.push(house);m={x:HOUSES[house][0],y:HOUSES[house][1]};set(route.length===3?"turn":"hunt");}
  }else if(S==="turn"&&t>5&&(bigTear=night===2?route[0]:-1,true))set("defend");
  else if(S==="defend"){
    if(coins<Math.min(...TOOLS.map(k=>COST[k])))done+=dt;else done=0;
    if(t>40||done>1.5)set("swarm");
  }
  else if(S==="swarm"&&t>8)set("dawn");
}
const torn=i=>p=>p[i].Dual?.25:p[i].Net?(night===5?.45:.2):night!==2?1:p[i].Mend?.25:i===bigTear?.85:.6;
const bitesAt=(i,p)=>10*(night===3?(1.25-.12*p.drain)*(i===route[0]?1.35:1):p.drain?.85:1)*torn(i)(p)*(p[i].Screen?.3:1);
const total=p=>route.reduce((n,i)=>n+bitesAt(i,p),0);
function strongest(){
  const gain=k=>{const p=plan.map(o=>({...o}));p.drain=plan.drain;if(k==="Drain")p.drain=false;else p.forEach(o=>o[k]=false);return total(p)-total(plan);};
  const best=["Net","Screen","Drain","Mend","Dual"].sort((a,b)=>gain(b)-gain(a))[0];
  return gain(best)>0?{Net:"bed nets",Screen:"window screens",Drain:"larvicide",Mend:"mending nets",Dual:"dual-ingredient nets"}[best]:"none yet";
}
function apply(tool,x,y){
  if(tool==="Drain"&&night===3){
    plan.pools=plan.pools||[];const k=POOLS.findIndex((q,i)=>!plan.pools.includes(i)&&Math.hypot(x-q[0],y-q[1])<70);
    if(k<0||coins<COST.Drain)return false;plan.pools.push(k);plan.drain=plan.pools.length;coins-=COST.Drain;return true;}
  if(tool==="Mend"&&Math.abs(x-HOUSES[bigTear]?.[0])<70&&Math.abs(y-HOUSES[bigTear]?.[1])<65){note="Too torn to mend: hang a new net";return false;}
  if(tool==="Drain"){if(!plan.drain&&coins>=25&&Math.hypot(x-POOL[0],y-POOL[1])<70){plan.drain=true;coins-=25;return true;}return false;}
  const i=HOUSES.findIndex(h=>Math.abs(x-h[0])<70&&Math.abs(y-h[1])<65);
  if(i<0||plan[i][tool]||coins<COST[tool]||(tool==="Treat"&&i!==1))return false;
  plan[i][tool]=true;coins-=COST[tool];return true;
}
