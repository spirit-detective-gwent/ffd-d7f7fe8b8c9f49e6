"""MASA-REBUILD: regenerate buildings.json masa_depot.props from the live rebuilt rooms (FFF_MDEP_ART.L props, foot() and the
same body-strip height blocks() uses), so building_check probes the props that are really painted. Descriptions come from the
old registry by prop type. usage: PYTHONPATH=... python3 tools/masadepot2/gen_props.py SITE"""
import asyncio, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'building_check')); os.environ['BC_BKIT'] = '1'
import bclib as B
from playwright.async_api import async_playwright
BJ = os.path.join(os.path.dirname(__file__), '..', 'building_check', 'buildings.json')
KEYS = ['dyard', 'dclock', 'dbay', 'dcold', 'dbike', 'dloft', 'dant', 'dshut']
JS = """JSON.stringify((function(){var A=FFF_MDEP_ART,o={};%s.forEach(function(k){var R=A.L[k];var b=A.blocks(k)||[];var i=0;o[k]=R.props.map(function(a){var f=A.foot(a);var bl=a.solid===0?null:b[i++];return {t:a.t,f:f,bl:bl,ins:!!a.ins,solid:a.solid!==0,n:a.n||0,hi:a.hi||0,fire:a.fire||0,H:a.H||0}})});return o})())""" % json.dumps(KEYS)
DESC = {  # t -> (is, reads_as)
    'truck': ('freight truck', ['cab', 'cargo box', 'wheels']), 'desk': ('office desk', ['desk top', 'papers or lamp on top']),
    'drum': ('steel oil drum', ['ribbed steel drum', 'round lid']), 'drums': ('row of steel oil drums', ['ribbed drums', 'red and blue paint']),
    'pallet': ('wooden shipping pallet', ['slatted wood boards', 'dark gaps between slats']), 'cone': ('traffic cone', ['orange cone', 'white band']),
    'bench': ('wooden bench', ['seat planks', 'legs']), 'lockers': ('row of steel lockers', ['tall grey doors', 'vents']),
    'cooler': ('drinks cooler', ['glass door', 'bottles']), 'filing': ('filing cabinet', ['grey drawers', 'handles']),
    'cartons': ('stack of cardboard cartons', ['brown card boxes', 'taped seams']), 'forklift': ('yellow forklift', ['yellow body', 'mast and forks', '\u5b89 safety sign']),
    'jack': ('pallet jack', ['red handle', 'low steel forks']), 'crates': ('stack of freight crates', ['planked crates', 'stencilled \u8ca8\u7269 marks', 'stacked squarely']),
    'crate': ('wooden freight crate', ['planked sides', 'corner battens']), 'rack': ('steel shelving rack', ['steel uprights', 'boxes on shelves']),
    'ice': ('stack of ice blocks', ['pale blue blocks', 'frost']), 'cage': ('wire parts cage', ['wire mesh panels', 'steel frame']),
    'workbench': ('mechanic workbench', ['work top', 'tools on top']), 'tires': ('stack of tyres', ['black rubber rings', 'treads']),
    'bike': ('motorbike', ['two wheels', 'handlebars', 'fuel tank']), 'vending': ('drinks vending machine', ['lit front panel', 'rows of cans', 'coin slot']),
    'table': ('break-room table', ['table top', 'cups on top']), 'futon': ('futon on the floor', ['folded mattress', 'blanket']),
    'tv': ('small television', ['dark screen', 'box set']), 'safe': ('steel safe', ['heavy door', 'dial']), 'graycrate': ('grey steel crate', ['steel panels', 'corner rivets']),
    'tuna': ('frozen tuna on ice', ['silver fish', 'ice bed']), 'hang': ('rail of frozen tuna on hooks', ['steel rail', 'frozen tuna on hooks']),
    'radio': ('radio desk', ['desk top', 'radio set']),
}
OVER = {('dyard', 'drum'): ('burn barrel', ['ribbed steel drum', 'fire glow']), ('dyard', 'bench'): ('low wooden rest bench by the burn barrel', ['seat planks', 'short legs']),
        ('dyard', 'desk'): ("Masa's yard desk", ['desk top', 'papers and thermos on top']), ('dclock', 'desk'): ('waist-high time-clock counter', ['desk top', 'papers or ledger on top']),
        ('dclock', 'table'): ('kettle table', ['table top', 'kettle on top'])}
FLOORISH = {'hatchF', 'rug', 'board', 'fence', 'chainF', 'pegboard', 'lamp', 'hang'}
async def main():
    errs = []
    async with async_playwright() as p:
        srv, b, ctx, pg = await B.boot_ch2(p, sys.argv[1], errs)
        data = await B.J(pg, JS)
    data = data if isinstance(data, dict) else json.loads(data)
    d = json.load(open(BJ, encoding='utf-8'))
    old = {(q['room'], q['id']): q for q in d['masa_depot']['props']}
    out = []
    for k in KEYS:
        seen = {}
        for a in data[k]:
            t = a['t']; seen[t] = seen.get(t, 0) + 1; pid = '%s_%s%s' % (k, t, '' if seen[t] == 1 else seen[t])
            fx, fy, fw, fh = [round(v) for v in a['f']]
            top = a['bl'][1] if a['bl'] else fy - 20
            top = min(top, fy - 16)
            if t == 'vending' and a.get('H'): top = fy + fh - a['H']  # a scaled machine: its painted body, not the collision strip
            bbox = [fx - 4, top - 8, fw + 8, fy + fh + 6 - (top - 8)]
            is_, ra = OVER.get((k, t)) or DESC.get(t) or (t, [t, 'painted body'])
            q = {'id': pid, 'room': k, 'bbox': bbox, 'is': is_, 'reads_as': ra, 'foot': [fx, fy, fw, fh]}
            if a['ins']: q['key'] = True
            if not a['solid'] or t in FLOORISH: q['floor'] = True; q.pop('foot', None)
            out.append(q)
    # surgical text edit: only the masa_depot props array changes, the rest of the file keeps its layout
    s = open(BJ, encoding='utf-8').read()
    i = s.index('"masa_depot"'); j = s.index('"props": [', i) + len('"props": ')
    _, end = json.JSONDecoder().raw_decode(s, j)
    body = '[\n' + ',\n'.join('   ' + json.dumps(q, ensure_ascii=False) for q in out) + '\n  ]'
    s = s[:j] + body + s[end:]
    json.loads(s); open(BJ, 'w', encoding='utf-8').write(s)
    print('props', len(out), {k: sum(1 for q in out if q['room'] == k) for k in KEYS}, 'errors', errs[:3])
asyncio.run(main())
