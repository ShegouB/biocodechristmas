// Music, positional wing buzz, sound cues and vibration. All synthesized, no files.
let rain=null,mix=null,pan=null,nextBeat=0,beat=0,heard={},notes=0;
function setupMix(){
  mix=audio.createGain();mix.connect(audio.destination);
  pan=audio.createStereoPanner?audio.createStereoPanner():audio.createGain();
  vol.disconnect();vol.connect(pan);pan.connect(audio.destination);
}
function tone(freq,len,level,type="sine",at=audio.currentTime,attack=.02){
  const o=audio.createOscillator(),v=audio.createGain();o.type=type;o.frequency.value=freq;
  v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(level,at+attack);v.gain.exponentialRampToValueAtTime(.0001,at+len);
  o.connect(v);v.connect(mix);o.start(at);o.stop(at+len+.05);notes++;
}
const chord=(list,len,level,gap=0)=>list.forEach((f,i)=>tone(f,len,level,"triangle",audio.currentTime+i*gap,.04));
const buzz=ms=>{if(save.sound&&navigator.vibrate)try{navigator.vibrate(ms);}catch(e){}};
// How tense each moment is: seconds between beats, heartbeat level, melody
function mood(){
  if(S==="hunt"||S==="room")return {step:.85-route.length*.12-(feed?.2:0),heart:.22,line:[220,262,294,262,330,294]};
  if(S==="defend")return {step:.8-Math.min(1,t/40)*.5,heart:.18+t/300,line:[196,233,262,233,294,262]};
  if(S==="swarm")return {step:.26,heart:.3,line:[220,233,220,311,220,233,330,311]};
  if(S==="menu"||S==="sleep")return {step:1.6,heart:0,line:[220,330,294,392,262]};
  return null;
}
function cue(){
  if(heard.state!==S){
    if(S==="turn"){tone(55,3.5,.35,"sawtooth",audio.currentTime,1.5);chord([233,277,330],3,.07,.5);buzz([60,80,200]);}
    if(S==="swarm")buzz([30,40,30,40,30]);
    if(S==="dawn"){const safe=route.filter(i=>bitesAt(i,plan)<3).length;chord(safe>1?[262,330,392,523]:[220,262,311],3.5,.1,.22);buzz(safe>1?[80,60,80]:250);}
    heard.state=S;
  }
  if(route.length>(heard.fed||0)&&S!=="turn"){chord([392,523],.8,.12,.1);buzz(90);}
  if(coins<heard.coins){chord([523,784],.35,.12,.07);buzz(25);}
  if(used&&!heard.used){chord([330,440,660],1,.12,.09);buzz(60);}
  heard.fed=route.length;heard.coins=coins;heard.used=used;
}
function soundTick(){
  if(!audio)return;
  if(!mix)setupMix();
  const on=save.sound&&!paused;mix.gain.value=on?1:0;
  if(pan.pan){const side=wide&&S==="hunt"?(422-m.y)/422:(m.x-195)/195;pan.pan.value=S==="black"?Math.max(-1,Math.min(1,(t-2.5)/2)):Math.max(-1,Math.min(1,side));}
  if(!on)return;
  cue();
  if(!rain){const b=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const src=audio.createBufferSource(),low=audio.createBiquadFilter();src.buffer=b;src.loop=true;low.type="lowpass";low.frequency.value=1800;rain=audio.createGain();src.connect(low).connect(rain).connect(mix);src.start();}
  rain.gain.value=night===3&&["hunt","room","turn","defend","swarm"].includes(S)?.05:0;
  const now=audio.currentTime,md=mood();
  if(!md||now<nextBeat)return;
  nextBeat=now+md.step;beat++;
  if(md.heart){tone(62,.22,md.heart,"sine",now,.01);tone(50,.25,md.heart*.7,"sine",now+.16,.01);}
  if(beat%2===0||S==="swarm")tone(md.line[(beat>>1)%md.line.length],md.step*1.8,.05,"triangle",now,.08);
  if(beat%8===1)tone(md.line[0]/2,md.step*7,.05,"sine",now,.6);
}
