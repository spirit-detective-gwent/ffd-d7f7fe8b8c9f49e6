# Ryo punch SFX — approved v5C layering recipe

Approved by Ernest on Dec 25, 2026. This is the base punch strategy for Ryo.
Keep this file and `sources/` in the repo (e.g. `tools/sfx_recipe/`).

## Approved files

| File | Use |
| --- | --- |
| `ryo_jab_v5c.wav` | Ryo Light / Street Jab (all rarities) and normal hits. **v5C — Cinematic Anime Impact**. 48 kHz stereo, 0.947 s. |
| `ryo_heavy_b.wav` | Ryo Heavy Punch (Hooks, Haymakers, Guard Crack, big physical punches). **Heavy Punch B — Massive Haymaker**. 48 kHz stereo, 1.054 s. |

Enemy hit sounds stay as they are.

## Source layers (`sources/`, 48 kHz stereo)

- `pre_wind_whoosh_v4_48k.wav` — airy wind whoosh. Built from the ElevenLabs wind gust, high-passed above 380 Hz (6th order, no low boom) with a gentle air lift above 2.5 kHz.
- `layer_face_slap_48k.wav` — bright face slap (the sting).
- `layer_jaw_smack_48k.wav` — bare-knuckle jaw smack (the body of the hit).
- `sub_only_48k.wav` — clean sub, the thump low-passed strictly below 105 Hz (8th order).
- `build_v5.py` — exact script that renders v5C (style `c`).
- `build_tiers.py` — exact script that renders Heavy Punch B from the same layers.

## v5C recipe (Cinematic Anime Impact)

All layers are peak-normalized before mixing. Impact frame sits inside the clip; each layer is aligned by its own peak.

1. **Airy wind whoosh** (>380 Hz), placed so its peak lands about **115 ms before** the impact (`lead_ms=115`, gain 0.89).
2. **Bright face slap** on the impact (gain 1.70), soft-clipped (drive 1.6) with extra presence above 1.8 kHz (`slap_presence=1.05`).
3. **Jaw smack** on the same impact (gain 0.55).
4. **Clean sub** (<105 Hz) on the impact (gain 0.72), plus a copy pitched down (resample 5/4, gain 0.38) for depth.
5. **Smooth 320 ms stereo room bloom**: convolve only the slap+jaw dry hit with an exponentially decaying stereo noise impulse response (decay 320 ms, band 200 Hz–2.8 kHz, full stereo width, 12 ms predelay, 6 ms attack), wet level −9.5 dB relative to the dry hit, gated so the bloom starts at the impact.
6. Light soft-clip saturation (drive 1.40), trim, short fades. Final peak −1.8 dBFS, RMS about −19.8 dB.

**No discrete delay taps.** The earlier v4B "echo" used 4 repeated delay taps (55/115/185/255 ms) of the high slap and sounded like a kendo stick. The tail must be the smooth room bloom only.

## Scaling deeper for bigger punches

Keep the same five ingredients and the smooth bloom; make it deeper rather than adding new textures:

- Pitch the face slap and jaw smack down (Heavy B: rate 0.82) and give the jaw a little low-mid warmth.
- Put more weight on a pitched-down sub (Heavy B: sub pitched at rate 0.72, gain 0.95, plus the unpitched sub at 0.28).
- Start the wind whoosh slightly earlier (Heavy B: 125 ms) and widen the bloom a touch (Heavy B: 360 ms).
- Slightly more saturation (Heavy B: 1.55).

## Combos

Double/Triple combos play 2× or 3× of that card's own hit sound, with a subtle ±3–4% pitch variation per hit so rapid hits don't sound identical.
