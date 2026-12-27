// ---------- 3D models and scenes ----------
const gl=document.getElementById("gl"),R=new THREE.WebGLRenderer({canvas:gl,antialias:true});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),mat=(color,o={})=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:.85},o));
function add(p,geo,m,x=0,y=0,z=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),ball=r=>new THREE.SphereGeometry(r,24,18),tube=(a,b,r,l)=>new THREE.CylinderGeometry(a,b,l,r);
function grain(base,dots){const c=document.createElement("canvas");c.width=c.height=256;const k=c.getContext("2d");k.fillStyle=base;k.fillRect(0,0,256,256);
  for(let i=0;i<5000;i++){k.fillStyle=dots[i%dots.length];k.fillRect(Math.random()*256,Math.random()*256,3,3);}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
const mud=grain("#9a6446",["#8a573d","#a8714f","#93603f"]),soil=grain("#3a2e2c",["#2c2322","#4a3b36","#332826"]);soil.repeat.set(10,10);
function paint(w,h,fn){const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"));const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t;}
// Female Anopheles: long palps beside the proboscis, spotted wings, banded legs
function mosquitoModel(){
  const m=new THREE.Group(),dark=mat(0x33231c,{roughness:.45}),pale=mat(0xcdb9a0,{roughness:.5});
  const line=(a,b,r,mt,r2=r)=>{const d=b.clone().sub(a),o=add(m,tube(r2,r,7,d.length()),mt);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());};
  add(m,ball(.2),dark,0,.04,0).scale.set(.9,1,1.35);
  add(m,ball(.13),dark,0,.02,-.34);
  for(const k of [-1,1]){add(m,ball(.075),mat(0x1d3a2c,{metalness:.7,roughness:.15}),k*.09,.04,-.39);
    line(V(k*.05,0,-.44),V(k*.11,-.2,-1.05),.022,dark,.012);
    let a=V(k*.04,.08,-.44);for(let i=1;i<=6;i++){const b=V(k*(.04+i*.07),.08+i*.045,-.44-i*.09);line(a,b,.008,dark);
      for(const u of [-1,1])line(b,b.clone().add(V(u*k*.07,.05*u,.02)),.003,pale);a=b;}}
  line(V(0,-.03,-.44),V(0,-.24,-1.15),.018,dark,.008);
  const bands=paint(32,256,c=>{for(let y=0;y<256;y+=32){c.fillStyle="#6e3826";c.fillRect(0,y,32,23);c.fillStyle="#2a1712";c.fillRect(0,y+23,32,9);}});
  const prof=[[0,0],[.09,.05],[.13,.2],[.15,.42],[.13,.66],[.09,.88],[0,1.02]].map(p=>new THREE.Vector2(...p));
  const tail=add(m,new THREE.LatheGeometry(prof,24),mat(0xffffff,{map:bands,roughness:.35}),0,0,.2);tail.rotation.x=Math.PI/2+.18;
  for(const k of [-1,1])[-.18,-.02,.16].forEach((z,i)=>{
    const hip=V(k*.1,-.08,z),knee=V(k*(.55+i*.05),.2,z+(i-1)*.45),shin=V(k*(.82+i*.06),-.38,z+(i-1)*.72),toe=V(k*(1.02+i*.08),-.62,z+(i-1)*.95);
    line(hip,knee,.028,dark,.018);line(knee,shin,.017,dark,.012);line(shin,toe,.01,pale,.006);add(m,ball(.022),pale,knee.x,knee.y,knee.z);});
  const veins=paint(512,128,c=>{c.fillStyle="rgba(205,225,255,.28)";c.fillRect(0,0,512,128);c.strokeStyle="rgba(60,45,40,.8)";c.lineWidth=2;
    for(let i=0;i<7;i++){c.beginPath();c.moveTo(0,64);c.quadraticCurveTo(200,10+i*18,512,14+i*17);c.stroke();}
    c.fillStyle="rgba(45,30,25,.85)";for(const x of [120,230,330,430]){c.beginPath();c.ellipse(x,18+x*.02,22,9,0,0,7);c.fill();}});
  veins.repeat.set(1/1.2,1/.3);veins.offset.set(0,.5);
  const shape=new THREE.Shape();shape.absellipse(.6,0,.6,.15,0,Math.PI*2);
  m.wings=[-1,1].map(k=>{const w=add(m,new THREE.ShapeGeometry(shape,32),new THREE.MeshStandardMaterial({map:veins,transparent:true,side:THREE.DoubleSide,roughness:.15,metalness:.3,depthWrite:false}),k*.08,.22,.02);
    w.rotation.set(-Math.PI/2,0,k>0?-.75:Math.PI+.75);w.castShadow=false;return w;});
  return m;
}
const flap=(m,now)=>m.wings.forEach((w,i)=>w.rotation.y=(i?-1:1)*(.15+.45*Math.sin(now/22)));
const P=(x,y,h=0)=>V((x-195)/30,h,(y-422)/30); // game village coordinates to 3D
// Village
const village=new THREE.Scene();
const hemi=new THREE.HemisphereLight(0x7f9be0,0x1a1210,.75),moon=new THREE.DirectionalLight(0xbfd4ff,.85);
moon.position.set(-9,18,7);moon.castShadow=true;Object.assign(moon.shadow.camera,{left:-18,right:18,top:18,bottom:-18});moon.shadow.mapSize.set(1024,1024);village.add(hemi,moon);
add(village,new THREE.PlaneGeometry(90,90),mat(0xffffff,{map:soil})).rotation.x=-Math.PI/2;
let sd=7;const rnd3=()=>(sd=sd*16807%2147483647)/2147483647;
const plaster=paint(512,512,c=>{c.fillStyle="#a96f4b";c.fillRect(0,0,512,512);
  for(let n=0;n<9000;n++){c.fillStyle=["#9b6241","#b77c55","#8f5a3c","#c08a63"][n%4]+"88";c.fillRect(rnd3()*512,rnd3()*512,2+rnd3()*5,2+rnd3()*4);}
  const damp=c.createLinearGradient(0,380,0,512);damp.addColorStop(0,"rgba(70,35,20,0)");damp.addColorStop(1,"rgba(70,35,20,.75)");c.fillStyle=damp;c.fillRect(0,380,512,132);
  c.strokeStyle="rgba(60,30,18,.6)";for(let n=0;n<12;n++){let x=rnd3()*512,y=rnd3()*400;c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++){x+=rnd3()*20-10;y+=rnd3()*18;c.lineTo(x,y);}c.stroke();}});
