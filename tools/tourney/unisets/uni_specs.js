/* ==== v6568-tourney: Ch2 gang uniform SETS on Ryo + Aoi (every walker sheet). set A of neo / bat / dep = the v426 suit / hoodie / rider
 * (their missing sheets are painted with the replicas below), set B = new looks in each gang's colours. ==== */
(function (root) { var Y = root.FFF_YK, S = Y.SPEC, tri = Y.tri, A = Object.assign;
  /* replicas of the v426 wardrobe looks, for the sheets v426 never drew (cact, pat, sparkn, gpick, gplant, ppick, cin) */
  S.ofSuitR = { base: 'ryo', nozig: 1, pal: { 4: tri('#4b4b53'), 5: tri('#eeeeea'), 6: tri('#3c3c44') }, pin: '#6e6e78', suit: { lapel: '#3e3e46', db: 0, btn: '#2a2a30', tie: '#1d1d24', v: 0.72 } };
  S.ofSuitA = { base: 'aoi', nozig: 1, pal: { 4: tri('#45454d'), 5: tri('#eeeeea'), 6: tri('#45454d') }, pin: '#6a6a74', suit: { lapel: '#3a3a42', db: 0, btn: '#2a2a30', tie: '#1d1d24', v: 0.72 } };
  S.ofHoodR = { base: 'ryo', nozig: 1, pal: { 4: tri('#9b9da5'), 5: tri('#9b9da5'), 6: tri('#25242b') }, hood: '#9b9da5', pockets: 0.1 };
  S.ofHoodA = { base: 'aoi', nozig: 1, pal: { 4: tri('#e58aa8'), 5: tri('#e58aa8'), 6: tri('#e58aa8') }, hood: '#e58aa8', pockets: 0.1 };
  S.ofRideR = { base: 'ryo', nozig: 1, pal: { 4: tri('#1f1e24'), 5: tri('#eceae6'), 6: tri('#1f1e24') }, zip: '#c9ccd2', refl: null };
  S.ofRideA = { base: 'aoi', nozig: 1, pal: { 4: tri('#1f1e24'), 5: tri('#eceae6'), 6: tri('#2a2930') }, zip: '#c9ccd2' };
  /* set B: Syndicate "Runner": crimson satin bomber, black collar band + ribbed hem, gold fox mask on the back, black tee (Aoi: black pleated skirt) */
  S.neoBR = { base: 'ryo', nozig: 1, pal: { 4: tri('#9e1b2f'), 5: tri('#1b1920'), 6: tri('#1b1920') }, happi: { eri: '#1d1b22', hemCol: '#1d1b22' }, crest: { k: 'fox', col: '#e2b33a', mark: '#c0242f' } };
  S.neoBA = { base: 'aoi', nozig: 1, pal: { 4: tri('#9e1b2f'), 5: tri('#1b1920'), 6: tri('#1b1920') }, happi: { eri: '#1d1b22', hemCol: '#1d1b22' }, crest: { k: 'fox', col: '#e2b33a', mark: '#c0242f' }, skirt: '#1b1920' };
  /* set B: Hustlers "Yu happi": indigo happi, white collar band + banded hem, white 湯 crest on the back, black tee, dark momohiki (Aoi: indigo skirt) */
  S.batBR = { base: 'ryo', nozig: 1, pal: { 4: tri('#2a3f7a'), 5: tri('#1d1c22'), 6: tri('#2a2830') }, happi: { eri: '#efe9dc', hemCol: '#efe9dc' }, crest: { k: 'yu', col: '#efe9dc', ink: '#2a3f7a' }, hara: 0.62, haraCol: '#d8c9a4' };
  S.batBA = { base: 'aoi', nozig: 1, pal: { 4: tri('#2a3f7a'), 5: tri('#1d1c22'), 6: tri('#22305e') }, happi: { eri: '#efe9dc', hemCol: '#efe9dc' }, crest: { k: 'yu', col: '#efe9dc', ink: '#2a3f7a' }, skirt: '#22305e' };
  /* set B: Riders "Night Run": long charcoal tokkōfuku, orange 夜走 embroidery + lining, sarashi, orange hachimaki (Aoi: charcoal coat, long black skirt) */
  S.depBR = A({}, S.ryo, { nozig: 1, pal: { 4: tri('#2c2e33'), 6: tri('#2c2e33') }, coat: '#2c2e33', emb: '#ff7a1e', lining: '#e8661c', kanji: { back: ['yoru', 'hashiru'], front: ['yoru', 'hashiru'], side: 'hashiru' }, band: '#e8661c', bandDot: null });
  S.depBA = A({}, S.aoi, { pal: { 4: tri('#2c2e33'), 6: tri('#1b1a20') }, coat: '#2c2e33', emb: '#ff7a1e', lining: '#e8661c', kanji: { back: ['yoru', 'hashiru'], front: ['yoru', 'hashiru'], side: 'hashiru' }, skirt: '#1b1a20' });
})(window);
