import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox","--allow-file-access-from-files"])
        for name,w,h in [("avatar",1080,1080),("cover",1640,856)]:
            pg=await b.new_page(viewport={'width':w,'height':h})
            await pg.goto(f'file:///home/claude/fanpage/{name}.html'); await pg.wait_for_timeout(1200)
            await pg.screenshot(path=f'/home/claude/fanpage/{name}.png'); await pg.close()
        await b.close()
asyncio.run(main())
