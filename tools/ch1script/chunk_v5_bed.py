# Locked #5: the boy in the right-hand nurse bed was drawn larger than Ryo and Aoi. Scale the lying sprite to their size
# (lying length ~ Ryo's standing height), head up on the pillow, blanket pulled up to his shoulders.
rep(r"""lieAt: [482, 520], lieW: 36, lieH: 108""", r"""lieAt: [482, 445], lieW: 28, lieH: 84 /* ch1-script #5: Ryo-sized, head on the pillow (was [482, 520] 36x108) */""", tag='V5')
rep(r"""b.style.top = Math.round((BED.bTop + 95) * RK) + 'px';""", r"""b.style.top = Math.round((BED.bTop + 25) * RK) + 'px'; /* ch1-script #5: covers up to his shoulders */""", tag='V5')
rep(r"""b.style.height = Math.round((BED.bH - 100) * RK) + 'px';""", r"""b.style.height = Math.round((BED.bH - 30) * RK) + 'px';""", tag='V5')
rep(r"""e.style.left = Math.round((BED.x + BED.bW / 2) * RK - 70) + 'px'; e.style.zIndex = 100 + Math.round(BED.y * RK) + 8;""",
    r"""e.style.left = Math.round((BED.x + BED.bW / 2) * RK - 70) + 'px'; e.style.zIndex = 100 + Math.round((OPN_OTA.lieAt || OPN_OTA.bed)[1]) - 2; /* ch1-script #5: behind the boy now that his head is up on the pillow */""", tag='V5')
