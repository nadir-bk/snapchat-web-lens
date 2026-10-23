"""Original twin-turbo V6 racing synthesis. No recordings or external source audio."""
from pathlib import Path
import sys,json,csv,base64
import numpy as np
ROOT=Path(__file__).resolve().parent
PARENT=ROOT.parent
sys.path.insert(0,str(PARENT/'.build-deps'))
import soundfile as sf
SR=48000
rng=np.random.default_rng(621022)
assets=[]

def shaped_noise(n,lo,hi):
    f=np.fft.rfftfreq(n,1/SR)
    x=np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*(1-np.exp(-(f/lo)**4))*np.exp(-(f/hi)**4),n)
    return x/max(np.std(x),1e-12)

def engine(seconds,rpm,loop=False,load=.6):
    n=round(seconds*SR);t=np.arange(n)/SR
    if np.isscalar(rpm):
        cycles=round(rpm/120*seconds)
        ph=2*np.pi*(cycles*t/seconds+.002*np.sin(2*np.pi*3*t/seconds)+.001*np.sin(2*np.pi*7*t/seconds))
        r=np.full(n,rpm)
    else:
        r=np.asarray(rpm)
        ph=2*np.pi*np.cumsum(r/120)/SR+.004*np.sin(2*np.pi*8*t)
    # Six balanced combustion pulses per 720-degree cycle, with small cylinder variations.
    offsets=np.arange(6)/6+np.array([0,.0007,-.0005,.0003,-.0006,.0004])
    weights=np.array([1,.97,1.015,.985,1.01,.98])
    x=np.zeros(n)
    for k in range(1,133):
        bank=np.sum(weights*np.exp(-2j*np.pi*k*offsets))/6
        bank+=.012*np.exp(1j*.91*k)
        freq=k*r/120
        body=.9+1.8*np.exp(-.5*((freq-190)/105)**2)+.7*np.exp(-.5*((freq-430)/180)**2)
        bark=1+load*1.1*np.exp(-.5*((freq-1250)/650)**2)
        shape=np.exp(-freq/(1700+load*1500)) / (1+(k/6)**.8)
        x+=abs(bank)*body*bark*shape*np.sin(k*ph+np.angle(bank)+.38)
    # Mechanically gated exhaust texture; no environmental/background recording.
    pulses=(.5+.5*np.sin(6*ph+.5))**6
    x+=.026*shaped_noise(n,400,4200)*pulses
    x+=.009*np.sin(12*ph+.1*np.sin(6*ph))
    # Quiet turbine carrier and narrow airflow follow load without hard gear changes.
    turbo_hz=1200+.12*r
    if np.isscalar(rpm):
        turbo_ph=2*np.pi*round(float(turbo_hz[0])*seconds)*t/seconds
    else: turbo_ph=2*np.pi*np.cumsum(turbo_hz)/SR
    x+=.006*load*np.sin(turbo_ph)
    return x*(1+.008*np.sin(2*np.pi*3*t/seconds))

def finish(x,loop,target=-20):
    n=len(x);f=np.fft.rfftfreq(n,1/SR)
    x-=np.mean(x)
    x=np.fft.irfft(np.fft.rfft(x)*(1-np.exp(-(f/55)**6))*np.exp(-(f/6500)**6),n)
    x=np.tanh(x/max(np.std(x),1e-12)*.22)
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
    assets.append(dict(id=slug,vehicle='GTR Racer',purpose=slug.replace('_',' '),duration=round(len(x)/SR,5),loop=loop,
        wav='audio/'+slug+'.wav',ogg='audio/'+slug+'.ogg',sample_rate=SR,channels=1,
        character='Original twin-turbo V6 race character: deep steady idle, loaded exhaust bite, smooth upper revs and subtle boost texture.',
        recommended_usage=usage,
        loop_start_seconds=0.0 if loop else None,
        loop_end_seconds=len(x)/SR if loop else None,
        loop_start_sample=0 if loop else None,
        loop_end_sample=len(x) if loop else None,
        loop_end_is_exclusive=True if loop else None,
        recommended_volume=dict(linear_gain={'gtr_idle_loop':.55,'gtr_low_mid_loop':.72,'gtr_low_loop':.62,'gtr_acceleration':.65,'gtr_deceleration':.55,'gtr_driving_demo':.75}[slug],master_gain=.65,target_rms_dbfs=target)))

