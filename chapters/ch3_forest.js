// Chapter 3 overworld. Warm lantern pools are baked into the ground paintings.
// Living motes (max 18) and mist scroll are preview-only and off on the low tier.
window.CH3_FOREST = {
  "id": "ch3_forest",
  "chapter": 3,
  "title": "Forested Mountain and Shrine Trail",
  "tile": 32,
  "ryoHeight": 74,
  "spawn": {
    "sector": "trailhead_teahouse",
    "x": 1408,
    "y": 1276
  },
  "sectors": [
    {
      "id": "trailhead_teahouse",
      "name": "Trailhead and Tea House",
      "biome": "mountain_forest",
      "description": "A paved mountain road arrives at a wooden tea stall, a red torii, and a bike pull-off. Warm lantern light pools on the gravel against cool cedar shade.",
      "bounds": {
        "x": 0,
        "y": 0,
        "w": 2816,
        "h": 2304
      },
      "stand": {
        "x": 1408,
        "y": 1276
      },
      "lights": [
        {
          "id": "tea_lantern_l",
          "x": 1576,
          "y": 1044,
          "r": 175,
          "strength": 0.72
        },
        {
          "id": "tea_lantern_r",
          "x": 1638,
          "y": 1196,
          "r": 130,
          "strength": 0.45
        },
        {
          "id": "gate_lantern",
          "x": 1258,
          "y": 1041,
          "r": 125,
          "strength": 0.42
        },
        {
          "id": "x4_light_0",
          "x": 1180,
          "y": 400,
          "r": 120,
          "strength": 0.4
        },
        {
          "id": "x4_light_1",
          "x": 1900,
          "y": 380,
          "r": 110,
          "strength": 0.4
        },
        {
          "id": "x4_light_2",
          "x": 2300,
          "y": 770,
          "r": 120,
          "strength": 0.4
        },
        {
          "id": "x4_light_3",
          "x": 1700,
          "y": 2050,
          "r": 110,
          "strength": 0.4
        }
      ],
      "atmosphereMotion": {
        "disableOnLowTier": true,
        "maxMotes": 30,
        "mistPxPerSec": 12,
        "mistAlpha": 0.2,
        "mist": "assets/ch3/mist_wisp.webp",
        "motes": [
          {
            "kind": "leaf",
            "x": 1390,
            "y": 1368,
            "vx": 10.27,
            "vy": 6.43,
            "r": 5,
            "phase": 0.34
          },
          {
            "kind": "pollen",
            "x": 1550,
            "y": 1013,
            "vx": -9.69,
            "vy": 2.74,
            "r": 2,
            "phase": 1.29
          },
          {
            "kind": "pollen",
            "x": 1422,
            "y": 895,
            "vx": 7.16,
            "vy": 4.23,
            "r": 2,
            "phase": 1.8
          },
          {
            "kind": "leaf",
            "x": 1336,
            "y": 1494,
            "vx": -5.22,
            "vy": 5.39,
            "r": 5,
            "phase": 3.92
          },
          {
            "kind": "spark",
            "x": 1368,
            "y": 1304,
            "vx": 7.86,
            "vy": 7.92,
            "r": 2,
            "phase": 3.73
          },
          {
            "kind": "pollen",
            "x": 1349,
            "y": 1315,
            "vx": -5.58,
            "vy": 4.3,
            "r": 2,
            "phase": 1.5
          },
          {
            "kind": "leaf",
            "x": 1573,
            "y": 1543,
            "vx": 8.23,
            "vy": 3.41,
            "r": 5,
            "phase": 5.24
          },
          {
            "kind": "pollen",
            "x": 1853,
            "y": 825,
            "vx": -8.55,
            "vy": 7.48,
            "r": 2,
            "phase": 0.15
          },
          {
            "kind": "pollen",
            "x": 896,
            "y": 795,
            "vx": 9.49,
            "vy": 4.72,
            "r": 2,
            "phase": 6.03
          },
          {
            "kind": "spark",
            "x": 856,
            "y": 1558,
            "vx": -10.83,
            "vy": 2.19,
            "r": 2,
            "phase": 1.15
          },
          {
            "kind": "pollen",
            "x": 762,
            "y": 1209,
            "vx": 8.87,
            "vy": 7.79,
            "r": 2,
            "phase": 2.86
          },
          {
            "kind": "pollen",
            "x": 1164,
            "y": 1617,
            "vx": -6.68,
            "vy": 7.11,
            "r": 2,
            "phase": 3.99
          },
          {
            "kind": "leaf",
            "x": 1991,
            "y": 1525,
            "vx": 11.36,
            "vy": 5.74,
            "r": 5,
            "phase": 1.13
          },
          {
            "kind": "pollen",
            "x": 785,
            "y": 729,
            "vx": -5.56,
            "vy": 2.88,
            "r": 2,
            "phase": 1.42
          },
          {
            "kind": "spark",
            "x": 1185,
            "y": 883,
            "vx": 6.94,
            "vy": 4.69,
            "r": 2,
            "phase": 4.03
          },
          {
            "kind": "leaf",
            "x": 1556,
            "y": 1531,
            "vx": -13.13,
            "vy": 3.07,
            "r": 5,
            "phase": 5.97
          },
          {
            "kind": "leaf",
            "x": 337,
            "y": 268,
            "vx": 10.27,
            "vy": 6.43,
            "r": 5,
            "phase": 3.23
          },
          {
            "kind": "pollen",
            "x": 2534,
            "y": 309,
            "vx": -9.69,
            "vy": 2.74,
            "r": 2,
            "phase": 4.92
          },
          {
            "kind": "pollen",
            "x": 330,
            "y": 1106,
            "vx": 7.16,
            "vy": 4.23,
            "r": 2,
            "phase": 5.95
          },
          {
            "kind": "leaf",
            "x": 2483,
            "y": 1107,
            "vx": -5.22,
            "vy": 5.39,
            "r": 5,
            "phase": 5.06
          },
          {
            "kind": "spark",
            "x": 336,
            "y": 2000,
            "vx": 7.86,
            "vy": 7.92,
            "r": 2,
            "phase": 3.96
          },
          {
            "kind": "pollen",
            "x": 2543,
            "y": 2004,
            "vx": -5.58,
            "vy": 4.3,
            "r": 2,
            "phase": 0.28
          },
          {
            "kind": "leaf",
            "x": 1032,
            "y": 257,
            "vx": 8.23,
            "vy": 3.41,
            "r": 5,
            "phase": 3.82
          },
          {
            "kind": "pollen",
            "x": 1870,
            "y": 243,
            "vx": -8.55,
            "vy": 7.48,
            "r": 2,
            "phase": 0.69
          },
          {
            "kind": "pollen",
            "x": 925,
            "y": 2115,
            "vx": 9.49,
            "vy": 4.72,
            "r": 2,
            "phase": 5.0
          },
          {
            "kind": "spark",
            "x": 1887,
            "y": 2019,
            "vx": -10.83,
            "vy": 2.19,
            "r": 2,
            "phase": 1.12
          },
          {
            "kind": "pollen",
            "x": 1690,
            "y": 1133,
            "vx": 8.87,
            "vy": 7.79,
            "r": 2,
            "phase": 3.9
          },
          {
            "kind": "pollen",
            "x": 1166,
            "y": 1090,
            "vx": -6.68,
            "vy": 7.11,
            "r": 2,
            "phase": 3.74
          }
        ]
      },
      "layers": {
        "ground": {
          "art": "assets/ch3/trailhead_ground.webp"
        },
        "elevation": {
          "art": "assets/ch3/trailhead_elevation.webp"
        },
        "canopy": {
          "art": "assets/ch3/trailhead_canopy.webp"
        },
        "atmosphere": {
          "art": "assets/ch3/trailhead_mist.webp"
        },
        "props": [
          {
            "id": "trail_torii",
            "kind": "torii",
            "sprite": "assets/ch3/torii.webp",
            "x": 1184,
            "y": 1072,
            "w": 108,
            "h": 200,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "tea_stall",
            "kind": "stall",
            "sprite": "assets/ch3/tea_stall.webp",
            "x": 1522,
            "y": 1060,
            "w": 120,
            "h": 146,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_tea",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 1542,
            "y": 964,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_gate",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 1234,
            "y": 976,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_hero",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 1196,
            "y": 786,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bike_parked",
            "kind": "bike",
            "sprite": "assets/ch3/bike.webp",
            "x": 1226,
            "y": 1368,
            "w": 58,
            "h": 44,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_gate",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1248,
            "y": 1406,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "sign_tea",
            "kind": "sign",
            "sprite": "assets/ch3/trail_sign.webp",
            "x": 1612,
            "y": 1336,
            "w": 42,
            "h": 74,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_l",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 1076,
            "y": 1048,
            "w": 100,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_r",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 1526,
            "y": 1216,
            "w": 120,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "wayside_nw",
            "kind": "wayside",
            "sprite": "assets/ch3/wayside.webp",
            "x": 688,
            "y": 696,
            "w": 78,
            "h": 96,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_0",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1878,
            "y": 836,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_1",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1558,
            "y": 1416,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "cedar_tall_2",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1930,
            "y": 1176,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_3",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1612,
            "y": 854,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "cedar_tall_4",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 933,
            "y": 649,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_5",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1919,
            "y": 610,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "cedar_tall_6",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1795,
            "y": 1176,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_7",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 781,
            "y": 1184,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "cedar_tall_8",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 653,
            "y": 1219,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_9",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1120,
            "y": 1414,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "cedar_tall_10",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1067,
            "y": 799,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_11",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 943,
            "y": 1361,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "boulder_0",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1908,
            "y": 1493,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_1",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 876,
            "y": 1160,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_2",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1070,
            "y": 1447,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_3",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1989,
            "y": 1489,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_0",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1268,
            "y": 1611,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_2",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1490,
            "y": 1504,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_0",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1328,
            "y": 1542,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_4",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1260,
            "y": 1423,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_1",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1358,
            "y": 1387,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_6",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1509,
            "y": 1279,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_8",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1271,
            "y": 1130,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_2",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1358,
            "y": 1164,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_3",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1358,
            "y": 942,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_12",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1271,
            "y": 908,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_14",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1532,
            "y": 789,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_4",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1388,
            "y": 822,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_16",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1274,
            "y": 710,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_5",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1358,
            "y": 672,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_0",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1430,
            "y": 1526,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_1",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1450,
            "y": 1396,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_2",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1450,
            "y": 1216,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_3",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1450,
            "y": 1016,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_4",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1469,
            "y": 836,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_5",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1450,
            "y": 726,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "x4_cedar_slim_1",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 440,
            "y": 1403,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_2",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 263,
            "y": 1129,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_3",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2335,
            "y": 1103,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_4",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 169,
            "y": 1884,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_5",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2532,
            "y": 1689,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_6",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2496,
            "y": 242,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_7",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2571,
            "y": 1820,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_8",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 199,
            "y": 1736,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_9",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 456,
            "y": 94,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_10",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 400,
            "y": 689,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_11",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 392,
            "y": 1972,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_12",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 83,
            "y": 259,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_13",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 308,
            "y": 1439,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_14",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2468,
            "y": 1419,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_15",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 71,
            "y": 1366,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_16",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2388,
            "y": 1851,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_17",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1619,
            "y": 181,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_18",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 629,
            "y": 232,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_19",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 715,
            "y": 50,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_20",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 852,
            "y": 1925,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_21",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1057,
            "y": 1832,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_22",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2005,
            "y": 143,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_23",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2469,
            "y": 1518,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_24",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2588,
            "y": 1112,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_25",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2427,
            "y": 142,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_26",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 185,
            "y": 1595,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_27",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 592,
            "y": 1940,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_28",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 224,
            "y": 183,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_29",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2297,
            "y": 1311,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_30",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 213,
            "y": 1019,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_31",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 166,
            "y": 736,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_32",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 105,
            "y": 548,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_33",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2583,
            "y": 1263,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_34",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 359,
            "y": 541,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_35",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2265,
            "y": 1580,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_36",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 270,
            "y": 1287,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_37",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2344,
            "y": 843,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_38",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2328,
            "y": 947,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_39",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2184,
            "y": 1798,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_40",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1794,
            "y": 236,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_41",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 350,
            "y": 983,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_42",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 269,
            "y": 440,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_43",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 483,
            "y": 1800,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_44",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2277,
            "y": 391,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_45",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2597,
            "y": 1962,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_46",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 369,
            "y": 1600,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_47",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2512,
            "y": 1006,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_48",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 404,
            "y": 228,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_49",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 53,
            "y": 99,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_50",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2226,
            "y": 1974,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_51",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2542,
            "y": 802,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_52",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 412,
            "y": 850,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_53",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2262,
            "y": 118,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_54",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 50,
            "y": 1690,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_55",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 52,
            "y": 1140,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_56",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1797,
            "y": 55,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_57",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 885,
            "y": 1772,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_58",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2202,
            "y": 240,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_59",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 704,
            "y": 1799,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_60",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2582,
            "y": 63,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_61",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 87,
            "y": 1491,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_62",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 434,
            "y": 1150,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_63",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 63,
            "y": 411,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_64",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2393,
            "y": 1753,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_65",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 282,
            "y": 71,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_66",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 50,
            "y": 902,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_67",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 1574,
            "y": 76,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_68",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 422,
            "y": 383,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_69",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2561,
            "y": 70,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_70",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1824,
            "y": 1840,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_71",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1678,
            "y": 433,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_72",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2488,
            "y": 118,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_73",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1133,
            "y": 1817,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_74",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2644,
            "y": 1659,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_75",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 138,
            "y": 75,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_76",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2403,
            "y": 414,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_77",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1882,
            "y": 2171,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_78",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 862,
            "y": 458,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_79",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1618,
            "y": 1783,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_80",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2271,
            "y": 95,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_81",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 386,
            "y": 1953,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_82",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1154,
            "y": 2149,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_83",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2587,
            "y": 290,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_84",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1941,
            "y": 1853,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_wayside_85",
            "kind": "wayside",
            "sprite": "assets/ch3/wayside.webp",
            "x": 900,
            "y": 250,
            "w": 78,
            "h": 96,
            "contactShadow": true,
            "solid": true
          }
        ],
        "colliders": [
          {
            "id": "cliff_w",
            "x": 0,
            "y": 0,
            "w": 36,
            "h": 2304,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_e",
            "x": 2780,
            "y": 0,
            "w": 36,
            "h": 2304,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_n_w",
            "x": 0,
            "y": 0,
            "w": 1308,
            "h": 36,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_n_e",
            "x": 1508,
            "y": 0,
            "w": 1308,
            "h": 36,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_s",
            "x": 0,
            "y": 2264,
            "w": 2816,
            "h": 40,
            "solid": true,
            "kind": "cliff"
          }
        ],
        "transitions": [
          {
            "id": "north",
            "to": "cedar_switchbacks",
            "x": 1308,
            "y": 0,
            "w": 200,
            "h": 88,
            "spawn": {
              "x": 1408,
              "y": 2128
            }
          }
        ]
      },
      "bikeLanes": [
        {
          "id": "toge_approach",
          "kind": "paved",
          "name": "Toge",
          "width": 176,
          "points": [
            [
              1408,
              2244
            ],
            [
              1407,
              2235
            ],
            [
              1404,
              2226
            ],
            [
              1401,
              2218
            ],
            [
              1397,
              2209
            ],
            [
              1393,
              2200
            ],
            [
              1389,
              2191
            ],
            [
              1385,
              2182
            ],
            [
              1381,
              2173
            ],
            [
              1377,
              2165
            ],
            [
              1373,
              2156
            ],
            [
              1370,
              2147
            ],
            [
              1367,
              2138
            ],
            [
              1364,
              2129
            ],
            [
              1362,
              2121
            ],
            [
              1361,
              2112
            ],
            [
              1360,
              2103
            ],
            [
              1360,
              2094
            ],
            [
              1360,
              2085
            ],
            [
              1362,
              2077
            ],
            [
              1364,
              2068
            ],
            [
              1366,
              2059
            ],
            [
              1369,
              2050
            ],
            [
              1373,
              2041
            ],
            [
              1378,
              2032
            ],
            [
              1383,
              2024
            ],
            [
              1388,
              2015
            ],
            [
              1393,
              2006
            ],
            [
              1399,
              1997
            ],
            [
              1405,
              1988
            ],
            [
              1411,
              1980
            ],
            [
              1417,
              1971
            ],
            [
              1423,
              1962
            ],
            [
              1428,
              1953
            ],
            [
              1433,
              1944
            ],
            [
              1438,
              1936
            ],
            [
              1443,
              1927
            ],
            [
              1447,
              1918
            ],
            [
              1450,
              1909
            ],
            [
              1452,
              1900
            ],
            [
              1454,
              1891
            ],
            [
              1456,
              1883
            ],
            [
              1456,
              1874
            ],
            [
              1456,
              1865
            ],
            [
              1455,
              1856
            ],
            [
              1454,
              1847
            ],
            [
              1452,
              1839
            ],
            [
              1449,
              1830
            ],
            [
              1446,
              1821
            ],
            [
              1443,
              1812
            ],
            [
              1439,
              1803
            ],
            [
              1435,
              1795
            ],
            [
              1431,
              1786
            ],
            [
              1427,
              1777
            ],
            [
              1423,
              1768
            ],
            [
              1419,
              1759
            ],
            [
              1415,
              1750
            ],
            [
              1412,
              1742
            ],
            [
              1409,
              1733
            ],
            [
              1408,
              1724
            ],
            [
              1408,
              1690
            ],
            [
              1408,
              1656
            ],
            [
              1403,
              1631
            ],
            [
              1398,
              1606
            ],
            [
              1393,
              1581
            ],
            [
              1392,
              1574
            ],
            [
              1391,
              1566
            ],
            [
              1390,
              1559
            ],
            [
              1389,
              1551
            ],
            [
              1389,
              1544
            ],
            [
              1389,
              1536
            ],
            [
              1389,
              1529
            ],
            [
              1390,
              1521
            ],
            [
              1391,
              1514
            ],
            [
              1392,
              1506
            ],
            [
              1393,
              1499
            ],
            [
              1395,
              1491
            ],
            [
              1401,
              1464
            ],
            [
              1408,
              1436
            ],
            [
              1408,
              1411
            ],
            [
              1408,
              1386
            ],
            [
              1408,
              1361
            ],
            [
              1408,
              1336
            ],
            [
              1408,
              1311
            ],
            [
              1408,
              1286
            ],
            [
              1408,
              1261
            ],
            [
              1408,
              1236
            ],
            [
              1408,
              1211
            ],
            [
              1408,
              1186
            ],
            [
              1408,
              1161
            ],
            [
              1408,
              1136
            ],
            [
              1408,
              1111
            ],
            [
              1408,
              1086
            ],
            [
              1408,
              1061
            ],
            [
              1408,
              1036
            ],
            [
              1408,
              1011
            ],
            [
              1408,
              986
            ],
            [
              1408,
              961
            ],
            [
              1408,
              936
            ],
            [
              1413,
              910
            ],
            [
              1419,
              883
            ],
            [
              1424,
              857
            ],
            [
              1425,
              849
            ],
            [
              1426,
              841
            ],
            [
              1427,
              832
            ],
            [
              1427,
              824
            ],
            [
              1427,
              816
            ],
            [
              1427,
              808
            ],
            [
              1426,
              800
            ],
            [
              1425,
              792
            ],
            [
              1423,
              784
            ],
            [
              1421,
              776
            ],
            [
              1415,
              751
            ],
            [
              1408,
              726
            ],
            [
              1408,
              700
            ],
            [
              1408,
              674
            ],
            [
              1408,
              648
            ],
            [
              1409,
              622
            ],
            [
              1409,
              597
            ],
            [
              1410,
              571
            ],
            [
              1412,
              562
            ],
            [
              1416,
              554
            ],
            [
              1420,
              545
            ],
            [
              1425,
              536
            ],
            [
              1429,
              527
            ],
            [
              1434,
              518
            ],
            [
              1439,
              509
            ],
            [
              1444,
              501
            ],
            [
              1448,
              492
            ],
            [
              1452,
              483
            ],
            [
              1455,
              474
            ],
            [
              1458,
              465
            ],
            [
              1461,
              457
            ],
            [
              1462,
              448
            ],
            [
              1463,
              439
            ],
            [
              1463,
              430
            ],
            [
              1462,
              421
            ],
            [
              1461,
              413
            ],
            [
              1459,
              404
            ],
            [
              1456,
              395
            ],
            [
              1452,
              386
            ],
            [
              1448,
              377
            ],
            [
              1443,
              368
            ],
            [
              1437,
              360
            ],
            [
              1431,
              351
            ],
            [
              1425,
              342
            ],
            [
              1418,
              333
            ],
            [
              1411,
              324
            ],
            [
              1405,
              316
            ],
            [
              1398,
              307
            ],
            [
              1391,
              298
            ],
            [
              1385,
              289
            ],
            [
              1379,
              280
            ],
            [
              1373,
              272
            ],
            [
              1368,
              263
            ],
            [
              1364,
              254
            ],
            [
              1360,
              245
            ],
            [
              1357,
              236
            ],
            [
              1355,
              227
            ],
            [
              1354,
              219
            ],
            [
              1353,
              210
            ],
            [
              1353,
              201
            ],
            [
              1354,
              192
            ],
            [
              1355,
              183
            ],
            [
              1358,
              175
            ],
            [
              1361,
              166
            ],
            [
              1364,
              157
            ],
            [
              1368,
              148
            ],
            [
              1372,
              139
            ],
            [
              1377,
              131
            ],
            [
              1382,
              122
            ],
            [
              1387,
              113
            ],
            [
              1391,
              104
            ],
            [
              1396,
              95
            ],
            [
              1400,
              86
            ],
            [
              1404,
              78
            ],
            [
              1406,
              69
            ],
            [
              1408,
              60
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "torii_pull_off",
          "kind": "torii",
          "name": "Torii bike park",
          "x": 1078,
          "y": 1266,
          "w": 120,
          "h": 76
        }
      ],
      "paths": [
        {
          "id": "shrine_spur",
          "kind": "shrine",
          "name": "shrine spur",
          "footOnly": true,
          "width": 64,
          "points": [
            [
              1128,
              1336
            ],
            [
              1028,
              1176
            ],
            [
              908,
              996
            ],
            [
              838,
              816
            ]
          ]
        }
      ]
    },
    {
      "id": "cedar_switchbacks",
      "name": "Cedar Switchbacks and Creek Crossing",
      "biome": "mountain_forest",
      "description": "The paved toge switchbacks climb through deep cedar, cross a wooden bridge over a clear creek, and branch onto a mossy shrine trail.",
      "bounds": {
        "x": 0,
        "y": 0,
        "w": 2816,
        "h": 2304
      },
      "stand": {
        "x": 1408,
        "y": 1144
      },
      "lights": [
        {
          "id": "wayside_lantern",
          "x": 748,
          "y": 1576,
          "r": 140,
          "strength": 0.55
        },
        {
          "id": "bridge_lantern_l",
          "x": 1268,
          "y": 1076,
          "r": 110,
          "strength": 0.4
        },
        {
          "id": "bridge_lantern_r",
          "x": 1568,
          "y": 1076,
          "r": 110,
          "strength": 0.4
        },
        {
          "id": "x4_light_0",
          "x": 1880,
          "y": 320,
          "r": 110,
          "strength": 0.4
        },
        {
          "id": "x4_light_1",
          "x": 2140,
          "y": 320,
          "r": 110,
          "strength": 0.4
        },
        {
          "id": "x4_light_2",
          "x": 1408,
          "y": 300,
          "r": 120,
          "strength": 0.4
        },
        {
          "id": "x4_light_3",
          "x": 1408,
          "y": 2040,
          "r": 120,
          "strength": 0.4
        }
      ],
      "atmosphereMotion": {
        "disableOnLowTier": true,
        "maxMotes": 30,
        "mistPxPerSec": 12,
        "mistAlpha": 0.2,
        "mist": "assets/ch3/mist_wisp.webp",
        "motes": [
          {
            "kind": "leaf",
            "x": 1242,
            "y": 1208,
            "vx": 5.27,
            "vy": 6.83,
            "r": 5,
            "phase": 3.03
          },
          {
            "kind": "pollen",
            "x": 1298,
            "y": 1283,
            "vx": -12.02,
            "vy": 2.12,
            "r": 2,
            "phase": 1.18
          },
          {
            "kind": "pollen",
            "x": 1431,
            "y": 1085,
            "vx": 10.49,
            "vy": 4.2,
            "r": 2,
            "phase": 1.72
          },
          {
            "kind": "leaf",
            "x": 1357,
            "y": 770,
            "vx": -8.85,
            "vy": 7.64,
            "r": 5,
            "phase": 0.19
          },
          {
            "kind": "spark",
            "x": 1488,
            "y": 1232,
            "vx": 6.84,
            "vy": 7.83,
            "r": 2,
            "phase": 5.0
          },
          {
            "kind": "pollen",
            "x": 1387,
            "y": 923,
            "vx": -13.74,
            "vy": 3.87,
            "r": 2,
            "phase": 4.28
          },
          {
            "kind": "leaf",
            "x": 1268,
            "y": 906,
            "vx": 7.63,
            "vy": 2.38,
            "r": 5,
            "phase": 1.82
          },
          {
            "kind": "pollen",
            "x": 1593,
            "y": 1059,
            "vx": -5.24,
            "vy": 2.07,
            "r": 2,
            "phase": 0.06
          },
          {
            "kind": "pollen",
            "x": 1543,
            "y": 1544,
            "vx": 8.73,
            "vy": 7.5,
            "r": 2,
            "phase": 2.97
          },
          {
            "kind": "spark",
            "x": 1828,
            "y": 1212,
            "vx": -8.35,
            "vy": 6.68,
            "r": 2,
            "phase": 2.13
          },
          {
            "kind": "pollen",
            "x": 2020,
            "y": 1469,
            "vx": 8.52,
            "vy": 2.76,
            "r": 2,
            "phase": 2.59
          },
          {
            "kind": "pollen",
            "x": 1226,
            "y": 666,
            "vx": -8.49,
            "vy": 4.32,
            "r": 2,
            "phase": 4.39
          },
          {
            "kind": "leaf",
            "x": 1408,
            "y": 1666,
            "vx": 6.4,
            "vy": 5.66,
            "r": 5,
            "phase": 5.19
          },
          {
            "kind": "pollen",
            "x": 1604,
            "y": 1339,
            "vx": -7.1,
            "vy": 4.52,
            "r": 2,
            "phase": 5.78
          },
          {
            "kind": "spark",
            "x": 1817,
            "y": 1172,
            "vx": 11.08,
            "vy": 3.85,
            "r": 2,
            "phase": 4.91
          },
          {
            "kind": "leaf",
            "x": 877,
            "y": 1216,
            "vx": -12.08,
            "vy": 3.68,
            "r": 5,
            "phase": 1.44
          },
          {
            "kind": "leaf",
            "x": 309,
            "y": 223,
            "vx": 5.27,
            "vy": 6.83,
            "r": 5,
            "phase": 0.78
          },
          {
            "kind": "pollen",
            "x": 2475,
            "y": 278,
            "vx": -12.02,
            "vy": 2.12,
            "r": 2,
            "phase": 2.7
          },
          {
            "kind": "pollen",
            "x": 222,
            "y": 1177,
            "vx": 10.49,
            "vy": 4.2,
            "r": 2,
            "phase": 3.13
          },
          {
            "kind": "leaf",
            "x": 2519,
            "y": 1144,
            "vx": -8.85,
            "vy": 7.64,
            "r": 5,
            "phase": 3.74
          },
          {
            "kind": "spark",
            "x": 295,
            "y": 2058,
            "vx": 6.84,
            "vy": 7.83,
            "r": 2,
            "phase": 0.13
          },
          {
            "kind": "pollen",
            "x": 2441,
            "y": 2075,
            "vx": -13.74,
            "vy": 3.87,
            "r": 2,
            "phase": 2.74
          },
          {
            "kind": "leaf",
            "x": 1057,
            "y": 248,
            "vx": 7.63,
            "vy": 2.38,
            "r": 5,
            "phase": 2.2
          },
          {
            "kind": "pollen",
            "x": 1817,
            "y": 245,
            "vx": -5.24,
            "vy": 2.07,
            "r": 2,
            "phase": 4.54
          },
          {
            "kind": "pollen",
            "x": 942,
            "y": 2079,
            "vx": 8.73,
            "vy": 7.5,
            "r": 2,
            "phase": 5.29
          },
          {
            "kind": "spark",
            "x": 1946,
            "y": 2020,
            "vx": -8.35,
            "vy": 6.68,
            "r": 2,
            "phase": 1.64
          },
          {
            "kind": "pollen",
            "x": 1651,
            "y": 1175,
            "vx": 8.52,
            "vy": 2.76,
            "r": 2,
            "phase": 6.04
          },
          {
            "kind": "pollen",
            "x": 1150,
            "y": 1128,
            "vx": -8.49,
            "vy": 4.32,
            "r": 2,
            "phase": 6.28
          }
        ]
      },
      "layers": {
        "ground": {
          "art": "assets/ch3/cedar_ground.webp"
        },
        "elevation": {
          "art": "assets/ch3/cedar_elevation.webp"
        },
        "canopy": {
          "art": "assets/ch3/cedar_canopy.webp"
        },
        "atmosphere": {
          "art": "assets/ch3/cedar_mist.webp"
        },
        "props": [
          {
            "id": "creek_bridge",
            "kind": "bridge",
            "sprite": "assets/ch3/bridge.webp",
            "x": 1308,
            "y": 1044,
            "w": 200,
            "h": 164,
            "contactShadow": true,
            "walkable": true,
            "solid": false,
            "depth": 1044
          },
          {
            "id": "rail_bridge_l",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 1198,
            "y": 1046,
            "w": 100,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_bridge_r",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 1518,
            "y": 1046,
            "w": 100,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pull_torii",
            "kind": "torii",
            "sprite": "assets/ch3/torii.webp",
            "x": 808,
            "y": 1256,
            "w": 108,
            "h": 160,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "wayside",
            "kind": "wayside",
            "sprite": "assets/ch3/wayside.webp",
            "x": 656,
            "y": 1616,
            "w": 78,
            "h": 96,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_way",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 1128,
            "y": 1536,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_bridge",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 1240,
            "y": 1010,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_bank_l",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1208,
            "y": 1216,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_trail",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 908,
            "y": 1576,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "sign_pass",
            "kind": "sign",
            "sprite": "assets/ch3/trail_sign.webp",
            "x": 1088,
            "y": 1436,
            "w": 42,
            "h": 74,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_bridge",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 1591,
            "y": 968,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_0",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1174,
            "y": 1104,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_1",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1046,
            "y": 1124,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "cedar_tall_2",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1953,
            "y": 698,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_3",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1812,
            "y": 778,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "cedar_tall_4",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1920,
            "y": 968,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_5",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1703,
            "y": 927,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "cedar_tall_6",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 713,
            "y": 763,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_7",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 673,
            "y": 1191,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "cedar_tall_8",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1551,
            "y": 685,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_9",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 891,
            "y": 994,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "cedar_tall_10",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2015,
            "y": 1382,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_0",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1158,
            "y": 1306,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_1",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1938,
            "y": 624,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_2",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1029,
            "y": 993,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_3",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 677,
            "y": 854,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_0",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1273,
            "y": 1608,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_0",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1358,
            "y": 1572,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_1",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1588,
            "y": 1552,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_2",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1818,
            "y": 1532,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_10",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 2038,
            "y": 1418,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_3",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1898,
            "y": 1452,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_4",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1741,
            "y": 1365,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_5",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1511,
            "y": 1345,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_20",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1274,
            "y": 1299,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_6",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1358,
            "y": 1332,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_22",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1520,
            "y": 1198,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_7",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1358,
            "y": 1098,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_24",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1273,
            "y": 986,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_26",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1507,
            "y": 908,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_8",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1358,
            "y": 942,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_9",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1275,
            "y": 872,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_10",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1028,
            "y": 842,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_11",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 918,
            "y": 782,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_12",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1098,
            "y": 732,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_13",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1358,
            "y": 702,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_42",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1506,
            "y": 669,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_0",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1448,
            "y": 1586,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_1",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1648,
            "y": 1592,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_2",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1648,
            "y": 1267,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_3",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1448,
            "y": 1246,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_4",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1448,
            "y": 1006,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_5",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1228,
            "y": 784,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_6",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1238,
            "y": 762,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "x4_cedar_1",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2439,
            "y": 369,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_2",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 332,
            "y": 1081,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_3",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 70,
            "y": 709,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_4",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 156,
            "y": 1468,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_5",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 404,
            "y": 1907,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_6",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2449,
            "y": 1291,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_7",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2180,
            "y": 1783,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_8",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 242,
            "y": 609,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_9",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2384,
            "y": 1424,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_10",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2291,
            "y": 774,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_11",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2569,
            "y": 120,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_12",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 103,
            "y": 1178,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_13",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 724,
            "y": 108,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_14",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 110,
            "y": 1938,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_15",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 412,
            "y": 1537,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_16",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 1822,
            "y": 1805,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_17",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 1150,
            "y": 125,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_18",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 408,
            "y": 98,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_19",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2539,
            "y": 1606,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_20",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 78,
            "y": 282,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_21",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 383,
            "y": 276,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_22",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2322,
            "y": 173,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_23",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2510,
            "y": 530,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_24",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1926,
            "y": 1976,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_25",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2288,
            "y": 1099,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_26",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2615,
            "y": 1973,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_27",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1125,
            "y": 265,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_28",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 123,
            "y": 1703,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_29",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 246,
            "y": 115,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_30",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2291,
            "y": 524,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_31",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2447,
            "y": 1959,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_32",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 407,
            "y": 1693,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_33",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 937,
            "y": 262,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_34",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 410,
            "y": 553,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_35",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 371,
            "y": 693,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_36",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1745,
            "y": 1966,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_37",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2601,
            "y": 1776,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_38",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 380,
            "y": 1323,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_39",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 207,
            "y": 423,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_40",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2561,
            "y": 703,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_41",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2281,
            "y": 342,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_42",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2305,
            "y": 1556,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_43",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 1521,
            "y": 1960,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_44",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2614,
            "y": 361,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_45",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 238,
            "y": 809,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_46",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1971,
            "y": 1791,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_47",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 557,
            "y": 250,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_48",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 198,
            "y": 1316,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_49",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1655,
            "y": 1789,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_50",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 887,
            "y": 139,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_51",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 587,
            "y": 74,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_52",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 60,
            "y": 59,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_53",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2556,
            "y": 1471,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_54",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2121,
            "y": 1927,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_55",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2262,
            "y": 1231,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_56",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2389,
            "y": 1708,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_57",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2318,
            "y": 627,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_58",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2572,
            "y": 1128,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_59",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 756,
            "y": 247,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_60",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 1017,
            "y": 104,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_61",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 1505,
            "y": 1808,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_62",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 570,
            "y": 1968,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_63",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2613,
            "y": 1317,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_64",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 78,
            "y": 574,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_65",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2297,
            "y": 50,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_66",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 408,
            "y": 414,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_67",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2672,
            "y": 1202,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_68",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2540,
            "y": 972,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_69",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 572,
            "y": 316,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_70",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2075,
            "y": 1810,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_71",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 644,
            "y": 110,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_72",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 104,
            "y": 1719,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_73",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 71,
            "y": 1996,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_74",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 644,
            "y": 1784,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_75",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2067,
            "y": 437,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_76",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1786,
            "y": 1823,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_77",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 530,
            "y": 1975,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_78",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 268,
            "y": 840,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_79",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 82,
            "y": 641,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_80",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2579,
            "y": 89,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_81",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2265,
            "y": 1854,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_82",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1775,
            "y": 1782,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_jizo_83",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1290,
            "y": 289,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_wayside_84",
            "kind": "wayside",
            "sprite": "assets/ch3/wayside.webp",
            "x": 2200,
            "y": 330,
            "w": 78,
            "h": 96,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_rail_85",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 1518,
            "y": 2040,
            "w": 120,
            "h": 36,
            "contactShadow": true,
            "solid": true
          }
        ],
        "colliders": [
          {
            "id": "bridge_parapet_l",
            "x": 1308,
            "y": 1044,
            "w": 22,
            "h": 164,
            "solid": true,
            "kind": "parapet"
          },
          {
            "id": "bridge_parapet_r",
            "x": 1486,
            "y": 1044,
            "w": 22,
            "h": 164,
            "solid": true,
            "kind": "parapet"
          },
          {
            "id": "cliff_w",
            "x": 0,
            "y": 0,
            "w": 36,
            "h": 2304,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_e",
            "x": 2780,
            "y": 0,
            "w": 36,
            "h": 2304,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_n_w",
            "x": 0,
            "y": 0,
            "w": 1308,
            "h": 36,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_n_e",
            "x": 1508,
            "y": 0,
            "w": 1308,
            "h": 36,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_s_w",
            "x": 0,
            "y": 2268,
            "w": 1308,
            "h": 36,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_s_e",
            "x": 1508,
            "y": 2268,
            "w": 1308,
            "h": 36,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "creek_w",
            "x": 0,
            "y": 1084,
            "w": 1308,
            "h": 100,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "creek_e",
            "x": 1508,
            "y": 1084,
            "w": 1308,
            "h": 100,
            "solid": true,
            "kind": "cliff"
          }
        ],
        "transitions": [
          {
            "id": "north",
            "to": "bamboo_camp",
            "x": 1308,
            "y": 0,
            "w": 200,
            "h": 88,
            "spawn": {
              "x": 1408,
              "y": 2128
            }
          },
          {
            "id": "south",
            "to": "trailhead_teahouse",
            "x": 1308,
            "y": 2216,
            "w": 200,
            "h": 88,
            "spawn": {
              "x": 1408,
              "y": 176
            }
          }
        ]
      },
      "bikeLanes": [
        {
          "id": "toge_switchbacks",
          "kind": "paved",
          "name": "Toge switchbacks",
          "width": 172,
          "points": [
            [
              1408,
              2232
            ],
            [
              1408,
              2208
            ],
            [
              1408,
              2184
            ],
            [
              1408,
              2151
            ],
            [
              1407,
              2143
            ],
            [
              1405,
              2136
            ],
            [
              1401,
              2131
            ],
            [
              1396,
              2127
            ],
            [
              1389,
              2125
            ],
            [
              1381,
              2124
            ],
            [
              1357,
              2124
            ],
            [
              1332,
              2124
            ],
            [
              1308,
              2124
            ],
            [
              1284,
              2124
            ],
            [
              1260,
              2124
            ],
            [
              1235,
              2124
            ],
            [
              1211,
              2124
            ],
            [
              1187,
              2124
            ],
            [
              1162,
              2124
            ],
            [
              1138,
              2124
            ],
            [
              1114,
              2124
            ],
            [
              1089,
              2124
            ],
            [
              1065,
              2124
            ],
            [
              1041,
              2124
            ],
            [
              1017,
              2124
            ],
            [
              992,
              2124
            ],
            [
              968,
              2124
            ],
            [
              946,
              2121
            ],
            [
              938,
              2120
            ],
            [
              929,
              2118
            ],
            [
              921,
              2115
            ],
            [
              913,
              2112
            ],
            [
              909,
              2111
            ],
            [
              901,
              2107
            ],
            [
              894,
              2103
            ],
            [
              886,
              2098
            ],
            [
              879,
              2093
            ],
            [
              862,
              2080
            ],
            [
              849,
              2063
            ],
            [
              844,
              2056
            ],
            [
              839,
              2048
            ],
            [
              835,
              2041
            ],
            [
              831,
              2033
            ],
            [
              830,
              2029
            ],
            [
              827,
              2021
            ],
            [
              824,
              2013
            ],
            [
              822,
              2004
            ],
            [
              821,
              1996
            ],
            [
              818,
              1974
            ],
            [
              821,
              1952
            ],
            [
              822,
              1944
            ],
            [
              824,
              1935
            ],
            [
              827,
              1927
            ],
            [
              830,
              1919
            ],
            [
              831,
              1915
            ],
            [
              835,
              1907
            ],
            [
              839,
              1900
            ],
            [
              844,
              1892
            ],
            [
              849,
              1885
            ],
            [
              862,
              1868
            ],
            [
              879,
              1855
            ],
            [
              886,
              1850
            ],
            [
              894,
              1845
            ],
            [
              901,
              1841
            ],
            [
              909,
              1837
            ],
            [
              913,
              1836
            ],
            [
              921,
              1833
            ],
            [
              929,
              1830
            ],
            [
              938,
              1828
            ],
            [
              946,
              1827
            ],
            [
              968,
              1824
            ],
            [
              993,
              1824
            ],
            [
              1017,
              1824
            ],
            [
              1042,
              1824
            ],
            [
              1066,
              1824
            ],
            [
              1091,
              1824
            ],
            [
              1115,
              1824
            ],
            [
              1140,
              1824
            ],
            [
              1164,
              1824
            ],
            [
              1189,
              1824
            ],
            [
              1214,
              1824
            ],
            [
              1238,
              1824
            ],
            [
              1263,
              1824
            ],
            [
              1287,
              1824
            ],
            [
              1312,
              1824
            ],
            [
              1336,
              1824
            ],
            [
              1361,
              1824
            ],
            [
              1386,
              1824
            ],
            [
              1392,
              1823
            ],
            [
              1398,
              1822
            ],
            [
              1402,
              1818
            ],
            [
              1406,
              1814
            ],
            [
              1407,
              1808
            ],
            [
              1408,
              1802
            ],
            [
              1408,
              1774
            ],
            [
              1408,
              1749
            ],
            [
              1408,
              1724
            ],
            [
              1408,
              1690
            ],
            [
              1408,
              1656
            ],
            [
              1408,
              1631
            ],
            [
              1408,
              1606
            ],
            [
              1408,
              1599
            ],
            [
              1410,
              1592
            ],
            [
              1412,
              1586
            ],
            [
              1414,
              1580
            ],
            [
              1418,
              1575
            ],
            [
              1423,
              1571
            ],
            [
              1428,
              1568
            ],
            [
              1434,
              1566
            ],
            [
              1441,
              1564
            ],
            [
              1448,
              1563
            ],
            [
              1473,
              1562
            ],
            [
              1497,
              1560
            ],
            [
              1522,
              1558
            ],
            [
              1546,
              1557
            ],
            [
              1571,
              1555
            ],
            [
              1595,
              1553
            ],
            [
              1620,
              1552
            ],
            [
              1644,
              1550
            ],
            [
              1669,
              1548
            ],
            [
              1693,
              1547
            ],
            [
              1717,
              1545
            ],
            [
              1742,
              1543
            ],
            [
              1766,
              1542
            ],
            [
              1791,
              1540
            ],
            [
              1798,
              1539
            ],
            [
              1805,
              1538
            ],
            [
              1812,
              1537
            ],
            [
              1818,
              1536
            ],
            [
              1825,
              1534
            ],
            [
              1831,
              1532
            ],
            [
              1838,
              1529
            ],
            [
              1844,
              1527
            ],
            [
              1850,
              1524
            ],
            [
              1856,
              1521
            ],
            [
              1862,
              1517
            ],
            [
              1867,
              1513
            ],
            [
              1873,
              1509
            ],
            [
              1878,
              1505
            ],
            [
              1883,
              1500
            ],
            [
              1888,
              1496
            ],
            [
              1898,
              1486
            ],
            [
              1902,
              1481
            ],
            [
              1906,
              1476
            ],
            [
              1910,
              1471
            ],
            [
              1913,
              1466
            ],
            [
              1915,
              1461
            ],
            [
              1916,
              1456
            ],
            [
              1917,
              1451
            ],
            [
              1918,
              1446
            ],
            [
              1917,
              1441
            ],
            [
              1916,
              1436
            ],
            [
              1915,
              1431
            ],
            [
              1913,
              1426
            ],
            [
              1910,
              1421
            ],
            [
              1906,
              1416
            ],
            [
              1902,
              1411
            ],
            [
              1898,
              1406
            ],
            [
              1888,
              1396
            ],
            [
              1883,
              1392
            ],
            [
              1878,
              1387
            ],
            [
              1873,
              1383
            ],
            [
              1867,
              1379
            ],
            [
              1862,
              1375
            ],
            [
              1856,
              1371
            ],
            [
              1850,
              1368
            ],
            [
              1844,
              1365
            ],
            [
              1838,
              1362
            ],
            [
              1831,
              1360
            ],
            [
              1825,
              1358
            ],
            [
              1818,
              1356
            ],
            [
              1812,
              1355
            ],
            [
              1805,
              1353
            ],
            [
              1798,
              1353
            ],
            [
              1791,
              1352
            ],
            [
              1766,
              1350
            ],
            [
              1740,
              1348
            ],
            [
              1715,
              1346
            ],
            [
              1690,
              1344
            ],
            [
              1665,
              1343
            ],
            [
              1639,
              1341
            ],
            [
              1614,
              1339
            ],
            [
              1589,
              1337
            ],
            [
              1564,
              1335
            ],
            [
              1538,
              1333
            ],
            [
              1513,
              1332
            ],
            [
              1488,
              1330
            ],
            [
              1481,
              1329
            ],
            [
              1474,
              1328
            ],
            [
              1468,
              1327
            ],
            [
              1461,
              1325
            ],
            [
              1456,
              1323
            ],
            [
              1450,
              1321
            ],
            [
              1445,
              1319
            ],
            [
              1440,
              1316
            ],
            [
              1436,
              1313
            ],
            [
              1432,
              1309
            ],
            [
              1428,
              1305
            ],
            [
              1424,
              1301
            ],
            [
              1421,
              1297
            ],
            [
              1419,
              1292
            ],
            [
              1416,
              1287
            ],
            [
              1414,
              1282
            ],
            [
              1412,
              1277
            ],
            [
              1411,
              1271
            ],
            [
              1409,
              1264
            ],
            [
              1409,
              1258
            ],
            [
              1408,
              1251
            ],
            [
              1408,
              1244
            ],
            [
              1408,
              1218
            ],
            [
              1408,
              1193
            ],
            [
              1408,
              1167
            ],
            [
              1408,
              1141
            ],
            [
              1408,
              1116
            ],
            [
              1408,
              1090
            ],
            [
              1408,
              1064
            ],
            [
              1408,
              1039
            ],
            [
              1408,
              1013
            ],
            [
              1408,
              987
            ],
            [
              1408,
              962
            ],
            [
              1408,
              936
            ],
            [
              1408,
              903
            ],
            [
              1407,
              895
            ],
            [
              1405,
              888
            ],
            [
              1401,
              882
            ],
            [
              1396,
              878
            ],
            [
              1389,
              875
            ],
            [
              1381,
              873
            ],
            [
              1356,
              871
            ],
            [
              1331,
              868
            ],
            [
              1306,
              865
            ],
            [
              1280,
              863
            ],
            [
              1255,
              860
            ],
            [
              1230,
              858
            ],
            [
              1205,
              855
            ],
            [
              1180,
              852
            ],
            [
              1154,
              850
            ],
            [
              1129,
              847
            ],
            [
              1121,
              846
            ],
            [
              1114,
              845
            ],
            [
              1106,
              844
            ],
            [
              1099,
              843
            ],
            [
              1092,
              841
            ],
            [
              1084,
              839
            ],
            [
              1077,
              837
            ],
            [
              1070,
              835
            ],
            [
              1063,
              833
            ],
            [
              1055,
              830
            ],
            [
              1048,
              828
            ],
            [
              1041,
              825
            ],
            [
              1034,
              822
            ],
            [
              1028,
              819
            ],
            [
              1021,
              815
            ],
            [
              1014,
              812
            ],
            [
              1002,
              805
            ],
            [
              996,
              802
            ],
            [
              990,
              798
            ],
            [
              986,
              795
            ],
            [
              982,
              791
            ],
            [
              979,
              788
            ],
            [
              977,
              784
            ],
            [
              976,
              781
            ],
            [
              976,
              778
            ],
            [
              976,
              774
            ],
            [
              978,
              771
            ],
            [
              980,
              768
            ],
            [
              983,
              765
            ],
            [
              988,
              762
            ],
            [
              993,
              759
            ],
            [
              998,
              756
            ],
            [
              1005,
              753
            ],
            [
              1030,
              743
            ],
            [
              1037,
              740
            ],
            [
              1044,
              738
            ],
            [
              1051,
              735
            ],
            [
              1058,
              733
            ],
            [
              1065,
              731
            ],
            [
              1071,
              729
            ],
            [
              1078,
              727
            ],
            [
              1085,
              725
            ],
            [
              1092,
              723
            ],
            [
              1099,
              721
            ],
            [
              1106,
              720
            ],
            [
              1113,
              718
            ],
            [
              1120,
              717
            ],
            [
              1127,
              716
            ],
            [
              1135,
              715
            ],
            [
              1142,
              714
            ],
            [
              1149,
              713
            ],
            [
              1156,
              712
            ],
            [
              1163,
              711
            ],
            [
              1171,
              711
            ],
            [
              1195,
              709
            ],
            [
              1219,
              707
            ],
            [
              1243,
              706
            ],
            [
              1267,
              704
            ],
            [
              1291,
              702
            ],
            [
              1315,
              701
            ],
            [
              1339,
              699
            ],
            [
              1363,
              697
            ],
            [
              1387,
              695
            ],
            [
              1396,
              694
            ],
            [
              1403,
              689
            ],
            [
              1407,
              682
            ],
            [
              1408,
              673
            ],
            [
              1408,
              648
            ],
            [
              1408,
              618
            ],
            [
              1408,
              589
            ],
            [
              1408,
              560
            ],
            [
              1408,
              530
            ],
            [
              1408,
              502
            ],
            [
              1409,
              496
            ],
            [
              1410,
              490
            ],
            [
              1414,
              486
            ],
            [
              1418,
              482
            ],
            [
              1424,
              481
            ],
            [
              1430,
              480
            ],
            [
              1455,
              480
            ],
            [
              1480,
              480
            ],
            [
              1504,
              480
            ],
            [
              1529,
              480
            ],
            [
              1553,
              480
            ],
            [
              1578,
              480
            ],
            [
              1602,
              480
            ],
            [
              1627,
              480
            ],
            [
              1652,
              480
            ],
            [
              1676,
              480
            ],
            [
              1701,
              480
            ],
            [
              1725,
              480
            ],
            [
              1750,
              480
            ],
            [
              1774,
              480
            ],
            [
              1799,
              480
            ],
            [
              1823,
              480
            ],
            [
              1848,
              480
            ],
            [
              1870,
              477
            ],
            [
              1878,
              476
            ],
            [
              1887,
              474
            ],
            [
              1895,
              471
            ],
            [
              1903,
              468
            ],
            [
              1907,
              467
            ],
            [
              1915,
              463
            ],
            [
              1922,
              459
            ],
            [
              1930,
              454
            ],
            [
              1937,
              449
            ],
            [
              1954,
              436
            ],
            [
              1967,
              419
            ],
            [
              1972,
              412
            ],
            [
              1977,
              404
            ],
            [
              1981,
              397
            ],
            [
              1985,
              389
            ],
            [
              1986,
              385
            ],
            [
              1989,
              377
            ],
            [
              1992,
              369
            ],
            [
              1994,
              360
            ],
            [
              1995,
              352
            ],
            [
              1998,
              330
            ],
            [
              1995,
              308
            ],
            [
              1994,
              300
            ],
            [
              1992,
              291
            ],
            [
              1989,
              283
            ],
            [
              1986,
              275
            ],
            [
              1985,
              271
            ],
            [
              1981,
              263
            ],
            [
              1977,
              256
            ],
            [
              1972,
              248
            ],
            [
              1967,
              241
            ],
            [
              1954,
              224
            ],
            [
              1937,
              211
            ],
            [
              1930,
              206
            ],
            [
              1922,
              201
            ],
            [
              1915,
              197
            ],
            [
              1907,
              193
            ],
            [
              1903,
              192
            ],
            [
              1895,
              189
            ],
            [
              1887,
              186
            ],
            [
              1878,
              184
            ],
            [
              1870,
              183
            ],
            [
              1848,
              180
            ],
            [
              1824,
              180
            ],
            [
              1799,
              180
            ],
            [
              1775,
              180
            ],
            [
              1751,
              180
            ],
            [
              1727,
              180
            ],
            [
              1702,
              180
            ],
            [
              1678,
              180
            ],
            [
              1654,
              180
            ],
            [
              1629,
              180
            ],
            [
              1605,
              180
            ],
            [
              1581,
              180
            ],
            [
              1556,
              180
            ],
            [
              1532,
              180
            ],
            [
              1508,
              180
            ],
            [
              1484,
              180
            ],
            [
              1459,
              180
            ],
            [
              1435,
              180
            ],
            [
              1427,
              179
            ],
            [
              1420,
              177
            ],
            [
              1415,
              173
            ],
            [
              1411,
              168
            ],
            [
              1409,
              161
            ],
            [
              1408,
              153
            ],
            [
              1408,
              120
            ],
            [
              1408,
              96
            ],
            [
              1408,
              72
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "torii_switch_park",
          "kind": "torii",
          "name": "Torii bike park",
          "x": 1008,
          "y": 1376,
          "w": 120,
          "h": 72
        }
      ],
      "paths": [
        {
          "id": "shrine_trail",
          "kind": "shrine",
          "name": "shrine trail",
          "footOnly": true,
          "width": 64,
          "points": [
            [
              968,
              1436
            ],
            [
              858,
              1506
            ],
            [
              768,
              1596
            ]
          ]
        }
      ]
    },
    {
      "id": "bamboo_camp",
      "name": "Misty Bamboo Grove and Forward Camp",
      "biome": "mountain_forest",
      "description": "Dappled bamboo and a foot trail circle an open dirt clearing reserved for the forward camp, with a paved service road along its edge and a hillside shrine terrace.",
      "bounds": {
        "x": 0,
        "y": 0,
        "w": 2816,
        "h": 2304
      },
      "stand": {
        "x": 1408,
        "y": 1216
      },
      "lights": [
        {
          "id": "camp_lantern",
          "x": 1368,
          "y": 1136,
          "r": 140,
          "strength": 0.34
        },
        {
          "id": "shrine_lantern",
          "x": 858,
          "y": 806,
          "r": 120,
          "strength": 0.48
        },
        {
          "id": "spur_lantern",
          "x": 1688,
          "y": 1136,
          "r": 90,
          "strength": 0.26
        },
        {
          "id": "x4_light_0",
          "x": 1990,
          "y": 630,
          "r": 120,
          "strength": 0.4
        },
        {
          "id": "x4_light_1",
          "x": 860,
          "y": 220,
          "r": 110,
          "strength": 0.4
        },
        {
          "id": "x4_light_2",
          "x": 1860,
          "y": 1950,
          "r": 110,
          "strength": 0.4
        },
        {
          "id": "x4_light_3",
          "x": 2040,
          "y": 1950,
          "r": 110,
          "strength": 0.4
        }
      ],
      "atmosphereMotion": {
        "disableOnLowTier": true,
        "maxMotes": 30,
        "mistPxPerSec": 12,
        "mistAlpha": 0.2,
        "mist": "assets/ch3/mist_wisp.webp",
        "motes": [
          {
            "kind": "leaf",
            "x": 1237,
            "y": 997,
            "vx": 10.33,
            "vy": 5.96,
            "r": 5,
            "phase": 5.08
          },
          {
            "kind": "pollen",
            "x": 1447,
            "y": 980,
            "vx": -9.64,
            "vy": 4.72,
            "r": 2,
            "phase": 1.06
          },
          {
            "kind": "pollen",
            "x": 1553,
            "y": 1539,
            "vx": 8.02,
            "vy": 6.14,
            "r": 2,
            "phase": 4.29
          },
          {
            "kind": "leaf",
            "x": 1350,
            "y": 1369,
            "vx": -12.5,
            "vy": 7.68,
            "r": 5,
            "phase": 1.99
          },
          {
            "kind": "spark",
            "x": 1590,
            "y": 1287,
            "vx": 7.85,
            "vy": 3.79,
            "r": 2,
            "phase": 4.92
          },
          {
            "kind": "pollen",
            "x": 1500,
            "y": 1352,
            "vx": -11.59,
            "vy": 2.74,
            "r": 2,
            "phase": 6.0
          },
          {
            "kind": "leaf",
            "x": 736,
            "y": 1284,
            "vx": 9.18,
            "vy": 7.48,
            "r": 5,
            "phase": 0.69
          },
          {
            "kind": "pollen",
            "x": 2070,
            "y": 946,
            "vx": -6.29,
            "vy": 3.96,
            "r": 2,
            "phase": 4.88
          },
          {
            "kind": "pollen",
            "x": 1941,
            "y": 790,
            "vx": 11.85,
            "vy": 5.59,
            "r": 2,
            "phase": 2.04
          },
          {
            "kind": "spark",
            "x": 805,
            "y": 1512,
            "vx": -5.38,
            "vy": 3.46,
            "r": 2,
            "phase": 3.1
          },
          {
            "kind": "pollen",
            "x": 1740,
            "y": 1049,
            "vx": 8.46,
            "vy": 7.98,
            "r": 2,
            "phase": 3.4
          },
          {
            "kind": "pollen",
            "x": 886,
            "y": 1318,
            "vx": -9.1,
            "vy": 3.19,
            "r": 2,
            "phase": 0.64
          },
          {
            "kind": "leaf",
            "x": 1692,
            "y": 1415,
            "vx": 11.51,
            "vy": 7.95,
            "r": 5,
            "phase": 1.56
          },
          {
            "kind": "pollen",
            "x": 1504,
            "y": 1042,
            "vx": -8.38,
            "vy": 5.44,
            "r": 2,
            "phase": 0.3
          },
          {
            "kind": "spark",
            "x": 2094,
            "y": 1458,
            "vx": 11.6,
            "vy": 2.56,
            "r": 2,
            "phase": 4.42
          },
          {
            "kind": "leaf",
            "x": 1841,
            "y": 986,
            "vx": -8.89,
            "vy": 3.21,
            "r": 5,
            "phase": 4.27
          },
          {
            "kind": "leaf",
            "x": 290,
            "y": 224,
            "vx": 10.33,
            "vy": 5.96,
            "r": 5,
            "phase": 2.09
          },
          {
            "kind": "pollen",
            "x": 2463,
            "y": 320,
            "vx": -9.64,
            "vy": 4.72,
            "r": 2,
            "phase": 0.09
          },
          {
            "kind": "pollen",
            "x": 318,
            "y": 1179,
            "vx": 8.02,
            "vy": 6.14,
            "r": 2,
            "phase": 0.05
          },
          {
            "kind": "leaf",
            "x": 2523,
            "y": 1177,
            "vx": -12.5,
            "vy": 7.68,
            "r": 5,
            "phase": 2.91
          },
          {
            "kind": "spark",
            "x": 288,
            "y": 2005,
            "vx": 7.85,
            "vy": 3.79,
            "r": 2,
            "phase": 4.32
          },
          {
            "kind": "pollen",
            "x": 2517,
            "y": 2002,
            "vx": -11.59,
            "vy": 2.74,
            "r": 2,
            "phase": 2.77
          },
          {
            "kind": "leaf",
            "x": 981,
            "y": 275,
            "vx": 9.18,
            "vy": 7.48,
            "r": 5,
            "phase": 2.74
          },
          {
            "kind": "pollen",
            "x": 1829,
            "y": 180,
            "vx": -6.29,
            "vy": 3.96,
            "r": 2,
            "phase": 0.75
          },
          {
            "kind": "pollen",
            "x": 995,
            "y": 2130,
            "vx": 11.85,
            "vy": 5.59,
            "r": 2,
            "phase": 2.12
          },
          {
            "kind": "spark",
            "x": 1859,
            "y": 2115,
            "vx": -5.38,
            "vy": 3.46,
            "r": 2,
            "phase": 5.95
          },
          {
            "kind": "pollen",
            "x": 1696,
            "y": 1202,
            "vx": 8.46,
            "vy": 7.98,
            "r": 2,
            "phase": 1.25
          },
          {
            "kind": "pollen",
            "x": 1112,
            "y": 1157,
            "vx": -9.1,
            "vy": 3.19,
            "r": 2,
            "phase": 0.09
          }
        ]
      },
      "layers": {
        "ground": {
          "art": "assets/ch3/bamboo_ground.webp"
        },
        "elevation": {
          "art": "assets/ch3/bamboo_elevation.webp"
        },
        "canopy": {
          "art": "assets/ch3/bamboo_canopy.webp"
        },
        "atmosphere": {
          "art": "assets/ch3/bamboo_mist.webp"
        },
        "props": [
          {
            "id": "camp_crate_a",
            "kind": "crate",
            "sprite": "assets/ch3/crate.webp",
            "x": 1288,
            "y": 1096,
            "w": 44,
            "h": 42,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "camp_crate_b",
            "kind": "crate",
            "sprite": "assets/ch3/crate.webp",
            "x": 1298,
            "y": 1276,
            "w": 44,
            "h": 42,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "camp_crate_c",
            "kind": "crate",
            "sprite": "assets/ch3/crate.webp",
            "x": 1264,
            "y": 1334,
            "w": 44,
            "h": 42,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "terrace_wayside",
            "kind": "wayside",
            "sprite": "assets/ch3/wayside.webp",
            "x": 788,
            "y": 736,
            "w": 78,
            "h": 96,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "terrace_lantern",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 888,
            "y": 746,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "terrace_torii",
            "kind": "torii",
            "sprite": "assets/ch3/torii.webp",
            "x": 908,
            "y": 826,
            "w": 108,
            "h": 170,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_camp",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1308,
            "y": 1036,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "sign_camp",
            "kind": "sign",
            "sprite": "assets/ch3/trail_sign.webp",
            "x": 1588,
            "y": 1276,
            "w": 42,
            "h": 74,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_hero",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_tall.webp",
            "x": 1228,
            "y": 976,
            "w": 70,
            "h": 240,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_hero_r",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1548,
            "y": 856,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_0",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2010,
            "y": 683,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_1",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 662,
            "y": 1006,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "bamboo_clump_2",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1115,
            "y": 1348,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_3",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 714,
            "y": 650,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "bamboo_clump_4",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1961,
            "y": 893,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_5",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1113,
            "y": 794,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "bamboo_clump_6",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1505,
            "y": 1403,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_7",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 965,
            "y": 945,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "bamboo_clump_8",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1219,
            "y": 769,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_9",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2072,
            "y": 1345,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "bamboo_clump_10",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1913,
            "y": 1121,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_11",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2066,
            "y": 965,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "bamboo_clump_12",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 700,
            "y": 1354,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_13",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1230,
            "y": 1238,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "bamboo_clump_14",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1624,
            "y": 629,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_15",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1225,
            "y": 1428,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "bamboo_clump_16",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1667,
            "y": 1467,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_17",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1922,
            "y": 1349,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "boulder_0",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 854,
            "y": 1581,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_1",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1935,
            "y": 1088,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_2",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1621,
            "y": 839,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_3",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 663,
            "y": 805,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_0",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1271,
            "y": 1608,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_2",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1509,
            "y": 1448,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_0",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1358,
            "y": 1482,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_1",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1408,
            "y": 1322,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_6",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1548,
            "y": 1288,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_8",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1293,
            "y": 1145,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_2",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1408,
            "y": 1182,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_10",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1548,
            "y": 1008,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_3",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1408,
            "y": 1042,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_12",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1290,
            "y": 921,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_14",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1514,
            "y": 825,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_4",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1358,
            "y": 862,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_16",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1271,
            "y": 708,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_5",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1358,
            "y": 672,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_0",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1450,
            "y": 1536,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_1",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1474,
            "y": 1366,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_2",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1486,
            "y": 1136,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_3",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1471,
            "y": 966,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "grate_4",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1450,
            "y": 766,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "x4_bamboo_1",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2019,
            "y": 185,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_2",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 235,
            "y": 1808,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_3",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 214,
            "y": 182,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_4",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 105,
            "y": 135,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_5",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 303,
            "y": 1449,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_6",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 443,
            "y": 772,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_7",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2525,
            "y": 323,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_8",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2419,
            "y": 286,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_9",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 75,
            "y": 969,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_10",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 131,
            "y": 1587,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_11",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 245,
            "y": 1673,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_12",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 447,
            "y": 554,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_13",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 181,
            "y": 1343,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_14",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 220,
            "y": 960,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_15",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 202,
            "y": 820,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_16",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2473,
            "y": 580,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_17",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2271,
            "y": 530,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_18",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2380,
            "y": 1782,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_19",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 230,
            "y": 1125,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_20",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 665,
            "y": 1975,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_21",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2285,
            "y": 83,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_22",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 515,
            "y": 1869,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_23",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 407,
            "y": 1848,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_24",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2577,
            "y": 1071,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_25",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2388,
            "y": 904,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_26",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 847,
            "y": 298,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_27",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2186,
            "y": 288,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_28",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 82,
            "y": 1293,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_29",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1687,
            "y": 189,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_30",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 396,
            "y": 1026,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_31",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2562,
            "y": 758,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_32",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2397,
            "y": 1522,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_33",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 482,
            "y": 1601,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_34",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2258,
            "y": 1440,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_35",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 65,
            "y": 1120,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_36",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2249,
            "y": 781,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_37",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2184,
            "y": 1881,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_38",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2282,
            "y": 1874,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_39",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 233,
            "y": 528,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_40",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 872,
            "y": 1940,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_41",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 969,
            "y": 1963,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_42",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2278,
            "y": 1082,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_43",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 770,
            "y": 1984,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_44",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2427,
            "y": 777,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_45",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 446,
            "y": 905,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_46",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2564,
            "y": 1369,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_47",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2538,
            "y": 1757,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_48",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2650,
            "y": 1715,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_49",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2301,
            "y": 419,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_50",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2610,
            "y": 50,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_51",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 294,
            "y": 641,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_52",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 386,
            "y": 1233,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_53",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2442,
            "y": 1055,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_54",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1654,
            "y": 50,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_55",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2424,
            "y": 410,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_56",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 248,
            "y": 302,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_57",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2524,
            "y": 1928,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_58",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 91,
            "y": 1706,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_59",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2370,
            "y": 611,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_60",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2259,
            "y": 659,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_61",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 486,
            "y": 63,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_62",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2484,
            "y": 1258,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_63",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 648,
            "y": 254,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_64",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2287,
            "y": 309,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_65",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 395,
            "y": 315,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_66",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2562,
            "y": 1571,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_67",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1800,
            "y": 195,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_68",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2409,
            "y": 1385,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_69",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2450,
            "y": 1637,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_70",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2262,
            "y": 1699,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_71",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 454,
            "y": 1349,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_72",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 111,
            "y": 615,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_73",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2585,
            "y": 937,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_74",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2593,
            "y": 443,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_75",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 77,
            "y": 1436,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_76",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 77,
            "y": 408,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_77",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 464,
            "y": 1464,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_78",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 330,
            "y": 425,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_79",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1801,
            "y": 65,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_bamboo_80",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 2577,
            "y": 178,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_81",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2336,
            "y": 1127,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_82",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 897,
            "y": 2180,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_83",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 670,
            "y": 1971,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_84",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 277,
            "y": 171,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_85",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 74,
            "y": 438,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_86",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1952,
            "y": 131,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_87",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1158,
            "y": 168,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_88",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1110,
            "y": 86,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_89",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 300,
            "y": 2071,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_90",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 356,
            "y": 1070,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_91",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 803,
            "y": 330,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_92",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2659,
            "y": 674,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_93",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2667,
            "y": 1286,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_94",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 203,
            "y": 1329,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_95",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 211,
            "y": 1384,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_96",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1952,
            "y": 231,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_lantern_97",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 860,
            "y": 150,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          }
        ],
        "colliders": [
          {
            "id": "cliff_w",
            "x": 0,
            "y": 0,
            "w": 36,
            "h": 2304,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_e",
            "x": 2780,
            "y": 0,
            "w": 36,
            "h": 2304,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_n_w",
            "x": 0,
            "y": 0,
            "w": 1308,
            "h": 36,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_n_e",
            "x": 1508,
            "y": 0,
            "w": 1308,
            "h": 36,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_s_w",
            "x": 0,
            "y": 2268,
            "w": 1308,
            "h": 36,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_s_e",
            "x": 1508,
            "y": 2268,
            "w": 1308,
            "h": 36,
            "solid": true,
            "kind": "cliff"
          }
        ],
        "transitions": [
          {
            "id": "north",
            "to": "summit_shrine",
            "x": 1308,
            "y": 0,
            "w": 200,
            "h": 88,
            "spawn": {
              "x": 1408,
              "y": 2128
            }
          },
          {
            "id": "south",
            "to": "cedar_switchbacks",
            "x": 1308,
            "y": 2216,
            "w": 200,
            "h": 88,
            "spawn": {
              "x": 1408,
              "y": 176
            }
          }
        ]
      },
      "bikeLanes": [
        {
          "id": "service_road",
          "kind": "paved",
          "name": "Service road",
          "width": 176,
          "points": [
            [
              1408,
              2244
            ],
            [
              1407,
              2235
            ],
            [
              1404,
              2226
            ],
            [
              1401,
              2218
            ],
            [
              1397,
              2209
            ],
            [
              1393,
              2200
            ],
            [
              1389,
              2191
            ],
            [
              1385,
              2182
            ],
            [
              1381,
              2173
            ],
            [
              1377,
              2165
            ],
            [
              1373,
              2156
            ],
            [
              1370,
              2147
            ],
            [
              1367,
              2138
            ],
            [
              1364,
              2129
            ],
            [
              1362,
              2121
            ],
            [
              1361,
              2112
            ],
            [
              1360,
              2103
            ],
            [
              1360,
              2094
            ],
            [
              1360,
              2085
            ],
            [
              1362,
              2077
            ],
            [
              1364,
              2068
            ],
            [
              1366,
              2059
            ],
            [
              1369,
              2050
            ],
            [
              1373,
              2041
            ],
            [
              1378,
              2032
            ],
            [
              1383,
              2024
            ],
            [
              1388,
              2015
            ],
            [
              1393,
              2006
            ],
            [
              1399,
              1997
            ],
            [
              1405,
              1988
            ],
            [
              1411,
              1980
            ],
            [
              1417,
              1971
            ],
            [
              1423,
              1962
            ],
            [
              1428,
              1953
            ],
            [
              1433,
              1944
            ],
            [
              1438,
              1936
            ],
            [
              1443,
              1927
            ],
            [
              1447,
              1918
            ],
            [
              1450,
              1909
            ],
            [
              1452,
              1900
            ],
            [
              1454,
              1891
            ],
            [
              1456,
              1883
            ],
            [
              1456,
              1874
            ],
            [
              1456,
              1865
            ],
            [
              1455,
              1856
            ],
            [
              1454,
              1847
            ],
            [
              1452,
              1839
            ],
            [
              1449,
              1830
            ],
            [
              1446,
              1821
            ],
            [
              1443,
              1812
            ],
            [
              1439,
              1803
            ],
            [
              1435,
              1795
            ],
            [
              1431,
              1786
            ],
            [
              1427,
              1777
            ],
            [
              1423,
              1768
            ],
            [
              1419,
              1759
            ],
            [
              1415,
              1750
            ],
            [
              1412,
              1742
            ],
            [
              1409,
              1733
            ],
            [
              1408,
              1724
            ],
            [
              1408,
              1690
            ],
            [
              1408,
              1656
            ],
            [
              1408,
              1630
            ],
            [
              1408,
              1605
            ],
            [
              1408,
              1579
            ],
            [
              1408,
              1553
            ],
            [
              1408,
              1527
            ],
            [
              1408,
              1502
            ],
            [
              1408,
              1476
            ],
            [
              1414,
              1449
            ],
            [
              1420,
              1423
            ],
            [
              1426,
              1396
            ],
            [
              1432,
              1369
            ],
            [
              1438,
              1343
            ],
            [
              1444,
              1316
            ],
            [
              1444,
              1291
            ],
            [
              1444,
              1265
            ],
            [
              1444,
              1240
            ],
            [
              1444,
              1214
            ],
            [
              1444,
              1189
            ],
            [
              1444,
              1163
            ],
            [
              1444,
              1138
            ],
            [
              1444,
              1112
            ],
            [
              1444,
              1087
            ],
            [
              1444,
              1061
            ],
            [
              1444,
              1036
            ],
            [
              1439,
              1010
            ],
            [
              1434,
              985
            ],
            [
              1429,
              959
            ],
            [
              1423,
              933
            ],
            [
              1418,
              907
            ],
            [
              1413,
              882
            ],
            [
              1408,
              856
            ],
            [
              1408,
              830
            ],
            [
              1408,
              804
            ],
            [
              1408,
              778
            ],
            [
              1408,
              752
            ],
            [
              1408,
              726
            ],
            [
              1408,
              700
            ],
            [
              1408,
              674
            ],
            [
              1408,
              648
            ],
            [
              1409,
              622
            ],
            [
              1409,
              597
            ],
            [
              1410,
              571
            ],
            [
              1412,
              562
            ],
            [
              1416,
              554
            ],
            [
              1420,
              545
            ],
            [
              1425,
              536
            ],
            [
              1429,
              527
            ],
            [
              1434,
              518
            ],
            [
              1439,
              509
            ],
            [
              1444,
              501
            ],
            [
              1448,
              492
            ],
            [
              1452,
              483
            ],
            [
              1455,
              474
            ],
            [
              1458,
              465
            ],
            [
              1461,
              457
            ],
            [
              1462,
              448
            ],
            [
              1463,
              439
            ],
            [
              1463,
              430
            ],
            [
              1462,
              421
            ],
            [
              1461,
              413
            ],
            [
              1459,
              404
            ],
            [
              1456,
              395
            ],
            [
              1452,
              386
            ],
            [
              1448,
              377
            ],
            [
              1443,
              368
            ],
            [
              1437,
              360
            ],
            [
              1431,
              351
            ],
            [
              1425,
              342
            ],
            [
              1418,
              333
            ],
            [
              1411,
              324
            ],
            [
              1405,
              316
            ],
            [
              1398,
              307
            ],
            [
              1391,
              298
            ],
            [
              1385,
              289
            ],
            [
              1379,
              280
            ],
            [
              1373,
              272
            ],
            [
              1368,
              263
            ],
            [
              1364,
              254
            ],
            [
              1360,
              245
            ],
            [
              1357,
              236
            ],
            [
              1355,
              227
            ],
            [
              1354,
              219
            ],
            [
              1353,
              210
            ],
            [
              1353,
              201
            ],
            [
              1354,
              192
            ],
            [
              1355,
              183
            ],
            [
              1358,
              175
            ],
            [
              1361,
              166
            ],
            [
              1364,
              157
            ],
            [
              1368,
              148
            ],
            [
              1372,
              139
            ],
            [
              1377,
              131
            ],
            [
              1382,
              122
            ],
            [
              1387,
              113
            ],
            [
              1391,
              104
            ],
            [
              1396,
              95
            ],
            [
              1400,
              86
            ],
            [
              1404,
              78
            ],
            [
              1406,
              69
            ],
            [
              1408,
              60
            ]
          ]
        },
        {
          "id": "service_spur",
          "kind": "paved",
          "name": "Service spur",
          "width": 160,
          "points": [
            [
              1444,
              1216
            ],
            [
              1469,
              1215
            ],
            [
              1495,
              1213
            ],
            [
              1520,
              1212
            ],
            [
              1545,
              1210
            ],
            [
              1571,
              1209
            ],
            [
              1596,
              1208
            ],
            [
              1621,
              1206
            ],
            [
              1647,
              1205
            ],
            [
              1672,
              1203
            ],
            [
              1697,
              1202
            ],
            [
              1723,
              1201
            ],
            [
              1748,
              1199
            ],
            [
              1755,
              1199
            ],
            [
              1762,
              1198
            ],
            [
              1768,
              1196
            ],
            [
              1774,
              1194
            ],
            [
              1780,
              1192
            ],
            [
              1785,
              1189
            ],
            [
              1789,
              1186
            ],
            [
              1793,
              1182
            ],
            [
              1797,
              1178
            ],
            [
              1800,
              1173
            ],
            [
              1802,
              1168
            ],
            [
              1804,
              1162
            ],
            [
              1806,
              1157
            ],
            [
              1807,
              1150
            ],
            [
              1808,
              1143
            ],
            [
              1808,
              1136
            ],
            [
              1808,
              1106
            ],
            [
              1808,
              1076
            ],
            [
              1808,
              1046
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "torii_camp_park",
          "kind": "torii",
          "name": "Torii bike park",
          "x": 1628,
          "y": 1256,
          "w": 120,
          "h": 72
        }
      ],
      "paths": [
        {
          "id": "stealth_trail",
          "kind": "shrine",
          "name": "stealth trail",
          "footOnly": true,
          "width": 64,
          "points": [
            [
              1028,
              1556
            ],
            [
              908,
              1376
            ],
            [
              848,
              1136
            ],
            [
              838,
              876
            ]
          ]
        }
      ]
    },
    {
      "id": "summit_shrine",
      "name": "Summit Ridge and Great Shrine",
      "biome": "mountain_forest",
      "description": "Lantern-lit mossy stone stairs climb to the great shrine courtyard. Ancient cedars stand guard, and the southern cliff looks out toward Kitsune Bay.",
      "bounds": {
        "x": 0,
        "y": 0,
        "w": 2816,
        "h": 2304
      },
      "stand": {
        "x": 1408,
        "y": 1196
      },
      "lights": [
        {
          "id": "stair_l1",
          "x": 1298,
          "y": 1096,
          "r": 110,
          "strength": 0.46
        },
        {
          "id": "stair_r1",
          "x": 1538,
          "y": 1096,
          "r": 110,
          "strength": 0.46
        },
        {
          "id": "stair_l2",
          "x": 1298,
          "y": 1276,
          "r": 100,
          "strength": 0.4
        },
        {
          "id": "stair_r2",
          "x": 1538,
          "y": 1276,
          "r": 100,
          "strength": 0.4
        },
        {
          "id": "shrine_glow",
          "x": 1408,
          "y": 856,
          "r": 150,
          "strength": 0.34
        },
        {
          "id": "x4_light_0",
          "x": 1700,
          "y": 2010,
          "r": 120,
          "strength": 0.4
        },
        {
          "id": "x4_light_1",
          "x": 2240,
          "y": 2030,
          "r": 120,
          "strength": 0.4
        },
        {
          "id": "x4_light_2",
          "x": 360,
          "y": 1050,
          "r": 100,
          "strength": 0.4
        },
        {
          "id": "x4_light_3",
          "x": 520,
          "y": 1030,
          "r": 100,
          "strength": 0.4
        }
      ],
      "atmosphereMotion": {
        "disableOnLowTier": true,
        "maxMotes": 30,
        "mistPxPerSec": 12,
        "mistAlpha": 0.2,
        "mist": "assets/ch3/mist_wisp.webp",
        "motes": [
          {
            "kind": "leaf",
            "x": 1257,
            "y": 1440,
            "vx": 9.48,
            "vy": 3.4,
            "r": 5,
            "phase": 0.99
          },
          {
            "kind": "pollen",
            "x": 1429,
            "y": 1150,
            "vx": -11.71,
            "vy": 4.7,
            "r": 2,
            "phase": 4.22
          },
          {
            "kind": "pollen",
            "x": 1320,
            "y": 850,
            "vx": 13.75,
            "vy": 4.84,
            "r": 2,
            "phase": 5.13
          },
          {
            "kind": "leaf",
            "x": 1240,
            "y": 1336,
            "vx": -12.03,
            "vy": 4.3,
            "r": 5,
            "phase": 0.69
          },
          {
            "kind": "spark",
            "x": 1247,
            "y": 1116,
            "vx": 7.98,
            "vy": 4.39,
            "r": 2,
            "phase": 6.15
          },
          {
            "kind": "pollen",
            "x": 1324,
            "y": 998,
            "vx": -12.04,
            "vy": 3.0,
            "r": 2,
            "phase": 3.68
          },
          {
            "kind": "leaf",
            "x": 1480,
            "y": 993,
            "vx": 7.18,
            "vy": 4.36,
            "r": 5,
            "phase": 5.79
          },
          {
            "kind": "pollen",
            "x": 921,
            "y": 1232,
            "vx": -9.66,
            "vy": 6.82,
            "r": 2,
            "phase": 3.12
          },
          {
            "kind": "pollen",
            "x": 1201,
            "y": 752,
            "vx": 6.18,
            "vy": 6.31,
            "r": 2,
            "phase": 2.89
          },
          {
            "kind": "spark",
            "x": 1870,
            "y": 851,
            "vx": -13.7,
            "vy": 3.62,
            "r": 2,
            "phase": 4.85
          },
          {
            "kind": "pollen",
            "x": 1070,
            "y": 962,
            "vx": 11.72,
            "vy": 5.16,
            "r": 2,
            "phase": 0.23
          },
          {
            "kind": "pollen",
            "x": 815,
            "y": 1371,
            "vx": -7.63,
            "vy": 4.61,
            "r": 2,
            "phase": 4.43
          },
          {
            "kind": "leaf",
            "x": 2035,
            "y": 1663,
            "vx": 9.02,
            "vy": 6.03,
            "r": 5,
            "phase": 3.01
          },
          {
            "kind": "pollen",
            "x": 1827,
            "y": 1323,
            "vx": -6.43,
            "vy": 7.96,
            "r": 2,
            "phase": 0.89
          },
          {
            "kind": "spark",
            "x": 793,
            "y": 1324,
            "vx": 5.59,
            "vy": 2.52,
            "r": 2,
            "phase": 5.42
          },
          {
            "kind": "leaf",
            "x": 1435,
            "y": 1409,
            "vx": -5.87,
            "vy": 3.69,
            "r": 5,
            "phase": 0.44
          },
          {
            "kind": "leaf",
            "x": 266,
            "y": 291,
            "vx": 9.48,
            "vy": 3.4,
            "r": 5,
            "phase": 0.58
          },
          {
            "kind": "pollen",
            "x": 2524,
            "y": 313,
            "vx": -11.71,
            "vy": 4.7,
            "r": 2,
            "phase": 3.68
          },
          {
            "kind": "pollen",
            "x": 301,
            "y": 1203,
            "vx": 13.75,
            "vy": 4.84,
            "r": 2,
            "phase": 2.23
          },
          {
            "kind": "leaf",
            "x": 2537,
            "y": 1163,
            "vx": -12.03,
            "vy": 4.3,
            "r": 5,
            "phase": 5.58
          },
          {
            "kind": "spark",
            "x": 364,
            "y": 2029,
            "vx": 7.98,
            "vy": 4.39,
            "r": 2,
            "phase": 1.66
          },
          {
            "kind": "pollen",
            "x": 2474,
            "y": 2027,
            "vx": -12.04,
            "vy": 3.0,
            "r": 2,
            "phase": 0.47
          },
          {
            "kind": "leaf",
            "x": 1033,
            "y": 208,
            "vx": 7.18,
            "vy": 4.36,
            "r": 5,
            "phase": 0.26
          },
          {
            "kind": "pollen",
            "x": 1876,
            "y": 241,
            "vx": -9.66,
            "vy": 6.82,
            "r": 2,
            "phase": 5.98
          },
          {
            "kind": "pollen",
            "x": 998,
            "y": 2068,
            "vx": 6.18,
            "vy": 6.31,
            "r": 2,
            "phase": 2.34
          },
          {
            "kind": "spark",
            "x": 1943,
            "y": 2013,
            "vx": -13.7,
            "vy": 3.62,
            "r": 2,
            "phase": 0.83
          },
          {
            "kind": "pollen",
            "x": 1738,
            "y": 1157,
            "vx": 11.72,
            "vy": 5.16,
            "r": 2,
            "phase": 1.13
          },
          {
            "kind": "pollen",
            "x": 1176,
            "y": 1049,
            "vx": -7.63,
            "vy": 4.61,
            "r": 2,
            "phase": 0.16
          }
        ]
      },
      "layers": {
        "ground": {
          "art": "assets/ch3/summit_ground.webp"
        },
        "elevation": {
          "art": "assets/ch3/summit_elevation.webp"
        },
        "canopy": {
          "art": "assets/ch3/summit_canopy.webp"
        },
        "atmosphere": {
          "art": "assets/ch3/summit_mist.webp"
        },
        "props": [
          {
            "id": "grand_torii",
            "kind": "torii",
            "sprite": "assets/ch3/torii_grand.webp",
            "x": 1328,
            "y": 744,
            "w": 160,
            "h": 230,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stair_torii",
            "kind": "torii",
            "sprite": "assets/ch3/torii.webp",
            "x": 1598,
            "y": 1216,
            "w": 108,
            "h": 180,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_l1",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 1248,
            "y": 1046,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_r1",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 1520,
            "y": 1046,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_l2",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 1248,
            "y": 1236,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_r2",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 1520,
            "y": 1236,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_guard_l",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1078,
            "y": 936,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_guard_r",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 1648,
            "y": 956,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_view_a",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 688,
            "y": 1602,
            "w": 120,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_view_b",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 828,
            "y": 1602,
            "w": 120,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_view_c",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 968,
            "y": 1602,
            "w": 120,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_view_d",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 1108,
            "y": 1602,
            "w": 120,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_summit",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1228,
            "y": 1436,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "sign_summit",
            "kind": "sign",
            "sprite": "assets/ch3/trail_sign.webp",
            "x": 1568,
            "y": 1376,
            "w": 42,
            "h": 74,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_court",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1208,
            "y": 876,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_0",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 687,
            "y": 1176,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_1",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1004,
            "y": 711,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "cedar_tall_2",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1480,
            "y": 699,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_3",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 899,
            "y": 979,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "cedar_tall_4",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 661,
            "y": 925,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_5",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1100,
            "y": 1167,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "cedar_tall_6",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1956,
            "y": 1305,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_7",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1719,
            "y": 814,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "boulder_0",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 898,
            "y": 1245,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_1",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 652,
            "y": 1469,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_2",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1506,
            "y": 1564,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_3",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 706,
            "y": 1255,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_0",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1271,
            "y": 1608,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_2",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1509,
            "y": 1408,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_0",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1358,
            "y": 1442,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_0",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1450,
            "y": 1526,
            "w": 36,
            "h": 18,
            "contactShadow": false,
            "solid": false,
            "depth": 586
          },
          {
            "id": "x4_cedar_1",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 222,
            "y": 1426,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_2",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2349,
            "y": 446,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_3",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1070,
            "y": 1983,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_4",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 303,
            "y": 1853,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_5",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 671,
            "y": 124,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_6",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1775,
            "y": 219,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_7",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 215,
            "y": 799,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_8",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2289,
            "y": 1013,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_9",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 223,
            "y": 260,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_10",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2603,
            "y": 566,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_11",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2481,
            "y": 1385,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_12",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2615,
            "y": 1832,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_13",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1330,
            "y": 137,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_14",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2263,
            "y": 749,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_15",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 965,
            "y": 1801,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_16",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 274,
            "y": 1130,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_17",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 244,
            "y": 1670,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_18",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2370,
            "y": 137,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_19",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 497,
            "y": 200,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_20",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 171,
            "y": 104,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_21",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2440,
            "y": 723,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_22",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 979,
            "y": 141,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_23",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2520,
            "y": 1112,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_24",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2268,
            "y": 1179,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_25",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2359,
            "y": 1533,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_26",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 107,
            "y": 1921,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_27",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2581,
            "y": 1664,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_28",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2392,
            "y": 1688,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_29",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 345,
            "y": 67,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_30",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 77,
            "y": 453,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_31",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2444,
            "y": 881,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_32",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 743,
            "y": 1959,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_33",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2424,
            "y": 1871,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_34",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2543,
            "y": 286,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_35",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2270,
            "y": 602,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_36",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2588,
            "y": 142,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_37",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 310,
            "y": 1321,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_38",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1976,
            "y": 158,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_39",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2164,
            "y": 266,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_40",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 75,
            "y": 811,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_41",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 1180,
            "y": 168,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_42",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1795,
            "y": 87,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_43",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1119,
            "y": 1837,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_44",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 79,
            "y": 623,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_45",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 299,
            "y": 1029,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_46",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 52,
            "y": 1643,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_47",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 625,
            "y": 1808,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_48",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1541,
            "y": 256,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_49",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1543,
            "y": 84,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_50",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2249,
            "y": 1372,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_51",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 86,
            "y": 1007,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_52",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2615,
            "y": 881,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_53",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 789,
            "y": 260,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_54",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 69,
            "y": 1194,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_55",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2405,
            "y": 340,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_56",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 58,
            "y": 1337,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_57",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 412,
            "y": 1501,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_58",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2585,
            "y": 1522,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_59",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 427,
            "y": 1669,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_60",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2189,
            "y": 91,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_61",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 550,
            "y": 1973,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_62",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 2615,
            "y": 1360,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_63",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 875,
            "y": 1955,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_64",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 840,
            "y": 146,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_slim_65",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 447,
            "y": 1383,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_66",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 2440,
            "y": 579,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_cedar_67",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 59,
            "y": 210,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_68",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 485,
            "y": 110,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_69",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1874,
            "y": 2106,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_70",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1549,
            "y": 64,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_71",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1183,
            "y": 157,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_72",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 100,
            "y": 1257,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_73",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2376,
            "y": 157,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_74",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 196,
            "y": 863,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_75",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1970,
            "y": 2102,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_76",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 278,
            "y": 2144,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_77",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1879,
            "y": 65,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_78",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1743,
            "y": 2164,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_79",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 424,
            "y": 60,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_80",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 2248,
            "y": 994,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_81",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1068,
            "y": 1852,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_82",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1091,
            "y": 1790,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_boulder_83",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 686,
            "y": 162,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_jizo_84",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 1514,
            "y": 139,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_east_lookout_3",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 2130,
            "y": 2000,
            "w": 120,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_wayside_86",
            "kind": "wayside",
            "sprite": "assets/ch3/wayside.webp",
            "x": 2300,
            "y": 2060,
            "w": 78,
            "h": 96,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "x4_jizo_87",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 440,
            "y": 1260,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          }
        ],
        "colliders": [
          {
            "x": 648,
            "y": 1664,
            "w": 640,
            "h": 64,
            "id": "overlook_drop",
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_w",
            "x": 0,
            "y": 0,
            "w": 36,
            "h": 2304,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_e",
            "x": 2780,
            "y": 0,
            "w": 36,
            "h": 2304,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_n",
            "x": 0,
            "y": 0,
            "w": 2816,
            "h": 40,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_s_w",
            "x": 0,
            "y": 2268,
            "w": 1308,
            "h": 36,
            "solid": true,
            "kind": "cliff"
          },
          {
            "id": "cliff_s_e",
            "x": 1508,
            "y": 2268,
            "w": 1308,
            "h": 36,
            "solid": true,
            "kind": "cliff"
          }
        ],
        "transitions": [
          {
            "id": "south",
            "to": "bamboo_camp",
            "x": 1308,
            "y": 2216,
            "w": 200,
            "h": 88,
            "spawn": {
              "x": 1408,
              "y": 176
            }
          }
        ]
      },
      "bikeLanes": [
        {
          "id": "ridge_road",
          "kind": "paved",
          "name": "Ridge road",
          "width": 176,
          "points": [
            [
              1408,
              2244
            ],
            [
              1408,
              2219
            ],
            [
              1408,
              2194
            ],
            [
              1408,
              2170
            ],
            [
              1408,
              2145
            ],
            [
              1408,
              2120
            ],
            [
              1408,
              2095
            ],
            [
              1408,
              2071
            ],
            [
              1408,
              2046
            ],
            [
              1408,
              2021
            ],
            [
              1408,
              1996
            ],
            [
              1408,
              1972
            ],
            [
              1408,
              1947
            ],
            [
              1408,
              1922
            ],
            [
              1408,
              1897
            ],
            [
              1408,
              1873
            ],
            [
              1408,
              1848
            ],
            [
              1408,
              1823
            ],
            [
              1408,
              1798
            ],
            [
              1408,
              1774
            ],
            [
              1408,
              1749
            ],
            [
              1408,
              1724
            ],
            [
              1408,
              1690
            ],
            [
              1408,
              1656
            ],
            [
              1408,
              1632
            ],
            [
              1408,
              1607
            ],
            [
              1408,
              1583
            ],
            [
              1408,
              1558
            ],
            [
              1408,
              1534
            ],
            [
              1408,
              1509
            ],
            [
              1408,
              1485
            ],
            [
              1408,
              1460
            ],
            [
              1408,
              1436
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "torii_summit_park",
          "kind": "torii",
          "name": "Torii bike park",
          "x": 1588,
          "y": 1436,
          "w": 130,
          "h": 76
        }
      ],
      "paths": [
        {
          "id": "summit_stairs",
          "kind": "shrine",
          "name": "summit stairs",
          "footOnly": true,
          "width": 72,
          "points": [
            [
              1408,
              1426
            ],
            [
              1408,
              1026
            ]
          ]
        },
        {
          "id": "overlook_spur",
          "kind": "trail",
          "name": "overlook spur",
          "footOnly": true,
          "width": 64,
          "points": [
            [
              1408,
              1566
            ],
            [
              1168,
              1566
            ],
            [
              948,
              1536
            ]
          ]
        }
      ]
    }
  ],
  "ryoRenderHeight": 54,
  "expanded4x": {
    "w": 2816,
    "h": 2304,
    "coreOffset": [
      608,
      576
    ],
    "coreSize": [
      1600,
      1152
    ]
  }
};
