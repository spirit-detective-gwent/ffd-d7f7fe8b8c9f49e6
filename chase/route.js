// tools/mbchase/pack.py: proto7 route.js, display names only (BAND -> BAN, the game's name for him)
// ROUTE DATA - The Blade and the Flame, Ch1 -> Ch2 scooter chase.
// The world is built from this list, bottom (start) to top. Append segments (or a PART) to extend.
// Units: px at native 390x844 scale.  d = distance along the route (grows upward on screen).
//  len      segment length
//  w        road width (perpendicular). 76-90 = back road, 150 = two-lane road
//  road     'drive' (school driveway) | 'alley' (back road, no markings) | 'two' (2-lane, sidewalks)
//  theme    scenery generator: 'school' | 'residential' | 'town' | 'hill'
//  shifts   [[from,to,dx], ...]  bend the centerline by dx px between fractions from..to (smoothstep)
//  speed    rider speed factor in this segment (hill climb < 1)
//  event    {type:'corner'|'obstacle'|'hill', at:px}  timed command panel opens at segStart+at
//  boostZone true -> "tap the road" opens the BOOST panel
//  props    hand-placed objects: {a:asset, side:'L'|'R'|'C', at:px, off:px from road edge, x:abs x}
//  traffic  [{car:'sedan_front', at:px, speed:px/s}]  oncoming cars in the left lane
//  truck    {at:px, speed}  slow kei truck in the riders' lane (obstacle)
//  cones    {at:px, n}      cone run in the riders' lane
//  chevrons true -> painted climb chevrons;  crest: fraction where the hill tops out
//  crossing {at:px}  rail crossing (gates + train);  end:'part1' -> PART COMPLETE stop
window.ROUTE = {
  startX: 215,
  parts: [
    // ONE STRAIGHT ROAD (no bends, no corner events). Pop-ups: BARREL stops (static hazards), ONCOMING-CAR events (dynamic, game.js carEvents) and the road-tap BOOST. A hazard only opens its pop-up if it is still on your line at the commit point (dodge in time = nothing happens). Chase length and traffic unchanged.
    // Corners may return on a FUTURE map only as a sharp, unmistakable turn that clearly calls for a skill.
    // FIRST HALF: the Band chase (hairpins, barrel hills, traffic stretch, straights).  ~7000 px = about 65-75 s with the pop-ups.
    { id:'cmdtest', title:'THE CHASE - FIRST HALF', segments:[
      { id:'start',   len:420, w:170, road:'two', theme:'town', speed:1, traffic:[{car:'sedan_blue',at:150,speed:150},{car:'kei_mint',at:330,speed:140}] },
      { id:'run1',  len:520, w:170, road:'two', theme:'town', speed:1, hz:{key:'barrel',at:300}, traffic:[{car:'kei_yellow',at:40,speed:150},{car:'sedan_white',at:330,speed:140}] },
      { id:'hill',    len:900, w:170, road:'two', theme:'hill', speed:0.9, hz:{key:'barrel',at:840}, traffic:[{car:'truck_white',at:60,speed:120},{car:'sedan_red',at:200,speed:150}],  chevrons:true, crest:0.7 },
      { id:'town',    len:640, w:170, road:'two', theme:'town', speed:1, sprint:{at:300}, traffic:[{car:'sedan_white',at:40,speed:150},{car:'kei_silver',at:150,speed:145},{car:'truck_green',at:260,speed:125},{car:'sedan_blue',at:360,speed:150},{car:'kei_mint',at:470,speed:145},{car:'sedan_red',at:580,speed:150}] },
      { id:'run2', len:520, w:170, road:'two', theme:'town', speed:1,  traffic:[{car:'sedan_white',at:30,speed:150},{car:'kei_silver',at:330,speed:140}] },
      { id:'hill2', oncoming:{at:770},   len:900, w:170, road:'two', theme:'hill', speed:0.9, hz:{key:'barrel',at:498}, traffic:[{car:'truck_green',at:60,speed:120},{car:'kei_yellow',at:200,speed:150}],  chevrons:true, crest:0.7 },
      { id:'run3', len:520, w:170, road:'two', theme:'town', speed:1,  traffic:[{car:'kei_mint',at:60,speed:150},{car:'sedan_blue',at:350,speed:140}] },
      { id:'straight',len:560, w:170, road:'two', theme:'town', speed:1, boostZone:true,  sprint:{at:250}, traffic:[{car:'sedan_red',at:60,speed:130},{car:'kei_silver',at:240,speed:150},{car:'truck_white',at:420,speed:125}] },
      { id:'hill3',   len:900, w:170, road:'two', theme:'hill', speed:0.9, hz:{key:'barrel',at:100}, traffic:[{car:'sedan_white',at:50,speed:150},{car:'truck_white',at:200,speed:120}],  chevrons:true, crest:0.7 },
      { id:'run4', len:520, w:170, road:'two', theme:'town', speed:1, hz:{key:'barrel',at:395}, traffic:[{car:'kei_yellow',at:40,speed:150},{car:'sedan_red',at:330,speed:140}] },
      { id:'straight2',len:640, w:170, road:'two', theme:'town', speed:1, boostZone:true,  half:true, traffic:[{car:'sedan_blue',at:60,speed:130},{car:'truck_green',at:250,speed:125},{car:'kei_mint',at:430,speed:150}] }
    ]},
    // proto7 SECOND HALF: on to Kitsunegaoka station (roadwork, a hairpin, the rail crossing, a flooded dip, a straight, the shopping street, Band's shoulder check, the station plaza)
    { id:'second', title:'THE CHASE - TO THE STATION', segments:[
      { id:'run0', len:760, w:170, road:'two', theme:'town', speed:1, hz:{key:'barrel',at:624},   },   // one lane closed: no oncoming traffic here
      { id:'run5',  len:520, w:170, road:'two', theme:'town', speed:1,   traffic:[{car:'sedan_red',at:420,speed:150}] },
      { id:'run6',     len:780, w:170, road:'two', theme:'residential', speed:1, hz:{key:'barrel',at:720},  traffic:[{car:'kei_yellow',at:700,speed:120}] },
      { id:'run7',      len:700, w:170, road:'two', theme:'residential', speed:1,    traffic:[{car:'sedan_blue',at:620,speed:140}] },
      { id:'straight3',len:600, w:170, road:'two', theme:'town', speed:1, boostZone:true,  sprint:{at:260}, traffic:[{car:'kei_mint',at:60,speed:140},{car:'truck_white',at:260,speed:125},{car:'sedan_white',at:470,speed:150}] },
      { id:'shopst',   len:1000,w:112, road:'market', theme:'market', speed:0.95, wT:200, hz:{key:'barrel',at:100}, stalls:{at:560} },
      { id:'run8',    len:680, w:170, road:'two', theme:'town', speed:1, wT:200, hz:{key:'barrel',at:430},  },   // no oncoming traffic: Band swings across the centre line here
      { id:'approach', len:560, w:170, road:'two', theme:'town', speed:1, bandBreak:{at:60} },
      { id:'plaza',    len:900, w:330, road:'plaza', theme:'plaza', speed:1, wT:240, lot:{row:280}, station:{at:640}, end:'station' }
    ]}
  ]
};

