"""Mixes the recorded frames with music, sound effects and (optional) voice into the final MP4.
python3 mix.py <name> <music.wav> <out.mp4> [music_volume]
Reads build/<name>/frames/*.jpg and build/<name>/events.json ({fps, dur, sfx:[{t,n,g}], voice:[{t,file}]}).
"""
import json, subprocess, sys, os
D = os.path.dirname(os.path.abspath(__file__))
name, music, out = sys.argv[1], sys.argv[2], sys.argv[3]
mv = float(sys.argv[4]) if len(sys.argv) > 4 else 0.5
B = os.path.join(D, 'build', name)
E = json.load(open(os.path.join(B, 'events.json')))
fps, dur = E['fps'], E['dur']
inp = ['-framerate', str(fps), '-i', os.path.join(B, 'frames', 'f%05d.jpg'), '-i', music]
flt, fx = [], []
n = 2
for i, s in enumerate(E.get('sfx', [])):
    inp += ['-i', os.path.join(D, 'build', 'audio', 'sfx', s['n'] + '.wav')]
    d = max(0, int(s['t'] * 1000))
    flt.append(f"[{n}:a]volume={s['g'] * 0.5:.3f},adelay={d}|{d},apad[s{i}]"); fx.append(f'[s{i}]'); n += 1
vo = []
for i, v in enumerate(E.get('voice', [])):
    inp += ['-i', v['file']]
    d = int(v['t'] * 1000)
    flt.append(f"[{n}:a]aresample=44100,pan=stereo|c0=c0|c1=c0,volume=1.6,adelay={d}|{d},apad[v{i}]"); vo.append(f'[v{i}]'); n += 1
flt.append(f"[1:a]aresample=44100,volume={mv},apad[mus]")
parts = ['[mus]'] + fx + vo
# loudnorm BEFORE the final trim: its look-ahead otherwise eats the last second
flt.append(f"{''.join(parts)}amix=inputs={len(parts)}:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=9,atrim=0:{dur:.3f},afade=t=out:st={dur - 0.5:.3f}:d=0.5,alimiter=limit=0.95[a]")
subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[a]',
                       '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', str(fps),
                       '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-t', f'{dur:.3f}', out])
print('ok', round(dur, 2), out)
