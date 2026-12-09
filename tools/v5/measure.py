import asyncio, subprocess, time, json, sys
from playwright.async_api import async_playwright
DIST=sys.argv[1]; PORT=sys.argv[2]
async def run(W,H,mob):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        ctx=await b.new_context(viewport={'width':W,'height':H},is_mobile=mob,has_touch=mob,device_scale_factor=1)
        pg=await ctx.new_page(); await pg.goto(f'http://localhost:{PORT}/?strong'); await pg.wait_for_timeout(7000)
        r=await pg.evaluate("""()=>{const o={gl:document.documentElement.classList.contains('gl'),vh:innerHeight,total:document.documentElement.scrollHeight};
        for(const s of ['.hero','.taxi','.about','.how','.close','.why','.coverage','.who','.contact','.foot']){const e=document.querySelector(s);if(!e)continue;const r=e.getBoundingClientRect();o[s]=[Math.round(r.top+scrollY),Math.round(r.height)]}return o}""")
        await b.close(); return r
async def main():
    srv=subprocess.Popen(['npx','vite','preview','--port',PORT,'--strictPort','--outDir',DIST],cwd='/home/claude/move-media-website',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(3)
    try:
        for W,H,m in [(1440,900,False),(390,844,True)]:
            r=await run(W,H,m); vh=r['vh']
            start=r['.hero'][0]+r['.hero'][1]; end=r['.contact'][0]
            print(W,H,json.dumps(r)); print(' stretch end-of-hero to contact: %dpx = %.0f screens'%(end-start,(end-start)/vh))
            for k in ['.taxi','.about','.how','.close','.why','.coverage','.who']:
                if k in r: print('  %-10s %5.0f vh'%(k,r[k][1]/vh*100))
    finally: srv.terminate()
asyncio.run(main())
