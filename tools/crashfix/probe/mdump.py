import json, asyncio
async def memdump(cdp, label, out):
    """chromium memory-infra detailed dump -> top allocators (MB) for renderer"""
    evs = []; done = asyncio.Event()
    def onData(p): evs.extend(p.get('value', []))
    def onDone(p): done.set()
    cdp.on('Tracing.dataCollected', onData); cdp.on('Tracing.tracingComplete', onDone)
    await cdp.send('Tracing.start', {'traceConfig': {'includedCategories': ['disabled-by-default-memory-infra'], 'memoryDumpConfig': {'triggers': []}}, 'transferMode': 'ReportEvents'})
    r = await cdp.send('Tracing.requestMemoryDump', {'deterministic': True, 'levelOfDetail': 'detailed'})
    await cdp.send('Tracing.end'); await asyncio.wait_for(done.wait(), 30)
    res = {}
    for e in evs:
        if e.get('ph') != 'v': continue
        dumps = e.get('args', {}).get('dumps', {}); ad = dumps.get('allocators', {})
        pid = e.get('pid'); tot = {}
        for name, v in ad.items():
            if name.count('/') > 0: continue
            sz = v.get('attrs', {}).get('size', {}).get('value')
            if sz: tot[name] = round(int(sz, 16) / 1e6, 1)
        # second level for interesting ones
        for name, v in ad.items():
            if name.startswith('partition_alloc/partitions/') and name.count('/')==2 and int(v.get('attrs', {}).get('size', {}).get('value','0'),16)>2e6: tot[name]=round(int(v['attrs']['size']['value'],16)/1e6,1)
            if name.count('/') == 1 and name.split('/')[0] in ('malloc', 'partition_alloc', 'v8', 'blink_gc', 'skia', 'cc', 'gpu', 'canvas', 'web_cache', 'discardable', 'blink_objects', 'shared_memory', 'tile_manager', 'font_caches'):
                sz = v.get('attrs', {}).get('size', {}).get('value')
                if sz and int(sz, 16) > 2e6: tot[name] = round(int(sz, 16) / 1e6, 1)
        if tot: res.setdefault(str(pid), {}).update(tot)
    json.dump(res, open(out, 'w'), indent=1)
    return res
