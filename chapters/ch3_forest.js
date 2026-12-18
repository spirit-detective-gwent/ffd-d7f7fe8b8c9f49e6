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
    "x": 800,
    "y": 700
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
        "w": 1600,
        "h": 1152
      },
      "stand": {
        "x": 800,
        "y": 700
      },
      "lights": [
        {
          "id": "tea_lantern_l",
          "x": 940,
          "y": 460,
          "r": 170,
          "strength": 0.72
        },
        {
          "id": "tea_lantern_r",
          "x": 1040,
          "y": 640,
          "r": 130,
          "strength": 0.48
        },
        {
          "id": "gate_lantern",
          "x": 660,
          "y": 500,
          "r": 120,
          "strength": 0.4
        }
      ],
      "atmosphereMotion": {
        "disableOnLowTier": true,
        "maxMotes": 18,
        "mistPxPerSec": 12,
        "mistAlpha": 0.2,
        "mist": "assets/ch3/mist_wisp.webp",
        "motes": [
          {
            "kind": "leaf",
            "x": 782,
            "y": 792,
            "vx": 10.27,
            "vy": 6.43,
            "r": 5,
            "phase": 0.34
          },
          {
            "kind": "pollen",
            "x": 942,
            "y": 437,
            "vx": -9.69,
            "vy": 2.74,
            "r": 2,
            "phase": 1.29
          },
          {
            "kind": "pollen",
            "x": 814,
            "y": 319,
            "vx": 7.16,
            "vy": 4.23,
            "r": 2,
            "phase": 1.8
          },
          {
            "kind": "leaf",
            "x": 728,
            "y": 918,
            "vx": -5.22,
            "vy": 5.39,
            "r": 5,
            "phase": 3.92
          },
          {
            "kind": "spark",
            "x": 760,
            "y": 728,
            "vx": 7.86,
            "vy": 7.92,
            "r": 2,
            "phase": 3.73
          },
          {
            "kind": "pollen",
            "x": 741,
            "y": 739,
            "vx": -5.58,
            "vy": 4.3,
            "r": 2,
            "phase": 1.5
          },
          {
            "kind": "leaf",
            "x": 965,
            "y": 967,
            "vx": 8.23,
            "vy": 3.41,
            "r": 5,
            "phase": 5.24
          },
          {
            "kind": "pollen",
            "x": 1245,
            "y": 249,
            "vx": -8.55,
            "vy": 7.48,
            "r": 2,
            "phase": 0.15
          },
          {
            "kind": "pollen",
            "x": 288,
            "y": 219,
            "vx": 9.49,
            "vy": 4.72,
            "r": 2,
            "phase": 6.03
          },
          {
            "kind": "spark",
            "x": 248,
            "y": 982,
            "vx": -10.83,
            "vy": 2.19,
            "r": 2,
            "phase": 1.15
          },
          {
            "kind": "pollen",
            "x": 154,
            "y": 633,
            "vx": 8.87,
            "vy": 7.79,
            "r": 2,
            "phase": 2.86
          },
          {
            "kind": "pollen",
            "x": 556,
            "y": 1041,
            "vx": -6.68,
            "vy": 7.11,
            "r": 2,
            "phase": 3.99
          },
          {
            "kind": "leaf",
            "x": 1383,
            "y": 949,
            "vx": 11.36,
            "vy": 5.74,
            "r": 5,
            "phase": 1.13
          },
          {
            "kind": "pollen",
            "x": 177,
            "y": 153,
            "vx": -5.56,
            "vy": 2.88,
            "r": 2,
            "phase": 1.42
          },
          {
            "kind": "spark",
            "x": 577,
            "y": 307,
            "vx": 6.94,
            "vy": 4.69,
            "r": 2,
            "phase": 4.03
          },
          {
            "kind": "leaf",
            "x": 948,
            "y": 955,
            "vx": -13.13,
            "vy": 3.07,
            "r": 5,
            "phase": 5.97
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
            "x": 612,
            "y": 500,
            "w": 108,
            "h": 200,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "tea_stall",
            "kind": "stall",
            "sprite": "assets/ch3/tea_stall.webp",
            "x": 878,
            "y": 490,
            "w": 120,
            "h": 146,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_tea",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 900,
            "y": 392,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_gate",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 636,
            "y": 400,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_hero",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 588,
            "y": 210,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bike_parked",
            "kind": "bike",
            "sprite": "assets/ch3/bike.webp",
            "x": 628,
            "y": 780,
            "w": 90,
            "h": 68,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_gate",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 640,
            "y": 830,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "sign_tea",
            "kind": "sign",
            "sprite": "assets/ch3/trail_sign.webp",
            "x": 1004,
            "y": 760,
            "w": 42,
            "h": 74,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_l",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 500,
            "y": 470,
            "w": 100,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_r",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 888,
            "y": 620,
            "w": 120,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "wayside_nw",
            "kind": "wayside",
            "sprite": "assets/ch3/wayside.webp",
            "x": 80,
            "y": 120,
            "w": 78,
            "h": 96,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_0",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1270,
            "y": 260,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_1",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 950,
            "y": 840,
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
            "x": 1322,
            "y": 600,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_3",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1004,
            "y": 278,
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
            "x": 325,
            "y": 73,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_5",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1311,
            "y": 34,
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
            "x": 1187,
            "y": 600,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_7",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 173,
            "y": 608,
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
            "x": 45,
            "y": 643,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_9",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 512,
            "y": 838,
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
            "x": 459,
            "y": 223,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_11",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 335,
            "y": 785,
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
            "x": 1300,
            "y": 917,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_1",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 268,
            "y": 584,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_2",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 462,
            "y": 871,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_3",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1381,
            "y": 913,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_0",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 674,
            "y": 1032,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_0",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 806,
            "y": 952,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_2",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 860,
            "y": 932,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_0",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 720,
            "y": 966,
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
            "x": 674,
            "y": 852,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_1",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 872,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_1",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 750,
            "y": 811,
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
            "x": 890,
            "y": 703,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_2",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 649,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_8",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 674,
            "y": 554,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_2",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 750,
            "y": 588,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_3",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 426,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_3",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 750,
            "y": 366,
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
            "x": 674,
            "y": 332,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_4",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 866,
            "y": 232,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_14",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 920,
            "y": 212,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_4",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 780,
            "y": 246,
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
            "x": 674,
            "y": 132,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_5",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 152,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_5",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 750,
            "y": 96,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          }
        ],
        "colliders": [
          {
            "x": 0,
            "y": 0,
            "w": 720,
            "h": 36,
            "id": "cliff_n_w",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 880,
            "y": 0,
            "w": 720,
            "h": 36,
            "id": "cliff_n_e",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 0,
            "y": 1112,
            "w": 1600,
            "h": 40,
            "id": "cliff_s",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 0,
            "y": 0,
            "w": 36,
            "h": 1152,
            "id": "cliff_w",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 1564,
            "y": 0,
            "w": 36,
            "h": 1152,
            "id": "cliff_e",
            "solid": true,
            "kind": "cliff"
          }
        ],
        "transitions": [
          {
            "id": "north",
            "to": "cedar_switchbacks",
            "x": 720,
            "y": 0,
            "w": 160,
            "h": 88,
            "spawn": {
              "x": 800,
              "y": 980
            }
          }
        ]
      },
      "bikeLanes": [
        {
          "id": "toge_approach",
          "kind": "paved",
          "name": "Toge",
          "width": 120,
          "points": [
            [
              800,
              1060
            ],
            [
              770,
              960
            ],
            [
              800,
              880
            ],
            [
              800,
              360
            ],
            [
              830,
              240
            ],
            [
              800,
              160
            ],
            [
              800,
              90
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "torii_pull_off",
          "kind": "torii",
          "name": "Torii bike park",
          "x": 470,
          "y": 690,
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
              520,
              760
            ],
            [
              420,
              600
            ],
            [
              300,
              420
            ],
            [
              230,
              240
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
        "w": 1600,
        "h": 1152
      },
      "stand": {
        "x": 800,
        "y": 568
      },
      "lights": [
        {
          "id": "wayside_lantern",
          "x": 140,
          "y": 1000,
          "r": 140,
          "strength": 0.55
        },
        {
          "id": "bridge_lantern_l",
          "x": 660,
          "y": 500,
          "r": 110,
          "strength": 0.4
        },
        {
          "id": "bridge_lantern_r",
          "x": 960,
          "y": 500,
          "r": 110,
          "strength": 0.4
        }
      ],
      "atmosphereMotion": {
        "disableOnLowTier": true,
        "maxMotes": 18,
        "mistPxPerSec": 12,
        "mistAlpha": 0.2,
        "mist": "assets/ch3/mist_wisp.webp",
        "motes": [
          {
            "kind": "leaf",
            "x": 634,
            "y": 632,
            "vx": 5.27,
            "vy": 6.83,
            "r": 5,
            "phase": 3.03
          },
          {
            "kind": "pollen",
            "x": 690,
            "y": 707,
            "vx": -12.02,
            "vy": 2.12,
            "r": 2,
            "phase": 1.18
          },
          {
            "kind": "pollen",
            "x": 823,
            "y": 509,
            "vx": 10.49,
            "vy": 4.2,
            "r": 2,
            "phase": 1.72
          },
          {
            "kind": "leaf",
            "x": 749,
            "y": 194,
            "vx": -8.85,
            "vy": 7.64,
            "r": 5,
            "phase": 0.19
          },
          {
            "kind": "spark",
            "x": 880,
            "y": 656,
            "vx": 6.84,
            "vy": 7.83,
            "r": 2,
            "phase": 5.0
          },
          {
            "kind": "pollen",
            "x": 779,
            "y": 347,
            "vx": -13.74,
            "vy": 3.87,
            "r": 2,
            "phase": 4.28
          },
          {
            "kind": "leaf",
            "x": 660,
            "y": 330,
            "vx": 7.63,
            "vy": 2.38,
            "r": 5,
            "phase": 1.82
          },
          {
            "kind": "pollen",
            "x": 985,
            "y": 483,
            "vx": -5.24,
            "vy": 2.07,
            "r": 2,
            "phase": 0.06
          },
          {
            "kind": "pollen",
            "x": 935,
            "y": 968,
            "vx": 8.73,
            "vy": 7.5,
            "r": 2,
            "phase": 2.97
          },
          {
            "kind": "spark",
            "x": 1220,
            "y": 636,
            "vx": -8.35,
            "vy": 6.68,
            "r": 2,
            "phase": 2.13
          },
          {
            "kind": "pollen",
            "x": 1412,
            "y": 893,
            "vx": 8.52,
            "vy": 2.76,
            "r": 2,
            "phase": 2.59
          },
          {
            "kind": "pollen",
            "x": 618,
            "y": 90,
            "vx": -8.49,
            "vy": 4.32,
            "r": 2,
            "phase": 4.39
          },
          {
            "kind": "leaf",
            "x": 800,
            "y": 1090,
            "vx": 6.4,
            "vy": 5.66,
            "r": 5,
            "phase": 5.19
          },
          {
            "kind": "pollen",
            "x": 996,
            "y": 763,
            "vx": -7.1,
            "vy": 4.52,
            "r": 2,
            "phase": 5.78
          },
          {
            "kind": "spark",
            "x": 1209,
            "y": 596,
            "vx": 11.08,
            "vy": 3.85,
            "r": 2,
            "phase": 4.91
          },
          {
            "kind": "leaf",
            "x": 269,
            "y": 640,
            "vx": -12.08,
            "vy": 3.68,
            "r": 5,
            "phase": 1.44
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
            "x": 692,
            "y": 520,
            "w": 220,
            "h": 58,
            "contactShadow": true,
            "walkable": true,
            "solid": false,
            "depth": 520
          },
          {
            "id": "rail_bridge_l",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 648,
            "y": 534,
            "w": 48,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_bridge_r",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 888,
            "y": 528,
            "w": 48,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pull_torii",
            "kind": "torii",
            "sprite": "assets/ch3/torii.webp",
            "x": 200,
            "y": 680,
            "w": 108,
            "h": 160,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "wayside",
            "kind": "wayside",
            "sprite": "assets/ch3/wayside.webp",
            "x": 48,
            "y": 1040,
            "w": 78,
            "h": 96,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_way",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 520,
            "y": 960,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_bridge",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 640,
            "y": 450,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_bank_l",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 600,
            "y": 640,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_trail",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 300,
            "y": 1000,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "sign_pass",
            "kind": "sign",
            "sprite": "assets/ch3/trail_sign.webp",
            "x": 480,
            "y": 860,
            "w": 42,
            "h": 74,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_bridge",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 980,
            "y": 430,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_0",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 566,
            "y": 528,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_1",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 438,
            "y": 548,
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
            "x": 1345,
            "y": 122,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_3",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1204,
            "y": 202,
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
            "x": 1312,
            "y": 392,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_5",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1092,
            "y": 391,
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
            "x": 105,
            "y": 187,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_7",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 65,
            "y": 615,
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
            "x": 943,
            "y": 109,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_9",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 283,
            "y": 418,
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
            "x": 1407,
            "y": 806,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_0",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 550,
            "y": 730,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_1",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1330,
            "y": 48,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_2",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 421,
            "y": 417,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_3",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 69,
            "y": 278,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_0",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 674,
            "y": 1032,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_0",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 982,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_0",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 750,
            "y": 996,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_1",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 989,
            "y": 968,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_1",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 980,
            "y": 976,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_2",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1219,
            "y": 948,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_2",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1210,
            "y": 956,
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
            "x": 1430,
            "y": 842,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_3",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1376,
            "y": 862,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_3",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1290,
            "y": 876,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_4",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1296,
            "y": 782,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_4",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 1133,
            "y": 789,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_5",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 1066,
            "y": 762,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_5",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 903,
            "y": 769,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_6",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 742,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_20",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 674,
            "y": 722,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_6",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 750,
            "y": 756,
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
            "x": 890,
            "y": 566,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_7",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 586,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_7",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 750,
            "y": 522,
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
            "x": 674,
            "y": 410,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_8",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 352,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_26",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 890,
            "y": 332,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_8",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 750,
            "y": 366,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_9",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 292,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_9",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 667,
            "y": 296,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_10",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 588,
            "y": 262,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_10",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 420,
            "y": 266,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_11",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 396,
            "y": 192,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_11",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 310,
            "y": 206,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_12",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 576,
            "y": 142,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_12",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 490,
            "y": 156,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_13",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 749,
            "y": 122,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_13",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 750,
            "y": 126,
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
            "x": 890,
            "y": 92,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_14",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 82,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          }
        ],
        "colliders": [
          {
            "x": 0,
            "y": 0,
            "w": 720,
            "h": 36,
            "id": "cliff_n_w",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 880,
            "y": 0,
            "w": 720,
            "h": 36,
            "id": "cliff_n_e",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 0,
            "y": 1116,
            "w": 720,
            "h": 36,
            "id": "cliff_s_w",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 880,
            "y": 1116,
            "w": 720,
            "h": 36,
            "id": "cliff_s_e",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 0,
            "y": 0,
            "w": 36,
            "h": 1152,
            "id": "cliff_w",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 1564,
            "y": 0,
            "w": 36,
            "h": 1152,
            "id": "cliff_e",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 0,
            "y": 508,
            "w": 680,
            "h": 100,
            "id": "creek_w",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 940,
            "y": 508,
            "w": 660,
            "h": 100,
            "id": "creek_e",
            "solid": true,
            "kind": "cliff"
          }
        ],
        "transitions": [
          {
            "id": "north",
            "to": "bamboo_camp",
            "x": 720,
            "y": 0,
            "w": 160,
            "h": 88,
            "spawn": {
              "x": 800,
              "y": 980
            }
          },
          {
            "id": "south",
            "to": "trailhead_teahouse",
            "x": 720,
            "y": 1064,
            "w": 160,
            "h": 88,
            "spawn": {
              "x": 800,
              "y": 160
            }
          }
        ]
      },
      "bikeLanes": [
        {
          "id": "toge_switchbacks",
          "kind": "paved",
          "name": "Toge switchbacks",
          "width": 120,
          "points": [
            [
              800,
              1060
            ],
            [
              800,
              990
            ],
            [
              1260,
              950
            ],
            [
              1340,
              870
            ],
            [
              1260,
              790
            ],
            [
              800,
              750
            ],
            [
              800,
              360
            ],
            [
              800,
              300
            ],
            [
              470,
              260
            ],
            [
              360,
              200
            ],
            [
              540,
              150
            ],
            [
              800,
              120
            ],
            [
              800,
              90
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "torii_switch_park",
          "kind": "torii",
          "name": "Torii bike park",
          "x": 400,
          "y": 800,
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
              360,
              860
            ],
            [
              250,
              930
            ],
            [
              160,
              1020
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
        "w": 1600,
        "h": 1152
      },
      "stand": {
        "x": 800,
        "y": 640
      },
      "lights": [
        {
          "id": "camp_lantern",
          "x": 760,
          "y": 560,
          "r": 140,
          "strength": 0.34
        },
        {
          "id": "shrine_lantern",
          "x": 250,
          "y": 230,
          "r": 120,
          "strength": 0.48
        },
        {
          "id": "spur_lantern",
          "x": 1080,
          "y": 560,
          "r": 90,
          "strength": 0.26
        }
      ],
      "atmosphereMotion": {
        "disableOnLowTier": true,
        "maxMotes": 18,
        "mistPxPerSec": 12,
        "mistAlpha": 0.2,
        "mist": "assets/ch3/mist_wisp.webp",
        "motes": [
          {
            "kind": "leaf",
            "x": 629,
            "y": 421,
            "vx": 10.33,
            "vy": 5.96,
            "r": 5,
            "phase": 5.08
          },
          {
            "kind": "pollen",
            "x": 839,
            "y": 404,
            "vx": -9.64,
            "vy": 4.72,
            "r": 2,
            "phase": 1.06
          },
          {
            "kind": "pollen",
            "x": 945,
            "y": 963,
            "vx": 8.02,
            "vy": 6.14,
            "r": 2,
            "phase": 4.29
          },
          {
            "kind": "leaf",
            "x": 742,
            "y": 793,
            "vx": -12.5,
            "vy": 7.68,
            "r": 5,
            "phase": 1.99
          },
          {
            "kind": "spark",
            "x": 982,
            "y": 711,
            "vx": 7.85,
            "vy": 3.79,
            "r": 2,
            "phase": 4.92
          },
          {
            "kind": "pollen",
            "x": 892,
            "y": 776,
            "vx": -11.59,
            "vy": 2.74,
            "r": 2,
            "phase": 6.0
          },
          {
            "kind": "leaf",
            "x": 128,
            "y": 708,
            "vx": 9.18,
            "vy": 7.48,
            "r": 5,
            "phase": 0.69
          },
          {
            "kind": "pollen",
            "x": 1462,
            "y": 370,
            "vx": -6.29,
            "vy": 3.96,
            "r": 2,
            "phase": 4.88
          },
          {
            "kind": "pollen",
            "x": 1333,
            "y": 214,
            "vx": 11.85,
            "vy": 5.59,
            "r": 2,
            "phase": 2.04
          },
          {
            "kind": "spark",
            "x": 197,
            "y": 936,
            "vx": -5.38,
            "vy": 3.46,
            "r": 2,
            "phase": 3.1
          },
          {
            "kind": "pollen",
            "x": 1132,
            "y": 473,
            "vx": 8.46,
            "vy": 7.98,
            "r": 2,
            "phase": 3.4
          },
          {
            "kind": "pollen",
            "x": 278,
            "y": 742,
            "vx": -9.1,
            "vy": 3.19,
            "r": 2,
            "phase": 0.64
          },
          {
            "kind": "leaf",
            "x": 1084,
            "y": 839,
            "vx": 11.51,
            "vy": 7.95,
            "r": 5,
            "phase": 1.56
          },
          {
            "kind": "pollen",
            "x": 896,
            "y": 466,
            "vx": -8.38,
            "vy": 5.44,
            "r": 2,
            "phase": 0.3
          },
          {
            "kind": "spark",
            "x": 1486,
            "y": 882,
            "vx": 11.6,
            "vy": 2.56,
            "r": 2,
            "phase": 4.42
          },
          {
            "kind": "leaf",
            "x": 1233,
            "y": 410,
            "vx": -8.89,
            "vy": 3.21,
            "r": 5,
            "phase": 4.27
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
            "x": 700,
            "y": 520,
            "w": 44,
            "h": 42,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "camp_crate_b",
            "kind": "crate",
            "sprite": "assets/ch3/crate.webp",
            "x": 736,
            "y": 700,
            "w": 44,
            "h": 42,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "camp_crate_c",
            "kind": "crate",
            "sprite": "assets/ch3/crate.webp",
            "x": 690,
            "y": 760,
            "w": 44,
            "h": 42,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "terrace_wayside",
            "kind": "wayside",
            "sprite": "assets/ch3/wayside.webp",
            "x": 180,
            "y": 160,
            "w": 78,
            "h": 96,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "terrace_lantern",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 280,
            "y": 170,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "terrace_torii",
            "kind": "torii",
            "sprite": "assets/ch3/torii.webp",
            "x": 300,
            "y": 250,
            "w": 108,
            "h": 170,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_camp",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 700,
            "y": 460,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "sign_camp",
            "kind": "sign",
            "sprite": "assets/ch3/trail_sign.webp",
            "x": 980,
            "y": 700,
            "w": 42,
            "h": 74,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_hero",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_tall.webp",
            "x": 620,
            "y": 400,
            "w": 70,
            "h": 240,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_hero_r",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 940,
            "y": 280,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_0",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1402,
            "y": 107,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_1",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 54,
            "y": 430,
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
            "x": 507,
            "y": 772,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_3",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 106,
            "y": 74,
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
            "x": 1353,
            "y": 317,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_5",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 505,
            "y": 218,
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
            "x": 893,
            "y": 827,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_7",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 357,
            "y": 369,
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
            "x": 611,
            "y": 193,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_9",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1464,
            "y": 769,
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
            "x": 1305,
            "y": 545,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_11",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1458,
            "y": 389,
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
            "x": 92,
            "y": 778,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_13",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 622,
            "y": 662,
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
            "x": 1016,
            "y": 53,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_15",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 641,
            "y": 852,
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
            "x": 1059,
            "y": 891,
            "w": 86,
            "h": 220,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bamboo_clump_17",
            "kind": "tree",
            "sprite": "assets/ch3/bamboo_clump.webp",
            "x": 1314,
            "y": 773,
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
            "x": 246,
            "y": 1005,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_1",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1327,
            "y": 512,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_2",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 1013,
            "y": 263,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_3",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 55,
            "y": 229,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_0",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 674,
            "y": 1032,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_0",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 972,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_2",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 890,
            "y": 872,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_0",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 750,
            "y": 906,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "grate_1",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 861,
            "y": 812,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_1",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 800,
            "y": 746,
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
            "x": 940,
            "y": 712,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_2",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 886,
            "y": 662,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_8",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 724,
            "y": 572,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_2",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 800,
            "y": 606,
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
            "x": 940,
            "y": 432,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_3",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 886,
            "y": 452,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_3",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 800,
            "y": 466,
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
            "x": 699,
            "y": 342,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_4",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 272,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_14",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 890,
            "y": 252,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_4",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 750,
            "y": 286,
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
            "x": 674,
            "y": 132,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_5",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 152,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "twig_5",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 750,
            "y": 96,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          }
        ],
        "colliders": [
          {
            "x": 0,
            "y": 0,
            "w": 720,
            "h": 36,
            "id": "cliff_n_w",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 880,
            "y": 0,
            "w": 720,
            "h": 36,
            "id": "cliff_n_e",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 0,
            "y": 1116,
            "w": 720,
            "h": 36,
            "id": "cliff_s_w",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 880,
            "y": 1116,
            "w": 720,
            "h": 36,
            "id": "cliff_s_e",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 0,
            "y": 0,
            "w": 36,
            "h": 1152,
            "id": "cliff_w",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 1564,
            "y": 0,
            "w": 36,
            "h": 1152,
            "id": "cliff_e",
            "solid": true,
            "kind": "cliff"
          }
        ],
        "transitions": [
          {
            "id": "north",
            "to": "summit_shrine",
            "x": 720,
            "y": 0,
            "w": 160,
            "h": 88,
            "spawn": {
              "x": 800,
              "y": 980
            }
          },
          {
            "id": "south",
            "to": "cedar_switchbacks",
            "x": 720,
            "y": 1064,
            "w": 160,
            "h": 88,
            "spawn": {
              "x": 800,
              "y": 160
            }
          }
        ]
      },
      "bikeLanes": [
        {
          "id": "service_road",
          "kind": "paved",
          "name": "Service road",
          "width": 120,
          "points": [
            [
              800,
              1060
            ],
            [
              800,
              900
            ],
            [
              850,
              740
            ],
            [
              850,
              460
            ],
            [
              800,
              280
            ],
            [
              800,
              160
            ],
            [
              800,
              90
            ]
          ]
        },
        {
          "id": "service_spur",
          "kind": "paved",
          "name": "Service spur",
          "width": 112,
          "points": [
            [
              850,
              640
            ],
            [
              1200,
              620
            ],
            [
              1200,
              470
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "torii_camp_park",
          "kind": "torii",
          "name": "Torii bike park",
          "x": 1020,
          "y": 680,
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
              420,
              980
            ],
            [
              300,
              800
            ],
            [
              240,
              560
            ],
            [
              230,
              300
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
        "w": 1600,
        "h": 1152
      },
      "stand": {
        "x": 800,
        "y": 620
      },
      "lights": [
        {
          "id": "stair_l1",
          "x": 690,
          "y": 520,
          "r": 110,
          "strength": 0.46
        },
        {
          "id": "stair_r1",
          "x": 930,
          "y": 520,
          "r": 110,
          "strength": 0.46
        },
        {
          "id": "stair_l2",
          "x": 690,
          "y": 700,
          "r": 100,
          "strength": 0.4
        },
        {
          "id": "stair_r2",
          "x": 930,
          "y": 700,
          "r": 100,
          "strength": 0.4
        },
        {
          "id": "shrine_glow",
          "x": 800,
          "y": 280,
          "r": 150,
          "strength": 0.34
        }
      ],
      "atmosphereMotion": {
        "disableOnLowTier": true,
        "maxMotes": 18,
        "mistPxPerSec": 12,
        "mistAlpha": 0.2,
        "mist": "assets/ch3/mist_wisp.webp",
        "motes": [
          {
            "kind": "leaf",
            "x": 649,
            "y": 864,
            "vx": 9.48,
            "vy": 3.4,
            "r": 5,
            "phase": 0.99
          },
          {
            "kind": "pollen",
            "x": 821,
            "y": 574,
            "vx": -11.71,
            "vy": 4.7,
            "r": 2,
            "phase": 4.22
          },
          {
            "kind": "pollen",
            "x": 712,
            "y": 274,
            "vx": 13.75,
            "vy": 4.84,
            "r": 2,
            "phase": 5.13
          },
          {
            "kind": "leaf",
            "x": 632,
            "y": 760,
            "vx": -12.03,
            "vy": 4.3,
            "r": 5,
            "phase": 0.69
          },
          {
            "kind": "spark",
            "x": 639,
            "y": 540,
            "vx": 7.98,
            "vy": 4.39,
            "r": 2,
            "phase": 6.15
          },
          {
            "kind": "pollen",
            "x": 716,
            "y": 422,
            "vx": -12.04,
            "vy": 3.0,
            "r": 2,
            "phase": 3.68
          },
          {
            "kind": "leaf",
            "x": 872,
            "y": 417,
            "vx": 7.18,
            "vy": 4.36,
            "r": 5,
            "phase": 5.79
          },
          {
            "kind": "pollen",
            "x": 313,
            "y": 656,
            "vx": -9.66,
            "vy": 6.82,
            "r": 2,
            "phase": 3.12
          },
          {
            "kind": "pollen",
            "x": 593,
            "y": 176,
            "vx": 6.18,
            "vy": 6.31,
            "r": 2,
            "phase": 2.89
          },
          {
            "kind": "spark",
            "x": 1262,
            "y": 275,
            "vx": -13.7,
            "vy": 3.62,
            "r": 2,
            "phase": 4.85
          },
          {
            "kind": "pollen",
            "x": 462,
            "y": 386,
            "vx": 11.72,
            "vy": 5.16,
            "r": 2,
            "phase": 0.23
          },
          {
            "kind": "pollen",
            "x": 207,
            "y": 795,
            "vx": -7.63,
            "vy": 4.61,
            "r": 2,
            "phase": 4.43
          },
          {
            "kind": "leaf",
            "x": 1427,
            "y": 1087,
            "vx": 9.02,
            "vy": 6.03,
            "r": 5,
            "phase": 3.01
          },
          {
            "kind": "pollen",
            "x": 1219,
            "y": 747,
            "vx": -6.43,
            "vy": 7.96,
            "r": 2,
            "phase": 0.89
          },
          {
            "kind": "spark",
            "x": 185,
            "y": 748,
            "vx": 5.59,
            "vy": 2.52,
            "r": 2,
            "phase": 5.42
          },
          {
            "kind": "leaf",
            "x": 827,
            "y": 833,
            "vx": -5.87,
            "vy": 3.69,
            "r": 5,
            "phase": 0.44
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
            "x": 720,
            "y": 168,
            "w": 160,
            "h": 230,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stair_torii",
            "kind": "torii",
            "sprite": "assets/ch3/torii.webp",
            "x": 990,
            "y": 640,
            "w": 108,
            "h": 180,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_l1",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 640,
            "y": 470,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_r1",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 912,
            "y": 470,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_l2",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 640,
            "y": 660,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lantern_r2",
            "kind": "lantern",
            "sprite": "assets/ch3/lantern.webp",
            "x": 912,
            "y": 660,
            "w": 48,
            "h": 84,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_guard_l",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 470,
            "y": 360,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_guard_r",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_slim.webp",
            "x": 1040,
            "y": 380,
            "w": 112,
            "h": 236,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_view_a",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 80,
            "y": 1044,
            "w": 120,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_view_b",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 220,
            "y": 1044,
            "w": 120,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_view_c",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 360,
            "y": 1044,
            "w": 120,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rail_view_d",
            "kind": "guardrail",
            "sprite": "assets/ch3/guardrail.webp",
            "x": 500,
            "y": 1044,
            "w": 120,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_summit",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 620,
            "y": 860,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "sign_summit",
            "kind": "sign",
            "sprite": "assets/ch3/trail_sign.webp",
            "x": 960,
            "y": 800,
            "w": 42,
            "h": 74,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_court",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 600,
            "y": 300,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_0",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 79,
            "y": 600,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_1",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 396,
            "y": 135,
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
            "x": 872,
            "y": 123,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_3",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 291,
            "y": 403,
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
            "x": 53,
            "y": 349,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_5",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 492,
            "y": 591,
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
            "x": 1348,
            "y": 729,
            "w": 150,
            "h": 270,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cedar_tall_7",
            "kind": "tree",
            "sprite": "assets/ch3/cedar_tall.webp",
            "x": 1111,
            "y": 238,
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
            "x": 290,
            "y": 669,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_1",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 44,
            "y": 893,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_2",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 879,
            "y": 988,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boulder_3",
            "kind": "boulder",
            "sprite": "assets/ch3/boulder.webp",
            "x": 98,
            "y": 679,
            "w": 78,
            "h": 64,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "jizo_0",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 674,
            "y": 1032,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "grate_0",
            "kind": "grate",
            "sprite": "assets/ch3/grate.webp",
            "x": 836,
            "y": 952,
            "w": 72,
            "h": 26,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          },
          {
            "id": "jizo_2",
            "kind": "marker",
            "sprite": "assets/ch3/jizo.webp",
            "x": 890,
            "y": 832,
            "w": 36,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "twig_0",
            "kind": "twig",
            "sprite": "assets/ch3/twigs.webp",
            "x": 750,
            "y": 866,
            "w": 60,
            "h": 24,
            "contactShadow": true,
            "walkable": true,
            "solid": false
          }
        ],
        "colliders": [
          {
            "x": 0,
            "y": 0,
            "w": 1600,
            "h": 40,
            "id": "cliff_n",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 0,
            "y": 1116,
            "w": 720,
            "h": 36,
            "id": "cliff_s_w",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 880,
            "y": 1116,
            "w": 720,
            "h": 36,
            "id": "cliff_s_e",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 0,
            "y": 0,
            "w": 36,
            "h": 1152,
            "id": "cliff_w",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 1564,
            "y": 0,
            "w": 36,
            "h": 1152,
            "id": "cliff_e",
            "solid": true,
            "kind": "cliff"
          },
          {
            "x": 40,
            "y": 1088,
            "w": 640,
            "h": 64,
            "id": "overlook_drop",
            "solid": true,
            "kind": "cliff"
          }
        ],
        "transitions": [
          {
            "id": "south",
            "to": "bamboo_camp",
            "x": 720,
            "y": 1064,
            "w": 160,
            "h": 88,
            "spawn": {
              "x": 800,
              "y": 160
            }
          }
        ]
      },
      "bikeLanes": [
        {
          "id": "ridge_road",
          "kind": "paved",
          "name": "Ridge road",
          "width": 120,
          "points": [
            [
              800,
              1060
            ],
            [
              800,
              860
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "torii_summit_park",
          "kind": "torii",
          "name": "Torii bike park",
          "x": 980,
          "y": 860,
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
              800,
              850
            ],
            [
              800,
              450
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
              800,
              990
            ],
            [
              560,
              990
            ],
            [
              340,
              960
            ]
          ]
        }
      ]
    }
  ]
};