// EVENT / COMMAND DATA (Inazuma-style). odds per rider in %, gain/lose in metres, sp cost.
window.EVENTS = {
  corner:   { title:'CORNER!',     sub:'Sharp bend ahead - BAN pulling away',
    opts:[ {id:'hold',  name:'HOLD LINE',     odds:{ryo:60,aoi:85}, win:4,  lose:-12, sp:0,  normal:true},
           {id:'razor', name:'RAZOR TURN',    odds:{aoi:90}, who:'aoi', win:16, lose:-8, sp:40, fx:'razor'} ]},
  obstacle: { title:'ROADWORK!',   sub:'Cones and a slow kei truck in your lane',
    opts:[ {id:'weave', name:'WEAVE',         odds:{ryo:60,aoi:80}, win:3,  lose:-12, sp:0,  normal:true},
           {id:'needle',name:'NEEDLE THREAD', odds:{aoi:90}, who:'aoi', win:14, lose:-8, sp:30, fx:'needle'} ]},
  hill:     { title:'HILL CLIMB!', sub:'Steep grade - BAN guns it up the slope',
    opts:[ {id:'climb', name:'STEADY CLIMB',  odds:{ryo:80,aoi:80}, win:3,  lose:-10, sp:0,  normal:true},
           {id:'crest', name:'CREST JUMP',    odds:{ryo:75}, who:'ryo', win:18, lose:-12, sp:35, fx:'crest'} ]},
  boost:    { title:'STRAIGHT!',   sub:'Open road - burn SP to close the gap',
    opts:[ {id:'cruise',name:'CRUISE',        odds:{ryo:100,aoi:100}, win:0, lose:0, sp:0, normal:true},
           {id:'boost', name:{ryo:'FLAME BOOST',aoi:'SLIPSTREAM'}, odds:{ryo:90,aoi:85}, win:{ryo:20,aoi:10}, lose:-6, sp:30, fx:'boost'} ]}
};

