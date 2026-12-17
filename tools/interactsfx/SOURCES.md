# The Blade and the Flame — inspect cue source (Gōda's building)

The inspect / uncover sound for lore objects in Gōda's Kitsune-no-Yu
(`loreLook` → `AUDIO.interactSfx`) is a single recorded cue, the echo
footstep Erik picked from round 4 (#10).

All `nq_lore_*` Look spots in the game live in that building (main hall
`c2_sento` / `sento`, staff side `sentoU`, and upstairs `sentoK`), and
the interact hook is one global sample, so this is the default (and only)
embedded inspect sound.

## 10_echo_footstep (default, FFF_INTERACT_SFX = 1)

- Source: “Footsteps, slippers, on tile, in gymnasium (with reverb)” by DeqstersLab
- URL: https://freesound.org/people/DeqstersLab/sounds/774238/
- License: CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/)
- Attribution: not required (CC0).
- Recording: slipper footsteps on tile in a gymnasium, with natural room reverb
- Edit: trim 41.00–42.05 s (1.05 s) of the Freesound HQ preview; mono;
  short fade; peak-normalized to about −6 dB. Game embed is 64 kbps mono MP3
  (`tools/interactsfx/samples/10_echo_footstep_embed.mp3`, 8,821 bytes).

The six unused round-3 candidate recordings were removed from the build
so they no longer add weight to `index.html`.
