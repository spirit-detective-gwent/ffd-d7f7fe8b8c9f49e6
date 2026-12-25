Aoi sword SFX + Ryo/Aoi card-battle voice packs — handoff for v6.7.28 / v6.7.29
Approved by Ernest, Dec 25 2026 (t5691u). Reference only: do not ship this folder as-is.

aoi_sfx/  (Aoi only — enemy sword/hit sounds stay as they are)
  aoi_light_v5b.wav   Aoi Light attacks  = v5B (rising wind whoosh into instant giant balloon pop), 48 kHz stereo, 0.775 s
  aoi_heavy_v5d.wav   Aoi Heavy attacks  = v5D (rising wind whoosh into deep blunt steel thud + booming balloon pop), 48 kHz stereo, 0.899 s
  RECIPE.txt          layering recipe; keep a copy in tools/sfx_recipe/
  build_aoi_v5.py     rebuild script (loads the trimmed balloon/steel layers and the layered_punch sources below)
  sources/            layer_giant_balloon_pop_48k.wav, layer_aoi_steel_thwack_48k.wav,
                      layer_giant_balloon_pop_trimmed_48k.wav, layer_aoi_steel_thwack_trimmed_48k.wav,
                      pre_wind_whoosh_v4_48k.wav, layer_jaw_smack_48k.wav, sub_only_48k.wav
                      (build_aoi_v5.py expects the last three under ../layered_punch/)

voices/aoi/  Aoi (Blade and Flame), ElevenLabs voice_id FpLdNPPIrUFNXILOTksG. Normalized WAVs, peak -2 dBFS.
  aoi_battle_start_1.wav   "Draw your stance. I will end this cleanly."
  aoi_battle_start_2.wav   "Stay sharp, Ryo. Leave the opening to me."
  aoi_kiai_1.wav / aoi_kiai_2.wav / aoi_kiai_3.wav   short kiai grunts for normal/light cards
  aoi_special_strike.wav   "Back of the blade—break through!"
  aoi_counter_open.wav     "Too slow. Your guard is wide open."
  aoi_hurt.wav             "Tch—careless! Not again."
  aoi_victory.wav          "Formless. Stand down—it's over."

voices/ryo/  Ryo battle pack. Clean voice WAVs (preview mixes that layered SF punch hits are intentionally not included).
  ryo_battle_start_1.wav   "Heh—hope you brought a bandage."
  ryo_battle_start_2.wav   "Step up, pal. Show me what you got."
  ryo_kiai_1.wav / ryo_kiai_2.wav / ryo_kiai_3.wav   short kiai grunts for normal/light cards
  ryo_ember_breaker.wav    Ember Breaker special
  ryo_taunt_eat_this.wav   big hit / headbutt taunt
  ryo_hurt_cheap_shot.wav  "Ghhk—cheap shot!"
  ryo_victory_stay_down.wav "Heh. Stay down."