const iron=paint(512,512,c=>{c.fillStyle="#8d9aa4";c.fillRect(0,0,512,512);
  for(let n=0;n<70;n++){const x=rnd3()*512,y=rnd3()*512,r=8+rnd3()*45,q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,"rgba(138,70,35,.85)");q.addColorStop(1,"rgba(138,70,35,0)");c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2);}
  c.fillStyle="rgba(50,55,60,.6)";for(let x=20;x<512;x+=60)for(const y of [30,250,480])c.fillRect(x,y,4,4);});
const planks=paint(128,256,c=>{for(let x=0;x<128;x+=26){c.fillStyle=x%52?"#4d2e1c":"#5b3822";c.fillRect(x,0,25,256);c.fillStyle="#24130a";c.fillRect(x+25,0,1,256);}});
const wallMat=mat(0xffffff,{map:plaster,bumpMap:plaster,bumpScale:.06,roughness:1}),wood3=mat(0xffffff,{map:planks}),clay=mat(0x9c4f2f,{roughness:.7}),stone=mat(0x6d625c,{roughness:1,flatShading:true});
function roofSide(k){const geo=new THREE.PlaneGeometry(2.3,3.8,4,120),p=geo.attributes.position;
  for(let n=0;n<p.count;n++)p.setZ(n,Math.sin(p.getY(n)*24)*.045+rnd3()*.012);geo.computeVertexNormals();
  const g2=new THREE.Group(),o=add(g2,geo,mat(0xffffff,{map:iron,metalness:.45,roughness:.5,side:THREE.DoubleSide}));o.rotation.x=-Math.PI/2;
  g2.rotation.z=-k*.5;g2.position.set(k*.98,2.55,0);return g2;}
