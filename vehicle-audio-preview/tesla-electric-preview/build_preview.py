"""Original electric vehicle motor and thruster synthesis; no recorded inputs."""
from pathlib import Path
import sys,json,csv,base64
import numpy as np
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent/'.build-deps'))
import soundfile as sf
SR=48000
rng=np.random.default_rng(411208)
assets=[]

def motor(seconds,hz,loop=False,load=.6,thruster=False):
    n=round(seconds*SR);t=np.arange(n)/SR
    if np.isscalar(hz):
        phase=2*np.pi*round(hz*seconds)*t/seconds
    else: phase=2*np.pi*np.cumsum(hz)/SR
    # Rounded motor body, no fast vibrato, FM buzz or high inverter whistle.
    # Circular air texture spreads energy instead of concentrating it in a piercing tone.
    f=np.fft.rfftfreq(n,1/SR)
    air=np.fft.irfft(np.fft.rfft(rng.normal(size=n))*(1-np.exp(-(f/180)**6))*np.exp(-(f/720)**6),n)
    air/=max(np.std(air),1e-9)
    x=.40*np.sin(phase)+.025*np.sin(2*phase+.17)
    x+=(.16+.045*load)*air
    x*=.98+.02*np.cos(2*np.pi*t/seconds)
    if thruster:
        ph=2*np.pi*round(190*seconds)*t/seconds
        x=.28*np.sin(ph)+.025*np.sin(2*ph+.2)
        x+=.23*air*(.95+.05*np.sin(2*np.pi*2*t/seconds))
    return x

def idle(seconds=3):
    n=round(seconds*SR);t=np.arange(n)/SR
    # Quiet powered-ready airflow and a gentle hum, distinct from moving motor layers.
    f=np.fft.rfftfreq(n,1/SR)
    air=np.fft.irfft(np.fft.rfft(rng.normal(size=n))*(1-np.exp(-(f/160)**6))*np.exp(-(f/450)**6),n)
    air/=max(np.std(air),1e-9)
    return (.32*np.sin(2*np.pi*132*t)+.008*np.sin(2*np.pi*264*t)+.13*air)*(.97+.03*np.cos(2*np.pi*t/seconds))

