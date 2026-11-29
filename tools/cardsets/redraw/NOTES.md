# Redraw current clothes in the new style (Erik t763u)

Erik picked the GenerateImage style (Version C) over the old painterly card art. Ryo and Aoi
get redrawn in their CURRENT (default) gear for every card-battle pose, so the default and the
uniform sets share one style.

Method per pose: GenerateImage at 3:4 with refs [official pose upscaled on gray, style anchor].
Anchors are rd_ryo_idle_v1 / rd_aoi_idle_v1 (made from the official idle + lock_*_idle_v1 for style).
Then post_yankii.cutout + cel_soften, then fit into the production key's frame (canvas size,
figure height, sole row, centre; cyan sword FX is left out of the fit box).

Work dir: /workspace/v6568/redraw (pose/, gen/, out/). Preview only so far:
Ryo FFF (plain_fig, concept_fig, concept, fff_charge/wind/swing1/hay, ryo_back[4]) and Aoi
(blade_fig, blade, lightblade, blade_fig_hurt, aoi_slash x8). Not wired into index.html yet.
Review: /workspace/v6568/review_cardsets/redraw_preview/