const homes=HOUSES.map(([x,y],i)=>{
  const h=new THREE.Group(),face=x<195?1:-1;h.position.copy(P(x,y));village.add(h);
  add(h,box(3.3,2,3.1),wallMat,0,1,0);add(h,box(3.45,.28,3.25),stone,0,.14,0);
  const tri=new THREE.Shape();tri.moveTo(-1.65,0);tri.lineTo(1.65,0);tri.lineTo(0,.96);
  for(const z of [-1.55,1.5])add(h,new THREE.ExtrudeGeometry(tri,{depth:.05,bevelEnabled:false}),wallMat,0,2,z);
  h.add(roofSide(-1),roofSide(1));add(h,tube(.09,.09,10,3.85),mat(0x66727c,{metalness:.6}),0,3.13,0).rotation.x=Math.PI/2;
  const fx=face*1.67;
  add(h,box(.06,1.38,.82),mat(0x2d1a10),fx,.72,-.8);add(h,box(.09,1.28,.68),wood3,fx,.68,-.8);add(h,ball(.04),mat(0xc9a35a,{metalness:.8}),fx+face*.07,.68,-.58);
  const glass=mat(0xffc46b,{emissive:0xff9a30,emissiveIntensity:1});add(h,box(.08,.72,.72),glass,fx,1.2,.6);
  for(const [dy,dz,hh,ww] of [[.4,0,.08,.88],[-.4,0,.1,.95],[0,.4,.8,.08],[0,-.4,.8,.08],[0,0,.72,.04],[0,0,.04,.72]])add(h,box(.14,hh,ww),wood3,fx,1.2+dy,.6+dz);
  for(const k of [-1,1])add(h,box(.07,.8,.36),wood3,fx+face*.16,1.2,.6+k*.6).rotation.y=k*face*.5;
  add(h,box(.6,.14,.95),stone,face*1.95,.07,-.8);
  const pot=add(h,ball(.3),clay,face*2.05,.3,1.25);pot.scale.y=1.1;add(h,tube(.14,.18,16,.14),clay,face*2.05,.66,1.25);
  for(let n=0;n<9;n++)add(h,new THREE.DodecahedronGeometry(.07+rnd3()*.13),stone,(rnd3()-.5)*4.4,.06,(rnd3()<.5?-1:1)*(1.7+rnd3()*.4));
  const lamp=new THREE.PointLight(0xffa850,1,6);lamp.position.set(face*2.3,1.4,.6);h.add(lamp);
  const net=add(h,new THREE.ConeGeometry(1,1.4,18,5,true),new THREE.MeshBasicMaterial({color:0xdfeeff,wireframe:true}),0,4,0);
  const screen=add(h,box(.16,1.1,1.1),mat(0x55e8ff,{emissive:0x1aa0c0,transparent:true,opacity:.75}),face*1.85,1.2,.6);
  const care=add(h,new THREE.TorusGeometry(.55,.12,10,32),mat(0x7dffb0,{emissive:0x22aa55}),0,3.9,0);care.rotation.x=Math.PI/2;
  const fever=i===1&&add(h,ball(.3),mat(0xffd166,{emissive:0xcc8800}),0,3.6,0);
  return {glass,lamp,net,screen,care,fever};
});
// Palms: curved ringed trunk, fronds made of individual leaflets, coconuts
const bark=paint(64,256,c=>{for(let y=0;y<256;y+=16){c.fillStyle="#6e553c";c.fillRect(0,y,64,11);c.fillStyle="#3f2f22";c.fillRect(0,y+11,64,5);}});
function frond(){const pts=[],cols=[],n=26,at=u=>V(0,Math.sin(u*2.5)*.55-u*u*.55,u*2.6);
  const tri=(a,b,c,col)=>{for(const v of [a,b,c]){pts.push(v.x,v.y,v.z);cols.push(col.r,col.g,col.b);}};
  for(let k=1;k<n;k++){const u=k/n,a=at(u),b=at(u+.035),len=.75*Math.sin(Math.PI*Math.min(.95,u+.08)),col=new THREE.Color().setHSL(.31+rnd3()*.04,.5,.2+rnd3()*.1);
    for(const sgn of [-1,1])tri(a,b,a.clone().add(V(sgn*len,-len*.4,len*.55)),col);
    tri(a,b,a.clone().add(V(.035,0,0)),new THREE.Color(0x8a8a3a));}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pts,3));geo.setAttribute("color",new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();return geo;}
