/* The Blade and the Flame — Chapter 1 Voice Acting Runtime (ch1_voice.js)  [v6.7.32]
 * Loads voice_pack/ch1/master_manifest.json + the 13 character manifests and maps each dialogue line to its clip
 * (speaker-aware: exact text, normalized text, {name}/{ME}/{P} placeholder patterns, manifest by_text).
 * Playback goes ONLY through the v6.7.31 Standing Audio Mixing Spec lanes:
 *   story / cutscene / narrator / dialogue / intro / chase  -> FFF_STORY_VOICE (story bus 0.90, duckK(0.70, 0.12))
 *   overworld Chapter 1 mood barks                          -> FFF_BARK_VOICE  (bark bus 0.75, duckK(0.90), cooldown)
 * Both lanes cut off instantly on tap / scroll / skip / app-hide. Card-battle voices and Kitsune BOY audio untouched.
 * A missing clip, failed fetch or decode error = text only, never throws, never blocks dialogue.
 */
(function (root) {
  'use strict';
  if (root.CH1_VOICE) return;

  var BASE_URL = 'voice_pack/ch1/';
  var MAX_CACHE = 48; /* v6.7.46: room for the current line + 3-4 lookahead preloads */
  var LOOKAHEAD = 4;
  var BARK_CHAR_CD_MS = 9000;
  var BARK_TRY_MS = 14000;
  var BARK_CHANCE = 0.6;

  var SPEAKER_MAP = {
    ryo: 'ryo', aoi: 'aoi',
    gouki: 'goki', goki: 'goki', gouki_kneel: 'goki', gouki_fig: 'goki', gouki_pa: 'goki', 'gouki daimon': 'goki',
    '': 'narrator', nar: 'narrator', narrator: 'narrator',
    nurse: 'shiraishi', nurse_fig: 'shiraishi', shiraishi: 'shiraishi', 'shiraishi-sensei': 'shiraishi',
    mb_lib: 'mizuno', mb_lib_j: 'mizuno', mizuno: 'mizuno', 'mizuno sho': 'mizuno',
    mb_field: 'bando', mb_field_j: 'bando', bando: 'bando', 'bando rikiya': 'bando', 'band\u014d rikiya': 'bando',
    mb_cafe: 'kurata', mb_cafe_j: 'kurata', kurata: 'kurata', 'kurata tetsu': 'kurata',
    mb_art: 'mai', mb_art_j: 'mai', mai: 'mai', 'kurosawa mai': 'mai',
    sota: 'sota', s_boy: 'sota', 'arai sota': 'sota',
    ota: 'ota',
    hall_mon: 'saeki', hall_mong: 'saeki', saeki: 'saeki', 'hall monitor saeki': 'saeki', 'hall monitor': 'saeki',
    ban: 'ban', shigure: 'ban', ban_shigure: 'ban', enforcer: 'ban', 'ban shigure': 'ban',
    /* v6.7.40: locked Nurse's Office bully lines + Tanaka/Mori intro lines */
    bully1: 'bullies', bully2: 'bullies', bully3: 'bullies', bully4: 'bullies',
    'big daigo': 'bullies', daigo: 'bullies', prefect: 'bullies', collector: 'bullies',
    'council man': 'bullies', 'council girl': 'bullies',
    tut1: 'intro_trio', tut2: 'intro_trio', tanaka: 'intro_trio', mori: 'intro_trio',
    /* v6.7.44 (Ernest t6166u/t6169u): on-screen nameplates for the opening trio + the four bullies */
    'tanaka kenji': 'intro_trio', 'mori kenta': 'intro_trio', 'kimura goro': 'intro_trio', tut3: 'intro_trio', kimura: 'intro_trio',
    hothead: 'bullies', bruiser: 'bullies', sukeban: 'bullies', shun: 'bullies',
    /* v6.7.42: Library students + Mizuno/Goki display aliases */
    hina: 'lib_students', 'nishino hina': 'lib_students',
    rin: 'lib_students', s_pony: 'lib_students', 'ueda rin': 'lib_students',
    mio: 'lib_students', s_mio: 'lib_students', 'takeda mio': 'lib_students',
    kenta: 'lib_students', 'ishida kenta': 'lib_students',
    yuto: 'lib_students', 'sakai yuto': 'lib_students',
    'g\u014dki': 'goki', 'g\u014dki daimon': 'goki', 'band\u014d kenji': 'bando', 'bando kenji': 'bando'
  };

  function canonSpeaker(who) {
    if (who == null) return 'narrator';
    var k = String(who).trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(SPEAKER_MAP, k)) return SPEAKER_MAP[k];
    return null;
  }

  function decodeEntities(s) {
    return String(s || '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  }

  function normText(s) {
    return decodeEntities(String(s || ''))
      .replace(/<\/?(?:p|div|br|strong|h\d)[^>]*>/gi, ' ')
      .replace(/<[^>]+>/g, '')
      .replace(/\{\/?(?:quiet|slow|shout|fast|brisk|whisper|p|pause|b|i|em)(?:=\d+)?\}/gi, ' ')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/\u2026/g, '...')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/[\u2060\u200b\u200c\u200d\ufeff]/g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s+([,.;:!?])/g, '$1')
      .trim()
      .replace(/^["'\u00ab\u00bb\u201e]+|["'\u00ab\u00bb]+$/g, '')
      .trim();
  }

  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function bust(url) {
    var v = root.FFF_BUILD ? String(root.FFF_BUILD) : '';
    if (!v) return url;
    return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'v=' + encodeURIComponent(v);
  }

  var state = {
    loaded: false, error: null, readyPromise: null,
    chars: Object.create(null),
    bigDaigo: Object.create(null),
    all: [],
    totalClips: 0,
    tok: 0,
    pending: null,
    current: null,
    cache: new Map(),
    inflight: Object.create(null),
    absent: Object.create(null),
    lastBarkAt: Object.create(null),
    lastBarkIdx: Object.create(null),
    lastBarkTry: 0,
    lastDialogKey: '',
    stats: { plays: 0, barks: 0, barkCooldownSkips: 0, missingSkips: 0, absentSkips: 0, stops: 0, raceAborts: 0, fetches: 0, errors: 0 },
    history: []
  };

  function record(ev, d) {
    state.history.push({ t: Math.round(performance.now()), ev: ev, d: d || null });
    if (state.history.length > 80) state.history.shift();
  }

  var PH = /\{(?:name|ME|P|LEAD|PARTNER)\}/;

  function indexCharacter(charKey, manifestPath, manifest) {
    var folder = manifestPath.replace(/[^/]+$/, '');
    var idx = { byExact: Object.create(null), byNorm: Object.create(null), patterns: [], barks: [], count: 0 };
    var lines = (manifest && Array.isArray(manifest.lines)) ? manifest.lines : [];
    for (var k = 0; k < lines.length; k++) {
      var ln = lines[k];
      if (!ln || !ln.mp3 || !ln.id) continue;
      var clip = {
        id: String(ln.id), charKey: charKey,
        kind: (ln.kind === 'bark' || ln.source_kind === 'mood_bark') ? 'bark' : 'line',
        source: String(ln.source || ''), text: String(ln.text || ''),
        url: BASE_URL + folder + String(ln.mp3)
      };
      idx.count++; state.totalClips++;
      if (clip.kind === 'bark') { idx.barks.push(clip); continue; }
      var nt = normText(clip.text);
      /* Big Daigo's own readings of shared collector lines never enter the shared text index. */
      if (ln.speaker === 'Big Daigo' && (clip.id === 'big_daigo_sheet' || clip.id === 'big_daigo_seat')) {
        state.bigDaigo[nt] = clip;
        continue;
      }
      if (clip.text && !idx.byExact[clip.text]) idx.byExact[clip.text] = clip;
      if (PH.test(nt)) {
        var re = '^' + nt.split(/\{(?:name|ME|P|LEAD|PARTNER)\}/).map(escRe).join('(.{1,40}?)') + '$';
        idx.patterns.push({ re: new RegExp(re), clip: clip });
      } else if (nt && !idx.byNorm[nt]) idx.byNorm[nt] = clip;
      state.all.push(clip);
    }
    var bt = manifest && manifest.by_text;
    if (bt && typeof bt === 'object') {
      Object.keys(bt).forEach(function (t) {
        var e = bt[t]; if (!e || !e.id || e.kind === 'bark') return;
        for (var i = 0; i < state.all.length; i++) {
          if (state.all[i].id === e.id) { if (!idx.byExact[t]) idx.byExact[t] = state.all[i]; break; }
        }
      });
    }
    state.chars[charKey] = idx;
  }

  function getJSON(url) {
    return root.fetch(bust(url), { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  function loadManifests() {
    if (state.readyPromise) return state.readyPromise;
    state.readyPromise = getJSON(BASE_URL + 'master_manifest.json').then(function (master) {
      if (!master) { state.error = 'master_manifest unavailable'; return state; }
      var entries = [];
      Object.keys(master).forEach(function (k) {
        var block = master[k];
        if (!block || typeof block !== 'object' || Array.isArray(block)) return;
        if (!/^phase\d+$/i.test(k) && k !== 'characters') return;
        Object.keys(block).forEach(function (ck) { if (block[ck] && block[ck].manifest) entries.push({ ck: ck, path: block[ck].manifest }); });
      });
      return Promise.all(entries.map(function (e) {
        return getJSON(BASE_URL + e.path).then(function (man) { if (man) { try { indexCharacter(e.ck, e.path, man); } catch (x) {} } });
      }));
    }).then(function () {
      state.loaded = true;
      record('loaded', { chars: Object.keys(state.chars).length, clips: state.totalClips });
      return state;
    }).catch(function (err) { state.error = String(err && err.message || err); state.loaded = true; return state; });
    return state.readyPromise;
  }

  function lookupIn(idx, raw) {
    if (!idx) return null;
    if (raw && idx.byExact[raw]) return idx.byExact[raw];
    var nt = normText(raw);
    if (!nt) return null;
    if (idx.byExact[nt]) return idx.byExact[nt];
    if (idx.byNorm[nt]) return idx.byNorm[nt];
    for (var i = 0; i < idx.patterns.length; i++) if (idx.patterns[i].re.test(nt)) return idx.patterns[i].clip;
    return null;
  }

  function resolve(who, text) {
    var raw = String(text == null ? '' : text);
    var label = who == null ? '' : String(who).trim();
    var ck = canonSpeaker(who);
    if (label !== '') {
      if (!ck) return null; /* unvoiced speaker */
      var spk = label.toLowerCase().replace(/\s+/g, ' ');
      if (spk === 'big daigo' || spk === 'daigo') {
        var own = state.bigDaigo[normText(raw)];
        if (own) return own;
      }
      return lookupIn(state.chars[ck], raw);
    }
    /* narrator slot, or speaker unknown: narrator first, then an unambiguous match in any character */
    var nar = lookupIn(state.chars.narrator, raw);
    if (nar) return nar;
    if (ck === 'narrator' && who != null) {
      /* explicit narrator: still allow unambiguous fallback below */
    }
    var found = null;
    var keys = Object.keys(state.chars);
    for (var i = 0; i < keys.length; i++) {
      var c = lookupIn(state.chars[keys[i]], raw);
      if (c) { if (found && found.id !== c.id) { if (found.charKey !== c.charKey) return null; } found = found || c; }
    }
    return found;
  }

  /* v6.7.41: rescue broadcasts reuse existing locked Goki PA clips (Option A2 + Option 2). */
  var PA_RESCUE_VOICE_IDS = {
    ch1_pa_drag_1: 'goki_line_34',
    ch1_pa_drag_2: 'goki_line_33',
    ch1_pa_drag_3: 'goki_line_36'
  };
  /* Ernest, Dec 29 2026: FFX-style voicing. Shared clips stay voiced in story scenes,
     but not in the optional interactions that mark their rows with ffxSilent. */
  var FFX_SILENT = new Set(['sota_line_06', 'aoi_line_259', 'aoi_line_334']);
  function ffxSilence(L) {
    if (!Array.isArray(L)) return L;
    return L.map(function (ln) {
      if (!Array.isArray(ln) || typeof ln[1] !== 'string' || (typeof ln[0] === 'string' && ln[0].charAt(0) === '@')) return ln;
      var c = ln.slice();
      c[2] = Object.assign({}, ln[2] || {}, { ffxSilent: 1 });
      return c;
    });
  }
  function ffxIsSilent(clip, ctx) { return !!(clip && ctx && FFX_SILENT.has(clip.id)); }

  function resolveId(id) {
    var key = String(id || '');
    if (Object.prototype.hasOwnProperty.call(PA_RESCUE_VOICE_IDS, key)) key = PA_RESCUE_VOICE_IDS[key];
    for (var i = 0; i < state.all.length; i++) if (state.all[i].id === key) return state.all[i];
    return null;
  }

  function audioSt() { return root.AUDIO && root.AUDIO.st ? root.AUDIO.st : null; }

  function decodeAB(ctx, ab) {
    return new Promise(function (res) {
      var done = false;
      var ok = function (b) { if (!done) { done = true; res(b || null); } };
      var fail = function () { if (!done) { done = true; res(null); } };
      try { var p = ctx.decodeAudioData(ab, ok, fail); if (p && p.then) p.then(ok, fail); } catch (e) { fail(); }
    });
  }

  function fetchClip(clip) {
    var url = clip.url;
    if (state.absent[url]) return Promise.resolve(null);
    if (state.cache.has(url)) { var b = state.cache.get(url); state.cache.delete(url); state.cache.set(url, b); return Promise.resolve(b); }
    if (state.inflight[url]) return state.inflight[url];
    var A = audioSt();
    if (!A || !A.ctx) return Promise.resolve(null);
    var ctx = A.ctx;
    state.stats.fetches++;
    var p = root.fetch(bust(url), { credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) { state.absent[url] = 1; return null; }
      return r.arrayBuffer();
    }).then(function (ab) {
      if (!ab) return null;
      return decodeAB(ctx, ab).then(function (buf) { if (!buf && ctx.state === 'running') state.absent[url] = 1; /* GG-415: a decode that failed while the context was dead/interrupted is not a missing clip */ return buf; });
    }).then(function (buf) {
      delete state.inflight[url];
      if (buf) {
        state.cache.set(url, buf);
        while (state.cache.size > MAX_CACHE) state.cache.delete(state.cache.keys().next().value);
      }
      return buf || null;
    }).catch(function () { delete state.inflight[url]; state.absent[url] = 1; return null; });
    state.inflight[url] = p;
    return p;
  }

  function laneFor(clip) { return clip.kind === 'bark' ? root.FFF_BARK_VOICE : root.FFF_STORY_VOICE; }

  function stopLanes(why) {
    try { if (root.FFF_STORY_VOICE) root.FFF_STORY_VOICE.stop(why); } catch (e) {}
    try { if (root.FFF_BARK_VOICE) root.FFF_BARK_VOICE.stop(why); } catch (e2) {}
  }

  /* v6.7.46 (Ernest t6173u): in the Fight B tutorial battle, closing a prompt / caption (dlg:close, sm:capsOff)
   * must not cut Aoi's coaching line. A new coaching line (ch1:next), Ryo's Ember Breaker (bv:special) and the
   * battle actually ending (match over / game screen gone) still stop it. */
  function fightBTutLive() {
    try {
      var st = root.FFF_UI && root.FFF_UI.ST;
      if (!st || !st.story || !st.story.tut || st.story.tut.solo) return false;
      if (!st.b || st.b.over) return false;
      var g = root.document && root.document.getElementById('game');
      if (!g || !g.classList.contains('on')) return false;
      return true;
    } catch (e) { return false; }
  }
  function coachingActive() {
    var c = state.current && state.current.clip, p = state.pending;
    var id = (c && c.id) || (p && p.id) || '';
    return String(id).indexOf('aoi_tut_coach') === 0;
  }
  function keepFightBCoaching(reason) {
    return (reason === 'dlg:close' || reason === 'sm:capsOff') && fightBTutLive() && coachingActive();
  }
  function stop(reason) {
    if (keepFightBCoaching(reason)) { record('keep_fightb_coaching', { reason: reason }); return false; }
    state.tok++;
    state.resolving = false;
    state.pending = null;
    var had = !!state.current;
    state.current = null;
    stopLanes('ch1:' + (reason || 'stop'));
    if (had) state.stats.stops++;
    record('stop', { reason: reason || '' });
    return had;
  }

  function startClip(clip, myTok, opt) {
    var lane = laneFor(clip);
    if (!lane || typeof lane.play !== 'function') return Promise.resolve(false);
    state.pending = clip;
    return fetchClip(clip).then(function (buf) {
      if (myTok !== state.tok) { state.stats.raceAborts++; record('race_abort', { id: clip.id }); return false; }
      state.pending = null;
      if (!buf) { state.stats.absentSkips++; record('absent', { id: clip.id }); return false; }
      if (root.document && root.document.hidden) return false;
      try {
        var A = audioSt();
        if (A && A.ctx && A.ctx.state !== 'running' && root.AUDIO && root.AUDIO.wake) { try { root.AUDIO.wake(); } catch (eW) {} }
        if (clip.kind !== 'bark' && root.FFF_BARK_VOICE) root.FFF_BARK_VOICE.stop('ch1:story');
        if (clip.kind !== 'bark' && root.FFF_BATTLE_VOICE && typeof root.FFF_BATTLE_VOICE.stopLower === 'function') {
          try { root.FFF_BATTLE_VOICE.stopLower('ch1:story'); } catch (eBv) {}
        }
        var ok = lane.play(buf, opt || {});
        if (ok) {
          state.current = { clip: clip, lane: clip.kind === 'bark' ? 'bark' : 'story' };
          if (clip.kind === 'bark') state.stats.barks++; else state.stats.plays++;
          record('play', { id: clip.id, lane: state.current.lane });
        }
        return !!ok;
      } catch (e) { state.stats.errors++; return false; }
    }).catch(function () { state.stats.errors++; return false; });
  }

  function whenReady(fn) {
    if (state.loaded) return Promise.resolve().then(fn);
    return loadManifests().then(fn);
  }

  /* v6.7.46 (Ernest t6175u): lookahead preloading. Scene rows are [who, text, opt]; '@' rows are beats.
   * Pre-fetch + decode the next LOOKAHEAD voiced lines into state.cache so each line starts without fetch/decode lag. */
  function sceneRowClip(ln) {
    try {
      if (!ln || typeof ln[0] !== 'string' || ln[0].charAt(0) === '@' || typeof ln[1] !== 'string') return null;
      var who = ln[0], text = ln[1];
      if (ln[2] && ln[2].pa === 1 && who) { /* PA rows still resolve by text */ }
      var shown = ln[2] && typeof ln[2].nm === 'string' ? ln[2].nm.trim().toLowerCase() : '';
      var clip = resolve(shown === 'big daigo' || shown === 'daigo' ? shown : (who ? who : 'narrator'), text);
      if (!clip && who) clip = null;
      if (!clip || clip.kind === 'bark') return null;
      if (ln[2] && ffxIsSilent(clip, ln[2].ffxSilent)) return null;
      return clip;
    } catch (e) { return null; }
  }
  function preloadScene(lines, startIdx) {
    try {
      if (!lines || !lines.length) return Promise.resolve([]);
      return whenReady(function () {
        var got = [], seen = Object.create(null), jobs = [];
        for (var k = Math.max(0, startIdx | 0); k < lines.length && got.length < LOOKAHEAD; k++) {
          var clip = sceneRowClip(lines[k]);
          if (!clip || seen[clip.url]) continue;
          seen[clip.url] = 1; got.push(clip.id);
          jobs.push(fetchClip(clip));
        }
        state.preloaded = got.slice();
        record('preload', { from: startIdx | 0, ids: got.slice() });
        return Promise.all(jobs).then(function () { return got; });
      }).catch(function () { return []; });
    } catch (e) { return Promise.resolve([]); }
  }
  function cachedIds() {
    var urls = Array.from(state.cache.keys()), out = [];
    for (var i = 0; i < state.all.length; i++) if (urls.indexOf(state.all[i].url) >= 0 && out.indexOf(state.all[i].id) < 0) out.push(state.all[i].id);
    return out;
  }

  function playLine(who, text, opts) {
    try {
      var myTok = ++state.tok;
      state.pending = null;
      state.resolving = true; /* v6.7.37: manifests may still be loading when Auto arms */
      /* Known text-only lines: stop any previous voice now, so Auto uses normal text timing immediately. */
      if (state.loaded) {
        var known = null, knownOk = true;
        try { known = resolve(who, text); } catch (e) { knownOk = false; }
        var ffx = knownOk && ffxIsSilent(known, opts && opts.ffxSilent);
        if (knownOk && (ffx || !known || known.kind === 'bark')) {
          state.resolving = false;
          state.current = null;
          stopLanes('ch1:unvoiced');
          if (ffx) record('ffx_silent', { id: known.id });
          else {
            state.stats.missingSkips++;
            record('unvoiced', { who: who == null ? '' : String(who), text: String(text || '').slice(0, 60) });
          }
          return Promise.resolve(false);
        }
      }
      return whenReady(function () {
        if (myTok === state.tok) state.resolving = false;
        if (myTok !== state.tok) { state.stats.raceAborts++; return false; }
        var clip = null;
        try { clip = resolve(who, text); } catch (e) { clip = null; }
        if (clip && ffxIsSilent(clip, opts && opts.ffxSilent)) {
          state.current = null;
          stopLanes('ch1:unvoiced');
          record('ffx_silent', { id: clip.id });
          return false;
        }
        if (!clip || clip.kind === 'bark') {
          state.current = null;
          stopLanes('ch1:unvoiced');
          state.stats.missingSkips++;
          record('unvoiced', { who: who == null ? '' : String(who), text: String(text || '').slice(0, 60) });
          return false;
        }
        state.current = null;
        stopLanes('ch1:next');
        var playOpt = (opts && opts.source === 'silintro/intro.js SHOTS') ? { gain: 0.74 } : null; /* v6.7.36: intro narrator sits under the score, AAA RPG level */
        return startClip(clip, myTok, playOpt);
      }).catch(function () { if (myTok === state.tok) state.resolving = false; return false; });
    } catch (e) { return Promise.resolve(false); }
  }

  function playBark(who, opts) {
    opts = opts || {};
    try {
      if (!state.loaded) return Promise.resolve(false);
      if (root.document && root.document.hidden) return Promise.resolve(false);
      if (state.pending && state.pending.kind !== 'bark') return Promise.resolve(false);
      try { if (root.FFF_STORY_VOICE && root.FFF_STORY_VOICE.state().playing) return Promise.resolve(false); } catch (e) {}
      var dlg = document.getElementById('wdlg');
      if (!opts.force && dlg && dlg.classList.contains('on')) return Promise.resolve(false);
      var ck = canonSpeaker(who);
      var idx = ck && state.chars[ck];
      if (!idx || !idx.barks.length) return Promise.resolve(false);
      var t = performance.now();
      if (!opts.bypassCooldown && t - (state.lastBarkAt[ck] || -1e9) < BARK_CHAR_CD_MS) { state.stats.barkCooldownSkips++; return Promise.resolve(false); }
      var pi = 0;
      if (idx.barks.length > 1) {
        pi = Math.floor(Math.random() * idx.barks.length);
        if (pi === state.lastBarkIdx[ck]) pi = (pi + 1) % idx.barks.length;
      }
      var myTok = ++state.tok;
      var clip = idx.barks[pi];
      return startClip(clip, myTok, {}).then(function (ok) {
        if (ok) { state.lastBarkAt[ck] = t; state.lastBarkIdx[ck] = pi; }
        return ok;
      });
    } catch (e) { return Promise.resolve(false); }
  }

  /* ---------------- dialogue hooks ---------------- */
  function speakerFromName(nm) {
    if (!nm) return null;
    var k = String(nm).trim().toLowerCase().replace(/\s+/g, ' ');
    if (Object.prototype.hasOwnProperty.call(SPEAKER_MAP, k)) return k;
    return '__unvoiced__';
  }

  function parseHtml(html) {
    var w = document.createElement('div');
    w.innerHTML = String(html || '');
    var nmEl = w.querySelector('b.snm, .snm, .sh b');
    var who = null;
    if (nmEl && String(nmEl.textContent).trim()) who = speakerFromName(nmEl.textContent);
    else {
      var b = w.querySelector('b');
      if (b && b === w.firstElementChild && String(b.textContent).trim()) who = speakerFromName(b.textContent);
    }
    var q = w.querySelector('p.q');
    var text = '';
    /* innerHTML keeps block/heading boundaries (</strong><p>, <br>, </p><p>) so normText turns them into spaces */
    if (q) text = q.innerHTML || '';
    else {
      var sh = w.querySelector('.sh'); if (sh) sh.remove();
      text = w.innerHTML || '';
    }
    return { who: who, text: String(text).replace(/\s+/g, ' ').trim() };
  }
  function b0() { return false; }

  function say(who, text, src, silent) {
    if (!text) return;
    if (who === '__unvoiced__') { if (state.current || state.pending) stop('unvoiced-speaker'); return; }
    playLine(who, text, silent ? { source: src || '', ffxSilent: silent } : { source: src || '' });
  }

  function wrapGlobal(name, fn) {
    try {
      var f = root[name];
      if (typeof f !== 'function' || f.__ch1v) return false;
      var g = fn(f);
      g.__ch1v = 1;
      try { Object.defineProperty(g, 'name', { value: name }); } catch (e) {}
      root[name] = g;
      return true;
    } catch (e) { return false; }
  }

  function installWraps() {
    /* dialog(): every dialogue box (scene lines, NPC talks, choice boxes) passes its full html here, before the typewriter clears it */
    wrapGlobal('dialog', function (D0) {
      return function (html) {
        var r = D0.apply(this, arguments);
        try {
          var info = parseHtml(html);
          var d = document.getElementById('wdlg');
          if (d && !info.who) {
            var nmEl = d.querySelector('.d2-nm, .d3-nm');
            if (nmEl && String(nmEl.textContent).trim()) info.who = speakerFromName(nmEl.textContent);
            if (!info.text) { var q = d.querySelector('.d2-q, .d3-q'); if (q) info.text = String(q.textContent || '').trim(); }
          }
          state.lastDialogKey = 'open';
          say(info.who, info.text, 'dialog', d && d._ffxSilent);
        } catch (e) {}
        return r;
      };
    });
    /* actSay(): speech line written straight into #wdlg (hall monitor etc.) */
    wrapGlobal('actSay', function (A0) {
      return function (s, t) {
        var r = A0.apply(this, arguments);
        try {
          var d = document.getElementById('wdlg');
          if (d && d.classList.contains('sayb')) {
            var nm = d.querySelector('b.snm');
            var who = nm && nm.textContent.trim() ? speakerFromName(nm.textContent) : (s && (s.who || (s.el && s.el.dataset && s.el.dataset.npc))) || null;
            state.lastDialogKey = 'open';
            say(who, String(t || ''), 'actSay');
          }
        } catch (e) {}
        return r;
      };
    });
    wrapGlobal('dftType', function (T0) {
      return function () {
        try {
          var box = document.querySelector('#dft #dSay');
          var who = box && box.querySelector('.who') ? box.querySelector('.who').textContent : null;
          var t = box && box.querySelector('.t') ? box.querySelector('.t').textContent : '';
          if (t) say(speakerFromName(who), t, 'loss');
        } catch (e) {}
        return T0.apply(this, arguments);
      };
    });
    wrapGlobal('dftKill', function (K0) {
      return function () { try { if (state.current || state.pending) stop('dft:kill'); } catch (e) {} return K0.apply(this, arguments); };
    });
  }

  function installObservers() {
    var d = document.getElementById('wdlg');
    if (d) {
      new MutationObserver(function () {
        try {
          if (!d.classList.contains('on') && state.lastDialogKey) {
            state.lastDialogKey = '';
            if (state.current || state.pending) stop('dlg:close');
          }
        } catch (e) {}
      }).observe(d, { attributes: true, attributeFilter: ['class'] });
    }
    var wc = document.getElementById('wcomment');
    if (wc) {
      var lastC = '';
      new MutationObserver(function () {
        try {
          if (!wc.classList.contains('on')) { lastC = ''; return; }
          var ln = wc.querySelector('.line'), nm = wc.querySelector('.name');
          if (!ln) return;
          var t = (ln.textContent || '').trim(); if (!t) return;
          var key = (nm ? nm.textContent : '') + '|' + t;
          if (key === lastC) return;
          lastC = key;
          say(nm ? speakerFromName(nm.textContent) : null, t, 'wcomment');
        } catch (e) {}
      }).observe(wc, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }
    new MutationObserver(function (muts) {
      try {
        for (var m = 0; m < muts.length; m++) {
          var added = muts[m].addedNodes;
          for (var i = 0; i < added.length; i++) {
            var n = added[i];
            if (n.nodeType !== 1 || !n.classList || !n.classList.contains('smcap')) continue;
            if (n.id === 'smCapE' && n.getAttribute('data-bv2-ko') === '1') continue; /* v6.7.33: sub-boss / Goki KO caption voiced by the v2 battle defeat exchange */
            var b = n.querySelector('b');
            var al = n.getAttribute('aria-label') || '';
            var ci = al.indexOf(': ');
            var full = ci >= 0 ? al.slice(ci + 2) : (n.querySelector('p') ? n.querySelector('p').textContent : '');
            if (full) say(b ? speakerFromName(b.textContent) : null, full, 'smcap');
          }
        }
      } catch (e) {}
    }).observe(document.body, { childList: true });
    var o = document.getElementById('wcrawl');
    if (o) {
      var lastBeat = '';
      new MutationObserver(function () {
        try {
          if (!o.classList.contains('on')) { if (lastBeat) { lastBeat = ''; if (state.current || state.pending) stop('crawl:end'); } return; }
          var b = o.querySelector('.crb.in');
          if (!b) return;
          var i = b.getAttribute('data-i');
          if (i === lastBeat) return;
          lastBeat = i;
          var txt = Array.prototype.map.call(b.querySelectorAll('p'), function (p) { return p.textContent; }).join(' ');
          say('narrator', txt, 'crawl');
        } catch (e) {}
      }).observe(o, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }
  }

  /* ---------------- overworld Chapter 1 mood barks ---------------- */
  function worldSave() {
    try {
      var A = root.WORLD_API;
      if (A && typeof A.SAVE === 'function') return A.SAVE();
      if (A && A.saveX) return A.saveX();
    } catch (e) {}
    try { if (typeof SAVE !== 'undefined' && SAVE) return SAVE; } catch (e2) {}
    return null;
  }

  function ch1OverworldFree() {
    try {
      /* W and SAVE live inside the world IIFE; they are reached through WORLD_API, not window */
      var w = (root.WORLD_API && root.WORLD_API.W) || root.W;
      if (!w || typeof w !== 'object' || !w.on || !w.ryo) return false;
      if (w.dlg || w.busy || w.cut || w.paused) return false;
      var sv = worldSave();
      if (sv && (sv.chapter | 0) > 1) return false;
      if (!w.ryo.moving) return false;
      var dl = document.getElementById('wdlg'); if (dl && dl.classList.contains('on')) return false;
      return true;
    } catch (e) { return false; }
  }

  function barkTick() { return; /* v6.7.39: random overworld walking mood barks disabled (Ernest, Dec 27 2026) */
    try {
      var t = performance.now();
      if (t - state.lastBarkTry < BARK_TRY_MS) return;
      if (!ch1OverworldFree()) return;
      state.lastBarkTry = t;
      if (Math.random() > BARK_CHANCE) return;
      var svL = worldSave();
      var lead = (svL && svL.act === 'aoi') ? 'aoi' : 'ryo';
      playBark(lead);
    } catch (e) {}
  }

  function cancelPending(why) { if (state.pending) { state.tok++; state.pending = null; record('cancel_pending', { why: why }); } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { state.tok++; state.pending = null; state.current = null; } });
  root.addEventListener('fff-audio-rebuilt', function () { state.absent = Object.create(null); state.inflight = Object.create(null); }); /* GG-415: retry clips that failed on the dead context (decoded buffers stay usable) */

  function boot() {
    try { installWraps(); } catch (e) {}
    try { installObservers(); } catch (e2) {}
    loadManifests();
    setInterval(function () { installWraps(); }, 1500); /* v6.7.39: barkTick disabled */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  /* dialog() hook (index.html): html is the full line before the typewriter runs */
  function onDialog(html, portrait, opt, d) {
    try {
      var info = parseHtml(html);
      if (!info.who && d) {
        var nmEl = d.querySelector('.d2-nm, .d3-nm, b.snm, .snm');
        if (nmEl && String(nmEl.textContent).trim()) info.who = speakerFromName(nmEl.textContent);
      }
      if (!info.who && opt && opt.name) info.who = speakerFromName(opt.name);
      if (!info.who && portrait && canonSpeaker(portrait)) info.who = String(portrait);
      if (!info.text && d) {
        var q = d.querySelector('.d2-q, .d3-q, p.q');
        if (q) info.text = String(q.textContent || '').replace(/\s+/g, ' ').trim();
      }
      state.lastDialogKey = 'open';
      /* a box with no spoken text (pure menu) leaves the current voice alone */
      if (!info.text) return;
      say(info.who, info.text, 'dialog', opt && opt.ffxSilent);
    } catch (e) {}
  }
  function onDialogClose() {
    try { state.lastDialogKey = ''; if (state.current || state.pending) stop('dlg:close'); } catch (e) {}
  }


  /* v6.7.37: read-only story-voice status for voice-aware dialogue Auto-advance. */
  function storyVoiceStatus() {
    var out = { playing: false, pending: false, remainingMs: 0, durationMs: 0, clip: null };
    try {
      var A = audioSt();
      if (A && (!A.sfxOn || (A.sfxVol != null && A.sfxVol <= 0))) return out; /* muted: nothing audible to wait for */
      var pend = state.pending;
      if (pend && pend.kind !== 'bark') { out.pending = true; out.clip = pend.id; }
      else if (state.resolving) { out.pending = true; }
      var cur = state.current;
      if (cur && cur.lane === 'story' && root.FFF_STORY_VOICE) {
        var ls = root.FFF_STORY_VOICE.state();
        if (ls && ls.playing) {
          out.playing = true; out.clip = cur.clip.id;
          var dur = ls.durationMs || (cur.clip.dur_s ? cur.clip.dur_s * 1000 : 0) || 0;
          var el = ls.elapsedMs || 0;
          out.durationMs = Math.round(dur);
          out.remainingMs = Math.max(0, Math.round(dur - el));
        }
      }
    } catch (e) {}
    return out;
  }

  root.CH1_VOICE = {
    version: 'ch1-voice-v2',
    ready: loadManifests,
    canonSpeaker: canonSpeaker,
    normText: normText,
    resolve: resolve,
    resolveId: resolveId,
    ffxSilence: ffxSilence,
    say: say,
    playLine: playLine,
    preloadScene: preloadScene,
    cachedIds: cachedIds,
    fightBTutLive: fightBTutLive,
    playBark: playBark,
    stop: stop,
    onDialog: onDialog,
    onDialogClose: onDialogClose,
    cancelPending: cancelPending,
    storyVoiceStatus: storyVoiceStatus,
    isStoryVoicePlaying: function () { var st = storyVoiceStatus(); return !!(st.playing || st.pending); },
    storyVoiceRemainingMs: function () { return storyVoiceStatus().remainingMs; },
    state: function () {
      var cs = {};
      Object.keys(state.chars).forEach(function (k) { cs[k] = { clips: state.chars[k].count, barks: state.chars[k].barks.length }; });
      var cur = state.current;
      var laneOn = null;
      try { laneOn = cur ? !!(cur.lane === 'bark' ? root.FFF_BARK_VOICE.state().playing : root.FFF_STORY_VOICE.state().playing) : false; } catch (e) {}
      return {
        loaded: state.loaded, error: state.error, totalClips: state.totalClips,
        current: cur ? cur.clip.id : null, currentLane: cur ? cur.lane : null, lanePlaying: laneOn,
        pending: state.pending ? state.pending.id : null,
        absent: Object.keys(state.absent), cacheSize: state.cache.size,
        chars: cs, stats: Object.assign({}, state.stats)
      };
    },
    history: function () { return state.history.slice(); }
  };
})(typeof window !== 'undefined' ? window : self);
