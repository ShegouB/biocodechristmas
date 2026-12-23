import math, random, subprocess, sys, wave
import numpy as np
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

HBB=("ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAAC"
     "GTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGGCTGCTGGTGGTCTACCCTTGGACCCAG"
     "AGGTTCTTTGAG")
SEQ=HBB[:121]; MUT=19; FPS=30; RATE=44100
COL={"A":(230,57,70),"T":(255,209,102),"G":(76,201,240),"C":(248,249,250)}
NOTE={"A":440.0,"T":523.25,"G":659.25,"C":783.99}
F={"C":523.25,"D":587.33,"E":659.25,"F":698.46,"G":783.99}
BG=(11,19,43); WHITE=(255,255,255); GOLD=(255,209,102)
MEL=("E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 "
     "F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4").split()
LINES=["Jingle genes, jingle genes,","all along the strand!",
       "Oh what fun it is to read what the","double helix planned!"]
T1=9.5; BEAT=0.42; T2=T1+32*BEAT; T3=T2+8; END=T3+5.5

audio=np.zeros(int(END*RATE)+RATE)
def bell(f,start,dur,vol=1.0):
    t=np.arange(int(RATE*dur))/RATE
    s=np.sin(2*np.pi*f*t)+0.3*np.sin(4*np.pi*f*t)
    s*=np.minimum(1,t/0.008)*np.minimum(1,(dur-t)/0.02)*np.exp(-3*t)*vol
    i=int(start*RATE); audio[i:i+len(s)]+=s
for i,b in enumerate(SEQ): bell(NOTE[b],0.3+i*0.068,0.25,0.5)
t=T1
for n in MEL:
    d=float(n[1:])*BEAT; bell(F[n[0]],t,d); bell(F[n[0]]/4,t,d,0.35); t+=d
for i,b in enumerate("GAG"): bell(NOTE[b],T2+1+i*0.45,0.6)
for i,b in enumerate("GTG"): bell(NOTE[b],T2+4+i*0.45,0.6)
for k,n in enumerate("CEGC"): bell(F[n]*(2 if k==3 else 1),T3+0.2+k*0.3,2.5,0.7)
pcm=(audio[:int(END*RATE)]/np.abs(audio).max()*0.8*32767).astype(np.int16)
with wave.open("song.wav","wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(pcm.tobytes())

from matplotlib import font_manager
FD=font_manager.findfont("DejaVu Sans:bold")
cache={}
def font(s):
    if s not in cache: cache[s]=ImageFont.truetype(FD,s)
    return cache[s]

def render(W,H,name,wide):
    random.seed(1)
    snow=[(random.random()*W,random.random()*H,random.uniform(40,110),random.uniform(1.5,4)) for _ in range(130)]
    if wide: cx,top,dx,dy,cap_x,cap_y,cw=560,185,46,72,1490,430,780
    else:    cx,top,dx,dy,cap_x,cap_y,cw=540,200,47,72,540,1140,1000
    pos=[(cx+(c-r)*dx,top+r*dy) for r in range(11) for c in range(2*r+1)]
    def text(d,y,s,size,fill=WHITE):
        while d.textlength(s,font=font(size))>cw: size-=2
        d.text((cap_x,y),s,font=font(size),fill=fill,anchor="mm")
    def ball(d,x,y,r,fill,letter,lc,size=26):
        d.ellipse([x-r,y-r,x+r,y+r],fill=fill)
        d.text((x,y),letter,font=font(size),fill=lc,anchor="mm")
    p=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),"-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24",
        "-s",f"{W}x{H}","-r",str(FPS),"-i","-","-i","song.wav","-c:v","libx264","-preset","veryfast",
        "-crf","20","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest",
        "-movflags","+faststart",name],stdin=subprocess.PIPE)
    for n in range(int(END*FPS)):
        t=n/FPS
        im=Image.new("RGB",(W,H),BG); d=ImageDraw.Draw(im)
        for x,y,v,r in snow:
            yy=(y+v*t)%H; xx=x+12*math.sin(t+y)
            d.ellipse([xx-r,yy-r,xx+r,yy+r],fill=(120,135,170))
        shown=len(SEQ) if t>=T1 else max(0,int((t-0.3)/0.068)+1)
        beat=int((t-T1)/BEAT) if T1<=t<T2 else -1
        d.rectangle([cx-52,top+10*dy+40,cx+52,top+10*dy+120],fill=(127,85,57))
        for i,(x,y) in enumerate(pos[:shown]):
            fill=(27,67,50); r=22; b=SEQ[i]; lc=COL[b]
            if beat>=0 and (i*7+beat*3)%11==0: fill=(64,145,108); r=26
            if T2<=t<T3 and i in (18,19,20):
                fill=(90,90,120); r=26
                if i==MUT and t>T2+4: fill=WHITE; r=31; b="T"; lc=(208,0,0)
            ball(d,x,y,r,fill,b,lc)
        if t>=T1:
            sx,sy=cx,top-78; R=48+4*math.sin(t*7)
            d.polygon([(sx+(R if k%2==0 else R*0.42)*math.sin(k*math.pi/5),
                        sy-(R if k%2==0 else R*0.42)*math.cos(k*math.pi/5)) for k in range(10)],fill=GOLD)
        y=cap_y
        if t<T1:
            text(d,y,"Every base has a note",54,GOLD)
            text(d,y+75,"Listen to the HBB gene grow",40)
            for k,b in enumerate("ATGC"):
                ball(d,cap_x-165+k*110,y+160,34,(27,67,50),b,COL[b],36)
        elif t<T2:
            if wide:
                for k,l in enumerate(LINES):
                    text(d,y+k*85,l,46,GOLD if int((t-T1)/BEAT/8)==k else (150,160,190))
            else:
                k=min(3,int((t-T1)/BEAT/8))
                text(d,y,LINES[k],52,GOLD)
                if k<3: text(d,y+85,LINES[k+1],36,(150,160,190))
        elif t<T3:
            after=t>T2+4
            text(d,y,"One letter changes" if after else "Listen: codon GAG",52,GOLD)
            text(d,y+75,"GAG to GTG: Glu to Val" if after else "It codes for glutamate (Glu)",42)
            if after:
                text(d,y+140,"Two copies cause sickle cell disease.",34)
                text(d,y+185,"One copy: carrier (sickle cell trait).",34)
        else:
            text(d,y,"Merry Christmas!",68,GOLD)
            text(d,y+85,"Boris Djagou | GitHub: ShegouB",40)
            text(d,y+150,"Next: a wish hidden in codons",36)
        p.stdin.write(im.tobytes())
    p.stdin.close(); assert p.wait()==0

render(1920,1080,"dna_christmas_youtube.mp4",True)
render(1080,1350,"dna_christmas_facebook.mp4",False)
