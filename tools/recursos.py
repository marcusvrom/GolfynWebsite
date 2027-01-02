"""Leva do projeto do jogo para o site: modelos 3D, rostos, capturas, trilha e efeitos.
Uso: python3 tools/recursos.py caminho/do/GolfynGame
Precisa de Python com numpy, soundfile e pillow, e do ffmpeg no PATH.
Roda de novo sempre que o elenco, as telas ou o som mudarem no jogo.
"""
import gzip, io, json, struct, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from PIL import Image

JOGO, AQUI = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'public'
SO = set(sys.argv[2:])  # opcional: modelos rostos telas som
RES = JOGO / 'unity/Assets/Resources/Golfyn'
quer = lambda n: not SO or n in SO
ACOES = {'Espera', 'Endereco_Madeira', 'Endereco_Ferro', 'Endereco_Cunha', 'Tacada_Madeira', 'Tacada_Ferro', 'Tacada_Cunha', 'Talo', 'Comemora', 'Vitoria', 'Show', 'Entrada', 'Frustra'}
TIPO = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}; COMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def le(p):
    b = p.read_bytes(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); corpo = b[28 + n:]
    def dados(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype('<' + TIPO[a['componentType']]); c = COMP[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        passo = v.get('byteStride') or t.itemsize * c
        q = np.ndarray((a['count'], c), t, corpo, o, (passo, t.itemsize)).copy()
        return q, a
    return j, dados


def enxuga(origem, destino, clipes):
    """Tira textura e clipe que o site nao usa e guarda o resto em inteiros. O navegador abre com DecompressionStream."""
    j, dados = le(origem); saida, vistas, acess = bytearray(), [], []; feito = {}
    def poe(q, tipo, norm=False, limites=False, alvo=None):
        while len(saida) % 4: saida.append(0)
        linha = q.shape[1] * q.itemsize; passo = (linha + 3) // 4 * 4
        if passo != linha and alvo == 34962:
            r = np.zeros((len(q), passo), 'u1'); r[:, :linha] = q.view('u1').reshape(len(q), linha); bruto = r.tobytes()
        else: bruto = q.tobytes(); passo = linha
        v = dict(buffer=0, byteOffset=len(saida), byteLength=len(bruto));
        if alvo: v['target'] = alvo
        if alvo == 34962 and passo != linha: v['byteStride'] = passo
        vistas.append(v); saida.extend(bruto); cod = {d: c for c, d in TIPO.items()}[q.dtype.str[1:]]
        a = dict(bufferView=len(vistas) - 1, componentType=cod, count=len(q), type=tipo)
        if norm: a['normalized'] = True
        if limites: a['min'], a['max'] = q.min(0).tolist(), q.max(0).tolist()
        acess.append(a); return len(acess) - 1
    def usa(i, papel):
        if (i, papel) in feito: return feito[i, papel]
        q, a = dados(i); t = a['type']
        if papel == 'NORMAL': r = poe(np.round(q / np.maximum(1e-9, np.linalg.norm(q, axis=1, keepdims=True)) * 32767).astype('<i2'), t, True, alvo=34962)
        elif papel == 'WEIGHTS_0' and q.dtype.kind == 'f':
            w = np.round(q / np.maximum(1e-9, q.sum(1, keepdims=True)) * 65535).astype('i8'); w[np.arange(len(w)), w.argmax(1)] += 65535 - w.sum(1); r = poe(w.astype('<u2'), t, True, alvo=34962)
        elif papel.startswith('TEXCOORD') and q.dtype.kind == 'f' and q.min() >= 0 and q.max() <= 1: r = poe(np.round(q * 65535).astype('<u2'), t, True, alvo=34962)
        elif papel == 'POSITION': r = poe((np.round(q * 20000) / 20000).astype('<f4'), t, limites=True, alvo=34962)
        elif papel == 'rotation': r = poe(np.round(np.clip(q, -1, 1) * 32767).astype('<i2'), t, True)
        elif papel == 'input': r = poe(q.astype('<f4'), t, limites=True)
        elif papel == 'indices': r = poe(q, t, alvo=34963)
        elif papel in ('translation', 'scale'): r = poe((np.round(q * 20000) / 20000).astype('<f4'), t)
        else: r = poe(q, t, alvo=None if papel == 'ibm' else 34962)
        feito[i, papel] = r; return r
    for m in j['meshes']:
        for p in m['primitives']:
            p['attributes'] = {k: usa(i, k) for k, i in p['attributes'].items()}; p['indices'] = usa(p['indices'], 'indices'); p['extras'] = {'tipo': j['materials'][p['material']]['name']}
    for s in j.get('skins', []): s['inverseBindMatrices'] = usa(s['inverseBindMatrices'], 'ibm')
    vale = lambda n: all(x in ACOES for x in n.split('>')) if '@' not in n else False
    anim = []
    for a in j.get('animations', []):
        if not clipes or not vale(a['name']): continue
        sam = [dict(input=usa(s['input'], 'input'), output=usa(s['output'], a['channels'][[c['sampler'] for c in a['channels']].index(k)]['target']['path']), interpolation=s.get('interpolation', 'LINEAR')) for k, s in enumerate(a['samplers'])]
        anim.append(dict(name=a['name'], channels=a['channels'], samplers=sam))
    for k in ('images', 'textures', 'samplers', 'animations'): j.pop(k, None)
    if anim: j['animations'] = anim
    # um ponto branco no lugar das texturas: o motor do jogo espera um mapa em cada material, e o site poe o webp por cima
    ponto = io.BytesIO(); Image.new('RGB', (1, 1), 'white').save(ponto, 'PNG')
    while len(saida) % 4: saida.append(0)
    vistas.append(dict(buffer=0, byteOffset=len(saida), byteLength=len(ponto.getvalue()))); saida.extend(ponto.getvalue())
    j['images'], j['textures'] = [dict(bufferView=len(vistas) - 1, mimeType='image/png')], [dict(source=0)]
    for m in j['materials']: m.pop('normalTexture', None); m.pop('emissiveTexture', None); m.setdefault('pbrMetallicRoughness', {})['baseColorTexture'] = dict(index=0)
    while len(saida) % 4: saida.append(0)
    j['accessors'], j['bufferViews'], j['buffers'] = acess, vistas, [dict(byteLength=len(saida))]; j['extensionsUsed'] = ['KHR_mesh_quantization']; j['extensionsRequired'] = ['KHR_mesh_quantization']
    t = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); t += b' ' * (-len(t) % 4)
    b = struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(saida)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(saida), b'BIN\0') + bytes(saida)
    destino.parent.mkdir(parents=True, exist_ok=True); destino.write_bytes(gzip.compress(b, 9, mtime=0)); print(f'{destino.name}: {destino.stat().st_size // 1024} KB, {len(anim)} clipes')


