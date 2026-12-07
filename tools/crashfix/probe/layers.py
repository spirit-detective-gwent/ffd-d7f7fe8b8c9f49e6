import asyncio, json
async def layers(cdp, pg):
    got = {}
    ev = asyncio.Event()
    def on(p):
        if p.get('layers'): got['l'] = p['layers']; ev.set()
    cdp.on('LayerTree.layerTreeDidChange', on)
    await cdp.send('DOM.enable'); await cdp.send('LayerTree.enable')
    await pg.evaluate("document.body.style.outline='0px solid transparent'")
    try: await asyncio.wait_for(ev.wait(), 5)
    except Exception: pass
    await cdp.send('LayerTree.disable')
    L = got.get('l', [])
    out = []
    for l in L:
        if not l.get('drawsContent'): continue
        nid = l.get('backendNodeId'); desc = ''
        if nid:
            try:
                d = await cdp.send('DOM.describeNode', {'backendNodeId': nid}); n = d['node']
                at = n.get('attributes', []); a = dict(zip(at[::2], at[1::2]))
                desc = n.get('nodeName', '') + ('#' + a['id'] if a.get('id') else '') + ('.' + a.get('class', '')[:40] if a.get('class') else '')
            except Exception: pass
        out.append([round(l['width']), round(l['height']), desc])
    out.sort(key=lambda x: -x[0] * x[1])
    return {'n': len(out), 'area_css_px': sum(x[0] * x[1] for x in out), 'top': out[:30]}
