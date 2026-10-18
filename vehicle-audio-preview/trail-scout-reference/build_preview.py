"""Original Trail Scout engine synthesis, informed by broad reference spectral traits."""
from pathlib import Path
import sys,json,csv,base64
import numpy as np
ROOT=Path(__file__).resolve().parent
PARENT=ROOT.parent
sys.path.insert(0,str(PARENT/'.build-deps'))
import soundfile as sf
SR=48000
rng=np.random.default_rng(771803)
assets=[]
ref,refsr=sf.read(PARENT/'reference-audio.wav')
f=np.fft.rfftfreq(len(ref),1/refsr)
power=abs(np.fft.rfft(ref*np.hanning(len(ref))))**2
reference_summary={
 'source':'User-provided videoplayback.mp4; analysis only, no waveform samples reused.',
 'duration':len(ref)/refsr,
 'energy_fraction_45_220_hz':round(float(sum(power[(f>=45)&(f<220)])/sum(power)),4),
 'energy_fraction_220_1200_hz':round(float(sum(power[(f>=220)&(f<1200)])/sum(power)),4),
 'interpretation':'Low-frequency emphasis used as a broad timbral guide. Vehicle make and cylinder count are not identified from the reference.'}

def shaped_noise(n,lo,hi):
    f=np.fft.rfftfreq(n,1/SR)
    x=np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*(1-np.exp(-(f/lo)**4))*np.exp(-(f/hi)**4),n)
    return x/max(np.std(x),1e-12)

def engine(seconds,rpm,loop=False,load=.6):
    n=round(seconds*SR);t=np.arange(n)/SR
    if np.isscalar(rpm):
        cycles=round(rpm/120*seconds)
        ph=2*np.pi*(cycles*t/seconds+.004*np.sin(2*np.pi*2*t/seconds)+.002*np.sin(2*np.pi*7*t/seconds))
        r=np.full(n,rpm)
    else:
        r=np.asarray(rpm)
        ph=2*np.pi*np.cumsum(r/120)/SR+.012*np.sin(2*np.pi*8*t)
    # Six original pressure events per 720-degree cycle; slight cylinder imbalance.
    offsets=np.array([0,.1678,.334,.5,.6678,.834])
    weights=np.array([1,.86,1.04,.94,.98,.89])
    x=np.zeros(n)
    for k in range(1,133):
        bank=np.sum(weights*np.exp(-2j*np.pi*k*offsets))/6
        bank+=.014*np.exp(1j*.91*k)
        freq=k*r/120
        body=.8+2.2*np.exp(-.5*((freq-110)/62)**2)+.8*np.exp(-.5*((freq-230)/125)**2)
        bark=1+load*.8*np.exp(-.5*((freq-610)/300)**2)
        shape=np.exp(-freq/(1100+load*700)) / (1+(k/6)**1.15)
        x+=abs(bank)*body*bark*shape*np.sin(k*ph+np.angle(bank)+.38)
    # Mechanically gated exhaust texture; no environmental/background recording.
    pulses=(.5+.5*np.sin(6*ph+.5))**6
    x+=.035*shaped_noise(n,320,2700)*pulses
    x+=.009*np.sin(12*ph+.3*np.sin(6*ph))
    return x*(1+.025*np.sin(2*np.pi*3*t/seconds))

