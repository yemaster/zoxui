"""Decode both releases and verify timing, frame count, and brightness changes."""
from pathlib import Path
import subprocess, json
import numpy as np

for name in ("1080p","4K"):
    movie=Path("promo/output") / f"Zox-UI-{name}.mp4"
    probe = json.loads(subprocess.check_output(["ffprobe","-v","error","-of","json","-show_streams",str(movie)]))
    v,a = probe['streams']
    assert (v["width"],v["height"])==((3840,2160) if name=="4K" else (1920,1080))
    assert v["avg_frame_rate"]=="60/1" and int(v["nb_frames"])==2400
    assert a["channels"]==2 and a["sample_rate"]=="48000"
    assert all(abs(float(stream["duration"])-40.)<.005 for stream in (a,v))
    rgb=subprocess.check_output(["ffmpeg","-v","error","-xerror","-i",str(movie),"-an","-vf","scale=160:90:flags=area,format=gray","-f","rawvideo","pipe:1"])
    data=np.frombuffer(rgb,dtype="uint8").reshape((-1,90,160))
    assert len(data)==2400
    delta=np.abs(np.diff(data.astype(np.int16),axis=0)).mean(axis=(1,2))
    print(name, v["codec_name"],a["codec_name"],"frames",len(data),"time",v["duration"],"largest cuts")
    cuts=[]
    for i in np.argsort(delta)[::-1]:
        if all(abs(k-i)>14 for k in cuts):
            cuts.append(i)
            print(f'  {i/60:5.2f} s  {delta[i]:.2f}')
        if len(cuts)==11:break
    print('darkest light level',round(float(data.mean((1,2)).min()),3),'brightest',round(float(data.mean((1,2)).max()),3))
    sound = subprocess.check_output(["ffmpeg","-v","error","-xerror","-i",str(movie),"-vn","-ac","2","-ar","48000","-f","f32le","pipe:1"])
    audio=np.frombuffer(sound,np.float32).reshape(-1,2)
    assert abs(len(audio)-40*48000)<1025 and np.max(np.abs(audio))<1
    print('stereo samples',len(audio),'RMS',round(10*np.log10(np.mean(audio**2)),1),'peak',round(20*np.log10(np.max(np.abs(audio))),1))
