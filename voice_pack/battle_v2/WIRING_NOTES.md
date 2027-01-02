# Battle voice pack v2 — wiring notes (Dec 26, 2026)

Complete pack: **334** clips remain from the original 354 / 354 pack; the 20 random victory-pool clips were removed on Dec 31, 2026. Branch `ref/battle-voice-pack-v2`, folder `voice_pack/battle_v2/`.
Shipped audio is the 48 kbps mono 48 kHz MP3 of every clip. The 48 kHz mono WAV masters (peak −1 dBFS) stay on the voice workstation and are not in this branch.
`manifest.json` lists every clip with its group, speaker, text, source key, trigger, duration and transcription check. `LINE_LIST.md` is the same list in readable form.

## 1. File layout

| Folder | Clips | Contents |
|---|---:|---|
| `signature/ryo/` | 3 | Ryo signature callouts: `ryo_sig_ember_breaker`, `ryo_sig_detention_slip`, `ryo_sig_hundred_fist_barrage` |
| `signature/aoi/` | 3 | Aoi signature callouts: `aoi_sig_hundred_petal_cut`, `aoi_sig_five_step_cut`, `aoi_sig_wildfire_rush` |
| `battle/ryo/` | 41 | Ryo pools: 10 each of start, kiai (grunts), taunt, hurt, plus legacy `ryo_ember_breaker` |
| `battle/aoi/` | 41 | Aoi pools: 10 each of start, kiai (grunts), taunt, hurt, plus legacy `aoi_special_strike` |
| `trash/ryo/` | 12 | Ryo card trash-talk: `ryo_trash_hi_01..06` (VLINE.ryo.hi), `ryo_trash_lo_01..06` (VLINE.ryo.lo) |
| `trash/aoi/` | 12 | Aoi card trash-talk: `aoi_trash_hi_01..06` (VLINE.aoi.hi), `aoi_trash_lo_01..06` (VLINE.aoi.lo) |
| `duo/ryo/` | 6 | `duo_trash_01..03_ryo` (VDUO n, Ryo half) and `duo_gouki_fierce/strategic/balanced_ryo` (GK_CAP) |
| `duo/aoi/` | 3 | `duo_trash_01..03_aoi` (VDUO n, Aoi half) |
| `enemy/trash_talk/` | 22 | Regular enemy battle trash-talk, 2 each: bully1–4, tut1–3, hollow, drum, paint, hall_mon (Saeki) |
| `enemy/defeat/` | 44 | Regular enemy defeat lines, 4 each (LW.<enemy>[0..3]) for the same 11 enemies |
| `enemy/hero_reply/` | 64 | Ryo/Aoi KO replies: `{hero}_reply_{kind}_{rank}`, kind = threat, excuse, plea, insult, callout, daze, pride, surrender; rank = C, B, A, S |
| `enemy/grunts/` | 24 | Enemy grunts `{enemy}_grunt_attack_NN` / `{enemy}_grunt_hurt_NN`: hall_mon and gouki 3+3 each; mb_cafe, mb_art, mb_field 2+2 each; mb_lib old grunts removed Dec 31 |
| `subboss/defeat/` | 8 | `{mb}_defeat_vs_{lead}` for mb_field (Bandō), mb_cafe (Kurata), mb_art (Mai), mb_lib (Mizuno); lead = ryo or aoi (MKO) |
| `subboss/hero_reply/` | 32 | `{mb}_reply_{hero}_{rank}` (KOMKO) |
| `subboss_boss/trash_talk/` | 11 | Sub-boss/boss battle trash-talk: 2 each for mb_field, mb_cafe, mb_art, mb_lib; 3 for gouki |
| `boss/defeat/` | 4 | `gouki_defeat_01..04` (LW.gouki[0..3]) |

Enemy ids: `mb_field` = Bandō Rikiya, `mb_lib` = Mizuno Sho, `mb_cafe` = Kurata Tetsu, `mb_art` = Kurosawa Mai, `hall_mon` = Hall Monitor Saeki, `gouki` = Gōki Daimon.

Mizuno and Bandō voices: Ernest approved close stock voices because their locked custom voices were rotated out. Mizuno = **Daniel - Steady Broadcaster** (`onwK4e9ZLuTAKqWW03F9`); Bandō = **Roger - Laid-Back, Casual, Resonant** (`CwhRBWXzGAHq8TQ4Fs17`). Any of these files can be swapped later without touching the rest.

Jan 1 2027 update: The Mizuno battle defeat clips and his hero grade comebacks were removed. Mizuno now kneels silently in battle, followed by the approved post-fight scene. The two trash-talk lines remain.
Dec 31 2026 update: Mizuno now uses **Mizuno Sho Voice Design** (PSormmknL8D1u39uN8sl) for mb_lib_defeat_vs_ryo, mb_lib_defeat_vs_aoi, mb_lib_trash_01 and mb_lib_trash_02. These spoken lines are unfiltered, like his Chapter 1 dialogue. The two defeat lines were re-recorded with a tired, defeated delivery and use ?v=mizvo2; the two trash-talk lines use ?v=mizvo1. The four unused stock mb_lib_grunt files were deleted. His approved monster-filtered attack grunts and mizuno_hurt_01..06 are unchanged. Bandō is unchanged.

## 2. Signature timing (Ernest)

