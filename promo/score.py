"""Zox UI • 20 bars for sampled instruments at 120 bpm.
The score reads single notes, drum hits and room responses from the local
Logic library. The only file it exports is the arranged stereo music bed.
"""
import subprocess
from functools import lru_cache
from pathlib import Path
import wave
import numpy as np

SR=48000
N=40*SR
logic=Path('/Library/Application Support/Logic')
alchemy=logic/'Alchemy Samples'
kits=logic/'Ultrabeat Samples'
piano=logic/'EXS Factory Samples/01 Acoustic Pianos/Steinway Piano_consolidated.caf'
rooms=Path('/Library/Audio/Impulse Responses/Apple')
assert piano.exists() and piano.stat().st_size==183959552, 'This arrangement requires the local 44.1 kHz Steinway bank. Use media/Score.wav for a normal render.'

def rms(x):
    return np.sqrt(np.mean(np.square(x)))

def band(x,lo=0,hi=22000):
    # Linear-phase EQ with padding around the transient.
    fftlen=1 << (len(x)+8191).bit_length()
    freq=np.fft.rfftfreq(fftlen,1/SR)
    gain=1/np.sqrt(1+(freq/hi)**6)
    if lo: gain/=np.sqrt(1+(lo/np.maximum(freq,.01))**6)
    return np.fft.irfft(np.fft.rfft(x,fftlen,axis=0)*gain[:,None],axis=0)[:len(x)]

@lru_cache(None)
def take(path,shift=0,start=0,stop=None):
    # FFmpeg's polyphase Kaiser-windowed sinc sampler. Round only the sample
    # clock, never a note or an event position.
    cmd=['ffmpeg','-nostdin','-v','error']
    if start:cmd+=['-ss',str(start)]
    if stop:cmd+=['-t',str(stop)]
    cmd+=['-i',str(path)]
    if shift:
        cmd+=['-af',f'asetrate={round(44100*2**(shift/12))},aresample=48000:filter_size=96:phase_shift=12:cutoff=0.969:kaiser_beta=13']
    cmd+=['-ar',str(SR),'-ac','2','-f','f32le','-']
    x=np.frombuffer(subprocess.check_output(cmd),'<f4').reshape(-1,2).astype(np.float64)
    assert len(x) and np.max(abs(x[:,0]))>0
    return x