const fronds=[frond(),frond(),frond()],leafMat=mat(0xffffff,{vertexColors:true,side:THREE.DoubleSide,roughness:.6});
const crowns=[];
for(const [x,y] of [[190,230],[375,430],[25,625],[345,715],[15,115],[360,130]]){
  const t=new THREE.Group();t.position.copy(P(x,y));village.add(t);
  const lean=rnd3()*.9-.45,path=new THREE.CatmullRomCurve3([V(0,0,0),V(lean*.25,1.3,0),V(lean*.7,2.5,lean*.2),V(lean,3.6,lean*.3)]);
  add(t,new THREE.TubeGeometry(path,32,.17,10),mat(0xffffff,{map:bark,bumpMap:bark,bumpScale:.08}));add(t,tube(.18,.3,10,.5),mat(0x4a3828),0,.25,0);
  const crown=new THREE.Group();crown.position.copy(path.getPoint(1));t.add(crown);crowns.push(crown);
  for(let a=0;a<11;a++){const f=add(crown,fronds[a%3],leafMat);f.rotation.order="YXZ";f.rotation.set(-(a%3)*.28,a*.571+rnd3()*.2,0);f.scale.setScalar(.8+rnd3()*.25);}
  for(let a=0;a<4;a++)add(crown,ball(.16),mat(0x6b7a2a),Math.cos(a*1.6)*.2,-.18,Math.sin(a*1.6)*.2);
}
// Ground life: packed-earth path, grass tufts
for(let n=0;n<34;n++){const u=n/33,patch=add(village,new THREE.CircleGeometry(1+rnd3()*.4,14),mat(0x6a4c3a,{transparent:true,opacity:.35,depthWrite:false}),Math.sin(u*5)*.6,.012+n*.0004,-15+u*30);patch.rotation.x=-Math.PI/2;patch.castShadow=false;}
const tuft=new THREE.InstancedMesh(new THREE.ConeGeometry(.05,.34,4),mat(0x4e6b32),600),spot=new THREE.Object3D();
for(let n=0;n<600;n++){const k=n%6;if(!k){spot.userData.x=(rnd3()<.5?-1:1)*(1.6+rnd3()*7.5);spot.userData.z=(rnd3()-.5)*30;}
  spot.position.set(spot.userData.x+rnd3()*.35,.15,spot.userData.z+rnd3()*.35);spot.rotation.set(rnd3()*.5-.25,0,rnd3()*.5-.25);spot.scale.setScalar(.6+rnd3()*.8);spot.updateMatrix();tuft.setMatrixAt(n,spot.matrix);}
