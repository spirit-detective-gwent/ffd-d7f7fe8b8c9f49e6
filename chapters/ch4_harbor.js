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
        "w": 2816,
        "h": 2304
      },
      "stand": {
        "x": 1280,
        "y": 1600
      },
      "shimmer": {
        "x": 900,
        "y": 1780,
        "w": 900,
        "h": 90
      },
      "crossing": {
        "sprite": "trawler",
        "y": 2140,
        "x0": 2360,
        "x1": 2460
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
            "x": 2460,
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
            "x": 2460,
            "y": 450,
            "w": 70,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_road",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 360,
            "y": 180,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_road_e",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1900,
            "y": 180,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_pier",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1080,
            "y": 1460,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_pier_e",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1960,
            "y": 1460,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_a",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 560,
            "y": 520,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_b",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 780,
            "y": 520,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_c",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 1000,
            "y": 520,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_d",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 1460,
            "y": 520,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_e",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 1680,
            "y": 520,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_f",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 560,
            "y": 760,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_g",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 780,
            "y": 760,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_h",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 1460,
            "y": 760,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_i",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 1680,
            "y": 760,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_j",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 1000,
            "y": 1000,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_k",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 1460,
            "y": 1000,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "vend_a",
            "kind": "vending",
            "sprite": "assets/ch4/vend.webp",
            "x": 1240,
            "y": 530,
            "w": 62,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "vend_b",
            "kind": "vending",
            "sprite": "assets/ch4/vend.webp",
            "x": 2440,
            "y": 950,
            "w": 62,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "ice_a",
            "kind": "crate",
            "sprite": "assets/ch4/ice_crate.webp",
            "x": 500,
            "y": 660,
            "w": 72,
            "h": 58,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "ice_b",
            "kind": "crate",
            "sprite": "assets/ch4/ice_crate.webp",
            "x": 1400,
            "y": 660,
            "w": 72,
            "h": 58,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "ice_c",
            "kind": "crate",
            "sprite": "assets/ch4/ice_crate.webp",
            "x": 940,
            "y": 900,
            "w": 72,
            "h": 58,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_a",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 500,
            "y": 900,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_b",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 1860,
            "y": 980,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_c",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 2280,
            "y": 1100,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_a",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 430,
            "y": 660,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_b",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 2320,
            "y": 700,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_a",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 700,
            "y": 1480,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_b",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 1700,
            "y": 1480,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bike_a",
            "kind": "bike",
            "sprite": "assets/ch4/bike.webp",
            "x": 470,
            "y": 1180,
            "w": 60,
            "h": 38,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pier",
            "kind": "dock",
            "sprite": "assets/ch4/pier_edge.webp",
            "x": 860,
            "y": 1500,
            "w": 280,
            "h": 64,
            "contactShadow": true,
            "walkable": true
          },
          {
            "id": "trawler_a",
            "kind": "boat",
            "sprite": "assets/ch4/trawler.webp",
            "x": 620,
            "y": 1760,
            "w": 414,
            "h": 238,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "trawler_b",
            "kind": "boat",
            "sprite": "assets/ch4/trawler.webp",
            "x": 1240,
            "y": 1760,
            "w": 414,
            "h": 238,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "trawler_c",
            "kind": "boat",
            "sprite": "assets/ch4/trawler.webp",
            "x": 1860,
            "y": 1760,
            "w": 414,
            "h": 238,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "skiff_a",
            "kind": "boat",
            "sprite": "assets/ch4/skiff.webp",
            "x": 470,
            "y": 1800,
            "w": 124,
            "h": 70,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "skiff_b",
            "kind": "boat",
            "sprite": "assets/ch4/skiff.webp",
            "x": 2360,
            "y": 1800,
            "w": 124,
            "h": 70,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pile_a",
            "kind": "piling",
            "sprite": "assets/ch4/piling.webp",
            "x": 560,
            "y": 1724,
            "w": 30,
            "h": 90,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pile_b",
            "kind": "piling",
            "sprite": "assets/ch4/piling.webp",
            "x": 1140,
            "y": 1724,
            "w": 30,
            "h": 90,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pile_c",
            "kind": "piling",
            "sprite": "assets/ch4/piling.webp",
            "x": 1760,
            "y": 1724,
            "w": 30,
            "h": 90,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cleat_a",
            "kind": "cleat",
            "sprite": "assets/ch4/cleat.webp",
            "x": 1500,
            "y": 1640,
            "w": 48,
            "h": 30,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rope_a",
            "kind": "rope",
            "sprite": "assets/ch4/rope.webp",
            "x": 640,
            "y": 1460,
            "w": 56,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "buoy_a",
            "kind": "buoy",
            "sprite": "assets/ch4/buoy.webp",
            "x": 560,
            "y": 2010,
            "w": 40,
            "h": 58,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "buoy_b",
            "kind": "buoy",
            "sprite": "assets/ch4/buoy.webp",
            "x": 1700,
            "y": 2010,
            "w": 40,
            "h": 58,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_l",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 1900,
            "y": 520,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_m",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 1900,
            "y": 760,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_n",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 780,
            "y": 1000,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_o",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 1680,
            "y": 1000,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_p",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 560,
            "y": 1180,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "stall_q",
            "kind": "stall",
            "sprite": "assets/ch4/stall_fish.webp",
            "x": 1900,
            "y": 1000,
            "w": 140,
            "h": 124,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_d",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 700,
            "y": 900,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_e",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 1600,
            "y": 900,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "ice_d",
            "kind": "crate",
            "sprite": "assets/ch4/ice_crate.webp",
            "x": 1200,
            "y": 900,
            "w": 72,
            "h": 58,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_c",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 1880,
            "y": 1180,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_mkt",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1200,
            "y": 700,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_mkt2",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1800,
            "y": 1100,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "vend_c",
            "kind": "vending",
            "sprite": "assets/ch4/vend.webp",
            "x": 1980,
            "y": 1180,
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
            "w": 2816,
            "h": 156,
            "solid": true
          },
          {
            "id": "water_n",
            "x": 340,
            "y": 1720,
            "w": 2476,
            "h": 340,
            "solid": true
          },
          {
            "id": "water_s",
            "x": 340,
            "y": 2210,
            "w": 2476,
            "h": 94,
            "solid": true
          }
        ],
        "transitions": [
          {
            "id": "to_pier",
            "to": "pier4_containers",
            "x": 2720,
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
            "x": 188,
            "y": 2140,
            "w": 104,
            "h": 96,
            "spawn": {
              "x": 220,
              "y": 180
            }
          },
          {
            "id": "boat_to_shrine",
            "to": "tide_gate_shrine",
            "by": "boat",
            "mode": "boat",
            "x": 1190,
            "y": 1570,
            "w": 96,
            "h": 52,
            "spawn": {
              "x": 620,
              "y": 1180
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
              40,
              320
            ],
            [
              2770,
              320
            ]
          ]
        },
        {
          "id": "market_cross_w",
          "kind": "coastal",
          "name": "Market Cross Street",
          "width": 176,
          "points": [
            [
              240,
              430
            ],
            [
              240,
              1500
            ]
          ]
        },
        {
          "id": "market_cross_e",
          "kind": "coastal",
          "name": "Harbor Cross Street",
          "width": 176,
          "points": [
            [
              2140,
              430
            ],
            [
              2140,
              1400
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "market_rack",
          "kind": "rack",
          "name": "Wharf Bike Park",
          "x": 430,
          "y": 500,
          "w": 88,
          "h": 48
        }
      ],
      "boatDocks": [
        {
          "id": "fishing_pier",
          "kind": "dock",
          "name": "Fishing Pier",
          "x": 1180,
          "y": 1560,
          "w": 160,
          "h": 70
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
              700,
              2140
            ],
            [
              2500,
              2140
            ]
          ]
        }
      ],
      "atmoLife": [
        {
          "kind": "glint",
          "x": 920,
          "y": 1792
        },
        {
          "kind": "glint",
          "x": 967,
          "y": 1811
        },
        {
          "kind": "glint",
          "x": 1014,
          "y": 1830
        },
        {
          "kind": "glint",
          "x": 1061,
          "y": 1849
        },
        {
          "kind": "glint",
          "x": 1108,
          "y": 1794
        },
        {
          "kind": "glint",
          "x": 1155,
          "y": 1813
        },
        {
          "kind": "glint",
          "x": 1202,
          "y": 1832
        },
        {
          "kind": "glint",
          "x": 1249,
          "y": 1851
        },
        {
          "kind": "mist",
          "x": 912,
          "y": 1758
        },
        {
          "kind": "mist",
          "x": 1350,
          "y": 1754
        },
        {
          "kind": "mist",
          "x": 1730,
          "y": 1768
        },
        {
          "kind": "bird",
          "x": 940,
          "y": 1700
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
        "w": 2816,
        "h": 2304
      },
      "stand": {
        "x": 1100,
        "y": 1580
      },
      "shimmer": {
        "x": 700,
        "y": 1780,
        "w": 800,
        "h": 90
      },
      "crossing": {
        "sprite": "motorboat",
        "y": 2140,
        "x0": 200,
        "x1": 360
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
            "x": 900,
            "y": 1460,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_p2",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1680,
            "y": 1460,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_r",
            "kind": "container",
            "sprite": "assets/ch4/container_red.webp",
            "x": 700,
            "y": 520,
            "w": 136,
            "h": 112,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_o",
            "kind": "container",
            "sprite": "assets/ch4/container_ochre.webp",
            "x": 860,
            "y": 520,
            "w": 128,
            "h": 104,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_t",
            "kind": "container",
            "sprite": "assets/ch4/container_teal.webp",
            "x": 700,
            "y": 660,
            "w": 120,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_r2",
            "kind": "container",
            "sprite": "assets/ch4/container_red.webp",
            "x": 860,
            "y": 660,
            "w": 136,
            "h": 112,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_o2",
            "kind": "container",
            "sprite": "assets/ch4/container_ochre.webp",
            "x": 1180,
            "y": 520,
            "w": 128,
            "h": 104,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_t2",
            "kind": "container",
            "sprite": "assets/ch4/container_teal.webp",
            "x": 1340,
            "y": 520,
            "w": 120,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_r3",
            "kind": "container",
            "sprite": "assets/ch4/container_red.webp",
            "x": 1180,
            "y": 660,
            "w": 136,
            "h": 112,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_o3",
            "kind": "container",
            "sprite": "assets/ch4/container_ochre.webp",
            "x": 1340,
            "y": 680,
            "w": 128,
            "h": 104,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_t3",
            "kind": "container",
            "sprite": "assets/ch4/container_teal.webp",
            "x": 1600,
            "y": 520,
            "w": 120,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_r4",
            "kind": "container",
            "sprite": "assets/ch4/container_red.webp",
            "x": 1760,
            "y": 540,
            "w": 136,
            "h": 112,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_o4",
            "kind": "container",
            "sprite": "assets/ch4/container_ochre.webp",
            "x": 1600,
            "y": 680,
            "w": 128,
            "h": 104,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_t4",
            "kind": "container",
            "sprite": "assets/ch4/container_teal.webp",
            "x": 1760,
            "y": 680,
            "w": 120,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_r5",
            "kind": "container",
            "sprite": "assets/ch4/container_red.webp",
            "x": 1180,
            "y": 800,
            "w": 136,
            "h": 112,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_o5",
            "kind": "container",
            "sprite": "assets/ch4/container_ochre.webp",
            "x": 1340,
            "y": 800,
            "w": 128,
            "h": 104,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_t5",
            "kind": "container",
            "sprite": "assets/ch4/container_teal.webp",
            "x": 1600,
            "y": 800,
            "w": 120,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crane_p",
            "kind": "crane",
            "sprite": "assets/ch4/crane.webp",
            "x": 420,
            "y": 500,
            "w": 168,
            "h": 240,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crane_p2",
            "kind": "crane",
            "sprite": "assets/ch4/crane.webp",
            "x": 1960,
            "y": 500,
            "w": 168,
            "h": 240,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_p",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 980,
            "y": 1300,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_p",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 900,
            "y": 1300,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_p",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 700,
            "y": 1480,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_q",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 1500,
            "y": 1480,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bike_p",
            "kind": "bike",
            "sprite": "assets/ch4/bike.webp",
            "x": 2460,
            "y": 700,
            "w": 60,
            "h": 38,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pier_p",
            "kind": "dock",
            "sprite": "assets/ch4/pier_edge.webp",
            "x": 760,
            "y": 1500,
            "w": 280,
            "h": 64,
            "contactShadow": true,
            "walkable": true
          },
          {
            "id": "boat_p",
            "kind": "boat",
            "sprite": "assets/ch4/trawler.webp",
            "x": 80,
            "y": 1760,
            "w": 414,
            "h": 238,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boat_p2",
            "kind": "boat",
            "sprite": "assets/ch4/trawler.webp",
            "x": 1500,
            "y": 1760,
            "w": 414,
            "h": 238,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pile_p",
            "kind": "piling",
            "sprite": "assets/ch4/piling.webp",
            "x": 540,
            "y": 1724,
            "w": 30,
            "h": 90,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "buoy_p",
            "kind": "buoy",
            "sprite": "assets/ch4/buoy.webp",
            "x": 620,
            "y": 2010,
            "w": 40,
            "h": 58,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "buoy_p2",
            "kind": "buoy",
            "sprite": "assets/ch4/buoy.webp",
            "x": 1900,
            "y": 2010,
            "w": 40,
            "h": 58,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rope_p",
            "kind": "rope",
            "sprite": "assets/ch4/rope.webp",
            "x": 640,
            "y": 1470,
            "w": 56,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cleat_p",
            "kind": "cleat",
            "sprite": "assets/ch4/cleat.webp",
            "x": 1400,
            "y": 1640,
            "w": 48,
            "h": 30,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "vend_p",
            "kind": "vending",
            "sprite": "assets/ch4/vend.webp",
            "x": 2060,
            "y": 1290,
            "w": 62,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "vend_p2",
            "kind": "vending",
            "sprite": "assets/ch4/vend.webp",
            "x": 2140,
            "y": 1290,
            "w": 62,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_r6",
            "kind": "container",
            "sprite": "assets/ch4/container_red.webp",
            "x": 700,
            "y": 800,
            "w": 136,
            "h": 112,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_o6",
            "kind": "container",
            "sprite": "assets/ch4/container_ochre.webp",
            "x": 860,
            "y": 800,
            "w": 128,
            "h": 104,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_t6",
            "kind": "container",
            "sprite": "assets/ch4/container_teal.webp",
            "x": 1760,
            "y": 800,
            "w": 120,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_r7",
            "kind": "container",
            "sprite": "assets/ch4/container_red.webp",
            "x": 700,
            "y": 930,
            "w": 136,
            "h": 112,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_t7",
            "kind": "container",
            "sprite": "assets/ch4/container_teal.webp",
            "x": 860,
            "y": 930,
            "w": 120,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_o7",
            "kind": "container",
            "sprite": "assets/ch4/container_ochre.webp",
            "x": 1760,
            "y": 930,
            "w": 128,
            "h": 104,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_r8",
            "kind": "container",
            "sprite": "assets/ch4/container_red.webp",
            "x": 2062,
            "y": 800,
            "w": 136,
            "h": 112,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_o8",
            "kind": "container",
            "sprite": "assets/ch4/container_ochre.webp",
            "x": 1900,
            "y": 930,
            "w": 128,
            "h": 104,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_p2",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 1500,
            "y": 1300,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_p2",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 1070,
            "y": 1302,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          }
        ],
        "colliders": [
          {
            "id": "seawall",
            "x": 0,
            "y": 0,
            "w": 2816,
            "h": 156,
            "solid": true
          },
          {
            "id": "water_n",
            "x": 0,
            "y": 1720,
            "w": 2480,
            "h": 340,
            "solid": true
          },
          {
            "id": "water_s",
            "x": 0,
            "y": 2210,
            "w": 2480,
            "h": 94,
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
              "x": 2620,
              "y": 320
            }
          },
          {
            "id": "boat_to_shrine",
            "to": "tide_gate_shrine",
            "by": "boat",
            "mode": "boat",
            "x": 1060,
            "y": 1570,
            "w": 96,
            "h": 52,
            "spawn": {
              "x": 680,
              "y": 1180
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
              40,
              320
            ],
            [
              2770,
              320
            ]
          ]
        },
        {
          "id": "container_alley",
          "kind": "paved",
          "name": "Container Alley",
          "width": 176,
          "points": [
            [
              2300,
              430
            ],
            [
              2300,
              1400
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "yard_rack",
          "kind": "rack",
          "name": "Container Yard Bike Park",
          "x": 2480,
          "y": 520,
          "w": 80,
          "h": 48
        }
      ],
      "boatDocks": [
        {
          "id": "cargo_slip",
          "kind": "dock",
          "name": "Deep-Water Cargo Slip",
          "x": 1040,
          "y": 1560,
          "w": 160,
          "h": 70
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
              80,
              2140
            ],
            [
              2100,
              2140
            ]
          ]
        }
      ],
      "atmoLife": [
        {
          "kind": "glint",
          "x": 720,
          "y": 1792
        },
        {
          "kind": "glint",
          "x": 767,
          "y": 1811
        },
        {
          "kind": "glint",
          "x": 814,
          "y": 1830
        },
        {
          "kind": "glint",
          "x": 861,
          "y": 1849
        },
        {
          "kind": "glint",
          "x": 908,
          "y": 1794
        },
        {
          "kind": "glint",
          "x": 955,
          "y": 1813
        },
        {
          "kind": "glint",
          "x": 1002,
          "y": 1832
        },
        {
          "kind": "glint",
          "x": 1049,
          "y": 1851
        },
        {
          "kind": "mist",
          "x": 712,
          "y": 1758
        },
        {
          "kind": "mist",
          "x": 1100,
          "y": 1754
        },
        {
          "kind": "mist",
          "x": 1430,
          "y": 1768
        },
        {
          "kind": "bird",
          "x": 740,
          "y": 1700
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
        "w": 2816,
        "h": 2304
      },
      "stand": {
        "x": 1400,
        "y": 1680
      },
      "shimmer": {
        "x": 1000,
        "y": 1080,
        "w": 700,
        "h": 180
      },
      "crossing": {
        "sprite": "skiff",
        "y": 1280,
        "x0": 1100,
        "x1": 1500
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
            "x": 1400,
            "y": 180,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_d2",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 2200,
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
            "x": 980,
            "y": 620,
            "w": 168,
            "h": 240,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crane_r",
            "kind": "crane",
            "sprite": "assets/ch4/crane.webp",
            "x": 1680,
            "y": 620,
            "w": 168,
            "h": 240,
            "contactShadow": true,
            "solid": true,
            "flip": true
          },
          {
            "id": "crane_l2",
            "kind": "crane",
            "sprite": "assets/ch4/crane.webp",
            "x": 620,
            "y": 700,
            "w": 168,
            "h": 240,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crane_r2",
            "kind": "crane",
            "sprite": "assets/ch4/crane.webp",
            "x": 2060,
            "y": 700,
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
            "x": 520,
            "y": 1100,
            "w": 104,
            "h": 140,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "scaffold_e",
            "kind": "scaffold",
            "sprite": "assets/ch4/scaffold.webp",
            "x": 2160,
            "y": 1100,
            "w": 104,
            "h": 140,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "gate_d",
            "kind": "pillar",
            "sprite": "assets/ch4/gate.webp",
            "x": 2480,
            "y": 1760,
            "w": 70,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "gate_e",
            "kind": "pillar",
            "sprite": "assets/ch4/gate.webp",
            "x": 180,
            "y": 1760,
            "w": 70,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "motor",
            "kind": "boat",
            "sprite": "assets/ch4/motorboat.webp",
            "x": 1260,
            "y": 1240,
            "w": 240,
            "h": 138,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "skiff_d",
            "kind": "boat",
            "sprite": "assets/ch4/skiff.webp",
            "x": 1040,
            "y": 1360,
            "w": 124,
            "h": 70,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pier_d",
            "kind": "dock",
            "sprite": "assets/ch4/pier_edge.webp",
            "x": 1240,
            "y": 1540,
            "w": 280,
            "h": 64,
            "contactShadow": true,
            "walkable": true
          },
          {
            "id": "boll_d",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 1100,
            "y": 1540,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_d",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 500,
            "y": 980,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_e",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 2260,
            "y": 980,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_d",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 480,
            "y": 860,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_e",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 2280,
            "y": 860,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "bike_d",
            "kind": "bike",
            "sprite": "assets/ch4/bike.webp",
            "x": 420,
            "y": 1380,
            "w": 60,
            "h": 38,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pile_d",
            "kind": "piling",
            "sprite": "assets/ch4/piling.webp",
            "x": 1960,
            "y": 1200,
            "w": 30,
            "h": 90,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rope_d",
            "kind": "rope",
            "sprite": "assets/ch4/rope.webp",
            "x": 1080,
            "y": 1620,
            "w": 56,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cleat_d",
            "kind": "cleat",
            "sprite": "assets/ch4/cleat.webp",
            "x": 1180,
            "y": 1620,
            "w": 48,
            "h": 30,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "buoy_d",
            "kind": "buoy",
            "sprite": "assets/ch4/buoy.webp",
            "x": 1680,
            "y": 1320,
            "w": 40,
            "h": 58,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "vend_d",
            "kind": "vending",
            "sprite": "assets/ch4/vend.webp",
            "x": 2360,
            "y": 1500,
            "w": 62,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_f",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 560,
            "y": 1280,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_g",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 2200,
            "y": 1300,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_f",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 640,
            "y": 1400,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_g",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 2120,
            "y": 1420,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "scaffold_f",
            "kind": "scaffold",
            "sprite": "assets/ch4/scaffold.webp",
            "x": 700,
            "y": 520,
            "w": 104,
            "h": 140,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "scaffold_g",
            "kind": "scaffold",
            "sprite": "assets/ch4/scaffold.webp",
            "x": 1960,
            "y": 520,
            "w": 104,
            "h": 140,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_n1",
            "kind": "container",
            "sprite": "assets/ch4/container_red.webp",
            "x": 260,
            "y": 190,
            "w": 136,
            "h": 112,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_n2",
            "kind": "container",
            "sprite": "assets/ch4/container_teal.webp",
            "x": 420,
            "y": 190,
            "w": 120,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_n3",
            "kind": "container",
            "sprite": "assets/ch4/container_ochre.webp",
            "x": 2300,
            "y": 190,
            "w": 128,
            "h": 104,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cont_n4",
            "kind": "container",
            "sprite": "assets/ch4/container_teal.webp",
            "x": 2450,
            "y": 190,
            "w": 120,
            "h": 108,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_n1",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 640,
            "y": 180,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_n2",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 2600,
            "y": 180,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_n3",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1900,
            "y": 180,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_n1",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 760,
            "y": 230,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_n2",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 836,
            "y": 236,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_n3",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 798,
            "y": 290,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_n1",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 930,
            "y": 250,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_n2",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 984,
            "y": 256,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_n3",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 956,
            "y": 316,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "scaffold_n1",
            "kind": "scaffold",
            "sprite": "assets/ch4/scaffold.webp",
            "x": 1080,
            "y": 200,
            "w": 104,
            "h": 140,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "scaffold_n2",
            "kind": "scaffold",
            "sprite": "assets/ch4/scaffold.webp",
            "x": 1640,
            "y": 200,
            "w": 104,
            "h": 140,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_n4",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 1240,
            "y": 260,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_n5",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 1316,
            "y": 266,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_n4",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 1500,
            "y": 270,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_n5",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 1554,
            "y": 276,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_n1",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 300,
            "y": 400,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_n2",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 2520,
            "y": 400,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_w1",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 200,
            "y": 620,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_w2",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 276,
            "y": 626,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_w3",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 238,
            "y": 680,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_w1",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 380,
            "y": 640,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_w2",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 434,
            "y": 646,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "scaffold_w1",
            "kind": "scaffold",
            "sprite": "assets/ch4/scaffold.webp",
            "x": 200,
            "y": 1000,
            "w": 104,
            "h": 140,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_w4",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 340,
            "y": 1060,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_w3",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 420,
            "y": 1066,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_w1",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 180,
            "y": 1300,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_w2",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 180,
            "y": 1420,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_w5",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 300,
            "y": 1560,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_w6",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 376,
            "y": 1566,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_w4",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 240,
            "y": 1620,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_e1",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 2440,
            "y": 620,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_e2",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 2516,
            "y": 626,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_e3",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 2478,
            "y": 680,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_e1",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 2620,
            "y": 640,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_e2",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 2674,
            "y": 646,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "scaffold_e1",
            "kind": "scaffold",
            "sprite": "assets/ch4/scaffold.webp",
            "x": 2500,
            "y": 1000,
            "w": 104,
            "h": 140,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_e4",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 2380,
            "y": 1060,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_e3",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 2640,
            "y": 1100,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_e1",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 2640,
            "y": 1300,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_e2",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 2640,
            "y": 1420,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "crate_e5",
            "kind": "crate",
            "sprite": "assets/ch4/crate.webp",
            "x": 2400,
            "y": 1660,
            "w": 68,
            "h": 56,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_e4",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 2500,
            "y": 1566,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "barrel_e5",
            "kind": "barrel",
            "sprite": "assets/ch4/barrel.webp",
            "x": 2554,
            "y": 1572,
            "w": 46,
            "h": 60,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_w1",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 200,
            "y": 760,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_e1",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 2600,
            "y": 760,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          }
        ],
        "colliders": [
          {
            "id": "east_wall",
            "x": 420,
            "y": 0,
            "w": 2396,
            "h": 140,
            "solid": true
          },
          {
            "id": "basin_n",
            "x": 980,
            "y": 980,
            "w": 860,
            "h": 50,
            "solid": true
          },
          {
            "id": "basin_s",
            "x": 980,
            "y": 1140,
            "w": 860,
            "h": 380,
            "solid": true
          }
        ],
        "transitions": [
          {
            "id": "to_market",
            "to": "fish_market_wharf",
            "x": 168,
            "y": 0,
            "w": 104,
            "h": 96,
            "spawn": {
              "x": 220,
              "y": 2040
            }
          },
          {
            "id": "boat_to_shrine",
            "to": "tide_gate_shrine",
            "by": "boat",
            "mode": "boat",
            "x": 1320,
            "y": 1564,
            "w": 96,
            "h": 52,
            "spawn": {
              "x": 700,
              "y": 1180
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
              80,
              1960
            ],
            [
              2700,
              1960
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "yard_park",
          "kind": "rack",
          "name": "Shipyard Bike Park",
          "x": 360,
          "y": 1500,
          "w": 72,
          "h": 44
        }
      ],
      "boatDocks": [
        {
          "id": "launch_dock",
          "kind": "dock",
          "name": "Boatyard Launch",
          "x": 1280,
          "y": 1560,
          "w": 180,
          "h": 64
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
              1040,
              1080
            ],
            [
              1760,
              1080
            ]
          ]
        }
      ],
      "atmoLife": [
        {
          "kind": "glint",
          "x": 1020,
          "y": 1092
        },
        {
          "kind": "glint",
          "x": 1067,
          "y": 1111
        },
        {
          "kind": "glint",
          "x": 1114,
          "y": 1130
        },
        {
          "kind": "glint",
          "x": 1161,
          "y": 1149
        },
        {
          "kind": "glint",
          "x": 1208,
          "y": 1168
        },
        {
          "kind": "glint",
          "x": 1255,
          "y": 1187
        },
        {
          "kind": "glint",
          "x": 1302,
          "y": 1206
        },
        {
          "kind": "glint",
          "x": 1349,
          "y": 1225
        },
        {
          "kind": "mist",
          "x": 1012,
          "y": 1058
        },
        {
          "kind": "mist",
          "x": 1350,
          "y": 1054
        },
        {
          "kind": "mist",
          "x": 1630,
          "y": 1068
        },
        {
          "kind": "bird",
          "x": 1040,
          "y": 1000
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
        "w": 2816,
        "h": 2304
      },
      "stand": {
        "x": 1420,
        "y": 1320
      },
      "shimmer": {
        "x": 200,
        "y": 180,
        "w": 500,
        "h": 70
      },
      "crossing": {
        "sprite": "skiff",
        "y": 220,
        "x0": 900,
        "x1": 1300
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
            "x": 1340,
            "y": 1080,
            "w": 124,
            "h": 156,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "torii_i2",
            "kind": "torii",
            "sprite": "assets/ch4/torii.webp",
            "x": 1340,
            "y": 860,
            "w": 124,
            "h": 156,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_i",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1500,
            "y": 1160,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_i2",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1240,
            "y": 1160,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_i3",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1500,
            "y": 900,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_nw",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 700,
            "y": 560,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_n",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1500,
            "y": 560,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_s",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1120,
            "y": 1580,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_a",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 1560,
            "y": 1360,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_b",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 980,
            "y": 1040,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_c",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 1800,
            "y": 1100,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "skiff_i",
            "kind": "boat",
            "sprite": "assets/ch4/skiff.webp",
            "x": 300,
            "y": 1260,
            "w": 124,
            "h": 70,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "buoy_i",
            "kind": "buoy",
            "sprite": "assets/ch4/buoy.webp",
            "x": 260,
            "y": 1180,
            "w": 40,
            "h": 58,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pile_i",
            "kind": "piling",
            "sprite": "assets/ch4/piling.webp",
            "x": 360,
            "y": 980,
            "w": 30,
            "h": 90,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "cleat_i",
            "kind": "cleat",
            "sprite": "assets/ch4/cleat.webp",
            "x": 400,
            "y": 1280,
            "w": 48,
            "h": 30,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rope_i",
            "kind": "rope",
            "sprite": "assets/ch4/rope.webp",
            "x": 1200,
            "y": 1760,
            "w": 56,
            "h": 36,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "boll_i",
            "kind": "bollard",
            "sprite": "assets/ch4/bollard.webp",
            "x": 1280,
            "y": 1240,
            "w": 28,
            "h": 52,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_s0",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 680,
            "y": 1372,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_s5",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1280,
            "y": 1652,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_s9",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1520,
            "y": 1652,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x1",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 860,
            "y": 470,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x3",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1050,
            "y": 430,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x4",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1200,
            "y": 485,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x6",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1400,
            "y": 420,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x7",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1650,
            "y": 485,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x9",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1950,
            "y": 430,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x22",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 620,
            "y": 640,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x24",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 620,
            "y": 920,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x26",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 620,
            "y": 1200,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x29",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 2020,
            "y": 640,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x30",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 2120,
            "y": 780,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x31",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 2020,
            "y": 920,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x32",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 2120,
            "y": 1060,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x33",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 2020,
            "y": 1200,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_x34",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 2120,
            "y": 1340,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_d",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 800,
            "y": 760,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_e",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 1980,
            "y": 1400,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_f",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 1700,
            "y": 1700,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_i1",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 760,
            "y": 800,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_i2",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1040,
            "y": 930,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_i3",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1700,
            "y": 930,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_i4",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1700,
            "y": 1200,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_i5",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 2010,
            "y": 1400,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_i6",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1600,
            "y": 1600,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_i8",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 940,
            "y": 1560,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "pine_i9",
            "kind": "tree",
            "sprite": "assets/ch4/pine.webp",
            "x": 1420,
            "y": 1720,
            "w": 96,
            "h": 188,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_i1",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 1080,
            "y": 880,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_i2",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 760,
            "y": 1000,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_i3",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 780,
            "y": 1360,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_i4",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 1940,
            "y": 1040,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_i5",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 1640,
            "y": 1220,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "rock_i6",
            "kind": "boulder",
            "sprite": "assets/ch4/rock.webp",
            "x": 1040,
            "y": 1360,
            "w": 72,
            "h": 50,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_a1",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 720,
            "y": 1060,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_a2",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 720,
            "y": 1262,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_a3",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1140,
            "y": 1060,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_a4",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1000,
            "y": 1262,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_c1",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1200,
            "y": 900,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_c2",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1580,
            "y": 900,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_c3",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1200,
            "y": 1340,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          },
          {
            "id": "lamp_c4",
            "kind": "lantern",
            "sprite": "assets/ch4/lantern.webp",
            "x": 1660,
            "y": 1340,
            "w": 40,
            "h": 86,
            "contactShadow": true,
            "solid": true
          }
        ],
        "colliders": [
          {
            "id": "moat_n",
            "x": 380,
            "y": 150,
            "w": 1980,
            "h": 180,
            "solid": true
          },
          {
            "id": "moat_s",
            "x": 380,
            "y": 1900,
            "w": 1980,
            "h": 260,
            "solid": true
          },
          {
            "id": "moat_w",
            "x": 170,
            "y": 360,
            "w": 220,
            "h": 1540,
            "solid": true
          },
          {
            "id": "moat_e",
            "x": 2360,
            "y": 360,
            "w": 340,
            "h": 1540,
            "solid": true
          }
        ],
        "transitions": [
          {
            "id": "boat_to_market",
            "to": "fish_market_wharf",
            "by": "boat",
            "mode": "boat",
            "x": 450,
            "y": 1130,
            "w": 80,
            "h": 48,
            "spawn": {
              "x": 1280,
              "y": 1600
            }
          },
          {
            "id": "boat_to_pier",
            "to": "pier4_containers",
            "by": "boat",
            "mode": "boat",
            "x": 500,
            "y": 1130,
            "w": 60,
            "h": 48,
            "spawn": {
              "x": 1100,
              "y": 1580
            }
          },
          {
            "id": "boat_to_dry",
            "to": "drydock2_shipyard",
            "by": "boat",
            "mode": "boat",
            "x": 450,
            "y": 1184,
            "w": 70,
            "h": 28,
            "spawn": {
              "x": 1400,
              "y": 1680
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
              900,
              820
            ],
            [
              1900,
              820
            ],
            [
              1900,
              1500
            ],
            [
              900,
              1500
            ],
            [
              900,
              820
            ]
          ]
        }
      ],
      "bikeParkSpots": [
        {
          "id": "island_park",
          "kind": "rack",
          "name": "Breakwater Bike Park",
          "x": 1380,
          "y": 1680,
          "w": 72,
          "h": 40
        }
      ],
      "boatDocks": [
        {
          "id": "shrine_landing",
          "kind": "dock",
          "name": "Tide-Gate Landing",
          "x": 430,
          "y": 1120,
          "w": 140,
          "h": 70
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
              64,
              56
            ],
            [
              2750,
              56
            ],
            [
              2750,
              2250
            ],
            [
              64,
              2250
            ],
            [
              64,
              56
            ]
          ]
        }
      ],
      "atmoLife": [
        {
          "kind": "glint",
          "x": 220,
          "y": 192
        },
        {
          "kind": "glint",
          "x": 267,
          "y": 211
        },
        {
          "kind": "glint",
          "x": 314,
          "y": 230
        },
        {
          "kind": "glint",
          "x": 361,
          "y": 195
        },
        {
          "kind": "glint",
          "x": 408,
          "y": 214
        },
        {
          "kind": "glint",
          "x": 455,
          "y": 233
        },
        {
          "kind": "glint",
          "x": 502,
          "y": 198
        },
        {
          "kind": "glint",
          "x": 549,
          "y": 217
        },
        {
          "kind": "mist",
          "x": 212,
          "y": 160
        },
        {
          "kind": "mist",
          "x": 450,
          "y": 160
        },
        {
          "kind": "mist",
          "x": 630,
          "y": 168
        },
        {
          "kind": "bird",
          "x": 240,
          "y": 170
        }
      ]
    }
  ]
};
