  /* v6.5.79 art-door v2 (Erik t1472u: "make the outside match the current building's exits"): the v1 steel fire door + EXIT sign read as a different kit. The west door is now the campus side-exit kit every building uses (pale landing slab flush to the wall, two end stubs, soft cast shadow on the pavement, same ink line), dressed like this wing's own main entrance: planked cream landing, ink door frame, slate glass leaves, warm light from inside. Static canvas painted once, no loop. */
  (function () { try { var X0 = 3440, Y0 = 470, CW = 80, CH = 200, c = document.createElement('canvas'); c.width = CW * 2; c.height = CH * 2; c.className = 'wexdoor'; c.style.cssText = 'position:absolute;left:' + X0 + 'px;top:' + Y0 + 'px;width:' + CW + 'px;height:' + CH + 'px;z-index:2;pointer-events:none'; var g = c.getContext('2d'); g.scale(2, 2);
    var INK = '#2f2b31';
    function R(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x - X0, y - Y0, w, h); }
    function B(x, y, w, h, fill, lw) { R(x, y, w, h, INK); R(x + lw, y + lw, w - 2 * lw, h - 2 * lw, fill); }
    var sh = g.createLinearGradient(3441 - X0, 0, 3453 - X0, 0); sh.addColorStop(0, 'rgba(40,36,44,0)'); sh.addColorStop(1, 'rgba(40,36,44,0.22)'); g.fillStyle = sh; g.fillRect(3441 - X0, 500 - Y0, 12, 142); /* cast shadow on the pavement, like the Science / Storehouse side exits */
    B(3476, 479, 35, 21, '#d9d0bd', 2); R(3476, 489, 5, 9, INK); /* top stub */
    B(3476, 639, 35, 22, '#d9d0bd', 2); R(3476, 641, 5, 9, INK); /* bottom stub */
    B(3452, 496, 59, 146, '#cfc2a4', 2); /* landing slab */
    var gr = g.createLinearGradient(3454 - X0, 0, 3509 - X0, 0); gr.addColorStop(0, 'rgba(214,201,170,0)'); gr.addColorStop(1, 'rgba(226,203,140,0.55)'); g.fillStyle = gr; g.fillRect(3454 - X0, 498 - Y0, 55, 142); /* warm light spilling out of the doorway */
    var rg = g.createRadialGradient(3506 - X0, 569 - Y0, 4, 3506 - X0, 569 - Y0, 46); rg.addColorStop(0, 'rgba(240,214,140,0.45)'); rg.addColorStop(1, 'rgba(240,214,140,0)'); g.fillStyle = rg; g.fillRect(3454 - X0, 498 - Y0, 55, 142);
    for (var py = 526; py < 640; py += 30) { R(3454, py, 46, 1, 'rgba(120,104,78,0.45)'); R(3454, py + 1, 46, 1, 'rgba(255,248,230,0.35)'); } /* landing joints, same rhythm as the main entrance step */
    R(3454, 498, 55, 2, 'rgba(255,250,236,0.5)'); /* lit top edge */
    R(3499, 512, 12, 114, INK); R(3501, 514, 8, 110, '#4a4750'); /* door frame */
    R(3502, 516, 6, 52, '#66707c'); R(3502, 570, 6, 52, '#66707c'); /* two glass leaves */
    R(3505, 520, 3, 44, '#d8bf86'); R(3505, 574, 3, 44, '#d8bf86'); R(3502, 516, 6, 2, '#8a95a1'); R(3502, 570, 6, 2, '#8a95a1'); /* warm interior through the glass, top highlight */
    R(3500, 566, 4, 2, '#c9ccd0'); R(3500, 572, 4, 2, '#c9ccd0'); /* pull handles */
    map.appendChild(c); W.exDoor = c; } catch (e) {} })();
