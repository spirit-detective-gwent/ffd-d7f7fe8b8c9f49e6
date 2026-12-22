# Second-train boarding: standard sizes + Ryo talk box (SPEC for Bot 2)

Scene: `playPlatformBoard` in `index.html` (PR #74 head, lines 93103-93272). Line numbers below are from `/workspace/pr74_l2_wt/index.html`.
The full patch that produced the pictures is `second_train_proposed.patch` (applied to a local copy only; nothing pushed or posted).

Keep the scene itself: sky, skyline, sign, pillars, rain, mood, timing (DUR = 2300 ms). No passengers or props added.
The sign stays **NEXT TRAIN · KITSUNE-CHŪŌ** (line 93199 unchanged).

Target pictures (3x, 1170x2532, 390x844 view):
- `boarding_now.png`: current PR #74 frame at about 17.3 s
- `boarding_proposed_3x.png`: same moment, standard sizes, Ryo talk box
- `boarding_proposed_door_3x.png`: end of the run, both inside the doorway
- `boarding_compare.png`: now vs proposed, side by side

## Scale basis
- `S = vw / 390`. The first platform draws everything under `k = u * D` with `u = vw / 390` (lines 38315, 38443), so its standard sizes scale with screen **width**.
- Standard character cell on the first platform: 86 * 0.95 * 0.916 = **74.84 px** at 390 wide (about 66 px of visible body; the cell has transparent padding).
- Scale factor vs today: K = 74.84 / 104 = **0.7196** (Ryo is drawn at 104 px at the start today).
- The "~66 px" figure is Ryo's visible body. The drawn cell is 74.84 px. Scaling by 66/104 would make them smaller than the first platform, so use 74.84 * S.

## Numbers (checked at 390x844 and 375x667)

| item | value | fixed px or share | 390x844 | 375x667 |
|---|---|---|---|---|
| Ryo and Aoi cell height | 74.84 * S | share of screen **width** (today: fixed px 104->88 / 100->85) | 74.84 | 71.96 |
| Train image height | 151.92 * K * S = 109.32 * S | share of screen **width** (today: vh * 0.18, a share of height) | 109.32 | 105.12 |
| Train bottom | platY = vh * 0.44 (unchanged platform edge) | share of height | 371.36 | 293.48 |
| Train top (drawn) | platY - trainH | mixed | 262.04 | 188.36 |
| Door opening | 40 * S wide x 80 * S tall | share of width | 40.0 x 80.0 | 38.5 x 76.9 |
| Door bottom (sill) | platY - 6 * S | mixed | 365.36 | 287.71 |
| Door top | sill - 80 * S | mixed | 285.36 | 210.79 |
| Door side panels | 16 * S wide each | share of width | 16 | 15.4 |
| Ryo end (centre x, feet y) | (doorX + 5 * S, platY - 8 * S) | mixed | (215.6, 363.4) | (207.3, 285.8) |
| Aoi end (centre x, feet y) | (doorX - 6 * S, platY - 14 * S) | mixed | (204.6, 357.4) | (196.7, 280.0) |
| Skyline anchor | trainTop = vh * 0.26 (kept for skyline only) | share of height | 219.44 | 173.42 |
| Talk box | same as #wdlg: bottom 26 px + safe area, width min(94vw, 520px), portrait 112x150 | fixed px (width share, capped) | portrait top y 572 | portrait top y 396 |

Why the train is sized by width, not vh: on 375x667 a vh-based train (vh * 0.18 * K = 86.4) would be small next to the width-scaled 72 px characters. Sizing by width keeps the train-to-character ratio the same as the first platform on both phones (checked visually on both).

## (1) End points: both fully inside before the doors close
- Today Ryo ends at (doorX - 6, platY + 6) and Aoi at (doorX - 28, platY + 18): both stop on the platform in front of the door.
- New ends: Ryo (doorX + 5*S, platY - 8*S), Aoi (doorX - 6*S, platY - 14*S). Feet end 2*S and 8*S above the sill (platY - 6*S).
- Start points and the two-part easing (u1/u2, e1/e2, split at u = 0.62) stay the same; only the end values change.
- Checked on the last frames of the run at both sizes: both bodies, feet and shadows are inside the lit opening, clear of both side panels (see `boarding_proposed_door_3x.png`).
- They reach the end at u = 1 (2300 ms). Then `playTrainBridge({fromPlatform:true})` closes the full-screen doors (line 93345), black at +260 ms, swap under black at +420 ms, black lifts at +540 ms. So both are inside before the doors close, then black, then the city. No change to the bridge.

## (2) Doorway size and overlap
- The ~34 x 71 figure comes from scaling today's 54 x 112.4 door by 66/104. With the standard cell (K = 0.7196) the matching door is about 39 x 81.
- Use **40 x 80** (at 390 wide). Height 80 matches the first platform's door (84 * 0.95 = 79.8). Width 40 is slightly wider than 34 and wider than the first platform's single-person door (about 28.5), because two people must fit.
- Back-view widths at standard size: Ryo about 19 px, Aoi about 22 px.
- Overlap: **Ryo in front, Aoi slightly behind**, as suggested.
  - Aoi stands 11*S px left of Ryo (centres doorX - 6*S and doorX + 5*S).
  - Aoi's feet are 6*S px higher on screen than Ryo's, so she is farther away; the depth sort draws her first and Ryo overlaps her right side.
  - Together they span about 31*S px, inside the 40*S opening with about 4*S px to spare on each side.
- Today's door is placed by train fractions (dy0 = trainTop + trainH * 0.22). The new door is anchored to the platform edge so the sill stays just above it when the train shrinks.

## (3) Gap under the skyline
- The train's bottom stays on the platform edge (platY = vh * 0.44) and the train shrinks upward, so its top drops.
- 390x844: train top moves from 219.44 to 262.04. The skyline buildings end at vh*0.26 + 22 = 241.44 and today overlap the train image by 22 px. After the shrink there is **20.6 px** of sky between the building bottoms and the train image top, and 47 px down to the train roof.
- 375x667: building bottoms 195.42, new train top 188.36, so the buildings still overlap the train image by 7 px; no sky shows.
- Fix (as Bot 2 suggested): extend each building rectangle down behind the train by (trainDrawTop - trainTop). Rooftops and windows unchanged. The buildings keep their 22 px overlap behind the train on both phones.
- The track bed rect also moves with the train: draw it at platY - 18 instead of trainTop + trainH - 18.

## (4) and (5) "Next train — move!" talk box
- Look: reuse the regular story talk box (#wdlg.scene.pt-up with hanging portrait): same panel, gold ring, portrait, name "Ryo", italic quote. Portrait file **portraits/ryo_angry.webp**. Text: “Next train — move!”
- No tap, no pause: it is a plain div with `pointer-events:none`, shown and hidden by timers through the `.on` opacity class (0.22 s fade). The canvas keeps running.
- Position: centred, `bottom: calc(env(safe-area-inset-bottom) + 26px)`, width `min(94vw, 520px)`, portrait 112x150 hanging above the panel's left side. Top of the portrait: y 572 at 390x844, y 396 at 375x667.
- Timing: **on at 1150 ms, off at 2080 ms** (today 140 / 1950). The pictures and patch used 1950; 2080 gives a little more reading time, and the 0.22 s fade still ends by 2300 ms, before the doors close. Confirm in the running game.
- Why 1150 and not 700: at 700 ms on 375x667, Aoi is still low on the left and the portrait covers her legs (seen in frames). At 1150 ms Aoi's feet are about 24 px above the portrait top on 375x667 and about 100 px above on 390x844. From then on both keep moving up toward the train, so the box never covers them. Checked frame by frame at both sizes.

## (6) Fixed px vs share of screen
See the table. Summary: characters, train and door scale with screen **width** (S = vw/390), matching the first platform. The platform edge (vh*0.44) and skyline anchor (vh*0.26) stay shares of **height**, as today. The talk box is fixed px like #wdlg.

## Code lines to change (PR #74 index.html)
1. 93107: replace the `pb-shout` div with
   `<div class="pb-dlg scene pt-up"><div class="tx"><div class="sh pt-hang"><i class="pt2" style="background-image:url(portraits/ryo_angry.webp)"></i><b class="snm">Ryo</b></div><div class="tw"><p class="q">“Next train — move!”</p></div></div></div>`
2. 93110: `shout = el.querySelector('.pb-dlg');`
3. 93123: `shout.classList.add('on')` at **1150** (was 140). 93124: off at **2080** (was 1950).
4. 93132: `var doorX = vw * 0.54, trainTop = vh * 0.26, platY = vh * 0.44;` plus `var S = vw / 390, K = 74.84 / 104;` and `var trainH = 151.92 * K * S, trainDrawTop = platY - trainH;`
5. 93162-93165 end values: Ryo x `doorX + 5 * S`, Ryo y `platY - 8 * S`, Aoi x `doorX - 6 * S`, Aoi y `platY - 14 * S`.
6. 93191 skyline: `g.fillRect(bx, trainTop - bh + 22, 30, bh + (trainDrawTop - trainTop));`
7. 93206 track bed: `g.fillRect(0, platY - 18, vw, 22);`
8. 93211 train image: `g.drawImage(imTrain, -tw * 0.18, trainDrawTop, tw, th);` (fallback rect 93213 likewise at trainDrawTop)
9. 93218 door: `var dw = 40 * S, dh = 80 * S, dx0 = doorX - dw * 0.5, dy0 = platY - 6 * S - dh;`
10. 93222-93223 door panels: `16` becomes `16 * S`.
11. 93244: `var rH = 74.84 * S, aH = 74.84 * S;` This removes the shrink during the run (104->88, 100->85). No reason found to keep it; the first platform sprites do not change size.
12. CSS after 118947: add the `.pb-dlg` rules copied from #wdlg (in the patch). The old `.pb-shout` rules can stay unused.

## Bond paths
`transitionFromCh1` (line 93557) calls `playPlatformBoard` the same way for every route, with no bond-path branch, so the change applies to all three bond paths.

## Menu impact
New Game+: **no**. Codex: **no**. Nothing here is saved or listed anywhere.