// ---------------------------------------------------------------------------
// COMMAND DATA (in-world pop-up, Victory-Road-style POINTS).  The LEADING rider owns the pop-up (tap the other portrait to swap).
//  mode 'counter'   : hazard acts first and DECLARES its move (callout bubble), then you pick.   Opens by itself on contact.
//  mode 'intercept' : you tapped the hazard's glint early, it never gets to act (spirit bonus on a win, no power bonus).
//  mode 'boost'     : tapping the road; compared against BAND's pace.
//  n[0] = left ribbon, n[1] = right ribbon (the AUTO pick when the timer runs out); s = special carousel.
//  EVERY move has ONE power number (pow).  Normals are FREE (NORMAL_POW, +SUIT_BONUS when the rider suits the hazard).
//  Specials have power 20-40 and cost (pow - SPECIAL_COST_OFFSET) spirit, minus the FLOW discount.
//  Each hazard has its own power.  Higher number wins, a tie is a wobble, no luck.  Spirit bar holds SP_MAX per rider.
window.CMD = {
  conf:{ SP_MAX:40,                 // spirit bar size per rider (overflow is wasted)
         SP_START:{aoi:20, ryo:20}, // each chase starts here
         SP_START_DEMO:{aoi:28, ryo:34},   // demo video only (so Razor Turn + Weave and Flame Leap + Boost are all affordable)
         SP_REGEN:0.25,             // +spirit per second of clean riding (= +1 every 4 s); nothing while wobbling
         NORMAL_POW:10,             // every free normal
         SUIT_BONUS:3,              // + when the rider suits the hazard
         SUIT:{aoi:['corner','cones','shop'], ryo:['boost','puddle','shove']},   // Aoi = technical lines (corners, cones, stalls), Ryo = speed and raw power (straights, ploughing water, shoving back)
         SPECIAL_COST_OFFSET:10,    // special cost = power - this
         // spirit rewards after a clash (stacked pops)
         SP_WIN_NORMAL:6, SP_WIN_SPECIAL:2, SP_LOSE:3, SP_TIE:0, SP_INTERCEPT:4, SP_BEAT_NAMED:4,
         // FLOW combo: each win with a free normal +1 star (max 3).  Next special: cost -5 / -10 / -10 and +3 power.
         FLOW_MAX:3, FLOW_DISCOUNT:[0,5,10,10], FLOW_POW:[0,0,0,3],
         LONG_BOOST_WOBBLE:0.3,     // chance a landed Long Boost still wobbles after (the risk of the bigger boost)
         LUCK:0,                    // 0 = off.  0.10 = each side's number gets a random +-10% window in the clash
         BAND_SPRINT:45, BOOST_COOL:3, BOOST_GAIN:4.5,   // a landed road-tap boost closes 4.5x the normal win gap (it is now the only speed-up)
                      // seconds before the road can be tapped for another boost
         WIN_GAP:3, WIN_GAP_PER_POINT:0.3, LOSE_GAP:2, LOSE_GAP_PER_POINT:0.15 },   // gap metres from the margin
  // SPECIAL EFFECTS (proto5): imp = impact time after the pick (s, real time), dur = effect length, hz = how the hazard reacts at impact
  //   split = barrels cut in two | scatter = barrels thrown aside | bounce = barrels knocked back | ring = shockwave at the bend | rock = Band is shoved
  fx:{ 'RAZOR WEAVE':{imp:0.72,dur:1.15,hz:'split'}, 'RAZOR TURN':{imp:0.58,dur:1.0,hz:'ring'}, 'BLADE SLICE':{imp:0.50,dur:0.95,hz:'split'},
       'BLADE LEAP':{imp:0.68,dur:1.1,hz:'scatter'}, 'BLADE DASH':{imp:0.45,dur:1.0,hz:'rock'},
       'FLAME LEAP':{imp:0.72,dur:1.2,hz:'scatter'}, 'FLAME BOOST':{imp:0.45,dur:1.2,hz:'rock'}, 'FLAME RUSH':{imp:0.55,dur:1.2,hz:'rock'},
       'FLAME DRIFT':{imp:0.60,dur:1.05,hz:'ring'}, 'FLAME WALL':{imp:0.50,dur:1.0,hz:'bounce'},
       // proto7 second-half specials
       'BLADE SLALOM':{imp:0.62,dur:1.1,hz:'slice'}, 'FLAME PLOW':{imp:0.50,dur:1.1,hz:'blast'},
       'LIGHTNING SLIP':{imp:0.50,dur:1.05,hz:'dash'}, 'FLAME DASH':{imp:0.48,dur:1.15,hz:'dash'},
       'STORM SKIM':{imp:0.55,dur:1.1,hz:'spray'}, 'STEAM BURST':{imp:0.50,dur:1.2,hz:'steam'},
       'NEEDLE THREAD':{imp:0.66,dur:1.1,hz:'slice'}, 'FLAME VAULT':{imp:0.70,dur:1.2,hz:'blast'},
       'THUNDER GUARD':{imp:0.52,dur:1.1,hz:'rock'}, 'FLAME SHOULDER':{imp:0.50,dur:1.1,hz:'rock'}, TS:0.5 },
  // ONCOMING CAR (left lane): SWERVE (left button) always clears it; HOLD LINE (the timeout default) is a hit. Only called if the car is still on your line at the commit point.
  car: { name:'ONCOMING CAR', short:'CAR', special:false, hz:8, declare:'CAR AHEAD!', noGlint:true,
    counter:{
      aoi:{ n:[ {name:'SWERVE',    pow:10},
                {name:'HOLD LINE', pow:4} ],
            s:[ {name:'SLIP PAST', pow:20, el:'blade'} ] },
      ryo:{ n:[ {name:'SWERVE',    pow:10},
                {name:'HOLD LINE', pow:4} ],
            s:[ {name:'HARD SWERVE', pow:20, el:'flame'} ] } } },
  barrel: { name:'BARREL ROLL', short:'BARREL', special:true, hz:30, declare:'BARREL ROLL!', noGlint:true,
    counter:{
      aoi:{ n:[ {name:'FEATHER LINE', pow:10},
                {name:'HARD BRAKE',   pow:10} ],
            s:[ {name:'RAZOR WEAVE',  pow:40, el:'blade'},
                {name:'BLADE SLICE',  pow:35, el:'blade'} ] },
      ryo:{ n:[ {name:'SHOULDER ROLL',pow:10},
                {name:'HARD BRAKE',   pow:10} ],
            s:[ {name:'FLAME WALL',   pow:35, el:'flame'} ] } },
    intercept:{
      ryo:{ n:[ {name:'EARLY CREST',  pow:10},
                {name:'INSIDE GUN',   pow:10} ],
            s:[ {name:'FLAME LEAP',   pow:40, el:'flame'},
                {name:'FLAME WALL',   pow:35, el:'flame'} ] },
      aoi:{ n:[ {name:'EARLY CREST',  pow:10},
                {name:'INSIDE GUN',   pow:10} ],
            s:[ {name:'BLADE LEAP',   pow:35, el:'blade'} ] } } },
  corner: { name:'HAIRPIN', short:'HAIRPIN', special:false, hz:12, declare:'HAIRPIN',
    counter:{
      aoi:{ n:[ {name:'FEATHER LINE', pow:10},
                {name:'HARD BRAKE',   pow:10} ],
            s:[ {name:'RAZOR TURN',   pow:20, el:'blade'} ] },
      ryo:{ n:[ {name:'LATE BRAKE',   pow:10},
                {name:'HARD BRAKE',   pow:10} ],
            s:[ {name:'FLAME DRIFT',  pow:25, el:'flame'} ] } },
    intercept:{
      aoi:{ n:[ {name:'INSIDE LINE',  pow:10},
                {name:'CLEAN APEX',   pow:10} ],
            s:[ {name:'RAZOR TURN',   pow:20, el:'blade'},
                {name:'BLADE LEAP',   pow:35, el:'blade'} ] },
      ryo:{ n:[ {name:'EARLY CREST',  pow:10},
                {name:'INSIDE GUN',   pow:10} ],
            s:[ {name:'FLAME DRIFT',  pow:25, el:'flame'},
                {name:'FLAME LEAP',   pow:40, el:'flame'} ] } } },
  boost: { name:'BOOST', short:'BAN', special:false, hz:12,       // hz = BAND's pace
    boost:{
      ryo:{ n:[ {name:'BOOST',        pow:10},
                {name:'LONG BOOST',   pow:14, risk:true} ],      // bigger, but may wobble after (LONG_BOOST_WOBBLE)
            s:[ {name:'FLAME BOOST',  pow:20, el:'flame'},
                {name:'FLAME RUSH',   pow:38, el:'flame'} ] },
      aoi:{ n:[ {name:'BOOST',        pow:10},
                {name:'LONG BOOST',   pow:14, risk:true} ],
            s:[ {name:'BLADE DASH',   pow:25, el:'blade'} ] } } },
  // ===== proto7 second-half hazards (same points system: normals FREE at 10, +3 when the rider suits it; special cost = power - 10) =====
  cones: { name:'ROADWORK', short:'CONES', special:false, hz:12, declare:'ROADWORK!',
    counter:{
      aoi:{ n:[ {name:'SLALOM',       pow:10}, {name:'HARD BRAKE',   pow:10} ],
            s:[ {name:'BLADE SLALOM', pow:25, el:'blade'} ] },
      ryo:{ n:[ {name:'BARGE PAST',   pow:10}, {name:'HARD BRAKE',   pow:10} ],
            s:[ {name:'FLAME PLOW',   pow:30, el:'flame'} ] } },
    intercept:{
      aoi:{ n:[ {name:'EARLY LINE',   pow:10}, {name:'GAP PICK',     pow:10} ],
            s:[ {name:'BLADE SLALOM', pow:25, el:'blade'} ] },
      ryo:{ n:[ {name:'EARLY LINE',   pow:10}, {name:'GAP PICK',     pow:10} ],
            s:[ {name:'FLAME PLOW',   pow:30, el:'flame'} ] } } },
  rail: { name:'CROSSING GATE', short:'GATE', special:true, hz:22, declare:'GATE DROPPING!',
    counter:{
      aoi:{ n:[ {name:'DUCK UNDER',   pow:10}, {name:'HARD BRAKE',   pow:10} ],
            s:[ {name:'LIGHTNING SLIP',pow:30, el:'blade'} ] },
      ryo:{ n:[ {name:'FULL THROTTLE',pow:10}, {name:'HARD BRAKE',   pow:10} ],
            s:[ {name:'FLAME DASH',   pow:35, el:'flame'} ] } },
    intercept:{
      aoi:{ n:[ {name:'EARLY DASH',   pow:10}, {name:'TUCK IN',      pow:10} ],
            s:[ {name:'LIGHTNING SLIP',pow:30, el:'blade'} ] },
      ryo:{ n:[ {name:'EARLY DASH',   pow:10}, {name:'TUCK IN',      pow:10} ],
            s:[ {name:'FLAME DASH',   pow:35, el:'flame'} ] } } },
  puddle: { name:'FLOODED DIP', short:'PUDDLE', special:false, hz:12, declare:'FLOODED ROAD!',
    counter:{
      aoi:{ n:[ {name:'FEATHER LINE', pow:10}, {name:'HARD BRAKE',   pow:10} ],
            s:[ {name:'STORM SKIM',   pow:25, el:'blade'} ] },
      ryo:{ n:[ {name:'PLOUGH THROUGH',pow:10}, {name:'HARD BRAKE',  pow:10} ],
            s:[ {name:'STEAM BURST',  pow:25, el:'flame'} ] } },
    intercept:{
      aoi:{ n:[ {name:'DRY EDGE',     pow:10}, {name:'LIGHT TOUCH',  pow:10} ],
            s:[ {name:'STORM SKIM',   pow:25, el:'blade'} ] },
      ryo:{ n:[ {name:'DRY EDGE',     pow:10}, {name:'LIGHT TOUCH',  pow:10} ],
            s:[ {name:'STEAM BURST',  pow:25, el:'flame'} ] } } },
  shop: { name:'MARKET STREET', short:'STALLS', special:false, hz:12, declare:'STALLS!',
    counter:{
      aoi:{ n:[ {name:'THREAD GAP',   pow:10}, {name:'HARD BRAKE',   pow:10} ],
            s:[ {name:'NEEDLE THREAD',pow:30, el:'blade'} ] },
      ryo:{ n:[ {name:'SQUEEZE PAST', pow:10}, {name:'HARD BRAKE',   pow:10} ],
            s:[ {name:'FLAME VAULT',  pow:35, el:'flame'} ] } },
    intercept:{
      aoi:{ n:[ {name:'EARLY GAP',    pow:10}, {name:'SLOW WEAVE',   pow:10} ],
            s:[ {name:'NEEDLE THREAD',pow:30, el:'blade'} ] },
      ryo:{ n:[ {name:'EARLY GAP',    pow:10}, {name:'SLOW WEAVE',   pow:10} ],
            s:[ {name:'FLAME VAULT',  pow:35, el:'flame'} ] } } },
  shove: { name:'SHOULDER CHECK', short:'BAN', special:true, hz:28, declare:'SHOULDER CHECK!', noGlint:true,   // Band swings in beside you; no intercept
    counter:{
      aoi:{ n:[ {name:'BRACE',        pow:10}, {name:'HARD BRAKE',   pow:10} ],
            s:[ {name:'THUNDER GUARD',pow:35, el:'blade'} ] },
      ryo:{ n:[ {name:'SHOVE BACK',   pow:10}, {name:'HARD BRAKE',   pow:10} ],
            s:[ {name:'FLAME SHOULDER',pow:40, el:'flame'} ] } } }
};
