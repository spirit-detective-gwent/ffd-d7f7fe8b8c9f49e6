# Existing music: arcade cabinets, handheld, and nearby games

Checked against live v6.5.66 (`origin/main` 2e63b0c) in `tools/s2/*.js` and
`tools/hh/hh.js`. Room tracks are streamed MP3s through `AUDIO.music`. Cabinet
and handheld action sounds are a tiny WebAudio synth (`tone` / `drum` in
`tools/s2/s2arc.js`).

## Neon Game Center room

YES. Walking the floor plays `ck_surf` ("Surf Inspector"). That is set on the
`gc` room in `s2p6.js`. Opening a cabinet mutes it (`AUDIO.music(null)` in
`s2arc_cab.js`). Closing a cabinet restores `ck_surf`.

While Jin is a target, the Game Center building can switch to `base_game`
("Ethernight Club", `C2_BASE.game`). That is still building/room music, not
in-cabinet play music.

The crane and the medal pusher are flavor only (talk lines, not playable) and
have no music.

## Playable cabinets (no in-game music)

| Cabinet | Id | Music during play? | What you hear now |
|---|---|---|---|
| Shōnen Showdown | fighter | NO | Room music muted. WebAudio SFX only: character-select blips, FIGHT! beep, hit/block/KO drums, jump, specials. Shell also plays a coin-in blip, a two-note start, a stage-clear ding, an ALL CLEAR arpeggio (523–1318 Hz squares), and continue/game-over tones. |
| Kitsune Blaster | shooter | NO | Room music muted. SFX only (shots, bomb, deaths, boss warning rumble, pickups). Same cabinet-shell coin/start/clear/over tones. |
| Ember Run | ember | NO | Room music muted. SFX only (jump, fireball, death, checkpoint, lanterns). Same shell tones. |
| Chuo Crisis | gun | NO | Room music muted. SFX only (shots, reload, empty click, hits, boss down). Same shell tones. |
| Midnight Chuo | street | NO | Room music muted. SFX only (nitro, crash, checkpoint, near-miss, off-road buzz). Same shell tones. |

## Handheld (Shōnen Showdown on KitsuneBOY)

NO music during a match. `hhPlay()` in `tools/hh/hh.js` calls `AUDIO.music(null)`
when the match starts and `wMus()` when it closes, which restores whatever the
world was playing (staff room, etc.). The fight itself reuses the cabinet
fighter's WebAudio SFX. There is no startup jingle and no dedicated win/lose
sting today (YOU WIN / YOU LOSE is visual; a KO already has drum hits).

## Nearby, not a Game Center cabinet

| Place | Music? | What plays |
|---|---|---|
| Karaoke Kitsune (venue) | YES | Room track `ck_surf`. During a song the room track is muted and a synthesized backing plays (kick / hat / snare + a bass tone, in soft, four-on-the-floor, or punk styles, plus a count-in click). Hitting notes plays pitched tones. The song end uses the packed `victory` or `place` SFX. |
| Nails' arcade (different Ch2 building) | YES, room only | `base_arcade` ("Griphop") while Nails is a target. Not one of Jin's cabinets. |

## Main card battle (overworld, not this audition)

YES. Already has streamed battle music (`battle_ryo`, `battle_aoi`, opponent
themes such as `battle_mai`, `battle_jin`, …) and the `victory` / `defeat`
tracks. Those must not be overwritten if the arcade/handheld stings get packed
into `ASSETS.snd`.