def db(v):return 10**(v/20)
tracks={key:np.zeros((N,2)) for key in ('kick','kit','bass','keys','motif','pads','air','delay')}
def send(bus,at,src,level,pan=0,life=6,attack=.001,release=.025,decay=0,reverse=False):
    y=src[:round(SR*life)]
    if reverse:y=y[::-1]
    size=len(y)
    x=np.arange(size)/SR
    env=np.exp(-decay*x) if decay else np.ones(size)
    if attack:env*=np.sin(np.pi*.5*np.minimum(1,x/attack))**2
    if release:env*=np.sin(np.pi*.5*np.minimum(1,(size/SR-x)/release))**2
    sound=y*env[:,None]
    # Peak trim plus a short-window energy reference on sustained notes.
    peak=np.abs(sound).max()
    if bus in ('keys','motif','pads','bass'):
        windows=sound[:size//2400*2400].reshape(-1,4800)
        body=np.max(np.mean(windows**2,axis=1))**.5
        peak=max(.64*peak,2.30*body)
    if peak<1e-8:return
    sound*=db(level)/peak*np.sqrt([1-pan,1+pan])
    onset=round(at*SR)
    first=max(0,-onset)
    last=min(size,N-onset)
    if first<last:tracks[bus][onset+first:onset+last]+=sound[first:last]

# Local Steinway multi-sample offsets, in seconds, for two touch layers.
# Pitch numbers use MIDI, with 60 as middle C.
pp={45:675.0041,48:686.3586,51:702.1714,54:717.5895,57:732.9611,60:749.9117,
    63:755.6934,66:776.0341,69:787.9924,72:802.0172,75:813.6969,78:818.8053,81:829.2775}
mp={48:902.9079,51:905.9962,54:910.0829,57:913.1712,60:916.2594,63:919.3477,
    66:922.3663,69:926.3833,72:929.4019,75:932.4205,78:935.4391,81:938.4577,84:941.4763}
def nearest(mapping,n):return min(mapping,key=lambda k:abs(n-k))
def mapped(name,notes,base=24):
    chroma={'C':0,'D':2,'E':4,'F':5,'F#':6,'G':7,'A':9}
    return {base+int(n[-1])*12+chroma[n[:-1]]:alchemy/f'{name}/{name.split("/")[-1]} {n}.wav' for n in notes.split()}

sounds={
    'mk2':mapped('Keys/Electric Pianos/EPiano Mrk II','C1 F#1 C2 F#2 C3 F#3'),
    'sky':mapped('Pads/Digital/Beautiful Sky','C2 C3 C4 C5'),
    'ocean':mapped('Pads/Digital/Oceaxe Pad','C1 C2 C3 C4 C5',36),
    'sub':mapped('Bass/Digital Bass/CBass Sub','C0 F0 A0 C1 F1 A1 D2 A2'),
    'pluck':mapped('Synth/Analog/Short Saw','C1 A1 C2 F#2 A2 C3 F#3 A3 C4 F#4 A4 C5 F#5'),
    'digital':mapped('Bass/Analog Bass/80s Digital Bass/80s Digital Bass ff','C0 D0 E0 F#0 C1 D1 E1 F#1 C2 D2 E2 F#2')
}
# The electric bass has the same filename prefix as the velocity layer.
@lru_cache(None)
def play(kind,n):
    if kind in ('p','mp'):
        bank=pp if kind=='p' else mp
        root=nearest(bank,n)
        x=take(piano,n-root-.075,bank[root]-.001,2.93)
        return band(x,65,9200 if kind=='mp' else 7200)
    m=sounds[kind]
    root=nearest(m,n)
    x=take(m[root],n-root)
    return band(x,*{'mk2':(98,6800),'sky':(200,7200),'ocean':(164,4300),
                    'sub':(27,210),'digital':(72,1900),'pluck':(196,3200)}[kind])

def struck(t,n,v,hold=.8,pan=0,bright=False):
    send('motif',t,play('mp' if bright else 'p',n),v,pan,hold,.001,min(.38,hold*.47),1.4)
    send('keys',t+.006,play('mk2',n-12),v-6.0,-pan*.74,hold*.94,.004,.16,2.8)
def pulse(t,n,v,pan=0,l=.31):
    send('keys',t,play('mk2',n),v,pan,l,.002,.083,6)
    send('keys',t+.002,play('pluck',n+12),v-8,pan*.78,.128,.006,.084,17)
def low(t,n,v,hold):
    send('bass',t,play('sub',n),v,0,hold,.014,.064,.95)
    send('bass',t+.001,play('digital',n+12),v-6.8,0,min(hold,.50),.004,.082,4.1)
def chord(t,notes,v,hold,wide=.42):
    for k,n in enumerate(notes):
        p=(k/(len(notes)-1)*2-1)*wide
        send('keys',t+.008*k,play('mk2',n),v-.72*k,p,hold,.016,min(.57,hold*.5),.75)
def drift(t,notes,v,hold):
    for i,n in enumerate(notes):
        pan=(-.63,.56,-.24,.29)[i]
        send('pads',t+.026*i,play('sky' if i%2==0 else 'ocean',n),v-.6*i,pan,hold,.43,min(1.1,hold*.52),.12)

def kit(name,drum):
    return kits/'Drum Machine Designer'/(name+' GB')/f'{drum}_{name.replace(" ","")}_GB.aif'
drums={
 'kick':(kit('Deep Tech','Kick_2'),0,32,12500),'click':(kit('Beat Machine','Click'),-2,670,10100),
 'snap':(kit('Beat Machine','Snap'),-1,260,12300),'rim':(kit('Beat Machine','Rim'),-1,305,7600),
 'clap':(kit('Deep Tech','Clap_1'),-1,480,10200),'block':(kit('Deep Tech','Block'),2,210,4500),
 'hat':(kit('Neon','Hi-Hat_2'),-1,4700,14800),'air':(kit('Beat Machine','Hi-Hat_Open'),0,4200,14000),
 'shaker':(kit('Deep Tech','Shaker_2'),1,3100,12600),'dust':(kit('Silverlake','Noise_Sweep'),-3,1450,8100),
 'tap':(kits/'Boutique 808/GB_Tasty808_Rim.aif',-3,370,9200),
 'impact':(kit('Deep Tech','Impact'),-2,42,4400)
}
@lru_cache(None)
def hit(name):
    path,shift,lo,hi=drums[name]
    return band(take(path,shift),lo,hi)
def drum(name,t,v,pan=0,life=1,decay=0):
    send('kit',t,hit(name),v,pan,life,.00018,min(life*.4,.055),decay)
kicks=[]
def kick(t,level=-7.3):
    kicks.append(t)
    send('kick',t,hit('kick'),level,0,.407,.0003,.121,2.6)
    drum('click',t,level-13,-.08,.052)
def snap(t,v=-13.4):
    drum('snap',t-.031,v,.13,.23)
    drum('clap',t-.027,v-4.7,-.21,.18)
    drum('rim',t+.001,v-2.2,-.04,.128,5)

# Opening and reprise. The three high notes leave room for the mechanical
# sound of the thumb, then return on the clean white end card.
drift(-.22,[54,62,69],-27.0,3.85)
chord(.018,[47,54,62,64],-22.3,2.7)
low(.022,35,-14.4,1.64)
send('air',-.06,hit('impact'),-15,-.04,.52)
for t,n,l,pan,d in [(.485,71,-16,-.25,.90),(1.238,76,-18,.24,.57),(1.986,78,-14,.08,1.72),
                    (2.746,69,-18,-.29,1.02),(3.006,74,-17,.21,1.28)]:
    struck(t,n,l,d,pan)
chord(2.006,[50,55,59,66],-21.9,2)
low(2.012,31,-14,1.28)
drift(2.30,[55,59,66],-28,2.39)
for t,n,v in [(3.752,57,-22),(4.002,62,-19),(4.245,64,-19),(4.503,69,-16),(4.878,73,-19),(5.248,76,-19),(5.497,71,-17)]:
    pulse(t,n,v,.2 if n%2 else -.16)
chord(4,[52,57,61,66],-23.7,1.38)
low(4.46,33,-14.5,.71)
# Three contrasting entries. Accented 16ths follow the grid opening and
# the account filter, with shorter bass gates around the typing passage.
for t,notes,v,hold in [
    (6,[50,57,61,66],-21.6,1.15),(7.51,[54,57,62],-25,.44),
    (8,[47,54,59,62],-21.3,1.41),(10,[47,54,57,62],-21,1.74),
    (12,[49,52,59,64],-22,1.34),(13.52,[52,57,61],-25,.43),
    (14,[50,57,62,64],-20.6,1.70),(16,[47,54,59,62],-21,1.44),
    (18,[52,57,59,66],-21.8,1.45),(19.51,[52,57,61],-24,.40),
    (24,[52,59,62,66],-21.6,2.05),(26,[50,55,59,66],-23,1.17),
    (28,[47,54,57,62],-20.5,1.37),(29.51,[54,59,62],-23.8,.44),
    (30,[50,57,61,64],-21,1.42),(32,[47,54,59,62],-20.7,1.77),
    (34,[52,57,61,66],-21.9,1.52)]:
    chord(t,notes,v,hold)
for t,notes,v,hold in [(5.62,[62,66,69],-29.5,2.8),(7.71,[59,62,66],-28,2.85),
         (9.67,[54,62,69],-25.7,2.9),(11.73,[52,61,71],-27,2.71),
         (13.63,[54,62,69],-26.8,2.94),(15.70,[55,62,71],-26.5,2.7),
         (17.72,[57,61,69],-27,2.55),(23.72,[59,67,74],-26,2.84),
         (25.66,[55,62,69],-27,2.1),(27.72,[54,62,69],-28,2.79),
         (29.72,[57,61,66],-27,2.81),(31.76,[55,62,71],-26,2.75),
         (33.70,[57,61,69],-27,2.23),(35.85,[57,62,69],-27.8,3.74)]:
    drift(t,notes,v,hold)
for off,root,gates in [
    (6,38,[(0,.47),(.762,.38),(1.27,.21),(1.51,.35)]),
    (8,31,[(0,.72),(.88,.34),(1.38,.28)]),
    (10,35,[(0,.68),(.77,.33),(1.26,.59)]),
    (12,33,[(0,.38),(.51,.57),(1.26,.20),(1.50,.38)]),
    (14,30,[(0,.72),(.759,.21),(1.13,.58)]),
    (16,31,[(0,.57),(.755,.35),(1.24,.48),(1.78,.15)]),
    (18,33,[(0,.45),(.635,.34),(1.01,.32),(1.388,.22)]),
    (24,40,[(0,1.16)]),(26,31,[(.01,.68),(.884,.33)]),
    (28,35,[(0,.58),(.758,.41),(1.254,.42),(1.758,.17)]),
    (30,30,[(0,.578),(.762,.375),(1.128,.29),(1.51,.32)]),
    (32,31,[(0,.69),(.878,.36),(1.38,.46)]),
    (34,33,[(0,.57),(.758,.32),(1.14,.51)])]:
    for i,(p,dur) in enumerate(gates):
        low(off+p,root+(12 if dur<=.2 else 0),(-15.5 if off in (24,26) else -10.9)-[0,1.5,1.2,2.3][i],dur)
# Electric piano ostinato, answered by the sampled Steinway.
for t,notes in [
    (6,[62,69,66,71,69]),(8,[59,66,62,69,66]),
    (10,[59,66,62,69,64]),(12,[61,69,64,71,69]),
    (14,[62,69,66,73,69]),(16,[59,67,62,71,66]),
    (18,[61,69,64,71,69]),(28,[59,66,62,69,71]),
    (30,[61,69,66,73,71]),(32,[59,66,62,69,71]),(34,[61,69,64,71,73])]:
    for j,(p,n) in enumerate(zip([.254,.627,.88,1.255,1.753],notes)):
        if (t,j) in [(8,4),(10,2),(10,3),(14,1),(18,4),(34,4)]:continue
        pulse(t+p,n,[-19,-23,-20,-20,-22][j]-(3 if t in (10,14) else 0),[-.29,.23,-.06,.24,-.21][j])
for t,n,v,l,p in [
    (6.001,78,-14.8,1.03,.08),(6.757,76,-18,.55,-.19),(7.494,73,-17,.43,.31),
    (7.996,74,-15.8,.91,-.09),(8.763,71,-17,.51,.19),(9.127,69,-20,.48,-.17),
    (9.992,76,-15.2,1.24,.09),(10.735,78,-17.7,.70,.30),(11.485,81,-15,.9,-.17),
    (12.253,76,-17,.68,.21),(13.008,73,-16,.57,-.25),(13.494,71,-18.8,.42,.14),
    (13.997,69,-15,1.34,-.06),(14.753,74,-17,.70,.23),(15.257,76,-17,.62,-.23),
    (15.999,78,-15.4,.81,.12),(16.767,76,-16,.49,-.25),(17.247,74,-18,.59,.25),
    (17.997,73,-14.7,.84,-.13),(18.741,69,-16.5,.83,.18),(19.367,71,-20,.43,.07),
    (24.002,66,-16.8,1.47,.16),(24.758,71,-19.8,.61,-.29),(25.499,74,-19.2,.8,.14),
    (26.021,69,-17.1,.78,-.15),(26.750,71,-19,.55,.18),
    (28.002,71,-14.4,.69,-.08),(28.376,76,-17.1,.48,-.22),(28.756,78,-15.6,.83,.21),
    (29.501,81,-17.1,.72,-.16),(30.004,78,-14.9,.91,.14),(30.758,76,-17,.53,-.28),
    (31.423,73,-17,.56,.16),(31.994,74,-14.1,1.08,-.08),(32.748,71,-16.4,.59,.23),
    (33.375,69,-18.1,.48,-.24),(33.993,76,-15.1,.91,.08),(34.751,73,-17,.73,-.21)]:
    struck(t,n,v,l,p,t in (7.996,9.992,11.485,17.997,28.002,28.756,31.994))
for t,n in [(24.374,59),(24.879,64),(25.252,66),(25.876,71),(26.246,62),(26.618,66),(26.996,69),(27.372,71)]:
    pulse(t,n,-23,.32 if n%2 else -.30,.254)
# Two bars for the single-page reveal. As the page settles, thin the
# offbeats and let the acoustic notes ring out above the electric piano.
drift(19.68,[54,62,69],-27.2,2.67)
chord(20,[50,57,61,66],-21.8,1.86)
drift(21.68,[55,62,69],-27.4,2.59)
chord(22,[50,55,59,66],-22.5,1.69)
for t,n,v,hold in [(20,38,-11.7,.79),(20.88,38,-14,.48),(21.49,33,-14,.33),
                   (22,31,-12,.9),(22.88,31,-15.5,.49)]:
    low(t,n,v,hold)
for t,n,level,hold,pan in [(20.002,74,-15.2,1.16,-.08),(20.747,78,-17.4,.81,.2),
                           (21.493,76,-18.4,.58,-.21),(22.006,71,-15.9,1.12,.09),
                           (22.754,69,-18.4,.86,-.15)]:
    struck(t,n,level,hold,pan)
for t,n,pan in [(20.254,62,-.18),(20.627,69,.27),(21.25,66,-.23),(21.75,64,.15),
                (22.253,59,-.26),(22.625,66,.18),(23.251,62,-.21)]:
    pulse(t,n,-21.6,pan,.32)
for t,level in [(20,-7.9),(20.875,-10.7),(21.5,-10.4),(22,-8.4),(22.875,-10.9)]:
    kick(t,level)
for t in (20,22):
    snap(t+1,-15.5)
    for j,e in enumerate((.253,.754,1.25)):
        drum('hat',t+e,-23-j,.21 if j%2 else -.2,.158,8)
# The swing is confined to the small percussion. The kick stays on frame.
for t in [6,8,10,12,14,16,18,28,30,32,34]:
    for count in {6:[0,.75,1.52],8:[0,.875,1.50],10:[0,1.26],12:[0,.75,1.0,1.63],
                  14:[0,.75,1.50],16:[0,1.00,1.75],18:[0,.75,1.125],28:[0,.75,1.26,1.75],
                  30:[0,.875,1.50],32:[0,.75,1.0,1.50],34:[0,.75,1.125]}[t]:
        kick(t+count,-7.1 if count==0 else -9.35)
    for offset in ([1.] if t in (6,10,18,34) else [.50,1.50]):
        snap(t+offset,-13.5 if offset>=1 else -15.2)
    for i,e in enumerate((.253,.628,.756,1.128,1.251,1.626,1.749)):
        if (t in (10,14,34) and i%2) or t+e>35.26 or 19.25<t+e<20:continue
        drum('air' if i==4 else 'hat',t+e,[-23,-28,-20,-27,-22,-27,-24][i],.28 if i%2 else -.16,.148,10)
    if t in (8,12,16,28,30,32):
        for i in range(8):
            drum('shaker',t+i*.25+.014,-29 if not i%2 else -24.8,.35,.11,5.1)
for t in (4.254,4.753,5.248,5.495,5.747,6.379,7.875,9.127,13.388,16.375,
          17.497,19.252,24.74,25.25,25.76,26.375,27.37,28.25,28.48,29.88,30.72,31.407,32.625):
    drum('tap',t,-21.5,.17 if int(t*4)%2 else -.21,.15)
for t in (2.,4.5,10.,14.,18.,20.,24.,28.,32.,36.):
    send('air',t-.008,hit('impact'),-13.5 if t in [10.,24.,28.,36.] else -18.5,0,.43)
for t in (1.99,5.98,9.99,13.99,17.98,19.96,23.96,27.98,31.98,35.98):
    send('air',t-.82,hit('dust'),-25 if t!=27.98 else -21,-.15,.82,.04,.38,1.25,True)
    send('air',t-.49,play('mp',78 if t!=23.96 else 71),-22,.26,.49,.031,.25,2.7,True)

# Final cadence. The last piano transient is aligned to the arrival of the name.
low(36.01,38,-13.3,1.87)
chord(36.002,[50,57,62,66],-21,2.87)
struck(36,71,-15.5,1.17,-.16)
struck(36.751,76,-17.4,1.26,.23)
struck(37.246,78,-14.3,2.24,.03,True)
send('keys',37.259,play('p',62),-21.2,-.24,2.23,.005,.8,.8)
send('keys',37.266,play('p',69),-22.5,.18,2.41,.003,.64,.8)

def room(x,name,offset,lo,hi):
    # Convolve both channels with a real stereo Space Designer response.
    impulse=take(next(rooms.rglob(name)))
    delay=round(offset*SR)
    n=1 << (len(x)+len(impulse)-1).bit_length()
    y=np.zeros_like(x)
    for ch in range(2):
        mix=np.fft.rfft(x[:,ch],n)*np.fft.rfft(impulse[:,ch],n)
        y[delay:,ch]=np.fft.irfft(mix,n)[:len(x)-delay]
    y=band(y,lo,hi)
    return y*rms(x)/rms(y)

for dt,level,side in [(.375,-13.7,.54),(.75,-19,-.62),(1.125,-26,.31)]:
    lag=round(SR*dt)
    tracks['delay'][lag:]+=tracks['motif'][:-lag,::-1]*db(level)*np.sqrt([1-side,1+side])
tracks['delay']=band(tracks['delay'],470,5800)
plate=room(tracks['kit']*.51+tracks['keys']*.51+tracks['motif']*.9,'1.3s_Soft Plate.SDIR',.025,295,7600)
hall=room(tracks['motif']+tracks['keys']*.38+tracks['pads']*.46,'03.9s Prince Hall One-OST.SDIR',.043,255,8100)
duck=np.ones(N)
for t in kicks:
    start=round(SR*(t-.012));length=round(.355*SR)
    b=np.arange(length)/SR
    duck[start:start+length]*=1-np.minimum(1,b/.014)**2*np.exp(-np.maximum(0,b-.04)*12)
for bus,x in tracks.items():
    if rms(x)>1e-9:print(bus,round(20*np.log10(rms(x)),2),round(20*np.log10(abs(x).max()),2))
tone=(tracks['keys']*.97+tracks['pads']*.79+tracks['motif']*1.235+
      tracks['delay']*1.18+plate*.21+hall*.38)
y=(tone*(.74+.26*duck[:,None])+tracks['bass']*(.27+.62*duck[:,None])+
   tracks['kick']*.98+tracks['kit']*.95+tracks['air'])
# Remove subsonics. Tame only the loudest peaks before printing the stereo mix.
y=band(y,25,18500)
y=.91*np.tanh(y*.96)
y[-int(SR*.74):]*=np.cos(np.linspace(0,np.pi/2,int(SR*.74))[:,None])**2
print('score RMS',20*np.log10(rms(y)),'peak',20*np.log10(abs(y).max()))
with wave.open('promo/media/Score.wav','wb') as w:
    w.setparams((2,2,SR,N,'NONE','not compressed'))
    w.writeframes(np.rint(y*32767).astype('<i2').tobytes())
