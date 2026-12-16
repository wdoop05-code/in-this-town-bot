import sys, base64, asyncio, os, time
from playwright.async_api import async_playwright
# usage: render.py outdir fps [t1 t2 ...]  (if times given: stills only)
async def main():
    outdir, fps = sys.argv[1], float(sys.argv[2]); times = [float(x) for x in sys.argv[3:]]
    os.makedirs(outdir, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':720,'height':1280})
        pg.on('console', lambda m: print('console:', m.text) if m.type in ('error','warning') else None)
        pg.on('pageerror', lambda e: print('pageerror:', e))
        await pg.goto('file://' + os.path.abspath(os.environ.get('PAGE','index.html')))
        await pg.wait_for_function('window.ready === true', timeout=15000)
        total = await pg.evaluate('window.TOTAL')
        if not times:
            n = int(total * fps); times = [i / fps for i in range(n)]
            start = int(sys.argv[3]) if False else 0
        t0 = time.time()
        for i, t in enumerate(times):
            url = await pg.evaluate(f'window.renderAt({t})')
            open(f'{outdir}/f{i:05d}.jpg','wb').write(base64.b64decode(url.split(',')[1]))
            if i % 100 == 0: print(i, len(times), round(time.time()-t0,1), flush=True)
        print('done', len(times), round(time.time()-t0,1))
        await b.close()
asyncio.run(main())
