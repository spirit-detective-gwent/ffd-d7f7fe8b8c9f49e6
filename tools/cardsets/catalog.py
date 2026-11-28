"""v6568-cardsets: every card-battle asset a uniform set must provide for Ryo and Aoi.
Variant key in the game: cb_<who>_<set>_<base>  e.g. cb_ryo_yankii_ryo_jab
Default keys are never overwritten."""
# Prize-counter gang sets (same ids as tools/tourney jobs_uni / ofEq). yankiis is not a set.
SETS = {
    'arc': ('yankii', 'yankiil'),
    'neo': ('suit', 'kitsune'),
    'bat': ('hoodie', 'yuhappi'),
    'dep': ('rider', 'nightrun'),
}
SET_IDS = [s for g in SETS.values() for s in g]
# First quality-gate set (idle + a few attacks/specials vs default art).
FIRST_SET = 'yankii'

RYO_POSES = ['ryo_plain_fig', 'ryo_concept_fig', 'ryo_concept_fig_hurt', 'ryo_concept_fig_down', 'ryo_concept_fig_kneel']
AOI_POSES = ['aoi_blade_fig', 'aoi_blade_fig_hurt', 'aoi_blade_fig_down', 'aoi_blade_fig_kneel', 'aoi_lightblade']
RYO_CLIPS = ['ryo_jab', 'ryo_haymaker', 'ryo_flamekick', 'ryo_headbutt', 'ryo_heal', 'ryo_barrage', 'ryo_summon', 'ryo_taunt', 'ryo_back']
AOI_CLIPS = ['aoi_slash', 'aoi_rising', 'aoi_kata', 'aoi_counter', 'aoi_flurry', 'aoi_aura', 'aoi_read', 'aoi_heal', 'aoi_back']
RYO_SPECIALS = ['r_fff', 'r_hfb', 'r_ds']
AOI_SPECIALS = ['a_hpc', 'a_fsc', 'a_rfg']
FFF_CELS = ['fff_charge', 'fff_wind', 'fff_swing1', 'fff_hay', 'fff_tuck', 'fff_punch', 'fff_ready',
            'fff_stand', 'fff_run', 'fff_hop', 'fff_hit', 'fff_skid', 'fff_turn', 'fff_turn1', 'fff_turn2', 'fff_turn3']
RYO_FACES = ['ryo_concept', 'ryo_stand', 'ryo_plain', 'ryo_ds', 'ryo_act']
AOI_FACES = ['aoi_blade', 'aoi_wind']

def alt(who, set_id, base):
    return f'cb_{who}_{set_id}_{base}'

def required(set_id, who):
    """Every base key that must resolve for one character in one set."""
    if who == 'ryo':
        return RYO_POSES + RYO_CLIPS + FFF_CELS + RYO_FACES
    if who == 'aoi':
        return AOI_POSES + AOI_CLIPS + AOI_FACES
    raise ValueError(who)

def all_required():
    out = []
    for s in SET_IDS:
        for who in ('ryo', 'aoi'):
            for base in required(s, who):
                out.append((s, who, base, alt(who, s, base)))
    return out

if __name__ == '__main__':
    rows = all_required()
    print('sets', len(SET_IDS), 'keys', len(rows), 'per set', len(rows) // len(SET_IDS))
    for who in ('ryo', 'aoi'):
        print(who, len(required(FIRST_SET, who)))
