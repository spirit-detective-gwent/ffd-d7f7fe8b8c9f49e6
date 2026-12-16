#!/workspace/pwenv/bin/python3
"""GGD-357 House Rules opening hand. 390x844, real touch taps.
House Rules: 4 dealt at random + the fan pick = 5, then the 2 normal swaps.
Ace Up the Sleeve: 3 dealt + 2 picks; the FIRST pick gets the gold nick, the second is normal. Wave 1 of story fights only.
usage: test_ggd357.py <worktree> [port] [--shots DIR]   (stills are staged: a test fight with the skills switched on)"""
import sys
exec(open('/workspace/ch2-combined/wt/tools/ggd360/common.py').read())
def STORY(wave=None):
    ctx = '{wave:{n:%d,of:2,tok:1,cnt:1}}' % wave if wave else '{}'
    return "(function(){ FFF_UI.startMatch('ryo',{foes:['tut1'],hp:0,boss:false,mini:null,drop:0,partner:'Aoi',esc:null,bench:null,ctx:%s,pst:{combo:true,hp:46,spirit:40,sig2:null,disc:0,cmax:3}}); return 1; })()" % ctx
def GSK(h, a): return "(function(){ SAVE.gsk=SAVE.gsk||{}; SAVE.gsk.house=%d; SAVE.gsk.ace=%d; return 1; })()" % (h, a)
STATE = """(function(){ var S=FFF_UI.ST, b=S.b, p=b.s[0], pk=(b.hrPicks||[]); var all=p.hand.concat(p.deck), us=all.map(function(c){return c.u});
  var fan=[].slice.call(document.querySelectorAll('#opnHr .hrc')).map(function(e){return e.dataset.id});
  return { hand:p.hand.map(function(c){return c.id+':'+c.u+(c.ace?':ACE':'')}), hn:p.hand.length, dn:p.deck.length, tot:all.length, dup:us.length-new Set(us).size,
    ids:[...new Set(all.map(function(c){return c.id}))].sort(), handIds:p.hand.map(function(c){return c.id}), deckIds:p.deck.map(function(c){return c.id}),
    picks:pk.map(function(c){return {id:c.id,u:c.u,ace:!!c.ace,inHand:p.hand.indexOf(c)>=0,inDeck:p.deck.indexOf(c)>=0}}),
    aces:all.filter(function(c){return c.ace}).map(function(c){return c.u}), fan:fan, fanOpen:!!document.getElementById('opnHr'),
    title:(document.querySelector('#opnHr .hrt')||{}).textContent||'', sub:!!document.querySelector('#opnHr small'), swap:!!S.swapOpen, busy:!!S.busy, hrOpen:S.hrOpen|0 }; })()"""
