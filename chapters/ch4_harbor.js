// Chapter 4 overworld only: Kitsune Bay harbor quadrants.
// Still art matches the Chapter 1 and 2 ink-outlined maps.
// Living water, mist, and lantern pulse are in ch4_harbor.preview.html.
window.CH4_HARBOR = {
  "id": "ch4_harbor",
  "chapter": 4,
  "title": "Expanded Shipyard and Kitsune Bay Harbor",
  "tile": 32,
  "ryoHeight": 74,
  "spawn": {
    "sector": "fish_market_wharf",
    "x": 480,
    "y": 320
  },
  "sectors": [
    {
      "id": "fish_market_wharf",
      "name": "Fish Market & Wharf",
      "biome": "kitsune_harbor",
      "description": "Fish market and wharf on Kitsune Bay. A paved coastal highway, timber stalls, ice crates, and a fishing pier.",
      "bounds": {
        "x": 0,
        "y": 0,
        "w": 1408,
        "h": 1152
      },
      "stand": {
        "x": 700,
        "y": 800
      },
      "shimmer": {
        "x": 520,
        "y": 920,
        "w": 380,
        "h": 70
      },
      "crossing": {
        "sprite": "trawler",
        "y": 960,
        "x0": 530,
        "x1": 700
      },
      "layers": {
        "ground": {
          "art": "assets/ch4/fish_market_wharf_ground.webp"
        },
        "elevation": {
          "art": "assets/ch4/fish_market_wharf_elevation.webp"
        },
        "water": {
          "art": "assets/ch4/fish_market_wharf_water.webp"
        },
        "atmosphere": {
          "art": "assets/ch4/fish_market_wharf_atmosphere.webp"
        },
        "props": [
          {
            "id": "gate_n",
            "kind": "pillar",
            "sprite": "assets/ch4/gate.webp",
            "x": 1096,
            "y": 64,
            "w": 70,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "gate_s",
            "kind": "pillar",
            "sprite": "assets/ch4/gate.webp",
            "x": 1096,
            "y": 430,
            "w": 70,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_road",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 300,
            "y": 64,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_pier",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 540,
            "y": 660,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_a",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 488,
            "y": 430,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_b",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 860,
            "y": 430,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "vend_a",
            "kind": "vending",
            "sprite": "assets/ch4/vend.webp",
            "x": 800,
            "y": 440,
            "w": 62,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "ice_a",
            "kind": "crate",
            "sprite": "assets/ch4/ice_crate.webp",
            "x": 430,
            "y": 470,
            "w": 72,
            "h": 58,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_a",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 430,
            "y": 560,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_a",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 360,
            "y": 470,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_a",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 548,
            "y": 690,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_b",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 900,
            "y": 700,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bike_a",
            "kind": "bike",
            "sprite": "assets/ch4/bike.webp",
            "x": 488,
            "y": 440,
            "w": 116,
            "h": 74,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pier",
            "kind": "dock",
            "sprite": "assets/ch4/pier_edge.webp",
            "x": 560,
            "y": 768,
            "w": 280,
            "h": 64,
            "contactShadow": true,
            "walkable": true
          },
          {
            "id": "trawler_a",
            "kind": "boat",
            "sprite": "assets/ch4/trawler.webp",
            "x": 980,
            "y": 860,
            "w": 188,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "skiff_a",
            "kind": "boat",
            "sprite": "assets/ch4/skiff.webp",
            "x": 500,
            "y": 860,
            "w": 124,
            "h": 70,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pile_a",
            "kind": "piling",
            "sprite": "assets/ch4/piling.webp",
            "x": 540,
            "y": 840,
            "w": 30,
            "h": 90,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cleat_a",
            "kind": "cleat",
            "sprite": "assets/ch4/cleat.webp",
            "x": 790,
            "y": 820,
            "w": 48,
            "h": 30,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rope_a",
            "kind": "rope",
            "sprite": "assets/ch4/rope.webp",
            "x": 470,
            "y": 680,
            "w": 56,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "buoy_a",
            "kind": "buoy",
            "sprite": "assets/ch4/buoy.webp",
            "x": 480,
            "y": 1000,
            "w": 40,
            "h": 58,
            "contactShadow": true,
            "solid": true
          }
        ],
        "colliders": [
          {
            "id": "seawall",
            "x": 0,
            "y": 0,
            "w": 1408,
            "h": 156,
            "solid": true
          },
          {
            "id": "water_n",
            "x": 400,
            "y": 908,
            "w": 1008,
            "h": 68,
            "solid": true
          },
          {
            "id": "water_s",
            "x": 400,
            "y": 1108,
            "w": 1008,
            "h": 44,
            "solid": true
          },
          {
            "id": "water_w",
            "x": 400,
            "y": 984,
            "w": 320,
            "h": 120,
            "solid": true
          }
        ],
        "transitions": [
          {
            "id": "to_pier",
            "to": "pier4_containers",
            "x": 1320,
            "y": 250,
            "w": 88,
            "h": 140,
            "spawn": {
              "x": 96,
              "y": 320
            }
          },
          {
            "id": "to_drydock",
            "to": "drydock2_shipyard",
            "x": 156,
            "y": 1056,
            "w": 104,
            "h": 96,
            "spawn": {
              "x": 208,
              "y": 128
            }
          },
          {
            "id": "boat_to_shrine",
            "to": "tide_gate_shrine",
            "by": "boat",
            "mode": "boat",
            "x": 656,
            "y": 756,
            "w": 96,
            "h": 52,
            "spawn": {
              "x": 420,
              "y": 632
            }
          }
        ]
      },
      "bikeLanes": [
        {
          "id": "coastal_highway",
          "kind": "coastal",
          "name": "Coastal Highway",
          "width": 184,
          "points": [
            [
              96,
              320
            ],
            [
              1312,
              320
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "market_rack",
          "kind": "rack",
          "name": "Wharf Bike Park",
          "x": 380,
          "y": 440,
          "w": 88,
          "h": 48
        }
      ],
      "boatDocks": [
        {
          "id": "fishing_pier",
          "kind": "dock",
          "name": "Fishing Pier",
          "x": 640,
          "y": 748,
          "w": 140,
          "h": 64
        }
      ],
      "waterways": [
        {
          "id": "bay_channel",
          "kind": "boat",
          "name": "Kitsune Bay Channel",
          "width": 112,
          "points": [
            [
              736,
              1040
            ],
            [
              1300,
              1040
            ]
          ]
        }
      ],
      "atmoLife": [
        {
          "kind": "glint",
          "x": 540,
          "y": 932
        },
        {
          "kind": "glint",
          "x": 587,
          "y": 951
        },
        {
          "kind": "glint",
          "x": 634,
          "y": 970
        },
        {
          "kind": "glint",
          "x": 681,
          "y": 935
        },
        {
          "kind": "glint",
          "x": 728,
          "y": 954
        },
        {
          "kind": "glint",
          "x": 775,
          "y": 973
        },
        {
          "kind": "glint",
          "x": 822,
          "y": 938
        },
        {
          "kind": "glint",
          "x": 869,
          "y": 957
        },
        {
          "kind": "mist",
          "x": 532,
          "y": 898
        },
        {
          "kind": "mist",
          "x": 710,
          "y": 894
        },
        {
          "kind": "mist",
          "x": 830,
          "y": 908
        },
        {
          "kind": "bird",
          "x": 560,
          "y": 840
        }
      ]
    },
    {
      "id": "pier4_containers",
      "name": "Pier 4 & Container Yard",
      "biome": "kitsune_harbor",
      "description": "Pier 4 and the container yard. Wide cargo bike lanes, painted containers, rail tracks, and a deep-water slip.",
      "bounds": {
        "x": 0,
        "y": 0,
        "w": 1408,
        "h": 1152
      },
      "stand": {
        "x": 680,
        "y": 800
      },
      "shimmer": {
        "x": 520,
        "y": 920,
        "w": 360,
        "h": 70
      },
      "crossing": {
        "sprite": "motorboat",
        "y": 960,
        "x0": 520,
        "x1": 860
      },
      "layers": {
        "ground": {
          "art": "assets/ch4/pier4_containers_ground.webp"
        },
        "elevation": {
          "art": "assets/ch4/pier4_containers_elevation.webp"
        },
        "water": {
          "art": "assets/ch4/pier4_containers_water.webp"
        },
        "atmosphere": {
          "art": "assets/ch4/pier4_containers_atmosphere.webp"
        },
        "props": [
          {
            "id": "lamp_p",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 500,
            "y": 660,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_r",
            "kind": "container",
            "sprite": "assets/ch4/container_red.webp",
            "x": 860,
            "y": 440,
            "w": 136,
            "h": 112,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_o",
            "kind": "container",
            "sprite": "assets/ch4/container_ochre.webp",
            "x": 1000,
            "y": 420,
            "w": 128,
            "h": 104,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_t",
            "kind": "container",
            "sprite": "assets/ch4/container_teal.webp",
            "x": 880,
            "y": 520,
            "w": 120,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crane_p",
            "kind": "crane",
            "sprite": "assets/ch4/crane.webp",
            "x": 620,
            "y": 440,
            "w": 168,
            "h": 240,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_p",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 800,
            "y": 640,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_p",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 760,
            "y": 620,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_p",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 520,
            "y": 700,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_q",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 860,
            "y": 730,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bike_p",
            "kind": "bike",
            "sprite": "assets/ch4/bike.webp",
            "x": 1232,
            "y": 440,
            "w": 116,
            "h": 74,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pier_p",
            "kind": "dock",
            "sprite": "assets/ch4/pier_edge.webp",
            "x": 520,
            "y": 760,
            "w": 280,
            "h": 64,
            "contactShadow": true,
            "walkable": true
          },
          {
            "id": "boat_p",
            "kind": "boat",
            "sprite": "assets/ch4/trawler.webp",
            "x": 240,
            "y": 860,
            "w": 188,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pile_p",
            "kind": "piling",
            "sprite": "assets/ch4/piling.webp",
            "x": 500,
            "y": 860,
            "w": 30,
            "h": 90,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "buoy_p",
            "kind": "buoy",
            "sprite": "assets/ch4/buoy.webp",
            "x": 400,
            "y": 900,
            "w": 40,
            "h": 58,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rope_p",
            "kind": "rope",
            "sprite": "assets/ch4/rope.webp",
            "x": 430,
            "y": 700,
            "w": 56,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cleat_p",
            "kind": "cleat",
            "sprite": "assets/ch4/cleat.webp",
            "x": 800,
            "y": 810,
            "w": 48,
            "h": 30,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "vend_p",
            "kind": "vending",
            "sprite": "assets/ch4/vend.webp",
            "x": 1080,
            "y": 440,
            "w": 62,
            "h": 108,
            "contactShadow": true,
            "solid": true
          }
        ],
        "colliders": [
          {
            "id": "seawall",
            "x": 0,
            "y": 0,
            "w": 1408,
            "h": 156,
            "solid": true
          },
          {
            "id": "water_n",
            "x": 0,
            "y": 908,
            "w": 1000,
            "h": 68,
            "solid": true
          },
          {
            "id": "water_s",
            "x": 0,
            "y": 1108,
            "w": 1000,
            "h": 44,
            "solid": true
          },
          {
            "id": "water_e",
            "x": 900,
            "y": 984,
            "w": 200,
            "h": 120,
            "solid": true
          }
        ],
        "transitions": [
          {
            "id": "to_market",
            "to": "fish_market_wharf",
            "x": 0,
            "y": 250,
            "w": 88,
            "h": 140,
            "spawn": {
              "x": 1248,
              "y": 320
            }
          },
          {
            "id": "boat_to_shrine",
            "to": "tide_gate_shrine",
            "by": "boat",
            "mode": "boat",
            "x": 620,
            "y": 756,
            "w": 96,
            "h": 52,
            "spawn": {
              "x": 430,
              "y": 632
            }
          }
        ]
      },
      "bikeLanes": [
        {
          "id": "cargo_lane",
          "kind": "paved",
          "name": "Cargo Lane",
          "width": 184,
          "points": [
            [
              80,
              320
            ],
            [
              1320,
              320
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "yard_rack",
          "kind": "rack",
          "name": "Container Yard Bike Park",
          "x": 1140,
          "y": 440,
          "w": 80,
          "h": 48
        }
      ],
      "boatDocks": [
        {
          "id": "cargo_slip",
          "kind": "dock",
          "name": "Deep-Water Cargo Slip",
          "x": 600,
          "y": 748,
          "w": 150,
          "h": 64
        }
      ],
      "waterways": [
        {
          "id": "slip_channel",
          "kind": "boat",
          "name": "Deep-Water Slip",
          "width": 112,
          "points": [
            [
              96,
              1040
            ],
            [
              880,
              1040
            ]
          ]
        }
      ],
      "atmoLife": [
        {
          "kind": "glint",
          "x": 540,
          "y": 932
        },
        {
          "kind": "glint",
          "x": 587,
          "y": 951
        },
        {
          "kind": "glint",
          "x": 634,
          "y": 970
        },
        {
          "kind": "glint",
          "x": 681,
          "y": 935
        },
        {
          "kind": "glint",
          "x": 728,
          "y": 954
        },
        {
          "kind": "glint",
          "x": 775,
          "y": 973
        },
        {
          "kind": "glint",
          "x": 822,
          "y": 938
        },
        {
          "kind": "glint",
          "x": 869,
          "y": 957
        },
        {
          "kind": "mist",
          "x": 532,
          "y": 898
        },
        {
          "kind": "mist",
          "x": 700,
          "y": 894
        },
        {
          "kind": "mist",
          "x": 810,
          "y": 908
        },
        {
          "kind": "bird",
          "x": 560,
          "y": 840
        }
      ]
    },
    {
      "id": "drydock2_shipyard",
      "name": "Drydock 2 & Shipyard",
      "biome": "kitsune_harbor",
      "description": "Drydock 2 and the shipyard. Gantry cranes over the repair basin, and the launch where a skiff and a motorboat meet the water.",
      "bounds": {
        "x": 0,
        "y": 0,
        "w": 1408,
        "h": 1152
      },
      "stand": {
        "x": 730,
        "y": 800
      },
      "shimmer": {
        "x": 560,
        "y": 540,
        "w": 300,
        "h": 150
      },
      "crossing": {
        "sprite": "skiff",
        "y": 620,
        "x0": 600,
        "x1": 820
      },
      "layers": {
        "ground": {
          "art": "assets/ch4/drydock2_shipyard_ground.webp"
        },
        "elevation": {
          "art": "assets/ch4/drydock2_shipyard_elevation.webp"
        },
        "water": {
          "art": "assets/ch4/drydock2_shipyard_water.webp"
        },
        "atmosphere": {
          "art": "assets/ch4/drydock2_shipyard_atmosphere.webp"
        },
        "props": [
          {
            "id": "lamp_d",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 700,
            "y": 180,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crane_l",
            "kind": "crane",
            "sprite": "assets/ch4/crane.webp",
            "x": 500,
            "y": 250,
            "w": 168,
            "h": 240,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crane_r",
            "kind": "crane",
            "sprite": "assets/ch4/crane.webp",
            "x": 860,
            "y": 280,
            "w": 168,
            "h": 240,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "scaffold_d",
            "kind": "scaffold",
            "sprite": "assets/ch4/scaffold.webp",
            "x": 400,
            "y": 480,
            "w": 104,
            "h": 140,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "gate_d",
            "kind": "pillar",
            "sprite": "assets/ch4/gate.webp",
            "x": 1020,
            "y": 760,
            "w": 70,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "motor",
            "kind": "boat",
            "sprite": "assets/ch4/motorboat.webp",
            "x": 640,
            "y": 660,
            "w": 160,
            "h": 92,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "skiff_d",
            "kind": "boat",
            "sprite": "assets/ch4/skiff.webp",
            "x": 460,
            "y": 690,
            "w": 124,
            "h": 70,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pier_d",
            "kind": "dock",
            "sprite": "assets/ch4/pier_edge.webp",
            "x": 600,
            "y": 736,
            "w": 280,
            "h": 64,
            "contactShadow": true,
            "walkable": true
          },
          {
            "id": "boll_d",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 560,
            "y": 700,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_d",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 360,
            "y": 560,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_d",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 340,
            "y": 500,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bike_d",
            "kind": "bike",
            "sprite": "assets/ch4/bike.webp",
            "x": 390,
            "y": 650,
            "w": 116,
            "h": 74,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pile_d",
            "kind": "piling",
            "sprite": "assets/ch4/piling.webp",
            "x": 980,
            "y": 560,
            "w": 30,
            "h": 90,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rope_d",
            "kind": "rope",
            "sprite": "assets/ch4/rope.webp",
            "x": 500,
            "y": 740,
            "w": 56,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cleat_d",
            "kind": "cleat",
            "sprite": "assets/ch4/cleat.webp",
            "x": 430,
            "y": 748,
            "w": 48,
            "h": 30,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "buoy_d",
            "kind": "buoy",
            "sprite": "assets/ch4/buoy.webp",
            "x": 1040,
            "y": 600,
            "w": 40,
            "h": 58,
            "contactShadow": true,
            "solid": true
          }
        ],
        "colliders": [
          {
            "id": "east_wall",
            "x": 420,
            "y": 0,
            "w": 988,
            "h": 140,
            "solid": true
          },
          {
            "id": "basin_n",
            "x": 540,
            "y": 470,
            "w": 360,
            "h": 36,
            "solid": true
          },
          {
            "id": "east_bay",
            "x": 980,
            "y": 500,
            "w": 428,
            "h": 220,
            "solid": true
          }
        ],
        "transitions": [
          {
            "id": "to_market",
            "to": "fish_market_wharf",
            "x": 156,
            "y": 0,
            "w": 104,
            "h": 96,
            "spawn": {
              "x": 208,
              "y": 1008
            }
          },
          {
            "id": "boat_to_shrine",
            "to": "tide_gate_shrine",
            "by": "boat",
            "mode": "boat",
            "x": 680,
            "y": 752,
            "w": 96,
            "h": 52,
            "spawn": {
              "x": 440,
              "y": 632
            }
          }
        ]
      },
      "bikeLanes": [
        {
          "id": "yard_lane",
          "kind": "paved",
          "name": "Shipyard Lane",
          "width": 184,
          "points": [
            [
              140,
              900
            ],
            [
              1000,
              900
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "yard_park",
          "kind": "rack",
          "name": "Shipyard Bike Park",
          "x": 300,
          "y": 660,
          "w": 72,
          "h": 44
        }
      ],
      "boatDocks": [
        {
          "id": "launch_dock",
          "kind": "dock",
          "name": "Boatyard Launch",
          "x": 660,
          "y": 748,
          "w": 148,
          "h": 60
        }
      ],
      "waterways": [
        {
          "id": "basin_channel",
          "kind": "boat",
          "name": "Launch Channel",
          "width": 80,
          "points": [
            [
              608,
              612
            ],
            [
              852,
              612
            ]
          ]
        }
      ],
      "atmoLife": [
        {
          "kind": "glint",
          "x": 580,
          "y": 552
        },
        {
          "kind": "glint",
          "x": 627,
          "y": 571
        },
        {
          "kind": "glint",
          "x": 674,
          "y": 590
        },
        {
          "kind": "glint",
          "x": 721,
          "y": 609
        },
        {
          "kind": "glint",
          "x": 768,
          "y": 628
        },
        {
          "kind": "glint",
          "x": 815,
          "y": 647
        },
        {
          "kind": "glint",
          "x": 592,
          "y": 666
        },
        {
          "kind": "glint",
          "x": 639,
          "y": 685
        },
        {
          "kind": "mist",
          "x": 572,
          "y": 518
        },
        {
          "kind": "mist",
          "x": 710,
          "y": 514
        },
        {
          "kind": "mist",
          "x": 790,
          "y": 528
        },
        {
          "kind": "bird",
          "x": 600,
          "y": 460
        }
      ]
    },
    {
      "id": "tide_gate_shrine",
      "name": "Tide-Gate Shrine & Breakwater Island",
      "biome": "kitsune_harbor",
      "description": "Tide-Gate Shrine on the breakwater island in Kitsune Bay. Reached only by boat. Coastal pines, a seaside torii, and a landing dock.",
      "bounds": {
        "x": 0,
        "y": 0,
        "w": 1408,
        "h": 1152
      },
      "stand": {
        "x": 720,
        "y": 730
      },
      "shimmer": {
        "x": 520,
        "y": 170,
        "w": 360,
        "h": 60
      },
      "crossing": {
        "sprite": "skiff",
        "y": 200,
        "x0": 560,
        "x1": 860
      },
      "layers": {
        "ground": {
          "art": "assets/ch4/tide_gate_shrine_ground.webp"
        },
        "elevation": {
          "art": "assets/ch4/tide_gate_shrine_elevation.webp"
        },
        "water": {
          "art": "assets/ch4/tide_gate_shrine_water.webp"
        },
        "atmosphere": {
          "art": "assets/ch4/tide_gate_shrine_atmosphere.webp"
        },
        "props": [
          {
            "id": "torii_i",
            "kind": "torii",
            "sprite": "assets/ch4/torii.webp",
            "x": 640,
            "y": 540,
            "w": 124,
            "h": 156,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_i",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 740,
            "y": 600,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_nw",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 300,
            "y": 230,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_ne",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 990,
            "y": 250,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_sw",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 300,
            "y": 700,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_se",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1000,
            "y": 700,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_a",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 640,
            "y": 640,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_b",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 300,
            "y": 520,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bike_i",
            "kind": "bike",
            "sprite": "assets/ch4/bike.webp",
            "x": 790,
            "y": 912,
            "w": 116,
            "h": 74,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "skiff_i",
            "kind": "boat",
            "sprite": "assets/ch4/skiff.webp",
            "x": 250,
            "y": 680,
            "w": 124,
            "h": 70,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "buoy_i",
            "kind": "buoy",
            "sprite": "assets/ch4/buoy.webp",
            "x": 220,
            "y": 640,
            "w": 40,
            "h": 58,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pile_i",
            "kind": "piling",
            "sprite": "assets/ch4/piling.webp",
            "x": 320,
            "y": 400,
            "w": 30,
            "h": 90,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cleat_i",
            "kind": "cleat",
            "sprite": "assets/ch4/cleat.webp",
            "x": 320,
            "y": 780,
            "w": 48,
            "h": 30,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rope_i",
            "kind": "rope",
            "sprite": "assets/ch4/rope.webp",
            "x": 640,
            "y": 912,
            "w": 56,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_i",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 660,
            "y": 620,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          }
        ],
        "colliders": [
          {
            "id": "moat_n",
            "x": 128,
            "y": 152,
            "w": 1160,
            "h": 60,
            "solid": true
          },
          {
            "id": "moat_s",
            "x": 128,
            "y": 960,
            "w": 1160,
            "h": 40,
            "solid": true
          },
          {
            "id": "moat_w",
            "x": 124,
            "y": 220,
            "w": 170,
            "h": 730,
            "solid": true
          },
          {
            "id": "moat_e",
            "x": 1100,
            "y": 220,
            "w": 180,
            "h": 730,
            "solid": true
          }
        ],
        "transitions": [
          {
            "id": "boat_to_market",
            "to": "fish_market_wharf",
            "by": "boat",
            "mode": "boat",
            "x": 360,
            "y": 608,
            "w": 80,
            "h": 48,
            "spawn": {
              "x": 700,
              "y": 770
            }
          },
          {
            "id": "boat_to_pier",
            "to": "pier4_containers",
            "by": "boat",
            "mode": "boat",
            "x": 400,
            "y": 608,
            "w": 60,
            "h": 48,
            "spawn": {
              "x": 660,
              "y": 770
            }
          },
          {
            "id": "boat_to_dry",
            "to": "drydock2_shipyard",
            "by": "boat",
            "mode": "boat",
            "x": 360,
            "y": 640,
            "w": 70,
            "h": 20,
            "spawn": {
              "x": 730,
              "y": 770
            }
          }
        ]
      },
      "bikeLanes": [
        {
          "id": "shrine_loop",
          "kind": "coastal",
          "name": "Breakwater Loop",
          "width": 160,
          "points": [
            [
              480,
              440
            ],
            [
              900,
              440
            ],
            [
              900,
              820
            ],
            [
              480,
              820
            ],
            [
              480,
              440
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "island_park",
          "kind": "rack",
          "name": "Breakwater Bike Park",
          "x": 700,
          "y": 910,
          "w": 72,
          "h": 40
        }
      ],
      "boatDocks": [
        {
          "id": "shrine_landing",
          "kind": "dock",
          "name": "Tide-Gate Landing",
          "x": 348,
          "y": 600,
          "w": 120,
          "h": 64
        }
      ],
      "waterways": [
        {
          "id": "breakwater_channel",
          "kind": "boat",
          "name": "Breakwater Channel",
          "width": 88,
          "points": [
            [
              72,
              100
            ],
            [
              1336,
              100
            ],
            [
              1336,
              1052
            ],
            [
              72,
              1052
            ],
            [
              72,
              100
            ]
          ]
        }
      ],
      "atmoLife": [
        {
          "kind": "glint",
          "x": 540,
          "y": 182
        },
        {
          "kind": "glint",
          "x": 587,
          "y": 201
        },
        {
          "kind": "glint",
          "x": 634,
          "y": 220
        },
        {
          "kind": "glint",
          "x": 681,
          "y": 195
        },
        {
          "kind": "glint",
          "x": 728,
          "y": 214
        },
        {
          "kind": "glint",
          "x": 775,
          "y": 189
        },
        {
          "kind": "glint",
          "x": 822,
          "y": 208
        },
        {
          "kind": "glint",
          "x": 869,
          "y": 183
        },
        {
          "kind": "mist",
          "x": 532,
          "y": 160
        },
        {
          "kind": "mist",
          "x": 700,
          "y": 160
        },
        {
          "kind": "mist",
          "x": 810,
          "y": 160
        },
        {
          "kind": "bird",
          "x": 560,
          "y": 170
        }
      ]
    }
  ]
};