tuft.receiveShadow=true;village.add(tuft);
const pool=add(village,tube(1.7,1.7,40,.05),mat(0x2f6f95,{metalness:.8,roughness:.08}),0,.05,0);pool.position.copy(P(...POOL,.05));pool.scale.z=.5;
const extra=POOLS.slice(1).map(q=>{const o=pool.clone();o.position.copy(P(...q,.06));village.add(o);return o;});
let trailMesh=null,trailKey="";
const bugs=Array.from({length:30},()=>add(village,ball(.13),mat(0xff4d6d,{emissive:0xaa1030})));
const flyer=mosquitoModel();village.add(flyer);
const vcam=new THREE.PerspectiveCamera(35,1,.1,200);
// Bedroom
const room=new THREE.Scene();room.background=new THREE.Color(0x140c14);
const Q=(x,y,z=0)=>V((x-195)/40,(700-y)/40,z);
room.add(new THREE.HemisphereLight(0x8090c0,0x201008,.55));
const oil=new THREE.PointLight(0xffa04d,1.6,22);oil.position.copy(Q(300,480,2.5));oil.castShadow=true;room.add(oil);
mud.repeat.set(1,1);add(room,box(60,30,.3),mat(0xffffff,{map:mud,bumpMap:mud,bumpScale:.12,roughness:1}),0,9,-2.6);add(room,box(60,.3,12),mat(0x4a3328),0,.5,0);
add(room,box(3,3.8,.2),new THREE.MeshBasicMaterial({color:0x10214a}),0,0,0).position.copy(Q(75,255,-2.35));
add(room,ball(.42),new THREE.MeshBasicMaterial({color:0xeef3ff}),0,0,0).position.copy(Q(92,220,-2.1));
const wood=mat(0x4a2c1c,{roughness:.6});
add(room,box(8.2,.45,2.8),wood,1,2.35,-.6);for(const x of [-2.9,4.9])for(const z of [-1.8,.6])add(room,box(.3,1.8,.3),wood,x,1.2,z);
add(room,box(.35,3,2.8),wood,-3.2,2.9,-.6);add(room,box(8,.55,2.6),mat(0xb9ab95),1,2.8,-.6);
add(room,ball(1),mat(0xe4d8c2),-1.5,3.3,-.6).scale.set(1.25,.4,.95);
const skin=mat(0x5c3524,{roughness:.55}),shade=mat(0x2c1710),head=new THREE.Group();head.position.set(-1.3,4.05,-.55);head.rotation.z=.35;room.add(head);
add(head,ball(.55),skin).scale.set(1,1.08,.95);add(head,ball(.11),skin,.12,-.05,.53);
for(const x of [-.1,.32]){add(head,new THREE.TorusGeometry(.085,.016,8,16,Math.PI),shade,x,.12,.5).rotation.z=Math.PI;}
add(head,ball(.09),mat(0x6e3430),.12,-.25,.48).scale.set(1.5,.55,.6);add(head,ball(.12),skin,-.52,-.02,0).scale.set(.5,1,.8);
add(head,new THREE.SphereGeometry(.575,32,16,0,Math.PI*2,0,1.15),mat(0x0f0a08,{roughness:1})).rotation.set(-.25,0,.3);
add(room,tube(.22,.26,16,.6),skin,-.75,3.55,-.55).rotation.z=1.1;
const wax=paint(256,256,c=>{c.fillStyle="#1f3c70";c.fillRect(0,0,256,256);for(let x=0;x<256;x+=64)for(let y=0;y<256;y+=64){
  [[26,"#e0a22e"],[18,"#8c2438"],[10,"#f0e4c8"],[4,"#1f3c70"]].forEach(([r,f])=>{c.fillStyle=f;c.beginPath();c.arc(x+32,y+32,r,0,7);c.fill();});}});
wax.wrapS=wax.wrapT=THREE.RepeatWrapping;wax.repeat.set(3,1.3);
const sheet=new THREE.PlaneGeometry(5.6,2.6,90,40),sp=sheet.attributes.position;
for(let i=0;i<sp.count;i++){const x=sp.getX(i),z=sp.getY(i),u=(x+2.8)/5.6;
  const body=1+.18*Math.sin(u*9)-.55*u,round=Math.sqrt(Math.max(0,1-(z/1.25)**2));
  sp.setXYZ(i,x,body*round+.05*Math.sin(x*7+z*3)+.03*Math.sin(z*11),-z);}
sheet.computeVertexNormals();
const cover=add(room,sheet,mat(0xffffff,{map:wax,side:THREE.DoubleSide,roughness:.95}),2.1,3.08,-.6);
const netRoom=new THREE.Group();room.add(netRoom);
const mesh=paint(64,64,c=>{c.strokeStyle="rgba(235,244,255,.75)";c.lineWidth=2;c.strokeRect(0,0,64,64);c.fillStyle="rgba(215,230,255,.07)";c.fillRect(0,0,64,64);});
mesh.wrapS=mesh.wrapT=THREE.RepeatWrapping;mesh.repeat.set(150,90);
const drape=new THREE.ConeGeometry(134/40,12,160,40,true),dp=drape.attributes.position;
for(let i=0;i<dp.count;i++){const x=dp.getX(i),z=dp.getZ(i),low=(6-dp.getY(i))/12,a=Math.atan2(z,x),k=1+low*(.07*Math.sin(a*14)+.03*Math.sin(a*31));
  dp.setX(i,x*k);dp.setZ(i,z*k);}
