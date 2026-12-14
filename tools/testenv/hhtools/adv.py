NX = """()=>{var d=document.getElementById('wdlg');if(!d||!/\\bon\\b/.test(d.className))return null;var b=[...d.querySelectorAll('button')].filter(e=>e.offsetParent!==null&&/Next|Done|OK|Continue|Close/i.test(e.textContent))[0];var r=(b||d).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def adv(pg, n=24):
    k = 0
    for i in range(n):
        c = await pg.evaluate(NX)
        if not c:
            await pg.wait_for_timeout(300); c = await pg.evaluate(NX)
            if not c: break
        await pg.touchscreen.tap(*c); k += 1; await pg.wait_for_timeout(450)
    return k