save('gtr_idle_loop',engine(3,960,True,.2),True,'Deep steady performance idle. Crossfade into the low layer over 120–200 ms.',-21)
save('gtr_low_mid_loop',engine(3,3200,True,.9),True,'Existing low/mid driving layer for stronger load and all faster driving. Crossfade from the low layer; no high-speed layer.',-21)
save('gtr_low_loop',engine(3,1800,True,.5),True,'Lower-speed driving layer, distinct from idle. Crossfade with the existing low/mid loop over 120–200 ms as speed and load rise.',-21)
t=np.arange(round(1.65*SR))/SR
r=1200+2400*(t/1.65)**.82
x=engine(1.65,r,False,1)*(.62+.38*np.sin(np.pi*t/3.3))
save('gtr_acceleration',x,False,'Immediate throttle surge on significant acceleration. Rate-limit one-shots and blend under the RPM loops.',-20.5)
t=np.arange(round(1.1*SR))/SR
r=960+2640*(1-t/1.1)**1.6
x=engine(1.1,r,False,.24)*np.exp(-t*1.8)
x+=.028*shaped_noise(len(t),1300,3700)*np.exp(-((t-.13)/.075)**2)
save('gtr_deceleration',x,False,'Natural throttle-release and engine-braking tail, with a subtle turbo pressure vent. Blend back to idle; no tire sounds.',-23)
t=np.arange(12*SR)/SR
r=np.interp(t,[0,1.5,3.7,5.7,7.7,8.5,10.1,12],[960,960,1800,1800,3200,3200,960,960])
width=2401;kernel=np.hanning(width);kernel/=sum(kernel)
r=np.convolve(np.pad(r,(width//2,width//2),mode='edge'),kernel,mode='valid')
x=engine(12,r,False,.9)*(.55+.45*np.clip((r-960)/2500,0,1))
x+=.024*shaped_noise(len(t),1300,3700)*np.exp(-((t-8.65)/.09)**2)
save('gtr_driving_demo',x,False,'Audition only: 12 seconds of idle, low-speed driving, loaded low/mid cruise and natural deceleration. No hard gear shifts.',-21)

assets.sort(key=lambda a:['gtr_idle_loop','gtr_low_loop','gtr_low_mid_loop','gtr_acceleration','gtr_deceleration','gtr_driving_demo'].index(a['id']))

manifest=dict(title='GTR Racer · low and low-mid preview',
    origin='Fully procedural six-cylinder combustion, intake/exhaust resonances and turbo excitation. No recorded inputs, manufacturer samples or copied audio.',
    creative_direction='Aggressive modern twin-turbo GT racing character inspired by the requested Ford GT character; an original interpretation, not an exact vehicle recording.',
    sample_rate=SR,wav_format='24-bit PCM mono',ogg_format='Ogg Vorbis quality 0.8',
    loop_policy='Loop the whole decoded buffer; end points are exclusive. No padding, gaps or per-cycle fades. Maintain consistent RPM identity with equal-power crossfades.',
    mixing='Engine loops share a -21 dBFS RMS target. Recommended gains are starting values relative to full asset amplitude, before master gain; allow headroom when layering.',assets=assets)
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
    w=csv.DictWriter(fp,fieldnames=['filename','vehicle','purpose','duration','loop','loop_start_seconds','loop_end_seconds','loop_start_sample','loop_end_sample','recommended_volume_gain','recommended_usage']);w.writeheader()
    for a in assets:
        for fmt in ['wav','ogg']:
            w.writerow(dict(filename=a[fmt],recommended_volume_gain=a['recommended_volume']['linear_gain'],**{k:a[k] for k in ['vehicle','purpose','duration','loop','loop_start_seconds','loop_end_seconds','loop_start_sample','loop_end_sample','recommended_usage']}))
html=(PARENT/'soundboard.html').read_text(encoding='utf-8')
html=html.replace('<title>Vehicle Audio · Preview Lab</title>','<title>GTR Racer · Two Driving Layers</title>')
html=html.replace('Five rides. Five distinct voices.','GTR Racer. Low + low/mid.')
html=html.replace('Independent vehicle sounds and shared effects. Pick a sound, adjust its volume, and listen.','Two driving layers: a new lower-speed engine loop and the existing low/mid tone. Plus idle, acceleration, deceleration and an updated demo.')
html=html.replace('ORIGINAL SYNTHESIS / AUDIO PREVIEW','GTR RACER / ORIGINAL GT SYNTHESIS')
html=html.replace('All sounds are synthesized from oscillators and shaped excitation. No manufacturer recordings or game samples.','Original twin-turbo V6 synthesis. No recordings or copied audio. Game files untouched.')
(ROOT/'soundboard.html').write_text(html,encoding='utf-8')
print('Created 6 sounds / 12 exports; all decode, level and loop boundary checks passed.')