async def tapbb(pg, bb): await pg.touchscreen.tap(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2)
async def fanpick(pg, want):
    """tap a visible fan card: want='deck' = an id with a copy still in the deck, 'hand' = an id whose copies are all dealt"""
    s = await ev(pg, STATE); dk = set(s['deckIds']); hd = set(s['handIds'])
    cands = await pg.evaluate("[...document.querySelectorAll('#opnHr .hrs.vis .hrc')].map(e=>{const r=e.getBoundingClientRect();return {id:e.dataset.id,x:r.x,y:r.y,width:r.width,height:r.height}})")
    pool = [c for c in cands if (c['id'] in dk) == (want == 'deck')] or cands
    c = pool[len(pool) // 2]
    # the fan picks the card nearest the finger: tap the card's own exposed top strip
    await pg.touchscreen.tap(c['x'] + c['width'] / 2, c['y'] + 18)
    return c['id'], (c['id'] in dk)
async def swaps(pg, tag, keep):
    s = await ev(pg, STATE); keep = [str(k) for k in keep]; us = [h.split(':')[1] for h in s['hand'] if h.split(':')[1] not in keep][:2]
    for u in us:
        bb = await pg.locator('#hand .card[data-u="%s"]' % u).first.bounding_box(); await tapbb(pg, bb); await pg.wait_for_timeout(350)
    mk = await ev(pg, "FFF_UI.ST.mark.slice()")
    bb = await pg.locator('#btnFree').bounding_box(); await tapbb(pg, bb); await pg.wait_for_timeout(900)
    s2 = await ev(pg, STATE); E = await ev(pg, EVS)
    ok(tag + ' the 2 normal swaps still work (two marked by tap, Free swap swaps them, still 5 in hand, deck count unchanged)',
       len(mk) == 2 and any(e.startswith('swap:free:2:2') for e in E) and s2['hn'] == 5 and s2['dn'] == s['dn'] and not s2['swap'] and not set(us) & set(h.split(':')[1] for h in s2['hand']), {'mk': mk, 'hand': s2['hand'], 'ev': [e for e in E if e.startswith('swap')]})
    ok(tag + ' the picked cards are not touched by the swaps', all(any(h.split(':')[1] == u for h in s2['hand']) for u in keep), keep)
RIG = """(function(want){ var S=FFF_UI.ST, b=S.b, p=b.s[0], pk=(b.hrPicks||[]); var all=p.hand.concat(p.deck);
  var keep=p.hand.filter(function(c){return pk.indexOf(c)>=0}); var copies=all.filter(function(c){return c.id===want && pk.indexOf(c)<0}); var others=all.filter(function(c){return c.id!==want && pk.indexOf(c)<0});
  var need=p.hand.length-keep.length; var nh=keep.concat(copies.slice(0,need)); while(nh.length<p.hand.length) nh.push(others.shift());
  var used=nh.slice(); p.hand.length=0; nh.forEach(function(c){p.hand.push(c)}); p.deck.length=0; all.forEach(function(c){ if(used.indexOf(c)<0) p.deck.push(c) });
  var un=p.deck.filter(function(c){return c.id===want}).length; FFF_UI.render(true); return {want:want, inHand:p.hand.filter(function(c){return c.id===want}).length, inDeck:un, hn:p.hand.length, dn:p.deck.length}; })"""
async def rig(pg, want): return await pg.evaluate("(w)=>__ev(%s+'(\\''+w+'\\')')" % json.dumps(RIG), want) if False else await ev(pg, RIG + "('" + want + "')")
async def fresh(p, h, a):
    b, ctx, pg, errs = await boot(p); await past(pg); await ev(pg, CH2); await calm(pg); await ev(pg, GSK(h, a)); return b, pg, errs
async def main():
    h = serve(root, PORT)
    async with async_playwright() as p:
        # ---------- A: House Rules
        b, pg, errs = await fresh(p, 1, 0)
        await ev(pg, STORY()); await pg.wait_for_timeout(1600)
        s = await ev(pg, STATE); E = await ev(pg, EVS)
        ok('A1 House Rules deals 4 at random before the fan', any(e.startswith('match:hr:prep:4:') for e in E) and s['hn'] == 4 and s['dn'] == s['tot'] - 4, {'hn': s['hn'], 'dn': s['dn'], 'tot': s['tot']})
        ok('A2 the fan shows the whole deck, one of each (hand + deck)', s['fanOpen'] and sorted(s['fan']) == s['ids'] and s['title'] == 'PICK ONE' and not s['sub'], {'fan': len(s['fan']), 'ids': len(s['ids'])})
        await pg.wait_for_timeout(600); await shot(pg, 'ggd357_hr_house_fan_staged.png')
        pid, fromDeck = await fanpick(pg, 'deck'); await pg.wait_for_timeout(1500)
        s = await ev(pg, STATE); E = await ev(pg, EVS)
        pk = s['picks']
        ok('A3 the picked card is the 5th card: hand 5, the pick is in the hand and out of the deck', s['hn'] == 5 and len(pk) == 1 and pk[0]['id'] == pid and pk[0]['inHand'] and not pk[0]['inDeck'] and any(e == 'match:hr:pick:' + pid for e in E), {'pid': pid, 'fromDeck': fromDeck, 'hand': s['hand']})
        ok('A4 deck count is right and nothing is duplicated (deck = total - 5)', s['dn'] == s['tot'] - 5 and s['dup'] == 0, {'dn': s['dn'], 'tot': s['tot']})
        ok('A5 House Rules alone gives no gold nick', not s['aces'], s['aces'])
        ok('A6 the fan closes after one pick and the opening swap is offered', not s['fanOpen'] and s['swap'] and not s['busy'], s)
        await pg.wait_for_timeout(500); await shot(pg, 'ggd357_hr_house_hand_staged.png')
        await swaps(pg, 'A7', [pk[0]['u']])
        ok('A8 no page errors', not errs, errs); await b.close()
        # ---------- B: Ace Up the Sleeve
        b, pg, errs = await fresh(p, 1, 1)
        await ev(pg, STORY()); await pg.wait_for_timeout(1600)
        s = await ev(pg, STATE); E = await ev(pg, EVS)
        ok('B1 Ace Up the Sleeve deals 3 at random before the fan', any(e.startswith('match:hr:prep:3:') for e in E) and s['hn'] == 3 and s['dn'] == s['tot'] - 3, {'hn': s['hn']})
        ok('B2 first fan: the whole deck, PICK ONE with the marked line', sorted(s['fan']) == s['ids'] and s['title'] == 'PICK ONE' and s['sub'], {'t': s['title'], 'sub': s['sub']})
        await pg.wait_for_timeout(600); await shot(pg, 'ggd357_hr_ace_fan1_staged.png')
        p1, _ = await fanpick(pg, 'deck'); await pg.wait_for_timeout(1700)
        s = await ev(pg, STATE)
        ok('B3 after the first pick a second fan opens (PICK ONE MORE, no marked line), 4 in hand, the board still held (busy) so no swap or play yet', s['fanOpen'] and s['title'] == 'PICK ONE MORE' and not s['sub'] and s['hn'] == 4 and s['busy'] and s['hrOpen'], {'t': s['title'], 'hn': s['hn'], 'swap': s['swap']})
        ok('B4 the first pick carries the gold nick', len(s['picks']) == 1 and s['picks'][0]['ace'] and s['picks'][0]['id'] == p1 and s['aces'] == [s['picks'][0]['u']] and await pg.locator('#hand .card.opnace').count() == 1, s['picks'])
        exp2 = sorted(set(s['deckIds']) | (set(s['handIds']) - {p1} if s['handIds'].count(p1) > 1 else set(s['handIds']) - {p1}))
        ok('B5 second fan: the whole deck minus what you already hold from the first pick', sorted(s['fan']) == sorted(set(s['deckIds']) | set(i for i, c in zip(s['handIds'], s['hand']) if c.split(':')[1] != str(s['picks'][0]['u']))), {'fan': s['fan']})
        await pg.wait_for_timeout(400); await shot(pg, 'ggd357_hr_ace_fan2_staged.png')
        p2, fd2 = await fanpick(pg, 'hand'); await pg.wait_for_timeout(1500)
        s = await ev(pg, STATE); pk = s['picks']
        ok('B6 hand 5 with both picks in it, both out of the deck', s['hn'] == 5 and len(pk) == 2 and pk[1]['id'] == p2 and all(x['inHand'] and not x['inDeck'] for x in pk), {'p2': p2, 'fromDeck': fd2, 'hand': s['hand']})
        ok('B7 the gold nick is on the FIRST pick only; the second pick is a normal card', pk[0]['ace'] and not pk[1]['ace'] and s['aces'] == [pk[0]['u']] and await pg.locator('#hand .card.opnace').count() == 1, pk)
        ok('B8 deck count right, no duplicates (deck = total - 5)', s['dn'] == s['tot'] - 5 and s['dup'] == 0, {'dn': s['dn'], 'tot': s['tot']})
        ok('B9 fan closed, opening swap offered', not s['fanOpen'] and s['swap'] and not s['busy'], s)
        await pg.wait_for_timeout(500); await shot(pg, 'ggd357_hr_ace_hand_staged.png')
        await swaps(pg, 'B10', [pk[0]['u'], pk[1]['u']])
        ok('B11 no page errors', not errs, errs); await b.close()
        # ---------- E: every copy of the picked card already dealt (rigged): the dealt copy becomes the pick, a random deck card replaces it
        b, pg, errs = await fresh(p, 1, 0)
        await ev(pg, STORY()); await pg.wait_for_timeout(1600)
        s0 = await ev(pg, STATE); want = s0['ids'][0]
        rg = await rig(pg, want)
        ok('E1 rigged: every copy of ' + want + ' is in the 4-card hand and none is left in the deck', rg['inHand'] == 3 and rg['inDeck'] == 0 and rg['hn'] == 4, rg)
        tot0 = rg['hn'] + rg['dn']; fan = await pg.evaluate("[...document.querySelectorAll('#opnHr .hrc')].map(e=>e.dataset.id)")
        ok('E2 the fan still shows that card (the whole deck, one of each)', want in fan and sorted(fan) == s0['ids'], fan)
        cands = await pg.evaluate("(w)=>[...document.querySelectorAll('#opnHr .hrs.vis .hrc')].filter(e=>e.dataset.id===w).map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})", want)
        await pg.touchscreen.tap(cands[0]['x'] + cands[0]['width'] / 2, cands[0]['y'] + 18); await pg.wait_for_timeout(1500)
        s = await ev(pg, STATE); pk = s['picks']
        ok('E3 House Rules: hand 5, the pick is in the hand (a dealt copy), not duplicated, deck count right', s['hn'] == 5 and len(pk) == 1 and pk[0]['id'] == want and pk[0]['inHand'] and not pk[0]['inDeck'] and s['dup'] == 0 and s['dn'] == tot0 - 5 + 0 and s['tot'] == tot0 and s['handIds'].count(want) == 3 and not s['fanOpen'] and s['swap'] and not s['aces'], {'hand': s['hand'], 'dn': s['dn'], 'tot': s['tot'], 'dup': s['dup']})
        ok('E4 a random deck card took its place (hand has a card that was in the deck)', s['hn'] == 5 and sum(1 for i in s['handIds'] if i != want) == 2, s['handIds'])
        await swaps(pg, 'E5', [pk[0]['u']])
        ok('E6 no page errors', not errs, errs); await b.close()
        # ---------- F: the same under Ace Up the Sleeve, for the first pick and for the second pick
        for which in (1, 2):
            b, pg, errs = await fresh(p, 1, 1)
            await ev(pg, STORY()); await pg.wait_for_timeout(1600)
            s0 = await ev(pg, STATE); ids = s0['ids']; w1 = ids[0]; w2 = ids[1]
            if which == 1:
                rg = await rig(pg, w1); ok('F%da rigged: every copy of the first pick is in the 3-card hand' % which, rg['inHand'] == 3 and rg['inDeck'] == 0 and rg['hn'] == 3, rg)
            await pg.wait_for_timeout(300)
            c1 = await pg.evaluate("(w)=>[...document.querySelectorAll('#opnHr .hrs.vis .hrc')].filter(e=>e.dataset.id===w).map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})", w1 if which == 1 else w2)
            if which == 2:
                c1 = [c for c in await pg.evaluate("[...document.querySelectorAll('#opnHr .hrs.vis .hrc')].map(e=>{const r=e.getBoundingClientRect();return {id:e.dataset.id,x:r.x,y:r.y,width:r.width,height:r.height}})") if c['id'] == w1]
            await pg.touchscreen.tap(c1[0]['x'] + c1[0]['width'] / 2, c1[0]['y'] + 18); await pg.wait_for_timeout(1700)
            s = await ev(pg, STATE)
            if which == 1:
                pk = s['picks']
                ok('F1b first pick was a dealt copy: hand 4, pick in hand with the gold nick, no duplicate, deck right, second fan open', s['hn'] == 4 and pk[0]['ace'] and pk[0]['inHand'] and not pk[0]['inDeck'] and s['dup'] == 0 and s['dn'] == s['tot'] - 4 and s['fanOpen'] and s['title'] == 'PICK ONE MORE' and s['aces'] == [pk[0]['u']], {'hand': s['hand'], 'dn': s['dn'], 'tot': s['tot']})
                tot0 = s['tot']
            else:
                tot0 = s['tot']
                rg = await rig(pg, w2); ok('F2a rigged: every copy of the second pick is in the 4-card hand (the nicked first pick stays)', rg['inHand'] >= 2 and rg['inDeck'] == 0 and rg['hn'] == 4, rg)
            w = w1 if which == 1 else w2
            c2 = [c for c in await pg.evaluate("[...document.querySelectorAll('#opnHr .hrs.vis .hrc')].map(e=>{const r=e.getBoundingClientRect();return {id:e.dataset.id,x:r.x,y:r.y,width:r.width,height:r.height}})") if c['id'] == (w2 if which == 1 else w2)]
            if which == 1:
                rg = await rig(pg, w2); ok('F1c rigged: every copy of the second pick is in the 4-card hand', rg['inHand'] >= 2 and rg['inDeck'] == 0 and rg['hn'] == 4, rg)
                c2 = [c for c in await pg.evaluate("[...document.querySelectorAll('#opnHr .hrs.vis .hrc')].map(e=>{const r=e.getBoundingClientRect();return {id:e.dataset.id,x:r.x,y:r.y,width:r.width,height:r.height}})") if c['id'] == w2]
            await pg.touchscreen.tap(c2[0]['x'] + c2[0]['width'] / 2, c2[0]['y'] + 18); await pg.wait_for_timeout(1600)
            s = await ev(pg, STATE); pk = s['picks']
            ok('F%d ace, every copy dealt: hand 5, both picks in hand and out of the deck, no duplicate, deck count right, nick on the first pick only' % which,
               s['hn'] == 5 and len(pk) == 2 and all(x['inHand'] and not x['inDeck'] for x in pk) and s['dup'] == 0 and s['dn'] == s['tot'] - 5 and s['tot'] == tot0 and pk[0]['ace'] and not pk[1]['ace'] and s['aces'] == [pk[0]['u']] and pk[1]['id'] == w2 and not s['fanOpen'] and s['swap'], {'hand': s['hand'], 'dn': s['dn'], 'tot': s['tot'], 'picks': pk})
            await swaps(pg, 'F%d' % which, [pk[0]['u'], pk[1]['u']])
            ok('F%d no page errors' % which, not errs, errs); await b.close()
        # ---------- C: wave 2 unaffected
        b, pg, errs = await fresh(p, 1, 1)
        await ev(pg, STORY(2)); await pg.wait_for_timeout(1600)
        s = await ev(pg, STATE); E = await ev(pg, EVS)
        ok('C1 wave 2: no fan, a normal 5-card deal, no picks or nick, the swap offer as usual', not s['fanOpen'] and s['hn'] == 5 and s['dn'] == s['tot'] - 5 and not s['picks'] and not s['aces'] and s['swap'] and not any(e.startswith('match:hr') for e in E), {'hn': s['hn'], 'ev': [e for e in E if 'hr' in e]})
        ok('C2 no page errors', not errs, errs); await b.close()
        # ---------- D: the skill off = unchanged
        b, pg, errs = await fresh(p, 0, 0)
        await ev(pg, STORY()); await pg.wait_for_timeout(1600)
        s = await ev(pg, STATE)
        ok('D1 without House Rules: no fan, a normal 5-card deal', not s['fanOpen'] and s['hn'] == 5 and s['dn'] == s['tot'] - 5 and not s['picks'], {'hn': s['hn']})
        ok('D2 no page errors', not errs, errs); await b.close()
    h.shutdown()
    bad = [r for r in RES if not r[0]]; print('RESULT', len(RES) - len(bad), '/', len(RES), 'pass')
asyncio.run(main())
