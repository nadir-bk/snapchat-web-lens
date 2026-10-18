"""Decode both exports and measure true boundary continuity, peaks and spectral identity."""
from pathlib import Path
import sys,json,base64
import numpy as np
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT/'.build-deps'))
import soundfile as sf
m=json.loads((ROOT/'manifest.json').read_text()); results=[]; embedded={}
for a in m['assets']:
    for fmt in ['wav','ogg']:
        path=ROOT/a[fmt]; x,sr=sf.read(path)
        assert sr==48000 and x.ndim==1 and np.all(np.isfinite(x))
        peak=float(np.max(np.abs(x))); rms=float(np.sqrt(np.mean(x*x)))
        assert peak<.94 and rms>.01
        assert abs(len(x)/sr-a['duration'])<.0001
        row=dict(filename=a[fmt],frames=len(x),duration=len(x)/sr,peak_dbfs=round(20*np.log10(peak),2),rms_dbfs=round(20*np.log10(rms),2))
        if a['loop']:
            step=float(abs(x[0]-x[-1])); d=np.diff(x)
            ratio=step/max(float(np.quantile(abs(d),.999)),1e-12)
            assert step<.08 and ratio<1.5,(path,step,ratio)
            row.update(seam_step=round(step,7),seam_vs_internal_p999=round(ratio,4),loop_check='PASS')
        else:
            assert max(abs(x[0]),abs(x[-1]))<.003
        if fmt=='wav':
            f=np.fft.rfftfreq(len(x),1/sr); power=abs(np.fft.rfft(x))**2
            row['spectral_centroid_hz']=round(float(np.sum(f*power)/sum(power)),1)
        results.append(row)
        embedded[a['id']+':'+fmt]=base64.b64encode(path.read_bytes()).decode()
(ROOT/'audio-data.js').write_text('window.AUDIO_DATA='+json.dumps(embedded)+';\n',encoding='utf-8')
(ROOT/'verification.json').write_text(json.dumps(dict(passed=True,total_sounds=len(m['assets']),total_files=len(results),checks='Decode, frame count, mono 48 kHz, finite samples, peak headroom, RMS, seam discontinuity versus interior derivative, one-shot endpoint fades.',files=results),indent=2),encoding='utf-8')
print('PASS:',len(results),'files;',sum(a['loop'] for a in m['assets']),'loops in both formats.')
for a in results:
    if 'seam_step' in a: print(a['filename'],a['seam_step'],a['seam_vs_internal_p999'])
