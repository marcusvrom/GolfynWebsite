"""Fotografa o proprio site para gerar retratos do elenco, a capa de espera e a imagem das redes sociais.
Uso: npm run build && npx vite preview --port 4173 &  depois  python3 tools/retratos.py [endereco]
"""
import asyncio, base64, io, sys
from pathlib import Path
from PIL import Image
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173/'
PUB = Path(__file__).resolve().parent.parent / 'public'
ROSTO = """async i=>{SITE.navega(3);await new Promise(r=>setTimeout(r,i?1500:6000));await SITE.escolhe(i,false);SITE.para=true;const P=SITE.P,p=SITE.palco,S=SITE.CAP.elenco.S,V=p.cam.position.constructor;P.toca('Espera',{fade:0});for(let k=0;k<50;k++)P.passo(1/60,.7,1);P.G.rotation.y=-.45;P.E.teleporta();for(let k=0;k<60;k++)P.passo(1/60,.7,1);
 const h=P.cabeca(new V()),a=h.clone().add(new V(0,.055,0)),z=a.clone().add(new V(0,0,3));p.centro(.5,.5);p.rd.setPixelRatio(1);p.rd.setSize(480,480,false);p.cam.clearViewOffset();p.cam.aspect=1;p.poe(z,a,11.2);p.cam.updateProjectionMatrix();p.desenha(S,0,false);const u=p.rd.domElement.toDataURL();p.mede();SITE.para=false;return u}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        async def abre(w, h, k=1):
            c = await b.new_context(viewport=dict(width=w, height=h), device_scale_factor=k); pg = await c.new_page(); await pg.goto(URL); await pg.wait_for_selector('body.pronto', timeout=120000); await pg.wait_for_timeout(2500); return pg
        pg = await abre(900, 700)
        for i, n in enumerate(['vexa', 'tilt', 'nena', 'lume']):
            u = await pg.evaluate(ROSTO, i); Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).resize((240, 240), Image.LANCZOS).save(PUB / f'img/rosto-{n}.webp', quality=88, method=6)
        so = "document.head.insertAdjacentHTML('beforeend','<style>main,#topo,#base,#corte{opacity:0!important}</style>')"
        for n, w, h in (('capa-pc', 1600, 900), ('capa-celular', 480, 960)):
            pg = await abre(w, h); await pg.evaluate(so); await pg.wait_for_timeout(600); Image.open(io.BytesIO(await pg.screenshot(timeout=90000))).save(PUB / f'img/{n}.webp', quality=80, method=6)
        pg = await abre(1200, 690); await pg.evaluate("document.head.insertAdjacentHTML('beforeend','<style>:root{--topo:0px;--base:60px}#topo,#base,.troca,.dentro .par,.dentro .bt{display:none!important}.dentro{justify-content:center;gap:24px}#inicio h1{font-size:66px}</style>');document.querySelector('.dentro h1').insertAdjacentHTML('beforebegin','<img src=\"./img/logo.webp\" style=\"width:430px\">')")
        await pg.wait_for_timeout(900); Image.open(io.BytesIO(await pg.screenshot(clip=dict(x=0, y=0, width=1200, height=630), timeout=90000))).convert('RGB').save(PUB / 'social.jpg', quality=88)
        await b.close()
asyncio.run(main())