NOMES = {'vexa': 'Vexa', 'tilt': 'Tilt', 'nena': 'Nena', 'lume': 'Lume'}
if quer('modelos'):
    for id, n in NOMES.items():
        enxuga(JOGO / f'arte/{n}.glb', AQUI / f'modelos/{id}.bin', True); enxuga(JOGO / f'arte/{n}_Pinball.glb', AQUI / f'modelos/{id}-pinball.bin', False)
if quer('modelos'):
    for n in ('Faisca', 'Pulo', 'Flora', 'Umbra'): (AQUI / f'modelos/pet-{n.lower()}.bin').write_bytes(gzip.compress((JOGO / f'arte/colecoes/{n}.glb').read_bytes(), 9, mtime=0))
if quer('rostos'):
    (AQUI / 'modelos').mkdir(exist_ok=True)
    for id, n in NOMES.items():
        for o, d, l in ((f'{n}_Corpo.png', id, 1024), (f'{n}_Pinball_Corpo.png', f'{id}-pinball', 1024), (f'{n}_Rosto.png', f'{id}-rosto', 2048)):
            m = Image.open(JOGO / 'arte' / o); m = m.convert('RGBA') if 'A' in m.getbands() else m.convert('RGB'); print(o, m.size, m.mode)
            m.save(AQUI / f'modelos/{d}.webp', quality=92, method=6, exact=True, alpha_quality=100)
    for c in ('normal', 'riso', 'orgulho'): Image.open(RES / f'Mascote/putz-{c}.png').convert('RGB').resize((1024, 512) if Image.open(RES / f'Mascote/putz-{c}.png').width >= 1024 else Image.open(RES / f'Mascote/putz-{c}.png').size).save(AQUI / f'modelos/putz-{c}.webp', quality=90, method=6)

