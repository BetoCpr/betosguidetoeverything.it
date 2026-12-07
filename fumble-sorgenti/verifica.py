# Verifica automatica di Fu.MBLE (facoltativa): controlla che tutte le 400 carte
# entrino nella carta senza essere tagliate, che i mazzi non ripetano carte e che
# non ci siano errori. Richiede: pip install playwright && playwright install chromium
# Uso: python3 verifica.py
import os, pathlib
from playwright.sync_api import sync_playwright
PAGINA = pathlib.Path(__file__).resolve().parent.parent.joinpath('src', 'fumble', 'index.html').as_uri()
Q="""()=>{const c=document.getElementById('card'),b=c.querySelector('.body'),t=b.querySelector('.txt'),cs=getComputedStyle(b);const r=c.getBoundingClientRect();return {w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10,over:t.offsetHeight>b.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)+1,fs:parseFloat(b.style.fontSize),q:b.querySelector('.q').textContent}}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for (w,h) in ((390,844),(390,664),(320,640),(1280,800)):
        pg=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce')
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        pg.goto(PAGINA)
        assert pg.locator('.cc').all_text_contents()==['50/50']*4
        sizes=set();bad=0;minfs=99;uniq_ok=True
        for lang in ('it','en'):
            pg.click(f'.flag[data-l={lang}]'); pg.reload(); assert pg.locator('.cc').all_text_contents()==['50/50']*4
            hrefs=pg.get_attribute('#pp','href'); 
            assert ('en_US' in hrefs)==(lang=='en'),hrefs
            for k in ('melee','ranged','magic','natural'):
                seen=[]
                for n in range(50):
                    pg.click(f'.cat[data-k={k}]')
                    d=pg.evaluate(Q);seen.append(d['q']);sizes.add((d['w'],d['h']));minfs=min(minfs,d['fs']);bad+=d['over']
                uniq_ok&=len(set(seen))==50
                cnt=pg.locator(f'.cat[data-k={k}] .cc').text_content(); assert cnt=='0/50',cnt
                pg.click(f'.cat[data-k={k}]'); q=pg.evaluate(Q)['q']; assert q!=seen[-1]
                assert pg.locator(f'.cat[data-k={k}] .cc').text_content()=='49/50'
        print(w,h,sizes,'overflow',bad,'unique50',uniq_ok,'minfs',minfs,errs)
        pg.close()

print('Se overflow è 0, unique50 è True e non ci sono errori, è tutto a posto.')