def finish(x,loop,target):
    n=len(x);f=np.fft.rfftfreq(n,1/SR)
    x-=np.mean(x)
    x=np.fft.irfft(np.fft.rfft(x)*(1-np.exp(-(f/75)**6))*np.exp(-(f/1400)**8),n)
    x=np.tanh(x*.35)
    if not loop:
        a=min(720,n//4);b=min(2600,n//4)
        x[:a]*=np.sin(np.linspace(0,np.pi/2,a))**2
        x[-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2
    x*=10**(target/20)/max(np.sqrt(np.mean(x*x)),1e-12)
    x*=min(1,10**(-2/20)/max(abs(x)))
    return x

def save(slug,x,loop,usage,target=-22):
    x=finish(x,loop,target);d=ROOT/'audio';d.mkdir(parents=True,exist_ok=True)
    def encode(y):
        with sf.SoundFile(d/(slug+'.ogg'),mode='w',samplerate=SR,channels=1,format='OGG',subtype='VORBIS',compression_level=.8) as stream:
            for start in range(0,len(y),4096):stream.write(y[start:start+4096])
    if loop:
        best=(float('inf'),x)
        for shift in [0,137,389,833,1631,2701,4219]:
            trial=np.roll(x,-shift);encode(trial);decoded,_=sf.read(d/(slug+'.ogg'))
            score=abs(decoded[0]-decoded[-1])/max(np.quantile(abs(np.diff(decoded)),.999),1e-12)
            if score<best[0]:best=(score,trial)
            if score<.9:break
        x=best[1]
    encode(x);sf.write(d/(slug+'.wav'),x,SR,subtype='PCM_24')
    assets.append(dict(id=slug,vehicle='Tesla · Electric Roadster',purpose=slug.replace('_',' '),duration=round(len(x)/SR,5),loop=loop,
        wav='audio/'+slug+'.wav',ogg='audio/'+slug+'.ogg',sample_rate=SR,channels=1,
        character='Soft revision: rounded low-mid motor hum and gentle airflow, with no piercing high-frequency whine. Separate quiet powered-ready idle.',
        recommended_usage=usage))

save('idle_ready_loop',idle(),True,'New soft idle: quiet powered-ready hum and gentle cooling airflow. Use at rest; crossfade out as the vehicle moves.',-32)
save('low_mid_motor_loop',motor(3,230,True,.45),True,'Soft low/mid-speed motor and airflow. Crossfade with idle/high by speed over 120–200 ms.',-26)
save('high_speed_motor_loop',motor(3,340,True,.9),True,'Soft higher-speed motor layer with restrained pitch and rounded overtones. Blend by speed.',-27)
t=np.arange(round(1.8*SR))/SR
hz=150+270*(.5-.5*np.cos(np.pi*t/1.8))
save('electric_acceleration',motor(1.8,hz,False,1)*(.45+.55*np.sin(np.pi*t/3.6)),False,'Gentle rising motor/air gesture on acceleration; no sharp inverter whistle.',-25)
t=np.arange(round(1.05*SR))/SR
hz=145+230*(1-t/1.05)**1.4
save('regenerative_braking',motor(1.05,hz,False,.25)*np.exp(-t*1.1),False,'Soft descending glide on lift or braking; blend back to the new idle hum.',-28)
save('blue_thruster_loop',motor(3,190,True,.7,True),True,'Soft fictional boost airflow, without the former high-pitched carrier. Fade in/out over 100 ms.',-28)
t=np.arange(12*SR)/SR
knots=[0,1.5,4,6,8.2,9,10.6,12]
hz=np.interp(t,knots,[132,132,230,230,380,380,132,132])
k=np.hanning(1601);k/=sum(k)
hz=np.convolve(np.pad(hz,(800,800),mode='edge'),k,mode='valid')
x=motor(12,hz,False,.8)
# The demonstration uses the actual dedicated idle voice during stationary sections.
moving=np.clip((hz-132)/65,0,1)
x=x*moving+np.tile(idle(),4)*.50*(1-moving)
# Fictional boost swells briefly during the high-speed section, then fades cleanly.
boost=np.clip((t-6.5)/.4,0,1)*np.clip((9-t)/.45,0,1)
x+=.15*motor(12,190,True,.7,True)*boost
save('driving_demo',x,False,'Updated soft demo: dedicated idle, gentle acceleration, rounded cruise, quiet boost and deceleration back to idle.',-26)

manifest=dict(title='Tesla · softer electric preview',revision='Soft tone and dedicated idle, 2026-10-21',origin='Original oscillator and shaped-excitation synthesis. No manufacturer recordings, reference samples, speech or music.',
    sample_rate=SR,wav_format='24-bit PCM mono',ogg_format='Ogg Vorbis quality 0.8',assets=assets)
(ROOT/'manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
(ROOT/'assets.js').write_text('window.AUDIO_MANIFEST='+json.dumps(manifest)+';',encoding='utf-8')
embedded={};checks=[]
for a in assets:
    for fmt in ['wav','ogg']:
        path=ROOT/a[fmt];x,sr=sf.read(path)
        assert sr==SR and len(x)==round(a['duration']*SR) and x.ndim==1
        assert np.all(np.isfinite(x)) and max(abs(x))<.94
        f=np.fft.rfftfreq(len(x),1/sr);power=abs(np.fft.rfft(x))**2
        upper_fraction=float(sum(power[f>=1000])/sum(power))
        assert upper_fraction<.015,(a['id'],fmt,upper_fraction)
        row=dict(filename=a[fmt],duration=len(x)/sr,peak_dbfs=round(float(20*np.log10(max(abs(x)))),2),rms_dbfs=round(float(20*np.log10(np.sqrt(np.mean(x*x)))),2),energy_fraction_above_1khz=upper_fraction)
        if a['loop']:
            step=abs(x[0]-x[-1]);ratio=step/max(np.quantile(abs(np.diff(x)),.999),1e-12)
            assert step<.06 and ratio<1.5,(a['id'],fmt,step,ratio)
            row.update(seam_step=float(step),seam_vs_interior=float(ratio),loop_check='PASS')
        else:assert max(abs(x[0]),abs(x[-1]))<.003
        checks.append(row);embedded[a['id']+':'+fmt]=base64.b64encode(path.read_bytes()).decode()
(ROOT/'audio-data.js').write_text('window.AUDIO_DATA='+json.dumps(embedded)+';',encoding='utf-8')
(ROOT/'verification.json').write_text(json.dumps(dict(passed=True,files=checks),indent=2),encoding='utf-8')
with (ROOT/'manifest.csv').open('w',newline='',encoding='utf-8') as fp:
    w=csv.DictWriter(fp,fieldnames=['filename','vehicle','purpose','duration','loop','recommended_usage']);w.writeheader()
    for a in assets:
        for fmt in ['wav','ogg']:w.writerow(dict(filename=a[fmt],**{k:a[k] for k in ['vehicle','purpose','duration','loop','recommended_usage']}))
html=(ROOT.parent/'soundboard.html').read_text(encoding='utf-8')
html=html.replace('<title>Vehicle Audio · Preview Lab</title>','<title>Tesla · Electric Preview</title>')
html=html.replace('Five rides. Five distinct voices.','Tesla. A softer electric voice.')
html=html.replace('Independent vehicle sounds and shared effects. Pick a sound, adjust its volume, and listen.','Updated soft motor tone and a new quiet idle. Start with Idle Ready or the 12-second driving demo.')
html=html.replace('ORIGINAL SYNTHESIS / AUDIO PREVIEW','ELECTRIC ROADSTER / ORIGINAL SYNTHESIS')
html=html.replace('src="assets.js"','src="assets.js?v=soft2"').replace('src="audio-data.js"','src="audio-data.js?v=soft2"')
(ROOT/'soundboard.html').write_text(html,encoding='utf-8')
print('Created 7 original sounds / 14 exports; decode, level, endpoint and loop-boundary checks passed.')
