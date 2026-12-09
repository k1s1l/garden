"""Voice for ad #3: Edge TTS per line (retries, the service is flaky) -> trimmed wav -> word timeline for karaoke subtitles.
python3 voice.py <episode dir> [--voice ru-RU-DmitryNeural]   (ru-RU-SvetlanaNeural for a female voice)"""
import json, subprocess, re, os, sys, hashlib, concurrent.futures as cf
P = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(P, sys.argv[1])
VOICE = sys.argv[sys.argv.index('--voice') + 1] if '--voice' in sys.argv else 'ru-RU-DmitryNeural'
os.makedirs(D + '/vo', exist_ok=True)
lines = [l.rstrip('\n').split('|', 1) for l in open(D + '/lines.txt', encoding='utf-8') if l.strip()]
def tts(k, t):
    mp3 = f'{D}/vo/{k}_{hashlib.md5((VOICE + t).encode()).hexdigest()[:8]}.mp3'
    if os.path.exists(mp3) and os.path.getsize(mp3) > 2000: return
    plain = re.sub(r'[*_~]', '', t)
    for _ in range(40):
        try:
            subprocess.run(['timeout', '25', 'python3', P + '/tts_edge.py', '--voice', VOICE, '--rate=+12%', '--text', plain, '--write-media', mp3], check=True, capture_output=True)
            if os.path.getsize(mp3) > 2000: return
        except Exception: pass
    raise SystemExit('tts failed ' + k)
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(lambda x: tts(*x), lines))
TL = {}
for k, t in lines:
    wav = f'{D}/vo/{k}.wav'
    subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{D}/vo/{k}_{hashlib.md5((VOICE + t).encode()).hexdigest()[:8]}.mp3', '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', '-ar', '44100', wav])
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]))
    toks, col = [], ''
    for raw in t.split():
        if raw in ('—', '-'):
            if toks: toks[-1]['s'] += ' —'; toks[-1]['p'] += 2
            continue
        if re.match(r'^[«…]*[*_~]', raw): col = {'*': 'y', '_': 'g', '~': 'r'}[re.search(r'[*_~]', raw).group()]
        s = re.sub(r'[*_~]', '', raw); c = col
        if re.search(r'[*_~][.,!?:;…»]*$', raw) and re.search(r'[*_~]', raw): col = '' if raw.count('*') + raw.count('_') + raw.count('~') == 2 or not re.match(r'^[«…]*[*_~]', raw) else col
        if re.match(r'^[«…]*[*_~].*[*_~]', raw): col = ''
        letters = len(re.sub(r'[^\wё]', '', s, flags=re.I))
        p = 5 if re.search(r'[.!?…]»?$', s) else 3 if re.search(r'[,:;]»?$', s) else 0
        toks.append({'s': s, 'c': c, 'l': letters + 1, 'p': p})
    W = sum(x['l'] + x['p'] for x in toks); sp = dur / W; tt = 0
    for x in toks: x['t'] = round(tt, 3); tt += (x['l'] + x['p']) * sp
    chunks, cur = [], []
    for x in toks:
        cur.append(x)
        if len(cur) >= 3 or sum(len(y['s']) for y in cur) >= 15 or re.search(r'[.!?:,—…]»?$', x['s']): chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    out = [{'t0': ch[0]['t'], 't1': round(chunks[i + 1][0]['t'] if i + 1 < len(chunks) else dur, 3), 'w': [{'s': y['s'], 't': y['t'], 'c': y['c']} for y in ch]} for i, ch in enumerate(chunks)]
    TL[k] = {'dur': round(dur, 3), 'file': wav, 'chunks': out}
json.dump(TL, open(D + '/timeline.json', 'w'), ensure_ascii=False, indent=1)
print({k: v['dur'] for k, v in TL.items()}, round(sum(v['dur'] for v in TL.values()), 2))