- Play the signature callout **right before the first hit connects**. Never start it way too early (not at card select or at the start of the wind-up).
- Special category fires at 100%, only for signature cards (strictly `c.t === 'sig'`), 25 s cooldown.
- `ryo_sig_ember_breaker`: charged-up, excited release right before impact.
- `ryo_sig_detention_slip`: loud and proud; the echo is already baked into the file. Play it while the counter is being armed, so the call lands right before the counter hit connects.
- `ryo_sig_hundred_fist_barrage`: JoJo-style shout right before the first punch.
- `aoi_sig_hundred_petal_cut`, `aoi_sig_five_step_cut`, `aoi_sig_wildfire_rush`: same anime style, right before the first hit connects.
- Legacy `battle/ryo/ryo_ember_breaker` stays **disabled** (kept for reference only). Use `signature/ryo/ryo_sig_ember_breaker`. `battle/aoi/aoi_special_strike` is also legacy reference only.

## 3. Expanded Ryo and Aoi battle pools

- Each of Ryo and Aoi now has **10 kiai grunts + 10 lines each for Battle Start, Taunt and Hurt** (`battle/<hero>/`). Approved lines are kept; new lines fill each pool to 10.
- Keep the v6.7.31 FFVII Remake 5-category rules unchanged, with no-repeat rotating pools:
  - Battle Start 35%
  - Kiai 35%, 2.5 s cooldown
  - Taunt 30%, 25 s cooldown
  - Hurt 30%, 25 s cooldown
  - Special 100%, 25 s cooldown, signature cards only (`c.t === 'sig'`)
- **8 s global gap** between spoken lines still applies.
- Pool file names: some kept approved clips keep their old ids (for example `ryo_battle_start_1`, `ryo_taunt_eat_this`, `aoi_counter_open`, `aoi_hurt`, `aoi_kiai_1`). Use the `category` field and `id_note` in `manifest.json` to build each pool rather than matching file-name patterns.

## 4. Card trash-talk and double moves

- Card trash-talk (`trash/`): not played on story wins. The victory card shows the hero's comeback to the enemy's last words, spoken only as part of the KO exchange.
- Double moves (`duo/`): `duo_trash_NN_ryo` then `duo_trash_NN_aoi` back to back, matching the VDUO pair shown. `duo_gouki_*_ryo` plays with the matching GK_CAP caption.

## 5. Regular enemy trash-talk and KO exchanges

Regular enemies: bully1–4, tut1–3, hollow, drum, paint, hall_mon (Saeki).

- **Paired KO exchanges trigger at 30% chance; mid-battle paired trash-talk triggers at 20%. Both share a 2-minute (120 s) cooldown across battles.**
- **If a regular enemy's KO exchange misses or is on cooldown, the win is silent: show the victory card and play no victory line. The old 40% random 10-line victory pool and its clips were deleted on Dec 31, 2026, for both story and non-story practice fights.**
- When an exchange triggers, both sides speak: the enemy line, then the hero's reply. Do not play one half alone.
- Enemy battle trash-talk: `enemy/trash_talk/{enemy}_trash_01..02`.
- KO exchange: the enemy defeat line `enemy/defeat/{enemy}_defeat_01..04` (LW.<enemy>[i]), followed by the hero reply `enemy/hero_reply/{hero}_reply_{kind}_{rank}`, where `kind` = LWK.<enemy>[i] (also stored as `kind` / `paired_reply` on each defeat clip in `manifest.json`) and `rank` is the battle rank C/B/A/S the game already uses for KOQ.

## 6. Sub-boss and boss defeat + hero comeback

Sub-bosses: mb_field (Bandō), mb_cafe (Kurata), mb_art (Mai), mb_lib (Mizuno). Boss: gouki (Gōki).

- **Always 100% on defeat.** No chance roll and no cooldown.
- Order: the sub-boss/boss defeat line plays first, then Ryo's or Aoi's closing trash-talk reply.
- Sub-boss defeat line: `subboss/defeat/{mb}_defeat_vs_{lead}`, where lead is the story lead (ryo or aoi). Reply: `subboss/hero_reply/{mb}_reply_{hero}_{rank}` for the hero who fought and the battle rank.
- Boss: `boss/defeat/gouki_defeat_01..04`, followed by `enemy/hero_reply/{hero}_reply_{kind}_{rank}` with kind = LWK.gouki[i].
- Sub-boss/boss battle trash-talk (`subboss_boss/trash_talk/`) is banter during the fight, not part of the defeat exchange.

## 7. Enemy grunts

- `{enemy}_grunt_attack_NN` on that enemy's attack swing; `{enemy}_grunt_hurt_NN` when that enemy is hit. Rotate without immediate repeats.
- Grunts are non-verbal effort sounds; they follow the kiai-style treatment and do not need to block spoken lines.

## 8. Bus mixing

- All battle voices in this pack play on the **battle voice bus** and **never duck the battle music**. Levels as in v6.7.31: kiai/hurt about 0.45; start/special/taunt/victory about 0.55–0.60.
- Files are mastered to −1 dBFS peak; do the level change on the bus, not by re-encoding.
- **Do not touch the combat hit / sword SFX.** Ryo's and Aoi's original battle hit and sword sounds stay as restored in v6.7.29.
- Respect the existing mute setting and the 8 s global gap for spoken lines.
