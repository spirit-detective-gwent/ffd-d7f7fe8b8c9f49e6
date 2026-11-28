/* v6568-cardsets: FFF special cels live in their own scope; swap to the equipped set's cel when one is baked. */
(function () {
  var cel0 = fffCelIm;
  fffCelIm = function (n) {
    var c = root.FFF_CBSETS, a = c ? c.altKey('ryo', 'fff_' + n) : null, img = root.ASSETS && root.ASSETS.img;
    if (a && img && img[a]) { if (!FFF_CEL[a]) { var i = new Image(); i.decoding = 'async'; i.src = img[a]; FFF_CEL[a] = i; } return FFF_CEL[a]; }
    return cel0(n);
  };
})();