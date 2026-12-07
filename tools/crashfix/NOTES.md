# CRASHFIX v1 (GGD-274) — iPhone tab crashes at battle entry — NOT published
Erik t1644u/t1646u/t1647u: crashes in the Ch1 opening at the first fight (blonde bully) and in the Ch2 gym at the ring (Genji's Sync Break lesson).

## Cause
No JS error (0 uncaught errors / 0 rejections in every profiled run). iOS kills the tab for memory: WebKit (Playwright WPE, iPhone 15 profile, DPR 3)
web process sits at 1.5-1.65 GB in town and peaks at 1.8-1.93 GB at battle entry / the post-lesson beat.
Biggest pieces: render/decoded-image memory that scales with DPR 3 (same run at DPR 1 peaks at 1.10 GB), decoded audio (music tracks fully decoded,
47-59 MB each; intro 78 MB; SFX ~40 MB; a no-audio run peaks ~260 MB lower), the 63 MB index.html held as 16-bit strings (127 MB), and per-battle
sprite-sheet copies for the battle swirl (~40 MB).
Missing quest after Genji's lesson: g38LessonDone clears E().lesPend and saves, then gives the next quest 400 ms later; the post-lesson beat is the
memory peak, so a crash there leaves "Sync Break learned, no quest" (Erik's stuck 'Get up' save). GGD-273's on-load repair (ch2arr apply.py item 4) fixes such saves.

## Fix (tools/crashfix/apply.py, re-runnable; RUN IT LAST after any other injector)
1 non-Latin-1 chars in inline <script> bodies -> \uXXXX (scripts stored 8-bit). Other injectors whose anchors/new text contain curly quotes or dashes
  (godastreets, musiccred, enemyid, jinstreets, godabath apply.py) must run BEFORE it; rerunning crashfix re-escapes anything added later.
2 battle backdrop dim+blur moved from a filter on #wv to a backdrop-filter overlay (#world.behind::after). Screens compared: same look.
3 one decoded BGM track at a time (old track fades out first, new decodes after release; no 2nd preloaded track while one plays).
4 silintro decoded music+sfx and raw mp3s freed when the intro player is destroyed.
5 battle swirl sheet cache (SWC) dropped after the snapshot.

## Memory (WebKit iPhone 15 profile, WPEWebProcess PSS MB, 3 runs each, mean / max) — probe: tools/crashfix/probe (runab.sh, summ.py)
| moment | before d70877f | after 3eb1eab |
|---|---|---|
| title | 757 / 836 | 655 / 679 |
| Ch1 opening (rain, bullies dragged to Gouki) | 1627 / 1680 | 1596 / 1729 |
| Ch1 first battle (blonde bully) | 1822 / 1864 | 1671 / 1712 |
| Ch1 after battle | 1821 / 1877 | 1698 / 1735 |
| Ch1 peak | 1831 / 1877 | 1724 / 1735 |
| Ch2 Ban battle | 1693 / 1744 | 1533 / 1582 |
| Ch2 loss + gym before the ring | 1840 / 1933 | 1668 / 1683 |
| Ch2 ring battle (Sync Break lesson) | 1646 / 1659 | 1487 / 1544 |
| Ch2 post-lesson beat | 1839 / 1925 | 1659 / 1682 |
| Ch2 peak | 1842 / 1933 | 1677 / 1683 |
Target "< 1.3 GB" NOT reached. Remaining levers (need Erik's call): stream BGM through <audio> + MediaElementSource (removes 47-59 MB PCM, decode moves
out of the tab on iOS; loop points become non-sample-accurate), lazy SFX decode, smaller sprite sheets / fewer simultaneous 1664x1088 walk sheets.

## v2 levers (Erik, Dec 7 1:40 AM): commits 17023e4 (A), 4b6fcd5 (B), 347661f (probe tools)
- A, music streams: BGM plays through `<audio>` + MediaElementSource into the same gain graph (tools/crashfix/stream.js). No decoded PCM per track (was 47-59 MB each).
  Two voices per track; crossfaded loop seams (90 ms equal-power for loop regions; 50 ms for whole-file loops with a self-learning play() lead).
  Fades / slow fades / sync start / cafe replay / hidden-page pause kept. Falls back to the buffer path if MediaElementSource is unavailable (A.strm 0).
  Needs HTTP Range on the host: the live host answers `Range: bytes=0-99` with 206 + Content-Range (checked Dec 7). Local probes use probe/rsrv.py (Range server).
- B, SFX on demand: only tap/select/blip/swirl/hit/whoosh/tick decode at unlock (was all 192, ~40 MB). Others decode on first play/whenSnd/ensure/has;
  over a 12 MB budget, least-recently-played non-core clips idle 20 s+ are freed (checked on each new decode, no timer). Data URIs stay for re-decode.
- C, off-screen walk sheets / world images: NOT done. Knob runs (probe/knobC): hiding every world sprite in battle -> Ch1 peak 1517 (1 run);
  hiding the whole #world in battle -> 1637 (1 run); A+B range is 1469-1659, so no gain beyond run-to-run noise (+-100 MB). The remaining
  memory is not in the walk sheets (smaps: ~1.0 GB anon + ~0.3 GB malloc heap at battle entry; images ~160 MB upper bound, canvases ~14 MB).
- Sound trade-offs (Chromium recordings matched against the source mp3, probe/listen.py + seamself.py): no silent 10 ms window at any seam,
  no clicks above the buffer path. Loop timing is no longer sample-exact: region loops come back ~26-39 ms late, whole-file loops ~23-44 ms early
  (first seam; the lead self-corrects after). Buffer path = 0 ms. Scene music levels match d70877f within a few % (c2complex, c2descent, map, field, gym,
  intro, battle_shigure, victory). First play of a rare SFX waits for its decode (a few ms); a finisher's first alternate (e.g. whoosh_b) may play its core sibling once.

## Memory, all moments (WebKit iPhone 15, WPEWebProcess PSS MB, 3 runs, mean / max) - probe/lev (A, B), probe/final (d70877f, v1)
| moment | d70877f | v1 3eb1eab | A 17023e4 | A+B 4b6fcd5 |
|---|---|---|---|---|
| Ch1 opening | 1627 / 1680 | 1596 / 1729 | 1616 / 1673 | 1429 / 1501 |
| Ch1 blonde battle | 1822 / 1864 | 1671 / 1712 | 1681 / 1762 | 1551 / 1629 |
| Ch1 peak | 1831 / 1877 | 1724 / 1735 | 1701 / 1772 | 1577 / 1659 |
| Ch2 Ban battle | 1693 / 1744 | 1533 / 1582 | 1507 / 1547 | 1471 / 1505 |
| gym before the ring | 1840 / 1933 | 1668 / 1683 | 1667 / 1715 | 1598 / 1616 |
| ring battle | 1646 / 1659 | 1487 / 1544 | 1438 / 1487 | 1355 / 1364 |
| post-lesson | 1839 / 1925 | 1659 / 1682 | 1570 / 1633 | 1503 / 1520 |
| Ch2 peak | 1842 / 1933 | 1677 / 1683 | 1667 / 1715 | 1598 / 1616 |
(A gym = 2 runs; run 1 timed out loading.) The ~1.3 GB goal is not reached. The gym-mode 'title' row (~1.5 GB) is not the title screen: that label
stays on while the probe enters the Ch2 world (samples climb 581 -> 1482 MB); d70877f reads the same (1528). Ch1-mode title: d70877f 757, A+B 649.

## On v6.5.81 (d7ca008 = live, Jin's route + Ota): crash-fix-6582 branch, a1e07d2 (apply.py run last). WebKit iPhone 15, WPEWebProcess PSS MB, 3 runs, mean / max
probe/run6582.sh; raw summaries in tools/crashfix/results/. jr_mem served without HTTP Range (music streams without seeking there).
| moment | d7ca008 | a1e07d2 |
|---|---|---|
| Ch1 opening | 1651 / 1718 | 1537 / 1665 |
| Ch1 blonde battle | 1820 / 1845 | 1606 / 1718 |
| Ch1 peak | 1845 / 1869 | 1610 / 1718 |
| Ch2 Ban battle | 1787 / 1871 | 1526 / 1601 |
| gym before the ring | 1920 / 1980 | 1650 / 1657 |
| ring battle | 1668 / 1674 | 1379 / 1408 |
| post-lesson | 1828 / 1926 | 1539 / 1570 |
| Jin: boot | 1722 / 1763 | 1505 / 1513 |
| Jin: street crew fight | 1904 / 1914 | 1658 / 1687 |
| Jin: bath crew fight | 2011 / 2033 | 1732 / 1807 |
| Jin: Goda idle | 1938 / 1960 | 1713 / 1804 |
| Jin: Goda fight | 1748 / 1878 | 1721 / 1803 |
| Jin: after | 1714 / 1808 | 1319 / 1384 |