drape.computeVertexNormals();
const cone=add(netRoom,drape,new THREE.MeshStandardMaterial({map:mesh,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false,emissive:0x1a2233}));
cone.position.copy(Q(230,400,-.4));cone.scale.z=.55;cone.castShadow=cone.receiveShadow=false;
add(netRoom,tube(.02,.02,6,3),mat(0xcccccc),.875,15,-.4);
const gapRing=add(netRoom,new THREE.TorusGeometry(1.1,.05,10,48),new THREE.MeshBasicMaterial({color:0x7ff7ff}));
const rim=new THREE.DirectionalLight(0x8fb4ff,.55);rim.position.set(-6,8,6);room.add(rim);
const puffs=Array.from({length:24},()=>add(room,ball(.12),new THREE.MeshBasicMaterial({color:0xe6f4ff,transparent:true,depthWrite:false})));puffs.forEach(p=>p.castShadow=false);
const biter=mosquitoModel();room.add(biter);
const rcam=new THREE.PerspectiveCamera(35,1,.1,200),ray=new THREE.Raycaster();
function aim(){ // place the village camera for this screen shape
  vcam.aspect=W/H;vcam.clearViewOffset();
  if(S==="dawn"){vcam.up.set(0,1,0);vcam.position.set(wide?-24:-30,wide?13:24,wide?0:14);vcam.lookAt(0,wide?-2:-6,0);}
  else if(wide){vcam.up.set(1,0,0);vcam.position.set(-9,26,0);vcam.lookAt(0,0,0);if(S==="defend")vcam.setViewOffset(W,H,180,0,W,H);}
  else{vcam.up.set(0,1,0);vcam.position.set(0,45,13);vcam.lookAt(0,0,0);}
  vcam.updateProjectionMatrix();vcam.updateMatrixWorld();
}
function toScreen(x,y,h=1){const p=P(x,y,h).project(vcam);return [(p.x+1)*W/2,(1-p.y)*H/2];}
function toWorld(sx,sy){
  ray.setFromCamera({x:sx/W*2-1,y:1-sy/H*2},vcam);
  const p=ray.ray.intersectPlane(new THREE.Plane(V(0,1,0),-1),V(0,0,0));
  return p?[p.x*30+195,p.z*30+422]:[-999,-999];
}
let face=0;
function render3d(){
  const now=performance.now();
  if(S==="sleep"||S==="room"){
    const inRoom=S==="room";biter.visible=inRoom;netRoom.visible=true;netRoom.visible=!inRoom||netted();
    gapRing.position.copy(Q(gx(),gy(),.2));gapRing.scale.setScalar(1+.08*Math.sin(t*5));
    puffs.forEach((p,i)=>{const u=(i/24+now/7000)%1;p.position.copy(Q(175-u*105+Math.sin(u*9+t)*20,500-u*260,.1));p.scale.setScalar(.5+u*2);p.material.opacity=.35*(1-u);});
    const [x,y]=inRoom?[m.x,m.y]:[215,400];biter.position.copy(Q(x,y,.9));biter.scale.setScalar(inRoom?1.7:3);
    biter.rotation.set(.9,inRoom&&stick?-stick.dx*.8:.35*Math.sin(t),0);flap(biter,now);cover.scale.y=1+.035*Math.sin(now/650);
    rcam.aspect=W/H;const eye=inRoom?V(biter.position.x*.55,4.4+(biter.position.y-4.4)*.6,wide?14:23):V(0,7,wide?22:31);rcam.position.lerp(eye,rcam.position.z?.08:1);rcam.lookAt(rcam.position.x,rcam.position.y-(inRoom?0:1.2),0);rcam.updateProjectionMatrix();
    R.render(room,rcam);return;
  }
  const dawn=S==="dawn",sun=dawn?Math.min(1,t/3):0;
  village.background=new THREE.Color(0x070b18).lerp(new THREE.Color(0xd98a6a),sun);
  hemi.intensity=.75+sun*.5;moon.color.set(0xbfd4ff).lerp(new THREE.Color(0xffb070),sun);
  homes.forEach((o,i)=>{
    o.net.visible=!dawn&&!!(plan[i].Net||plan[i].Mend||plan[i].Dual);o.screen.visible=!!plan[i].Screen;o.care.visible=!!plan[i].Treat;if(o.fever)o.fever.visible=night!==2&&!plan[i].Treat&&!dawn;
    const lit=!dawn||(route.includes(i)&&bitesAt(i,plan)<3&&t>.6*route.indexOf(i));
    o.glass.emissiveIntensity=lit?1:0;o.glass.color.set(lit?0xffc46b:0x111725);o.lamp.intensity=lit?1:0;
  });
  const dry=plan.pools||[];pool.visible=night===3?!dry.includes(0):!plan.drain;extra.forEach((o,i)=>o.visible=night===3&&!dry.includes(i+1));
  crowns.forEach((c,i)=>c.rotation.z=.04*Math.sin(now/900+i*2));
  flyer.visible=S==="hunt"||S==="menu";
  if(S==="menu"){flyer.position.set(Math.sin(now/2600)*4,4,Math.cos(now/3400)*6);flyer.rotation.y=now/2600;flyer.scale.setScalar(2);flap(flyer,now);}
  if(S==="hunt"){const to=P(m.x,m.y,3.6),d=to.clone().sub(flyer.position);if(d.lengthSq()>1e-5)face=Math.atan2(-d.x,-d.z);flyer.position.copy(to);flyer.rotation.y=face;flyer.scale.setScalar(1.3);flap(flyer,now);}
  const key=route.join("");
  if(key!==trailKey){trailKey=key;if(trailMesh){village.remove(trailMesh);trailMesh.geometry.dispose();trailMesh=null;}
    if(route.length){const path=new THREE.CurvePath(),p=trail().map(([x,y])=>P(x,y,3.3));for(let i=1;i<p.length;i++)path.add(new THREE.LineCurve3(p[i-1],p[i]));
      trailMesh=add(village,new THREE.TubeGeometry(path,200,.09,8),new THREE.MeshBasicMaterial({color:0xff5d7d}));trailMesh.castShadow=false;}}
  if(trailMesh){trailMesh.visible=S==="turn"||S==="defend"||S==="swarm";const n=trailMesh.geometry.index.count;trailMesh.geometry.setDrawRange(0,S==="turn"?Math.floor(n*Math.min(1,t/3)/48)*48:n);}
  bugs.forEach((b,j)=>{const n=Math.floor(j/10),k=j%10,i=route[n];b.visible=false;if(S!=="swarm"||i===undefined)return;
    const through=Math.round(bitesAt(i,plan)),u=Math.max(0,Math.min(k<through?1:.6,(t-n*.6-k*.2)/3.5));if(!u)return;b.visible=true;
    const [x,y]=HOUSES[i];b.position.copy(P(195+(x-195)*u+Math.sin(t*9+k)*10,780+(y-780)*u+Math.cos(t*7+k)*10,3.5));
    b.material.color.set(k<through?0xff4d6d:0x77839c);});
  aim();
  if(S==="turn"){ // start low in the street, then rise to the map
    const k=Math.min(1,Math.max(0,(t-.4)/3.6)),e=k*k*(3-2*k),top=vcam.position.clone(),look=vcam.quaternion.clone();
    vcam.up.set(0,1,0);vcam.position.copy(P(215,830,2.4));vcam.lookAt(P(190,350,1.6));
    const street=vcam.quaternion.clone();vcam.position.lerp(top,e);vcam.quaternion.copy(street).slerp(look,e);vcam.updateMatrixWorld();
  }
  R.render(village,vcam);
}