def finish(x,loop,target=-20):
    n=len(x);f=np.fft.rfftfreq(n,1/SR)
    x-=np.mean(x)
    x=np.fft.irfft(np.fft.rfft(x)*(1-np.exp(-(f/48)**6))*np.exp(-(f/9000)**6),n)
    x=np.tanh(x/max(np.std(x),1e-12)*.39)
    if not loop:
        a=min(480,n//4);b=min(2400,n//4)
        x[:a]*=np.sin(np.linspace(0,np.pi/2,a))**2
        x[-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2
    x*=10**(target/20)/max(np.sqrt(np.mean(x*x)),1e-12)
    x*=min(1,10**(-2/20)/max(abs(x)))
    return x

def save(slug,x,loop,usage,target=-20):
    x=finish(x,loop,target);d=ROOT/'audio';d.mkdir(parents=True,exist_ok=True)
    def encode(y):
        with sf.SoundFile(d/(slug+'.ogg'),mode='w',samplerate=SR,channels=1,format='OGG',subtype='VORBIS',compression_level=.8) as stream:
            for start in range(0,len(y),4096): stream.write(y[start:start+4096])
    if loop:
        # Pick a phase origin that stays continuous after lossy codec windowing.
        # Rotation preserves every source sample and its circular periodicity.
        best=(float('inf'),x)
        quiet=int(np.argmin(abs(x)+8*abs(x-np.roll(x,1))))
        for shift in [quiet,0,137,389,833,1631,2701,4219]:
            trial=np.roll(x,-shift);encode(trial);decoded,_=sf.read(d/(slug+'.ogg'))
            score=abs(decoded[0]-decoded[-1])/max(np.quantile(abs(np.diff(decoded)),.999),1e-12)
            if score<best[0]: best=(score,trial)
            if score<.8: break
        x=best[1]
    encode(x)
    sf.write(d/(slug+'.wav'),x,SR,subtype='PCM_24')
    assets.append(dict(id=slug,vehicle='Trail Scout Jeep',purpose=slug.replace('_',' '),duration=round(len(x)/SR,5),loop=loop,
        wav='audio/'+slug+'.wav',ogg='audio/'+slug+'.ogg',sample_rate=SR,channels=1,
        character='Reference-guided original engine: deep low-mid exhaust, slow rugged pulses and restrained mechanical rasp.',
        recommended_usage=usage))

save('idle_loop',engine(3,720,True,.25),True,'Stationary idle. Fade in over 60–100 ms and reduce gain while driving.')
save('torque_drive_loop',engine(3,1680,True,.7),True,'Main low/mid-speed or uphill torque layer. Crossfade with idle/high by RPM over 120–200 ms.')
save('loaded_climb_loop',engine(3,3000,True,1),True,'Higher RPM under load. Blend in for climbing and fast driving, with only modest pitch shift.')
t=np.arange(round(1.7*SR))/SR
r=720+(3000-720)*(.5-.5*np.cos(np.pi*t/1.7))
x=engine(1.7,r,False,.9)*(.45+.55*np.sin(np.pi*t/3.4))
save('throttle_acceleration',x,False,'Play once on a strong throttle application. For continuous driving prefer the RPM loops.',-20)
t=np.arange(round(.95*SR))/SR
r=720+(2500-720)*np.exp(-t*3.2)
x=engine(.95,r,False,.2)*np.exp(-t*1.7)
save('throttle_release',x,False,'Short descending engine-braking tail on throttle release; crossfade back into idle.',-22)
t=np.arange(12*SR)/SR
knots=np.array([0,1.8,4.1,6.4,8.2,9.1,10.5,12])
rpms=np.array([720,720,1680,1680,3000,3000,720,720])
r=np.interp(t,knots,rpms)
# Smooth changes in RPM without discontinuities at the demonstration transitions.
width=2401;kernel=np.hanning(width);kernel/=sum(kernel)
r=np.convolve(np.pad(r,(width//2,width//2),mode='edge'),kernel,mode='valid')
x=engine(12,r,False,.75)*(0.65+.35*np.clip((r-720)/1500,0,1))
save('driving_demo',x,False,'Audition only: 12-second sequence from idle to torque drive, loaded climb, release and idle. Use the separate loops in a future game integration.',-20)

manifest=dict(title='Trail Scout · reference-guided engine preview',origin='Original procedural synthesis; broad spectral reference only; no extracted audio used in exports.',reference_analysis=reference_summary,
    sample_rate=SR,wav_format='24-bit PCM mono',ogg_format='Ogg Vorbis quality 0.8',assets=assets)
(ROOT/'manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
(ROOT/'assets.js').write_text('window.AUDIO_MANIFEST='+json.dumps(manifest)+';',encoding='utf-8')
embedded={};checks=[]
for a in assets:
    for fmt in ['wav','ogg']:
        path=ROOT/a[fmt];x,sr=sf.read(path)
        assert sr==SR and len(x)==round(a['duration']*SR) and x.ndim==1
        assert np.all(np.isfinite(x)) and max(abs(x))<.94
        row=dict(filename=a[fmt],duration=len(x)/sr,peak_dbfs=round(float(20*np.log10(max(abs(x)))),2),rms_dbfs=round(float(20*np.log10(np.sqrt(np.mean(x*x)))),2))
        if a['loop']:
            step=abs(x[0]-x[-1]);ratio=step/max(np.quantile(abs(np.diff(x)),.999),1e-12)
            assert step<.06 and ratio<1.5,(a['id'],fmt,step,ratio)
            row.update(seam_step=float(step),seam_vs_interior=float(ratio),loop_check='PASS')
        else: assert max(abs(x[0]),abs(x[-1]))<.003
        checks.append(row)
        embedded[a['id']+':'+fmt]=base64.b64encode(path.read_bytes()).decode()
(ROOT/'audio-data.js').write_text('window.AUDIO_DATA='+json.dumps(embedded)+';',encoding='utf-8')
(ROOT/'verification.json').write_text(json.dumps(dict(passed=True,files=checks),indent=2),encoding='utf-8')
with (ROOT/'manifest.csv').open('w',newline='',encoding='utf-8') as fp:
    w=csv.DictWriter(fp,fieldnames=['filename','vehicle','purpose','duration','loop','recommended_usage']);w.writeheader()
    for a in assets:
        for fmt in ['wav','ogg']:
            w.writerow(dict(filename=a[fmt],**{k:a[k] for k in ['vehicle','purpose','duration','loop','recommended_usage']}))
html=(PARENT/'soundboard.html').read_text(encoding='utf-8')
html=html.replace('<title>Vehicle Audio · Preview Lab</title>','<title>Trail Scout · Reference Preview</title>')
html=html.replace('Five rides. Five distinct voices.','Trail Scout. A deeper trail voice.')
html=html.replace('Independent vehicle sounds and shared effects. Pick a sound, adjust its volume, and listen.','Original Jeep engine sounds guided by your reference. Start with the 12-second driving demo, then audition each layer.')
html=html.replace('ORIGINAL SYNTHESIS / AUDIO PREVIEW','TRAIL SCOUT / REFERENCE-GUIDED SYNTHESIS')
html=html.replace('All sounds are synthesized from oscillators and shaped excitation. No manufacturer recordings or game samples.','Original synthesis inspired by broad reference characteristics. No reference audio samples used. Game files untouched.')
(ROOT/'soundboard.html').write_text(html,encoding='utf-8')
print('Created 6 sounds / 12 exports; all decode, level and loop boundary checks passed.')
print(json.dumps(reference_summary))