TELAS = {'lobby': 'online/20-lobby-com-bia', 'sala': 'online/37-sala-prontos', 'partida': 'online/40-vez-Marcus', 'placar': 'online/52-fim', 'praca': 'online/35-praca-volta', 'loja': 'conferencia/29-loja', 'passe': 'online/54-passe-depois'}
if quer('telas'):
    (AQUI / 'telas').mkdir(exist_ok=True)
    for n, o in TELAS.items(): Image.open(JOGO / f'unity/Logs/{o}.png').convert('RGB').save(AQUI / f'telas/{n}.webp', quality=86, method=6)
    for i in range(3): Image.open(RES / f'Arte/pista-{i}.png').convert('RGB').save(AQUI / f'telas/pista-{i}.webp', quality=84, method=6)

if quer('som'):
    (AQUI / 'som').mkdir(exist_ok=True); SR = 44100
    def abre(p): q, r = sf.read(p, always_2d=True); assert r == SR, (p, r); return np.repeat(q, 2, 1) if q.shape[1] == 1 else q
    def mp3(q, destino, taxa, canais=2):
        with tempfile.NamedTemporaryFile(suffix='.wav') as t: sf.write(t.name, q if canais == 2 else q.mean(1), SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t.name, '-b:a', taxa, str(destino)], check=True)
        print(destino.name, destino.stat().st_size // 1024, 'KB')
    discos = {}; FOLGA = SR // 4  # volta emendada dos dois lados: o atraso do mp3 nao aparece
    for linha in (RES / 'Som/musica.txt').read_text('utf-8').splitlines():
        if linha.startswith('#') or not linha.strip(): continue
        id, nome, bpm, _, n, *_r = linha.split('|'); n = int(n); mix = np.zeros((2 * n, 2)); cam = lambda s, k: RES / f'Som/Musica/{id}-{s}-{k}.ogg'
        for k, (sec, partes) in enumerate([('A', dict(bat1=.6, baixo=.8, harm=1, mel1=.5)), ('B', dict(bat1=.6, baixo=.8, harm=1))]):
            for c, g in partes.items():
                q = abre(cam(sec, c)) * g; np.add.at(mix, (np.arange(len(q)) + k * n) % (2 * n), q)
        mix *= .8 / max(.8, abs(mix).max()); mp3(np.concatenate([mix[-FOLGA:], mix, mix[:FOLGA]]), AQUI / f'som/{id}.mp3', '96k'); discos[id] = dict(nome=nome, bpm=int(bpm), de=FOLGA / SR / 2, dura=2 * n / SR)
    faixa, mapa, t = [], {}, 0
    banco = {l.split()[0]: [int(x) for x in l.split()[1:]] for l in (RES / 'Som/banco.txt').read_text('utf-8').splitlines() if l.strip()}
    for n in 'tac-talo tac-madeira tac-ferro ui-clique ui-trava ui-comeca ui-equipa ui-magia alvo-copo chao-grama putz fala mag-crava mag-pulo mag-lanca mag-arranca alvo-festa'.split():
        q = abre(RES / f'Som/Efeitos/{n}.wav'); a, c = banco[n][0], banco[n][1]; q = q[a:a + c][:int(SR * 2.2)]; f = min(600, len(q)); q[-f:] *= np.linspace(1, 0, f)[:, None]
        mapa[n] = [round(t / SR, 4), round(len(q) / SR, 4)]; faixa += [q, np.zeros((SR // 10, 2))]; t += len(q) + SR // 10
    mp3(np.concatenate(faixa), AQUI / 'som/efeitos.mp3', '80k', 1); mp3(abre(RES / 'Som/Cenas/talo-longa+4.ogg'), AQUI / 'som/talo.mp3', '112k')
    (AQUI.parent / 'src/sons.json').write_text(json.dumps(dict(discos=discos, efeitos=mapa), ensure_ascii=False, indent=1) + '\n', 'utf-8')
