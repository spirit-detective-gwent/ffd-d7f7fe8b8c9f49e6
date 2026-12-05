# chunk W2D-MUSIC (GGD-195 follow-up): the chase music hard-cuts the moment the chase reaches the platform (station phase 'platform',
# caught or missed), so Ban's window-smirk close-up and the boarding lines play in silence. bkEnd/bkClose still cut if it is still on.
T = 'W2D-MUSIC'
rep(r"""onPhase: function (n) { ev('world:bike:station:' + n); if (n === 'platform') { B.clockLock = 1; ev('world:bike:end:' + ((B.stn && B.stn.caught) ? 'platform' : 'gate')); } },""",
    r"""onPhase: function (n) { ev('world:bike:station:' + n); if (n === 'platform') { B.clockLock = 1; sotaChaseCut((B.stn && B.stn.caught) ? 'platform' : 'gate'); ev('world:bike:end:' + ((B.stn && B.stn.caught) ? 'platform' : 'gate')); } },""", n=2, tag=T)
