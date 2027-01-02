/* SS_DATA_BEGIN gg259-shonen-showdown */
(function () {
  var root = typeof window !== 'undefined' ? window : this;
  var SPR_META = {"ryo": {"key": "raven", "sheet": "assets/shonen_showdown/raven_sheet.png", "w": 1157, "h": 120, "sh": 111, "frames": {"idle_0": {"x": 4, "y": 5, "w": 63, "h": 111, "fx": 36, "fy": 111}, "idle_1": {"x": 71, "y": 5, "w": 59, "h": 111, "fx": 34, "fy": 111}, "walk_0": {"x": 134, "y": 7, "w": 58, "h": 109, "fx": 32, "fy": 109}, "walk_1": {"x": 196, "y": 7, "w": 61, "h": 109, "fx": 32, "fy": 109}, "jump": {"x": 261, "y": 18, "w": 62, "h": 98, "fx": 20, "fy": 98}, "block": {"x": 327, "y": 5, "w": 72, "h": 111, "fx": 38, "fy": 111}, "jab": {"x": 403, "y": 4, "w": 76, "h": 112, "fx": 38, "fy": 112}, "chain": {"x": 483, "y": 5, "w": 133, "h": 111, "fx": 42, "fy": 111}, "kick": {"x": 620, "y": 4, "w": 106, "h": 112, "fx": 30, "fy": 112}, "special": {"x": 730, "y": 6, "w": 115, "h": 110, "fx": 40, "fy": 110}, "super": {"x": 849, "y": 7, "w": 107, "h": 109, "fx": 40, "fy": 109}, "hitstun": {"x": 960, "y": 9, "w": 82, "h": 107, "fx": 54, "fy": 107}, "ko": {"x": 1046, "y": 65, "w": 107, "h": 51, "fx": 53, "fy": 51}}}, "aoi": {"key": "reika", "sheet": "assets/shonen_showdown/reika_sheet.png", "w": 1080, "h": 117, "sh": 109, "frames": {"idle_0": {"x": 4, "y": 4, "w": 60, "h": 109, "fx": 32, "fy": 109}, "idle_1": {"x": 68, "y": 6, "w": 60, "h": 107, "fx": 32, "fy": 107}, "walk_0": {"x": 132, "y": 6, "w": 59, "h": 107, "fx": 32, "fy": 107}, "walk_1": {"x": 195, "y": 7, "w": 63, "h": 106, "fx": 32, "fy": 106}, "jump": {"x": 262, "y": 7, "w": 72, "h": 106, "fx": 20, "fy": 106}, "block": {"x": 338, "y": 4, "w": 71, "h": 109, "fx": 36, "fy": 109}, "jab": {"x": 413, "y": 6, "w": 97, "h": 107, "fx": 42, "fy": 107}, "chain": {"x": 514, "y": 8, "w": 85, "h": 105, "fx": 40, "fy": 105}, "kick": {"x": 603, "y": 5, "w": 93, "h": 108, "fx": 32, "fy": 108}, "special": {"x": 700, "y": 5, "w": 86, "h": 108, "fx": 40, "fy": 108}, "super": {"x": 790, "y": 6, "w": 103, "h": 107, "fx": 56, "fy": 107}, "hitstun": {"x": 897, "y": 19, "w": 76, "h": 94, "fx": 49, "fy": 94}, "ko": {"x": 977, "y": 71, "w": 99, "h": 42, "fx": 49, "fy": 42}}}, "goda": {"key": "magnus", "sheet": "assets/shonen_showdown/magnus_sheet.png", "w": 1066, "h": 128, "sh": 113, "frames": {"idle_0": {"x": 4, "y": 11, "w": 64, "h": 113, "fx": 32, "fy": 113}, "idle_1": {"x": 72, "y": 11, "w": 64, "h": 113, "fx": 32, "fy": 113}, "walk_0": {"x": 140, "y": 12, "w": 68, "h": 112, "fx": 34, "fy": 112}, "walk_1": {"x": 212, "y": 12, "w": 68, "h": 112, "fx": 34, "fy": 112}, "jump": {"x": 284, "y": 34, "w": 69, "h": 90, "fx": 22, "fy": 90}, "block": {"x": 357, "y": 11, "w": 72, "h": 113, "fx": 36, "fy": 113}, "jab": {"x": 433, "y": 10, "w": 80, "h": 114, "fx": 36, "fy": 114}, "chain": {"x": 517, "y": 12, "w": 89, "h": 112, "fx": 38, "fy": 112}, "kick": {"x": 610, "y": 12, "w": 90, "h": 112, "fx": 15, "fy": 112}, "special": {"x": 704, "y": 15, "w": 93, "h": 109, "fx": 35, "fy": 109}, "super": {"x": 801, "y": 4, "w": 95, "h": 120, "fx": 8, "fy": 120}, "hitstun": {"x": 900, "y": 9, "w": 68, "h": 115, "fx": 40, "fy": 115}, "ko": {"x": 972, "y": 81, "w": 90, "h": 43, "fx": 44, "fy": 43}}}, "nails": {"key": "lucien", "sheet": "assets/shonen_showdown/lucien_sheet.png", "w": 1078, "h": 121, "sh": 111, "frames": {"idle_0": {"x": 4, "y": 6, "w": 59, "h": 111, "fx": 30, "fy": 111}, "idle_1": {"x": 67, "y": 8, "w": 59, "h": 109, "fx": 32, "fy": 109}, "walk_0": {"x": 130, "y": 7, "w": 63, "h": 110, "fx": 34, "fy": 110}, "walk_1": {"x": 197, "y": 8, "w": 63, "h": 109, "fx": 34, "fy": 109}, "jump": {"x": 264, "y": 17, "w": 69, "h": 100, "fx": 24, "fy": 100}, "block": {"x": 337, "y": 7, "w": 61, "h": 110, "fx": 33, "fy": 110}, "jab": {"x": 402, "y": 13, "w": 77, "h": 104, "fx": 32, "fy": 104}, "chain": {"x": 483, "y": 13, "w": 78, "h": 104, "fx": 35, "fy": 104}, "kick": {"x": 565, "y": 5, "w": 85, "h": 112, "fx": 30, "fy": 112}, "special": {"x": 654, "y": 4, "w": 94, "h": 113, "fx": 38, "fy": 113}, "super": {"x": 752, "y": 4, "w": 126, "h": 113, "fx": 45, "fy": 113}, "hitstun": {"x": 882, "y": 15, "w": 87, "h": 102, "fx": 23, "fy": 102}, "ko": {"x": 973, "y": 80, "w": 101, "h": 37, "fx": 50, "fy": 37}}}, "masa": {"key": "genzo", "sheet": "assets/shonen_showdown/genzo_sheet.png", "w": 1027, "h": 123, "sh": 110, "frames": {"idle_0": {"x": 4, "y": 9, "w": 62, "h": 110, "fx": 30, "fy": 110}, "idle_1": {"x": 70, "y": 8, "w": 61, "h": 111, "fx": 30, "fy": 111}, "walk_0": {"x": 135, "y": 10, "w": 57, "h": 109, "fx": 28, "fy": 109}, "walk_1": {"x": 196, "y": 9, "w": 56, "h": 110, "fx": 28, "fy": 110}, "jump": {"x": 256, "y": 24, "w": 59, "h": 95, "fx": 14, "fy": 95}, "block": {"x": 319, "y": 8, "w": 75, "h": 111, "fx": 37, "fy": 111}, "jab": {"x": 398, "y": 4, "w": 78, "h": 115, "fx": 33, "fy": 115}, "chain": {"x": 480, "y": 7, "w": 86, "h": 112, "fx": 38, "fy": 112}, "kick": {"x": 570, "y": 9, "w": 77, "h": 110, "fx": 16, "fy": 110}, "special": {"x": 651, "y": 11, "w": 93, "h": 108, "fx": 32, "fy": 108}, "super": {"x": 748, "y": 11, "w": 92, "h": 108, "fx": 34, "fy": 108}, "hitstun": {"x": 844, "y": 19, "w": 78, "h": 100, "fx": 30, "fy": 100}, "ko": {"x": 926, "y": 92, "w": 97, "h": 27, "fx": 48, "fy": 27}}}, "jin": {"key": "shonryu", "sheet": "assets/shonen_showdown/shonryu_sheet.png", "w": 1160, "h": 122, "sh": 111, "frames": {"idle_0": {"x": 4, "y": 7, "w": 63, "h": 111, "fx": 31, "fy": 111}, "idle_1": {"x": 71, "y": 7, "w": 62, "h": 111, "fx": 30, "fy": 111}, "walk_0": {"x": 137, "y": 8, "w": 60, "h": 110, "fx": 30, "fy": 110}, "walk_1": {"x": 201, "y": 8, "w": 60, "h": 110, "fx": 30, "fy": 110}, "jump": {"x": 265, "y": 5, "w": 98, "h": 113, "fx": 7, "fy": 113}, "block": {"x": 367, "y": 8, "w": 87, "h": 110, "fx": 43, "fy": 110}, "jab": {"x": 458, "y": 5, "w": 106, "h": 113, "fx": 41, "fy": 113}, "chain": {"x": 568, "y": 5, "w": 111, "h": 113, "fx": 44, "fy": 113}, "kick": {"x": 683, "y": 8, "w": 96, "h": 110, "fx": 13, "fy": 110}, "special": {"x": 783, "y": 11, "w": 102, "h": 107, "fx": 36, "fy": 107}, "super": {"x": 889, "y": 4, "w": 97, "h": 114, "fx": 42, "fy": 114}, "hitstun": {"x": 990, "y": 12, "w": 66, "h": 106, "fx": 32, "fy": 106}, "ko": {"x": 1060, "y": 85, "w": 96, "h": 33, "fx": 47, "fy": 33}}}};
  var STAGE_META = {"modern": {"id": "modern", "name": "Modern Realm", "home": "raven", "homeName": "Raven Cross", "bg": "assets/shonen_showdown/modern_stage.png", "thumb": "assets/shonen_showdown/modern_thumb.png", "sky": "#12004b", "floor": {"bands": ["#2a2438", "#322a42", "#3a304c", "#423656", "#4a3c60"], "line": "#1a1626", "line2": "#5e4e78", "lip": "#120e1c"}}, "victorian": {"id": "victorian", "name": "Victorian Realm", "home": "reika", "homeName": "Lady Reika", "bg": "assets/shonen_showdown/victorian_stage.png", "thumb": "assets/shonen_showdown/victorian_thumb.png", "sky": "#390a29", "floor": {"bands": ["#3a3038", "#443840", "#4e4048", "#584850", "#624e58"], "line": "#221a20", "line2": "#7a6670", "lip": "#140e12"}}, "steamwar": {"id": "steamwar", "name": "Steam-War Realm", "home": "magnus", "homeName": "Magnus", "bg": "assets/shonen_showdown/steamwar_stage.png", "thumb": "assets/shonen_showdown/steamwar_thumb.png", "sky": "#000000", "floor": {"bands": ["#3a2a1e", "#463224", "#523a2a", "#5e4230", "#6a4a36"], "line": "#22160e", "line2": "#8a6444", "lip": "#140c08"}}, "industrial": {"id": "industrial", "name": "Industrial Realm", "home": "lucien", "homeName": "Lucien", "bg": "assets/shonen_showdown/industrial_stage.png", "thumb": "assets/shonen_showdown/industrial_thumb.png", "sky": "#000614", "floor": {"bands": ["#22242e", "#2a2c38", "#323442", "#3a3c4c", "#424456"], "line": "#12141c", "line2": "#5a5e74", "lip": "#0a0a10"}}, "feudal": {"id": "feudal", "name": "Feudal Realm", "home": "genzo", "homeName": "Son Genzo", "bg": "assets/shonen_showdown/feudal_stage.png", "thumb": "assets/shonen_showdown/feudal_thumb.png", "sky": "#7d0c23", "floor": {"bands": ["#4a3a30", "#564438", "#624e40", "#6e5848", "#7a6250"], "line": "#2e221a", "line2": "#9a8068", "lip": "#1a120c"}}, "year2140": {"id": "year2140", "name": "Year 2140 Realm", "home": "shonryu", "homeName": "Shon'Ryu", "bg": "assets/shonen_showdown/year2140_stage.png", "thumb": "assets/shonen_showdown/year2140_thumb.png", "sky": "#000029", "floor": {"bands": ["#3a2030", "#4a2838", "#5a3040", "#6a3848", "#76404e"], "line": "#2a1420", "line2": "#8a4c58", "lip": "#1a0a12"}}};
  var KB_STAGE_URL = "assets/shonen_showdown/kitsune_boy_stage.png";
  var STAGE_ORDER = ['modern', 'victorian', 'steamwar', 'industrial', 'feudal', 'year2140'];
  var SS_MODS = [{"id": "raven_umbral_sight", "ch": "ryo", "chName": "Raven Cross", "slot": "head", "n": "Shadow Sight", "tier": 2, "starter": 1, "cost": 80, "eff": "+35% Counter A SP · 1.35× Counter A crit · −5% base atk", "d": "Veil optical lens that reads enemy startup frames and punishes reckless swings.", "fx": {"counterSp": 0.35, "counterCrit": 1.35, "atkMult": 0.95}}, {"id": "raven_veil_focus", "ch": "ryo", "chName": "Raven Cross", "slot": "head", "n": "Veil Focus", "tier": 3, "cost": 140, "eff": "+18% meter gain · −10% max HP", "d": "Dimensional resonance headband that channels ambient shadows into super energy.", "fx": {"mg": 0.18, "hpMult": 0.9}}, {"id": "raven_phantom_grips", "ch": "ryo", "chName": "Raven Cross", "slot": "hands", "n": "Phantom Grips", "tier": 3, "cost": 150, "eff": "+15% special damage · +12% special recovery", "d": "Shadow-threaded wraps that sharpen Veil Step and Veil Lance.", "fx": {"sd": 0.15, "spRec": 0.12}}, {"id": "raven_umbral_edge", "ch": "ryo", "chName": "Raven Cross", "slot": "hands", "n": "Dark Spearhead", "tier": 4, "cost": 220, "eff": "+10 px spear reach on A / Air A / B · +6% startup", "d": "Extended dark-alloy tip for Raven’s collapsible spear.", "fx": {"rc": 10, "spdStart": 0.06}}, {"id": "raven_phase_treads", "ch": "ryo", "chName": "Raven Cross", "slot": "legs", "n": "Phase Treads", "tier": 5, "cost": 280, "eff": "+10% attack speed · snappier block-to-counter recovery · −6% def", "d": "Lightweight Vesper City tactical boots tuned for quick footsies.", "fx": {"atkSpd": 0.1, "counterRec": -0.2, "defMult": 0.94}}, {"id": "reika_crimson_edge", "ch": "aoi", "chName": "Lady Reika", "slot": "hands", "n": "Crimson Edge", "tier": 2, "starter": 1, "cost": 85, "eff": "−22% ground & air A chain startup · −8% chain dmg", "d": "Folded Hayabusa katana tempering for blinding 4-hit combo speed.", "fx": {"chainStartup": -0.22, "chainDmg": -0.08}}, {"id": "reika_shrine_sense", "ch": "aoi", "chName": "Lady Reika", "slot": "head", "n": "Shrine Sense", "tier": 3, "cost": 140, "eff": "+15% Counter A dmg · Counter A costs 10 SP · −6% max HP", "d": "Traditional Hayabusa focus ribbon sharpened against Syndicate assassins.", "fx": {"counterCrit": 1.15, "counterCost": 10, "hpMult": 0.94}}, {"id": "reika_kunai_pouch", "ch": "aoi", "chName": "Lady Reika", "slot": "hands", "n": "Shadow Kunai Pouch", "tier": 3, "cost": 155, "eff": "+20% shuriken/kunai damage · −6% melee damage", "d": "Weighted Victorian ninja throwing steel for relentless ranged pressure.", "fx": {"sd": 0.2, "atkMult": 0.94}}, {"id": "reika_wind_tabi", "ch": "aoi", "chName": "Lady Reika", "slot": "legs", "n": "Wind Tabi", "tier": 4, "cost": 210, "eff": "+12% Air Chase & Meteor Smash dmg · +8% air combo speed · −8% poise", "d": "Silent rooftop boots crafted for vertical shrine passages.", "fx": {"airRiseDmg": 0.12, "airSpd": 0.08, "poise": -0.08}}, {"id": "reika_scarlet_veil", "ch": "aoi", "chName": "Lady Reika", "slot": "head", "n": "Scarlet Veil", "tier": 5, "cost": 290, "eff": "+20% super damage · −10% meter gain", "d": "Clan heirloom crimson scarf that focuses Crimson Tempest.", "fx": {"ud": 0.2, "mg": -0.1}}, {"id": "magnus_aegis_anchors", "ch": "goda", "chName": "Magnus Steelborne", "slot": "legs", "n": "Aegis Anchors", "tier": 2, "starter": 1, "cost": 90, "eff": "+1 Super Armor hit on A3/A4/B (absorbs 2 hits) · −6% attack speed", "d": "Hydraulic boot stabilizers forged by Otto Krell to hold the front line.", "fx": {"extraArmor": 1, "atkSpd": -0.06}}, {"id": "magnus_pressure_gauge", "ch": "goda", "chName": "Magnus Steelborne", "slot": "head", "n": "Pressure Monitor", "tier": 3, "cost": 145, "eff": "+18% special damage · −6% defense", "d": "Brass neural regulator that pushes Iron Serum output to the redline.", "fx": {"sd": 0.18, "defMult": 0.94}}, {"id": "magnus_overdrive_pistons", "ch": "goda", "chName": "Magnus Steelborne", "slot": "hands", "n": "Overdrive Pistons", "tier": 3, "cost": 160, "eff": "+16% punch damage · +14% startup", "d": "Reinforced steam cylinders that turn Ironbreaker into a battering ram.", "fx": {"atkMult": 1.16, "spdStart": 0.14}}, {"id": "magnus_servo_vents", "ch": "goda", "chName": "Magnus Steelborne", "slot": "hands", "n": "Rapid Servo Vents", "tier": 4, "cost": 225, "eff": "−15% A1–A4 startup · −10% punch dmg", "d": "Clara Steelborne’s custom exhaust valves for brisk hydraulic brawling.", "fx": {"spdStart": -0.15, "atkMult": 0.9}}, {"id": "magnus_trench_greaves", "ch": "goda", "chName": "Magnus Steelborne", "slot": "legs", "n": "Trench Greaves", "tier": 5, "cost": 295, "eff": "+12% max HP · −6% attack speed", "d": "Heavy Blackhaven infantry plating salvaged from armored trains.", "fx": {"hpMult": 1.12, "atkSpd": -0.06}}, {"id": "lucien_clockwork_cylinder", "ch": "nails", "chName": "Lucien de Valmont", "slot": "hands", "n": "Clockwork Cylinder", "tier": 2, "starter": 1, "cost": 85, "eff": "+25% pistol A cadence · −15% shot dmg · 0 block chip", "d": "Étienne Moreau’s precision revolver drum for rapid aristocratic volleys.", "fx": {"shotCadence": 0.25, "shotDmg": -0.15, "shotChip": 0}}, {"id": "lucien_porcelain_optics", "ch": "nails", "chName": "Lucien de Valmont", "slot": "head", "n": "Porcelain Optics", "tier": 3, "cost": 145, "eff": "+16% special damage · −8% max HP", "d": "Custom lens hidden behind Lucien’s half-mask for lethal Twin Viper shots.", "fx": {"sd": 0.16, "hpMult": 0.92}}, {"id": "lucien_heavy_caliber", "ch": "nails", "chName": "Lucien de Valmont", "slot": "hands", "n": "Silver Heavy Rounds", "tier": 3, "cost": 160, "eff": "+18% pistol A shot dmg · −18% shot cadence · 0 block chip", "d": "Hand-cast Viremont dueling rounds built for deliberate, punishing accuracy.", "fx": {"shotDmg": 0.18, "shotCadence": -0.18, "shotChip": 0}}, {"id": "lucien_waltz_spurs", "ch": "nails", "chName": "Lucien de Valmont", "slot": "legs", "n": "Waltz Spurs", "tier": 4, "cost": 215, "eff": "Wider Backflip B spacing · +12% Air Chase dmg · −7% def", "d": "Balanced ballroom boots that turn every retreat into a theatrical flourish.", "fx": {"backflipDist": 0.28, "airRiseDmg": 0.12, "defMult": 0.93}}, {"id": "lucien_masquerade_crest", "ch": "nails", "chName": "Lucien de Valmont", "slot": "head", "n": "Masquerade Crest", "tier": 5, "cost": 285, "eff": "+20% super damage · −8% normal damage", "d": "House de Valmont signet that empowers Grand Masquerade.", "fx": {"ud": 0.2, "atkMult": 0.92}}, {"id": "genzo_ronins_calm", "ch": "masa", "chName": "Son Genzō", "slot": "head", "n": "Ronin’s Calm", "tier": 2, "starter": 1, "cost": 75, "eff": "1.25× crit on 1st hit after B Blink-Behind · Counter A costs 10 SP · −8% proj def", "d": "Master Daizen’s mountain breathing discipline for explosive first strikes.", "fx": {"blinkCrit": 1.25, "counterCost": 10, "projDef": -0.08}}, {"id": "genzo_dragon_wraps", "ch": "masa", "chName": "Son Genzō", "slot": "hands", "n": "Worn Dragon Wraps", "tier": 3, "cost": 140, "eff": "+14% normal damage · −8% meter gain", "d": "Travel-toughened hand wraps from ten provinces of dojo spars.", "fx": {"atkMult": 1.14, "mg": -0.08}}, {"id": "genzo_shrine_talisman", "ch": "masa", "chName": "Son Genzō", "slot": "head", "n": "Hoshigawa Charm", "tier": 3, "cost": 150, "eff": "+16% special dmg · −5% def", "d": "A charm from Lady Tsukiko’s mountain shrine that steadies Heaven Wave.", "fx": {"sd": 0.16, "defMult": 0.95}}, {"id": "genzo_mountain_sandals", "ch": "masa", "chName": "Son Genzō", "slot": "legs", "n": "Mountain Sandals", "tier": 4, "cost": 210, "eff": "+18% Air Chase & Meteor Smash dmg · faster landing recovery · −6% def", "d": "Straw travel sandals worn on sheer cliffs to power Sky Dragon Kick.", "fx": {"airRiseDmg": 0.18, "landRec": -0.25, "defMult": 0.94}}, {"id": "genzo_kaito_hilt", "ch": "masa", "chName": "Son Genzō", "slot": "hands", "n": "Kaito’s Sword Guard", "tier": 5, "cost": 285, "eff": "+18% super damage · −6% max HP", "d": "A lesson in timing from the wandering swordmaster, sharpening Thousand Dragon Fists.", "fx": {"ud": 0.18, "hpMult": 0.94}}, {"id": "shonryu_imperial_stride", "ch": "jin", "chName": "Shōn’Ryu", "slot": "legs", "n": "Imperial Stride", "tier": 2, "starter": 1, "cost": 95, "eff": "+15% Air Chase & Meteor Smash dmg · +8% A attack speed · −8% def while attacking", "d": "Neo-Tokyo neural-accelerated greaves built for relentless championship pressure.", "fx": {"airRiseDmg": 0.15, "atkSpd": 0.08, "atkDef": -0.08}}, {"id": "shonryu_neural_crown", "ch": "jin", "chName": "Shōn’Ryu", "slot": "head", "n": "Neural Crown", "tier": 3, "cost": 155, "eff": "+18% meter gain · −7% max HP", "d": "Dr. Yuna Sato’s prototype energy conduit, overclocked for the Dragon Syndicate.", "fx": {"mg": 0.18, "hpMult": 0.93}}, {"id": "shonryu_dragon_bracers", "ch": "jin", "chName": "Shōn’Ryu", "slot": "hands", "n": "Syndicate Bracers", "tier": 3, "cost": 165, "eff": "+16% Special dmg · −6% max HP", "d": "Gold-inlaid arena wraps amplifying Crimson Wave and Surge.", "fx": {"sd": 0.16, "hpMult": 0.94}}, {"id": "shonryu_emperor_seal", "ch": "jin", "chName": "Shōn’Ryu", "slot": "head", "n": "Emperor’s Focus", "tier": 4, "cost": 230, "eff": "+22% super damage · −10% defense", "d": "Pure dominance channelled into Dragon Throne Judgment.", "fx": {"ud": 0.22, "defMult": 0.9}}, {"id": "shonryu_throne_wraps", "ch": "jin", "chName": "Shōn’Ryu", "slot": "hands", "n": "Sovereign Knuckles", "tier": 5, "cost": 300, "eff": "+14% normal dmg · −6% attack speed", "d": "Reinforced high-tech wrist guards forged for Neo-Tokyo’s supreme dragon.", "fx": {"atkMult": 1.14, "atkSpd": -0.06}}];
  var SS_CARDS = [{"id": "ss_01", "num": "#01", "n": "Shōn’Ryu", "realm": "Year 2140 Realm", "role": "The Dragon Emperor · Primary villain", "cat": "champion", "desc": "Born in Neo-Tokyo’s lower districts; fused traditional martial arts with neural energy-conditioning to build the Dragon Syndicate.", "ch": 1, "battle": false}, {"id": "ss_02", "num": "#02", "n": "Son Genzō", "realm": "Feudal Realm", "role": "The Wandering Dragon · Hero / protagonist", "cat": "champion", "desc": "A fearless mountain wanderer from Hoshigawa who travels rival provinces testing his unorthodox martial arts against the strongest challengers.", "ch": 1, "battle": false}, {"id": "ss_03", "num": "#03", "n": "Raven Cross", "realm": "Modern Realm", "role": "The Shadow Disciple · Hero / investigator", "cat": "champion", "desc": "Operative of Vesper City’s hidden order, the Veil, investigating dimensional shadow anomalies and the truth behind the Blackout.", "ch": 1, "battle": false}, {"id": "ss_04", "num": "#04", "n": "Magnus Steelborne", "realm": "Steam-War Realm", "role": "The Synthetic Vanguard · Hero / former soldier", "cat": "champion", "desc": "Iron Serum survivor from Blackhaven whose oversized brass-and-steel hydraulic gauntlets regulate his superhuman strength.", "ch": 1, "battle": false}, {"id": "ss_05", "num": "#05", "n": "Lucien de Valmont", "realm": "Industrial Realm", "role": "The Velvet Marksman · Antihero / aristocratic rival", "cat": "champion", "desc": "Exiled Viremont duelist armed with paired silver pistols, turning every duel into a theatrical display of elegance and precision.", "ch": 1, "battle": false}, {"id": "ss_06", "num": "#06", "n": "Lady Reika Hayabusa", "realm": "Victorian Realm", "role": "The Crimson Shadow · Hero / clan survivor", "cat": "champion", "desc": "Heir to the hidden Hayabusa ninja lineage, wielding katana and shurikens to expose the Black Rose Society’s betrayal.", "ch": 1, "battle": false}, {"id": "ss_07", "num": "#07", "n": "Kenji Arata", "realm": "Year 2140 Realm", "role": "Father and first master", "cat": "ally", "desc": "Founder of the traditional Dragon School who taught Shōn’Ryu foundational martial arts, discipline and restraint.", "ch": 1, "battle": false}, {"id": "ss_08", "num": "#08", "n": "Mei Arakawa", "realm": "Year 2140 Realm", "role": "Childhood companion", "cat": "ally", "desc": "Investigative journalist who exposes the Dragon Syndicate while still believing the boy she knew remains beneath the emperor’s persona.", "ch": 1, "battle": false}, {"id": "ss_09", "num": "#09", "n": "Daisuke Kurogane", "realm": "Year 2140 Realm", "role": "First great rival", "cat": "ally", "desc": "Reigning underground champion whose early victories taught Shōn’Ryu that raw talent alone is insufficient.", "ch": 1, "battle": false}, {"id": "ss_10", "num": "#10", "n": "Dr. Yuna Sato", "realm": "Year 2140 Realm", "role": "Scientist", "cat": "ally", "desc": "Neural-energy researcher who developed the technology letting Shōn’Ryu channel dragon energy through his nervous system.", "ch": 1, "battle": false}, {"id": "ss_11", "num": "#11", "n": "Ryo Kanzaki", "realm": "Year 2140 Realm", "role": "Loyal lieutenant", "cat": "ally", "desc": "Former street fighter who believes the Syndicate brought order to Neo-Tokyo’s lower districts, though he increasingly doubts its direction.", "ch": 1, "battle": false}, {"id": "ss_12", "num": "#12", "n": "Lady Akane Shirogane", "realm": "Year 2140 Realm", "role": "Political enemy", "cat": "ally", "desc": "Head of the corporate dynasty that funded the security force responsible for destroying the Dragon School.", "ch": 1, "battle": false}, {"id": "ss_13", "num": "#13", "n": "Tatsuya Ren", "realm": "Year 2140 Realm", "role": "Heroic nemesis", "cat": "ally", "desc": "Leader of Neo-Tokyo’s underground resistance who fights to free the city rather than claim power.", "ch": 2, "battle": false}, {"id": "ss_14", "num": "#14", "n": "Master Daizen", "realm": "Feudal Realm", "role": "First teacher", "cat": "ally", "desc": "Elderly mountain martial artist who taught Genzō fundamentals, balance, breathing and discipline.", "ch": 2, "battle": false}, {"id": "ss_15", "num": "#15", "n": "Hana", "realm": "Feudal Realm", "role": "Childhood friend", "cat": "ally", "desc": "Village friend turned travelling physician and herbalist who reminds Genzō that the people he protects matter more than victories.", "ch": 2, "battle": false}, {"id": "ss_16", "num": "#16", "n": "Lord Masanori", "realm": "Feudal Realm", "role": "First great enemy", "cat": "ally", "desc": "Powerful warlord and exceptional swordsman whom Genzō could not initially defeat through raw physical ability.", "ch": 2, "battle": false}, {"id": "ss_17", "num": "#17", "n": "Akari", "realm": "Feudal Realm", "role": "Rival warrior", "cat": "ally", "desc": "Warrior from a neighboring province who repeatedly challenges Genzō and becomes a close friend.", "ch": 2, "battle": false}, {"id": "ss_18", "num": "#18", "n": "Kaito", "realm": "Feudal Realm", "role": "Wandering swordmaster", "cat": "ally", "desc": "Mysterious swordsman who teaches Genzō the relationship between swordsmanship and unarmed martial arts.", "ch": 2, "battle": false}, {"id": "ss_19", "num": "#19", "n": "Renji", "realm": "Feudal Realm", "role": "Fallen student", "cat": "ally", "desc": "Disciplined, ambitious student of Daizen who became a mercenary using forbidden techniques.", "ch": 2, "battle": false}, {"id": "ss_20", "num": "#20", "n": "Lady Tsukiko", "realm": "Feudal Realm", "role": "Shrine guardian", "cat": "ally", "desc": "Guardian of an ancient mountain shrine holding the earliest martial arts teachings; she recognizes Genzō’s unusual energy.", "ch": 2, "battle": false}, {"id": "ss_21", "num": "#21", "n": "Elias Cross", "realm": "Modern Realm", "role": "Adoptive father and mentor", "cat": "ally", "desc": "The Veil operative who raised Raven after the Blackout and taught her tactical thinking, while hiding part of her parents’ fate.", "ch": 2, "battle": false}, {"id": "ss_22", "num": "#22", "n": "Dr. Nadia Voss", "realm": "Modern Realm", "role": "Scientist", "cat": "ally", "desc": "Veil researcher who discovers Raven’s unusual affinity with dimensional shadows.", "ch": 2, "battle": false}, {"id": "ss_23", "num": "#23", "n": "Marcus Vale", "realm": "Modern Realm", "role": "Field partner", "cat": "ally", "desc": "Raven’s outgoing, reckless first partner who disappeared during an operation involving an unknown entity.", "ch": 2, "battle": false}, {"id": "ss_24", "num": "#24", "n": "Selene Ward", "realm": "Modern Realm", "role": "Rival operative", "cat": "ally", "desc": "Highly skilled Veil agent who considers Raven too emotionally invested; their rivalry sharpens as secrets surface.", "ch": 2, "battle": false}, {"id": "ss_25", "num": "#25", "n": "Victor Hale", "realm": "Modern Realm", "role": "Corrupted director", "cat": "ally", "desc": "Leader of the Veil’s secretive division who believes dimensional energy should be controlled by a select few.", "ch": 3, "battle": false}, {"id": "ss_26", "num": "#26", "n": "Mika", "realm": "Modern Realm", "role": "Civilian ally", "cat": "ally", "desc": "Investigative journalist who becomes Raven’s close ally and reminds her of the human cost of the Veil’s secrecy.", "ch": 3, "battle": false}, {"id": "ss_27", "num": "#27", "n": "The Hollow", "realm": "Modern Realm", "role": "Unknown nemesis", "cat": "ally", "desc": "Mysterious figure appearing during dimensional incidents who seems to know Raven’s parents.", "ch": 3, "battle": false}, {"id": "ss_28", "num": "#28", "n": "General Viktor Stahl", "realm": "Steam-War Realm", "role": "Commander", "cat": "ally", "desc": "Magnus’s commanding officer who recommended him for Iron Serum and architected the enhanced-soldier initiative.", "ch": 3, "battle": false}, {"id": "ss_29", "num": "#29", "n": "Dr. Helena Weiss", "realm": "Steam-War Realm", "role": "Serum developer", "cat": "ally", "desc": "Scientist who wanted to save soldiers, realized the military was misusing her work, and secretly helped Magnus escape.", "ch": 3, "battle": false}, {"id": "ss_30", "num": "#30", "n": "Elias Brandt", "realm": "Steam-War Realm", "role": "Brother-in-arms", "cat": "ally", "desc": "Magnus’s closest military friend, who volunteered for Iron Serum and suffered devastating consequences.", "ch": 3, "battle": false}, {"id": "ss_31", "num": "#31", "n": "Clara Steelborne", "realm": "Steam-War Realm", "role": "Sister", "cat": "ally", "desc": "Engineer who opposed Magnus’s enlistment, investigated the program, and improved his hydraulic gauntlets.", "ch": 3, "battle": false}, {"id": "ss_32", "num": "#32", "n": "Baroness Ingrid von Reiss", "realm": "Steam-War Realm", "role": "Industrial antagonist", "cat": "ally", "desc": "Controls a major weapons manufacturer supplying enhancement tech and treats Magnus as stolen military property.", "ch": 3, "battle": false}, {"id": "ss_33", "num": "#33", "n": "Otto Krell", "realm": "Steam-War Realm", "role": "Underground mechanic", "cat": "ally", "desc": "Eccentric former military engineer who repairs Magnus’s gauntlets and serves as his technical adviser.", "ch": 3, "battle": false}, {"id": "ss_34", "num": "#34", "n": "Captain Albrecht", "realm": "Steam-War Realm", "role": "Former mentor and nemesis", "cat": "ally", "desc": "Magnus’s infantry instructor, assigned to capture him after his desertion.", "ch": 3, "battle": false}, {"id": "ss_35", "num": "#35", "n": "Marquis Alexandre de Valmont", "realm": "Industrial Realm", "role": "Father", "cat": "ally", "desc": "Head of House de Valmont whose bond with Lucien collapsed after Lucien uncovered the family weapons conspiracy.", "ch": 3, "battle": false}, {"id": "ss_36", "num": "#36", "n": "Isabelle de Valmont", "realm": "Industrial Realm", "role": "Mother", "cat": "ally", "desc": "Sophisticated aristocrat who understands Lucien’s need for independence and secretly helped him escape the scandal.", "ch": 3, "battle": false}, {"id": "ss_37", "num": "#37", "n": "Étienne Moreau", "realm": "Industrial Realm", "role": "Master gunsmith", "cat": "ally", "desc": "Renowned firearms engineer who designed Lucien’s paired signature pistols and taught him their maintenance.", "ch": 4, "battle": false}, {"id": "ss_38", "num": "#38", "n": "Camille Laurent", "realm": "Industrial Realm", "role": "Rival duelist", "cat": "ally", "desc": "Duelist from a lesser house who repeatedly defeats Lucien, sparking mutual respect and unresolved tension.", "ch": 4, "battle": false}, {"id": "ss_39", "num": "#39", "n": "Sebastian Crowe", "realm": "Industrial Realm", "role": "Criminal accomplice", "cat": "ally", "desc": "Underground arms dealer who helped Lucien disappear into the criminal side of industrial society.", "ch": 4, "battle": false}, {"id": "ss_40", "num": "#40", "n": "Lady Margot Voss", "realm": "Industrial Realm", "role": "Political nemesis", "cat": "ally", "desc": "Powerful industrial aristocrat seeking to dismantle House de Valmont.", "ch": 4, "battle": false}, {"id": "ss_41", "num": "#41", "n": "Victor Beaumont", "realm": "Industrial Realm", "role": "Fallen mentor", "cat": "ally", "desc": "Lucien’s first formal dueling instructor, obsessed with proving himself the greatest marksman.", "ch": 4, "battle": false}, {"id": "ss_42", "num": "#42", "n": "Takeshi Hayabusa", "realm": "Victorian Realm", "role": "Father", "cat": "ally", "desc": "Former clan head and respected swordsman who taught Reika that the Hayabusa duty is to protect the defenseless.", "ch": 4, "battle": false}, {"id": "ss_43", "num": "#43", "n": "Kaede Hayabusa", "realm": "Victorian Realm", "role": "Mother", "cat": "ally", "desc": "Skilled intelligence operative whose fate after the attack on the Hayabusa estate remains unknown.", "ch": 4, "battle": false}, {"id": "ss_44", "num": "#44", "n": "Akihiro Hayabusa", "realm": "Victorian Realm", "role": "Older brother", "cat": "ally", "desc": "Promising young swordsman who helped Reika escape the estate attack and vanished.", "ch": 4, "battle": false}, {"id": "ss_45", "num": "#45", "n": "Master Shigure", "realm": "Victorian Realm", "role": "Clan instructor", "cat": "ally", "desc": "Strict instructor who helps Reika refine her techniques in secret after the clan’s destruction.", "ch": 4, "battle": false}, {"id": "ss_46", "num": "#46", "n": "Evelyn Ashford", "realm": "Victorian Realm", "role": "Noble ally", "cat": "ally", "desc": "Noblewoman who secretly opposes the Black Rose Society and feeds Reika political intelligence.", "ch": 4, "battle": false}, {"id": "ss_47", "num": "#47", "n": "Lord Sebastian Blackwood", "realm": "Victorian Realm", "role": "Betrayer", "cat": "ally", "desc": "Former political ally who betrayed the Hayabusa clan to the Black Rose Society.", "ch": 4, "battle": false}, {"id": "ss_48", "num": "#48", "n": "Crimson Jack", "realm": "Victorian Realm", "role": "Rival assassin", "cat": "ally", "desc": "Infamous Black Rose assassin who respects traditional combat and considers Reika a worthy opponent.", "ch": 4, "battle": false}, {"id": "ss_49", "num": "#49", "n": "The Veilstone", "realm": "Modern Realm", "role": "Realm Seal", "cat": "seal", "desc": "Connected to the Blackout and supernatural disturbances.", "ch": 5, "battle": false}, {"id": "ss_50", "num": "#50", "n": "The Crimson Relic", "realm": "Victorian Realm", "role": "Realm Seal", "cat": "seal", "desc": "Guarded through generations by the Hayabusa bloodline.", "ch": 5, "battle": false}, {"id": "ss_51", "num": "#51", "n": "The Iron Heart", "realm": "Steam-War Realm", "role": "Realm Seal", "cat": "seal", "desc": "Studied by military scientists and industrial engineers.", "ch": 5, "battle": false}, {"id": "ss_52", "num": "#52", "n": "The Aether Pistol", "realm": "Industrial Realm", "role": "Realm Seal", "cat": "seal", "desc": "An ancient mechanism sought by aristocratic inventors.", "ch": 5, "battle": false}, {"id": "ss_53", "num": "#53", "n": "The Dragon Scroll", "realm": "Feudal Realm", "role": "Realm Seal", "cat": "seal", "desc": "Contains lost teachings of an ancient martial arts order.", "ch": 5, "battle": false}, {"id": "ss_54", "num": "#54", "n": "The Imperial Core", "realm": "Year 2140 Realm", "role": "Realm Seal", "cat": "seal", "desc": "A powerful energy source Shōn’Ryu wants to control.", "ch": 5, "battle": false}, {"id": "ss_55", "num": "#55", "n": "The First Convergence", "realm": "Six Realms", "role": "Convergence Lore", "cat": "lore", "desc": "Thousands of years ago an ancient civilization briefly connected the six universes and forged the Six Realm Seals.", "ch": 5, "battle": false}, {"id": "ss_56", "num": "#56", "n": "Individual Character Sagas", "realm": "Six Realms", "role": "Convergence Lore", "cat": "lore", "desc": "Six separate arcs establish each champion’s world, relationships, enemies and personal growth before they ever meet.", "ch": 5, "battle": false}, {"id": "ss_57", "num": "#57", "n": "The Realm Convergence", "realm": "Six Realms", "role": "Convergence Lore", "cat": "lore", "desc": "Strange events begin independently in all six universes; each protagonist discovers that something is wrong.", "ch": 5, "battle": false}, {"id": "ss_58", "num": "#58", "n": "The Six Realms Tournament", "realm": "Six Realms", "role": "Convergence Lore", "cat": "lore", "desc": "Publicly the six champions compete for control of the Seals; secretly the organizers are selecting six people who can synchronize with the artifacts.", "ch": 5, "battle": false}, {"id": "ss_59", "num": "#59", "n": "The Broken Seals", "realm": "Six Realms", "role": "Convergence Lore", "cat": "lore", "desc": "The tournament reveals that the Six Realm Seals are being manipulated and that the organizers hid the true purpose of the competition.", "ch": 5, "battle": false}, {"id": "ss_60", "num": "#60", "n": "The War Between Realms", "realm": "Six Realms", "role": "Convergence Lore", "cat": "lore", "desc": "The champions must decide whether to return to their worlds or cooperate to prevent a multiversal catastrophe.", "ch": 5, "battle": false}];
  var MOD_BY_ID = {}; SS_MODS.forEach(function (m) { MOD_BY_ID[m.id] = m; });
  var CARD_BY_ID = {}; SS_CARDS.forEach(function (c) { CARD_BY_ID[c.id] = c; });

  root.SS_SPR_META = SPR_META;
  root.SS_STAGE_META = STAGE_META;
  root.SS_STAGE_ORDER = STAGE_ORDER;
  root.SS_MODS = SS_MODS;
  root.SS_CARDS = SS_CARDS;

  var IMG_CACHE = {}, GB_CACHE = {};
  var DMG_PAL = [[15, 56, 15], [48, 98, 48], [139, 172, 15], [155, 188, 15]];
  function loadImg(url) {
    if (!url || typeof Image === 'undefined') return null;
    if (IMG_CACHE[url]) return IMG_CACHE[url];
    var im = new Image(); im.decoding = 'async'; im.src = url;
    IMG_CACHE[url] = im; return im;
  }
  function gbSheet(url) {
    if (GB_CACHE[url]) return GB_CACHE[url];
    var im = loadImg(url);
    if (!im || !im.complete || !im.naturalWidth || typeof document === 'undefined') return null;
    try {
      var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
      var q = c.getContext('2d'); q.drawImage(im, 0, 0);
      var id = q.getImageData(0, 0, c.width, c.height), d = id.data;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 64) { d[i + 3] = 0; continue; }
        var lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        var p = lum >= 178 ? DMG_PAL[3] : lum >= 118 ? DMG_PAL[2] : lum >= 62 ? DMG_PAL[1] : DMG_PAL[0];
        d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255;
      }
      q.putImageData(id, 0, 0);
      GB_CACHE[url] = c; return c;
    } catch (e) { return null; }
  }
  function preloadAll() {
    if (typeof Image === 'undefined') return;
    Object.keys(SPR_META).forEach(function (k) { loadImg(SPR_META[k].sheet); });
    STAGE_ORDER.forEach(function (k) { loadImg(STAGE_META[k].bg); loadImg(STAGE_META[k].thumb); });
    loadImg(KB_STAGE_URL);
  }
  preloadAll();

  function modState() {
    var S = typeof SAVE !== 'undefined' && SAVE ? SAVE : (root.SAVE = root.SAVE || {});
    if (!S.ssMods || typeof S.ssMods !== 'object') S.ssMods = { owned: {}, eq: {} };
    if (!S.ssMods.owned) S.ssMods.owned = {};
    if (!S.ssMods.eq) S.ssMods.eq = {};
    return S.ssMods;
  }
  function hasMod(id) { return !!modState().owned[id]; }
  function ownMod(id) {
    if (!MOD_BY_ID[id]) return false;
    var st = modState(); st.owned[id] = 1;
    var m = MOD_BY_ID[id], eq = st.eq[m.ch] || (st.eq[m.ch] = {});
    if (!eq[m.slot]) eq[m.slot] = id;
    try { if (typeof sv === 'function') sv(); else if (typeof save === 'function') save(); } catch (e) {}
    return true;
  }
  function equipMod(ch, slot, id) {
    var st = modState(), eq = st.eq[ch] || (st.eq[ch] = {});
    if (!id) { eq[slot] = null; }
    else {
      var m = MOD_BY_ID[id];
      if (!m || m.ch !== ch || m.slot !== slot || !st.owned[id]) return false;
      eq[slot] = id;
    }
    try { if (typeof sv === 'function') sv(); else if (typeof save === 'function') save(); } catch (e) {}
    return true;
  }
  function eqMods(ch, overrideIds) {
    var out = [], ids = [];
    if (Array.isArray(overrideIds)) { ids = overrideIds; }
    else {
      var eq = (modState().eq || {})[ch] || {};
      ['head', 'hands', 'legs'].forEach(function (sl) { if (eq[sl] && MOD_BY_ID[eq[sl]]) ids.push(eq[sl]); });
    }
    ids.forEach(function (id) { var m = MOD_BY_ID[id]; if (m && m.ch === ch) out.push(m); });
    return out;
  }
  function cardState() {
    var S = typeof SAVE !== 'undefined' && SAVE ? SAVE : (root.SAVE = root.SAVE || {});
    if (!S.ssCards || typeof S.ssCards !== 'object') S.ssCards = {};
    return S.ssCards;
  }
  function hasCard(id) { return !!cardState()[id]; }
  function ownedCards() { var cs = cardState(); return SS_CARDS.filter(function (c) { return !!cs[c.id]; }); }
  function cardsByCh(ch) { return SS_CARDS.filter(function (c) { return c.ch === ch; }); }
  function giveCard(idOrCh, silent) {
    var cs = cardState(), card = null;
    if (typeof idOrCh === 'string' && CARD_BY_ID[idOrCh]) { card = CARD_BY_ID[idOrCh]; }
    else {
      var pool = typeof idOrCh === 'number' ? cardsByCh(idOrCh) : SS_CARDS;
      var unowned = pool.filter(function (c) { return !cs[c.id]; });
      var pick = unowned.length ? unowned : pool;
      card = pick[Math.floor(Math.random() * pick.length)];
    }
    if (!card) return null;
    var isNew = !cs[card.id];
    cs[card.id] = (cs[card.id] | 0) + 1;
    try { if (typeof sv === 'function') sv(); else if (typeof save === 'function') save(); } catch (e) {}
    if (!silent) {
      try { if (typeof toast === 'function') toast('Collector Card ' + card.num + ' — ' + card.n + (isNew ? ' (NEW!)' : ' (dup)')); } catch (eT) {}
    }
    return card;
  }

  function ensureCss() {
    if (typeof document === 'undefined' || document.getElementById('ss-mod-css')) return;
    var st = document.createElement('style'); st.id = 'ss-mod-css';
    st.textContent = [
      '#ssmod-ov{position:fixed;inset:0;z-index:120;display:flex;align-items:center;justify-content:center;background:rgba(6,4,14,.82);backdrop-filter:blur(2px);font-family:system-ui,-apple-system,sans-serif}',
      '#ssmod-ov .ssm-box{width:min(96vw,376px);max-height:92vh;overflow-y:auto;background:linear-gradient(180deg,#1a1228,#0e0a18);border:2px solid #ffd860;border-radius:12px;color:#f4f0e8;padding:12px;box-sizing:border-box;box-shadow:0 10px 30px rgba(0,0,0,.7)}',
      '#ssmod-ov .ssm-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid rgba(255,216,96,.3);padding-bottom:8px;margin-bottom:8px}',
      '#ssmod-ov .ssm-hd b{font-size:15px;color:#ffd860;letter-spacing:.04em}',
      '#ssmod-ov .ssm-x{background:#2c1e3a;color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:6px;padding:4px 10px;font-weight:700;cursor:pointer}',
      '#ssmod-ov .ssm-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-bottom:10px}',
      '#ssmod-ov .ssm-tab{background:#1e1630;color:#d0c8e0;border:1px solid rgba(255,255,255,.15);border-radius:6px;padding:5px 4px;font-size:11px;font-weight:700;cursor:pointer}',
      '#ssmod-ov .ssm-tab.on{background:#3a2454;color:#ffd860;border-color:#ffd860}',
      '#ssmod-ov .ssm-slot{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:8px;margin-bottom:8px}',
      '#ssmod-ov .ssm-slh{font-size:10px;font-weight:800;letter-spacing:.12em;color:#7fe8ff;text-transform:uppercase;margin-bottom:5px}',
      '#ssmod-ov .ssm-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px;border-radius:6px;background:rgba(0,0,0,.28);margin-top:4px}',
      '#ssmod-ov .ssm-row.eq{border:1px solid #7aff9a;background:rgba(40,90,50,.28)}',
      '#ssmod-ov .ssm-tx{flex:1;min-width:0}',
      '#ssmod-ov .ssm-tx b{display:block;font-size:12px;color:#fff}',
      '#ssmod-ov .ssm-tx small{display:block;font-size:10px;color:#ffd860;margin-top:2px}',
      '#ssmod-ov .ssm-tx span{display:block;font-size:10px;color:rgba(255,255,255,.68);margin-top:1px}',
      '#ssmod-ov .ssm-btn{background:#ffd860;color:#140c1c;border:0;border-radius:6px;padding:5px 9px;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap}',
      '#ssmod-ov .ssm-btn.off{background:#2a2438;color:#888;cursor:default}',
      '#ssmod-ov .ssm-btn.un{background:#ff6a7a;color:#fff}',
    ].join('');
    document.head.appendChild(st);
  }
  function closeOv() { var e = document.getElementById('ssmod-ov'); if (e) e.remove(); }
  function openModUI(initialCh) {
    if (typeof document === 'undefined') return;
    ensureCss(); closeOv();
    var CH_ORDER = ['ryo', 'aoi', 'goda', 'nails', 'masa', 'jin'];
    var CH_LAB = { ryo: 'Raven', aoi: 'Reika', goda: 'Magnus', nails: 'Lucien', masa: 'Genzō', jin: 'Shōn’Ryu' };
    var cur = CH_ORDER.indexOf(initialCh) >= 0 ? initialCh : 'ryo';
    var ov = document.createElement('div'); ov.id = 'ssmod-ov';
    function paint() {
      var st = modState(), eq = st.eq[cur] || {};
      var tabs = '<div class="ssm-tabs">' + CH_ORDER.map(function (k) {
        return '<button class="ssm-tab' + (k === cur ? ' on' : '') + '" data-ch="' + k + '">' + CH_LAB[k] + '</button>';
      }).join('') + '</div>';
      var slots = ['head', 'hands', 'legs'].map(function (sl) {
        var list = SS_MODS.filter(function (m) { return m.ch === cur && m.slot === sl; });
        var rows = list.map(function (m) {
          var owned = !!st.owned[m.id], isEq = eq[sl] === m.id;
          var btn = isEq ? '<button class="ssm-btn un" data-un="' + sl + '">Unequip</button>'
            : owned ? '<button class="ssm-btn" data-eq="' + m.id + '">Equip</button>'
            : '<button class="ssm-btn off" disabled>' + (m.starter ? '¥' + m.cost + ' Shop' : 'Ch' + m.tier) + '</button>';
          return '<div class="ssm-row' + (isEq ? ' eq' : '') + '" data-mod="' + m.id + '"><div class="ssm-tx"><b>' + m.n + (m.starter ? ' <em style="color:#7aff9a;font-style:normal;font-size:9px">CH2</em>' : '') + '</b><small>' + m.eff + '</small><span>' + m.d + '</span></div>' + btn + '</div>';
        }).join('');
        return '<div class="ssm-slot"><div class="ssm-slh">' + sl + ' SLOT</div>' + rows + '</div>';
      }).join('');
      var ownedN = Object.keys(st.owned).length;
      ov.innerHTML = '<div class="ssm-box" role="dialog" aria-label="Shōnen Showdown Mods"><div class="ssm-hd"><b>FIGHTER MODS (' + ownedN + '/30)</b><button class="ssm-x" data-x="1">Close</button></div>' + tabs + slots + '</div>';
    }
    ov.onclick = function (e) {
      if (e.target === ov) { closeOv(); return; }
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.x) { closeOv(); return; }
      if (b.dataset.ch) { cur = b.dataset.ch; paint(); return; }
      if (b.dataset.eq) { var m = MOD_BY_ID[b.dataset.eq]; if (m) equipMod(m.ch, m.slot, m.id); paint(); return; }
      if (b.dataset.un) { equipMod(cur, b.dataset.un, null); paint(); return; }
    };
    paint(); document.body.appendChild(ov);
  }
  function openModShop() {
    if (typeof document === 'undefined') return;
    ensureCss(); closeOv();
    var ov = document.createElement('div'); ov.id = 'ssmod-ov';
    var starters = SS_MODS.filter(function (m) { return !!m.starter; });
    function yen() { return (typeof SAVE !== 'undefined' && SAVE ? (SAVE.items | 0) : 0); }
    function paint() {
      var st = modState(), y = yen();
      var rows = starters.map(function (m) {
        var owned = !!st.owned[m.id], can = !owned && y >= m.cost;
        var btn = owned ? '<button class="ssm-btn off" disabled>Owned</button>'
          : '<button class="ssm-btn' + (can ? '' : ' off') + '" data-buy="' + m.id + '"' + (can ? '' : ' disabled') + '>¥' + m.cost + '</button>';
        var icu = ''; try { icu = (root.FFF_S2P && FFF_S2P.menuIconUrl) ? FFF_S2P.menuIconUrl('ssmod_' + m.slot, 96) : ''; } catch (eI) {}
        return '<div class="ssm-row' + (owned ? ' eq' : '') + '" data-mod="' + m.id + '" data-icon="ssmod_' + m.slot + '">' + (icu ? '<img class="ssm-ic" alt="" src="' + icu + '" style="width:40px;height:40px;flex:0 0 40px;image-rendering:auto">' : '') + '<div class="ssm-tx"><b>' + m.n + ' <em style="color:#7fe8ff;font-style:normal;font-size:10px">(' + m.chName + ' · ' + m.slot.toUpperCase() + ')</em></b><small>' + m.eff + '</small><span>' + m.d + '</span></div>' + btn + '</div>';
      }).join('');
      ov.innerHTML = '<div class="ssm-box" role="dialog" aria-label="Hon’s Arcade Mods"><div class="ssm-hd"><b>HON’S ARCADE MODS · ¥' + y + '</b><button class="ssm-x" data-x="1">Close</button></div><p style="font-size:11px;color:#cfc8dc;margin:0 0 8px">Character-locked Shōnen Showdown fighter mods. One-time unlock; equip inside Shōnen Showdown.</p>' + rows + '<div style="margin-top:10px;text-align:right"><button class="ssm-btn" data-eqopen="1">Open Loadout UI</button></div></div>';
    }
    ov.onclick = function (e) {
      if (e.target === ov) { closeOv(); return; }
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.x) { closeOv(); return; }
      if (b.dataset.eqopen) { openModUI('ryo'); return; }
      if (b.dataset.buy) {
        var m = MOD_BY_ID[b.dataset.buy];
        if (m && !hasMod(m.id) && yen() >= m.cost) {
          if (typeof SAVE !== 'undefined' && SAVE) SAVE.items = (SAVE.items | 0) - m.cost;
          ownMod(m.id);
          try { if (typeof hud === 'function') hud(); } catch (eH) {}
          try { if (typeof toast === 'function') toast('Unlocked Mod: ' + m.n + ' (' + m.chName + ')'); } catch (eT) {}
          paint();
        }
      }
    };
    paint(); document.body.appendChild(ov);
  }

  root.FFF_SS = {
    SPR_META: SPR_META, STAGE_META: STAGE_META, STAGE_ORDER: STAGE_ORDER, KB_STAGE_URL: KB_STAGE_URL,
    MODS: SS_MODS, MOD_BY_ID: MOD_BY_ID, CARDS: SS_CARDS, CARD_BY_ID: CARD_BY_ID,
    loadImg: loadImg, gbSheet: gbSheet, preloadAll: preloadAll,
    modState: modState, hasMod: hasMod, ownMod: ownMod, equipMod: equipMod, eqMods: eqMods,
    cardState: cardState, hasCard: hasCard, ownedCards: ownedCards, cardsByCh: cardsByCh, giveCard: giveCard,
    openModUI: openModUI, openModShop: openModShop, closeOv: closeOv
  };
  root.ssGiveCard = giveCard;

  try {
    if (typeof SHOPS !== 'undefined' && SHOPS && !SHOPS.s2_arcmods) {
      SHOPS.s2_arcmods = {
        n: 'Hon’s Arcade Mods', who: 'npc_clerk', hi: 'Custom fighter chips for Shōnen Showdown. Character-locked, one-time unlock.', nq: 1,
        items: SS_MODS.filter(function (m) { return !!m.starter; }).map(function (m) {
          return { id: m.id, k: 'ssmod', modId: m.id, n: m.n, cost: m.cost, icon: 'ssmod_' + m.slot, d: m.chName + ' (' + m.slot + '): ' + m.eff };
        })
      };
    }
  } catch (eSh) {}
  /* SS_CARD_SPOTS_BEGIN v6.7.49 (Erik-approved Dec 29 2026): 12 Ch1 + 4 Ch2 Collector Card glints.
   * Zero highlight boxes, >=120x120 non-blocking hitboxes, R>=108 reach, soft twinkle glint only,
   * walk + kneel pickup animation + glint flash + 3D flip reveal with real Collector's Folio Vol. I WebP art,
   * room-specific Ryo/Aoi one-liners, story gates, zero cards in Nurse's Office/intro, max 1/room & max 2/building, except the owner-approved Library layout: 3 cards in 3 different rooms (dl_foyer, dl_office, dl_carrels). */
  var SS_CH1_IDS = ['ss_07', 'ss_08', 'ss_09', 'ss_10', 'ss_11', 'ss_12', 'ss_55', 'ss_56', 'ss_57', 'ss_58', 'ss_59', 'ss_60'];
  var SS_CARD_SPOTS = [
    { card: 'ss_07', room: 'train', r: [60, 446, 184, 570], at: [126, 488], face: 1, gate: 'genji', where: 'behind Genji’s practice mat',
      lines: [['ryo', 'Slipped behind Genji’s practice mat — #07, Kenji Arata.'], ['aoi', 'He left that after the lesson. Keep it flat in the Folio.']] },
    { card: 'ss_11', room: 'mainhall', r: [76, 1296, 200, 1420], at: [152, 1358], face: 1, where: 'Ryo’s own shoe locker',
      lines: [['ryo', 'Wait — someone jammed a card into my own shoe locker. #11, Ryo Kanzaki?'], ['aoi', '“Ryo Kanzaki.” Almost your name, Kazan. Maybe he throws punches faster than you.']] },
    { card: 'ss_08', room: 'dl_office', r: [455, 360, 585, 490], at: [520, 496], face: 3, where: 'under the papers on the librarian’s desk',
      lines: [['ryo', 'Tucked under the stack on the librarian’s desk — #08, Mei Arakawa.'], ['aoi', 'Someone used it as a bookmark before the mist hit.']] },
    { card: 'ss_10', room: 'dl_carrels', r: [146, 93, 270, 217], at: [252, 155], face: 1, where: 'a back corner of the Library study carrels',
      lines: [['ryo', 'Down in the back corner of the Library study carrels — #10, Dr. Yuna Sato.'], ['aoi', 'The Folio’s filling out. Good eye.']] },
    { card: 'ss_09', room: 'sf_coach', r: [840, 270, 970, 400], at: [900, 355], face: 3, gate: 'bando', where: 'the coach’s office equipment locker',
      lines: [['ryo', 'Behind the coach’s equipment locker — #09, Daisuke Kurogane.'], ['aoi', 'Kurogane? Same family name as Genji’s. Worth keeping.']] },
    { card: 'ss_12', room: 'hstaff', r: [390, 430, 520, 554], at: [456, 466], face: 0, where: 'behind the staff area in the On-Call Room',
      lines: [['ryo', 'Tucked behind the staff area in the On-Call Room — #12, Lady Akane Shirogane.'], ['aoi', 'Shirogane… a rare print for a school desk.']] },
    { card: 'ss_55', room: 'dl_foyer', r: [120, 510, 248, 638], at: [184, 574], face: 1, where: 'the Library Foyer alcove',
      lines: [['ryo', 'Found a foil lore card in the Library Foyer — #55, The First Convergence.'], ['aoi', 'Six Realms lore. Even the school library couldn’t shelve this.']] },
    { card: 'ss_56', room: 'c1a', r: [206, 444, 330, 568], at: [262, 542], face: 0, where: 'the rear desk in Class 1-A',
      lines: [['ryo', 'Under the rear desk in Class 1-A — #56, Individual Character Sagas.'], ['aoi', 'Someone was trading these during homeroom.']] },
    { card: 'ss_57', room: 'cmus', r: [616, 180, 740, 304], at: [678, 248], face: 3, gate: 'piano', where: 'the Music Room cabinet beside the piano',
      lines: [['ryo', 'Right by the Music Room cabinet after that four-note chime — #57, The Realm Convergence.'], ['aoi', 'It only caught the light once the room quieted down.']] },
    { card: 'ss_58', room: 'cf_dining', r: [140, 270, 270, 400], at: [205, 340], face: 3, where: 'the cafeteria’s back table',
      lines: [['ryo', 'Stuck under the tray mat on the cafeteria’s back table — #58, The Six Realms Tournament.'], ['aoi', 'Not a crumb on it. Sleeve it before it bends.']] },
    { card: 'ss_59', room: 'out', r: [318, 1178, 442, 1302], at: [380, 1240], face: 3, gate: 'postfog', where: 'the Broken Shrine where the seal cracked',
      lines: [['ryo', 'Right where the shrine seal cracked open — #59, The Broken Seals.'], ['aoi', 'Now that the fog’s gone, you can see the foil shining in the stones.']] },
    { card: 'ss_60', room: 'gy_foyer', r: [750, 520, 880, 650], at: [815, 585], face: 2, gate: 'postgouki', where: 'the gym foyer after Gōki fell',
      lines: [['ryo', 'Left on the gym floor after Gōki went down — #60, The War Between Realms.'], ['aoi', 'Last card of the Kitsune Ridge set. This feels like only the beginning.']] },
    { card: 'ss_21', room: 'c2_j6_gc', r: [340, 244, 460, 364], at: [400, 312], face: 3, where: 'the floor beside the Shōnen Showdown cabinet' },
    { card: 'ss_22', room: 'c2_gekko', r: [640, 350, 760, 470], at: [700, 420], face: 0, where: 'Kissa Gekko’s magazine shelf' },
    { card: 'ss_23', room: 'c2_arcade', r: [840, 330, 960, 450], at: [900, 400], face: 3, where: 'the Shōtengai arcade notice board' },
    { card: 'ss_24', room: 'c2_nq_mina', r: [360, 658, 480, 778], at: [420, 778], face: 3, where: 'the Minato-sō lobby table' }
  ];
  SS_CARD_SPOTS.forEach(function (s) { s.id = 'ssc_' + s.card; });
  root.SS_CARD_SPOTS = SS_CARD_SPOTS;
  root.SS_CH1_IDS = SS_CH1_IDS;
  function sscTaken() { var S = typeof SAVE !== 'undefined' && SAVE ? SAVE : (root.SAVE = root.SAVE || {}); if (!S.ssCardSpots || typeof S.ssCardSpots !== 'object') S.ssCardSpots = {}; return S.ssCardSpots; }
  function sscCh() { try { return (typeof SAVE !== 'undefined' && SAVE && SAVE.chapter) | 0; } catch (e) { return 0; } }
  function sscCardImg(card) {
    if (!card) return '';
    if (card.img) return card.img;
    var n = parseInt(String(card.num || card.id || '').replace(/[^0-9]/g, ''), 10) || 0;
    return n > 0 ? ('assets/collector-cards/card_' + (n < 10 ? '0' + n : '' + n) + '.webp') : '';
  }
  function sscGateOk(s) {
    if (!s || !s.gate) return true;
    var S = typeof SAVE !== 'undefined' && SAVE ? SAVE : {};
    if (s.gate === 'genji') return !!S.genjiTeach;
    if (s.gate === 'bando') return !!(S.mb && S.mb.mb_field);
    if (s.gate === 'piano') return !!(S.sota && S.sota.s2);
    if (s.gate === 'postfog') {
      try { if (typeof minisLeft === 'function' && minisLeft() === 0) return true; } catch (eM) {}
      return !!(S.gouki || S.ch1);
    }
    if (s.gate === 'postgouki') return !!(S.gouki || S.ch1);
    return true;
  }
  function sscHere(s) {
    if (typeof W === 'undefined' || !W) return false;
    if (s.room === 'out') return !W.inside && sscCh() !== 2 && sscCh() !== 3;
    return !!(W.inside && W.inside.id === s.room);
  }
  function sscAvail(s) { return !sscTaken()[s.id] && sscGateOk(s) && sscHere(s); }
  function sscSpotOf(room, a) { for (var i = 0; i < SS_CARD_SPOTS.length; i++) { var s = SS_CARD_SPOTS[i]; if (s.room === room && s.id === a) return s; } return null; }
  function sscEnsureSpots() {
    SS_CARD_SPOTS.forEach(function (s) {
      if (s.room === 'out') return;
      try {
        var D = typeof INT !== 'undefined' && INT[s.room]; if (!D || !Array.isArray(D.spots)) return;
        if (!D.spots.some(function (q) { return q && q.id === s.id; })) D.spots.push({ id: s.id, r: s.r.slice(), at: s.at.slice(), face: s.face, lab: '' });
        if (typeof TAGS_IN !== 'undefined') { TAGS_IN[s.room] = TAGS_IN[s.room] || {}; if (!TAGS_IN[s.room][s.id]) TAGS_IN[s.room][s.id] = 1; }
      } catch (eS) {}
    });
  }
  function sscTag(s, key) {
    return { key: key, lab: '', cls: 'quiet', qm: false, silent: false, x: (s.r[0] + s.r[2]) / 2, y: (s.r[1] + s.r[3]) / 2, below: false, ax: s.at[0], ay: s.at[1], R: 108, vm: false,
      obj: s.r.slice(), fn: function () { sscPick(s); } };
  }
  function sscFlashAt(s) {
    try {
      var host = document.getElementById('wglint') || (typeof view !== 'undefined' && view) || document.getElementById('wv');
      if (!host || typeof W === 'undefined' || !W || !W.cam) return;
      if (!document.getElementById('sscFlashCss')) {
        var st = document.createElement('style'); st.id = 'sscFlashCss';
        st.textContent = '@keyframes sscFl{0%{opacity:0;transform:translate(-50%,-50%) scale(.25) rotate(0)}35%{opacity:1;transform:translate(-50%,-50%) scale(1.45) rotate(22deg)}100%{opacity:0;transform:translate(-50%,-50%) scale(.4) rotate(55deg)}}.ssc-flash{position:absolute;width:44px;height:44px;pointer-events:none;z-index:26;background:radial-gradient(circle,#fff 0 22%,#ffe88a 42%,rgba(255,212,96,.7) 64%,rgba(255,212,96,0) 80%);filter:drop-shadow(0 0 8px rgba(255,232,138,.95));animation:sscFl .44s ease-out forwards}';
        document.head.appendChild(st);
      }
      var S = W.S || 1, x = ((s.r[0] + s.r[2]) / 2 - W.cam.x) * S, y = ((s.r[1] + s.r[3]) / 2 - W.cam.y) * S;
      var fl = document.createElement('i'); fl.className = 'ssc-flash'; fl.style.left = Math.round(x) + 'px'; fl.style.top = Math.round(y) + 'px';
      host.appendChild(fl); setTimeout(function () { if (fl.parentNode) fl.remove(); }, 480);
    } catch (eF) {}
  }
  function sscKneelPlay(s, cb) {
    try {
      var r = (typeof W !== 'undefined' && W && W.ryo) ? W.ryo : null;
      var who = (r && typeof actWho === 'function') ? actWho(r) : ((typeof SAVE !== 'undefined' && SAVE && SAVE.act === 'aoi') ? 'aoi' : 'ryo');
      var sh = who + '_kn';
      if (!r || !r.el || typeof IMG === 'undefined' || !IMG[sh] || typeof actPaint !== 'function') {
        sscFlashAt(s); setTimeout(cb, 140); return;
      }
      if (typeof actStop === 'function') actStop(r, true);
      if (r.loop && typeof celLoopOff === 'function') celLoopOff(r);
      var row = (s && typeof s.face === 'number') ? s.face : (r.dir | 0);
      r.dir = row; r.v = 0; W.path = [];
      r.act = { kn: 1, pickup: 1, row: row, fr: 0, n: 4, sh: sh, x: r.x, y: r.y, t: null, bi: r.el.style.backgroundImage, bs: r.el.style.backgroundSize, dir: row };
      r.el.classList.add('acting'); r.el.dataset.kn = sh; r.el.dataset.knf = '0';
      actPaint(r); if (typeof place === 'function') place(r, 0);
      try { ev('world:sscard:kneel:' + s.card + ':' + sh); } catch (eEv) {}
      setTimeout(function () { if (r.act && r.act.pickup) { r.act.fr = 1; r.el.dataset.knf = '1'; actPaint(r); } sscFlashAt(s); }, 150);
      setTimeout(function () { if (r.act && r.act.pickup) { r.act.fr = 2; r.el.dataset.knf = '2'; actPaint(r); } }, 310);
      setTimeout(function () {
        if (r.act && r.act.pickup) { if (typeof actStop === 'function') actStop(r, true); delete r.el.dataset.kn; delete r.el.dataset.knf; }
        cb();
      }, 470);
    } catch (eK) { cb(); }
  }
  function sscPick(s) {
    if (sscTaken()[s.id] || !sscGateOk(s)) return true;
    sscTaken()[s.id] = 1;
    var card = CARD_BY_ID[s.card], had = hasCard(s.card), got = null;
    if (!had) { try { got = giveCard(s.card, true); } catch (eG) {} }
    try { if (typeof AU !== 'undefined' && AU && AU.play) AU.play('select', { gain: 0.55 }); } catch (eA) {}
    try { save(); } catch (eS) {}
    try { if (typeof glintSync === 'function') glintSync(); } catch (eY) {}
    try { W.tagSig = ''; } catch (eT) {}
    try { ev('world:sscard:pickup:' + s.card + ':' + s.room + (had ? ':owned' : '')); } catch (eE) {}
    var cname = card ? (card.num + ' — ' + card.n) : 'Shōnen Showdown Collector Card';
    var lines = had
      ? [['ryo', 'Another Shōnen Showdown Collector Card by ' + s.where + ': ' + cname + '. Already sleeved in the Folio.'], ['aoi', 'Non-battle Volume I print. Keep it anyway.']]
      : (s.lines || [['ryo', 'A foil Shōnen Showdown Collector Card by ' + s.where + ': ' + cname + '.'], ['aoi', 'Non-battle binder series — Volume I. Nice find.']]);
    var done = function () { try { if (typeof toast === 'function') toast((had ? 'Found Collector Card: ' : 'Got Collector Card: ') + cname); } catch (eT2) {} try { W.dlg = false; } catch (eD) {} };
    var showReveal = function (after) {
      try {
        var old = document.getElementById('sscReveal'); if (old) old.remove();
        if (!document.getElementById('sscRevCss')) {
          var st = document.createElement('style'); st.id = 'sscRevCss';
          st.textContent = '@keyframes sscFlip{0%{opacity:0;transform:perspective(760px) rotateY(172deg) scale(.62)}55%{opacity:1;transform:perspective(760px) rotateY(-10deg) scale(1.06)}100%{opacity:1;transform:perspective(760px) rotateY(0deg) scale(1)}}@keyframes sscShim{0%{transform:translateX(-140%) skewX(-24deg)}100%{transform:translateX(240%) skewX(-24deg)}}#sscReveal{position:fixed;inset:0;z-index:84;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 44%,rgba(28,22,42,.46),rgba(8,6,14,.8));cursor:pointer}#sscReveal .ssc-card{position:relative;width:196px;height:272px;border-radius:14px;overflow:hidden;border:2px solid #e6d3ad;box-shadow:0 0 32px rgba(255,214,120,.6),0 16px 34px rgba(0,0,0,.65);background:#1b1824;animation:sscFlip .56s cubic-bezier(.2,.9,.28,1) both}#sscReveal .ssc-card img{width:100%;height:100%;object-fit:cover;display:block}#sscReveal .ssc-foil{position:absolute;inset:0;background:linear-gradient(105deg,transparent 24%,rgba(255,244,200,.66) 50%,transparent 76%);animation:sscShim 1.25s ease-in-out infinite;pointer-events:none}#sscReveal .ssc-new{position:absolute;top:9px;right:9px;padding:3px 8px;border-radius:999px;background:#e6d3ad;color:#181512;font:900 10px/1.1 system-ui;letter-spacing:.12em;box-shadow:0 2px 8px rgba(0,0,0,.45)}#sscReveal .ssc-cap{margin-top:14px;text-align:center;color:#fff8e6;text-shadow:0 2px 6px rgba(0,0,0,.75);font:700 16px/1.3 system-ui}#sscReveal .ssc-cap small{display:block;font:600 11px/1.2 system-ui;letter-spacing:.14em;color:#ffd682;text-transform:uppercase;margin-bottom:4px}';
          document.head.appendChild(st);
        }
        var ov = document.createElement('div'); ov.id = 'sscReveal'; ov.setAttribute('role', 'dialog');
        var imgUrl = sscCardImg(card);
        ov.innerHTML = '<div class="ssc-card">' + (imgUrl ? '<img src="' + imgUrl + '" alt="' + cname + '">' : '') + '<i class="ssc-foil"></i>' + (!had ? '<b class="ssc-new">NEW</b>' : '') + '</div><div class="ssc-cap"><small>Collector Card ' + (had ? 'Duplicate' : 'Collected') + '</small>' + cname + '</div>';
        var closed = false, close = function () { if (closed) return; closed = true; ov.remove(); if (after) after(); };
        ov.addEventListener('click', close);
        document.body.appendChild(ov);
        try { if (typeof AU !== 'undefined' && AU && AU.play) AU.play('card', { gain: 0.72 }); } catch (eSfx) {}
        setTimeout(close, 2600);
        ev('world:sscard:reveal:' + s.card);
      } catch (eR) { if (after) after(); }
    };
    try { W.dlg = true; } catch (eW0) {}
    var prevGuard = W.sscGuard;
    W.sscGuard = { s: s, phase: 'pick', t: performance.now(), path: prevGuard && prevGuard.s === s ? prevGuard.path : [], tick: 0 };
    var beginKneel = function () { sscKneelPlay(s, function () {
      try { if (typeof scene === 'function') { showReveal(function () { scene(null, lines, done); }); return; } } catch (eC) {}
      showReveal(done);
    }); };
    if (s.card === 'ss_10' && s.room === 'dl_carrels' && W.aoi && W.aoi.el && W.aoi.el.style.display !== 'none') {
      var waited = 0;
      (function settle() {
        var a = W.aoi;
        if (Math.hypot(a.x - 316, a.y - 155) <= 3 || waited >= 1200) { beginKneel(); return; }
        waited += 30; setTimeout(settle, 30);
      })();
    } else beginKneel();
    return true;
  }
  sscEnsureSpots();
  if (typeof tagDefs === 'function') {
    var tdSSC = tagDefs;
    tagDefs = function () {
      var out = tdSSC.apply(this, arguments) || [];
      try {
        sscEnsureSpots();
        var I = W.inside, ids = {};
        SS_CARD_SPOTS.forEach(function (s) { ids[s.id] = s; });
        out = out.filter(function (t) {
          if (!t || !t.key) return true; var sid = String(t.key).split(':').pop(); var s = ids[sid];
          if (!s || String(t.key).indexOf(sid) < 0) return true;
          return false;
        });
        SS_CARD_SPOTS.forEach(function (s) {
          if (!sscAvail(s)) return;
          if (s.room === 'out') { if (!W.inside && sscCh() !== 2 && sscCh() !== 3) out.push(sscTag(s, 'out:' + s.id)); }
          else if (I && I.id === s.room) out.push(sscTag(s, s.room + ':' + s.id));
        });
      } catch (eF) {}
      return out;
    };
  }
  if (typeof intAct === 'function') {
    var iaSSC = intAct;
    intAct = function (a) { try { var I = W.inside; var s = I && sscSpotOf(I.id, a); if (s) { sscPick(s); return; } } catch (eI) {} return iaSSC.apply(this, arguments); };
  }
  var sscOutEl = null;
  function sscOutdoorSparkle() {
    try {
      var s = null; for (var i = 0; i < SS_CARD_SPOTS.length; i++) if (SS_CARD_SPOTS[i].room === 'out') { s = SS_CARD_SPOTS[i]; break; }
      var on = !!(s && sscAvail(s) && typeof tagsLive === 'function' && tagsLive());
      if (!on) { if (sscOutEl) sscOutEl.style.display = 'none'; return; }
      var host = document.getElementById('wglint') || (typeof view !== 'undefined' && view) || document.getElementById('wv');
      if (!host) return;
      if (!sscOutEl || !sscOutEl.isConnected) {
        sscOutEl = document.createElement('i'); sscOutEl.id = 'sscOutGlint';
        sscOutEl.style.cssText = 'position:absolute;left:0;top:0;width:20px;height:20px;margin:-10px 0 0 -10px;pointer-events:none;z-index:13;background:radial-gradient(circle,#fff 0 24%,#ffe88a 42%,rgba(255,212,96,.72) 64%,rgba(255,212,96,0) 82%);filter:drop-shadow(0 0 4px rgba(255,232,138,.9))';
        if (!document.getElementById('sscOutCss')) { var cs = document.createElement('style'); cs.id = 'sscOutCss'; cs.textContent = '@keyframes sscTw{0%,100%{opacity:.22;transform:translate(var(--x),var(--y)) scale(.72)}45%,55%{opacity:1;transform:translate(var(--x),var(--y)) scale(1.18)}}#sscOutGlint{animation:sscTw 2.2s ease-in-out infinite}'; document.head.appendChild(cs); }
        host.appendChild(sscOutEl);
      }
      var S = W.S, x = ((s.r[0] + s.r[2]) / 2 - W.cam.x) * S, y = ((s.r[1] + s.r[3]) / 2 - W.cam.y) * S;
      sscOutEl.style.display = 'block'; sscOutEl.style.setProperty('--x', Math.round(x) + 'px'); sscOutEl.style.setProperty('--y', Math.round(y) + 'px');
      sscOutEl.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    } catch (eO) {}
  }
  if (typeof tagsFrame === 'function') { var tfSSC = tagsFrame; tagsFrame = function () { var r = tfSSC.apply(this, arguments); sscOutdoorSparkle(); return r; }; }
  (function reg() {
    var ready = false; try { ready = typeof glintReg === 'function' && typeof glintAt === 'function' && typeof GL !== 'undefined' && !!GL && Array.isArray(GL.prov); } catch (eR) {}
    if (!ready) { setTimeout(reg, 50); return; }
    sscEnsureSpots();
    glintReg('ss_card_spots', function () {
      SS_CARD_SPOTS.forEach(function (s) { if (s.room === 'out' || !sscAvail(s)) return; glintAt((s.r[0] + s.r[2]) / 2, (s.r[1] + s.r[3]) / 2, 'card', 'sscard:' + s.card); });
    });
  })();
  root.FFF_SS_CARD_SPOTS = { list: SS_CARD_SPOTS, avail: sscAvail, gateOk: sscGateOk, pick: sscPick, taken: sscTaken, cardImg: sscCardImg };
  /* SS_CARD_SPOTS_END */
})();
/* SS_DATA_END */

