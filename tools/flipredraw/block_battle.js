    /* ---- battle set (stage 2): Flip as a Ch2 lieutenant for The Hold (Nails' back rooms). Nothing here starts a fight; it only makes
     * fight(['n13flip'], ...) work with his own art, cards, clips and special.
     * Art: standing n13flip_fig (idle), _fig_hurt (hit), _fig_down (painted KO) like every enemy, plus three board clips painted by
     * flip.js at the figure's scale: flip_punch (his attack cards), flip_flare (Coat Flare / the Red Rag tell), flip_rag (the strike). */
    var CL = root.CLIPS || (root.CLIPS = {});
    function clip(id, file, ms, impact, cues) { CL[id] = { w: 170, h: 192, sheet: wUrl(file), blend: 0, frames: ms.map(function (m) { return { ms: m }; }), impact: impact, char: 'n13flip', feet: 192, cx: 62, sh: 192, cues: cues || [] }; }
    clip('flip_punch', 'n13flipR_clip_punch', [150, 120, 140, 150, 170], 0.29, [{ t: 0.14, snd: 'whoosh', gain: 0.7 }, { t: 0.29, snd: 'hit' }]);
    clip('flip_flare', 'n13flipR_clip_flare', [150, 200, 300, 200], 0.4, [{ t: 0.15, snd: 'whoosh', gain: 0.5 }]);
    clip('flip_rag', 'n13flipR_clip_rag', [200, 150, 160, 160, 190], 0.37, [{ t: 0.2, snd: 'whoosh', gain: 0.8 }, { t: 0.37, snd: 'hit' }]);
    var EN = root.ENGINE, CARDS = EN && EN.cards && EN.cards(), CHS = EN && EN.chars && EN.chars();
    if (CARDS && CHS) {
      var ART = ['n13flip_fig', 50, 22, 1.6], NEW = [
        { id: 'f_jab', n: 'Pomp Jab', mv: 'punch', fl: 'Two quick ones while you look at the hair.', t: 'atk', v: 3, hits: 2, clip: 'flip_punch' },
        { id: 'f_cross', n: 'Leopard Cross', mv: 'punch', fl: 'Nails taught him the straight right.', t: 'atk', v: 6, clip: 'flip_punch', rarity: 'uncommon' },
        { id: 'f_flare', n: 'Coat Flare', mv: 'aura', fl: 'The white coat snaps open. Hard to see past it.', t: 'guard', v: 3, clip: 'flip_flare' },
        { id: 'f_rag', n: 'Red Rag', mv: 'aura', fl: 'Look at the rag, not the hand.', t: 'charge', buff: 1, clip: 'flip_flare' }];
      NEW.forEach(function (c) { if (!CARDS[c.id]) CARDS[c.id] = Object.assign({ v: 0, hits: 1, ch: 'n13flip', rarity: 'common', art: ART }, c); });
      var B0 = CHS.c2_punk || {};
      CHS.n13flip = Object.assign({}, B0, { story: 1, voice: 'm', name: 'Flip', title: 'Nails\u2019 Lieutenant \u00b7 The Hold', color: '#e8e4d8', color2: '#2a2418',
        tag: 'Feint Brawler: two-hit jabs and a 6-damage cross behind Coat Flare guard. When he shows the red rag, brace (Guard 3+): the strike is coming.',
        quote: 'Nails says you walk. I say you crawl.', hp: 40 /* the Lv5 lieutenant HP; the Ch2 HP table scales him (52-56 at The Hold) */, gcap: 5,
        deck: { f_jab: 3, f_cross: 2, f_flare: 2, f_rag: 1, b_punch: 1 }, fig: 'n13flip_fig', art: 'n13flip_fig', alt: 'n13flip_fig' });
    }
    /* Red Rag: the BOSSSPEC tell (the coat flourish, the rag held out) then the strike. Counter: brace, end the turn with Guard 3+. */
    var BSX = root.BOSSSPEC;
    if (BSX && BSX.CFG && !BSX.CFG.n13flip) BSX.CFG.n13flip = { who: 'FLIP', col: '#c8202a', col2: '#ffd0c8', pal: ['#fff4f0', '#ff6a5a', '#8a1018', '#ffc0b4', '#e02030'], start: 20, turn: 26, dmg: 1.4,
      tellCard: { from: ['f_rag'], id: 'bs_flip_t', n: 'Red Rag', t: 'charge', v: 0, ctr: 0, clip: 'flip_flare' },
      spec: { from: ['f_cross'], id: 'bs_flip', n: 'Red Rag Strike', t: 'atk', v: 5, hits: 2, clip: 'flip_rag' },
      line: '\u201cLook at the rag, kid. Keep looking.\u201d', hint: 'Brace: end the turn with Guard 3+.', read: 'guardup', rn: 3,
      logTell: 'whips his coat open and holds out a red rag. It\u2019s bait. Brace: end your turn with Guard 3 or more.', logRead: 'snaps the strike into your Guard. You never looked at the rag.', broke: 'SAW THROUGH IT' };
    /* the Ch2 HP table (FFF_HPC, defined further down the file): Flip is a lieutenant, so he scales like Kaneda */
    function late() { try { if (root.FFF_HPC && root.FFF_HPC.LT) { root.FFF_HPC.LT.n13flip = 1; return true; } } catch (e) {} return false; }
    if (!late()) setTimeout(function () { if (!late()) ev('world:flipr:hpc:missing'); }, 0);
    root.FFF_FLIPR.battle = { cards: ['f_jab', 'f_cross', 'f_flare', 'f_rag'], clips: ['flip_punch', 'flip_flare', 'flip_rag'], hp: 40, special: 'bs_flip' };
