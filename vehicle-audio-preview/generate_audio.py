"""Original procedural audio. Python 3 + numpy + soundfile; no recorded inputs."""
from pathlib import Path
import sys, json, csv, hashlib
import numpy as np
ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / '.build-deps'))
import soundfile as sf
SR = 48000
rng = np.random.default_rng(20261018)
entries = []

def noise(n, low, high):
    f = np.fft.rfftfreq(n, 1/SR)
    z = np.fft.rfft(rng.normal(size=n))
    w = (1-np.exp(-(f/max(low,1))**4))*np.exp(-(f/high)**4)
    x = np.fft.irfft(z*w, n)
    return x / max(np.std(x), 1e-9)

def polish(x, loop, target):
    x = x - np.mean(x)
    f = np.fft.rfftfreq(len(x), 1/SR)
    # Remove sub-bass and ultrasonic content; processing is circular for loops.
    x = np.fft.irfft(np.fft.rfft(x)*(1-np.exp(-(f/48)**6))*np.exp(-(f/15000)**8), len(x))
    x = np.tanh(x / max(np.std(x),1e-9)*.48)
    if not loop:
        a=min(int(.008*SR),len(x)//4); b=min(int(.045*SR),len(x)//4)
        x[:a] *= np.sin(np.linspace(0,np.pi/2,a))**2
        x[-b:] *= np.cos(np.linspace(0,np.pi/2,b))**2
    x *= 10**(target/20) / max(np.sqrt(np.mean(x*x)),1e-9)
    x *= min(1, 10**(-2/20)/max(np.max(np.abs(x)),1e-9))
    return x

def save(group, slug, label, x, loop, usage, character, target=-20):
    folder=ROOT/'audio'/group; folder.mkdir(parents=True,exist_ok=True)
    x=polish(x,loop,target)
    stem=folder/slug
    sf.write(str(stem)+'.wav',x,SR,subtype='PCM_24')
    sf.write(str(stem)+'.ogg',x,SR,format='OGG',subtype='VORBIS',compression_level=.8)
    entries.append(dict(id=group+'_'+slug, vehicle=label, purpose=slug.replace('_',' '),
        duration=round(len(x)/SR,5), loop=loop, sample_rate=SR, channels=1,
        wav=str((stem.with_suffix('.wav')).relative_to(ROOT)).replace('\\','/'),
        ogg=str((stem.with_suffix('.ogg')).relative_to(ROOT)).replace('\\','/'),
        recommended_usage=usage, character=character, gain=1.0))

PROFILES={
 'gtr_racer':dict(label='GTR Racer',cyl=6,rpms=[960,3000,6600],body=220,bright=1.12,rough=.025,phase=.3,desc='Deep twin-turbo V6; dry combustion bite, resonant intake, restrained boost whistle.'),
 'pink_racer':dict(label='Pink Racer',cyl=4,rpms=[1200,4200,8400],body=490,bright=1.32,rough=.012,phase=2.6,desc='Light high-revving coupe; clean four-cylinder buzz, bright intake and refined exhaust.'),
 'golden_hot_rod':dict(label='Golden Hot Rod',cyl=8,rpms=[720,2160,4800],body=175,bright=.72,rough=.17,phase=.7,desc='Heavy V8; uneven bank pulses, loping idle and chesty exhaust growl.')}

def combustion(p,rpm,dur=3,loop=True):
    n=round(dur*SR); t=np.arange(n)/SR
    if np.isscalar(rpm):
        # Integer 720-degree crank cycles: all harmonics and modulation wrap exactly.
        cycles=round(rpm/120*dur)
        phase=2*np.pi*(cycles*t/dur + p['rough']*.14*np.sin(2*np.pi*3*t/dur))
        speed=rpm
    else:
        r0,r1=rpm; r=r0+(r1-r0)*(t/dur)**.78
        phase=2*np.pi*np.cumsum(r/120)/SR; speed=(r0+r1)/2
    cyl=p['cyl']; firing=speed/120*cyl
    x=np.zeros(n)
    # Fourier synthesis of cylinder pulses; bank timing gives the V8 its lope.
    offsets=np.arange(cyl)/cyl
    if cyl==8: offsets += np.array([0,.014,-.017,.009,0,-.011,.016,-.008])
    weights=1+p['rough']*np.array([np.sin(i*2.7) for i in range(cyl)])
    for k in range(1, min(150,int(11000/(speed/120)))+1):
        freq=k*speed/120
        bank=np.sum(weights*np.exp(-2j*np.pi*k*offsets))/cyl
        bank += p['rough']*.18*np.exp(1j*k*.73)
        body=1+2.1*np.exp(-.5*((freq-p['body'])/(p['body']*.65))**2)
        intake=1+.9*np.exp(-.5*((freq-(1100 if cyl!=4 else 2100))/650)**2)
        amp=body*intake*np.exp(-freq/(1700+1900*p['bright']))/(k/cyl+.6)**.65
        x += amp*np.abs(bank)*np.sin(k*phase+np.angle(bank)+p['phase'])
    texture=noise(n,450,3600 if cyl!=4 else 6500)
    pulse=(.5+.5*np.sin(cyl*phase))**5
    x += texture*pulse*(.035 if cyl==4 else .07)
    if p['label']=='GTR Racer':
        boost=round((1250+speed*.22)*dur)/dur
        x += .018*(speed/6600)*np.sin(2*np.pi*boost*t+.3*np.sin(2*np.pi*6*t/dur))
    return x

for group,p in PROFILES.items():
    for i,slug in enumerate(['idle_loop','low_mid_loop','high_speed_loop']):
        usage=['Stationary or near zero throttle; fade in over 80 ms.',
               'Blend with idle/high using RPM and load; 100–200 ms equal-power crossfade.',
               'Sustained high RPM; blend by RPM, with modest pitch variation.'][i]
        save(group,slug,p['label'],combustion(p,p['rpms'][i]),True,usage,p['desc'])
    x=combustion(p,(p['rpms'][0],p['rpms'][2]),1.65,False)
    t=np.arange(len(x))/SR
    x *= .35+.65*np.sin(np.pi*np.minimum(t/1.9,1)/2)
    save(group,'acceleration',p['label'],x,False,'One-shot acceleration audition; use sparingly over the RPM loop blend.',p['desc'], -19)
    x=combustion(p,(p['rpms'][1],p['rpms'][0]),.72,False)
    t=np.arange(len(x))/SR; x *= np.exp(-3*t/.72)
    if group=='gtr_racer': x += .13*noise(len(x),1600,6500)*np.exp(-((t-.13)/.075)**2)
    save(group,'throttle_release',p['label'],x,False,'Trigger once on a meaningful throttle lift; duck main engine about 3 dB.',p['desc'],-22)

def electric(dur,mode,loop=False):
    n=round(dur*SR); t=np.arange(n)/SR
    if loop:
        hz={'idle':200,'low':560,'high':1120,'thruster':160}[mode]
        ph=2*np.pi*(round(hz*dur)*t/dur+.08*np.sin(2*np.pi*2*t/dur))
        env=np.ones(n)
    else:
        a,b=(220,1550) if mode=='acceleration' else (1250,180)
        hz=a+(b-a)*(t/dur)**.8
        ph=2*np.pi*np.cumsum(hz)/SR
        env=(.55+.45*np.sin(np.pi*t/dur)) if mode=='acceleration' else np.exp(-2*t/dur)
    x=(.7*np.sin(ph)+.25*np.sin(2*ph+.15)+.12*np.sin(4*ph+.7))
    if mode=='thruster':
        x=.7*np.sin(ph)+.24*np.sin(3*ph+1.1*np.sin(2*np.pi*4*t/dur))
        x+=.10*noise(n,800,4800)*(.7+.3*np.sin(2*np.pi*8*t/dur))
        x+=.12*np.sin(2*np.pi*(round(2400*dur)*t/dur)+.3*np.sin(ph))
    else: x+=.075*np.sin(6*ph+1.8*np.sin(ph))
    return x*env

for slug,mode in [('idle_loop','idle'),('low_mid_loop','low'),('high_speed_loop','high')]:
    save('tesla_roadster',slug,'Tesla Roadster',electric(3,mode,True),True,'Blend smoothly by speed; idle should sit 6–9 dB below moving motor.', 'Smooth synthetic motor harmonics and controlled inverter sheen.',-21)
save('tesla_roadster','acceleration','Tesla Roadster',electric(1.55,'acceleration'),False,'Trigger on strong electric acceleration; blend under the moving loop.','Continuous motor frequency rise.',-20)
save('tesla_roadster','regen_deceleration','Tesla Roadster',electric(.95,'regen'),False,'Trigger on lift or regenerative braking; fade motor loop down during coast.','Descending electric whine with a clean regenerative tail.',-22)
save('tesla_roadster','blue_thruster_loop','Tesla Roadster',electric(3,'thruster',True),True,'Only while blue thruster is active; fade in/out in 80 ms and mix below motor.','Futuristic modulated ion hum with focused air texture.',-23)

n=int(1.05*SR); t=np.arange(n)/SR
ph=2*np.pi*np.cumsum(1000+2800*(t/1.05)**.65)/SR
save('gtr_racer','turbo_spool','GTR Racer',(.7*np.sin(ph)+.17*np.sin(2*ph)+.1*noise(n,2200,6500))*np.sin(np.pi*t/1.05)**1.2,False,'Overlay quietly as boost pressure rises; avoid retriggering every frame.','Focused rising turbo whistle.',-25)
n=int(.3*SR); t=np.arange(n)/SR
save('gtr_racer','blow_off','GTR Racer',noise(n,1500,7200)*np.exp(-t*18)*(1+.14*np.sin(2*np.pi*65*t)),False,'Optional short boost-release accent; do not double with embedded release accent.','Subtle synthetic pressure vent.',-25)

def effect(slug,dur,usage,kind):
    n=round(dur*SR); t=np.arange(n)/SR
    if kind=='skid':
        ph=2*np.pi*np.cumsum(820+180*np.sin(2*np.pi*8*t)+100*t)/SR
        x=(.6*np.sin(ph+1.2*np.sin(ph*.5))+.25*noise(n,800,5600))*np.sin(np.pi*t/dur)**.6
    elif kind in ['soft','hard']:
        hard=kind=='hard'; f=95 if hard else 140
        x=np.sin(2*np.pi*(f*t+15*(1-np.exp(-20*t))))*np.exp(-t*(17 if hard else 26))
        x+=noise(n,180,2400 if hard else 1200)*np.exp(-t*35)*(.8 if hard else .25)
        if hard: x+=.2*np.sin(2*np.pi*330*t)*np.exp(-20*np.maximum(t-.065,0))*(t>.065)
    else:
        # Short non-musical UI gestures: continuous pitch curves, no melody/chords.
        if kind=='fuel': f=520+1200*(1-np.exp(-t*17)); env=np.exp(-t*10); mod=.1
        elif kind=='energy': f=900+2200*t/dur; env=np.sin(np.pi*t/dur)*np.exp(-t*4); mod=1.2
        elif kind=='flip': f=440+2300*(t/dur)**.55; env=np.sin(np.pi*t/dur)**.7; mod=.5
        else: f=700*np.exp(-t*3)+85; env=np.sin(np.pi*t/dur)**.5*np.exp(-t*2); mod=.3
        ph=2*np.pi*np.cumsum(f)/SR
        x=(np.sin(ph+mod*np.sin(2*ph))+.12*np.sin(3*ph))*env
    save('shared',slug,'Shared',x,False,usage,'Original synthesized '+slug.replace('_',' ')+'.',-21 if kind!='hard' else -19)

effect('tire_skid',.62,'Trigger on traction loss; vary pitch slightly; rate-limit to avoid stacked squeals.','skid')
effect('soft_landing',.22,'Low-impact wheel contact, scaled by impact speed.','soft')
effect('hard_landing',.42,'Large impact only; replace soft landing and limit overlapping impacts.','hard')
effect('fuel_pickup',.25,'Once per fuel collectible; keep separate from energy pickup.','fuel')
effect('energy_pickup',.32,'Once per energy collectible.','energy')
effect('flip_reward',.43,'Once per awarded flip; slightly duck engine for clarity.','flip')
effect('game_over',.8,'Once on Game Over; fade vehicle loops out over 150–250 ms.','end')

manifest=dict(title='Original vehicle audio preview',sample_rate=SR, wav_format='24-bit PCM mono',
 ogg_format='Ogg Vorbis, quality 0.8',origin='Entirely procedural oscillators, filtered random excitation and envelopes. No recordings, speech or music.',
 loop_policy='Exactly 3 seconds, periodic crank/oscillator phase and circular filtering. Decode OGG to a buffer and loop the entire buffer; no silence padding or loop trim.',
 mixing='Loop RMS typically -20 to -23 dBFS; transient levels -19 to -25 dBFS; peak ceiling -2 dBFS. These are RMS targets, not LUFS. Start master at 65%; reserve headroom for layering.',
 assets=entries)
(ROOT/'manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
with (ROOT/'manifest.csv').open('w',newline='',encoding='utf-8') as f:
    w=csv.DictWriter(f,fieldnames=['filename','vehicle','purpose','duration','loop','recommended_usage'])
    w.writeheader()
    for e in entries:
        for fmt in ['wav','ogg']:
            w.writerow(dict(filename=e[fmt],**{k:e[k] for k in ['vehicle','purpose','duration','loop','recommended_usage']}))
(ROOT/'assets.js').write_text('window.AUDIO_MANIFEST = '+json.dumps(manifest,indent=2)+';\n',encoding='utf-8')
print('Created',len(entries),'sounds in WAV + OGG.')
